const NAV_TABS = [
  { id: 'expedientes', label: 'Expedientes', path: 'templates/expedientes/index.html' },
  { id: 'inspeccion', label: 'Inspección Activa', path: 'templates/inspeccion/index.html' },
  { id: 'plantillas', label: 'Plantilla y Versiones', path: 'templates/plantillas/index.html' },
  { id: 'bitacora', label: 'Bitácora e Inspectores', path: 'templates/bitacora/index.html' },
  { id: 'configuracion', label: 'Configuración y Logos', path: 'templates/configuracion/index.html' }
];

let workspaceFolders = [];

const DriveManager = {
  rootFolderId: null,
  activeTabId: 'expedientes',
  templateCache: {},

  async initWorkspace() {
    const statusEl = document.getElementById('status');
    try {
      if (statusEl) statusEl.textContent = 'Conectando con carpeta "ontrack" en Drive...';

      let rootFolder = await DriveAPI.findFolder('ontrack', null);
      if (!rootFolder) {
        rootFolder = await DriveAPI.createFolder('ontrack', 'Datos UVIE OI-059 · VerifyCR', null);
      }
      this.rootFolderId = rootFolder.id;

      // Ensure only the Expedientes data folder exists inside ontrack
      let expFolder = await DriveAPI.findFolder('Expedientes', rootFolder.id);
      if (!expFolder) {
        expFolder = await DriveAPI.createFolder('Expedientes', 'Expedientes de verificación eléctrica (.json)', rootFolder.id);
      }
      workspaceFolders = [rootFolder, expFolder];

      this.renderTopNavTabs();
      document.body.classList.add('has-folders', 'workspace-active');

      // Open default tab immediately
      await this.switchTab('expedientes');

      // Pre-warm remaining tabs in background
      Promise.allSettled(NAV_TABS.map(t => this.fetchTabHtml(t.path)));
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Error: ' + err.message;
      console.error(err);
    }
  },

  async fetchTabHtml(path) {
    if (this.templateCache[path]) return this.templateCache[path];
    const res = await fetch(path);
    if (!res.ok) throw new Error('No se pudo cargar ' + path);
    const html = await res.text();
    this.templateCache[path] = html;
    return html;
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

  async switchTab(tabId) {
    const normalized = String(tabId || '').toLowerCase();
    const tab = NAV_TABS.find(t =>
      t.id === normalized ||
      t.path.toLowerCase().includes(normalized)
    ) || NAV_TABS[0];

    this.activeTabId = tab.id;

    document.querySelectorAll('.uvie-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab.id);
    });

    const viewerFrame = document.getElementById('viewer-frame');
    if (!viewerFrame) return;

    const html = await this.fetchTabHtml(tab.path);
    viewerFrame.style.display = 'block';
    viewerFrame.removeAttribute('srcdoc');
    viewerFrame.srcdoc = html;
  },

  // Compatibility bridge for Expedientes -> Inspeccion-Activa navigation
  openWorkspaceFolder(folderOrName) {
    const name = typeof folderOrName === 'string' ? folderOrName : (folderOrName?.name || '');
    if (name.toLowerCase().includes('inspeccion')) {
      this.switchTab('inspeccion');
    } else if (name.toLowerCase().includes('plantilla')) {
      this.switchTab('plantillas');
    } else if (name.toLowerCase().includes('bitacora')) {
      this.switchTab('bitacora');
    } else if (name.toLowerCase().includes('config')) {
      this.switchTab('configuracion');
    } else {
      this.switchTab('expedientes');
    }
  }
};

// Listen for navigation requests sent from inside iframe templates
window.addEventListener('message', function (event) {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'NAVIGATE_TAB' && data.tabId) {
    DriveManager.switchTab(data.tabId);
  }
});

