const EditorManager = {
  isEditing: false,
  previewTimer: null,
  autoSaveInterval: null,
  isSaving: false,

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
        self.saveCurrentFile(true);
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
      editorEl.addEventListener('input', function () {
        // 1. Instant local backup on every keystroke (0 server requests)
        if (TemplateManager.activeFile) {
          localStorage.setItem('ontrack_draft_' + TemplateManager.activeFile.id, editorEl.value);
        }

        // 2. Live preview update if right drawer is open (debounced 250ms)
        const panel = document.getElementById('live-preview-panel');
        if (panel && !panel.classList.contains('collapsed')) {
          clearTimeout(self.previewTimer);
          self.previewTimer = setTimeout(function () {
            self.updateLivePreview();
          }, 250);
        }
      });

      editorEl.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          self.saveCurrentFile(true);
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

  startAutoSaveTimer() {
    const self = this;
    this.stopAutoSaveTimer();

    // Auto-save to Google Drive every 60 seconds if content changed
    this.autoSaveInterval = setInterval(function () {
      if (!self.isEditing || !TemplateManager.activeFile || self.isSaving) return;
      const editorEl = document.getElementById('code-editor');
      if (editorEl && editorEl.value !== TemplateManager.currentRawContent) {
        self.saveCurrentFile(false);
      }
    }, 60000);
  },

  stopAutoSaveTimer() {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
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

    // Check if an unsaved local crash-recovery draft exists
    const draftKey = 'ontrack_draft_' + TemplateManager.activeFile.id;
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft !== null && savedDraft !== TemplateManager.currentRawContent) {
      if (confirm('An unsaved local draft was found for this file. Restore it?')) {
        codeEditor.value = savedDraft;
      } else {
        localStorage.removeItem(draftKey);
        codeEditor.value = TemplateManager.currentRawContent;
      }
    } else {
      codeEditor.value = TemplateManager.currentRawContent;
    }

    viewerFrame.style.display = 'none';
    editorContainer.style.display = 'flex';

    this.setPreviewCollapsed(true);
    if (typeof MarkdownToolbar !== 'undefined') {
      MarkdownToolbar.syncVisibility();
    }

    if (newFileBtn) newFileBtn.style.display = 'none';
    if (editBtn) editBtn.style.display = 'none';
    if (deleteBtn) deleteBtn.style.display = 'none';
    if (saveBtn) saveBtn.style.display = 'inline-block';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';

    this.startAutoSaveTimer();
    codeEditor.focus();
  },

  exitEditMode(rerenderFromCache) {
    this.isEditing = false;
    this.stopAutoSaveTimer();

    if (TemplateManager.activeFile) {
      localStorage.removeItem('ontrack_draft_' + TemplateManager.activeFile.id);
    }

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

  // exitAfterSave = true when clicking Save / Ctrl+S; false during background 60s auto-save
  async saveCurrentFile(exitAfterSave) {
    if (!TemplateManager.activeFile || !this.isEditing || this.isSaving) return;

    const saveBtn = document.getElementById('save-btn');
    const feedbackEl = document.getElementById('save-feedback');
    const codeEditor = document.getElementById('code-editor');
    const newContent = codeEditor.value;

    const mimeType = TemplateManager.activeFile.name.toLowerCase().endsWith('.md')
      ? 'text/markdown'
      : 'text/html';

    try {
      this.isSaving = true;
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
      }
      if (feedbackEl) feedbackEl.textContent = 'Syncing...';

      await DriveAPI.updateFile(TemplateManager.activeFile.id, mimeType, newContent);
      TemplateManager.currentRawContent = newContent;
      localStorage.removeItem('ontrack_draft_' + TemplateManager.activeFile.id);

      if (exitAfterSave) {
        this.exitEditMode(true);
      }

      if (feedbackEl) {
        feedbackEl.textContent = exitAfterSave ? 'Saved ✓' : 'Auto-saved ✓';
        setTimeout(function () {
          feedbackEl.textContent = '';
        }, 3000);
      }
    } catch (err) {
      if (exitAfterSave) {
        alert('Failed to save file: ' + err.message);
      } else if (feedbackEl) {
        feedbackEl.textContent = 'Auto-save failed';
      }
      console.error(err);
    } finally {
      this.isSaving = false;
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save';
      }
    }
  }
};

EditorManager.init();

