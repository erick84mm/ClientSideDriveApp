const GIS_URL = 'https://' + ['accounts', 'google', 'com'].join('.') + '/gsi/client';

let tokenClient = null;
let accessToken = null;
let silentRefreshTimer = null;

function renderUserProfile(profile) {
  window.currentGoogleUser = profile || null;
  const userNameEl = document.getElementById('user-display-name');
  if (!userNameEl) return;

  if (profile && profile.displayName) {
    userNameEl.textContent = profile.displayName;
    userNameEl.title = profile.email || profile.displayName;
    userNameEl.style.display = 'inline-block';
  } else {
    userNameEl.textContent = '';
    userNameEl.title = '';
    userNameEl.style.display = 'none';
  }
}

async function fetchAndStoreUserProfile() {
  try {
    const profile = await DriveAPI.getUserProfile();
    localStorage.setItem('ontrack_user_profile', JSON.stringify(profile));
    renderUserProfile(profile);
  } catch (err) {
    console.warn('No se pudo obtener el perfil de usuario:', err);
  }
}

function loadSavedUserProfile() {
  try {
    const raw = localStorage.getItem('ontrack_user_profile');
    if (!raw) return null;
    const profile = JSON.parse(raw);
    renderUserProfile(profile);
    return profile;
  } catch (e) {
    localStorage.removeItem('ontrack_user_profile');
    return null;
  }
}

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
  localStorage.removeItem('ontrack_user_profile');
  renderUserProfile(null);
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

function setConnectionStatus(isConnected) {
  document.querySelectorAll('.status-dot').forEach(function (dot) {
    dot.classList.toggle('connected', isConnected);
    dot.classList.toggle('disconnected', !isConnected);
  });

  if (!isConnected) {
    renderUserProfile(null);
  }

  const label = document.getElementById('auth-label');
  if (label) {
    label.textContent = isConnected
      ? (window.VerifyLang ? window.VerifyLang.t('connected_btn') : 'Conectado')
      : (window.VerifyLang ? window.VerifyLang.t('login_btn') : 'Iniciar sesión con Google');
  }

  const titleText = isConnected
    ? 'Conectado a Google Drive (Haz clic para reconectar)'
    : 'Desconectado — Haz clic para iniciar sesión con Google';

  const authBtn = document.getElementById('auth-btn');
  const compactAuthBtn = document.getElementById('compact-auth-btn');
  if (authBtn) authBtn.title = titleText;
  if (compactAuthBtn) compactAuthBtn.title = titleText;
}

function triggerLogin() {
  if (!tokenClient) {
    const statusEl = document.getElementById('status');
    if (statusEl) {
      statusEl.textContent = 'Cargando servicios de Google, intenta de nuevo en un segundo...';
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
        await fetchAndStoreUserProfile();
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
    statusEl.textContent = 'Error: No se pudo cargar el script de Google Identity Services.';
  }
};
document.head.appendChild(gisScript);

// Restore active session immediately on page refresh if token is still valid
window.addEventListener('DOMContentLoaded', async function () {
  if (loadSavedSessionToken()) {
    setConnectionStatus(true);
    const cachedProfile = loadSavedUserProfile();
    if (!cachedProfile) {
      await fetchAndStoreUserProfile();
    }
    await DriveManager.initWorkspace();
  }
});

// Wire up login buttons
const authBtn = document.getElementById('auth-btn');
if (authBtn) authBtn.onclick = triggerLogin;

const compactAuthBtn = document.getElementById('compact-auth-btn');
if (compactAuthBtn) compactAuthBtn.onclick = triggerLogin;

