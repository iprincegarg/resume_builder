import { useEffect, useState } from 'react';
import { Plus, Sparkles, X } from 'lucide-react';
import { SECTION_CATALOG } from '../../data/designOptions';
import { TEMPLATES } from '../../data/templates';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionColumn } from '../../types/resume';

interface AddSectionModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddSectionModal({ open, onClose }: AddSectionModalProps) {
  const resume = useActiveResume();
  const addSection = useResumeStore((s) => s.addSection);
  const [customTitle, setCustomTitle] = useState('');
  const [targetColumn, setTargetColumn] = useState<SectionColumn>('main');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const template = TEMPLATES.find((t) => t.id === resume.templateId);
  const isTwoColumn = template?.layout !== 'single';
  const existingTypes = new Set(resume.sections.map((s) => s.type));

  const handleAdd = (type: typeof SECTION_CATALOG[number]['type'], defaultCol: SectionColumn, title?: string) => {
    const col = isTwoColumn ? targetColumn || defaultCol : 'main';
    addSection(type, col, title);
    onClose();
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
        aria-label="Add a Section"
        className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Add a Section</h2>
            <p className="text-xs text-slate-500">
              Choose a standard ATS block, Enhancv signature section, or custom section.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Add Section modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isTwoColumn && (
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-2.5">
            <span className="text-xs font-medium text-slate-600">
              Insert new section into:
            </span>
            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
              <button
                onClick={() => setTargetColumn('main')}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  targetColumn === 'main'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Main Column
              </button>
              <button
                onClick={() => setTargetColumn('sidebar')}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  targetColumn === 'sidebar'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sidebar Column
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Quick Custom Section Creator */}
          <div className="flex flex-col gap-2 rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <div className="text-xs font-bold text-teal-900">
                Create Custom Section
              </div>
              <input
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., Patents, Conferences, Open Source, Teaching..."
                className="mt-1.5 w-full rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
              />
            </div>
            <button
              onClick={() => {
                handleAdd('custom', 'main', customTitle.trim() || 'Custom Section');
                setCustomTitle('');
              }}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 sm:mt-5"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Custom
            </button>
          </div>

          {(['Standard', 'Signature'] as const).map((category) => (
            <div key={category} className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {category === 'Signature' && (
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                )}
                {category} Sections
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {SECTION_CATALOG.filter(
                  (c) => c.category === category && c.type !== 'custom',
                ).map((item) => {
                  const alreadyAdded = existingTypes.has(item.type) && !item.allowMultiple;
                  return (
                    <button
                      key={item.type}
                      onClick={() => handleAdd(item.type, item.defaultColumn, item.defaultTitle)}
                      className="flex flex-col items-start rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-teal-400 hover:bg-teal-50/30 hover:shadow-sm"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {item.label}
                        </span>
                        {alreadyAdded ? (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                            Add another
                          </span>
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-teal-600" />
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-500">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
