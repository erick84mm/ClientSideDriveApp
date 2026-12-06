const MARKED_URL = 'https://' + ['cdn', 'jsdelivr', 'net'].join('.') + '/npm/marked/marked.min.js';

// Load Marked.js dynamically for Markdown rendering
const markedScript = document.createElement('script');
markedScript.src = MARKED_URL;
document.head.appendChild(markedScript);

const TemplateManager = {
  // Fetch starter HTML from your local /templates/ folder
  async fetchLocalTemplate(templatePath) {
    const res = await fetch(templatePath);
    if (!res.ok) {
      throw new Error('Could not load local template: ' + templatePath);
    }
    return await res.text();
  },

  // Load files from a Drive subfolder; falls back to local template if index.html is missing
  async openSubfolder(folder, fallbackTemplatePath) {
    const statusEl = document.getElementById('status');
    const viewerContainer = document.getElementById('viewer-container');
    const viewerTitle = document.getElementById('viewer-title');
    const fileTabs = document.getElementById('file-tabs');
    const viewerFrame = document.getElementById('viewer-frame');

    statusEl.textContent = 'Loading files from "' + folder.name + '"...';

    try {
      const query = "'" + folder.id + "' in parents and trashed = false";
      const res = await driveFetch(
        FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,mimeType)&orderBy=name'
      );
      const data = await res.json();
      const files = Array.isArray(data.files) ? data.files : [];

      viewerContainer.style.display = 'block';
      viewerTitle.textContent = '📁 ontrack / ' + folder.name;
      fileTabs.innerHTML = '';

      const viewableFiles = files.filter(function (f) {
        const lower = f.name.toLowerCase();
        return lower.endsWith('.html') || lower.endsWith('.md');
      });

      // Fallback: if no .html or .md exists in Drive folder, render local template
      if (viewableFiles.length === 0) {
        if (fallbackTemplatePath) {
          const tplHtml = await this.fetchLocalTemplate(fallbackTemplatePath);
          viewerFrame.srcdoc = tplHtml;
          statusEl.textContent = 'Loaded local fallback template for "' + folder.name + '".';
        } else {
          viewerFrame.srcdoc = '<!DOCTYPE html><html><body style="font-family:sans-serif;padding:24px;"><h2>Empty Folder</h2><p>No .html or .md files found in ' + folder.name + '.</p></body></html>';
          statusEl.textContent = 'No .html or .md files found inside "' + folder.name + '".';
        }
        return;
      }

      // Build tabs for all .html and .md files inside the Drive subfolder
      const self = this;
      viewableFiles.forEach(function (file) {
        const tab = document.createElement('button');
        tab.className = 'file-tab';
        tab.textContent = file.name;
        tab.onclick = function () {
          document.querySelectorAll('.file-tab').forEach(function (t) {
            t.classList.remove('active');
          });
          tab.classList.add('active');
          self.renderDriveFile(file, folder.name);
        };
        fileTabs.appendChild(tab);
      });

      // Default to index.html if present, otherwise first viewable file
      let defaultFile = viewableFiles.find(function (f) {
        return f.name.toLowerCase() === 'index.html';
      });
      if (!defaultFile) {
        defaultFile = viewableFiles[0];
      }

      const defaultIndex = viewableFiles.indexOf(defaultFile);
      fileTabs.children[defaultIndex].classList.add('active');
      await this.renderDriveFile(defaultFile, folder.name);
    } catch (err) {
      statusEl.textContent = 'Error loading folder: ' + err.message;
      console.error(err);
    }
  },

  // Fetch file content from Google Drive and render HTML or Markdown into the iframe
  async renderDriveFile(file, folderName) {
    const statusEl = document.getElementById('status');
    const viewerFrame = document.getElementById('viewer-frame');
    statusEl.textContent = 'Rendering ' + file.name + ' from "' + folderName + '"...';

    const contentRes = await driveFetch(FILES_API + '/' + file.id + '?alt=media');
    const rawText = await contentRes.text();

    if (file.name.toLowerCase().endsWith('.md')) {
      const renderedHtml = typeof marked !== 'undefined'
        ? marked.parse(rawText)
        : '<pre>' + rawText.replace(/</g, '&lt;') + '</pre>';

      viewerFrame.srcdoc =
        '<!DOCTYPE html><html><head><style>' +
        'body{font-family:system-ui,-apple-system,sans-serif;line-height:1.65;color:#1e293b;max-width:760px;margin:0 auto;padding:28px 24px;}' +
        'h1,h2,h3{color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:0.3em;}' +
        'code{background:#f1f5f9;padding:0.2em 0.4em;border-radius:4px;font-size:0.9em;}' +
        'pre{background:#0f172a;color:#f8fafc;padding:1rem;border-radius:8px;overflow-x:auto;}' +
        'pre code{background:none;padding:0;color:inherit;}' +
        'blockquote{border-left:4px solid #2563eb;margin:1rem 0;padding:0.5rem 1rem;background:#eff6ff;color:#1e3a8a;}' +
        '</style></head><body>' + renderedHtml + '</body></html>';
    } else {
      viewerFrame.srcdoc = rawText;
    }

    statusEl.textContent = 'Viewing ' + file.name + ' inside "' + folderName + '".';
  }
};

