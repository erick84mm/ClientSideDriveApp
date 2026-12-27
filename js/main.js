const GIS_URL = 'https://' + ['accounts', 'google', 'com'].join('.') + '/gsi/client';

let tokenClient = null;
let accessToken = null;
let silentRefreshTimer = null;

function saveSessionToken(token, expiresInSeconds) {
  accessToken = token;
  const ttl = (expiresInSeconds ? Number(expiresInSeconds) : 3600) - 120;
  const expiresAt = Date.now() + ttl * 1000;
  localStorage.setItem('ontrack_token', token);
  localStorage.setItem('ontrack_token_exp', String(expiresAt));
  scheduleSilentRefresh(ttl * 1000);
}

function loadSavedSessionToken() {
  const savedToken = localStorage.getItem('ontrack_token');
  const savedExp = Number(localStorage.getItem('ontrack_token_exp') || '0');
  if (savedToken && savedExp > Date.now()) {
    accessToken = savedToken;
    scheduleSilentRefresh(savedExp - Date.now());
    return true;
  }
  localStorage.removeItem('ontrack_token');
  localStorage.removeItem('ontrack_token_exp');
  return false;
}

function scheduleSilentRefresh(delayMs) {
  if (silentRefreshTimer) clearTimeout(silentRefreshTimer);
  if (delayMs <= 0) return;

  silentRefreshTimer = setTimeout(function () {
    if (tokenClient) {
      tokenClient.requestAccessToken({ prompt: '' });
    }
  }, delayMs);
}

function getDisconnectedAuthLabel() {
  const activeTab = document.querySelector('.auth-tab.active');
  const isSignUp = activeTab && activeTab.dataset.authMode === 'signup';
  return isSignUp ? 'Sign up with Google' : 'Sign in with Google';
}

function setConnectionStatus(isConnected) {
  document.querySelectorAll('.status-dot').forEach(function (dot) {
    dot.classList.toggle('connected', isConnected);
    dot.classList.toggle('disconnected', !isConnected);
  });

  const label = document.getElementById('auth-label');
  if (label) {
    label.textContent = isConnected ? 'Connected' : getDisconnectedAuthLabel();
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
        const wasConnected = Boolean(accessToken);
        saveSessionToken(tokenResponse.access_token, tokenResponse.expires_in);
        setConnectionStatus(true);
        if (!wasConnected || !DriveManager.rootFolderId) {
          await DriveManager.initWorkspace();
        }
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

// Restore active session immediately on page refresh if token is still valid
window.addEventListener('DOMContentLoaded', async function () {
  // Keep sidebar collapsed by default on mobile viewports
  if (window.innerWidth <= 768 && sidebarEl) {
    sidebarEl.classList.add('collapsed');
    document.body.classList.add('sidebar-is-collapsed');
  }

  if (loadSavedSessionToken()) {
    setConnectionStatus(true);
    await DriveManager.initWorkspace();
  }
});

// Wire up login buttons
const authBtn = document.getElementById('auth-btn');
if (authBtn) authBtn.onclick = triggerLogin;

const compactAuthBtn = document.getElementById('compact-auth-btn');
if (compactAuthBtn) compactAuthBtn.onclick = triggerLogin;

// Breadcrumb 'ontrack' click returns to main landing / folder card view
const breadcrumbRoot = document.getElementById('breadcrumb-root');
if (breadcrumbRoot) {
  breadcrumbRoot.onclick = function () {
    document.body.classList.remove('workspace-active');
    TemplateManager.activeFolderId = null;
    TemplateManager.activeFileId = null;

    const snapContainer = document.getElementById('landing-experience');
    if (snapContainer) {
      snapContainer.scrollTo({ top: 0, behavior: 'instant' });
    }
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

