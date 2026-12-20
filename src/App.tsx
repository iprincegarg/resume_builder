import { lazy, Suspense, useEffect, useState } from 'react';
import { TopBar } from './components/layout/TopBar';
import { Sidebar, type SidebarTab } from './components/layout/Sidebar';
import { CanvasViewport } from './components/editor/CanvasViewport';
import { AddSectionModal } from './components/modals/AddSectionModal';
import { ResumesModal } from './components/modals/ResumesModal';
import { useActiveResume, useResumeStore } from './store/useResumeStore';

const ImportResumeModal = lazy(() =>
  import('./components/modals/ImportResumeModal').then((m) => ({
    default: m.ImportResumeModal,
  })),
);

export default function App() {
  const resume = useActiveResume();
  const undo = useResumeStore((s) => s.undo);
  const redo = useResumeStore((s) => s.redo);

  const [activeTab, setActiveTab] = useState<SidebarTab>('sections');
  const [zoom, setZoom] = useState(0.92);
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [resumesOpen, setResumesOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // Sync document.title with the active resume name so Print / Save as PDF uses the
  // user's resume title as both the PDF metadata title and suggested filename (even on Ctrl+P)
  useEffect(() => {
    const cleanTitle =
      resume.title.trim() ||
      (resume.header.fullName.trim() ? `${resume.header.fullName.trim()} - Resume` : 'Resume');
    document.title = cleanTitle;
  }, [resume.title, resume.header.fullName]);

  // Sync dynamic @page size & clean minimum all-sides print margins (guaranteed >= 10mm on EVERY page)
  useEffect(() => {
    const id = 'dynamic-page-size-style';
    let styleEl = document.getElementById(id) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = id;
      document.head.appendChild(styleEl);
    }
    const size = resume.settings.pageSize === 'A4' ? 'A4' : 'letter';
    const vMargin = Math.max(11, Math.min(22, resume.settings.marginMm));
    const hMargin = Math.max(10, Math.min(22, resume.settings.marginMm));
    styleEl.textContent = `@media print { @page { size: ${size}; margin: ${vMargin}mm ${hMargin}mm; } }`;
  }, [resume.settings.pageSize, resume.settings.marginMm]);

  // Global keyboard shortcuts for Undo / Redo (when not typing inside inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isEditing) return;

      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (
        (isMod && e.key.toLowerCase() === 'y') ||
        (isMod && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  // Auto-fit slightly on narrow laptop screens
  useEffect(() => {
    const computeInitialZoom = () => {
      if (window.innerWidth < 1024) setZoom(0.75);
      else if (window.innerWidth < 1280) setZoom(0.8);
      else setZoom(0.92);
    };
    computeInitialZoom();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <TopBar
        zoom={zoom}
        onZoomChange={setZoom}
        onOpenResumes={() => setResumesOpen(true)}
        onOpenImport={() => setImportOpen(true)}
        onOpenAts={() => setActiveTab('ats')}
        onPrint={() => window.print()}
      />

      <div className="print-layout-row flex flex-col lg:flex-row">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenAddSection={() => setAddSectionOpen(true)}
        />
        <CanvasViewport zoom={zoom} />
      </div>

      <AddSectionModal
        open={addSectionOpen}
        onClose={() => setAddSectionOpen(false)}
      />
      <ResumesModal
        open={resumesOpen}
        onClose={() => setResumesOpen(false)}
        onOpenImport={() => setImportOpen(true)}
      />
      {importOpen && (
        <Suspense fallback={null}>
          <ImportResumeModal
            open={importOpen}
            onClose={() => setImportOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
