const EditorManager = {
  isEditing: false,
  previewTimer: null,
  revisionTimer: null,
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
        const pdfPane = document.getElementById('pdf-reader-pane');
        const isPdfSplitActive = pdfPane && pdfPane.style.display !== 'none';
        if (isPdfSplitActive && typeof PdfManager !== 'undefined') {
          PdfManager.closePdfSplitView();
        } else {
          self.exitEditMode(true);
        }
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
        if (!TemplateManager.activeFile) return;

        const fileId = TemplateManager.activeFile.id;
        const fileName = TemplateManager.activeFile.name;
        const currentVal = editorEl.value;

        // 1. Save draft to IndexedDB immediately (0 network requests)
        StorageDB.saveDraft(fileId, fileName, currentVal).catch(console.error);

        // 2. Record a local revision snapshot 2 seconds after a pause in typing
        clearTimeout(self.revisionTimer);
        self.revisionTimer = setTimeout(function () {
          StorageDB.addRevision(fileId, fileName, currentVal)
            .then(function () { self.renderHistoryMenu(); })
            .catch(console.error);
        }, 2000);

        // 3. Update split-screen live preview if expanded (debounced 250ms)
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

    // Flush batched changes to Google Drive every 15 seconds if modified
    this.autoSaveInterval = setInterval(function () {
      if (!self.isEditing || !TemplateManager.activeFile || self.isSaving) return;
      const editorEl = document.getElementById('code-editor');
      if (editorEl && editorEl.value !== TemplateManager.currentRawContent) {
        self.saveCurrentFile(false);
      }
    }, 15000);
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

  async renderHistoryMenu() {
    const menu = document.getElementById('history-menu');
    const editorEl = document.getElementById('code-editor');
    if (!menu || !TemplateManager.activeFile) return;

    const revisions = await StorageDB.getRevisions(TemplateManager.activeFile.id);
    menu.innerHTML = '';

    if (revisions.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = 'No local snapshots yet';
      menu.appendChild(empty);
      return;
    }

    const self = this;
    revisions.forEach(function (rev) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dropdown-item';
      const timeStr = new Date(rev.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      btn.textContent = '🕒 ' + timeStr + ' (' + rev.content.length + ' chars)';
      btn.onclick = function () {
        if (editorEl) {
          editorEl.value = rev.content;
          editorEl.dispatchEvent(new Event('input'));
        }
        self.updateLivePreview();
      };
      menu.appendChild(btn);
    });
  },

  async enterEditMode() {
    if (!TemplateManager.activeFile) return;
    this.isEditing = true;

    const file = TemplateManager.activeFile;
    const viewerFrame = document.getElementById('viewer-frame');
    const editorContainer = document.getElementById('editor-container');
    const codeEditor = document.getElementById('code-editor');
    const newFileBtn = document.getElementById('new-file-btn');
    const editBtn = document.getElementById('edit-btn');
    const deleteBtn = document.getElementById('delete-file-btn');
    const historyDropdown = document.getElementById('history-dropdown');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    let initialContent = TemplateManager.currentRawContent;
    try {
      const draft = await StorageDB.getDraft(file.id);
      if (draft && draft.content !== TemplateManager.currentRawContent) {
        if (confirm('An unsaved local IndexedDB draft was found. Restore it?')) {
          initialContent = draft.content;
        } else {
          await StorageDB.clearDraft(file.id);
        }
      }
      await StorageDB.addRevision(file.id, file.name, initialContent);
    } catch (err) {
      console.error('IndexedDB error:', err);
    }

    codeEditor.value = initialContent;
    viewerFrame.style.display = 'none';
    editorContainer.style.display = 'flex';

    this.setPreviewCollapsed(true);
    await this.renderHistoryMenu();

    if (typeof MarkdownToolbar !== 'undefined') {
      MarkdownToolbar.syncVisibility();
    }

    if (newFileBtn) newFileBtn.style.display = 'none';
    if (editBtn) editBtn.style.display = 'none';
    if (deleteBtn) deleteBtn.style.display = 'none';
    if (historyDropdown) historyDropdown.style.display = 'inline-block';
    if (saveBtn) saveBtn.style.display = 'inline-block';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';

    this.startAutoSaveTimer();
    codeEditor.focus();
  },

  async exitEditMode(rerenderViewer) {
    this.isEditing = false;
    this.stopAutoSaveTimer();
    clearTimeout(this.revisionTimer);

    if (TemplateManager.activeFile) {
      StorageDB.clearDraft(TemplateManager.activeFile.id).catch(console.error);
    }

    const pdfPane = document.getElementById('pdf-reader-pane');
    const resizer = document.getElementById('pdf-split-resizer');
    const editorPane = document.getElementById('editor-pane');
    if (pdfPane) {
      pdfPane.style.display = 'none';
      pdfPane.classList.remove('pane-collapsed');
    }
    if (resizer) resizer.style.display = 'none';
    if (editorPane) editorPane.classList.remove('pane-collapsed');

    const viewerFrame = document.getElementById('viewer-frame');
    const editorContainer = document.getElementById('editor-container');
    const newFileBtn = document.getElementById('new-file-btn');
    const editBtn = document.getElementById('edit-btn');
    const deleteBtn = document.getElementById('delete-file-btn');
    const historyDropdown = document.getElementById('history-dropdown');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    if (editorContainer) editorContainer.style.display = 'none';
    if (viewerFrame) viewerFrame.style.display = 'block';

    if (newFileBtn) newFileBtn.style.display = 'inline-block';
    if (editBtn) editBtn.style.display = TemplateManager.activeFile ? 'inline-block' : 'none';
    if (deleteBtn) deleteBtn.style.display = TemplateManager.activeFile ? 'inline-block' : 'none';
    if (historyDropdown) historyDropdown.style.display = 'none';
    if (saveBtn) saveBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'none';

    if (rerenderViewer && TemplateManager.activeFile) {
      await TemplateManager.renderDriveFile(TemplateManager.activeFile, TemplateManager.activeFolderName);
    }
  },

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
TemplateManager.fileContentCache[TemplateManager.activeFile.id] = newContent;
await StorageDB.clearDraft(TemplateManager.activeFile.id);
await StorageDB.addRevision(TemplateManager.activeFile.id, TemplateManager.activeFile.name, newContent);
const pdfPane = document.getElementById('pdf-reader-pane');
const isPdfSplitActive = pdfPane && pdfPane.style.display !== 'none';
if (exitAfterSave && !isPdfSplitActive) {
await this.exitEditMode(true);
} else {
await this.renderHistoryMenu();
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
feedbackEl.textContent = 'Offline (saved locally)';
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
