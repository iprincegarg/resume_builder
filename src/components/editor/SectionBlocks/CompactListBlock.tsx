import { useState } from 'react';
import { Award, Plus, Sparkles, Trash2, Type, X } from 'lucide-react';
import type { CompactItem, CompactSection, LanguagesSection } from '../../../types/resume';
import { useResumeStore } from '../../../store/useResumeStore';
import { InlineText } from '../InlineText';

function CompactItemCard({
  sectionId,
  item,
  accentColor,
  showIcons,
  twoColumn,
  Icon,
}: {
  sectionId: string;
  item: CompactItem;
  accentColor: string;
  showIcons: boolean;
  twoColumn: boolean;
  Icon: typeof Award;
}) {
  const updateCompactItem = useResumeStore((s) => s.updateCompactItem);
  const removeCompactItem = useResumeStore((s) => s.removeCompactItem);
  const [forceDesc, setForceDesc] = useState(false);

  const showDesc = Boolean(item.description.trim()) || forceDesc;

  return (
    <div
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
          onChange={(title) => updateCompactItem(sectionId, item.id, { title })}
          placeholder="Title"
          multiline
          blurOnEnter
          className="text-[0.83em] font-bold leading-snug text-slate-900"
        />

        {showDesc && (
          <div className="group/desc relative mt-0.5">
            <InlineText
              value={item.description}
              onChange={(description) => {
                updateCompactItem(sectionId, item.id, { description });
                if (!description.trim()) setForceDesc(false);
              }}
              placeholder="Short description..."
              multiline
              autoFocus={forceDesc && !item.description}
              className="text-[0.76em] leading-snug text-slate-600"
            />
            <button
              type="button"
              onClick={() => {
                updateCompactItem(sectionId, item.id, { description: '' });
                setForceDesc(false);
              }}
              aria-label="Remove description"
              title="Remove description"
              className="no-print absolute -right-1 -top-1 hidden h-3.5 w-3.5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-xs hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 group-hover/desc:flex"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </div>
        )}
      </div>

      {/* Hover toolbar: add description if hidden, or delete item */}
      <div className="no-print absolute -top-5 right-0 z-20 flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1 py-0.5 shadow-xs opacity-0 transition group-hover/cmp:opacity-100">
        {!showDesc && (
          <button
            type="button"
            onClick={() => setForceDesc(true)}
            className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-medium text-slate-500 hover:bg-slate-100 hover:text-teal-700"
            title="Add short description"
          >
            <Type className="h-2.5 w-2.5" />
            Desc
          </button>
        )}
        <button
          type="button"
          onClick={() => removeCompactItem(sectionId, item.id)}
          aria-label="Delete item"
          title="Delete item"
          className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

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
  const Icon = section.type === 'achievements' ? Award : Sparkles;

  return (
    <div
      className={`relative ${
        twoColumn ? 'grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2' : 'space-y-1.5'
      }`}
    >
      {section.items.map((item) => (
        <CompactItemCard
          key={item.id}
          sectionId={section.id}
          item={item}
          accentColor={accentColor}
          showIcons={showIcons}
          twoColumn={twoColumn}
          Icon={Icon}
        />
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
        horizontal ? 'flex flex-wrap items-center gap-x-8 gap-y-2' : 'space-y-1.5'
      }`}
    >
      {section.items.map((lang) => (
        <div
          key={lang.id}
          className={`resume-atomic-item group/lang relative flex items-center ${
            horizontal ? 'justify-start gap-3 pr-4' : 'justify-between gap-2'
          }`}
        >
          <div className={horizontal ? 'flex flex-col leading-tight' : 'min-w-0 flex-1 leading-tight'}>
            <InlineText
              value={lang.name}
              onChange={(name) => updateLanguage(section.id, lang.id, { name })}
              placeholder="Language"
              autoSize={horizontal}
              className="text-[0.83em] font-semibold text-slate-900"
            />
            <InlineText
              value={lang.level}
              onChange={(level) => updateLanguage(section.id, lang.id, { level })}
              placeholder="Proficiency"
              autoSize={horizontal}
              className="text-[0.72em] text-slate-500"
            />
          </div>

          <div className="flex shrink-0 items-center gap-1" title="Click dot to set proficiency">
            {[1, 2, 3, 4, 5].map((dot) => (
              <button
                key={dot}
                type="button"
                aria-label={`Set ${lang.name || 'language'} proficiency to ${dot} out of 5`}
                onClick={() => updateLanguage(section.id, lang.id, { rating: dot })}
                className="h-2.5 w-2.5 rounded-full transition"
                style={{
                  backgroundColor: dot <= lang.rating ? accentColor : '#e2e8f0',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => removeLanguage(section.id, lang.id)}
            aria-label={`Remove ${lang.name || 'language'}`}
            className="no-print absolute -right-1 top-1/2 hidden -translate-y-1/2 rounded p-0.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 group-hover/lang:inline-flex"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ))}

      <button
        onClick={() => addLanguage(section.id)}
        className="no-print absolute -bottom-3 right-0 z-20 hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 group-hover/section:inline-flex"
      >
        <Plus className="h-3 w-3" />
        Add language
      </button>
    </div>
  );
}
