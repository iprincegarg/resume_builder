import { useLayoutEffect, useRef } from 'react';
import {
  DndContext,
  PointerSensor,
  closestCorners,
  useDroppable,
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
import { LayoutGrid, Plus } from 'lucide-react';
import type { ResumeDocument, ResumeSection, SectionColumn } from '../../types/resume';
import { PAGE_DIMENSIONS } from '../../data/designOptions';
import { TEMPLATES } from '../../data/templates';
import { useResumeStore } from '../../store/useResumeStore';
import { packGroupChips } from '../../utils/packSkills';
import { InlineText } from '../editor/InlineText';
import { HeaderBlock } from '../editor/SectionBlocks/HeaderBlock';
import { ExperienceBlock } from '../editor/SectionBlocks/ExperienceBlock';
import { EducationBlock } from '../editor/SectionBlocks/EducationBlock';
import { SkillsBlock } from '../editor/SectionBlocks/SkillsBlock';
import { ListEntryBlock } from '../editor/SectionBlocks/ListEntryBlock';
import { CompactBlock, LanguagesBlock } from '../editor/SectionBlocks/CompactListBlock';
import { MyTimeBlock } from '../editor/SectionBlocks/MyTimeBlock';

const MM_TO_PX = 96 / 25.4;

function SortableSectionCard({
  section,
  doc,
  headingFont,
  isIvy,
  isMinimal,
  isTech,
  isCompact,
  isRoyal,
}: {
  section: ResumeSection;
  doc: ResumeDocument;
  headingFont: string;
  isIvy: boolean;
  isMinimal: boolean;
  isTech: boolean;
  isCompact: boolean;
  isRoyal: boolean;
}) {
  const {
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id, data: { column: section.column } });

  const renameSection = useResumeStore((s) => s.renameSection);
  const setSectionColumns = useResumeStore((s) => s.setSectionColumns);
  const addSkillGroup = useResumeStore((s) => s.addSkillGroup);
  const setSkillGroupSkills = useResumeStore((s) => s.setSkillGroupSkills);
  const updateSummary = useResumeStore((s) => s.updateSummary);
  const selectedSectionId = useResumeStore((s) => s.selectedSectionId);
  const setSelectedSection = useResumeStore((s) => s.setSelectedSection);

  const handlePackSkills = () => {
    if (section.type !== 'skills') return;
    const secEl = document.querySelector(`[data-section-id="${section.id}"]`);
    if (!secEl) return;
    for (const grp of section.groups) {
      const grpEl = secEl.querySelector<HTMLElement>(`[data-skill-group-id="${grp.id}"]`);
      const packed = packGroupChips(grpEl, grp.skills, 4);
      const changed = packed.some((val, i) => val !== grp.skills[i]);
      if (changed) setSkillGroupSkills(section.id, grp.id, packed);
    }
  };

  const { settings } = doc;
  const isSelected = selectedSectionId === section.id;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const renderContent = () => {
    switch (section.type) {
      case 'summary':
        return (
          <InlineText
            value={section.content}
            onChange={(v) => updateSummary(section.id, v)}
            placeholder="Write a concise professional summary highlighting your value and measurable wins..."
            multiline
            className="text-[0.83em] text-slate-700"
          />
        );
      case 'experience':
        return (
          <ExperienceBlock
            section={section}
            accentColor={settings.accentColor}
            dateFormat={settings.dateFormat}
          />
        );
      case 'education':
        return (
          <EducationBlock
            section={section}
            accentColor={settings.accentColor}
            dateFormat={settings.dateFormat}
          />
        );
      case 'skills':
        return (
          <SkillsBlock
            section={section}
            accentColor={settings.accentColor}
            displayMode={settings.skillsDisplayMode}
            chipVariant={isRoyal ? 'underline' : 'default'}
          />
        );
      case 'projects':
      case 'certifications':
      case 'awards':
      case 'publications':
      case 'volunteering':
      case 'custom': {
        const isTwoColTpl = TEMPLATES.find((t) => t.id === doc.templateId)?.layout !== 'single';
        const inNarrowSidebar = isTwoColTpl && section.column === 'sidebar';
        const effectiveCols =
          section.columns ?? (section.type === 'projects' && !inNarrowSidebar ? 2 : 1);
        return (
          <ListEntryBlock
            section={section}
            accentColor={settings.accentColor}
            dateFormat={settings.dateFormat}
            twoColumn={effectiveCols === 2}
          />
        );
      }
      case 'languages':
        return (
          <LanguagesBlock
            section={section}
            accentColor={settings.accentColor}
            horizontal={isRoyal}
          />
        );
      case 'strengths':
      case 'achievements':
        return (
          <CompactBlock
            section={section}
            accentColor={settings.accentColor}
            showIcons={settings.showAchievementIcons !== false}
            twoColumn={isRoyal}
          />
        );
      case 'my_time':
        return <MyTimeBlock section={section} />;
    }
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      data-section-id={section.id}
      onMouseDown={() => setSelectedSection(section.id)}
      className={`resume-section-card group/section relative rounded-lg transition-shadow ${
        isDragging
          ? 'z-40 bg-white p-2 shadow-xl ring-2 ring-teal-400 opacity-95'
          : isSelected
            ? 'ring-1 ring-teal-400/50 ring-offset-4 ring-offset-transparent'
            : ''
      }`}
    >
      {/* Section-specific quick controls (drag/hide/delete live in the left Sections panel) */}
      {(section.type === 'projects' ||
        section.type === 'awards' ||
        section.type === 'certifications' ||
        section.type === 'custom') && (() => {
        const isTwoColTpl = TEMPLATES.find((t) => t.id === doc.templateId)?.layout !== 'single';
        const inNarrowSidebar = isTwoColTpl && section.column === 'sidebar';
        const currentCols: 1 | 2 =
          section.columns ?? (section.type === 'projects' && !inNarrowSidebar ? 2 : 1);
        return (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className={`no-print absolute -top-2.5 right-0 z-20 flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1 py-0.5 shadow-sm transition ${
              isSelected ? 'opacity-100' : 'opacity-0 group-hover/section:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setSectionColumns(section.id, 1)}
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition ${
                currentCols === 1
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
              title="Display in 1 column"
            >
              1-Col
            </button>
            <button
              type="button"
              onClick={() => setSectionColumns(section.id, 2)}
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition ${
                currentCols === 2
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
              title="Display in 2 columns"
            >
              2-Col
            </button>
          </div>
        );
      })()}

      {section.type === 'skills' && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className={`no-print absolute -top-2.5 right-0 z-20 flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1 py-0.5 shadow-sm transition ${
            isSelected ? 'opacity-100' : 'opacity-0 group-hover/section:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={() => addSkillGroup(section.id)}
            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-teal-700"
            title="Add new skill group"
          >
            <Plus className="h-3 w-3" />
            Add group
          </button>
          {settings.skillsDisplayMode !== 'compact' && (
            <button
              type="button"
              onClick={handlePackSkills}
              className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-teal-700 transition hover:bg-teal-50"
              title="Pack shorter chips side-by-side to fill blank row space (Ctrl+Z to undo)"
            >
              <LayoutGrid className="h-3 w-3" />
              Pack rows
            </button>
          )}
        </div>
      )}

      {/* Section Title */}
      <div
        className={`resume-section-heading flex items-center ${
          isCompact ? 'mb-1 gap-1.5' : 'mb-1.5'
        } ${
          isTech
            ? 'rounded-sm px-2 py-0.5'
            : settings.showDividers
              ? isRoyal
                ? 'border-b-[2.5px] border-slate-900 pb-0.5'
                : isIvy
                  ? 'border-b pb-0.5'
                  : isMinimal
                    ? 'border-b border-slate-200 pb-1'
                    : isCompact
                      ? 'border-b border-slate-200 pb-0.5'
                      : 'border-b-2 pb-1'
              : ''
        }`}
        style={
          isTech
            ? { backgroundColor: `${settings.accentColor}14` }
            : settings.showDividers && !isMinimal && !isCompact && !isRoyal
              ? { borderColor: isIvy ? '#1e293b' : `${settings.accentColor}CC` }
              : undefined
        }
      >
        {isCompact && (
          <span
            className="h-3 w-1 shrink-0 rounded-xs"
            style={{ backgroundColor: settings.accentColor }}
          />
        )}
        <InlineText
          value={section.title}
          onChange={(title) => renameSection(section.id, title)}
          placeholder="Section Title"
          style={{
            fontFamily: headingFont,
            color: isIvy || isRoyal ? '#0f172a' : settings.accentColor,
          }}
          className={`font-bold uppercase ${
            isIvy
              ? 'text-[0.9em] tracking-[0.12em]'
              : isRoyal
                ? 'text-[0.92em] tracking-[0.04em]'
                : isCompact
                  ? 'text-[0.78em] tracking-[0.08em]'
                  : 'text-[0.86em] tracking-[0.09em]'
          }`}
        />
      </div>

      {renderContent()}
    </section>
  );
}

function DroppableColumn({
  id,
  sections,
  doc,
  headingFont,
  isIvy,
  isMinimal,
  isTech,
  isCompact,
  isRoyal,
  className = '',
  gapPx,
}: {
  id: SectionColumn | 'single';
  sections: ResumeSection[];
  doc: ResumeDocument;
  headingFont: string;
  isIvy: boolean;
  isMinimal: boolean;
  isTech: boolean;
  isCompact: boolean;
  isRoyal: boolean;
  className?: string;
  gapPx: number;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      data-column-id={id}
      style={{ display: 'flex', flexDirection: 'column', gap: `${gapPx}px` }}
      className={`min-h-[80px] rounded-lg transition ${
        isOver ? 'bg-teal-50/40 ring-1 ring-dashed ring-teal-400' : ''
      } ${className}`}
    >
      <SortableContext
        items={sections.map((s) => s.id)}
        strategy={verticalListSortingStrategy}
      >
        {sections.map((sec) => (
          <SortableSectionCard
            key={sec.id}
            section={sec}
            doc={doc}
            headingFont={headingFont}
            isIvy={isIvy}
            isMinimal={isMinimal}
            isTech={isTech}
            isCompact={isCompact}
            isRoyal={isRoyal}
          />
        ))}
      </SortableContext>
      {sections.length === 0 && (
        <div className="no-print rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
          Drop a section here
        </div>
      )}
    </div>
  );
}

/**
 * Smart Keep-Together Pagination Pass:
 * 1. Measures each section relative to the sheet's true pixel scale (unscaled DOM offsets).
 * 2. If a section crosses a page boundary:
 *    a. First tries tightening that section via `data-compact="true"` so it fits cleanly on the current page.
 *    b. If it still overflows (and fits on one page), shifts the WHOLE section (heading + content)
 *       cleanly to the top of the next page (matching marginMm top padding).
 *    c. If a single mega-section is taller than 1 full page, keeps its heading with the first entry
 *       and applies the same compact-then-shift logic to each individual entry card inside it.
 */
function applySmartPagination(
  sheetEl: HTMLDivElement,
  pageHeightPx: number,
  marginMm: number,
  enabled: boolean,
) {
  const allSections = Array.from(sheetEl.querySelectorAll<HTMLElement>('.resume-section-card'));
  const allEntries = Array.from(sheetEl.querySelectorAll<HTMLElement>('.resume-entry-card'));
  const allAtomic = Array.from(
    sheetEl.querySelectorAll<HTMLElement>('.resume-entry-card li, .resume-atomic-item'),
  );
  const columns = Array.from(sheetEl.querySelectorAll<HTMLElement>('[data-column-id]'));

  // Step 1: reset all prior pagination overrides
  for (const col of columns) {
    col.removeAttribute('data-density');
  }
  for (const el of allSections) {
    el.style.marginTop = '';
    el.removeAttribute('data-compact');
    el.removeAttribute('data-keep-together');
    el.removeAttribute('data-shifted');
  }
  for (const el of allEntries) {
    el.style.marginTop = '';
    el.removeAttribute('data-compact');
    el.removeAttribute('data-keep-together');
    el.removeAttribute('data-shifted');
  }
  for (const el of allAtomic) {
    el.style.marginTop = '';
    el.removeAttribute('data-shifted');
  }

  // Reserve clean minimum printable margin on TOP and BOTTOM of EVERY page (>= 11mm so text never touches page edge!)
  const minVMarginMm = Math.max(11, Math.min(22, marginMm));
  const topPadPx = minVMarginMm * MM_TO_PX;
  const bottomPadPx = minVMarginMm * MM_TO_PX;
  const usablePageHeight = pageHeightPx - topPadPx - bottomPadPx;

  if (!enabled) {
    for (const sec of allSections) {
      if (sec.offsetHeight <= usablePageHeight * 0.85) {
        sec.setAttribute('data-keep-together', 'true');
      }
    }
    return;
  }

  // Read true unscaled Y coordinate relative to sheetEl (immune to offsetParent/grid/border quirks & CSS zoom!)
  const getTopRel = (el: HTMLElement): number => {
    const sheetRect = sheetEl.getBoundingClientRect();
    const scale = sheetEl.offsetWidth > 0 ? sheetRect.width / sheetEl.offsetWidth : 1;
    const rect = el.getBoundingClientRect();
    return (rect.top - sheetRect.top) / (scale || 1);
  };

  /**
   * Returns true if an element overlaps the forbidden break band between
   * `pageBottom` (= (p+1)*H - bottomPadPx) and `nextPageSafeStart` (= (p+1)*H + topPadPx).
   * Catches ALL 3 cases: straddling pageBottom, starting inside bottom margin, or starting inside top margin!
   */
  const hitsBreakZone = (top: number, bottom: number): { pageIdx: number; nextSafeStart: number } | null => {
    const pageIdx = Math.max(0, Math.floor(top / pageHeightPx));
    if (pageIdx >= 6) return null;
    const pageBottom = (pageIdx + 1) * pageHeightPx - bottomPadPx;
    const nextSafeStart = (pageIdx + 1) * pageHeightPx + topPadPx;
    // Also check if element started cleanly inside the TOP forbidden margin of its own page (e.g. pageIdx >= 1)
    const ownPageTopSafe = pageIdx * pageHeightPx + topPadPx;
    if (pageIdx >= 1 && top < ownPageTopSafe - 0.5) {
      return { pageIdx: pageIdx - 1, nextSafeStart: ownPageTopSafe };
    }
    if (top < nextSafeStart && bottom > pageBottom + 0.5) {
      return { pageIdx, nextSafeStart };
    }
    return null;
  };

  for (const col of columns) {
    const sections = Array.from(col.children).filter((c) =>
      c.classList.contains('resume-section-card'),
    ) as HTMLElement[];

    // Check if tightening column spacing slightly helps eliminate awkward big page-break holes
    const hasStraddlingSection = sections.some((sec) => {
      const top = getTopRel(sec);
      return hitsBreakZone(top, top + sec.offsetHeight) !== null && sec.offsetHeight <= usablePageHeight;
    });
    if (hasStraddlingSection) {
      col.setAttribute('data-density', 'tight');
    }

    for (const sec of sections) {
      const secTop = getTopRel(sec);
      const secHeight = sec.offsetHeight;

      if (secHeight <= usablePageHeight * 0.85) {
        sec.setAttribute('data-keep-together', 'true');
      }

      const secHit = hitsBreakZone(secTop, secTop + secHeight);
      if (!secHit) {
        continue; // Fits cleanly on its page outside all margin zones!
      }

      const pageBottom = (secHit.pageIdx + 1) * pageHeightPx - bottomPadPx;
      const remainingOnPage = pageBottom - secTop;

      // First try: tighten spacing/font inside this section to keep it on the same page
      if (remainingOnPage > 56 && secHeight <= usablePageHeight) {
        sec.setAttribute('data-compact', 'true');
        if (!hitsBreakZone(secTop, secTop + sec.offsetHeight)) {
          sec.setAttribute('data-keep-together', 'true');
          continue; // Successfully fit via tight formatting!
        }
        sec.removeAttribute('data-compact');
      }

      // Second: if entire section fits on one page AND remaining space is small (<35% of page),
      // shift the WHOLE section cleanly to start at nextSafeStart (below top margin of next page!).
      if (secHeight <= usablePageHeight && remainingOnPage < usablePageHeight * 0.35) {
        const shift = Math.ceil(secHit.nextSafeStart - secTop);
        if (shift > 0) {
          sec.setAttribute('data-shifted', 'true');
          sec.style.marginTop = `${shift}px`;
        }
        sec.setAttribute('data-keep-together', 'true');
        continue;
      }

      // Third: section is allowed to break across pages (no giant blank area after ABOUT ME!),
      // BUT make sure its heading is NEVER stranded alone AND NO line/bullet/item ever enters the gap/margin zone!
      sec.removeAttribute('data-keep-together');

      // Section heading rule: shift whole section only if ZERO points fit after the heading on current page
      const headingEl = sec.querySelector<HTMLElement>('.resume-section-heading');
      const firstAtomicInSec = sec.querySelector<HTMLElement>(
        '.resume-entry-card li, .resume-atomic-item, .group\\/grp',
      );
      if (headingEl) {
        const firstPointBottom = firstAtomicInSec
          ? getTopRel(firstAtomicInSec) + firstAtomicInSec.offsetHeight
          : getTopRel(headingEl) + headingEl.offsetHeight + 44;
        const headHit = hitsBreakZone(secTop, firstPointBottom);
        if (headHit) {
          const shift = Math.ceil(headHit.nextSafeStart - secTop);
          if (shift > 0) {
            sec.setAttribute('data-shifted', 'true');
            sec.style.marginTop = `${shift}px`;
          }
          continue;
        }
      }

      // Entry heading rule: if an entry's header + FIRST bullet enter the break/margin zone,
      // shift the WHOLE entry cleanly to nextSafeStart so its title stays attached to its first bullet!
      const entries = Array.from(sec.querySelectorAll<HTMLElement>('.resume-entry-card'));
      for (const entry of entries) {
        const eTop = getTopRel(entry);
        const entryBullets = Array.from(entry.querySelectorAll<HTMLElement>('li'));
        if (entryBullets.length > 0) {
          const firstBulletBottom = getTopRel(entryBullets[0]) + entryBullets[0].offsetHeight;
          const entryHit = hitsBreakZone(eTop, firstBulletBottom);
          if (entryHit) {
            const shift = Math.ceil(entryHit.nextSafeStart - eTop);
            if (shift > 0) {
              entry.setAttribute('data-shifted', 'true');
              entry.style.marginTop = `${shift}px`;
            }
          }
        } else {
          const entryHit = hitsBreakZone(eTop, eTop + entry.offsetHeight);
          if (entryHit && entry.offsetHeight < usablePageHeight * 0.4) {
            const shift = Math.ceil(entryHit.nextSafeStart - eTop);
            if (shift > 0) {
              entry.setAttribute('data-shifted', 'true');
              entry.style.marginTop = `${shift}px`;
            }
          }
        }
      }

      // Protect EVERY atomic unit (bullet <li>, achievement/language item) from ever entering the gap or margins!
      const atomics = Array.from(
        sec.querySelectorAll<HTMLElement>('.resume-entry-card li, .resume-atomic-item'),
      );
      for (const item of atomics) {
        const iTop = getTopRel(item);
        const iHeight = item.offsetHeight;
        if (iHeight >= usablePageHeight * 0.5) continue;
        const itemHit = hitsBreakZone(iTop, iTop + iHeight);
        if (itemHit) {
          const shift = Math.ceil(itemHit.nextSafeStart - iTop);
          if (shift > 0) {
            item.setAttribute('data-shifted', 'true');
            item.style.marginTop = `${shift}px`;
          }
        }
      }

      // Keep short entry cards intact in print when they fit cleanly outside the break zone
      for (const entry of entries) {
        const eTop = getTopRel(entry);
        if (entry.offsetHeight <= usablePageHeight * 0.4 && !hitsBreakZone(eTop, eTop + entry.offsetHeight)) {
          entry.setAttribute('data-keep-together', 'true');
        }
      }
    }
  }
}

export function ResumeSheet({ doc }: { doc: ResumeDocument }) {
  const moveSection = useResumeStore((s) => s.moveSection);
  const sheetRef = useRef<HTMLDivElement>(null);

  const { settings, templateId } = doc;
  const page = PAGE_DIMENSIONS[settings.pageSize];
  const tpl = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];

  const isTwoColumn = tpl.layout !== 'single';
  const isLeftSidebar = tpl.layout === 'double-left';
  const isExecutive = templateId === 'executive';
  const isContemporary = templateId === 'contemporary';
  const isIvy = templateId === 'ivy-league';
  const isMinimal = templateId === 'minimalist';
  const isTech = templateId === 'tech-accent';
  const isCompact = templateId === 'compact';
  const isRoyal = templateId === 'royal-single';
  const smartPageBreak = settings.smartPageBreak !== false;

  const effectiveGapPx = isCompact ? Math.max(9, settings.sectionGapPx - 5) : settings.sectionGapPx;
  const effectiveLineHeight = isCompact ? Math.max(1.2, +(settings.lineHeight - 0.1).toFixed(2)) : settings.lineHeight;
  const baseFontPx = (isCompact ? 12.6 : 13.5) * settings.fontSizeScale;

  const headingFont = settings.headingFontFamily || settings.fontFamily;
  const visibleSections = doc.sections.filter((s) => s.visible);
  const mainSections = visibleSections.filter((s) => s.column === 'main');
  const sidebarSections = visibleSections.filter((s) => s.column === 'sidebar');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  // Run smart keep-together pagination whenever resume content/settings/layout change
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const pageHeightPx = page.heightMm * MM_TO_PX;
    const run = () => {
      if (sheetRef.current) {
        applySmartPagination(sheetRef.current, pageHeightPx, settings.marginMm, smartPageBreak);
      }
    };
    run();
    // Re-run after paint & after auto-growing textareas/fonts settle so multi-line bullet heights are exact!
    const raf = requestAnimationFrame(run);
    const timer = window.setTimeout(run, 120);
    const onRepaginate = () => requestAnimationFrame(run);
    window.addEventListener('resumeforge:repaginate', onRepaginate);
    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) run();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resumeforge:repaginate', onRepaginate);
    };
  }, [doc, page.heightMm, settings.marginMm, smartPageBreak]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    if (overId === 'main' || overId === 'sidebar') {
      moveSection(activeId, null, overId);
      return;
    }
    if (overId === 'single' || activeId === overId) return;

    const overSec = doc.sections.find((s) => s.id === overId);
    if (!overSec) return;
    moveSection(activeId, overId, isTwoColumn ? overSec.column : undefined);
  };

  const patternClass =
    settings.backgroundPattern === 'dots'
      ? 'pattern-dots'
      : settings.backgroundPattern === 'grid'
        ? 'pattern-grid'
        : '';

  return (
    <div
      ref={sheetRef}
      className={`resume-sheet relative bg-white text-slate-800 shadow-[0_12px_40px_rgba(15,23,42,0.12)] ${patternClass}`}
      style={{
        width: `${page.widthMm}mm`,
        minHeight: `${page.heightMm}mm`,
        fontFamily: settings.fontFamily,
        fontSize: `${baseFontPx}px`,
        lineHeight: effectiveLineHeight,
      }}
    >
      {/* Subtle Corner Tint Accent Pattern (clipped independently so shifted sections never clip) */}
      {settings.backgroundPattern === 'accent-wave' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute right-0 top-0 h-56 w-56 rounded-bl-full opacity-[0.07]"
            style={{ backgroundColor: settings.accentColor }}
          />
        </div>
      )}

      {/* Executive Full-Bleed Header Banner */}
      {isExecutive && (
        <div
          className="resume-sheet-banner relative z-10"
          style={{
            backgroundColor: settings.accentColor,
            padding: `${Math.max(10, settings.marginMm)}mm ${Math.max(10, settings.marginMm)}mm ${Math.max(8, settings.marginMm * 0.65)}mm`,
          }}
        >
          <HeaderBlock
            header={doc.header}
            settings={settings}
            templateId={templateId}
            headingFont={headingFont}
          />
        </div>
      )}

      {/* Contemporary Soft Tinted Header Band */}
      {isContemporary && (
        <div
          className="resume-sheet-banner relative z-10 border-b-2"
          style={{
            backgroundColor: `${settings.accentColor}12`,
            borderColor: settings.accentColor,
            padding: `${Math.max(10, settings.marginMm)}mm ${Math.max(10, settings.marginMm)}mm ${Math.max(7, settings.marginMm * 0.55)}mm`,
          }}
        >
          <HeaderBlock
            header={doc.header}
            settings={settings}
            templateId={templateId}
            headingFont={headingFont}
          />
        </div>
      )}

      {/* Main Sheet Padding (screen matches guaranteed print @page margins >= 11mm top/bottom, >= 10mm left/right) */}
      <div
        className="resume-sheet-inner relative z-10"
        style={{
          padding:
            isExecutive || isContemporary
              ? `${Math.max(8, settings.marginMm * 0.65)}mm ${Math.max(10, settings.marginMm)}mm ${Math.max(11, settings.marginMm)}mm`
              : `${Math.max(11, settings.marginMm)}mm ${Math.max(10, settings.marginMm)}mm`,
        }}
      >
        {!isExecutive && !isContemporary && (
            <header
            className={`${isCompact ? 'mb-2.5 pb-1.5' : isRoyal ? 'mb-3 pb-1' : 'mb-3.5 pb-2.5'} ${
              isIvy ? 'border-b-2' : ''
            }`}
            style={
              isIvy
                ? { borderColor: '#0f172a' }
                : isCompact
                  ? { borderBottom: `1.5px solid ${settings.accentColor}55` }
                  : isMinimal || isTech || isRoyal
                    ? undefined
                    : { borderBottom: `2px solid ${settings.accentColor}22` }
            }
          >
            <HeaderBlock
              header={doc.header}
              settings={settings}
              templateId={templateId}
              headingFont={headingFont}
            />
          </header>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragEnd={handleDragEnd}
        >
          {isTwoColumn ? (
            isLeftSidebar ? (
              <div className="grid grid-cols-12 items-start gap-4">
                <div
                  className="col-span-4 rounded-xl p-3"
                  style={{ backgroundColor: `${settings.accentColor}0D` }}
                >
                  <DroppableColumn
                    id="sidebar"
                    sections={sidebarSections}
                    doc={doc}
                    headingFont={headingFont}
                    isIvy={isIvy}
                    isMinimal={isMinimal}
                    isTech={isTech}
                    isCompact={isCompact}
                    isRoyal={isRoyal}
                    gapPx={effectiveGapPx}
                  />
                </div>
                <div className="col-span-8">
                  <DroppableColumn
                    id="main"
                    sections={mainSections}
                    doc={doc}
                    headingFont={headingFont}
                    isIvy={isIvy}
                    isMinimal={isMinimal}
                    isTech={isTech}
                    isCompact={isCompact}
                    isRoyal={isRoyal}
                    gapPx={effectiveGapPx}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-12 items-start gap-4">
                <div className="col-span-8">
                  <DroppableColumn
                    id="main"
                    sections={mainSections}
                    doc={doc}
                    headingFont={headingFont}
                    isIvy={isIvy}
                    isMinimal={isMinimal}
                    isTech={isTech}
                    isCompact={isCompact}
                    isRoyal={isRoyal}
                    gapPx={effectiveGapPx}
                  />
                </div>
                <div
                  className={`col-span-4 ${
                    isExecutive
                      ? 'rounded-xl bg-slate-50/90 p-3'
                      : isContemporary
                        ? 'rounded-xl border border-slate-200 bg-white p-3'
                        : 'border-l border-slate-100 pl-3'
                  }`}
                >
                  <DroppableColumn
                    id="sidebar"
                    sections={sidebarSections}
                    doc={doc}
                    headingFont={headingFont}
                    isIvy={isIvy}
                    isMinimal={isMinimal}
                    isTech={isTech}
                    isCompact={isCompact}
                    isRoyal={isRoyal}
                    gapPx={effectiveGapPx}
                  />
                </div>
              </div>
            )
          ) : (
            <DroppableColumn
              id="single"
              sections={visibleSections}
              doc={doc}
              headingFont={headingFont}
              isIvy={isIvy}
              isMinimal={isMinimal}
              isTech={isTech}
              isCompact={isCompact}
              isRoyal={isRoyal}
              gapPx={effectiveGapPx}
            />
          )}
        </DndContext>
      </div>
    </div>
  );
}
