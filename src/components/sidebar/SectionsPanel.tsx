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
import {
  ArrowLeftRight,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import type { ResumeSection, SectionColumn } from '../../types/resume';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { TEMPLATES } from '../../data/templates';

interface SortableSectionRowProps {
  section: ResumeSection;
  isTwoColumn: boolean;
  onFocusSection: (id: string) => void;
}

function SortableSectionRow({
  section,
  isTwoColumn,
  onFocusSection,
}: SortableSectionRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const toggleVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const removeSection = useResumeStore((s) => s.removeSection);
  const setSectionColumn = useResumeStore((s) => s.setSectionColumn);
  const selectedSectionId = useResumeStore((s) => s.selectedSectionId);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isSelected = selectedSectionId === section.id;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition ${
        isDragging
          ? 'z-50 border-teal-400 bg-teal-50 shadow-md opacity-95'
          : isSelected
            ? 'border-teal-300 bg-teal-50/50'
            : section.visible
              ? 'border-slate-200 bg-white hover:border-slate-300'
              : 'border-dashed border-slate-200 bg-slate-50 opacity-65'
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing"
        title="Drag to reorder"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <button
        onClick={() => onFocusSection(section.id)}
        className="flex min-w-0 flex-1 flex-col items-start text-left"
      >
        <span className="w-full truncate font-semibold text-slate-800">
          {section.title}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-slate-400">
          {section.type.replace('_', ' ')}
        </span>
      </button>

      <div className="flex items-center gap-0.5">
        {isTwoColumn && (
          <button
            onClick={() =>
              setSectionColumn(
                section.id,
                section.column === 'main' ? 'sidebar' : 'main',
              )
            }
            className="rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-teal-700"
            title={`Move to ${section.column === 'main' ? 'Sidebar' : 'Main'} column`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          onClick={() => toggleVisibility(section.id)}
          className="rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          title={section.visible ? 'Hide section' : 'Show section'}
        >
          {section.visible ? (
            <Eye className="h-3.5 w-3.5" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" />
          )}
        </button>
        <button
          onClick={() => removeSection(section.id)}
          className="rounded p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          title="Delete section"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

interface SectionsPanelProps {
  onOpenAddSection: () => void;
}

export function SectionsPanel({ onOpenAddSection }: SectionsPanelProps) {
  const resume = useActiveResume();
  const moveSection = useResumeStore((s) => s.moveSection);
  const setSelectedSection = useResumeStore((s) => s.setSelectedSection);

  const template = TEMPLATES.find((t) => t.id === resume.templateId);
  const isTwoColumn = template?.layout !== 'single';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  );

  const handleFocusSection = (id: string) => {
    setSelectedSection(id);
    const el = document.querySelector(`[data-section-id="${id}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleDragEnd = (column: SectionColumn | 'all') => (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    moveSection(
      String(active.id),
      String(over.id),
      column === 'all' ? undefined : column,
    );
  };

  const mainSections = resume.sections.filter((s) => s.column === 'main');
  const sidebarSections = resume.sections.filter((s) => s.column === 'sidebar');

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Rearrange & Sections</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Drag to reorder sections or click any text on the resume to edit live.
          </p>
        </div>
      </div>

      <button
        onClick={onOpenAddSection}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-teal-400 bg-teal-50/70 px-3 py-2.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100/70"
      >
        <Plus className="h-4 w-4" />
        Add Section (Standard, My Time, Custom)
      </button>

      {isTwoColumn ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Main Column ({mainSections.length})
              </h3>
              <span className="text-[10px] text-slate-400">64% width</span>
            </div>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd('main')}
            >
              <SortableContext
                items={mainSections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-1.5">
                  {mainSections.map((sec) => (
                    <SortableSectionRow
                      key={sec.id}
                      section={sec}
                      isTwoColumn={true}
                      onFocusSection={handleFocusSection}
                    />
                  ))}
                  {mainSections.length === 0 && (
                    <p className="rounded-lg border border-dashed border-slate-200 p-3 text-center text-xs text-slate-400">
                      Use the swap icon to move a section here.
                    </p>
                  )}
                </div>
              </SortableContext>
            </DndContext>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Sidebar Column ({sidebarSections.length})
              </h3>
              <span className="text-[10px] text-slate-400">36% width</span>
            </div>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd('sidebar')}
            >
              <SortableContext
                items={sidebarSections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-1.5">
                  {sidebarSections.map((sec) => (
                    <SortableSectionRow
                      key={sec.id}
                      section={sec}
                      isTwoColumn={true}
                      onFocusSection={handleFocusSection}
                    />
                  ))}
                  {sidebarSections.length === 0 && (
                    <p className="rounded-lg border border-dashed border-slate-200 p-3 text-center text-xs text-slate-400">
                      Use the swap icon to move a section here.
                    </p>
                  )}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Single-Column Flow ({resume.sections.length})
          </h3>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd('all')}
          >
            <SortableContext
              items={resume.sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1.5">
                {resume.sections.map((sec) => (
                  <SortableSectionRow
                    key={sec.id}
                    section={sec}
                    isTwoColumn={false}
                    onFocusSection={handleFocusSection}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}

      <div className="rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 border border-slate-200/80">
        <strong className="text-slate-700">Tip:</strong> Use this panel to drag,
        swap columns, show/hide, or delete sections. Click a section on the
        resume to edit it (or access Skills quick tools).
      </div>
    </div>
  );
}
