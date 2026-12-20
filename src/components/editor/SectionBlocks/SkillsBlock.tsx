import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { SkillsDisplayMode, SkillsSection } from '../../../types/resume';
import { useResumeStore } from '../../../store/useResumeStore';
import { InlineText } from '../InlineText';

interface SelectedChip {
  groupId: string;
  idx: number;
}

interface SkillChipProps {
  sectionId: string;
  groupId: string;
  groupIndex: number;
  totalGroups: number;
  allGroups: { id: string; category: string }[];
  idx: number;
  totalInGroup: number;
  skill: string;
  accentColor: string;
  displayMode: SkillsDisplayMode;
  chipVariant?: 'default' | 'underline';
  isLast: boolean;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onStartEdit: () => void;
  onStopEdit: () => void;
  onMove: (delta: -1 | 1) => void;
  onMoveToGroup: (toGroupId: string) => void;
  onDeleted: () => void;
}

function SkillChip({
  sectionId,
  groupId,
  groupIndex,
  totalGroups,
  allGroups,
  idx,
  totalInGroup,
  skill,
  accentColor,
  displayMode,
  chipVariant = 'default',
  isLast,
  isSelected,
  isEditing,
  onSelect,
  onStartEdit,
  onStopEdit,
  onMove,
  onMoveToGroup,
  onDeleted,
}: SkillChipProps) {
  const renameSkill = useResumeStore((s) => s.renameSkill);
  const removeSkill = useResumeStore((s) => s.removeSkill);

  const [draft, setDraft] = useState(skill);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleOpenEdit = () => {
    setDraft(skill);
    onStartEdit();
  };

  const commit = () => {
    onStopEdit();
    if (draft.trim() !== skill.trim()) {
      renameSkill(sectionId, groupId, idx, draft);
    }
  };

  const cancel = () => {
    setDraft(skill);
    onStopEdit();
  };

  if (isEditing) {
    return (
      <span
        data-chip-idx={idx}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className="inline-flex max-w-full items-center rounded-md border border-teal-500 bg-white px-2 py-0.5 text-[0.71em] shadow-sm ring-2 ring-teal-500/20"
      >
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              cancel();
            }
          }}
          style={{ width: `${Math.max(4, draft.length + 1)}ch`, maxWidth: '100%' }}
          className="bg-transparent font-medium text-slate-900 focus:outline-none"
          title="Press Enter to save (use commas to split into multiple chips)"
        />
      </span>
    );
  }

  const nextGroup =
    totalGroups > 1 ? allGroups[(groupIndex + 1) % totalGroups] : null;

  const floatingToolbar = isSelected ? (
    <div
      data-skill-interactive="true"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="no-print absolute -top-8 left-1/2 z-40 flex -translate-x-1/2 items-center gap-0.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-1 py-0.5 shadow-md"
    >
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={idx === 0}
        className="rounded p-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-teal-700 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
        title="Move earlier / up (↑ or ←)"
      >
        <ArrowUp className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={idx >= totalInGroup - 1}
        className="rounded p-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-teal-700 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
        title="Move later / down (↓ or →)"
      >
        <ArrowDown className="h-3 w-3" />
      </button>
      {nextGroup && (
        <button
          type="button"
          onClick={() => onMoveToGroup(nextGroup.id)}
          className="rounded p-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-teal-700"
          title={`Move to "${nextGroup.category}"`}
        >
          <ArrowLeftRight className="h-3 w-3" />
        </button>
      )}
      <div className="mx-0.5 h-3 w-px bg-slate-200" />
      <button
        type="button"
        onClick={handleOpenEdit}
        className="rounded p-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-teal-700"
        title="Edit chip (Enter / double-click)"
      >
        <Pencil className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => {
          removeSkill(sectionId, groupId, idx);
          onDeleted();
        }}
        className="rounded p-0.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
        title="Delete chip (Delete)"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  ) : null;

  if (displayMode === 'pills') {
    const isUnderline = chipVariant === 'underline';
    return (
      <span
        data-chip-idx={idx}
        data-skill-interactive="true"
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          handleOpenEdit();
        }}
        style={
          isUnderline
            ? {
                borderBottomColor: isSelected ? accentColor : '#cbd5e1',
                backgroundColor: isSelected ? `${accentColor}12` : 'transparent',
              }
            : {
                borderColor: isSelected ? accentColor : `${accentColor}40`,
                backgroundColor: isSelected ? `${accentColor}1C` : `${accentColor}0F`,
              }
        }
        className={`relative inline-flex max-w-full flex-none cursor-pointer select-none items-center font-medium leading-snug text-slate-800 transition ${
          isUnderline
            ? 'rounded-none border-b-[1.5px] px-1.5 py-0.5 text-[0.74em] font-semibold'
            : 'rounded-md border px-2 py-0.5 text-[0.71em] text-slate-700'
        } ${
          isSelected
            ? 'z-30 ring-2 ring-teal-400/70'
            : isUnderline
              ? 'hover:border-b-slate-500'
              : 'hover:border-teal-400/80'
        }`}
        title="Click to select (↑↓ reorder, edit, delete) · Double-click to edit"
      >
        {floatingToolbar}
        <span className="max-w-full break-words">{skill}</span>
      </span>
    );
  }

  if (displayMode === 'compact') {
    return (
      <span
        data-chip-idx={idx}
        data-skill-interactive="true"
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          handleOpenEdit();
        }}
        className={`relative inline cursor-pointer select-none rounded px-0.5 transition ${
          isSelected ? 'z-30 bg-teal-50 ring-1 ring-teal-400' : 'hover:bg-sky-50'
        }`}
        title="Click to select (↑↓ reorder, edit, delete) · Double-click to edit"
      >
        {floatingToolbar}
        {skill}
        {!isLast ? ', ' : ''}
      </span>
    );
  }

  // grouped
  return (
    <span
      data-chip-idx={idx}
      data-skill-interactive="true"
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onStartEdit();
      }}
      className={`relative inline-flex cursor-pointer select-none items-center gap-1 rounded px-0.5 text-[0.74em] text-slate-700 transition ${
        isSelected ? 'z-30 bg-teal-50 ring-1 ring-teal-400' : 'hover:bg-sky-50'
      }`}
      title="Click to select (↑↓ reorder, edit, delete) · Double-click to edit"
    >
      {floatingToolbar}
      <span
        className="h-1 w-1 shrink-0 rounded-full"
        style={{ backgroundColor: accentColor }}
      />
      <span className="whitespace-nowrap">{skill}</span>
    </span>
  );
}

export function SkillsBlock({
  section,
  accentColor,
  displayMode,
  chipVariant = 'default',
}: {
  section: SkillsSection;
  accentColor: string;
  displayMode: SkillsDisplayMode;
  chipVariant?: 'default' | 'underline';
}) {
  const updateSkillGroupCategory = useResumeStore((s) => s.updateSkillGroupCategory);
  const removeSkillGroup = useResumeStore((s) => s.removeSkillGroup);
  const reorderSkillGroup = useResumeStore((s) => s.reorderSkillGroup);
  const addSkill = useResumeStore((s) => s.addSkill);
  const removeSkill = useResumeStore((s) => s.removeSkill);
  const reorderSkill = useResumeStore((s) => s.reorderSkill);
  const moveSkillBetweenGroups = useResumeStore((s) => s.moveSkillBetweenGroups);

  const [newSkillDraft, setNewSkillDraft] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<SelectedChip | null>(null);
  const [editing, setEditing] = useState<SelectedChip | null>(null);
  const blockRef = useRef<HTMLDivElement>(null);

  // Deselect chip whenever clicking ANYWHERE outside a chip/toolbar (including + Add skill, category title, or other sections!)
  useEffect(() => {
    if (!selected && !editing) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest?.('[data-skill-interactive="true"]')) {
        setSelected(null);
        setEditing(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [selected, editing]);

  // Keyboard shortcuts when a chip is selected (and not currently typing in edit input)
  useEffect(() => {
    if (!selected || editing) return;
    const grp = section.groups.find((g) => g.id === selected.groupId);
    if (!grp || grp.skills[selected.idx] === undefined) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        if (selected.idx > 0) {
          e.preventDefault();
          reorderSkill(section.id, selected.groupId, selected.idx, selected.idx - 1);
          setSelected({ groupId: selected.groupId, idx: selected.idx - 1 });
        }
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        if (selected.idx < grp.skills.length - 1) {
          e.preventDefault();
          reorderSkill(section.id, selected.groupId, selected.idx, selected.idx + 1);
          setSelected({ groupId: selected.groupId, idx: selected.idx + 1 });
        }
      } else if (e.key === 'Enter' || e.key === 'F2') {
        e.preventDefault();
        setEditing(selected);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeSkill(section.id, selected.groupId, selected.idx);
        setSelected(null);
      } else if (e.key === 'Escape') {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, editing, section.id, section.groups, reorderSkill, removeSkill]);

  const submitSkill = (groupId: string) => {
    const val = (newSkillDraft[groupId] || '').trim();
    if (!val) return;
    addSkill(section.id, groupId, val);
    setNewSkillDraft((prev) => ({ ...prev, [groupId]: '' }));
  };

  const groupMeta = section.groups.map((g) => ({ id: g.id, category: g.category }));

  return (
    <div ref={blockRef} className="relative space-y-1.5">
      {section.groups.map((grp, groupIndex) => (
        <div key={grp.id} className="group/grp space-y-1">
          <div className="flex items-center justify-between gap-1">
            <div
              className="min-w-0 flex-1"
              onFocus={() => {
                setSelected(null);
                setEditing(null);
              }}
            >
              <InlineText
                value={grp.category}
                onChange={(v) => updateSkillGroupCategory(section.id, grp.id, v)}
                placeholder="Category"
                style={chipVariant === 'underline' ? { color: accentColor } : undefined}
                className="text-[0.78em] font-bold text-slate-800"
              />
            </div>
            <div className="no-print flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover/grp:opacity-100">
              {section.groups.length > 1 && (
                <>
                  <button
                    type="button"
                    disabled={groupIndex === 0}
                    onClick={() => {
                      setSelected(null);
                      setEditing(null);
                      reorderSkillGroup(section.id, groupIndex, groupIndex - 1);
                    }}
                    className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-teal-700 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                    title="Move group up"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={groupIndex === section.groups.length - 1}
                    onClick={() => {
                      setSelected(null);
                      setEditing(null);
                      reorderSkillGroup(section.id, groupIndex, groupIndex + 1);
                    }}
                    className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-teal-700 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                    title="Move group down"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  if (selected?.groupId === grp.id) setSelected(null);
                  removeSkillGroup(section.id, grp.id);
                }}
                className="rounded p-0.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                title="Delete category"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div
            data-skill-group-id={grp.id}
            className={
              displayMode === 'pills'
                ? chipVariant === 'underline'
                  ? 'flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pt-0.5'
                  : 'flex flex-wrap items-center gap-1 pt-0.5'
                : displayMode === 'grouped'
                  ? 'flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5'
                  : 'text-[0.76em] leading-relaxed text-slate-700'
            }
          >
            {grp.skills.map((skill, idx) => {
              const isSelected =
                selected?.groupId === grp.id && selected?.idx === idx;
              const isEditing =
                editing?.groupId === grp.id && editing?.idx === idx;

              return (
                <SkillChip
                  key={`${grp.id}-${idx}`}
                  sectionId={section.id}
                  groupId={grp.id}
                  groupIndex={groupIndex}
                  totalGroups={section.groups.length}
                  allGroups={groupMeta}
                  idx={idx}
                  totalInGroup={grp.skills.length}
                  skill={skill}
                  accentColor={accentColor}
                  displayMode={displayMode}
                  chipVariant={chipVariant}
                  isLast={idx === grp.skills.length - 1}
                  isSelected={isSelected}
                  isEditing={isEditing}
                  onSelect={() => {
                    if (isSelected) {
                      setSelected(null);
                    } else {
                      setEditing(null);
                      setSelected({ groupId: grp.id, idx });
                    }
                  }}
                  onStartEdit={() => {
                    setSelected({ groupId: grp.id, idx });
                    setEditing({ groupId: grp.id, idx });
                  }}
                  onStopEdit={() => setEditing(null)}
                  onMove={(delta) => {
                    const targetIdx = idx + delta;
                    if (targetIdx < 0 || targetIdx >= grp.skills.length) return;
                    reorderSkill(section.id, grp.id, idx, targetIdx);
                    setSelected({ groupId: grp.id, idx: targetIdx });
                  }}
                  onMoveToGroup={(toGroupId) => {
                    const targetGroup = section.groups.find((g) => g.id === toGroupId);
                    moveSkillBetweenGroups(section.id, grp.id, idx, toGroupId);
                    setSelected({
                      groupId: toGroupId,
                      idx: targetGroup ? targetGroup.skills.length : 0,
                    });
                  }}
                  onDeleted={() => {
                    setSelected(null);
                    setEditing(null);
                  }}
                />
              );
            })}
          </div>

          {/* Add skill input (zero height when hidden so no blank space leaks between groups!) */}
          <div className="no-print hidden items-center gap-1 pt-0.5 focus-within:flex group-hover/grp:flex">
            <input
              type="text"
              value={newSkillDraft[grp.id] || ''}
              onFocus={() => {
                setSelected(null);
                setEditing(null);
              }}
              onChange={(e) =>
                setNewSkillDraft((prev) => ({ ...prev, [grp.id]: e.target.value }))
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitSkill(grp.id);
                }
              }}
              placeholder="+ Add skill (comma = multi)"
              className="w-40 rounded border border-dashed border-slate-300 bg-white px-1.5 py-0.5 text-[10px] text-slate-700 focus:border-teal-400 focus:outline-none"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
