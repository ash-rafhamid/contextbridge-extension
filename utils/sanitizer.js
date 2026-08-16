(() => {
  'use strict';
  const patterns = [
    { label: 'email address', regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i },
    { label: 'phone number', regex: /(?:\+?\d[\d .()-]{7,}\d)/ },
    { label: 'API-key-like value', regex: /\b(?:sk|pk|api)[_-][A-Za-z0-9_-]{16,}\b/i },
    { label: 'Bearer token', regex: /\bBearer\s+[A-Za-z0-9._-]{12,}\b/i }
  ];

  function detectSensitiveContent(text) {
    return [...new Set(patterns.filter((pattern) => pattern.regex.test(text)).map((pattern) => pattern.label))];
  }
  globalThis.ContextBridgeSanitizer = { detectSensitiveContent };
})();
