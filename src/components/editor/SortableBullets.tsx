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
import { GripVertical, Plus, X } from 'lucide-react';
import type { BulletItem } from '../../types/resume';
import { InlineText } from './InlineText';
import { useResumeStore } from '../../store/useResumeStore';

interface SortableBulletRowProps {
  sectionId: string;
  itemId: string;
  bullet: BulletItem;
  accentColor: string;
  autoFocus: boolean;
  onAddAfter: (bulletId: string) => void;
}

function SortableBulletRow({
  sectionId,
  itemId,
  bullet,
  accentColor,
  autoFocus,
  onAddAfter,
}: SortableBulletRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: bullet.id });

  const updateBullet = useResumeStore((s) => s.updateBullet);
  const removeBullet = useResumeStore((s) => s.removeBullet);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`group/bullet relative flex items-start gap-1.5 rounded ${
        isDragging ? 'z-30 bg-white shadow-sm ring-1 ring-teal-300' : ''
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="no-print absolute -left-4 top-1 cursor-grab touch-none text-slate-300 opacity-0 transition hover:text-slate-600 group-hover/bullet:opacity-100 active:cursor-grabbing"
        title="Drag bullet"
      >
        <GripVertical className="h-3 w-3" />
      </button>

      <span
        className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: accentColor }}
      />

      <div className="min-w-0 flex-1 pr-0.5">
        <InlineText
          value={bullet.text}
          onChange={(text) => updateBullet(sectionId, itemId, bullet.id, text)}
          placeholder="Action verb + what you did + measurable result..."
          multiline
          autoFocus={autoFocus}
          onEnterPress={() => onAddAfter(bullet.id)}
          onEmptyBackspace={() => removeBullet(sectionId, itemId, bullet.id)}
          className="text-[0.82em] leading-snug text-slate-700"
        />
      </div>

      {/* Floating delete icon so it NEVER steals 20px of dead right margin from every bullet line! */}
      <button
        onClick={() => removeBullet(sectionId, itemId, bullet.id)}
        className="no-print absolute -right-4 top-0.5 hidden rounded p-0.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500 group-hover/bullet:inline-flex"
        title="Remove bullet"
      >
        <X className="h-3 w-3" />
      </button>
    </li>
  );
}

interface SortableBulletsProps {
  sectionId: string;
  itemId: string;
  bullets: BulletItem[];
  accentColor: string;
  addLabel?: string;
}

export function SortableBullets({
  sectionId,
  itemId,
  bullets,
  accentColor,
  addLabel = 'Add bullet',
}: SortableBulletsProps) {
  const addBullet = useResumeStore((s) => s.addBullet);
  const reorderBullets = useResumeStore((s) => s.reorderBullets);
  const [focusId, setFocusId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    reorderBullets(sectionId, itemId, String(active.id), String(over.id));
  };

  const handleAdd = (afterId?: string) => {
    const newId = addBullet(sectionId, itemId, afterId);
    if (newId) setFocusId(newId);
  };

  return (
    <div className="relative mt-0.5 space-y-0.5">
      {bullets.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={bullets.map((b) => b.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-0.5 pl-0.5">
              {bullets.map((b) => (
                <SortableBulletRow
                  key={b.id}
                  sectionId={sectionId}
                  itemId={itemId}
                  bullet={b}
                  accentColor={accentColor}
                  autoFocus={focusId === b.id}
                  onAddAfter={handleAdd}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <button
        onClick={() => handleAdd()}
        className="no-print absolute -bottom-3.5 right-0 z-10 hidden items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9.5px] font-medium text-slate-500 shadow-xs transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 group-hover/entry:inline-flex"
      >
        <Plus className="h-2.5 w-2.5" />
        {addLabel}
      </button>
    </div>
  );
}
