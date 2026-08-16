(() => {
  'use strict';

  const EXCLUDED = 'button, [role="button"], nav, aside, form, textarea, input, [contenteditable="true"], [aria-hidden="true"], .sr-only, .visually-hidden, [data-testid*="copy"], [data-testid*="feedback"], [data-testid*="share"]';

  function cleanText(value) {
    return (value || '').replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function escapeMarkdown(value) { return value.replace(/([\\`*_{}\[\]<>])/g, '\\$1'); }

  /** Converts displayed message DOM into portable Markdown without copying UI controls. */
  function nodeToMarkdown(node) {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.tagName.toLowerCase();
    if (node.matches(EXCLUDED)) return '';
    if (tag === 'pre') {
      const code = cleanText(node.querySelector('code')?.textContent || node.textContent);
      if (!code) return '';
      const language = (node.querySelector('code')?.className.match(/(?:language-|lang-)([\w+-]+)/) || [])[1] || '';
      const fence = code.includes('```') ? '````' : '```';
      return `\n\n${fence}${language}\n${code}\n${fence}\n\n`;
    }
    const children = () => Array.from(node.childNodes).map(nodeToMarkdown).join('');
    const content = children();
    if (/^h[1-6]$/.test(tag)) return `\n\n${'#'.repeat(Number(tag[1]))} ${cleanText(content)}\n\n`;
    if (tag === 'p' || tag === 'div' || tag === 'section') return content ? `\n\n${content}\n\n` : '';
    if (tag === 'br') return '\n';
    if (tag === 'strong' || tag === 'b') return `**${cleanText(content)}**`;
    if (tag === 'em' || tag === 'i') return `*${cleanText(content)}*`;
    if (tag === 'code') return `\`${cleanText(content).replace(/`/g, '\\`')}\``;
    if (tag === 'a') {
      const href = node.href;
      const label = cleanText(content) || href;
      return href && !href.startsWith('javascript:') ? `[${label}](${href})` : label;
    }
    if (tag === 'blockquote') return `\n\n${cleanText(content).split('\n').map((line) => `> ${line}`).join('\n')}\n\n`;
    if (tag === 'li') return content;
    if (tag === 'ul' || tag === 'ol') {
      return `\n${Array.from(node.children).filter((child) => child.tagName === 'LI').map((item, index) => `${tag === 'ol' ? `${index + 1}.` : '-'} ${cleanText(nodeToMarkdown(item))}`).join('\n')}\n`;
    }
    if (tag === 'table') {
      const rows = Array.from(node.querySelectorAll('tr')).map((row) => Array.from(row.querySelectorAll('th,td')).map((cell) => cleanText(cell.textContent).replace(/\|/g, '\\|')));
      if (!rows.length) return '';
      const header = rows[0];
      const table = [`| ${header.join(' | ')} |`, `| ${header.map(() => '---').join(' | ')} |`, ...rows.slice(1).map((row) => `| ${row.join(' | ')} |`)];
      return `\n\n${table.join('\n')}\n\n`;
    }
    return content;
  }

  function normalizeContent(node) {
    const clone = node.cloneNode(true);
    clone.querySelectorAll(EXCLUDED).forEach((element) => element.remove());
    const markdown = cleanText(nodeToMarkdown(clone));
    return markdown || cleanText(clone.innerText || clone.textContent);
  }

  function hash(text) {
    let value = 2166136261;
    for (let index = 0; index < text.length; index += 1) value = Math.imul(value ^ text.charCodeAt(index), 16777619);
    return (value >>> 0).toString(36);
  }

  function getConversationTitle(platformName) {
    const title = document.title.replace(new RegExp(`\\s*[|—–-]\\s*${platformName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*$`, 'i'), '').trim();
    return title || 'Untitled conversation';
  }

  function likelyHasUnloadedMessages() {
    const scroller = Array.from(document.querySelectorAll('main, [role="main"], [class*="scroll"]')).find((element) => element.scrollHeight > element.clientHeight + 80);
    return Boolean(scroller && scroller.scrollTop > 32);
  }

  function extractOnce() {
    const platform = globalThis.ContextBridgePlatformDetector.detectPlatform();
    if (!platform) return { ok: false, error: 'ContextBridge does not currently support this website.' };
    const adapter = globalThis.ContextBridgeExtractors?.[platform.key];
    if (!adapter) return { ok: false, error: 'The extractor for this website is not available. Reload the extension and try again.' };
    const seen = new Set();
    const acceptedNodes = [];
    const messages = [];
    Array.from(adapter.getCandidates()).forEach((node, index) => {
      try {
        const role = adapter.getRole(node);
        const content = normalizeContent(node);
        // Role plus full normalized content protects genuine repeated messages at
        // different positions while removing nested desktop/accessibility copies.
        const id = adapter.getId(node) || `message-${index}-${hash(`${role}:${content}`)}`;
        const normalized = content.replace(/\s+/g, ' ').trim();
        const duplicateKey = `${id}|${role}|${normalized}`;
        if (!content || content.length < 1 || seen.has(duplicateKey)) return;
        // A semantic article can wrap the same message marker. Treat exactly equal
        // nested content as a duplicate, while retaining identical messages that
        // occur separately in the conversation.
        if (acceptedNodes.some((item) => item.role === role && item.content === normalized && (item.node.contains(node) || node.contains(item.node)))) return;
        seen.add(duplicateKey);
        acceptedNodes.push({ node, role, content: normalized });
        messages.push({ id, role: ['user', 'assistant', 'system'].includes(role) ? role : 'unknown', content, timestamp: null });
      } catch (error) { console.debug('ContextBridge skipped a message candidate', error); }
    });
    if (!messages.length) return { ok: false, error: 'ContextBridge could not find any conversation messages. Open a conversation, wait for it to load, and try again.' };
    return {
      ok: true,
      conversation: {
        schemaVersion: '1.0',
        source: { platform: platform.name, hostname: location.hostname, url: location.href, title: getConversationTitle(platform.name) },
        exportedAt: new Date().toISOString(),
        messageCount: messages.length,
        messages
      },
      mayHaveUnloadedMessages: likelyHasUnloadedMessages()
    };
  }

  /**
   * Retries briefly because AI chat UIs often hydrate after the popup is opened.
   * @returns {Promise<object>} extraction result or a friendly error result
   */
  async function extractWithRetries() {
    let result = extractOnce();
    for (const delay of [300, 700]) {
      if (result.ok) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
      result = extractOnce();
    }
    return result;
  }

  globalThis.ContextBridgeExtractor = { extractWithRetries };
})();
