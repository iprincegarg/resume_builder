import { Award, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { CompactSection, LanguagesSection } from '../../../types/resume';
import { useResumeStore } from '../../../store/useResumeStore';
import { InlineText } from '../InlineText';

export function CompactBlock({
  section,
  accentColor,
  showIcons = true,
  twoColumn = false,
}: {
  section: CompactSection;
  accentColor: string;
  showIcons?: boolean;
  twoColumn?: boolean;
}) {
  const addCompactItem = useResumeStore((s) => s.addCompactItem);
  const updateCompactItem = useResumeStore((s) => s.updateCompactItem);
  const removeCompactItem = useResumeStore((s) => s.removeCompactItem);
  const Icon = section.type === 'achievements' ? Award : Sparkles;

  return (
    <div
      className={`relative ${
        twoColumn ? 'grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2' : 'space-y-1.5'
      }`}
    >
      {section.items.map((item) => (
        <div
          key={item.id}
          className={`resume-atomic-item group/cmp relative flex items-start gap-2 pr-0.5 ${
            twoColumn ? 'border-b border-slate-200 pb-1.5' : ''
          }`}
        >
          {showIcons && (
            <Icon
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: accentColor }}
            />
          )}
          <div className="min-w-0 flex-1">
            <InlineText
              value={item.title}
              onChange={(title) => updateCompactItem(section.id, item.id, { title })}
              placeholder="Title"
              multiline
              blurOnEnter
              className="text-[0.83em] font-bold leading-snug text-slate-900"
            />
            <InlineText
              value={item.description}
              onChange={(description) =>
                updateCompactItem(section.id, item.id, { description })
              }
              placeholder="Short description..."
              multiline
              className="mt-0.5 text-[0.76em] leading-snug text-slate-600"
            />
          </div>
          <button
            onClick={() => removeCompactItem(section.id, item.id)}
            className="no-print absolute -right-1 -top-1 rounded border border-slate-200 bg-white p-0.5 text-slate-400 opacity-0 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 group-hover/cmp:opacity-100"
            title="Delete item"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ))}

      <button
        onClick={() => addCompactItem(section.id)}
        className="no-print absolute -bottom-4 left-0 z-20 hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 group-hover/section:inline-flex"
      >
        <Plus className="h-3 w-3" />
        Add item
      </button>
    </div>
  );
}

export function LanguagesBlock({
  section,
  accentColor,
  horizontal = false,
}: {
  section: LanguagesSection;
  accentColor: string;
  horizontal?: boolean;
}) {
  const addLanguage = useResumeStore((s) => s.addLanguage);
  const updateLanguage = useResumeStore((s) => s.updateLanguage);
  const removeLanguage = useResumeStore((s) => s.removeLanguage);

  return (
    <div
      className={`relative ${
        horizontal ? 'grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3' : 'space-y-1.5'
      }`}
    >
      {section.items.map((lang) => (
        <div
          key={lang.id}
          className="resume-atomic-item group/lang flex items-center justify-between gap-2"
        >
          <div className="min-w-0 flex-1">
            <InlineText
              value={lang.name}
              onChange={(name) => updateLanguage(section.id, lang.id, { name })}
              placeholder="Language"
              className="text-[0.83em] font-semibold text-slate-900"
            />
            <InlineText
              value={lang.level}
              onChange={(level) => updateLanguage(section.id, lang.id, { level })}
              placeholder="Proficiency"
              className="text-[0.72em] text-slate-500"
            />
          </div>

          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1" title="Click dot to set proficiency">
              {[1, 2, 3, 4, 5].map((dot) => (
                <button
                  key={dot}
                  type="button"
                  onClick={() => updateLanguage(section.id, lang.id, { rating: dot })}
                  className="h-2.5 w-2.5 rounded-full transition"
                  style={{
                    backgroundColor: dot <= lang.rating ? accentColor : '#e2e8f0',
                  }}
                />
              ))}
            </div>
            <button
              onClick={() => removeLanguage(section.id, lang.id)}
              className="no-print ml-1 rounded p-0.5 text-slate-300 opacity-0 transition hover:text-rose-500 group-hover/lang:opacity-100"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      ))}

      <button
        onClick={() => addLanguage(section.id)}
        className="no-print absolute -bottom-4 left-0 z-20 hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 group-hover/section:inline-flex"
      >
        <Plus className="h-3 w-3" />
        Add language
      </button>
    </div>
  );
}
