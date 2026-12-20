import type { CanonicalImportResult, ParseWarning } from '../types/import';
import { parseRawLinesToCanonical } from './sectionMatcher';

function stripUnsafeGlyphs(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    // Replace control chars (except tab/LF/CR), replacement char (FFFD), and PUA glyphs (E000-F8FF)
    const isControl = (code <= 0x08) || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f) || (code >= 0x7f && code <= 0x9f);
    const isMissing = code === 0xfffd || (code >= 0xe000 && code <= 0xf8ff);
    out += isControl || isMissing ? ' ' : input[i];
  }
  return out.replace(/\s+/g, ' ').trim();
}

interface PdfTextRun {
  str: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

function groupRunsIntoLines(runs: PdfTextRun[]): string[] {
  if (runs.length === 0) return [];
  const sorted = [...runs].sort((a, b) => {
    if (Math.abs(a.y - b.y) > Math.max(2.5, Math.min(a.h, b.h) * 0.45)) {
      return b.y - a.y;
    }
    return a.x - b.x;
  });

  const rows: PdfTextRun[][] = [];
  for (const run of sorted) {
    const lastRow = rows[rows.length - 1];
    if (!lastRow) {
      rows.push([run]);
      continue;
    }
    const avgY = lastRow[0].y;
    const tol = Math.max(3, Math.min(lastRow[0].h, run.h) * 0.48);
    if (Math.abs(run.y - avgY) <= tol) {
      lastRow.push(run);
    } else {
      rows.push([run]);
    }
  }

  return rows
    .map((row) => {
      row.sort((a, b) => a.x - b.x);
      let line = '';
      for (let i = 0; i < row.length; i++) {
        const cur = row[i];
        if (i > 0) {
          const prev = row[i - 1];
          const gap = cur.x - (prev.x + prev.w);
          if (gap > Math.max(1.5, cur.h * 0.16) && !line.endsWith(' ') && !cur.str.startsWith(' ')) {
            line += ' ';
          }
        }
        line += cur.str;
      }
      return stripUnsafeGlyphs(line);
    })
    .filter((l) => l.length > 0);
}

function detectTwoColumnSplit(runs: PdfTextRun[], pageWidth: number): number | null {
  if (runs.length < 18 || pageWidth <= 0) return null;

  const binCount = 40;
  const binW = pageWidth / binCount;
  const coverage = new Array<number>(binCount).fill(0);

  for (const r of runs) {
    if (r.w > pageWidth * 0.65) continue;
    const startBin = Math.max(0, Math.floor(r.x / binW));
    const endBin = Math.min(binCount - 1, Math.floor((r.x + r.w) / binW));
    for (let b = startBin; b <= endBin; b++) {
      coverage[b] += 1;
    }
  }

  const minBin = Math.floor(binCount * 0.27);
  const maxBin = Math.floor(binCount * 0.67);
  let bestBin = -1;
  let bestCount = Infinity;

  for (let b = minBin; b <= maxBin; b++) {
    if (coverage[b] < bestCount) {
      bestCount = coverage[b];
      bestBin = b;
    }
  }

  if (bestBin === -1) return null;

  const splitX = (bestBin + 0.5) * binW;
  const leftRuns = runs.filter((r) => r.x + r.w <= splitX + 8);
  const rightRuns = runs.filter((r) => r.x >= splitX - 8);
  const crossingRuns = runs.filter((r) => r.x < splitX - 8 && r.x + r.w > splitX + 8);

  const hasTwoColumns =
    leftRuns.length >= 6 &&
    rightRuns.length >= 6 &&
    crossingRuns.length <= Math.max(4, runs.length * 0.12) &&
    bestCount <= Math.max(3, runs.length * 0.05);

  return hasTwoColumns ? splitX : null;
}

async function extractPdfLines(file: File): Promise<{
  lines: string[];
  rawText: string;
  pageCount: number;
  detectedLayout: 'single' | 'double';
  warnings: ParseWarning[];
}> {
  // Dynamically import pdfjs-dist and its bundled worker only when a PDF is imported
  const [pdfjsLib, workerMod] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;

  const warnings: ParseWarning[] = [];
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const pageCount = pdf.numPages;

  const allLines: string[] = [];
  let doubleColumnPages = 0;

  for (let p = 1; p <= pageCount; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();

    const runs: PdfTextRun[] = [];
    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      if (!str || !str.trim()) continue;
      const tx = item.transform;
      runs.push({
        str,
        x: tx[4],
        y: tx[5],
        w: Math.max(0, item.width || 0),
        h: Math.max(8, Math.abs(tx[3] || item.height || 10)),
      });
    }

    const splitX = detectTwoColumnSplit(runs, viewport.width);
    if (splitX !== null) {
      doubleColumnPages += 1;

      const spanning = runs.filter((r) => r.x < splitX - 10 && r.x + r.w > splitX + 10);
      const topSpanY = spanning.length > 0 ? Math.min(...spanning.map((r) => r.y)) - 4 : viewport.height + 1;

      const headerRuns = runs.filter((r) => r.y >= topSpanY && r.y > viewport.height * 0.72);
      const bodyRuns = runs.filter((r) => !headerRuns.includes(r));

      const leftRuns = bodyRuns.filter((r) => r.x + r.w * 0.5 < splitX);
      const rightRuns = bodyRuns.filter((r) => r.x + r.w * 0.5 >= splitX);

      const leftAvgWidth = leftRuns.length
        ? Math.max(...leftRuns.map((r) => r.x + r.w)) - Math.min(...leftRuns.map((r) => r.x))
        : 0;
      const rightAvgWidth = rightRuns.length
        ? Math.max(...rightRuns.map((r) => r.x + r.w)) - Math.min(...rightRuns.map((r) => r.x))
        : 0;

      const headerLines = groupRunsIntoLines(headerRuns);
      const leftLines = groupRunsIntoLines(leftRuns);
      const rightLines = groupRunsIntoLines(rightRuns);

      allLines.push(...headerLines);
      if (rightAvgWidth > leftAvgWidth * 1.25) {
        allLines.push(...rightLines, ...leftLines);
      } else {
        allLines.push(...leftLines, ...rightLines);
      }
    } else {
      allLines.push(...groupRunsIntoLines(runs));
    }
  }

  if (file.size > 2 * 1024 * 1024) {
    warnings.push({
      severity: 'warning',
      message: `File size is ${(file.size / (1024 * 1024)).toFixed(1)} MB — many ATS platforms enforce a 2 MB limit.`,
    });
  }

  return {
    lines: allLines,
    rawText: allLines.join('\n'),
    pageCount,
    detectedLayout: doubleColumnPages > 0 ? 'double' : 'single',
    warnings,
  };
}

async function extractDocxLines(file: File): Promise<{
  lines: string[];
  rawText: string;
  pageCount: number;
  detectedLayout: 'single' | 'double';
  warnings: ParseWarning[];
}> {
  // Dynamically import mammoth only when a DOCX is imported
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const rawText = result.value || '';
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const warnings: ParseWarning[] = result.messages
    .filter((m) => m.type === 'warning')
    .slice(0, 3)
    .map((m) => ({ severity: 'info', message: m.message }));

  return {
    lines,
    rawText,
    pageCount: Math.max(1, Math.ceil(lines.length / 45)),
    detectedLayout: 'single',
    warnings,
  };
}

export async function extractAndParseResumeFile(file: File): Promise<CanonicalImportResult> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) {
    const ext = await extractPdfLines(file);
    return parseRawLinesToCanonical({
      fileName: file.name,
      fileType: 'pdf',
      fileSizeBytes: file.size,
      pageCount: ext.pageCount,
      detectedLayout: ext.detectedLayout,
      lines: ext.lines,
      rawText: ext.rawText,
      extractionWarnings: ext.warnings,
    });
  }

  if (lower.endsWith('.docx')) {
    const ext = await extractDocxLines(file);
    return parseRawLinesToCanonical({
      fileName: file.name,
      fileType: 'docx',
      fileSizeBytes: file.size,
      pageCount: ext.pageCount,
      detectedLayout: ext.detectedLayout,
      lines: ext.lines,
      rawText: ext.rawText,
      extractionWarnings: ext.warnings,
    });
  }

  if (lower.endsWith('.txt')) {
    const rawText = await file.text();
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    return parseRawLinesToCanonical({
      fileName: file.name,
      fileType: 'txt',
      fileSizeBytes: file.size,
      pageCount: Math.max(1, Math.ceil(lines.length / 45)),
      detectedLayout: 'single',
      lines,
      rawText,
    });
  }

  throw new Error('Unsupported file type. Please upload a PDF, DOCX, or TXT resume.');
}
