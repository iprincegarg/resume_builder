import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlignLeft, ExternalLink, GripVertical, Link2, Pencil, Plus, Trash2, Type, X } from 'lucide-react';
import type { DateFormat, ListEntryItem, ListEntrySection } from '../../../types/resume';
import { formatDateRange, formatResumeDate } from '../../../utils/formatDate';
import { normalizeWebUrl } from '../../../utils/contactFields';
import { validateDateRange } from '../../../utils/validateDateRange';
import { useResumeStore } from '../../../store/useResumeStore';
import { InlineText } from '../InlineText';
import { SortableBullets } from '../SortableBullets';

function SortableListEntryCard({
  sectionId,
  item,
  accentColor,
  dateFormat,
}: {
  sectionId: string;
  item: ListEntryItem;
  accentColor: string;
  dateFormat: DateFormat;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const updateListEntry = useResumeStore((s) => s.updateListEntry);
  const removeListEntry = useResumeStore((s) => s.removeListEntry);
  const [editingDate, setEditingDate] = useState(false);
  const [draftStart, setDraftStart] = useState(item.date);
  const [draftEnd, setDraftEnd] = useState(item.endDate || '');
  const [draftCurrent, setDraftCurrent] = useState(Boolean(item.current));
  const [forceSubtitle, setForceSubtitle] = useState(false);
  const [forceLink, setForceLink] = useState(false);
  const [editingLink, setEditingLink] = useState(false);
  const [forceDesc, setForceDesc] = useState(false);

  const openDatePicker = () => {
    setDraftStart(/^\d{4}-\d{2}$/.test(item.date) ? item.date : '');
    setDraftEnd(/^\d{4}-\d{2}$/.test(item.endDate || '') ? item.endDate || '' : '');
    setDraftCurrent(Boolean(item.current));
    setEditingDate(true);
  };

  const dateValidation = validateDateRange(draftStart, draftEnd, draftCurrent);

  const commitDates = () => {
    if (!dateValidation.valid) return;
    updateListEntry(sectionId, item.id, {
      date: draftStart,
      endDate: draftCurrent ? '' : draftEnd,
      current: draftCurrent,
    });
    setEditingDate(false);
    window.dispatchEvent(new Event('resumeforge:repaginate'));
  };

  const formattedDateLabel =
    item.date && (item.endDate || item.current)
      ? formatDateRange(item.date, item.endDate || '', Boolean(item.current), dateFormat)
      : item.date
        ? formatResumeDate(item.date, dateFormat)
        : '';

  const showSubtitleRow = Boolean(item.subtitle.trim()) || forceSubtitle;
  const showLinkRow = Boolean((item.link || '').trim()) || forceLink;
  const showDescRow = Boolean(item.description.trim()) || forceDesc;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`resume-entry-card group/entry relative rounded-md ${
        isDragging ? 'z-30 bg-white shadow-lg ring-1 ring-teal-400 p-2 -mx-2' : ''
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="no-print absolute -left-5 top-0.5 cursor-grab touch-none text-slate-300 opacity-0 transition hover:text-slate-700 group-hover/entry:opacity-100 active:cursor-grabbing"
        title="Drag entry"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      {/* Entry hover action bar positioned cleanly above card so it NEVER covers the date */}
      <div className="no-print absolute -top-7 right-0 z-20 flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1 py-0.5 shadow-sm opacity-0 transition group-hover/entry:opacity-100">
        {!showSubtitleRow && (
          <button
            type="button"
            onClick={() => setForceSubtitle(true)}
            className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-medium text-slate-500 hover:bg-slate-100 hover:text-teal-700"
            title="Add subtitle / tech stack"
          >
            <Type className="h-2.5 w-2.5" />
            Subtitle
          </button>
        )}
        {!showLinkRow && (
          <button
            type="button"
            onClick={() => setForceLink(true)}
            className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-medium text-slate-500 hover:bg-slate-100 hover:text-teal-700"
            title="Add website / project link"
          >
            <Link2 className="h-2.5 w-2.5" />
            Link
          </button>
        )}
        {!showDescRow && (
          <button
            type="button"
            onClick={() => setForceDesc(true)}
            className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-medium text-slate-500 hover:bg-slate-100 hover:text-teal-700"
            title="Add description"
          >
            <AlignLeft className="h-2.5 w-2.5" />
            Desc
          </button>
        )}
        <button
          type="button"
          onClick={() => removeListEntry(sectionId, item.id)}
          className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          title="Delete entry"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* Title & Date Row */}
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0 flex-1">
          <InlineText
            value={item.title}
            onChange={(title) => updateListEntry(sectionId, item.id, { title })}
            placeholder="Entry Title"
            multiline
            blurOnEnter
            className="text-[0.88em] font-bold leading-snug text-slate-900"
          />
        </div>
        <div className="relative shrink-0 text-right">
          {editingDate ? (
            <div className="no-print absolute right-0 top-full z-40 mt-1 rounded-md border border-teal-300 bg-white px-2 py-1.5 text-[10px] shadow-lg">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <input
                  type="month"
                  value={draftStart}
                  max={!draftCurrent && draftEnd ? draftEnd : undefined}
                  onChange={(e) => setDraftStart(e.target.value)}
                  className={`rounded border px-1 py-0.5 ${
                    !dateValidation.valid ? 'border-rose-400' : 'border-slate-200'
                  }`}
                  title="Start date"
                />
                <span>-</span>
                {!draftCurrent && (
                  <input
                    type="month"
                    value={draftEnd}
                    min={draftStart || undefined}
                    onChange={(e) => setDraftEnd(e.target.value)}
                    placeholder="End (optional)"
                    className={`rounded border px-1 py-0.5 ${
                      !dateValidation.valid ? 'border-rose-400' : 'border-slate-200'
                    }`}
                    title="End date (optional — leave blank for single date)"
                  />
                )}
                <label className="ml-1 flex items-center gap-0.5 text-slate-600">
                  <input
                    type="checkbox"
                    checked={draftCurrent}
                    onChange={(e) => setDraftCurrent(e.target.checked)}
                  />
                  Now
                </label>
                {(draftStart || draftEnd || draftCurrent) && (
                  <button
                    type="button"
                    onClick={() => {
                      updateListEntry(sectionId, item.id, {
                        date: '',
                        endDate: '',
                        current: false,
                      });
                      setEditingDate(false);
                      window.dispatchEvent(new Event('resumeforge:repaginate'));
                    }}
                    className="rounded px-1 py-0.5 text-rose-600 hover:bg-rose-50"
                    title="Clear date"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={commitDates}
                  disabled={!dateValidation.valid}
                  className="rounded bg-teal-600 px-1.5 py-0.5 font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => setEditingDate(false)}
                  className="rounded px-1 py-0.5 text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
              {!dateValidation.valid && (
                <div className="mt-1 whitespace-normal text-left text-[10px] font-medium text-rose-600">
                  {dateValidation.error}
                </div>
              )}
              <div className="mt-0.5 text-left text-[9px] text-slate-400">
                End date is optional (leave blank for single date).
              </div>
            </div>
          ) : formattedDateLabel ? (
            <button
              onClick={openDatePicker}
              className="inline-edit-field px-1 text-[0.74em] text-slate-500"
              title="Click to edit start/end date or clear"
            >
              {formattedDateLabel}
            </button>
          ) : (
            <button
              onClick={openDatePicker}
              className="no-print inline-edit-field px-1 text-[0.72em] text-slate-400 opacity-0 transition hover:text-teal-600 group-hover/entry:opacity-100"
              title="Add start date & optional end date"
            >
              + Date
            </button>
          )}
        </div>
      </div>

      {/* Optional Subtitle & Link Row (hidden completely when empty so zero blank height!) */}
      {(showSubtitleRow || showLinkRow) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.76em]">
          {showSubtitleRow && (
            <div className="group/sub relative inline-flex min-w-[120px] flex-1 items-center gap-1">
              <div className="min-w-0 flex-1">
                <InlineText
                  value={item.subtitle}
                  onChange={(subtitle) => {
                    updateListEntry(sectionId, item.id, { subtitle });
                    if (!subtitle.trim()) setForceSubtitle(false);
                  }}
                  placeholder="Subtitle / Tech Stack"
                  autoFocus={forceSubtitle && !item.subtitle}
                  style={{ color: accentColor }}
                  className="font-semibold"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  updateListEntry(sectionId, item.id, { subtitle: '' });
                  setForceSubtitle(false);
                }}
                className="no-print hidden rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 group-hover/sub:inline-flex"
                title="Remove subtitle"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {showLinkRow && (
            <div className="group/lnk relative inline-flex max-w-full items-center gap-1 text-slate-500">
              <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
              {editingLink || !(item.link || '').trim() ? (
                <InlineText
                  value={item.link || ''}
                  onChange={(link) => {
                    updateListEntry(sectionId, item.id, { link: link.trim() });
                    setEditingLink(false);
                    if (!link.trim()) setForceLink(false);
                  }}
                  placeholder="https://example.com"
                  autoFocus={editingLink || (forceLink && !item.link)}
                  autoSize
                  className="text-[0.95em] text-slate-500"
                />
              ) : (
                <a
                  href={normalizeWebUrl(item.link || '')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onDoubleClick={(e) => {
                    e.preventDefault();
                    setEditingLink(true);
                  }}
                  className="text-[0.95em] text-slate-500 underline-offset-2 hover:text-teal-700 hover:underline"
                  title="Click to open link · Double-click or use edit icon to change"
                >
                  {item.link}
                </a>
              )}
              {!editingLink && (item.link || '').trim() && (
                <button
                  type="button"
                  onClick={() => setEditingLink(true)}
                  aria-label="Edit link"
                  title="Edit link"
                  className="no-print hidden rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700 group-hover/lnk:inline-flex"
                >
                  <Pencil className="h-2.5 w-2.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  updateListEntry(sectionId, item.id, { link: '' });
                  setEditingLink(false);
                  setForceLink(false);
                }}
                aria-label="Remove link"
                title="Remove link"
                className="no-print hidden rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 group-hover/lnk:inline-flex"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Optional Description (removable & collapses to 0px when empty) */}
      {showDescRow && (
        <div className="group/desc relative mt-0.5">
          <InlineText
            value={item.description}
            onChange={(description) => {
              updateListEntry(sectionId, item.id, { description });
              if (!description.trim()) setForceDesc(false);
            }}
            placeholder="Concise description..."
            multiline
            autoFocus={forceDesc && !item.description}
            className="text-[0.8em] leading-snug text-slate-600"
          />
          <button
            type="button"
            onClick={() => {
              updateListEntry(sectionId, item.id, { description: '' });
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

      <SortableBullets
        sectionId={sectionId}
        itemId={item.id}
        bullets={item.bullets}
        accentColor={accentColor}
      />
    </div>
  );
}

export function ListEntryBlock({
  section,
  accentColor,
  dateFormat,
  twoColumn = false,
}: {
  section: ListEntrySection;
  accentColor: string;
  dateFormat: DateFormat;
  twoColumn?: boolean;
}) {
  const addListEntry = useResumeStore((s) => s.addListEntry);
  const reorderListEntries = useResumeStore((s) => s.reorderListEntries);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    reorderListEntries(section.id, String(active.id), String(over.id));
  };

  return (
    <div className="relative space-y-2">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={section.items.map((i) => i.id)}
          strategy={twoColumn ? rectSortingStrategy : verticalListSortingStrategy}
        >
          <div
            className={
              twoColumn
                ? 'grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2'
                : 'space-y-2'
            }
          >
            {section.items.map((item) => (
              <SortableListEntryCard
                key={item.id}
                sectionId={section.id}
                item={item}
                accentColor={accentColor}
                dateFormat={dateFormat}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <button
        onClick={() => addListEntry(section.id)}
        className="no-print absolute -bottom-4 left-0 z-20 hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 group-hover/section:inline-flex"
      >
        <Plus className="h-3 w-3" />
        Add entry
      </button>
    </div>
  );
}
