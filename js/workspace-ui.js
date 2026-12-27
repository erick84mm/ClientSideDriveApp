const SUBFOLDER_CONFIG = [
  {
    name: 'Expedientes',
    description: 'Mis Reportes / Auditoría — Expedientes R01, R02 y R03.',
    templatePath: 'templates/expedientes/index.html'
  },
  {
    name: 'Inspeccion-Activa',
    description: 'Formulario de verificación eléctrica en campo (R01, R02, R03).',
    templatePath: 'templates/inspeccion/index.html'
  },
  {
    name: 'Plantilla-Versiones',
    description: 'Editor de ítems R01/R02/R03 y control de versiones.',
    templatePath: 'templates/plantillas/index.html'
  },
  {
    name: 'Bitacora-Inspectores',
    description: 'Gestión de inspectores (CFIA/CAPDEE) y bitácora de auditoría.',
    templatePath: 'templates/bitacora/index.html'
  },
  {
    name: 'Configuracion-Logos',
    description: 'Conexión Google Drive / Apps Script y logos institucionales PDF.',
    templatePath: 'templates/configuracion/index.html'
  }
];

let workspaceFolders = [];

const DriveManager = {
  rootFolderId: null,

  async refreshFolderList() {
    if (!this.rootFolderId) return [];
    workspaceFolders = await DriveAPI.listSubfolders(this.rootFolderId);

    this.renderSubfolderCards(workspaceFolders);
    this.renderBreadcrumbDropdown();
    this.renderSidebarTree();
    return workspaceFolders;
  },

  async addSubfolder(name, description) {
    if (!this.rootFolderId) {
      throw new Error('Root "ontrack" folder not loaded yet.');
    }
    const newFolder = await DriveAPI.createFolder(name, description || 'Custom workspace folder.', this.rootFolderId);
    const starterHtml =
      '<!DOCTYPE html>\n<html lang="es">\n<head>\n' +
      '  <meta charset="UTF-8">\n' +
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      '  <title>' + name + '</title>\n' +
      '  <link rel="stylesheet" href="styles.css">\n' +
      '</head>\n' +
      '<body style="font-family: system-ui, -apple-system, sans-serif; max-width: 860px; margin: 0 auto; padding: 20px 16px; color: #1e293b; line-height: 1.6;">\n' +
      '  <h1>📁 ' + name + '</h1>\n  <p>' + (description || 'Bienvenido a esta carpeta de trabajo.') + '</p>\n' +
      '  <script src="main.js"><\/script>\n' +
      '</body>\n</html>';

    await Promise.all([
      DriveAPI.createFile(newFolder.id, 'index.html', 'text/html', starterHtml),
      DriveAPI.createFile(newFolder.id, 'styles.css', 'text/css', '/* Estilos personalizados para ' + name + ' */\n'),
      DriveAPI.createFile(newFolder.id, 'main.js', 'application/javascript', '// Lógica personalizada para ' + name + '\n')
    ]);

    await this.refreshFolderList();
    return newFolder;
  },

  async initWorkspace() {
    const statusEl = document.getElementById('status');
    try {
      if (statusEl) statusEl.textContent = 'Cargando espacio de trabajo...';
      let rootFolder = await DriveAPI.findFolder('ontrack', null);

      if (!rootFolder) {
        if (statusEl) statusEl.textContent = 'Inicializando espacio "ontrack"...';
        rootFolder = await DriveAPI.createFolder('ontrack', 'Root workspace for VerifyCR · UVIE OI-059', null);
      }

      this.rootFolderId = rootFolder.id;

      // 1. Fetch existing subfolders in a single API request
      let existingSubfolders = await DriveAPI.listSubfolders(rootFolder.id);
      const existingNames = new Set(existingSubfolders.map(function (f) {
        return f.name.toLowerCase();
      }));

      // 2. Only create missing UVIE OI-059 folders (uploads index.html, styles.css, main.js)
      const missingConfigs = SUBFOLDER_CONFIG.filter(function (cfg) {
        return !existingNames.has(cfg.name.toLowerCase());
      });

      if (missingConfigs.length > 0) {
        if (statusEl) statusEl.textContent = 'Creando módulos del sistema UVIE OI-059...';
        await Promise.all(missingConfigs.map(async function (cfg) {
          const sub = await DriveAPI.createFolder(cfg.name, cfg.description, rootFolder.id);
          const [htmlTpl, localCss, localJs] = await Promise.all([
            TemplateManager.fetchLocalTemplate(cfg.dir + '/index.html'),
            TemplateManager.fetchLocalTemplate(cfg.dir + '/styles.css'),
            TemplateManager.fetchLocalTemplate(cfg.dir + '/main.js')
          ]);
          await Promise.all([
            DriveAPI.createFile(sub.id, 'index.html', 'text/html', htmlTpl),
            DriveAPI.createFile(sub.id, 'styles.css', 'text/css', localCss),
            DriveAPI.createFile(sub.id, 'main.js', 'application/javascript', localJs)
          ]);
        }));
        existingSubfolders = await DriveAPI.listSubfolders(rootFolder.id);
      }

      workspaceFolders = existingSubfolders;
      this.renderSubfolderCards(workspaceFolders);
      this.renderBreadcrumbDropdown();
      this.renderSidebarTree();

      document.body.classList.add('has-folders');
      if (statusEl) statusEl.textContent = 'Espacio listo. Selecciona un módulo para abrirlo.';

      // 3. Enter the workspace immediately into the first folder
      if (workspaceFolders.length > 0) {
        this.openWorkspaceFolder(workspaceFolders[0], null);
      }

      // 4. Populate sidebar file lists silently in the background
      const self = this;
      Promise.all(workspaceFolders.map(function (folder) {
        return TemplateManager.listFolderFiles(folder.id, false);
      })).then(function () {
        self.renderSidebarTree();
      });
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Error: ' + err.message;
      console.error(err);
    }
  },

  getFallbackPath(folderName) {
    const preset = SUBFOLDER_CONFIG.find(function (c) {
      return c.name.toLowerCase() === folderName.toLowerCase();
    });
    return preset ? preset.dir + '/index.html' : null;
  },

  openWorkspaceFolder(folder, specificFileId) {
    const self = this;
    document.body.classList.add('workspace-active');

    // Auto-close slide-over sidebar on mobile viewports when opening a folder or file
    if (window.innerWidth <= 768) {
      const sidebarEl = document.getElementById('sidebar');
      if (sidebarEl && !sidebarEl.classList.contains('collapsed')) {
        sidebarEl.classList.add('collapsed');
        document.body.classList.add('sidebar-is-collapsed');
      }
    }

    TemplateManager.openSubfolder(folder, this.getFallbackPath(folder.name), specificFileId, false).then(function () {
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
      const description = folder.description || (preset ? preset.description : 'Carpeta personalizada.');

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
      metaEl.textContent = 'Abrir módulo →';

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

      const folderRow = document.createElement('div');
      folderRow.className = 'tree-folder-row';

      const folderBtn = document.createElement('button');
      folderBtn.className = 'tree-folder-btn';
      if (folder.id === TemplateManager.activeFolderId) {
        folderBtn.classList.add('active');
      }
      folderBtn.textContent = '📁 ' + folder.name;
      folderBtn.onclick = function () {
        self.openWorkspaceFolder(folder, null);
      };

      const folderActions = document.createElement('div');
      folderActions.className = 'tree-folder-actions';

      const renameBtn = document.createElement('button');
      renameBtn.className = 'tree-mini-btn';
      renameBtn.title = 'Renombrar carpeta';
      renameBtn.textContent = '✎';
      renameBtn.onclick = function (e) {
        e.stopPropagation();
        ModalManager.handleRenameFolder(folder);
      };

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'tree-mini-btn danger';
      deleteBtn.title = 'Mover carpeta a la Papelera';
      deleteBtn.textContent = '×';
      deleteBtn.onclick = function (e) {
        e.stopPropagation();
        ModalManager.handleDeleteFolder(folder);
      };

      folderActions.appendChild(renameBtn);
      folderActions.appendChild(deleteBtn);

      folderRow.appendChild(folderBtn);
      folderRow.appendChild(folderActions);
      folderWrap.appendChild(folderRow);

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

