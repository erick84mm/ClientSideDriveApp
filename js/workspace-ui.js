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
  rootFolderName: 'ontrack',

  updateRootLabels(name) {
    this.rootFolderName = name || 'ontrack';
    const crumbRoot = document.getElementById('breadcrumb-root');
    const modalRoot = document.getElementById('folder-modal-root-name');
    if (crumbRoot) crumbRoot.textContent = this.rootFolderName;
    if (modalRoot) modalRoot.textContent = this.rootFolderName;
  },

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
      throw new Error('Root workspace folder not loaded yet.');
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

  async switchWorkspaceFolder() {
    localStorage.removeItem('ontrack_folder_id');
    this.rootFolderId = null;
    workspaceFolders = [];
    TemplateManager.folderFilesCache = {};
    TemplateManager.fileContentCache = {};
    if (typeof PdfManager !== 'undefined') {
      PdfManager.pdfTreeCache = {};
    }

    document.body.classList.remove('workspace-active');
    await this.initWorkspace(true);
  },

  async initWorkspace(forcePicker) {
    const statusEl = document.getElementById('status');
    const switchBtn = document.getElementById('switch-folder-btn');
    if (switchBtn) switchBtn.style.display = 'inline-block';

    try {
      let rootFolder = null;
      const savedRootId = forcePicker ? null : localStorage.getItem('ontrack_folder_id');

      // 1. Reuse previously linked folder if it still exists and has write permission
      if (savedRootId) {
        try {
          const meta = await DriveAPI.getFileMetadata(savedRootId);
          if (meta && !meta.trashed && meta.capabilities && meta.capabilities.canAddChildren) {
            rootFolder = meta;
          } else {
            localStorage.removeItem('ontrack_folder_id');
          }
        } catch (e) {
          localStorage.removeItem('ontrack_folder_id');
        }
      }

      // 2. If not linked yet: create 'ontrack' if missing, or open Picker to grant drive.file write access
      if (!rootFolder) {
        if (!forcePicker) {
          statusEl.textContent = 'Checking for "ontrack" folder in Google Drive...';
          const existingRoot = await DriveAPI.findFolder('ontrack', null);
          if (!existingRoot) {
            statusEl.textContent = 'Creating "ontrack" folder in your Google Drive...';
            rootFolder = await DriveAPI.createFolder('ontrack', 'Root workspace for OnTrack', null);
            localStorage.setItem('ontrack_folder_id', rootFolder.id);
          }
        }

        if (!rootFolder) {
          statusEl.textContent = 'Please select your "ontrack" folder in the Google Picker popup...';
          rootFolder = await PickerManager.selectWorkspaceFolder();
        }
      }

      this.rootFolderId = rootFolder.id;
      this.updateRootLabels(rootFolder.name);

      // 3. Ensure starter subfolders exist inside the workspace folder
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

      statusEl.textContent = 'Workspace ready. Found ' + workspaceFolders.length + ' subfolders inside "' + rootFolder.name + '". Click a folder to open it.';
    } catch (err) {
      // If drive.file write access wasn't granted yet on an existing folder, prompt Picker once
      if (err.message && err.message.indexOf('403') !== -1 && !forcePicker) {
        localStorage.removeItem('ontrack_folder_id');
        await this.initWorkspace(true);
        return;
      }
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
