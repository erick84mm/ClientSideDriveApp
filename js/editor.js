const EditorManager = {
  isEditing: false,

  init() {
    const self = this;
    const newFileBtn = document.getElementById('new-file-btn');
    const editBtn = document.getElementById('edit-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const editorEl = document.getElementById('code-editor');

    // Modal elements
    const modal = document.getElementById('new-file-modal');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');
    const modalCreateBtn = document.getElementById('modal-create-btn');
    const fileNameInput = document.getElementById('new-file-name');

    if (newFileBtn) {
      newFileBtn.onclick = function () {
        self.openNewFileModal();
      };
    }

    if (modalCancelBtn) {
      modalCancelBtn.onclick = function () {
        if (modal) modal.style.display = 'none';
      };
    }

    if (modal) {
      modal.onclick = function (e) {
        if (e.target === modal) modal.style.display = 'none';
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
        if (e.key === 'Escape' && modal) {
          modal.style.display = 'none';
        }
      });
    }

    if (editBtn) {
      editBtn.onclick = function () {
        self.enterEditMode();
      };
    }

    if (cancelBtn) {
      cancelBtn.onclick = function () {
        self.exitEditMode(false);
      };
    }

    if (saveBtn) {
      saveBtn.onclick = function () {
        self.saveCurrentFile();
      };
    }

    if (editorEl) {
      editorEl.addEventListener('keydown', function (e) {
        // Save shortcut (Ctrl+S / Cmd+S)
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          self.saveCurrentFile();
        }
        // 2-space Tab indentation
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = editorEl.selectionStart;
          const end = editorEl.selectionEnd;
          editorEl.value = editorEl.value.substring(0, start) + '  ' + editorEl.value.substring(end);
          editorEl.selectionStart = editorEl.selectionEnd = start + 2;
        }
      });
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

      const createdFile = await DriveManager.createFileInFolder(
        TemplateManager.activeFolderId,
        fullFileName,
        mimeType,
        starterContent
      );

      if (modal) modal.style.display = 'none';

      await TemplateManager.openSubfolder(TemplateManager.activeFolder, null, createdFile.id);
      this.enterEditMode();
    } catch (err) {
      alert('Failed to create file: ' + err.message);
      console.error(err);
    } finally {
      createBtn.disabled = false;
      createBtn.textContent = 'Create & Edit';
    }
  },

  enterEditMode() {
    if (!TemplateManager.activeFile) return;
    this.isEditing = true;

    const viewerFrame = document.getElementById('viewer-frame');
    const editorContainer = document.getElementById('editor-container');
    const codeEditor = document.getElementById('code-editor');
    const newFileBtn = document.getElementById('new-file-btn');
    const editBtn = document.getElementById('edit-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    codeEditor.value = TemplateManager.currentRawContent;
    viewerFrame.style.display = 'none';
    editorContainer.style.display = 'flex';

    if (newFileBtn) newFileBtn.style.display = 'none';
    if (editBtn) editBtn.style.display = 'none';
    if (saveBtn) saveBtn.style.display = 'inline-block';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';
    codeEditor.focus();
  },

  exitEditMode(rerenderFromCache) {
    this.isEditing = false;

    const viewerFrame = document.getElementById('viewer-frame');
    const editorContainer = document.getElementById('editor-container');
    const newFileBtn = document.getElementById('new-file-btn');
    const editBtn = document.getElementById('edit-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    if (editorContainer) editorContainer.style.display = 'none';
    if (viewerFrame) viewerFrame.style.display = 'block';

    if (newFileBtn) newFileBtn.style.display = 'inline-block';
    if (editBtn) editBtn.style.display = TemplateManager.activeFile ? 'inline-block' : 'none';
    if (saveBtn) saveBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'none';

    if (rerenderFromCache && TemplateManager.activeFile) {
      TemplateManager.renderContentToFrame(
        TemplateManager.activeFile.name,
        TemplateManager.currentRawContent
      );
    }
  },

  async saveCurrentFile() {
    if (!TemplateManager.activeFile || !this.isEditing) return;

    const saveBtn = document.getElementById('save-btn');
    const feedbackEl = document.getElementById('save-feedback');
    const codeEditor = document.getElementById('code-editor');
    const newContent = codeEditor.value;

    const mimeType = TemplateManager.activeFile.name.toLowerCase().endsWith('.md')
      ? 'text/markdown'
      : 'text/html';

    try {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
      if (feedbackEl) feedbackEl.textContent = '';

      await DriveManager.updateFileContent(TemplateManager.activeFile.id, mimeType, newContent);
      TemplateManager.currentRawContent = newContent;
      this.exitEditMode(true);

      if (feedbackEl) {
        feedbackEl.textContent = 'Saved ✓';
        setTimeout(function () {
          feedbackEl.textContent = '';
        }, 2500);
      }
    } catch (err) {
      alert('Failed to save file: ' + err.message);
      console.error(err);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save';
    }
  }
};

EditorManager.init();

