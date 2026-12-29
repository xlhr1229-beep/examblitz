/**
 * Client-side multi-format study material parser:
 * - PDF: Extracts text via PDF.js AND keeps base64 for native Gemini multimodal understanding
 * - Images (handwritten notes / slide screenshots): Resizes & compresses to JPEG base64
 * - TXT / MD / CSV: Reads plain text directly
 */

import { ensurePdfJsLoaded } from './lazyDeps.js';

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`读取文件失败: ${file.name}`));
    reader.readAsDataURL(file);
  });
}

async function compressImageToBase64(file, maxEdge = 1600, quality = 0.82) {
  const dataUrl = await readAsDataURL(file);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxEdge || height > maxEdge) {
        if (width >= height) {
          height = Math.round((height * maxEdge) / width);
          width = maxEdge;
        } else {
          width = Math.round((width * maxEdge) / height);
          height = maxEdge;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const outUrl = canvas.toDataURL('image/jpeg', quality);
      resolve({
        mimeType: 'image/jpeg',
        base64: outUrl.split(',')[1],
        dataUrl: outUrl,
      });
    };
    img.onerror = () => {
      resolve({
        mimeType: file.type || 'image/jpeg',
        base64: dataUrl.split(',')[1],
        dataUrl,
      });
    };
    img.src = dataUrl;
  });
}

async function extractPdfText(file, maxPages = 50) {
  const pdfjsLib = await ensurePdfJsLoaded();
  if (!pdfjsLib) {
    return '';
  }
  try {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const total = Math.min(pdf.numPages, maxPages);
    const pages = [];
    for (let p = 1; p <= total; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const line = content.items
        .map((item) => item.str || '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (line) {
        pages.push(`[Page ${p}] ${line}`);
      }
    }
    return pages.join('\n');
  } catch (err) {
    console.warn('PDF text extraction fallback:', err);
    return '';
  }
}

export async function parseUploadedFiles(files) {
  const result = {
    extractedTexts: [],
    documents: [], // PDFs as base64 for native Gemini document input
    images: [],    // Compressed images as base64
    warnings: [],
  };

  for (const file of files) {
    const lower = file.name.toLowerCase();
    if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
      const text = await extractPdfText(file);
      if (text) {
        result.extractedTexts.push(`=== PDF: ${file.name} ===\n${text.slice(0, 28000)}`);
      }
      // Keep native PDF bytes if <= 12MB for Gemini multimodal (handwritten/formula PDFs)
      if (file.size <= 12 * 1024 * 1024) {
        const dataUrl = await readAsDataURL(file);
        const base64 = dataUrl.split(',')[1];
        result.documents.push({
          name: file.name,
          mimeType: 'application/pdf',
          base64,
        });
      } else {
        result.warnings.push(`${file.name} 超过 12MB，已自动切换为纯文本提取模式。`);
      }
    } else if (file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/.test(lower)) {
      const compressed = await compressImageToBase64(file);
      result.images.push({
        name: file.name,
        mimeType: compressed.mimeType,
        base64: compressed.base64,
      });
    } else {
      const text = await file.text();
      result.extractedTexts.push(`=== FILE: ${file.name} ===\n${text.slice(0, 30000)}`);
    }
  }

  return result;
}
