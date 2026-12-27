window.onload = function () {
  const authBtn = document.getElementById('auth-btn');
  const compactAuthBtn = document.getElementById('compact-auth-btn');
  const authLabel = document.getElementById('auth-label');
  const statusEl = document.getElementById('status');

  const SESSION_KEY = 'verifycr_oauth_session';

  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (saved && saved.accessToken) {
      accessToken = saved.accessToken;
      tokenExpiry = saved.tokenExpiry || 0;
    }
  } catch (e) {
    // Ignore storage read errors
  }

  function saveSession(token, expiry) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ accessToken: token, tokenExpiry: expiry }));
    } catch (e) {}
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function updateAuthUI(connected) {
    document.querySelectorAll('.status-dot').forEach(function (dot) {
      dot.classList.toggle('connected', connected);
      dot.classList.toggle('disconnected', !connected);
    });
    if (authLabel) {
      authLabel.textContent = connected
        ? (window.VerifyLang ? window.VerifyLang.t('connected_btn') : 'Conectado')
        : (window.VerifyLang ? window.VerifyLang.t('login_btn') : 'Iniciar sesión con Google');
    }
  }

  const gsiScript = document.createElement('script');
  gsiScript.src = 'https://google.com';
  gsiScript.async = true;
  gsiScript.defer = true;
  gsiScript.onload = async function () {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: async function (resp) {
        if (resp.error !== undefined) {
          if (statusEl) statusEl.textContent = 'Error de acceso: ' + resp.error;
          return;
        }
        accessToken = resp.access_token;
        tokenExpiry = Date.now() + ((resp.expires_in || 3599) * 1000) - 60000;
        saveSession(accessToken, tokenExpiry);
        updateAuthUI(true);
        if (pendingRefreshResolve) {
          pendingRefreshResolve(accessToken);
          pendingRefreshResolve = null;
        } else {
          DriveManager.initWorkspace();
        }
      }
    });

    if (accessToken) {
      updateAuthUI(true);
      if (isTokenValid()) {
        DriveManager.initWorkspace();
      } else {
        if (statusEl) statusEl.textContent = 'Restaurando sesión de Google Drive...';
        try {
          await refreshAccessTokenSilently();
          saveSession(accessToken, tokenExpiry);
          DriveManager.initWorkspace();
        } catch (err) {
          accessToken = null;
          tokenExpiry = 0;
          clearSession();
          updateAuthUI(false);
          if (statusEl) statusEl.textContent = 'La sesión expiró. Inicia sesión con Google para continuar.';
        }
      }
    }
  };
  document.head.appendChild(gsiScript);

  function handleAuthClick() {
    if (accessToken) {
      google.accounts.oauth2.revoke(accessToken, function () {});
      accessToken = null;
      tokenExpiry = 0;
      clearSession();
      updateAuthUI(false);
      document.body.classList.remove('has-folders', 'workspace-active');
      if (statusEl) {
        statusEl.innerHTML = window.VerifyLang
          ? window.VerifyLang.t('login_status_default')
          : 'Conecta tu cuenta autorizada de Google para abrir tu espacio <strong>ontrack</strong>.';
      }
    } else if (tokenClient) {
      tokenClient.requestAccessToken({ prompt: '' });
    } else if (statusEl) {
      statusEl.textContent = 'Cargando servicios de Google, intenta de nuevo en un segundo...';
    }
  }

  if (authBtn) authBtn.onclick = handleAuthClick;
  if (compactAuthBtn) compactAuthBtn.onclick = handleAuthClick;
};

