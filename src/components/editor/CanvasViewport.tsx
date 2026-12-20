import { useEffect, useRef, useState } from 'react';
import { Minimize2 } from 'lucide-react';
import { PAGE_DIMENSIONS } from '../../data/designOptions';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { ResumeSheet } from '../templates/ResumeSheet';

const MM_TO_PX = 96 / 25.4;

export function CanvasViewport({ zoom }: { zoom: number }) {
  const resume = useActiveResume();
  const selectedSectionId = useResumeStore((s) => s.selectedSectionId);
  const setSelectedSection = useResumeStore((s) => s.setSelectedSection);
  const updateSettings = useResumeStore((s) => s.updateSettings);
  const measureRef = useRef<HTMLDivElement>(null);
  const [contentHeightPx, setContentHeightPx] = useState(0);

  // Deselect active cyan section highlight when clicking outside any section (page margins,
  // header, gray workspace backdrop, page gaps, or outside the sheet).
  useEffect(() => {
    if (!selectedSectionId) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-section-id]') || target.closest('aside')) {
        return;
      }
      setSelectedSection(null);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [selectedSectionId, setSelectedSection]);

  const page = PAGE_DIMENSIONS[resume.settings.pageSize];
  const pageHeightPx = page.heightMm * MM_TO_PX;
  const pageWidthPx = page.widthMm * MM_TO_PX;

  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContentHeightPx(entry.contentRect.height);
      }
    });
    ro.observe(el);
    setContentHeightPx(el.scrollHeight);
    return () => ro.disconnect();
  }, [resume]);

  const pageCount = Math.max(1, Math.ceil((contentHeightPx - 8) / pageHeightPx));

  const pageBreaks = [];
  for (let i = 1; i < pageCount; i += 1) {
    pageBreaks.push(i);
  }

  const handleAutoFit = () => {
    const s = resume.settings;
    // Progressively tighten spacing, line-height, margins, and font scale safely (undoable with Ctrl+Z)
    const nextGap = Math.max(10, s.sectionGapPx - 4);
    const nextLine = Math.max(1.22, +(s.lineHeight - 0.08).toFixed(2));
    const nextMargin = Math.max(10, s.marginMm - 2);
    const nextFont = Math.max(0.85, +(s.fontSizeScale - 0.05).toFixed(2));
    updateSettings({
      sectionGapPx: nextGap,
      lineHeight: nextLine,
      marginMm: nextMargin,
      fontSizeScale: nextFont,
      smartPageBreak: true,
    });
  };

  return (
    <main className="print-root relative flex-1 overflow-auto bg-slate-200/75 p-4 sm:p-8 lg:h-[calc(100vh-3.5rem)]">
      {/* Subtle canvas info bar */}
      <div className="no-print mx-auto mb-3 flex max-w-[900px] flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-white/90 px-2 py-0.5 font-medium shadow-xs">
            {page.label} ({page.sub})
          </span>
          <span
            className={`rounded-md px-2 py-0.5 font-semibold shadow-xs ${pageCount > 2
                ? 'bg-amber-100 text-amber-800'
                : 'bg-white/90 text-slate-700'
              }`}
          >
            {pageCount} {pageCount === 1 ? 'page' : 'pages'}
          </span>
          {pageCount > 1 && (
            <button
              onClick={handleAutoFit}
              className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 shadow-xs transition hover:bg-teal-100"
              title="Tighten spacing, margins, line-height & font size slightly to fit fewer pages (Ctrl+Z to undo)"
            >
              <Minimize2 className="h-3 w-3" />
              Tighten & Fit
            </button>
          )}
        </div>
      </div>

      {/* Scaled Preview Wrapper */}
      <div className="print-canvas-center mx-auto flex justify-center pb-16">
        <div
          className="print-zoom-wrapper relative"
          style={{
            width: `${pageWidthPx * zoom}px`,
            minHeight: `${Math.max(pageHeightPx, contentHeightPx) * zoom}px`,
          }}
        >
          <div
            ref={measureRef}
            className="print-scale-inner"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              width: `${pageWidthPx}px`,
            }}
          >
            <ResumeSheet doc={resume} />

            {/* Clean physical workspace gaps between pages (like Google Docs / Enhancv) */}
            {resume.settings.showPageBreaks &&
              pageBreaks.map((idx) => {
                const gapPx = 22;
                return (
                  <div
                    key={idx}
                    className="no-print pointer-events-none absolute -left-[2px] -right-[2px] z-30 flex items-center justify-end"
                    style={{
                      top: `${idx * pageHeightPx - gapPx / 2}px`,
                      height: `${gapPx}px`,
                      backgroundColor: 'rgb(226 232 240 / 0.92)', // matches canvas slate-200 backdrop
                      boxShadow:
                        'inset 0 6px 8px -6px rgba(15, 23, 42, 0.22), inset 0 -6px 8px -6px rgba(15, 23, 42, 0.16)',
                    }}
                  >
                    <span className="mr-3 rounded-full bg-white/85 px-2 py-0.5 text-[9.5px] font-semibold tracking-wide text-slate-500 shadow-xs ring-1 ring-slate-300/70">
                      Page {idx} / {idx + 1}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </main>
  );
}
