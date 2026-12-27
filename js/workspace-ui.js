const NAV_TABS = [
  { id: 'expedientes', label: 'Expedientes', path: 'pages/expedientes.html' },
  { id: 'inspeccion', label: 'Inspección Activa', path: 'pages/inspeccion.html' },
  { id: 'plantillas', label: 'Plantilla y Versiones', path: 'pages/plantillas.html' },
  { id: 'bitacora', label: 'Bitácora e Inspectores', path: 'pages/bitacora.html' },
  { id: 'configuracion', label: 'Configuración y Logos', path: 'pages/configuracion.html' }
];

let workspaceFolders = [];

const DriveManager = {
  rootFolderId: null,
  activeTabId: 'expedientes',

  async initWorkspace() {
    const statusEl = document.getElementById('status');
    try {
      if (statusEl) statusEl.textContent = 'Conectando con carpeta "ontrack" en Drive...';

      let rootFolder = await DriveAPI.findFolder('ontrack', null);
      if (!rootFolder) {
        rootFolder = await DriveAPI.createFolder('ontrack', 'Datos UVIE OI-059 · VerifyCR', null);
      }
      this.rootFolderId = rootFolder.id;

      let expFolder = await DriveAPI.findFolder('Expedientes', rootFolder.id);
      if (!expFolder) {
        expFolder = await DriveAPI.createFolder('Expedientes', 'Expedientes de verificación eléctrica (.json)', rootFolder.id);
      }
      workspaceFolders = [rootFolder, expFolder];

      this.renderTopNavTabs();
      this.bindViewerFrameSync();
      document.body.classList.add('has-folders', 'workspace-active');

      this.switchTab('expedientes');
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Error: ' + err.message;
      console.error(err);
    }
  },

  renderTopNavTabs() {
    const navBar = document.getElementById('uvie-top-tabs');
    if (!navBar) return;
    navBar.innerHTML = NAV_TABS.map(tab => `
      <button type="button" class="uvie-tab-btn ${tab.id === this.activeTabId ? 'active' : ''}" data-tab="${tab.id}">
        ${tab.label}
      </button>
    `).join('');

    navBar.querySelectorAll('.uvie-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });
  },

  setActiveTabHighlight(tabId) {
    this.activeTabId = tabId;
    document.querySelectorAll('.uvie-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
  },

  bindViewerFrameSync() {
    const viewerFrame = document.getElementById('viewer-frame');
    if (!viewerFrame || viewerFrame.dataset.syncBound) return;
    viewerFrame.dataset.syncBound = 'true';

    viewerFrame.addEventListener('load', () => {
      try {
        const href = viewerFrame.contentWindow?.location?.href || '';
        const matched = NAV_TABS.find(t => href.includes(t.path) || href.endsWith('/' + t.id + '.html'));
        if (matched) {
          this.setActiveTabHighlight(matched.id);
        }
        if (window.VerifyLang && viewerFrame.contentWindow) {
          viewerFrame.contentWindow.postMessage({ type: 'SET_LANG', lang: window.VerifyLang.current() }, '*');
        }
      } catch (e) {
        // Ignore cross-origin checks if any
      }
    });
  },

  switchTab(tabIdOrPath) {
    const normalized = String(tabIdOrPath || '').toLowerCase();
    const tab = NAV_TABS.find(t =>
      t.id === normalized ||
      t.path.toLowerCase() === normalized ||
      normalized.includes(t.id)
    ) || NAV_TABS[0];

    this.setActiveTabHighlight(tab.id);

    const viewerFrame = document.getElementById('viewer-frame');
    if (!viewerFrame) return;

    viewerFrame.style.display = 'block';
    viewerFrame.removeAttribute('srcdoc');
    viewerFrame.src = tab.path;
  },

  openWorkspaceFolder(folderOrName) {
    const name = typeof folderOrName === 'string' ? folderOrName : (folderOrName?.name || '');
    this.switchTab(name || 'expedientes');
  }
};

window.addEventListener('message', function (event) {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'NAVIGATE_PAGE' && data.page) {
    DriveManager.switchTab(data.page);
  }
});

