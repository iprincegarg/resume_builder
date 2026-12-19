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
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Copy, GripVertical, Plus, Trash2 } from 'lucide-react';
import type { DateFormat, ExperienceItem, ExperienceSection } from '../../../types/resume';
import { formatDateRange } from '../../../utils/formatDate';
import { validateDateRange } from '../../../utils/validateDateRange';
import { useResumeStore } from '../../../store/useResumeStore';
import { InlineText } from '../InlineText';
import { SortableBullets } from '../SortableBullets';
import { useState } from 'react';

interface SortableExperienceCardProps {
  sectionId: string;
  item: ExperienceItem;
  accentColor: string;
  dateFormat: DateFormat;
}

function SortableExperienceCard({
  sectionId,
  item,
  accentColor,
  dateFormat,
}: SortableExperienceCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const updateExperienceItem = useResumeStore((s) => s.updateExperienceItem);
  const removeExperienceItem = useResumeStore((s) => s.removeExperienceItem);
  const duplicateExperienceItem = useResumeStore((s) => s.duplicateExperienceItem);
  const [editingDates, setEditingDates] = useState(false);
  const [draftStart, setDraftStart] = useState(item.startDate);
  const [draftEnd, setDraftEnd] = useState(item.endDate);
  const [draftCurrent, setDraftCurrent] = useState(item.current);

  const openDatePicker = () => {
    setDraftStart(/^\d{4}-\d{2}$/.test(item.startDate) ? item.startDate : '');
    setDraftEnd(/^\d{4}-\d{2}$/.test(item.endDate) ? item.endDate : '');
    setDraftCurrent(item.current);
    setEditingDates(true);
  };

  const dateValidation = validateDateRange(draftStart, draftEnd, draftCurrent);

  const commitDates = () => {
    if (!dateValidation.valid) return;
    updateExperienceItem(sectionId, item.id, {
      startDate: draftStart,
      endDate: draftCurrent ? '' : draftEnd,
      current: draftCurrent,
    });
    setEditingDates(false);
    window.dispatchEvent(new Event('resumeforge:repaginate'));
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`resume-entry-card group/entry relative rounded-md transition ${
        isDragging ? 'z-30 bg-white shadow-lg ring-1 ring-teal-400 p-2 -mx-2' : ''
      }`}
    >
      {/* Entry Drag & Action Controls */}
      <div className="no-print absolute -left-5 top-0.5 flex flex-col gap-0.5 opacity-0 transition group-hover/entry:opacity-100">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none rounded p-0.5 text-slate-300 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing"
          title="Drag role"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="no-print absolute -top-6 right-0 z-20 flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1 py-0.5 shadow-sm opacity-0 transition group-hover/entry:opacity-100">
        <button
          onClick={() => duplicateExperienceItem(sectionId, item.id)}
          className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          title="Duplicate role"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          onClick={() => removeExperienceItem(sectionId, item.id)}
          className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          title="Delete role"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* Role Header Row */}
      <div className="resume-entry-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <div className="min-w-[160px] flex-1">
          <InlineText
            value={item.role}
            onChange={(role) => updateExperienceItem(sectionId, item.id, { role })}
            placeholder="Role Title"
            multiline
            blurOnEnter
            className="text-[0.92em] font-bold leading-snug text-slate-900"
          />
        </div>
        <div className="relative shrink-0">
          {editingDates ? (
            <div className="no-print absolute right-0 -top-1 z-40 rounded-md border border-teal-300 bg-white px-2 py-1.5 text-[10px] shadow-lg">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <input
                  type="month"
                  value={draftStart}
                  max={!draftCurrent && draftEnd ? draftEnd : undefined}
                  onChange={(e) => setDraftStart(e.target.value)}
                  className={`rounded border px-1 py-0.5 ${
                    !dateValidation.valid ? 'border-rose-400' : 'border-slate-200'
                  }`}
                />
                <span>-</span>
                {!draftCurrent && (
                  <input
                    type="month"
                    value={draftEnd}
                    min={draftStart || undefined}
                    onChange={(e) => setDraftEnd(e.target.value)}
                    className={`rounded border px-1 py-0.5 ${
                      !dateValidation.valid ? 'border-rose-400' : 'border-slate-200'
                    }`}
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
                <button
                  type="button"
                  onClick={commitDates}
                  disabled={!dateValidation.valid}
                  className="ml-1 rounded bg-teal-600 px-1.5 py-0.5 font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => setEditingDates(false)}
                  className="rounded px-1 py-0.5 text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
              {!dateValidation.valid && (
                <div className="mt-1 whitespace-normal text-[10px] font-medium text-rose-600">
                  {dateValidation.error}
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={openDatePicker}
              className="inline-edit-field px-1 text-[0.76em] font-medium text-slate-500"
              title="Click to edit dates"
            >
              {formatDateRange(item.startDate, item.endDate, item.current, dateFormat) ||
                'Add dates'}
            </button>
          )}
        </div>
      </div>

      {/* Company & Location */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <div className="min-w-[140px] flex-1">
          <InlineText
            value={item.company}
            onChange={(company) => updateExperienceItem(sectionId, item.id, { company })}
            placeholder="Company Name"
            style={{ color: accentColor }}
            className="text-[0.84em] font-semibold"
          />
        </div>
        <div className="w-32 shrink-0 text-right">
          <InlineText
            value={item.location}
            onChange={(location) => updateExperienceItem(sectionId, item.id, { location })}
            placeholder="Location"
            className="text-right text-[0.74em] text-slate-500"
          />
        </div>
      </div>
      </div>

      {/* Draggable Bullet Points */}
      <SortableBullets
        sectionId={sectionId}
        itemId={item.id}
        bullets={item.bullets}
        accentColor={accentColor}
      />
    </div>
  );
}

interface ExperienceBlockProps {
  section: ExperienceSection;
  accentColor: string;
  dateFormat: DateFormat;
}

export function ExperienceBlock({
  section,
  accentColor,
  dateFormat,
}: ExperienceBlockProps) {
  const addExperienceItem = useResumeStore((s) => s.addExperienceItem);
  const reorderExperienceItems = useResumeStore((s) => s.reorderExperienceItems);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    reorderExperienceItems(section.id, String(active.id), String(over.id));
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
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {section.items.map((item) => (
              <SortableExperienceCard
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
        onClick={() => addExperienceItem(section.id)}
        className="no-print absolute -bottom-4 left-0 z-20 hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 group-hover/section:inline-flex"
      >
        <Plus className="h-3 w-3" />
        Add role
      </button>
    </div>
  );
}
