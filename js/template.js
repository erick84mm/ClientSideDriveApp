const MARKED_URL = 'https://' + ['cdn', 'jsdelivr', 'net'].join('.') + '/npm/marked/marked.min.js';

const markedScript = document.createElement('script');
markedScript.src = MARKED_URL;
document.head.appendChild(markedScript);

const TemplateManager = {
  activeFolder: null,
  activeFolderId: null,
  activeFolderName: null,
  activeFile: null,
  activeFileId: null,
  currentRawContent: '',
  folderFilesCache: {},
  fileContentCache: {},

  async fetchLocalTemplate(templatePath) {
    const res = await fetch(templatePath, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Could not load local template: ' + templatePath);
    }
    return await res.text();
  },

  async listFolderFiles(folderId, forceRefresh) {
    if (!forceRefresh && this.folderFilesCache[folderId]) {
      return this.folderFilesCache[folderId];
    }
    const query = "'" + folderId + "' in parents and trashed = false";
    const res = await driveFetch(
      FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,mimeType)&orderBy=name',
      { cache: 'no-store' }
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

  async openSubfolder(folder, fallbackTemplatePath, specificFileId, forceRefresh) {
    if (typeof EditorManager !== 'undefined' && EditorManager.isEditing) {
      await EditorManager.exitEditMode(false);
    }

    const breadcrumbCurrent = document.getElementById('breadcrumb-current');
    const fileTabs = document.getElementById('file-tabs');
    const viewerFrame = document.getElementById('viewer-frame');
    const editBtn = document.getElementById('edit-btn');
    const deleteBtn = document.getElementById('delete-file-btn');

    if (viewerFrame) {
      viewerFrame.style.display = 'block';
    }

    const isSameFolder = this.activeFolderId === folder.id && !forceRefresh;
    this.activeFolder = folder;
    this.activeFolderId = folder.id;
    this.activeFolderName = folder.name;

    if (breadcrumbCurrent) {
      breadcrumbCurrent.textContent = folder.name;
    }

    try {
      const viewableFiles = await this.listFolderFiles(folder.id, forceRefresh);

      if (!isSameFolder && fileTabs) {
        fileTabs.innerHTML = '';
        const self = this;
        viewableFiles.forEach(function (file) {
          const tab = document.createElement('button');
          tab.className = 'file-tab';
          tab.dataset.fileId = file.id;
          tab.textContent = file.name;
          tab.onclick = function () {
            self.selectFile(file, folder.name);
          };
          fileTabs.appendChild(tab);
        });
      }

      if (viewableFiles.length === 0) {
        this.activeFile = null;
        this.activeFileId = null;
        if (editBtn) editBtn.style.display = 'none';
        if (deleteBtn) deleteBtn.style.display = 'none';
        if (typeof DriveManager !== 'undefined') {
          DriveManager.renderSidebarTree();
        }
        if (fallbackTemplatePath) {
          const tplHtml = await this.fetchLocalTemplate(fallbackTemplatePath);
          viewerFrame.removeAttribute('srcdoc');
          viewerFrame.srcdoc = tplHtml;
        } else {
          viewerFrame.removeAttribute('srcdoc');
          viewerFrame.srcdoc =
            '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
            '<body style="font-family:system-ui,-apple-system,sans-serif;padding:20px 16px;color:#475569;">' +
            '<h2>Empty Folder</h2><p>Tap <strong>+ New</strong> in the top bar to create your first <code>.md</code> or <code>.html</code> file.</p>' +
            '</body></html>';
        }
        return;
      }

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
      viewerFrame.removeAttribute('srcdoc');
      viewerFrame.srcdoc =
        '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
        '<body style="font-family:system-ui,-apple-system,sans-serif;padding:20px 16px;color:#b91c1c;">' +
        '<h3>Error loading folder</h3><p>' + err.message + '</p></body></html>';
      console.error(err);
    }
  },

  async selectFile(file, folderName) {
    if (typeof EditorManager !== 'undefined' && EditorManager.isEditing) {
      await EditorManager.exitEditMode(false);
    }

    this.activeFile = file;
    this.activeFileId = file.id;

    const editBtn = document.getElementById('edit-btn');
    const deleteBtn = document.getElementById('delete-file-btn');
    if (editBtn) editBtn.style.display = 'inline-block';
    if (deleteBtn) deleteBtn.style.display = 'inline-block';

    document.querySelectorAll('.file-tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.fileId === file.id);
    });

    if (typeof DriveManager !== 'undefined') {
      DriveManager.renderSidebarTree();
    }

    await this.renderDriveFile(file, folderName);
  },

  async renderDriveFile(file, folderName) {
    let rawText = '';
    if (Object.prototype.hasOwnProperty.call(this.fileContentCache, file.id)) {
      rawText = this.fileContentCache[file.id];
      this.currentRawContent = rawText;
      this.refreshFileInBackground(file);
    } else {
      const contentRes = await driveFetch(FILES_API + '/' + file.id + '?alt=media', { cache: 'no-store' });
      rawText = await contentRes.text();
      this.fileContentCache[file.id] = rawText;
      this.currentRawContent = rawText;
    }

    // Use cached PDF hierarchy (forceRefresh = false) for fast folder rendering
    if (file.name.toLowerCase() === 'index.html' && typeof PdfManager !== 'undefined' && this.activeFolderId) {
      try {
        const pdfTree = await PdfManager.scanPdfHierarchy(this.activeFolderId, false);
        const pdfSectionHtml = PdfManager.buildPdfIndexSectionHtml(pdfTree);
        if (pdfSectionHtml) {
          const combinedHtml = rawText.includes('</body>')
            ? rawText.replace('</body>', pdfSectionHtml + '</body>')
            : rawText + pdfSectionHtml;
          this.renderContentToFrame(file.name, combinedHtml, 'viewer-frame');
          return;
        }
      } catch (err) {
        console.warn('PDF scan skipped:', err);
      }
    }
	    // Bundle sibling styles.css & main.js if present in the same folder
    if (file.name.toLowerCase() === 'index.html' && this.activeFolderId) {
      rawText = await this.bundleFolderAssets(this.activeFolderId, rawText);
    }


    this.renderContentToFrame(file.name, rawText, 'viewer-frame');
  },

  async refreshFileInBackground(file) {
    try {
      const contentRes = await driveFetch(FILES_API + '/' + file.id + '?alt=media', { cache: 'no-store' });
      const freshText = await contentRes.text();
      if (this.fileContentCache[file.id] !== freshText) {
        this.fileContentCache[file.id] = freshText;
        if (this.activeFileId === file.id && (!EditorManager || !EditorManager.isEditing)) {
          this.currentRawContent = freshText;
          if (file.name.toLowerCase() === 'index.html' && typeof PdfManager !== 'undefined' && this.activeFolderId) {
            const pdfTree = await PdfManager.scanPdfHierarchy(this.activeFolderId, true);
            const pdfSectionHtml = PdfManager.buildPdfIndexSectionHtml(pdfTree);
            const combinedHtml = pdfSectionHtml
              ? (freshText.includes('</body>') ? freshText.replace('</body>', pdfSectionHtml + '</body>') : freshText + pdfSectionHtml)
              : freshText;
            this.renderContentToFrame(file.name, combinedHtml, 'viewer-frame');
          } else {
            this.renderContentToFrame(file.name, freshText, 'viewer-frame');
          }
        }
      }
    } catch (err) {
      console.warn('Background file sync skipped:', err.message);
    }
  },

  renderContentToFrame(fileName, rawText, targetFrameId) {
    const viewerFrame = document.getElementById(targetFrameId || 'viewer-frame');
    if (!viewerFrame) return;

    viewerFrame.style.display = 'block';

    let finalHtml = rawText;

    if (fileName.toLowerCase().endsWith('.md')) {
      const renderedHtml = typeof marked !== 'undefined'
        ? marked.parse(rawText)
        : '<pre>' + rawText.replace(/</g, '&lt;') + '</pre>';

      finalHtml =
        '<!DOCTYPE html><html><head><meta charset="UTF-8">' +
        '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
        '<style>' +
        '*{box-sizing:border-box;}' +
        'body{font-family:system-ui,-apple-system,sans-serif;line-height:1.65;color:#1e293b;max-width:800px;margin:0 auto;padding:20px 16px;background:#ffffff;word-wrap:break-word;}' +
        '@media(min-width:768px){body{padding:28px 24px;}}' +
        'h1,h2,h3{color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:0.3em;}' +
        'img,video,iframe{max-width:100%;height:auto;}' +
        'table{display:block;width:100%;overflow-x:auto;border-collapse:collapse;}' +
        'th,td{border:1px solid #cbd5e1;padding:0.45rem 0.65rem;text-align:left;}' +
        'code{background:#f1f5f9;padding:0.2em 0.4em;border-radius:4px;font-size:0.9em;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}' +
        'pre{background:#0d1117;color:#c9d1d9;padding:0.9rem;border-radius:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;}' +
        'pre code{background:none;padding:0;color:inherit;font-size:0.86em;}' +
        'blockquote{border-left:4px solid #2563eb;margin:1rem 0;padding:0.5rem 1rem;background:#eff6ff;color:#1e3a8a;}' +
        '</style></head><body>' +
        renderedHtml +
        '</body></html>';
    }

    viewerFrame.onload = function () {
      if (window.VerifyLang && viewerFrame.contentWindow) {
        viewerFrame.contentWindow.postMessage({ type: 'SET_LANG', lang: window.VerifyLang.current() }, '*');
      }
    };

    viewerFrame.removeAttribute('srcdoc');
    viewerFrame.srcdoc = finalHtml;
  },

  async bundleFolderAssets(folderId, htmlText) {
    try {
      const query = "'" + folderId + "' in parents and trashed = false";
      const res = await driveFetch(
        FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name)',
        { cache: 'no-store' }
      );
      const data = await res.json();
      const files = Array.isArray(data.files) ? data.files : [];

      const cssFile = files.find(f => f.name.toLowerCase() === 'styles.css');
      const jsFile = files.find(f => f.name.toLowerCase() === 'main.js');
      const sharedJsFile = files.find(f => f.name.toLowerCase() === 'uvie-core.js');

      let out = htmlText;
      if (cssFile) {
        const cssRes = await driveFetch(FILES_API + '/' + cssFile.id + '?alt=media', { cache: 'no-store' });
        const cssCode = await cssRes.text();
        out = out.replace(/<link[^>]*href=["']styles\.css["'][^>]*>/i, '<style>\n' + cssCode + '\n</style>');
      }
      if (sharedJsFile) {
        const sRes = await driveFetch(FILES_API + '/' + sharedJsFile.id + '?alt=media', { cache: 'no-store' });
        const sCode = await sRes.text();
        out = out.replace(/<script[^>]*src=["']uvie-core\.js["'][^>]*><\/script>/i, '<script>\n' + sCode + '\n<\/script>');
      }
      if (jsFile) {
        const jsRes = await driveFetch(FILES_API + '/' + jsFile.id + '?alt=media', { cache: 'no-store' });
        const jsCode = await jsRes.text();
        out = out.replace(/<script[^>]*src=["']main\.js["'][^>]*><\/script>/i, '<script>\n' + jsCode + '\n<\/script>');
      }
      return out;
    } catch (err) {
      console.warn('Asset bundling skipped:', err);
      return htmlText;
    }
  },

};

