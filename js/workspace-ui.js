const NAV_TABS = [
  { id: 'expedientes', label: 'Expedientes', fileName: 'expedientes.html', path: 'pages/expedientes.html' },
  { id: 'inspeccion', label: 'Inspección Activa', fileName: 'inspeccion.html', path: 'pages/inspeccion.html' },
  { id: 'plantillas', label: 'Plantilla y Versiones', fileName: 'plantillas.html', path: 'pages/plantillas.html' },
  { id: 'bitacora', label: 'Bitácora e Inspectores', fileName: 'bitacora.html', path: 'pages/bitacora.html' },
  { id: 'configuracion', label: 'Configuración y Logos', fileName: 'configuracion.html', path: 'pages/configuracion.html' }
];

let workspaceFolders = [];

const DriveManager = {
  rootFolderId: null,
  pagesFolderId: null,
  activeTabId: 'expedientes',
  drivePageFiles: {},
  pageHtmlCache: {},

  async initWorkspace() {
    const statusEl = document.getElementById('status');
    try {
      if (statusEl) statusEl.textContent = 'Conectando con carpeta "ontrack" en Drive...';

      let rootFolder = await DriveAPI.findFolder('ontrack', null);
      if (!rootFolder) {
        rootFolder = await DriveAPI.createFolder('ontrack', 'Datos UVIE OI-059 · VerifyCR', null);
      }
      this.rootFolderId = rootFolder.id;

      // Ensure Expedientes and pages folders exist inside ontrack
      let expFolder = await DriveAPI.findFolder('Expedientes', rootFolder.id);
      if (!expFolder) {
        expFolder = await DriveAPI.createFolder('Expedientes', 'Expedientes de verificación eléctrica (.json)', rootFolder.id);
      }

      let pagesFolder = await DriveAPI.findFolder('pages', rootFolder.id);
      if (!pagesFolder) {
        pagesFolder = await DriveAPI.createFolder('pages', 'Páginas HTML del sistema UVIE OI-059', rootFolder.id);
      }
      this.pagesFolderId = pagesFolder.id;

      workspaceFolders = [rootFolder, expFolder, pagesFolder];

      if (statusEl) statusEl.textContent = 'Sincronizando páginas en Google Drive...';
      await this.syncPagesFolderWithDrive();

      this.renderTopNavTabs();
      document.body.classList.add('has-folders', 'workspace-active');

      // Open default tab from Google Drive
      await this.switchTab('expedientes');
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Error: ' + err.message;
      console.error(err);
    }
  },

  async fetchLocalPageHtml(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error('No se pudo cargar archivo local: ' + path);
    return await res.text();
  },

  async syncPagesFolderWithDrive() {
    const existingFiles = await DriveAPI.listFiles(this.pagesFolderId);
    const byName = {};
    existingFiles.forEach(f => {
      byName[f.name.toLowerCase()] = f;
    });

    await Promise.all(NAV_TABS.map(async (tab) => {
      const key = tab.fileName.toLowerCase();
      if (byName[key]) {
        this.drivePageFiles[tab.id] = byName[key];
      } else {
        // File does not exist in Google Drive yet: read local file and upload to ontrack/pages
        const localHtml = await this.fetchLocalPageHtml(tab.path);
        const created = await DriveAPI.createFile(this.pagesFolderId, tab.fileName, 'text/html', localHtml);
        this.drivePageFiles[tab.id] = created;
        this.pageHtmlCache[tab.id] = localHtml;
      }
    }));
  },

  async getPageHtmlFromDrive(tab, forceRefresh = false) {
    if (!forceRefresh && this.pageHtmlCache[tab.id]) {
      return this.pageHtmlCache[tab.id];
    }

    let fileRecord = this.drivePageFiles[tab.id];
    if (!fileRecord) {
      await this.syncPagesFolderWithDrive();
      fileRecord = this.drivePageFiles[tab.id];
    }

    if (fileRecord && fileRecord.id) {
      const html = await DriveAPI.getFileText(fileRecord.id);
      this.pageHtmlCache[tab.id] = html;
      return html;
    }

    const fallbackHtml = await this.fetchLocalPageHtml(tab.path);
    this.pageHtmlCache[tab.id] = fallbackHtml;
    return fallbackHtml;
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

  injectNavigationBridge(rawHtml) {
    const baseHref = new URL('pages/', window.location.href).href;
    const bridgeScript = `
      <base href="${baseHref}">
      <script>
        (function () {
          function routeToParentPage(target) {
            if (!target) return false;
            var clean = String(target).split('#')[0].split('?')[0];
            var fileName = clean.substring(clean.lastIndexOf('/') + 1).toLowerCase();
            if (fileName.endsWith('.html') && window.parent && window.parent !== window) {
              window.parent.postMessage({ type: 'NAVIGATE_PAGE', page: fileName }, '*');
              return true;
            }
            return false;
          }

          document.addEventListener('click', function (e) {
            var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (link && routeToParentPage(link.getAttribute('href'))) {
              e.preventDefault();
            }
          }, true);

          window.navigatePage = function (pageFile) {
            if (!routeToParentPage(pageFile)) {
              window.location.href = pageFile;
            }
          };
        })();
      <\/script>
    `;

    if (/<head[^>]*>/i.test(rawHtml)) {
      return rawHtml.replace(/<head[^>]*>/i, match => match + '\n' + bridgeScript);
    }
    return bridgeScript + '\n' + rawHtml;
  },

  async switchTab(tabIdOrFileName, forceRefresh = false) {
    const normalized = String(tabIdOrFileName || '').toLowerCase();
    const tab = NAV_TABS.find(t =>
      t.id === normalized ||
      t.fileName.toLowerCase() === normalized ||
      t.path.toLowerCase() === normalized ||
      normalized.includes(t.id)
    ) || NAV_TABS[0];

    this.activeTabId = tab.id;

    document.querySelectorAll('.uvie-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab.id);
    });

    const viewerFrame = document.getElementById('viewer-frame');
    if (!viewerFrame) return;

    const rawHtml = await this.getPageHtmlFromDrive(tab, forceRefresh);
    const preparedHtml = this.injectNavigationBridge(rawHtml);

    viewerFrame.onload = function () {
      if (window.VerifyLang && viewerFrame.contentWindow) {
        viewerFrame.contentWindow.postMessage({ type: 'SET_LANG', lang: window.VerifyLang.current() }, '*');
      }
    };

    viewerFrame.style.display = 'block';
    viewerFrame.removeAttribute('src');
    viewerFrame.srcdoc = preparedHtml;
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

