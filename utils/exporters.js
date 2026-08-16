(() => {
  'use strict';
  /**
   * Serializes selected messages without mutating the original extraction result.
   * @param {object} conversation normalized ContextBridge conversation
   * @param {Set<string>} selectedIds selected message identifiers
   * @param {'md'|'json'|'txt'} format requested output format
   * @returns {string} portable export content
   */
  function buildExport(conversation, selectedIds, format) {
    const selected = globalThis.ContextBridgeMarkdown.selectedMessages(conversation, selectedIds);
    if (format === 'json') return JSON.stringify({ ...conversation, messageCount: selected.length, messages: selected }, null, 2);
    return format === 'txt' ? globalThis.ContextBridgeMarkdown.text(conversation, selectedIds) : globalThis.ContextBridgeMarkdown.markdown(conversation, selectedIds);
  }
  function mimeType(format) { return format === 'json' ? 'application/json;charset=utf-8' : format === 'txt' ? 'text/plain;charset=utf-8' : 'text/markdown;charset=utf-8'; }
  /** Creates a browser-managed local download; no content leaves the browser. */
  function download(text, filename, format) {
    const url = URL.createObjectURL(new Blob([text], { type: mimeType(format) }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return; } catch (error) { console.debug('Clipboard API failed; using fallback.', error); }
    const textarea = document.createElement('textarea'); textarea.value = text; textarea.setAttribute('readonly', ''); textarea.style.position = 'fixed'; textarea.style.opacity = '0'; document.body.append(textarea); textarea.select();
    const copied = document.execCommand('copy'); textarea.remove();
    if (!copied) throw new Error('Clipboard access was denied.');
  }
  globalThis.ContextBridgeExporters = { buildExport, mimeType, download, copy };
})();
