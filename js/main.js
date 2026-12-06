const CLIENT_ID = ['645990564697-2g3llvjuhd3qmdvi3cnbj6v2e5hgps22', 'apps', 'googleusercontent', 'com'].join('.');
const GOOGLE_APIS = 'https://' + ['www', 'googleapis', 'com'].join('.');
const SCOPES = GOOGLE_APIS + '/auth/drive.file';
const FILES_API = GOOGLE_APIS + '/drive/v3/files';
const UPLOAD_API = GOOGLE_APIS + '/upload/drive/v3/files?uploadType=multipart';
const GIS_URL = 'https://' + ['accounts', 'google', 'com'].join('.') + '/gsi/client';

const SUBFOLDER_CONFIG = [
  {
    name: 'Research',
    description: 'Literature notes, experiments, datasets, and reading summaries.',
    templatePath: 'templates/research/research.html'
  },
  {
    name: 'CV',
    description: 'Resume drafts, academic achievements, skills, and portfolio highlights.',
    templatePath: 'templates/CV/cv.html'
  },
  {
    name: 'blog',
    description: 'Draft articles, technical tutorials, essays, and publishing ideas.',
    templatePath: 'templates/blog/blog.html'
  },
  {
    name: 'Video',
    description: 'Video scripts, storyboards, production checklists, and asset logs.',
    templatePath: 'templates/Video/video.html'
  }
];

let tokenClient = null;
let accessToken = null;

function setConnectionStatus(isConnected) {
  const dot = document.getElementById('status-dot');
  const label = document.getElementById('auth-label');
  const btn = document.getElementById('auth-btn');

  if (dot) {
    dot.classList.toggle('connected', isConnected);
    dot.classList.toggle('disconnected', !isConnected);
  }
  if (label) {
    label.textContent = isConnected ? 'Connected' : 'Sign in with Google';
  }
  if (btn) {
    btn.title = isConnected
      ? 'Connected to Google Drive (Click to reconnect)'
      : 'Disconnected — Click to sign in with Google';
  }
}

// Load Google Identity Services
const gisScript = document.createElement('script');
gisScript.src = GIS_URL;
gisScript.async = true;
gisScript.defer = true;
gisScript.onload = function () {
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: async function (tokenResponse) {
      if (tokenResponse && tokenResponse.access_token) {
        accessToken = tokenResponse.access_token;
        setConnectionStatus(true);
        await initWorkspace();
      } else {
        setConnectionStatus(false);
      }
    }
  });
};
gisScript.onerror = function () {
  setConnectionStatus(false);
  const statusEl = document.getElementById('status');
  if (statusEl) {
    statusEl.textContent = 'Error: Failed to load Google Identity Services script.';
  }
};
document.head.appendChild(gisScript);

const authBtn = document.getElementById('auth-btn');
if (authBtn) {
  authBtn.onclick = function () {
    if (!tokenClient) {
      const statusEl = document.getElementById('status');
      if (statusEl) {
        statusEl.textContent = 'Google sign-in script is still loading, please try again in a second.';
      }
      return;
    }
    tokenClient.requestAccessToken({ prompt: 'consent' });
  };
}

// Clicking the title returns to the expanded dashboard view
const appTitle = document.getElementById('app-title');
if (appTitle) {
  appTitle.style.cursor = 'pointer';
  appTitle.onclick = function () {
    document.body.classList.remove('compact-mode');
    const viewer = document.getElementById('viewer-container');
    if (viewer) {
      viewer.style.display = 'none';
    }
    document.querySelectorAll('.folder-card').forEach(function (el) {
      el.classList.remove('active');
    });
  };
}

async function driveFetch(url, options) {
  const opts = options || {};
  const headers = Object.assign({ Authorization: 'Bearer ' + accessToken }, opts.headers || {});
  const res = await fetch(url, Object.assign({}, opts, { headers: headers }));
  if (res.status === 401) {
    accessToken = null;
    setConnectionStatus(false);
    throw new Error('Session expired. Please click the red circle / Sign in button to reconnect.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Drive API error (' + res.status + '): ' + errText);
  }
  return res;
}

async function findFolder(name, parentId) {
  let query = "name = '" + name + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
  if (parentId) {
    query += " and '" + parentId + "' in parents";
  }
  const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,description)');
  const data = await res.json();
  return Array.isArray(data.files) && data.files.length > 0 ? data.files[0] : null;
}

async function createFolder(name, description, parentId) {
  const metadata = { name: name, description: description, mimeType: 'application/vnd.google-apps.folder' };
  if (parentId) {
    metadata.parents = [parentId];
  }
  const res = await driveFetch(FILES_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(metadata)
  });
  return await res.json();
}

async function createFileInFolder(folderId, fileName, mimeType, content) {
  const metadata = { name: fileName, mimeType: mimeType, parents: [folderId] };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', new Blob([content], { type: mimeType }));
  const res = await driveFetch(UPLOAD_API, { method: 'POST', body: form });
  return await res.json();
}

async function initWorkspace() {
  const statusEl = document.getElementById('status');
  try {
    statusEl.textContent = 'Checking for "ontrack" folder in your Google Drive...';
    let rootFolder = await findFolder('ontrack', null);

    if (!rootFolder) {
      statusEl.textContent = 'Creating "ontrack" folder and starter subfolders...';
      rootFolder = await createFolder('ontrack', 'Root workspace for OnTrack', null);
    }

    // Ensure the 4 required subfolders exist; seed index.html from local /templates/
    for (let i = 0; i < SUBFOLDER_CONFIG.length; i++) {
      const cfg = SUBFOLDER_CONFIG[i];
      let sub = await findFolder(cfg.name, rootFolder.id);
      if (!sub) {
        statusEl.textContent = 'Creating subfolder "' + cfg.name + '" from template...';
        sub = await createFolder(cfg.name, cfg.description, rootFolder.id);
        const templateHtml = await TemplateManager.fetchLocalTemplate(cfg.templatePath);
        await createFileInFolder(sub.id, 'index.html', 'text/html', templateHtml);
      }
    }

    // Fetch ALL subfolders inside 'ontrack'
    const listQuery = "'" + rootFolder.id + "' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    const listRes = await driveFetch(FILES_API + '?q=' + encodeURIComponent(listQuery) + '&fields=files(id,name,description)&orderBy=name');
    const listData = await listRes.json();
    const folders = Array.isArray(listData.files) ? listData.files : [];

    renderSubfolderCards(folders);
    statusEl.textContent = 'Workspace ready. Found ' + folders.length + ' subfolders inside "ontrack". Click a folder to open it.';
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
    console.error(err);
  }
}

function renderSubfolderCards(folders) {
  const grid = document.getElementById('folder-grid');
  grid.innerHTML = '';

  folders.forEach(function (folder) {
    const preset = SUBFOLDER_CONFIG.find(function (c) {
      return c.name.toLowerCase() === folder.name.toLowerCase();
    });
    const description = folder.description || (preset ? preset.description : 'Custom workspace folder.');
    const fallbackPath = preset ? preset.templatePath : null;

    const card = document.createElement('div');
    card.className = 'folder-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');

    const titleEl = document.createElement('h3');
    titleEl.textContent = '📁 ' + folder.name;

    const descEl = document.createElement('p');
    descEl.textContent = description;

    const metaEl = document.createElement('div');
    metaEl.className = 'meta';
    metaEl.textContent = 'Click to open folder →';

    card.appendChild(titleEl);
    card.appendChild(descEl);
    card.appendChild(metaEl);

    const handleOpen = function () {
      document.body.classList.add('compact-mode');
      document.querySelectorAll('.folder-card').forEach(function (el) {
        el.classList.remove('active');
      });
      card.classList.add('active');
      TemplateManager.openSubfolder(folder, fallbackPath);
    };

    card.onclick = handleOpen;
    card.onkeydown = function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      }
    };

    grid.appendChild(card);
  });
}

