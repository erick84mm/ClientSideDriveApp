const GOOGLE_APIS = 'https://' + ['www', 'googleapis', 'com'].join('.');
const SCOPES = GOOGLE_APIS + '/auth/drive.file';
const FILES_API = GOOGLE_APIS + '/drive/v3/files';
const UPLOAD_API = GOOGLE_APIS + '/upload/drive/v3/files?uploadType=multipart';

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

let workspaceFolders = [];

async function driveFetch(url, options) {
  const opts = options || {};
  const headers = Object.assign({ Authorization: 'Bearer ' + accessToken }, opts.headers || {});
  const res = await fetch(url, Object.assign({}, opts, { headers: headers }));
  if (res.status === 401) {
    accessToken = null;
    setConnectionStatus(false);
    throw new Error('Session expired. Click the red status circle to reconnect.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Drive API error (' + res.status + '): ' + errText);
  }
  return res;
}

const DriveManager = {
  async findFolder(name, parentId) {
    let query = "name = '" + name + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    if (parentId) {
      query += " and '" + parentId + "' in parents";
    }
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,description)');
    const data = await res.json();
    return Array.isArray(data.files) && data.files.length > 0 ? data.files[0] : null;
  },

  async createFolder(name, description, parentId) {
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
  },

  async createFileInFolder(folderId, fileName, mimeType, content) {
    const metadata = { name: fileName, mimeType: mimeType, parents: [folderId] };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', new Blob([content], { type: mimeType }));
    const res = await driveFetch(UPLOAD_API, { method: 'POST', body: form });
    return await res.json();
  },

  async updateFileContent(fileId, mimeType, content) {
    const metadata = { mimeType: mimeType };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', new Blob([content], { type: mimeType }));

    const res = await driveFetch(
      GOOGLE_APIS + '/upload/drive/v3/files/' + fileId + '?uploadType=multipart',
      {
        method: 'PATCH',
        body: form
      }
    );
    return await res.json();
  },


  async initWorkspace() {
    const statusEl = document.getElementById('status');
    try {
      statusEl.textContent = 'Checking for "ontrack" folder in your Google Drive...';
      let rootFolder = await this.findFolder('ontrack', null);

      if (!rootFolder) {
        statusEl.textContent = 'Creating "ontrack" folder and starter subfolders...';
        rootFolder = await this.createFolder('ontrack', 'Root workspace for OnTrack', null);
      }

      for (let i = 0; i < SUBFOLDER_CONFIG.length; i++) {
        const cfg = SUBFOLDER_CONFIG[i];
        let sub = await this.findFolder(cfg.name, rootFolder.id);
        if (!sub) {
          statusEl.textContent = 'Creating subfolder "' + cfg.name + '" from template...';
          sub = await this.createFolder(cfg.name, cfg.description, rootFolder.id);
          const templateHtml = await TemplateManager.fetchLocalTemplate(cfg.templatePath);
          await this.createFileInFolder(sub.id, 'index.html', 'text/html', templateHtml);
        }
      }

      const listQuery = "'" + rootFolder.id + "' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
      const listRes = await driveFetch(FILES_API + '?q=' + encodeURIComponent(listQuery) + '&fields=files(id,name,description)&orderBy=name');
      const listData = await listRes.json();
      workspaceFolders = Array.isArray(listData.files) ? listData.files : [];

      this.renderSubfolderCards(workspaceFolders);
      this.renderBreadcrumbDropdown();
      this.renderSidebarTree();

      for (let j = 0; j < workspaceFolders.length; j++) {
        await TemplateManager.listFolderFiles(workspaceFolders[j].id);
      }
      this.renderSidebarTree();

      statusEl.textContent = 'Workspace ready. Found ' + workspaceFolders.length + ' subfolders inside "ontrack". Click a folder to open it.';
    } catch (err) {
      statusEl.textContent = 'Error: ' + err.message;
      console.error(err);
    }
  },

  getFallbackPath(folderName) {
    const preset = SUBFOLDER_CONFIG.find(function (c) {
      return c.name.toLowerCase() === folderName.toLowerCase();
    });
    return preset ? preset.templatePath : null;
  },

  openWorkspaceFolder(folder, specificFileId) {
    const self = this;
    document.body.classList.add('workspace-active');
    TemplateManager.openSubfolder(folder, this.getFallbackPath(folder.name), specificFileId).then(function () {
      self.renderBreadcrumbDropdown();
      self.renderSidebarTree();
    });
  },

  renderSubfolderCards(folders) {
    const self = this;
    const grid = document.getElementById('folder-grid');
    if (!grid) return;
    grid.innerHTML = '';

    folders.forEach(function (folder) {
      const preset = SUBFOLDER_CONFIG.find(function (c) {
        return c.name.toLowerCase() === folder.name.toLowerCase();
      });
      const description = folder.description || (preset ? preset.description : 'Custom workspace folder.');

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
        self.openWorkspaceFolder(folder, null);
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
  },

  renderBreadcrumbDropdown() {
    const self = this;
    const menu = document.getElementById('breadcrumb-menu');
    if (!menu) return;
    menu.innerHTML = '';

    workspaceFolders.forEach(function (folder) {
      const item = document.createElement('button');
      item.className = 'dropdown-item';
      if (folder.id === TemplateManager.activeFolderId) {
        item.classList.add('active');
      }
      item.textContent = '📁 ' + folder.name;
      item.onclick = function (e) {
        e.stopPropagation();
        self.openWorkspaceFolder(folder, null);
      };
      menu.appendChild(item);
    });
  },

  renderSidebarTree() {
    const self = this;
    const tree = document.getElementById('sidebar-tree');
    if (!tree) return;
    tree.innerHTML = '';

    workspaceFolders.forEach(function (folder) {
      const folderWrap = document.createElement('div');
      folderWrap.className = 'tree-folder';

      const folderBtn = document.createElement('button');
      folderBtn.className = 'tree-folder-btn';
      if (folder.id === TemplateManager.activeFolderId) {
        folderBtn.classList.add('active');
      }
      folderBtn.textContent = '📁 ' + folder.name;
      folderBtn.onclick = function () {
        self.openWorkspaceFolder(folder, null);
      };
      folderWrap.appendChild(folderBtn);

      const files = TemplateManager.folderFilesCache[folder.id] || [];
      if (files.length > 0) {
        const filesList = document.createElement('div');
        filesList.className = 'tree-files';

        files.forEach(function (file) {
          const fileBtn = document.createElement('button');
          fileBtn.className = 'tree-file-btn';
          if (file.id === TemplateManager.activeFileId) {
            fileBtn.classList.add('active');
          }
          fileBtn.textContent = '📄 ' + file.name;
          fileBtn.onclick = function () {
            self.openWorkspaceFolder(folder, file.id);
          };
          filesList.appendChild(fileBtn);
        });

        folderWrap.appendChild(filesList);
      }

      tree.appendChild(folderWrap);
    });
  }
};

