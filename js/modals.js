const ModalManager = {
  init() {
    const self = this;

    // New File Modal elements
    const newFileBtn = document.getElementById('new-file-btn');
    const fileModal = document.getElementById('new-file-modal');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');
    const modalCreateBtn = document.getElementById('modal-create-btn');
    const fileNameInput = document.getElementById('new-file-name');

    // New Folder Modal elements
    const newFolderBtn = document.getElementById('new-folder-btn');
    const folderModal = document.getElementById('new-folder-modal');
    const folderCancelBtn = document.getElementById('folder-modal-cancel-btn');
    const folderCreateBtn = document.getElementById('folder-modal-create-btn');
    const folderNameInput = document.getElementById('new-folder-name');

    // Delete File button
    const deleteFileBtn = document.getElementById('delete-file-btn');

    if (newFileBtn) {
      newFileBtn.onclick = function () {
        self.openNewFileModal();
      };
    }

    if (modalCancelBtn) {
      modalCancelBtn.onclick = function () {
        if (fileModal) fileModal.style.display = 'none';
      };
    }

    if (fileModal) {
      fileModal.onclick = function (e) {
        if (e.target === fileModal) fileModal.style.display = 'none';
      };
    }

    if (modalCreateBtn) {
      modalCreateBtn.onclick = function () {
        self.handleCreateNewFile();
      };
    }

    if (fileNameInput) {
      fileNameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          self.handleCreateNewFile();
        }
        if (e.key === 'Escape' && fileModal) {
          fileModal.style.display = 'none';
        }
      });
    }

    if (newFolderBtn) {
      newFolderBtn.onclick = function () {
        self.openNewFolderModal();
      };
    }

    if (folderCancelBtn) {
      folderCancelBtn.onclick = function () {
        if (folderModal) folderModal.style.display = 'none';
      };
    }

    if (folderModal) {
      folderModal.onclick = function (e) {
        if (e.target === folderModal) folderModal.style.display = 'none';
      };
    }

    if (folderCreateBtn) {
      folderCreateBtn.onclick = function () {
        self.handleCreateNewFolder();
      };
    }

    if (folderNameInput) {
      folderNameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          self.handleCreateNewFolder();
        }
        if (e.key === 'Escape' && folderModal) {
          folderModal.style.display = 'none';
        }
      });
    }

    if (deleteFileBtn) {
      deleteFileBtn.onclick = function () {
        self.handleDeleteCurrentFile();
      };
    }
  },

  openNewFileModal() {
    if (!TemplateManager.activeFolderId) return;
    const modal = document.getElementById('new-file-modal');
    const folderLabel = document.getElementById('modal-folder-name');
    const nameInput = document.getElementById('new-file-name');

    if (folderLabel) folderLabel.textContent = 'ontrack / ' + TemplateManager.activeFolderName;
    if (nameInput) nameInput.value = '';
    if (modal) modal.style.display = 'flex';
    if (nameInput) nameInput.focus();
  },

  async handleCreateNewFile() {
    const modal = document.getElementById('new-file-modal');
    const nameInput = document.getElementById('new-file-name');
    const extSelect = document.getElementById('new-file-ext');
    const createBtn = document.getElementById('modal-create-btn');

    let baseName = (nameInput ? nameInput.value : '').trim();
    if (!baseName) {
      alert('Please enter a file name.');
      return;
    }

    const selectedExt = extSelect ? extSelect.value : '.md';
    baseName = baseName.replace(/\.(md|html)$/i, '');
    const fullFileName = baseName + selectedExt;

    const existingFiles = TemplateManager.folderFilesCache[TemplateManager.activeFolderId] || [];
    if (existingFiles.some(function (f) { return f.name.toLowerCase() === fullFileName.toLowerCase(); })) {
      alert('A file named "' + fullFileName + '" already exists in this folder.');
      return;
    }

    const mimeType = selectedExt === '.md' ? 'text/markdown' : 'text/html';
    const starterContent = selectedExt === '.md'
      ? '# ' + baseName + '\n\nStart writing your Markdown notes here...\n'
      : '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>' + baseName + '</title>\n</head>\n<body style="font-family: system-ui, sans-serif; padding: 24px; color: #1e293b;">\n  <h1>' + baseName + '</h1>\n  <p>Start building your HTML page here...</p>\n</body>\n</html>';

    try {
      createBtn.disabled = true;
      createBtn.textContent = 'Creating...';

      const createdFile = await DriveAPI.createFile(
        TemplateManager.activeFolderId,
        fullFileName,
        mimeType,
        starterContent
      );

      TemplateManager.fileContentCache[createdFile.id] = starterContent;
      if (modal) modal.style.display = 'none';

      await TemplateManager.openSubfolder(TemplateManager.activeFolder, null, createdFile.id, true);
      await EditorManager.enterEditMode();
    } catch (err) {
      alert('Failed to create file: ' + err.message);
      console.error(err);
    } finally {
      createBtn.disabled = false;
      createBtn.textContent = 'Create & Edit';
    }
  },

  openNewFolderModal() {
    const modal = document.getElementById('new-folder-modal');
    const nameInput = document.getElementById('new-folder-name');
    const descInput = document.getElementById('new-folder-desc');

    if (nameInput) nameInput.value = '';
    if (descInput) descInput.value = '';
    if (modal) modal.style.display = 'flex';
    if (nameInput) nameInput.focus();
  },

  async handleCreateNewFolder() {
    const modal = document.getElementById('new-folder-modal');
    const nameInput = document.getElementById('new-folder-name');
    const descInput = document.getElementById('new-folder-desc');
    const createBtn = document.getElementById('folder-modal-create-btn');

    const folderName = (nameInput ? nameInput.value : '').trim();
    const folderDesc = (descInput ? descInput.value : '').trim();

    if (!folderName) {
      alert('Please enter a folder name.');
      return;
    }

    if (workspaceFolders.some(function (f) { return f.name.toLowerCase() === folderName.toLowerCase(); })) {
      alert('A folder named "' + folderName + '" already exists inside ontrack.');
      return;
    }

    try {
      createBtn.disabled = true;
      createBtn.textContent = 'Creating...';

      const newFolder = await DriveManager.addSubfolder(folderName, folderDesc);
      if (modal) modal.style.display = 'none';

      DriveManager.openWorkspaceFolder(newFolder, null);
    } catch (err) {
      alert('Failed to create folder: ' + err.message);
      console.error(err);
    } finally {
      createBtn.disabled = false;
      createBtn.textContent = 'Create Folder';
    }
  },

  async handleRenameFolder(folder) {
    const newName = prompt('Enter new folder name:', folder.name);
    if (!newName || !newName.trim() || newName.trim() === folder.name) return;

    const trimmed = newName.trim();
    if (workspaceFolders.some(function (f) { return f.id !== folder.id && f.name.toLowerCase() === trimmed.toLowerCase(); })) {
      alert('Another folder named "' + trimmed + '" already exists.');
      return;
    }

    try {
      await DriveAPI.renameFolder(folder.id, trimmed);
      folder.name = trimmed;
      await DriveManager.refreshFolderList();

      if (TemplateManager.activeFolderId === folder.id) {
        TemplateManager.activeFolderName = trimmed;
        const breadcrumbCurrent = document.getElementById('breadcrumb-current');
        if (breadcrumbCurrent) breadcrumbCurrent.textContent = trimmed;
      }
    } catch (err) {
      alert('Failed to rename folder: ' + err.message);
      console.error(err);
    }
  },

  async handleDeleteFolder(folder) {
    const confirmed = confirm('Move folder "' + folder.name + '" and its contents to Google Drive Trash?');
    if (!confirmed) return;

    try {
      await DriveAPI.trashFile(folder.id);
      delete TemplateManager.folderFilesCache[folder.id];
      const remaining = await DriveManager.refreshFolderList();

      if (TemplateManager.activeFolderId === folder.id) {
        if (remaining.length > 0) {
          DriveManager.openWorkspaceFolder(remaining[0], null);
        } else {
          document.body.classList.remove('workspace-active');
          TemplateManager.activeFolderId = null;
          TemplateManager.activeFileId = null;
        }
      }
    } catch (err) {
      alert('Failed to delete folder: ' + err.message);
      console.error(err);
    }
  },

  async handleDeleteCurrentFile() {
    const file = TemplateManager.activeFile;
    if (!file) return;

    const confirmed = confirm('Move "' + file.name + '" to Google Drive Trash?');
    if (!confirmed) return;

    const deleteBtn = document.getElementById('delete-file-btn');
    try {
      if (deleteBtn) {
        deleteBtn.disabled = true;
        deleteBtn.textContent = 'Deleting...';
      }

      await DriveAPI.trashFile(file.id);
      delete TemplateManager.fileContentCache[file.id];
      await TemplateManager.openSubfolder(TemplateManager.activeFolder, null, null, true);
    } catch (err) {
      alert('Failed to delete file: ' + err.message);
      console.error(err);
    } finally {
      if (deleteBtn) {
        deleteBtn.disabled = false;
        deleteBtn.textContent = 'Delete';
      }
    }
  }
};

ModalManager.init();
