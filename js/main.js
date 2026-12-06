const CLIENT_ID = ['645990564697-2g3llvjuhd3qmdvi3cnbj6v2e5hgps22', 'apps', 'googleusercontent', 'com'].join('.');
const GIS_URL = 'https://' + ['accounts', 'google', 'com'].join('.') + '/gsi/client';

let tokenClient = null;
let accessToken = null;

function setConnectionStatus(isConnected) {
  document.querySelectorAll('.status-dot').forEach(function (dot) {
    dot.classList.toggle('connected', isConnected);
    dot.classList.toggle('disconnected', !isConnected);
  });

  const label = document.getElementById('auth-label');
  if (label) {
    label.textContent = isConnected ? 'Connected' : 'Sign in with Google';
  }

  const titleText = isConnected
    ? 'Connected to Google Drive (Click to reconnect)'
    : 'Disconnected — Click to sign in with Google';

  const authBtn = document.getElementById('auth-btn');
  const compactAuthBtn = document.getElementById('compact-auth-btn');
  if (authBtn) authBtn.title = titleText;
  if (compactAuthBtn) compactAuthBtn.title = titleText;
}

function triggerLogin() {
  if (!tokenClient) {
    const statusEl = document.getElementById('status');
    if (statusEl) {
      statusEl.textContent = 'Google sign-in script is still loading, please try again in a second.';
    }
    return;
  }
  tokenClient.requestAccessToken({ prompt: 'consent' });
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
        await DriveManager.initWorkspace();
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

// Wire up login buttons
const authBtn = document.getElementById('auth-btn');
if (authBtn) authBtn.onclick = triggerLogin;

const compactAuthBtn = document.getElementById('compact-auth-btn');
if (compactAuthBtn) compactAuthBtn.onclick = triggerLogin;

// Breadcrumb 'ontrack' click returns to main card index
const breadcrumbRoot = document.getElementById('breadcrumb-root');
if (breadcrumbRoot) {
  breadcrumbRoot.onclick = function () {
    document.body.classList.remove('workspace-active');
    TemplateManager.activeFolderId = null;
    TemplateManager.activeFileId = null;
  };
}

// Sidebar open / hide controls
const sidebarEl = document.getElementById('sidebar');
const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
const sidebarOpenBtn = document.getElementById('sidebar-open-btn');

if (sidebarCloseBtn && sidebarEl) {
  sidebarCloseBtn.onclick = function () {
    sidebarEl.classList.add('collapsed');
    document.body.classList.add('sidebar-is-collapsed');
  };
}

if (sidebarOpenBtn && sidebarEl) {
  sidebarOpenBtn.onclick = function () {
    sidebarEl.classList.remove('collapsed');
    document.body.classList.remove('sidebar-is-collapsed');
  };
}

