import { useState, useEffect, useMemo } from 'react';
import {
  Check,
  FileText,
  FileUp,
  FolderOpen,
  Printer,
  Redo2,
  ShieldCheck,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { analyzeResumeAts } from '../../utils/atsChecker';

interface TopBarProps {
  zoom: number;
  onZoomChange: (next: number) => void;
  onOpenResumes: () => void;
  onOpenImport: () => void;
  onOpenAts: () => void;
  onPrint: () => void;
}

export function TopBar({
  zoom,
  onZoomChange,
  onOpenResumes,
  onOpenImport,
  onOpenAts,
  onPrint,
}: TopBarProps) {
  const resume = useActiveResume();
  const atsReport = useMemo(() => analyzeResumeAts(resume), [resume]);
  const renameResume = useResumeStore((s) => s.renameResume);
  const undo = useResumeStore((s) => s.undo);
  const redo = useResumeStore((s) => s.redo);
  const canUndo = useResumeStore((s) => s.historyPast.length > 0);
  const canRedo = useResumeStore((s) => s.historyFuture.length > 0);
  const lastSavedAt = useResumeStore((s) => s.lastSavedAt);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(resume.title);

  useEffect(() => {
    setTitleDraft(resume.title);
  }, [resume.title, resume.id]);

  const savedLabel = (() => {
    try {
      const d = new Date(lastSavedAt);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'just now';
    }
  })();

  const commitTitle = () => {
    setEditingTitle(false);
    const clean = titleDraft.trim() || 'Untitled Resume';
    if (clean !== resume.title) renameResume(resume.id, clean);
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur">
      {/* Left: Brand + Resume Switcher + Editable Title */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white shadow-sm">
            <FileText className="h-4 w-4" />
          </div>
          <span className="hidden text-sm font-bold tracking-tight text-slate-900 sm:inline">
            Resume<span className="text-teal-600">Forge</span>
          </span>
        </div>

        <div className="h-5 w-px bg-slate-200" />

        <button
          onClick={onOpenImport}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100"
          title="Import existing PDF, DOCX, or TXT resume"
        >
          <FileUp className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Import PDF</span>
        </button>

        <button
          onClick={onOpenResumes}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          title="Manage saved resumes"
        >
          <FolderOpen className="h-3.5 w-3.5 text-slate-500" />
          <span className="hidden md:inline">My Resumes</span>
        </button>

        {editingTitle ? (
          <input
            autoFocus
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle();
              if (e.key === 'Escape') {
                setTitleDraft(resume.title);
                setEditingTitle(false);
              }
            }}
            className="w-44 rounded-md border border-teal-500 bg-white px-2 py-1 text-sm font-semibold text-slate-900 focus:outline-none sm:w-60"
          />
        ) : (
          <button
            onClick={() => setEditingTitle(true)}
            className="max-w-[180px] truncate rounded-md px-2 py-1 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 sm:max-w-[260px]"
            title="Click to rename resume"
          >
            {resume.title}
          </button>
        )}

        <span
          className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 lg:inline-flex"
          title="Auto-saved to browser storage"
        >
          <Check className="h-3 w-3" />
          Saved {savedLabel}
        </span>
      </div>

      {/* Center: Undo / Redo + Zoom */}
      <div className="hidden items-center gap-2 md:flex">
        <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            onClick={undo}
            disabled={!canUndo}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 disabled:hover:bg-transparent"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 disabled:hover:bg-transparent"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-0.5">
          <button
            onClick={() => onZoomChange(Math.max(0.55, +(zoom - 0.1).toFixed(2)))}
            className="rounded p-1 text-slate-600 hover:bg-white hover:text-slate-900"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onZoomChange(1)}
            className="min-w-[46px] rounded px-1 py-0.5 text-center text-xs font-medium text-slate-700 hover:bg-white"
            title="Reset zoom to 100%"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            onClick={() => onZoomChange(Math.min(1.3, +(zoom + 0.1).toFixed(2)))}
            className="rounded p-1 text-slate-600 hover:bg-white hover:text-slate-900"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Right: Live ATS Score button + Print PDF */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenAts}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold shadow-xs transition ${
            atsReport.overallScore >= 85
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : atsReport.overallScore >= 70
                ? 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
                : atsReport.overallScore >= 50
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
          }`}
          title="Open live ATS Score checker & suggestions"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>ATS: {atsReport.overallScore}/100</span>
        </button>

        <button
          onClick={onPrint}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
          title="Open clean print preview / Save as selectable-text PDF"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print / PDF</span>
        </button>
      </div>
    </header>
  );
}
