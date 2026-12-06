const PdfManager = {
  currentPdfBlobUrl: null,
  pdfTreeCache: {},

  init() {
    const self = this;
    const closePdfBtn = document.getElementById('close-pdf-btn');
    if (closePdfBtn) {
      closePdfBtn.onclick = function () {
        self.closePdfSplitView();
      };
    }

    // Listen for PDF clicks coming from inside the sandboxed viewer-frame
    window.addEventListener('message', function (event) {
      if (event.data && event.data.type === 'OPEN_PDF_SPLIT') {
        self.openPdfWithNotes(event.data.pdfFile, event.data.relativePathParts || []);
      }
    });
  },

  // List all items (subfolders + PDFs) directly inside a folder
  async listFolderItems(folderId) {
    const query = "'" + folderId + "' in parents and trashed = false";
    const res = await driveFetch(
      FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,mimeType)&orderBy=name',
      { cache: 'no-store' }
    );
    const data = await res.json();
    return Array.isArray(data.files) ? data.files : [];
  },

  // Scan up to 2 subfolder levels inside a project folder for PDFs (skipping the 'notes' mirror folder)
  async scanPdfHierarchy(projectFolderId, forceRefresh) {
    if (!forceRefresh && this.pdfTreeCache[projectFolderId]) {
      return this.pdfTreeCache[projectFolderId];
    }

    const result = {
      rootPdfs: [],
      level1: [] // [{ folder, pdfs: [], level2: [{ folder, pdfs: [] }] }]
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

      // Only include subfolders that contain PDFs at level 1 or level 2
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

  // Build interactive HTML index of discovered PDFs to inject into the project's index.html view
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
        '<span>📕 ' + pdf.name.replace(/</g, '&lt;') + '</span>' +
        '<span class="pdf-badge">Read + Split Notes →</span>' +
        '</button>'
      );
    }

    let html =
      '<style>' +
      '.pdf-library-box{margin-top:28px;padding:20px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.pdf-library-box h2{margin:0 0 6px 0;font-size:1.15rem;color:#0f172a;}' +
      '.pdf-library-sub{margin:0 0 14px 0;font-size:0.85rem;color:#64748b;}' +
      '.pdf-folder-group{margin-top:12px;padding-left:12px;border-left:2px solid #93c5fd;}' +
      '.pdf-folder-title{font-weight:700;font-size:0.92rem;color:#1e3a8a;margin-bottom:6px;}' +
      '.pdf-subfolder-group{margin:8px 0 8px 14px;padding-left:10px;border-left:2px solid #cbd5e1;}' +
      '.pdf-subfolder-title{font-weight:600;font-size:0.86rem;color:#334155;margin-bottom:4px;}' +
      '.pdf-index-item{display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;background:white;border:1px solid #cbd5e1;padding:8px 12px;border-radius:8px;margin-bottom:6px;font-size:0.86rem;color:#0f172a;cursor:pointer;}' +
      '.pdf-index-item:hover{border-color:#2563eb;background:#eff6ff;}' +
      '.pdf-badge{font-size:0.75rem;font-weight:600;color:#2563eb;}' +
      '</style>' +
      '<section class="pdf-library-box">' +
      '<h2>📚 PDF Library Index (' + totalPdfs + ')</h2>' +
      '<p class="pdf-library-sub">Click any PDF to open it side-by-side with its mirrored Markdown summary note.</p>';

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

  // Ensure mirrored folder path exists under <ProjectFolder>/notes/<pathParts...> and return matching .md file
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

    // Check if matching .md file already exists
    const existingItems = await this.listFolderItems(currentParentId);
    let mdFile = existingItems.find(function (f) {
      return f.name.toLowerCase() === mdFileName.toLowerCase();
    });

    if (!mdFile) {
      const folderBreadcrumb = ['notes'].concat(relativePathParts).join(' / ');
      const starterMd =
        '# ' + baseName + ' — Summary Notes\n\n' +
        '*Source PDF:* `' + pdfFileName + '` (`' + folderBreadcrumb + '`)\n\n' +
        '## Key Takeaways\n- \n\n' +
        '## Detailed Notes\n- \n\n' +
        '## Action Items / Questions\n- [ ] \n';

      mdFile = await DriveAPI.createFile(currentParentId, mdFileName, 'text/markdown', starterMd);
      TemplateManager.fileContentCache[mdFile.id] = starterMd;
    }

    return mdFile;
  },

  // Open PDF on left + matching Markdown file in editor on right
  async openPdfWithNotes(pdfFile, relativePathParts) {
    const projectFolderId = TemplateManager.activeFolderId;
    if (!projectFolderId) return;

    const feedbackEl = document.getElementById('save-feedback');
    const pdfPane = document.getElementById('pdf-reader-pane');
    const pdfTitle = document.getElementById('pdf-reader-title');
    const pdfFrame = document.getElementById('pdf-viewer-frame');

    try {
      if (feedbackEl) feedbackEl.textContent = 'Opening PDF & notes...';

      // 1. Fetch PDF binary with OAuth header and create local Blob URL
      const pdfRes = await driveFetch(FILES_API + '/' + pdfFile.id + '?alt=media', { cache: 'no-store' });
      const pdfBlob = await pdfRes.blob();

      if (this.currentPdfBlobUrl) {
        URL.revokeObjectURL(this.currentPdfBlobUrl);
      }
      this.currentPdfBlobUrl = URL.createObjectURL(new Blob([pdfBlob], { type: 'application/pdf' }));

      if (pdfTitle) pdfTitle.textContent = '📕 ' + pdfFile.name;
      if (pdfFrame) pdfFrame.src = this.currentPdfBlobUrl;
      if (pdfPane) pdfPane.style.display = 'flex';

      // 2. Find or create matching .md file in mirrored folder structure
      const mdFile = await this.ensureMatchingMarkdownFile(projectFolderId, pdfFile.name, relativePathParts);

      // 3. Load matching .md content into TemplateManager and open EditorManager side-by-side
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
const pdfFrame = document.getElementById('pdf-viewer-frame');
if (pdfPane) pdfPane.style.display = 'none';
if (pdfFrame) pdfFrame.src = 'about:blank';
if (this.currentPdfBlobUrl) {
URL.revokeObjectURL(this.currentPdfBlobUrl);
this.currentPdfBlobUrl = null;
}
if (EditorManager.isEditing) {
await EditorManager.exitEditMode(false);
}
// Return to the project folder's main view
if (TemplateManager.activeFolder) {
await TemplateManager.openSubfolder(TemplateManager.activeFolder, null, null, false);
}
}
};
PdfManager.init();
