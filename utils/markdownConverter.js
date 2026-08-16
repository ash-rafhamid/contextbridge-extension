(() => {
  'use strict';
  function selectedMessages(conversation, selectedIds) {
    return conversation.messages.filter((message) => selectedIds.has(message.id));
  }
  function roleTitle(role) { return role === 'assistant' ? 'Assistant' : role === 'user' ? 'User' : role === 'system' ? 'System' : 'Unknown'; }
  function markdown(conversation, selectedIds) {
    const messages = selectedMessages(conversation, selectedIds);
    const source = conversation.source;
    const lines = ['# Conversation Transfer Package', '', '## Metadata', '', `- Platform: ${source.platform}`, `- Conversation: ${source.title}`, `- Exported: ${conversation.exportedAt}`, `- Messages: ${messages.length}`, `- Original URL: ${source.url}`, '', '## Instructions for the Next LLM', '', 'This conversation was exported from another AI platform.', '', 'Read the complete conversation carefully. Preserve all goals, decisions, constraints, code, preferences, unresolved questions, and project progress. Continue from the final message without requiring the user to explain the previous discussion again.'];
    messages.forEach((message) => lines.push('', `## ${roleTitle(message.role)}`, '', message.content));
    return lines.join('\n').trim() + '\n';
  }
  function text(conversation, selectedIds) {
    const messages = selectedMessages(conversation, selectedIds);
    const source = conversation.source;
    const lines = ['CONVERSATION TRANSFER PACKAGE', '', `Platform: ${source.platform}`, `Conversation: ${source.title}`, `Exported: ${conversation.exportedAt}`, `Messages: ${messages.length}`, `Original URL: ${source.url}`, '', 'INSTRUCTIONS FOR THE NEXT LLM:', '', 'Read the complete conversation carefully and continue from the final message while preserving all important context.'];
    messages.forEach((message) => lines.push('', `${roleTitle(message.role).toUpperCase()}:`, '', message.content));
    return lines.join('\n').trim() + '\n';
  }
  globalThis.ContextBridgeMarkdown = { selectedMessages, markdown, text };
})();
