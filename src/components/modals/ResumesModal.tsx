import { useEffect, useRef } from 'react';
import {
  Copy,
  Download,
  FilePlus2,
  FileText,
  FileUp,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { exportResumeAsJson } from '../../utils/exportResume';
import { toast } from '../common/ToastHost';
import type { ResumeDocument } from '../../types/resume';

interface ResumesModalProps {
  open: boolean;
  onClose: () => void;
  onOpenImport: () => void;
}

export function ResumesModal({ open, onClose, onOpenImport }: ResumesModalProps) {
  const resumes = useResumeStore((s) => s.resumes);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const switchResume = useResumeStore((s) => s.switchResume);
  const createResume = useResumeStore((s) => s.createResume);
  const duplicateResume = useResumeStore((s) => s.duplicateResume);
  const deleteResume = useResumeStore((s) => s.deleteResume);
  const importResumeJson = useResumeStore((s) => s.importResumeJson);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleExportJson = (doc: ResumeDocument) => {
    exportResumeAsJson(doc);
    toast.success('JSON backup downloaded.');
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ResumeDocument;
        const result = importResumeJson(parsed);
        if (!result.ok) {
          toast.error(result.error || 'Could not import JSON.');
        } else {
          toast.success('Resume imported from JSON.');
          onClose();
        }
      } catch {
        toast.error('Invalid JSON file. Please select a ResumeForge JSON backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="My Resumes"
        className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">My Resumes</h2>
            <p className="text-xs text-slate-500">
              Manage multiple tailored versions (stored locally in your browser).
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close My Resumes modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
          <button
            onClick={() => {
              createResume('sample');
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            New from Sample
          </button>
          <button
            onClick={() => {
              createResume('blank');
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            New Blank
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenImport();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100"
          >
            <FileUp className="h-3.5 w-3.5" />
            Import PDF / DOCX
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => handleImportJson(e.target.files?.[0])}
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {resumes.map((doc) => {
            const isActive = doc.id === activeResumeId;
            return (
              <div
                key={doc.id}
                className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                  isActive
                    ? 'border-teal-500 bg-teal-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    isActive ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <FileText className="h-5 w-5" />
                </div>

                <button
                  onClick={() => {
                    switchResume(doc.id);
                    onClose();
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {doc.title}
                    </span>
                    {isActive && (
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Template: <span className="capitalize">{doc.templateId.replace('-', ' ')}</span> ·{' '}
                    {doc.settings.pageSize} · Updated{' '}
                    {new Date(doc.updatedAt).toLocaleDateString()}
                  </div>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleExportJson(doc)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    title="Export JSON backup"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => duplicateResume(doc.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    title="Duplicate resume"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteResume(doc.id)}
                    disabled={resumes.length <= 1}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                    title="Delete resume"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
