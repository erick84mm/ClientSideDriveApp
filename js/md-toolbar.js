const MarkdownToolbar = {
  buttons: [
    { label: 'H1', title: 'Heading 1', type: 'prefix', prefix: '# ' },
    { label: 'H2', title: 'Heading 2', type: 'prefix', prefix: '## ' },
    { label: 'H3', title: 'Heading 3', type: 'prefix', prefix: '### ' },
    { type: 'sep' },
    { label: 'B', title: 'Bold (Ctrl+B)', type: 'wrap', before: '**', after: '**', placeholder: 'bold text' },
    { label: 'I', title: 'Italic (Ctrl+I)', type: 'wrap', before: '*', after: '*', placeholder: 'italic text' },
    { label: 'Code', title: 'Inline Code', type: 'wrap', before: '`', after: '`', placeholder: 'code' },
    { label: '```', title: 'Code Block', type: 'wrap', before: '\n```\n', after: '\n```\n', placeholder: 'code block' },
    { type: 'sep' },
    { label: '• List', title: 'Bullet List', type: 'prefix', prefix: '- ' },
    { label: '[ ] Task', title: 'Task Checkbox', type: 'prefix', prefix: '- [ ] ' },
    { label: 'Quote', title: 'Blockquote', type: 'prefix', prefix: '> ' },
    { label: 'Link', title: 'Insert Link', type: 'wrap', before: '[', after: '](https://)', placeholder: 'link text' }
  ],

  init() {
    const self = this;
    const toolbar = document.getElementById('md-toolbar');
    const editorEl = document.getElementById('code-editor');
    if (!toolbar) return;

    toolbar.innerHTML = '';

    this.buttons.forEach(function (item) {
      if (item.type === 'sep') {
        const sep = document.createElement('span');
        sep.className = 'md-tool-sep';
        toolbar.appendChild(sep);
        return;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'md-tool-btn';
      btn.textContent = item.label;
      btn.title = item.title;
      btn.onclick = function () {
        self.applyFormat(item);
      };
      toolbar.appendChild(btn);
    });

    // Keyboard shortcuts for Bold (Ctrl+B) and Italic (Ctrl+I) on .md files
    if (editorEl) {
      editorEl.addEventListener('keydown', function (e) {
        if (!TemplateManager.activeFile || !TemplateManager.activeFile.name.toLowerCase().endsWith('.md')) {
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
          e.preventDefault();
          self.applyFormat({ type: 'wrap', before: '**', after: '**', placeholder: 'bold text' });
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
          e.preventDefault();
          self.applyFormat({ type: 'wrap', before: '*', after: '*', placeholder: 'italic text' });
        }
      });
    }
  },

  syncVisibility() {
    const toolbar = document.getElementById('md-toolbar');
    if (!toolbar) return;

    const isMarkdown =
      TemplateManager.activeFile &&
      TemplateManager.activeFile.name.toLowerCase().endsWith('.md');

    toolbar.style.display = isMarkdown ? 'flex' : 'none';
  },

  applyFormat(item) {
    const editor = document.getElementById('code-editor');
    if (!editor) return;

    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const value = editor.value;
    const selected = value.substring(start, end);

    if (item.type === 'wrap') {
      const inner = selected || item.placeholder;
      const replacement = item.before + inner + item.after;
      editor.value = value.substring(0, start) + replacement + value.substring(end);

      const cursorStart = start + item.before.length;
      const cursorEnd = cursorStart + inner.length;
      editor.focus();
      editor.setSelectionRange(cursorStart, cursorEnd);
    } else if (item.type === 'prefix') {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      editor.value = value.substring(0, lineStart) + item.prefix + value.substring(lineStart);
      editor.focus();
      editor.setSelectionRange(start + item.prefix.length, end + item.prefix.length);
    }

    // Trigger input event so Live Preview updates immediately
    editor.dispatchEvent(new Event('input'));
  }
};

MarkdownToolbar.init();

