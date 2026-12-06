const EditorManager = {
  isEditing: false,
  previewTimer: null,

  init() {
    const self = this;
    const editBtn = document.getElementById('edit-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const editorEl = document.getElementById('code-editor');
    const previewToggleBtn = document.getElementById('preview-toggle-btn');
    const previewCollapseBtn = document.getElementById('preview-collapse-btn');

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

    if (previewToggleBtn) {
      previewToggleBtn.onclick = function () {
        self.setPreviewCollapsed(false);
      };
    }

    if (previewCollapseBtn) {
      previewCollapseBtn.onclick = function () {
        self.setPreviewCollapsed(true);
      };
    }

    if (editorEl) {
      // Live preview update as you type (debounced 250ms)
      editorEl.addEventListener('input', function () {
        const panel = document.getElementById('live-preview-panel');
        if (!panel || panel.classList.contains('collapsed')) return;

        clearTimeout(self.previewTimer);
        self.previewTimer = setTimeout(function () {
          self.updateLivePreview();
        }, 250);
      });

      editorEl.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          self.saveCurrentFile();
        }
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

  setPreviewCollapsed(isCollapsed) {
    const panel = document.getElementById('live-preview-panel');
    if (!panel) return;

    panel.classList.toggle('collapsed', isCollapsed);
    if (!isCollapsed) {
      this.updateLivePreview();
    }
  },

  updateLivePreview() {
    if (!TemplateManager.activeFile) return;
    const editorEl = document.getElementById('code-editor');
    if (!editorEl) return;

    TemplateManager.renderContentToFrame(
      TemplateManager.activeFile.name,
      editorEl.value,
      'live-preview-frame'
    );
  },

  enterEditMode() {
    if (!TemplateManager.activeFile) return;
    this.isEditing = true;

    const viewerFrame = document.getElementById('viewer-frame');
    const editorContainer = document.getElementById('editor-container');
    const codeEditor = document.getElementById('code-editor');
    const newFileBtn = document.getElementById('new-file-btn');
    const editBtn = document.getElementById('edit-btn');
    const deleteBtn = document.getElementById('delete-file-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    codeEditor.value = TemplateManager.currentRawContent;
    viewerFrame.style.display = 'none';
    editorContainer.style.display = 'flex';

    // Always start with right preview panel collapsed
    this.setPreviewCollapsed(true);
	    if (typeof MarkdownToolbar !== 'undefined') {
      MarkdownToolbar.syncVisibility();
    }

    if (newFileBtn) newFileBtn.style.display = 'none';
    if (editBtn) editBtn.style.display = 'none';
    if (deleteBtn) deleteBtn.style.display = 'none';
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
    const deleteBtn = document.getElementById('delete-file-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    if (editorContainer) editorContainer.style.display = 'none';
    if (viewerFrame) viewerFrame.style.display = 'block';

    if (newFileBtn) newFileBtn.style.display = 'inline-block';
    if (editBtn) editBtn.style.display = TemplateManager.activeFile ? 'inline-block' : 'none';
    if (deleteBtn) deleteBtn.style.display = TemplateManager.activeFile ? 'inline-block' : 'none';
    if (saveBtn) saveBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'none';

    if (rerenderFromCache && TemplateManager.activeFile) {
      TemplateManager.renderContentToFrame(
        TemplateManager.activeFile.name,
        TemplateManager.currentRawContent,
        'viewer-frame'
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

      await DriveAPI.updateFile(TemplateManager.activeFile.id, mimeType, newContent);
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

