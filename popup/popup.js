(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const ui = {
    platform: $('platform'), title: $('title'), format: $('format'), extract: $('extract'), status: $('status'), controls: $('controls'),
    counts: $('counts'), tokens: $('tokens'), all: $('all'), none: $('none'), startAt: $('startAt'), messageList: $('messageList'), preview: $('preview'), copy: $('copy'), download: $('download')
  };
  const scriptFiles = [
    'content/platformDetector.js', 'content/extractors/chatgpt.js', 'content/extractors/claude.js', 'content/extractors/gemini.js',
    'content/extractors/deepseek.js', 'content/extractors/grok.js', 'content/extractors/perplexity.js', 'content/extractor.js'
  ];
  let activeTab;
  let conversation;
  let selectedIds = new Set();
  let mayHaveUnloadedMessages = false;

  function setStatus(message, type = '') {
    ui.status.textContent = message;
    ui.status.className = `status ${type}`;
  }

  function extensionFor(format) { return format === 'md' ? 'md' : format; }
  function currentSelectedIds() {
    if (!conversation) return new Set();
    const start = Number(ui.startAt.value || 0);
    return new Set(conversation.messages.filter((message, index) => index >= start && selectedIds.has(message.id)).map((message) => message.id));
  }
  function selectedMessages() { return globalThis.ContextBridgeMarkdown.selectedMessages(conversation, currentSelectedIds()); }
  function updatePreview() {
    if (!conversation) return;
    const ids = currentSelectedIds();
    const content = globalThis.ContextBridgeExporters.buildExport(conversation, ids, ui.format.value);
    const messages = selectedMessages();
    ui.preview.value = content;
    const characters = content.length;
    ui.counts.textContent = `${messages.length} selected · ${characters.toLocaleString()} characters`;
    ui.tokens.textContent = `~${Math.ceil(characters / 4).toLocaleString()} tokens (estimate)`;
    const enabled = messages.length > 0;
    ui.copy.disabled = !enabled;
    ui.download.disabled = !enabled;
  }
  function renderMessageList() {
    ui.messageList.replaceChildren();
    ui.startAt.replaceChildren();
    const allOption = new Option('All', '0'); ui.startAt.add(allOption);
    conversation.messages.forEach((message, index) => {
      const option = new Option(`${index + 1}`, String(index));
      ui.startAt.add(option);
      const row = document.createElement('label'); row.className = 'message';
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = selectedIds.has(message.id); checkbox.dataset.id = message.id;
      checkbox.addEventListener('change', () => { checkbox.checked ? selectedIds.add(message.id) : selectedIds.delete(message.id); updatePreview(); });
      const role = document.createElement('span'); role.className = 'role'; role.textContent = message.role.toUpperCase();
      const snippet = document.createElement('span'); snippet.className = 'snippet'; snippet.textContent = message.content.replace(/\s+/g, ' ');
      row.append(checkbox, role, snippet); ui.messageList.append(row);
    });
  }
  function sensitiveWarning(content) {
    const findings = globalThis.ContextBridgeSanitizer.detectSensitiveContent(content);
    if (!findings.length) return true;
    return window.confirm(`Potential sensitive information detected: ${findings.join(', ')}.\n\nContextBridge will not alter your text. Continue with this export?`);
  }
  function getExportContent() { return globalThis.ContextBridgeExporters.buildExport(conversation, currentSelectedIds(), ui.format.value); }

  async function extractConversation() {
    ui.extract.disabled = true;
    ui.controls.classList.add('hidden');
    setStatus('Reading the current conversation…');
    try {
      [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!activeTab?.id || !activeTab.url || activeTab.url.startsWith('chrome://') || activeTab.url.startsWith('edge://')) throw new Error('Open a supported AI conversation in a normal browser tab, then try again.');
      await chrome.scripting.executeScript({ target: { tabId: activeTab.id }, files: scriptFiles });
      const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: activeTab.id }, func: () => globalThis.ContextBridgeExtractor.extractWithRetries() });
      if (!result?.ok) throw new Error(result?.error || 'ContextBridge could not read this conversation.');
      conversation = result.conversation;
      mayHaveUnloadedMessages = Boolean(result.mayHaveUnloadedMessages);
      selectedIds = new Set(conversation.messages.map((message) => message.id));
      ui.platform.textContent = conversation.source.platform;
      ui.title.textContent = conversation.source.title;
      renderMessageList(); updatePreview(); ui.controls.classList.remove('hidden');
      setStatus(`Successfully extracted ${conversation.messages.length} messages.${mayHaveUnloadedMessages ? ' Older messages may not be loaded; scroll to the beginning and extract again for a complete export.' : ''}`, mayHaveUnloadedMessages ? 'warning' : 'success');
    } catch (error) {
      console.error('ContextBridge extraction failed', error);
      setStatus(error.message || 'ContextBridge could not extract this conversation. Please try again.', 'error');
    } finally { ui.extract.disabled = false; }
  }

  ui.extract.addEventListener('click', extractConversation);
  ui.format.addEventListener('change', updatePreview);
  ui.startAt.addEventListener('change', updatePreview);
  ui.all.addEventListener('click', () => { selectedIds = new Set(conversation.messages.map((message) => message.id)); renderMessageList(); updatePreview(); });
  ui.none.addEventListener('click', () => { selectedIds.clear(); renderMessageList(); updatePreview(); });
  ui.copy.addEventListener('click', async () => {
    const content = getExportContent(); if (!content || !sensitiveWarning(content)) return;
    try { await globalThis.ContextBridgeExporters.copy(content); setStatus('Conversation copied to clipboard.', 'success'); } catch (error) { console.error(error); setStatus('Could not copy the conversation. Your browser blocked clipboard access.', 'error'); }
  });
  ui.download.addEventListener('click', () => {
    const content = getExportContent(); if (!content || !sensitiveWarning(content)) return;
    try {
      const format = ui.format.value;
      globalThis.ContextBridgeExporters.download(content, globalThis.ContextBridgeFilename.safeFilename(conversation.source.title, conversation.source.platform, extensionFor(format)), format);
      setStatus('Download started.', 'success');
    } catch (error) { console.error(error); setStatus('Could not start the download. Please try again.', 'error'); }
  });

  (async () => {
    try {
      [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const hostname = new URL(activeTab.url).hostname.toLowerCase();
      const platforms = [
        { name: 'ChatGPT', hosts: ['chatgpt.com', 'chat.openai.com'] },
        { name: 'Claude', hosts: ['claude.ai'] },
        { name: 'Google Gemini', hosts: ['gemini.google.com'] },
        { name: 'DeepSeek', hosts: ['deepseek.com', 'chat.deepseek.com'] },
        { name: 'Grok', hosts: ['grok.com', 'x.com'] },
        { name: 'Perplexity', hosts: ['perplexity.ai'] }
      ];
      const matched = platforms.find((p) => p.hosts.some((d) => hostname === d || hostname.endsWith(`.${d}`)));
      ui.platform.textContent = matched ? matched.name : 'Unsupported website';
      ui.title.textContent = activeTab.title || '—';
      if (!matched) setStatus('ContextBridge does not currently support this website.', 'error');
    } catch (error) { setStatus('Could not access the active tab. Open a supported conversation and try again.', 'error'); }
  })();
})();
