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
      '<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="UTF-8"><title>' + name + '</title></head>\n' +
      '<body style="font-family: system-ui, sans-serif; padding: 24px; color: #1e293b;">\n' +
      '  <h1>📁 ' + name + '</h1>\n  <p>' + (description || 'Welcome to your new workspace folder.') + '</p>\n' +
      '</body>\n</html>';

    await DriveAPI.createFile(newFolder.id, 'index.html', 'text/html', starterHtml);
    await this.refreshFolderList();
    return newFolder;
  },

  async initWorkspace() {
    const statusEl = document.getElementById('status');
    try {
      let rootFolder = null;
      const savedRootId = localStorage.getItem('ontrack_folder_id');

      // 1. Reuse previously linked 'ontrack' folder if still valid
      if (savedRootId) {
        try {
          const meta = await DriveAPI.getFileMetadata(savedRootId);
          if (meta && !meta.trashed && meta.name.toLowerCase() === 'ontrack') {
            rootFolder = meta;
          } else {
            localStorage.removeItem('ontrack_folder_id');
          }
        } catch (e) {
          localStorage.removeItem('ontrack_folder_id');
        }
      }

      // 2. If not linked yet: create 'ontrack' if needed, then select it once via Google Picker
      if (!rootFolder) {
        statusEl.textContent = 'Checking for "ontrack" folder...';
        const appCreatedRoot = await DriveAPI.findFolder('ontrack', null);

        if (!appCreatedRoot) {
          statusEl.textContent = 'Creating "ontrack" folder in your Google Drive...';
          await DriveAPI.createFolder('ontrack', 'Root workspace for OnTrack', null);
        }

        statusEl.textContent = 'Please select the "ontrack" folder in the popup to grant access...';
        rootFolder = await PickerManager.selectOntrackFolder();
      }

      this.rootFolderId = rootFolder.id;

      // 3. Ensure starter subfolders exist inside 'ontrack'
      for (let i = 0; i < SUBFOLDER_CONFIG.length; i++) {
        const cfg = SUBFOLDER_CONFIG[i];
        let sub = await DriveAPI.findFolder(cfg.name, rootFolder.id);
        if (!sub) {
          statusEl.textContent = 'Creating subfolder "' + cfg.name + '" from template...';
          sub = await DriveAPI.createFolder(cfg.name, cfg.description, rootFolder.id);
          const templateHtml = await TemplateManager.fetchLocalTemplate(cfg.templatePath);
          await DriveAPI.createFile(sub.id, 'index.html', 'text/html', templateHtml);
        }
      }

      await this.refreshFolderList();

      await Promise.all(workspaceFolders.map(function (folder) {
        return TemplateManager.listFolderFiles(folder.id, true);
      }));
      this.renderSidebarTree();

      statusEl.textContent = 'Workspace ready. Found ' + workspaceFolders.length + ' subfolders inside "ontrack". Click a folder to open it.';
    } catch (err) {
      statusEl.textContent = 'Notice: ' + err.message;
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
      renameBtn.title = 'Rename folder';
      renameBtn.textContent = '✎';
      renameBtn.onclick = function (e) {
        e.stopPropagation();
        ModalManager.handleRenameFolder(folder);
      };

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'tree-mini-btn danger';
      deleteBtn.title = 'Move folder to Trash';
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

