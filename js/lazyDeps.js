/**
 * Non-blocking lazy loader for optional CDN libraries (KaTeX & PDF.js).
 * The app renders instantaneously offline/locally and upgrades math/PDF features
 * transparently in the background if network access is available.
 */

const KATEX_SOURCES = [
  {
    css: 'https://cdn.staticfile.net/KaTeX/0.16.9/katex.min.css',
    js: 'https://cdn.staticfile.net/KaTeX/0.16.9/katex.min.js',
    auto: 'https://cdn.staticfile.net/KaTeX/0.16.9/contrib/auto-render.min.js',
  },
  {
    css: 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css',
    js: 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js',
    auto: 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js',
  },
];

const PDFJS_SOURCES = [
  {
    js: 'https://cdn.staticfile.net/pdf.js/3.11.174/pdf.min.js',
    worker: 'https://cdn.staticfile.net/pdf.js/3.11.174/pdf.worker.min.js',
  },
  {
    js: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
    worker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
  },
];

function loadScriptWithTimeout(src, timeoutMs = 4500) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    const timer = setTimeout(() => {
      script.remove();
      reject(new Error(`Timeout loading ${src}`));
    }, timeoutMs);
    script.onload = () => {
      clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      clearTimeout(timer);
      script.remove();
      reject(new Error(`Failed loading ${src}`));
    };
    document.head.appendChild(script);
  });
}

function loadCss(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

let katexPromise = null;

export function loadKatexAsync(onReady) {
  if (typeof window.renderMathInElement === 'function') {
    onReady?.();
    return Promise.resolve(true);
  }
  if (katexPromise) return katexPromise;

  katexPromise = (async () => {
    for (const src of KATEX_SOURCES) {
      try {
        loadCss(src.css);
        await loadScriptWithTimeout(src.js, 4000);
        await loadScriptWithTimeout(src.auto, 4000);
        if (typeof window.renderMathInElement === 'function') {
          onReady?.();
          return true;
        }
      } catch {
        // Try next mirror silently
      }
    }
    return false;
  })();

  return katexPromise;
}

let pdfjsPromise = null;

export function ensurePdfJsLoaded() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfjsPromise) return pdfjsPromise;

  pdfjsPromise = (async () => {
    for (const src of PDFJS_SOURCES) {
      try {
        await loadScriptWithTimeout(src.js, 5000);
        if (window.pdfjsLib) {
          if (window.pdfjsLib.GlobalWorkerOptions) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = src.worker;
          }
          return window.pdfjsLib;
        }
      } catch {
        // Try next mirror silently
      }
    }
    return null;
  })();

  return pdfjsPromise;
}
