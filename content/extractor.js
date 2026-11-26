(() => {
  'use strict';

  const EXCLUDED = 'button, [role="button"], nav, aside, form, textarea, input, [contenteditable="true"], [aria-hidden="true"], .sr-only, .visually-hidden, [data-testid*="copy"], [data-testid*="feedback"], [data-testid*="share"], [data-markdown-copy="exclude"], [class*="turn-action-controls"], [data-saveai-injected], [data-wxt-shadow-root]';

  /** Traverses light DOM and open shadow roots to match selectors across web components. */
  function queryAllDeep(selector, root = document) {
    const matches = [];
    const seen = new Set();
    const visit = (scope) => {
      if (!scope?.querySelectorAll) return;
      scope.querySelectorAll(selector).forEach((el) => {
        if (!seen.has(el)) { seen.add(el); matches.push(el); }
      });
      scope.querySelectorAll('*').forEach((el) => {
        if (el.shadowRoot) visit(el.shadowRoot);
      });
    };
    visit(root);
    return matches;
  }

  /** Returns top-level nodes for the first non-empty selector tier, avoiding nested duplicate matches. */
  function firstMatchingTier(tiers, root = document, { deep = false } = {}) {
    for (const selector of tiers) {
      const found = deep ? queryAllDeep(selector, root) : Array.from(root.querySelectorAll(selector));
      if (found.length) {
        const foundSet = new Set(found);
        return found.filter((el) => {
          let parent = el.parentElement || el.getRootNode?.()?.host || null;
          while (parent) {
            if (foundSet.has(parent)) return false;
            parent = parent.parentElement || parent.getRootNode?.()?.host || null;
          }
          return true;
        });
      }
    }
    return [];
  }

  globalThis.ContextBridgeDOM = { queryAllDeep, firstMatchingTier };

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
      const codeEl = node.querySelector('code');
      const code = cleanText(codeEl?.textContent || node.textContent);
      if (!code) return '';
      const className = typeof codeEl?.className === 'string' ? codeEl.className : '';
      const language = (className.match(/(?:language-|lang-)([\w+-]+)/) || [])[1] || '';
      const fence = code.includes('```') ? '````' : '```';
      return `\n\n${fence}${language}\n${code}\n${fence}\n\n`;
    }
    const children = () => {
      const childList = node.shadowRoot ? node.shadowRoot.childNodes : node.childNodes;
      return Array.from(childList).map(nodeToMarkdown).join('');
    };
    const content = children();
    if (/^h[1-6]$/.test(tag)) return `\n\n${'#'.repeat(Number(tag[1]))} ${cleanText(content)}\n\n`;
    if (tag === 'p' || tag === 'div' || tag === 'section') return content ? `\n\n${content}\n\n` : '';
    if (tag === 'br') return '\n';
    if (tag === 'strong' || tag === 'b') return `**${cleanText(content)}**`;
    if (tag === 'em' || tag === 'i') return `*${cleanText(content)}*`;
    if (tag === 'code') return `\`${cleanText(content).replace(/`/g, '\\`')}\``;
    if (tag === 'a') {
      const href = typeof node.href === 'string' ? node.href : (node.getAttribute('href') || '');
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
    const hasShadow = Boolean(node.shadowRoot || Array.from(node.querySelectorAll('*')).some((el) => el.shadowRoot));
    if (hasShadow) {
      return cleanText(nodeToMarkdown(node));
    }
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

  function findScrollContainer(sampleNode) {
    let current = sampleNode?.parentElement || null;
    while (current && current !== document.documentElement) {
      if (current.scrollHeight > current.clientHeight + 40) {
        const overflowY = getComputedStyle(current).overflowY;
        if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') return current;
      }
      current = current.parentElement;
    }
    const candidates = Array.from(document.querySelectorAll('[data-app-shell-main-content-layout], [data-mcp-app-scroll-host], main, [role="main"], [class*="scroll"]'));
    const match = candidates.find((el) => el.scrollHeight > el.clientHeight + 40);
    if (match) return match;
    const root = document.scrollingElement;
    return root && root.scrollHeight > root.clientHeight + 40 ? root : null;
  }

  function likelyHasUnloadedMessages(scroller) {
    const target = scroller || findScrollContainer();
    const hasEmptyVirtualizedResponse = Boolean(
      document.querySelector('[data-virtualized-turn]') &&
      Array.from(document.querySelectorAll('[data-response-body]')).some((el) => !el.textContent?.trim())
    );
    return Boolean((target && target.scrollTop > 32) || hasEmptyVirtualizedResponse);
  }

  function collectSnapshot(adapter) {
    const virtualTurns = Array.from(document.querySelectorAll('[data-virtualized-turn]'));
    const turnIndexMap = new Map(virtualTurns.map((el, i) => [el, i]));
    const seen = new Set();
    const acceptedNodes = [];
    const items = [];
    Array.from(adapter.getCandidates()).forEach((node) => {
      try {
        const role = adapter.getRole(node);
        const content = normalizeContent(node);
        const normalized = content.replace(/\s+/g, ' ').trim();
        if (!content || content.length < 1) return;
        const turnEl = virtualTurns.length ? node.closest('[data-virtualized-turn]') : null;
        const turnIndex = turnEl && turnIndexMap.has(turnEl) ? turnIndexMap.get(turnEl) : null;
        const rawId = adapter.getId(node);
        const id = rawId || `message-${turnIndex !== null ? `t${turnIndex}-` : ''}${hash(`${role}:${content}`)}`;
        const duplicateKey = `${id}|${role}|${normalized}`;
        if (seen.has(duplicateKey)) return;
        if (acceptedNodes.some((item) => item.role === role && item.content === normalized && (item.node.contains(node) || node.contains(item.node)))) return;
        seen.add(duplicateKey);
        acceptedNodes.push({ node, role, content: normalized });
        const stableKey = rawId
          ? `id:${rawId}:${role}`
          : (turnIndex !== null ? `turn:${turnIndex}:${role}:${hash(normalized)}` : `text:${role}:${normalized}`);
        items.push({
          id,
          stableKey,
          role: ['user', 'assistant', 'system'].includes(role) ? role : 'unknown',
          content,
          normalized,
          turnIndex
        });
      } catch (error) { console.debug('ContextBridge skipped a message candidate', error); }
    });
    return items;
  }

  function hasVisibleEmptyResponse(scroller) {
    if (!document.querySelector('[data-virtualized-turn]')) return false;
    const rect = scroller === document.scrollingElement
      ? { top: 0, bottom: window.innerHeight }
      : scroller.getBoundingClientRect();
    return Array.from(document.querySelectorAll('[data-response-body]')).some((el) => {
      if (el.textContent?.trim()) return false;
      const box = el.getBoundingClientRect();
      return box.bottom >= rect.top - 200 && box.top <= rect.bottom + 200;
    });
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function scrollToInstant(scroller, top) {
    if (typeof scroller.scrollTo === 'function') {
      try { scroller.scrollTo({ top, behavior: 'instant' }); return; } catch (_) {}
    }
    scroller.scrollTop = top;
  }

  async function extractAcrossScroll(adapter, scroller) {
    const collected = new Map();
    const merge = (items) => {
      items.forEach((item) => {
        const existing = collected.get(item.stableKey);
        if (!existing) {
          collected.set(item.stableKey, { ...item, seenOrder: collected.size });
        } else {
          if (item.content.length > existing.content.length) {
            existing.content = item.content;
            existing.normalized = item.normalized;
          }
          if (existing.turnIndex === null && item.turnIndex !== null) existing.turnIndex = item.turnIndex;
        }
      });
    };

    merge(collectSnapshot(adapter));

    const hasVirtualTurns = Boolean(document.querySelector('[data-virtualized-turn]'));
    const needsSweep = Boolean(
      scroller &&
      scroller.scrollHeight > scroller.clientHeight + 40 &&
      (hasVirtualTurns || scroller.scrollTop > 32 || scroller.scrollHeight > scroller.clientHeight * 1.35)
    );

    if (!needsSweep) {
      return {
        items: Array.from(collected.values()),
        mayHaveUnloadedMessages: likelyHasUnloadedMessages(scroller)
      };
    }

    const originalTop = scroller.scrollTop;
    let hitCap = false;
    try {
      const baseStep = Math.max(320, Math.floor(scroller.clientHeight * 0.65));
      const initialMax = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const maxSteps = 45;
      const step = initialMax / baseStep > maxSteps ? Math.ceil(initialMax / maxSteps) : baseStep;
      let y = 0;
      let steps = 0;

      while (true) {
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        const targetY = Math.min(y, maxScroll);
        scrollToInstant(scroller, targetY);
        await delay(110);
        for (let wait = 0; wait < 3 && hasVisibleEmptyResponse(scroller); wait += 1) {
          await delay(80);
        }
        merge(collectSnapshot(adapter));
        steps += 1;
        if (targetY >= maxScroll) break;
        if (steps >= maxSteps) { hitCap = true; break; }
        y += step;
      }
    } finally {
      scrollToInstant(scroller, originalTop);
    }

    const ordered = Array.from(collected.values()).sort((a, b) => {
      const aTurn = a.turnIndex ?? Number.MAX_SAFE_INTEGER;
      const bTurn = b.turnIndex ?? Number.MAX_SAFE_INTEGER;
      if (aTurn !== bTurn) return aTurn - bTurn;
      return a.seenOrder - b.seenOrder;
    });

    return { items: ordered, mayHaveUnloadedMessages: hitCap };
  }

  async function extractOnce() {
    const platform = globalThis.ContextBridgePlatformDetector.detectPlatform();
    if (!platform) return { ok: false, error: 'ContextBridge does not currently support this website.' };
    const adapter = globalThis.ContextBridgeExtractors?.[platform.key];
    if (!adapter) return { ok: false, error: 'The extractor for this website is not available. Reload the extension and try again.' };

    const initialCandidates = Array.from(adapter.getCandidates());
    const scroller = findScrollContainer(initialCandidates[0] || document.querySelector('[data-virtualized-turn]'));
    const { items, mayHaveUnloadedMessages } = await extractAcrossScroll(adapter, scroller);

    if (!items.length) return { ok: false, error: 'ContextBridge could not find any conversation messages. Open a conversation, wait for it to load, and try again.' };
    const messages = items.map(({ id, role, content }) => ({ id, role, content, timestamp: null }));
    return {
      ok: true,
      conversation: {
        schemaVersion: '1.0',
        source: { platform: platform.name, hostname: location.hostname, url: location.href, title: getConversationTitle(platform.name) },
        exportedAt: new Date().toISOString(),
        messageCount: messages.length,
        messages
      },
      mayHaveUnloadedMessages
    };
  }

  /**
   * Retries briefly because AI chat UIs often hydrate after the popup is opened.
   * @returns {Promise<object>} extraction result or a friendly error result
   */
  async function extractWithRetries() {
    let result = await extractOnce();
    for (const delayMs of [300, 700]) {
      if (result.ok) break;
      await delay(delayMs);
      result = await extractOnce();
    }
    return result;
  }

  globalThis.ContextBridgeExtractor = { extractWithRetries };
})();
