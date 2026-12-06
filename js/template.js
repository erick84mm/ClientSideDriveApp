const MARKED_URL = 'https://' + ['cdn', 'jsdelivr', 'net'].join('.') + '/npm/marked/marked.min.js';

const markedScript = document.createElement('script');
markedScript.src = MARKED_URL;
document.head.appendChild(markedScript);

const TemplateManager = {
  activeFolderId: null,
  activeFolderName: null,
  activeFile: null,
  activeFileId: null,
  currentRawContent: '',
  isEditing: false,
  folderFilesCache: {},

  initEditorControls() {
    const self = this;
    const editBtn = document.getElementById('edit-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const editorEl = document.getElementById('code-editor');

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
        // Support Ctrl+S / Cmd+S shortcut while editing
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          self.saveCurrentFile();
        }
        // Support Tab indentation inside editor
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

  enterEditMode() {
    if (!this.activeFile) return;
    this.isEditing = true;

    const viewerFrame = document.getElementById('viewer-frame');
    const editorContainer = document.getElementById('editor-container');
    const codeEditor = document.getElementById('code-editor');
    const editBtn = document.getElementById('edit-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    codeEditor.value = this.currentRawContent;
    viewerFrame.style.display = 'none';
    editorContainer.style.display = 'flex';

    editBtn.style.display = 'none';
    saveBtn.style.display = 'inline-block';
    cancelBtn.style.display = 'inline-block';
    codeEditor.focus();
  },

  exitEditMode(rerenderFromCache) {
    this.isEditing = false;

    const viewerFrame = document.getElementById('viewer-frame');
    const editorContainer = document.getElementById('editor-container');
    const editBtn = document.getElementById('edit-btn');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    editorContainer.style.display = 'none';
    viewerFrame.style.display = 'block';

    editBtn.style.display = this.activeFile ? 'inline-block' : 'none';
    saveBtn.style.display = 'none';
    cancelBtn.style.display = 'none';

    if (rerenderFromCache && this.activeFile) {
      this.renderContentToFrame(this.activeFile.name, this.currentRawContent);
    }
  },

  async saveCurrentFile() {
    if (!this.activeFile || !this.isEditing) return;

    const saveBtn = document.getElementById('save-btn');
    const feedbackEl = document.getElementById('save-feedback');
    const codeEditor = document.getElementById('code-editor');
    const newContent = codeEditor.value;

    const mimeType = this.activeFile.name.toLowerCase().endsWith('.md')
      ? 'text/markdown'
      : 'text/html';

    try {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
      if (feedbackEl) feedbackEl.textContent = '';

      await DriveManager.updateFileContent(this.activeFile.id, mimeType, newContent);
      this.currentRawContent = newContent;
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
  },

  async fetchLocalTemplate(templatePath) {
    const res = await fetch(templatePath);
    if (!res.ok) {
      throw new Error('Could not load local template: ' + templatePath);
    }
    return await res.text();
  },

  async listFolderFiles(folderId) {
    const query = "'" + folderId + "' in parents and trashed = false";
    const res = await driveFetch(
      FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,mimeType)&orderBy=name'
    );
    const data = await res.json();
    const files = Array.isArray(data.files) ? data.files : [];
    const viewable = files.filter(function (f) {
      const lower = f.name.toLowerCase();
      return lower.endsWith('.html') || lower.endsWith('.md');
    });
    this.folderFilesCache[folderId] = viewable;
    return viewable;
  },

  async openSubfolder(folder, fallbackTemplatePath, specificFileId) {
    this.exitEditMode(false);

    const breadcrumbCurrent = document.getElementById('breadcrumb-current');
    const fileTabs = document.getElementById('file-tabs');
    const viewerFrame = document.getElementById('viewer-frame');
    const editBtn = document.getElementById('edit-btn');

    this.activeFolderId = folder.id;
    this.activeFolderName = folder.name;
    if (breadcrumbCurrent) {
      breadcrumbCurrent.textContent = folder.name;
    }

    try {
      const viewableFiles = await this.listFolderFiles(folder.id);
      if (fileTabs) {
        fileTabs.innerHTML = '';
      }

      if (viewableFiles.length === 0) {
        this.activeFile = null;
        this.activeFileId = null;
        if (editBtn) editBtn.style.display = 'none';
        if (typeof DriveManager !== 'undefined') {
          DriveManager.renderSidebarTree();
        }
        if (fallbackTemplatePath) {
          const tplHtml = await this.fetchLocalTemplate(fallbackTemplatePath);
          viewerFrame.srcdoc = tplHtml;
        } else {
          viewerFrame.srcdoc = '<!DOCTYPE html><html><body style="font-family:sans-serif;padding:24px;"><h2>Empty Folder</h2><p>No .html or .md files found in ' + folder.name + '.</p></body></html>';
        }
        return;
      }

      const self = this;
      viewableFiles.forEach(function (file) {
        const tab = document.createElement('button');
        tab.className = 'file-tab';
        tab.dataset.fileId = file.id;
        tab.textContent = file.name;
        tab.onclick = function () {
          self.selectFile(file, folder.name);
        };
        if (fileTabs) {
          fileTabs.appendChild(tab);
        }
      });

      let targetFile = null;
      if (specificFileId) {
        targetFile = viewableFiles.find(function (f) {
          return f.id === specificFileId;
        });
      }
      if (!targetFile) {
        targetFile = viewableFiles.find(function (f) {
          return f.name.toLowerCase() === 'index.html';
        }) || viewableFiles[0];
      }

      await this.selectFile(targetFile, folder.name);
    } catch (err) {
      viewerFrame.srcdoc = '<!DOCTYPE html><html><body style="font-family:sans-serif;padding:24px;color:#b91c1c;"><h3>Error loading folder</h3><p>' + err.message + '</p></body></html>';
      console.error(err);
    }
  },

  async selectFile(file, folderName) {
    this.exitEditMode(false);
    this.activeFile = file;
    this.activeFileId = file.id;

    const editBtn = document.getElementById('edit-btn');
    if (editBtn) {
      editBtn.style.display = 'inline-block';
    }

    document.querySelectorAll('.file-tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.fileId === file.id);
    });

    if (typeof DriveManager !== 'undefined') {
      DriveManager.renderSidebarTree();
    }

    await this.renderDriveFile(file, folderName);
  },

  async renderDriveFile(file, folderName) {
    const contentRes = await driveFetch(FILES_API + '/' + file.id + '?alt=media');
    const rawText = await contentRes.text();
    this.currentRawContent = rawText;
    this.renderContentToFrame(file.name, rawText);
  },

  renderContentToFrame(fileName, rawText) {
    const viewerFrame = document.getElementById('viewer-frame');

    if (fileName.toLowerCase().endsWith('.md')) {
      const renderedHtml = typeof marked !== 'undefined'
        ? marked.parse(rawText)
        : '<pre>' + rawText.replace(/</g, '&lt;') + '</pre>';

      viewerFrame.srcdoc =
        '<!DOCTYPE html><html><head><style>' +
        'body{font-family:system-ui,-apple-system,sans-serif;line-height:1.65;color:#1e293b;max-width:800px;margin:0 auto;padding:28px 24px;}' +
        'h1,h2,h3{color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:0.3em;}' +
        'code{background:#f1f5f9;padding:0.2em 0.4em;border-radius:4px;font-size:0.9em;}' +
        'pre{background:#0f172a;color:#f8fafc;padding:1rem;border-radius:8px;overflow-x:auto;}' +
        'pre code{background:none;padding:0;color:inherit;}' +
        'blockquote{border-left:4px solid #2563eb;margin:1rem 0;padding:0.5rem 1rem;background:#eff6ff;color:#1e3a8a;}' +
        '</style></head><body>' + renderedHtml + '</body></html>';
    } else {
      viewerFrame.srcdoc = rawText;
    }
  }
};

TemplateManager.initEditorControls();

