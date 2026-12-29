/**
 * Safe text + lightweight Markdown + LaTeX math rendering helper.
 * Preserves $...$ and $$...$$ blocks for KaTeX auto-render.
 */

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatRichText(text = '') {
  if (!text) return '';
  const mathTokens = [];
  // Temporarily stash display math $$...$$ and inline math $...$
  let safe = String(text).replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (match) => {
    const idx = mathTokens.length;
    mathTokens.push(match);
    return `@@MATH_TOKEN_${idx}@@`;
  });

  safe = escapeHtml(safe);
  // Inline code
  safe = safe.replace(/`([^`]+)`/g, '<code style="font-family:var(--font-mono);background:#f1f5f9;padding:1px 5px;border-radius:5px;font-size:0.9em;">$1</code>');
  // Bold
  safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Line breaks
  safe = safe.replace(/\n/g, '<br>');

  // Restore math blocks (HTML-escaped safely for KaTeX delimiters)
  safe = safe.replace(/@@MATH_TOKEN_(\d+)@@/g, (_, i) => {
    return escapeHtml(mathTokens[Number(i)]);
  });

  return safe;
}

export function renderMathIn(element) {
  if (!element || typeof window.renderMathInElement !== 'function') return;
  try {
    window.renderMathInElement(element, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true },
      ],
      throwOnError: false,
      strict: false,
    });
  } catch (err) {
    console.warn('KaTeX render skipped:', err);
  }
}
