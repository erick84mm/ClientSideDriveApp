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
  sharedAssetsCache: null,
  bundledHtmlCache: {},

  async fetchLocalTemplate(templatePath) {
    const res = await fetch(templatePath);
    if (!res.ok) {
      throw new Error('Could not load local template: ' + templatePath);
    }
    return await res.text();
  },

  async getSharedUvieAssets() {
    if (this.sharedAssetsCache) return this.sharedAssetsCache;
    try {
      const [cssText, coreJs] = await Promise.all([
        this.fetchLocalTemplate('templates/shared/uvie-base.css'),
        this.fetchLocalTemplate('templates/shared/uvie-core.js')
      ]);
      this.sharedAssetsCache = { cssText: cssText, coreJs: coreJs };
    } catch (e) {
      this.sharedAssetsCache = { cssText: '', coreJs: '' };
    }
    return this.sharedAssetsCache;
  },

  async assembleHtmlBundle(htmlText, cssCode, jsCode) {
    const shared = await this.getSharedUvieAssets();
    let out = htmlText;

    if (shared.cssText && out.includes('</head>')) {
      out = out.replace('</head>', '<style>\n' + shared.cssText + '\n</style>\n</head>');
    }
    if (shared.coreJs) {
      out = out.replace(
        /<script[^>]*src=["'](?:\.\.\/shared\/)?uvie-core\.js["'][^>]*><\/script>/i,
        '<script>\n' + shared.coreJs + '\n<\/script>'
      );
    }
    if (cssCode) {
      out = out.replace(/<link[^>]*href=["']styles\.css["'][^>]*>/i, '<style>\n' + cssCode + '\n</style>');
    }
    if (jsCode) {
      out = out.replace(/<script[^>]*src=["']main\.js["'][^>]*><\/script>/i, '<script>\n' + jsCode + '\n<\/script>');
    }
    return out;
  },

  async bundleFolderAssets(folderId, htmlText, forceRefresh) {
    if (!forceRefresh && this.bundledHtmlCache[folderId]) {
      return this.bundledHtmlCache[folderId];
    }

    // Reuse cached file list instead of making a redundant Drive files.list call
    const files = await this.listFolderFiles(folderId, forceRefresh);
    const cssFile = files.find(function (f) { return f.name.toLowerCase() === 'styles.css'; });
    const jsFile = files.find(function (f) { return f.name.toLowerCase() === 'main.js'; });

    const [cssCode, jsCode] = await Promise.all([
      cssFile ? this.getFileTextCached(cssFile.id, forceRefresh) : Promise.resolve(''),
      jsFile ? this.getFileTextCached(jsFile.id, forceRefresh) : Promise.resolve('')
    ]);

    const out = await this.assembleHtmlBundle(htmlText, cssCode, jsCode);
    this.bundledHtmlCache[folderId] = out;
    return out;
  },

  async getFileTextCached(fileId, forceRefresh) {
    if (!forceRefresh && Object.prototype.hasOwnProperty.call(this.fileContentCache, fileId)) {
      return this.fileContentCache[fileId];
    }
    const res = await driveFetch(FILES_API + '/' + fileId + '?alt=media');
    const text = await res.text();
    this.fileContentCache[fileId] = text;
    return text;
  },

  async listFolderFiles(folderId, forceRefresh) {
    if (!forceRefresh && this.folderFilesCache[folderId]) {
      return this.folderFilesCache[folderId];
    }
    const query = "'" + folderId + "' in parents and trashed = false";
    const res = await driveFetch(
      FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,mimeType)&orderBy=name'
    );
    const data = await res.json();
    const files = Array.isArray(data.files) ? data.files : [];
    const viewable = files.filter(function (f) {
      const lower = f.name.toLowerCase();
      return lower.endsWith('.html') || lower.endsWith('.md') || lower === 'styles.css' || lower === 'main.js';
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

    // Fast path: If already bundled in memory, render instantaneously (< 10ms)
    if (!specificFileId && !forceRefresh && this.bundledHtmlCache[folder.id]) {
      const cachedFiles = this.folderFilesCache[folder.id] || [];
      const indexFile = cachedFiles.find(function (f) { return f.name.toLowerCase() === 'index.html'; });
      if (indexFile) {
        this.activeFile = indexFile;
        this.activeFileId = indexFile.id;
        this.currentRawContent = this.fileContentCache[indexFile.id] || '';
        if (editBtn) editBtn.style.display = 'inline-block';
        if (deleteBtn) deleteBtn.style.display = 'inline-block';
        if (!isSameFolder && fileTabs) {
          this.renderFileTabs(fileTabs, cachedFiles, folder.name, indexFile.id);
        }
        this.renderContentToFrame('index.html', this.bundledHtmlCache[folder.id], 'viewer-frame');
        return;
      }
    }

    try {
      const viewableFiles = await this.listFolderFiles(folder.id, forceRefresh);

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
            '<h2>Carpeta vacía</h2><p>Haz clic en <strong>+ Nuevo</strong> para crear tu primer archivo.</p>' +
            '</body></html>';
        }
        return;
      }

      let targetFile = null;
      if (specificFileId) {
        targetFile = viewableFiles.find(function (f) { return f.id === specificFileId; });
      }
      if (!targetFile) {
        targetFile = viewableFiles.find(function (f) {
          return f.name.toLowerCase() === 'index.html';
        }) || viewableFiles[0];
      }

      if (!isSameFolder && fileTabs) {
        this.renderFileTabs(fileTabs, viewableFiles, folder.name, targetFile.id);
      }

      await this.selectFile(targetFile, folder.name);
    } catch (err) {
      viewerFrame.removeAttribute('srcdoc');
      viewerFrame.srcdoc =
        '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
        '<body style="font-family:system-ui,-apple-system,sans-serif;padding:20px 16px;color:#b91c1c;">' +
        '<h3>Error cargando carpeta</h3><p>' + err.message + '</p></body></html>';
      console.error(err);
    }
  },

  renderFileTabs(fileTabs, viewableFiles, folderName, activeId) {
    const self = this;
    fileTabs.innerHTML = '';
    viewableFiles.forEach(function (file) {
      const tab = document.createElement('button');
      tab.className = 'file-tab' + (file.id === activeId ? ' active' : '');
      tab.dataset.fileId = file.id;
      tab.textContent = file.name;
      tab.onclick = function () {
        self.selectFile(file, folderName);
      };
      fileTabs.appendChild(tab);
    });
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
    const rawText = await this.getFileTextCached(file.id, false);
    this.currentRawContent = rawText;

    if (file.name.toLowerCase() === 'index.html' && this.activeFolderId) {
      const bundledHtml = await this.bundleFolderAssets(this.activeFolderId, rawText, false);
      this.renderContentToFrame(file.name, bundledHtml, 'viewer-frame');
      return;
    }

    this.renderContentToFrame(file.name, rawText, 'viewer-frame');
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
    } else if (fileName.toLowerCase().endsWith('.css') || fileName.toLowerCase().endsWith('.js')) {
      finalHtml =
        '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
        '<body style="margin:0;background:#0f172a;color:#f8fafc;padding:16px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;line-height:1.5;">' +
        '<pre style="margin:0;white-space:pre-wrap;word-break:break-word;">' + rawText.replace(/</g, '&lt;') + '</pre>' +
        '</body></html>';
    }

    viewerFrame.onload = function () {
      if (window.VerifyLang && viewerFrame.contentWindow) {
        viewerFrame.contentWindow.postMessage({ type: 'SET_LANG', lang: window.VerifyLang.current() }, '*');
      }
    };

    viewerFrame.removeAttribute('srcdoc');
    viewerFrame.srcdoc = finalHtml;
  }
};

