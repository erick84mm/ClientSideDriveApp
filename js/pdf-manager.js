const PdfManager = {
  currentPdfBlobUrl: null,
  pdfTreeCache: {},
  lastPdfPercent: 50,

  init() {
    const self = this;
    const closePdfBtn = document.getElementById('close-pdf-btn');
    if (closePdfBtn) {
      closePdfBtn.onclick = function () {
        self.closePdfSplitView();
      };
    }

    this.initSplitResizer();

    // Listen for PDF clicks coming from inside the sandboxed viewer-frame
    window.addEventListener('message', function (event) {
      if (event.data && event.data.type === 'OPEN_PDF_SPLIT') {
        self.openPdfWithNotes(event.data.pdfFile, event.data.relativePathParts || []);
      }
    });
  },

  isMobileStacked() {
    return window.innerWidth <= 768;
  },

  initSplitResizer() {
    const self = this;
    const resizer = document.getElementById('pdf-split-resizer');
    const container = document.getElementById('editor-container');
    const pdfPane = document.getElementById('pdf-reader-pane');
    const editorPane = document.getElementById('editor-pane');
    const previewPanel = document.getElementById('live-preview-panel');
    const collapsePdfBtn = document.getElementById('collapse-pdf-btn');
    const collapseMdBtn = document.getElementById('collapse-md-btn');

    if (!resizer || !container || !pdfPane || !editorPane) return;

    // Top / Left arrow («): collapse PDF if both open, or restore split if Markdown was collapsed
    if (collapsePdfBtn) {
      collapsePdfBtn.onclick = function (e) {
        e.stopPropagation();
        if (editorPane.classList.contains('pane-collapsed')) {
          editorPane.classList.remove('pane-collapsed');
          if (previewPanel) previewPanel.classList.remove('pane-collapsed');
          pdfPane.classList.remove('pdf-expanded');
          self.setSplitRatio(self.lastPdfPercent || 50);
        } else {
          pdfPane.classList.add('pane-collapsed');
          pdfPane.classList.remove('pdf-expanded');
        }
      };
    }

    // Bottom / Right arrow (»): collapse Markdown + Preview together, or restore split if PDF was collapsed
    if (collapseMdBtn) {
      collapseMdBtn.onclick = function (e) {
        e.stopPropagation();
        if (pdfPane.classList.contains('pane-collapsed')) {
          pdfPane.classList.remove('pane-collapsed');
          pdfPane.classList.remove('pdf-expanded');
          self.setSplitRatio(self.lastPdfPercent || 50);
        } else {
          editorPane.classList.add('pane-collapsed');
          if (previewPanel) previewPanel.classList.add('pane-collapsed');
          pdfPane.classList.add('pdf-expanded');
          if (self.isMobileStacked()) {
            pdfPane.style.height = '100%';
          }
        }
      };
    }

    let isDragging = false;

    function startDrag(target) {
      if (target && target.closest('button')) return false;
      isDragging = true;
      resizer.classList.add('dragging');
      document.body.classList.add('is-resizing-split');

      // Uncollapse both panes smoothly if user drags from a collapsed edge
      pdfPane.classList.remove('pane-collapsed', 'pdf-expanded');
      editorPane.classList.remove('pane-collapsed');
      if (previewPanel) previewPanel.classList.remove('pane-collapsed');
      return true;
    }

    function updateDrag(clientX, clientY) {
      if (!isDragging) return;
      const rect = container.getBoundingClientRect();

      if (self.isMobileStacked()) {
        const previewHeight = previewPanel ? previewPanel.getBoundingClientRect().height : 0;
        const availableHeight = rect.height - previewHeight;
        if (availableHeight <= 0) return;

        const offsetY = clientY - rect.top;
        let percent = (offsetY / availableHeight) * 100;
        percent = Math.max(18, Math.min(82, percent));
        self.lastPdfPercent = percent;
        self.setSplitRatio(percent);
      } else {
        const previewWidth = previewPanel ? previewPanel.getBoundingClientRect().width : 0;
        const availableWidth = rect.width - previewWidth;
        if (availableWidth <= 0) return;

        const offsetX = clientX - rect.left;
        let percent = (offsetX / availableWidth) * 100;
        percent = Math.max(15, Math.min(85, percent));
        self.lastPdfPercent = percent;
        self.setSplitRatio(percent);
      }
    }

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      resizer.classList.remove('dragging');
      document.body.classList.remove('is-resizing-split');
    }

    // Desktop mouse events
    resizer.addEventListener('mousedown', function (e) {
      startDrag(e.target);
    });

    window.addEventListener('mousemove', function (e) {
      updateDrag(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', endDrag);

    // Mobile touch events (iPhone 15 / Android)
    resizer.addEventListener('touchstart', function (e) {
      if (startDrag(e.target) && e.touches.length > 0) {
        e.preventDefault();
      }
    }, { passive: false });

    window.addEventListener('touchmove', function (e) {
      if (!isDragging || e.touches.length === 0) return;
      e.preventDefault();
      const touch = e.touches[0];
      updateDrag(touch.clientX, touch.clientY);
    }, { passive: false });

    window.addEventListener('touchend', endDrag);
    window.addEventListener('touchcancel', endDrag);
  },

  setSplitRatio(pdfPercent) {
    const pdfPane = document.getElementById('pdf-reader-pane');
    if (!pdfPane) return;

    pdfPane.style.flex = '0 0 ' + pdfPercent + '%';
    if (this.isMobileStacked()) {
      pdfPane.style.height = pdfPercent + '%';
    } else {
      pdfPane.style.height = '100%';
    }
  },

  resetSplitLayout() {
    const pdfPane = document.getElementById('pdf-reader-pane');
    const editorPane = document.getElementById('editor-pane');
    const previewPanel = document.getElementById('live-preview-panel');
    const defaultPercent = this.isMobileStacked() ? 42 : 50;

    if (pdfPane) {
      pdfPane.classList.remove('pane-collapsed', 'pdf-expanded');
      pdfPane.style.flex = '0 0 ' + defaultPercent + '%';
      pdfPane.style.height = this.isMobileStacked() ? defaultPercent + '%' : '100%';
    }
    if (editorPane) {
      editorPane.classList.remove('pane-collapsed');
    }
    if (previewPanel) {
      previewPanel.classList.remove('pane-collapsed');
    }
    this.lastPdfPercent = defaultPercent;
  },

  async listFolderItems(folderId) {
    const query = "'" + folderId + "' in parents and trashed = false";
    const res = await driveFetch(
      FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,mimeType)&orderBy=name',
      { cache: 'no-store' }
    );
    const data = await res.json();
    return Array.isArray(data.files) ? data.files : [];
  },

  async scanPdfHierarchy(projectFolderId, forceRefresh) {
    if (!forceRefresh && this.pdfTreeCache[projectFolderId]) {
      return this.pdfTreeCache[projectFolderId];
    }

    const result = {
      rootPdfs: [],
      level1: []
    };

    const topItems = await this.listFolderItems(projectFolderId);
    result.rootPdfs = topItems.filter(function (f) {
      return f.mimeType === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
    });

    const level1Folders = topItems.filter(function (f) {
      return f.mimeType === 'application/vnd.google-apps.folder' && f.name.toLowerCase() !== 'notes';
    });

    const self = this;
    await Promise.all(level1Folders.map(async function (f1) {
      const f1Items = await self.listFolderItems(f1.id);
      const f1Pdfs = f1Items.filter(function (f) {
        return f.mimeType === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
      });

      const level2Folders = f1Items.filter(function (f) {
        return f.mimeType === 'application/vnd.google-apps.folder';
      });

      const level2Nodes = await Promise.all(level2Folders.map(async function (f2) {
        const f2Items = await self.listFolderItems(f2.id);
        const f2Pdfs = f2Items.filter(function (f) {
          return f.mimeType === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
        });
        return { folder: f2, pdfs: f2Pdfs };
      }));

      const validLevel2 = level2Nodes.filter(function (n) { return n.pdfs.length > 0; });
      if (f1Pdfs.length > 0 || validLevel2.length > 0) {
        result.level1.push({
          folder: f1,
          pdfs: f1Pdfs,
          level2: validLevel2
        });
      }
    }));

    result.level1.sort(function (a, b) { return a.folder.name.localeCompare(b.folder.name); });
    this.pdfTreeCache[projectFolderId] = result;
    return result;
  },

  buildPdfIndexSectionHtml(tree) {
    const totalPdfs =
      tree.rootPdfs.length +
      tree.level1.reduce(function (sum, n1) {
        return sum + n1.pdfs.length + n1.level2.reduce(function (s2, n2) { return s2 + n2.pdfs.length; }, 0);
      }, 0);

    if (totalPdfs === 0) return '';

    function renderPdfButton(pdf, pathParts) {
      const payload = JSON.stringify({
        type: 'OPEN_PDF_SPLIT',
        pdfFile: { id: pdf.id, name: pdf.name },
        relativePathParts: pathParts
      }).replace(/"/g, '&quot;');

      return (
        '<button type="button" class="pdf-index-item" onclick="window.parent.postMessage(' + payload + ', \'*\')">' +
        '<span class="pdf-item-name">📕 ' + pdf.name.replace(/</g, '&lt;') + '</span>' +
        '<span class="pdf-badge">Read + Notes →</span>' +
        '</button>'
      );
    }

    let html =
      '<style>' +
      '.pdf-library-box{margin-top:28px;padding:16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.pdf-library-box h2{margin:0 0 6px 0;font-size:1.1rem;color:#0f172a;}' +
      '.pdf-library-sub{margin:0 0 14px 0;font-size:0.85rem;color:#64748b;}' +
      '.pdf-folder-group{margin-top:12px;padding-left:10px;border-left:2px solid #93c5fd;}' +
      '.pdf-folder-title{font-weight:700;font-size:0.9rem;color:#1e3a8a;margin-bottom:6px;}' +
      '.pdf-subfolder-group{margin:8px 0 8px 10px;padding-left:8px;border-left:2px solid #cbd5e1;}' +
      '.pdf-subfolder-title{font-weight:600;font-size:0.85rem;color:#334155;margin-bottom:4px;}' +
      '.pdf-index-item{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;width:100%;text-align:left;background:white;border:1px solid #cbd5e1;padding:10px 12px;border-radius:8px;margin-bottom:6px;font-size:0.86rem;color:#0f172a;cursor:pointer;}' +
      '.pdf-item-name{word-break:break-word;flex:1 1 auto;}' +
      '.pdf-index-item:hover{border-color:#2563eb;background:#eff6ff;}' +
      '.pdf-badge{font-size:0.75rem;font-weight:600;color:#2563eb;white-space:nowrap;}' +
      '</style>' +
      '<section class="pdf-library-box">' +
      '<h2>📚 PDF Library Index (' + totalPdfs + ')</h2>' +
      '<p class="pdf-library-sub">Tap any PDF to open it with its mirrored Markdown summary note.</p>';

    tree.rootPdfs.forEach(function (pdf) {
      html += renderPdfButton(pdf, []);
    });

    tree.level1.forEach(function (n1) {
      html += '<div class="pdf-folder-group"><div class="pdf-folder-title">📁 ' + n1.folder.name.replace(/</g, '&lt;') + '</div>';
      n1.pdfs.forEach(function (pdf) {
        html += renderPdfButton(pdf, [n1.folder.name]);
      });
      n1.level2.forEach(function (n2) {
        html += '<div class="pdf-subfolder-group"><div class="pdf-subfolder-title">📂 ' + n2.folder.name.replace(/</g, '&lt;') + '</div>';
        n2.pdfs.forEach(function (pdf) {
          html += renderPdfButton(pdf, [n1.folder.name, n2.folder.name]);
        });
        html += '</div>';
      });
      html += '</div>';
    });

    html += '</section>';
    return html;
  },

  async ensureMatchingMarkdownFile(projectFolderId, pdfFileName, relativePathParts) {
    let notesRoot = await DriveAPI.findFolder('notes', projectFolderId);
    if (!notesRoot) {
      notesRoot = await DriveAPI.createFolder('notes', 'Mirrored Markdown notes for PDFs', projectFolderId);
    }
    let currentParentId = notesRoot.id;
    for (let i = 0; i < relativePathParts.length; i++) {
      const partName = relativePathParts[i];
      let sub = await DriveAPI.findFolder(partName, currentParentId);
      if (!sub) {
        sub = await DriveAPI.createFolder(partName, 'Mirrored subfolder for ' + partName, currentParentId);
      }
      currentParentId = sub.id;
    }

    const baseName = pdfFileName.replace(/\.pdf$/i, '');
    const mdFileName = baseName + '.md';
    const existingItems = await this.listFolderItems(currentParentId);
    let mdFile = existingItems.find(function (f) {
      return f.name.toLowerCase() === mdFileName.toLowerCase();
    });
    if (!mdFile) {
      const folderBreadcrumb = ['notes'].concat(relativePathParts).join(' / ');
      const starterMd =
        '# ' + baseName + ' — Summary Notes\n\n' +
        'Source PDF: ' + pdfFileName + ' (' + folderBreadcrumb + ')\n\n' +
        '## Key Takeaways\n- \n\n' +
        '## Detailed Notes\n- \n\n' +
        '## Action Items / Questions\n- [ ] \n';

      mdFile = await DriveAPI.createFile(currentParentId, mdFileName, 'text/markdown', starterMd);
      TemplateManager.fileContentCache[mdFile.id] = starterMd;
    }
    return mdFile;
  },

  async openPdfWithNotes(pdfFile, relativePathParts) {
    const projectFolderId = TemplateManager.activeFolderId;
    if (!projectFolderId) return;
    const feedbackEl = document.getElementById('save-feedback');
    const pdfPane = document.getElementById('pdf-reader-pane');
    const resizer = document.getElementById('pdf-split-resizer');
    const pdfTitle = document.getElementById('pdf-reader-title');
    const pdfFrame = document.getElementById('pdf-viewer-frame');

    try {
      if (feedbackEl) feedbackEl.textContent = 'Opening PDF & notes...';
      const pdfRes = await driveFetch(FILES_API + '/' + pdfFile.id + '?alt=media', { cache: 'no-store' });
      const pdfBlob = await pdfRes.blob();
      if (this.currentPdfBlobUrl) {
        URL.revokeObjectURL(this.currentPdfBlobUrl);
      }
      this.currentPdfBlobUrl = URL.createObjectURL(new Blob([pdfBlob], { type: 'application/pdf' }));
      this.resetSplitLayout();
      if (pdfTitle) pdfTitle.textContent = '📕 ' + pdfFile.name;
      if (pdfFrame) pdfFrame.src = this.currentPdfBlobUrl;
      if (pdfPane) pdfPane.style.display = 'flex';
      if (resizer) resizer.style.display = 'flex';

      const mdFile = await this.ensureMatchingMarkdownFile(projectFolderId, pdfFile.name, relativePathParts);
      TemplateManager.activeFile = mdFile;
      TemplateManager.activeFileId = mdFile.id;
      if (!Object.prototype.hasOwnProperty.call(TemplateManager.fileContentCache, mdFile.id)) {
        const mdRes = await driveFetch(FILES_API + '/' + mdFile.id + '?alt=media', { cache: 'no-store' });
        TemplateManager.fileContentCache[mdFile.id] = await mdRes.text();
      }
      TemplateManager.currentRawContent = TemplateManager.fileContentCache[mdFile.id];
      const breadcrumbCurrent = document.getElementById('breadcrumb-current');
      if (breadcrumbCurrent) {
        const subPath = relativePathParts.length ? ' / ' + relativePathParts.join(' / ') : '';
        breadcrumbCurrent.textContent = TemplateManager.activeFolderName + subPath + ' / ' + mdFile.name;
      }

      if (feedbackEl) feedbackEl.textContent = '';
      await EditorManager.enterEditMode();
    } catch (err) {
      if (feedbackEl) feedbackEl.textContent = '';
      alert('Failed to open PDF split view: ' + err.message);
      console.error(err);
    }
  },

  async closePdfSplitView() {
    const pdfPane = document.getElementById('pdf-reader-pane');
    const resizer = document.getElementById('pdf-split-resizer');
    const editorPane = document.getElementById('editor-pane');
    const previewPanel = document.getElementById('live-preview-panel');
    const pdfFrame = document.getElementById('pdf-viewer-frame');

    if (pdfPane) {
      pdfPane.style.display = 'none';
      pdfPane.classList.remove('pane-collapsed', 'pdf-expanded');
    }
    if (resizer) resizer.style.display = 'none';
    if (editorPane) editorPane.classList.remove('pane-collapsed');
    if (previewPanel) previewPanel.classList.remove('pane-collapsed');
    if (pdfFrame) pdfFrame.src = 'about:blank';
    if (this.currentPdfBlobUrl) {
      URL.revokeObjectURL(this.currentPdfBlobUrl);
      this.currentPdfBlobUrl = null;
    }
    if (EditorManager.isEditing) {
      await EditorManager.exitEditMode(false);
    }

    if (TemplateManager.activeFolder) {
      await TemplateManager.openSubfolder(TemplateManager.activeFolder, null, null, false);
    }
  }
};

PdfManager.init();

