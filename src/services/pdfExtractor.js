/**
 * src/services/pdfExtractor.js
 * ─────────────────────────────────────────────────────────────────
 * PDF text extraction for MoneyLens AI Subscription Leak Detector.
 *
 * Uses pdfjs-dist (PDF.js) in the browser. The PDF.js worker is
 * configured to use the bundled worker script so no CDN is needed.
 *
 * Exported API:
 *   extractPdfText(file)  → Promise<string>
 *
 * Errors are thrown as typed objects with a `code` field:
 *   INVALID_FILE        – not a File / not a PDF
 *   PASSWORD_PROTECTED  – PDF requires a password
 *   EMPTY_PDF           – no text content found (scanned image PDF)
 *   EXTRACTION_FAILED   – any other PDF.js error
 *
 * @module pdfExtractor
 */

import * as pdfjsLib from 'pdfjs-dist';

/* ── Configure PDF.js worker ─────────────────────────────────────
   The worker must be served as a static asset.  Vite handles the
   URL resolution automatically when using ?url imports.
   We use the legacy ES module build to avoid SharedArrayBuffer CSP issues.
──────────────────────────────────────────────────────────────── */
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).href;

/* ── Typed error helper ──────────────────────────────────────────── */

/**
 * Creates a typed PDF extraction error.
 * @param {'INVALID_FILE'|'PASSWORD_PROTECTED'|'EMPTY_PDF'|'EXTRACTION_FAILED'} code
 * @param {string} message
 * @returns {Error & { code: string }}
 */
function pdfError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

/* ── Public API ──────────────────────────────────────────────────── */

/**
 * Extracts all text content from an uploaded PDF file.
 *
 * Iterates over every page and concatenates the text items,
 * preserving newlines between pages.
 *
 * @param {File} file - A File object from an <input type="file"> or drop event
 * @returns {Promise<string>} All readable text from the PDF
 *
 * @throws {Error & { code: 'INVALID_FILE' }}        Not a File or not a PDF
 * @throws {Error & { code: 'PASSWORD_PROTECTED' }}  PDF requires a password
 * @throws {Error & { code: 'EMPTY_PDF' }}           No text found (image-based PDF)
 * @throws {Error & { code: 'EXTRACTION_FAILED' }}   Unexpected PDF.js error
 *
 * @example
 *   const text = await extractPdfText(file);
 *   // text → "01/06/2024  Netflix  -13.99\n01/06/2024  Spotify  -9.99\n..."
 */
export async function extractPdfText(file) {
  /* ── 1. Input validation ──────────────────────────────────────── */
  if (!(file instanceof File)) {
    throw pdfError('INVALID_FILE', 'Input must be a File object.');
  }

  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw pdfError(
      'INVALID_FILE',
      `Expected a PDF file, received "${file.type || 'unknown type'}". ` +
      'Please upload a bank statement in PDF format.'
    );
  }

  /* ── 2. Read file as ArrayBuffer ─────────────────────────────── */
  const arrayBuffer = await file.arrayBuffer();

  /* ── 3. Load PDF document ────────────────────────────────────── */
  let pdfDoc;
  try {
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    pdfDoc = await loadingTask.promise;
  } catch (err) {
    if (err.name === 'PasswordException' || err.code === 1 /* NEED_PASSWORD */) {
      throw pdfError(
        'PASSWORD_PROTECTED',
        'This PDF is password-protected. Please provide an unlocked version of your bank statement.'
      );
    }
    throw pdfError(
      'EXTRACTION_FAILED',
      `Could not open the PDF: ${err.message ?? 'unknown error'}`
    );
  }

  /* ── 4. Extract text from each page ──────────────────────────── */
  const pageTexts = [];

  try {
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();

      // Concatenate text items on this page with spaces; preserve line breaks
      // by detecting large vertical gaps between items.
      let lastY = null;
      const lines = [];
      let currentLine = [];

      for (const item of textContent.items) {
        if (!('str' in item)) continue;

        const y = item.transform ? item.transform[5] : 0;

        if (lastY !== null && Math.abs(lastY - y) > 2) {
          // New line detected
          if (currentLine.length > 0) {
            lines.push(currentLine.join(' '));
            currentLine = [];
          }
        }

        if (item.str.trim()) {
          currentLine.push(item.str);
        }
        lastY = y;
      }

      if (currentLine.length > 0) {
        lines.push(currentLine.join(' '));
      }

      if (lines.length > 0) {
        pageTexts.push(lines.join('\n'));
      }
    }
  } catch (err) {
    throw pdfError(
      'EXTRACTION_FAILED',
      `Failed to read page content: ${err.message ?? 'unknown error'}`
    );
  }

  /* ── 5. Validate we got something ───────────────────────────── */
  const fullText = pageTexts.join('\n\n').trim();

  if (!fullText) {
    throw pdfError(
      'EMPTY_PDF',
      'No readable text was found in this PDF. ' +
      'This may be a scanned statement (image-based). ' +
      'Please export a text-based PDF from your bank portal.'
    );
  }

  return fullText;
}
