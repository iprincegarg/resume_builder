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
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import type { DateFormat, EducationItem, EducationSection } from '../../../types/resume';
import { formatDateRange } from '../../../utils/formatDate';
import { validateDateRange } from '../../../utils/validateDateRange';
import { useResumeStore } from '../../../store/useResumeStore';
import { InlineText } from '../InlineText';
import { SortableBullets } from '../SortableBullets';

function SortableEduCard({
  sectionId,
  item,
  accentColor,
  dateFormat,
}: {
  sectionId: string;
  item: EducationItem;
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

  const updateEducationItem = useResumeStore((s) => s.updateEducationItem);
  const removeEducationItem = useResumeStore((s) => s.removeEducationItem);
  const [editingDates, setEditingDates] = useState(false);
  const [draftStart, setDraftStart] = useState(item.startDate);
  const [draftEnd, setDraftEnd] = useState(item.endDate);

  const openDatePicker = () => {
    setDraftStart(/^\d{4}-\d{2}$/.test(item.startDate) ? item.startDate : '');
    setDraftEnd(/^\d{4}-\d{2}$/.test(item.endDate) ? item.endDate : '');
    setEditingDates(true);
  };

  const dateValidation = validateDateRange(draftStart, draftEnd, false);

  const commitDates = () => {
    if (!dateValidation.valid) return;
    updateEducationItem(sectionId, item.id, {
      startDate: draftStart,
      endDate: draftEnd,
    });
    setEditingDates(false);
    window.dispatchEvent(new Event('resumeforge:repaginate'));
  };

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

      <button
        onClick={() => removeEducationItem(sectionId, item.id)}
        className="no-print absolute -top-6 right-0 z-20 rounded border border-slate-200 bg-white p-0.5 text-slate-400 opacity-0 shadow-sm transition hover:bg-rose-50 hover:text-rose-600 group-hover/entry:opacity-100"
        title="Delete education"
      >
        <Trash2 className="h-3 w-3" />
      </button>

      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <div className="min-w-[140px] flex-1">
          <InlineText
            value={item.degree}
            onChange={(degree) => updateEducationItem(sectionId, item.id, { degree })}
            placeholder="Degree Name"
            multiline
            blurOnEnter
            className="text-[0.9em] font-bold leading-snug text-slate-900"
          />
        </div>
        <div className="relative shrink-0">
          {editingDates ? (
            <div className="no-print absolute right-0 -top-1 z-40 rounded-md border border-teal-300 bg-white px-2 py-1.5 text-[10px] shadow-lg">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <input
                  type="month"
                  value={draftStart}
                  max={draftEnd || undefined}
                  onChange={(e) => setDraftStart(e.target.value)}
                  className={`rounded border px-1 py-0.5 ${
                    !dateValidation.valid ? 'border-rose-400' : 'border-slate-200'
                  }`}
                />
                <span>-</span>
                <input
                  type="month"
                  value={draftEnd}
                  min={draftStart || undefined}
                  onChange={(e) => setDraftEnd(e.target.value)}
                  className={`rounded border px-1 py-0.5 ${
                    !dateValidation.valid ? 'border-rose-400' : 'border-slate-200'
                  }`}
                />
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
              className="inline-edit-field px-1 text-[0.75em] font-medium text-slate-500"
              title="Click to edit dates"
            >
              {formatDateRange(item.startDate, item.endDate, item.current, dateFormat) ||
                'Dates'}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <div className="min-w-[120px] flex-1">
          <InlineText
            value={item.school}
            onChange={(school) => updateEducationItem(sectionId, item.id, { school })}
            placeholder="School / University"
            style={{ color: accentColor }}
            className="text-[0.83em] font-semibold"
          />
        </div>
        <div className="flex items-center gap-2 text-[0.74em] text-slate-500">
          {item.gpa !== undefined && (
            <InlineText
              value={item.gpa}
              onChange={(gpa) => updateEducationItem(sectionId, item.id, { gpa })}
              placeholder="GPA"
              className="w-20 text-right"
            />
          )}
        </div>
      </div>

      <SortableBullets
        sectionId={sectionId}
        itemId={item.id}
        bullets={item.highlights}
        accentColor={accentColor}
        addLabel="Add highlight / coursework"
      />
    </div>
  );
}

export function EducationBlock({
  section,
  accentColor,
  dateFormat,
}: {
  section: EducationSection;
  accentColor: string;
  dateFormat: DateFormat;
}) {
  const addEducationItem = useResumeStore((s) => s.addEducationItem);
  const reorderEducationItems = useResumeStore((s) => s.reorderEducationItems);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    reorderEducationItems(section.id, String(active.id), String(over.id));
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
              <SortableEduCard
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
        onClick={() => addEducationItem(section.id)}
        className="no-print absolute -bottom-4 left-0 z-20 hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 group-hover/section:inline-flex"
      >
        <Plus className="h-3 w-3" />
        Add education
      </button>
    </div>
  );
}
