import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { arrayMove } from '@dnd-kit/sortable';
import { toast } from '../components/common/ToastHost';
import type {
  AtsSnapshot,
  BulletItem,
  CompactItem,
  CustomContactItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ListEntryItem,
  MyTimeSlice,
  ResumeDocument,
  ResumeHeader,
  ResumeSection,
  ResumeSettings,
  SectionColumn,
  SectionType,
  TemplateId,
} from '../types/resume';
import { createBlankResume, createDefaultSection, createSampleResume } from '../data/sampleResumes';
import { TEMPLATES } from '../data/templates';
import { MY_TIME_COLORS } from '../data/designOptions';
import { createId } from '../utils/ids';

const MAX_HISTORY = 30;
const HISTORY_COALESCE_MS = 600;
let lastHistoryPushAt = 0;

function cloneDoc(doc: ResumeDocument): ResumeDocument {
  if (typeof structuredClone === 'function') {
    return structuredClone(doc);
  }
  return JSON.parse(JSON.stringify(doc)) as ResumeDocument;
}

let quotaWarned = false;
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
      quotaWarned = false;
    } catch (err) {
      if (!quotaWarned) {
        quotaWarned = true;
        toast.error(
          err instanceof DOMException && err.name === 'QuotaExceededError'
            ? 'Browser storage is full (try removing large photos or old resumes, then export a JSON backup).'
            : 'Could not save changes to browser storage.',
        );
      }
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

interface ResumeStoreState {
  resumes: ResumeDocument[];
  activeResumeId: string;
  historyPast: ResumeDocument[];
  historyFuture: ResumeDocument[];
  lastSavedAt: string;
  selectedSectionId: string | null;

  // Selection & UI
  setSelectedSection: (sectionId: string | null) => void;

  // History
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Multi-resume CRUD
  createResume: (mode: 'sample' | 'blank', title?: string) => void;
  duplicateResume: (id: string) => void;
  deleteResume: (id: string) => void;
  switchResume: (id: string) => void;
  renameResume: (id: string, title: string) => void;
  importResumeJson: (doc: ResumeDocument) => { ok: boolean; error?: string };

  // Template & settings
  setTemplate: (templateId: TemplateId, applyDefaults?: boolean) => void;
  updateSettings: (patch: Partial<ResumeSettings>) => void;
  updateHeader: (patch: Partial<ResumeHeader>) => void;
  addCustomContact: (label: string, icon: string) => void;
  updateCustomContact: (id: string, patch: Partial<CustomContactItem>) => void;
  removeCustomContact: (id: string) => void;
  updateAtsMeta: (patch: Partial<AtsSnapshot>) => void;

  // Section-level CRUD & DnD
  addSection: (type: SectionType, column?: SectionColumn, customTitle?: string) => void;
  removeSection: (sectionId: string) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  renameSection: (sectionId: string, title: string) => void;
  setSectionColumn: (sectionId: string, column: SectionColumn) => void;
  setSectionColumns: (sectionId: string, columns: 1 | 2) => void;
  moveSection: (activeId: string, overId: string | null, targetColumn?: SectionColumn) => void;

  // Summary
  updateSummary: (sectionId: string, content: string) => void;

  // Experience
  addExperienceItem: (sectionId: string) => void;
  updateExperienceItem: (sectionId: string, itemId: string, patch: Partial<ExperienceItem>) => void;
  removeExperienceItem: (sectionId: string, itemId: string) => void;
  duplicateExperienceItem: (sectionId: string, itemId: string) => void;
  reorderExperienceItems: (sectionId: string, activeId: string, overId: string) => void;

  // Education
  addEducationItem: (sectionId: string) => void;
  updateEducationItem: (sectionId: string, itemId: string, patch: Partial<EducationItem>) => void;
  removeEducationItem: (sectionId: string, itemId: string) => void;
  reorderEducationItems: (sectionId: string, activeId: string, overId: string) => void;

  // Shared bullet helpers for experience / education / list entries
  addBullet: (sectionId: string, itemId: string, afterBulletId?: string) => string | null;
  updateBullet: (sectionId: string, itemId: string, bulletId: string, text: string) => void;
  removeBullet: (sectionId: string, itemId: string, bulletId: string) => void;
  reorderBullets: (sectionId: string, itemId: string, activeId: string, overId: string) => void;

  // Skills
  addSkillGroup: (sectionId: string) => void;
  updateSkillGroupCategory: (sectionId: string, groupId: string, category: string) => void;
  removeSkillGroup: (sectionId: string, groupId: string) => void;
  reorderSkillGroup: (sectionId: string, fromIdx: number, toIdx: number) => void;
  addSkill: (sectionId: string, groupId: string, skill: string) => void;
  removeSkill: (sectionId: string, groupId: string, skillIdx: number) => void;
  renameSkill: (sectionId: string, groupId: string, skillIdx: number, value: string) => void;
  reorderSkill: (sectionId: string, groupId: string, fromIdx: number, toIdx: number) => void;
  setSkillGroupSkills: (sectionId: string, groupId: string, skills: string[]) => void;
  moveSkillBetweenGroups: (
    sectionId: string,
    fromGroupId: string,
    fromIdx: number,
    toGroupId: string,
    toIdx?: number,
  ) => void;

  // Generic list entries (projects, certs, awards, publications, volunteering, custom)
  addListEntry: (sectionId: string) => void;
  updateListEntry: (sectionId: string, itemId: string, patch: Partial<ListEntryItem>) => void;
  removeListEntry: (sectionId: string, itemId: string) => void;
  reorderListEntries: (sectionId: string, activeId: string, overId: string) => void;

  // Languages
  addLanguage: (sectionId: string) => void;
  updateLanguage: (sectionId: string, itemId: string, patch: Partial<LanguageItem>) => void;
  removeLanguage: (sectionId: string, itemId: string) => void;

  // Compact items (strengths, achievements)
  addCompactItem: (sectionId: string) => void;
  updateCompactItem: (sectionId: string, itemId: string, patch: Partial<CompactItem>) => void;
  removeCompactItem: (sectionId: string, itemId: string) => void;
  reorderCompactItems: (sectionId: string, activeId: string, overId: string) => void;

  // My Time
  addMyTimeSlice: (sectionId: string) => void;
  updateMyTimeSlice: (sectionId: string, sliceId: string, patch: Partial<MyTimeSlice>) => void;
  removeMyTimeSlice: (sectionId: string, sliceId: string) => void;
}

const initialSample = createSampleResume();

function applyMutation(
  state: ResumeStoreState,
  mutator: (doc: ResumeDocument) => void,
  recordHistory = true,
): Partial<ResumeStoreState> {
  const idx = state.resumes.findIndex((r) => r.id === state.activeResumeId);
  if (idx === -1) return {};

  const updated = cloneDoc(state.resumes[idx]);
  mutator(updated);
  updated.updatedAt = new Date().toISOString();

  const resumes = [...state.resumes];
  resumes[idx] = updated;

  // Coalesce rapid consecutive edits (e.g., slider drags) into a single undo snapshot
  let historyPast = state.historyPast;
  if (recordHistory) {
    const nowMs = Date.now();
    const shouldPushSnapshot =
      state.historyPast.length === 0 || nowMs - lastHistoryPushAt > HISTORY_COALESCE_MS;
    if (shouldPushSnapshot) {
      const previous = cloneDoc(state.resumes[idx]);
      historyPast = [...state.historyPast.slice(-(MAX_HISTORY - 1)), previous];
    }
    lastHistoryPushAt = nowMs;
  }

  return {
    resumes,
    historyPast,
    historyFuture: recordHistory ? [] : state.historyFuture,
    lastSavedAt: updated.updatedAt,
  };
}

function getBulletContainer(section: ResumeSection, itemId: string): BulletItem[] | null {
  if (section.type === 'experience') {
    return section.items.find((i) => i.id === itemId)?.bullets ?? null;
  }
  if (section.type === 'education') {
    return section.items.find((i) => i.id === itemId)?.highlights ?? null;
  }
  if (
    section.type === 'projects' ||
    section.type === 'certifications' ||
    section.type === 'awards' ||
    section.type === 'publications' ||
    section.type === 'volunteering' ||
    section.type === 'custom'
  ) {
    return section.items.find((i) => i.id === itemId)?.bullets ?? null;
  }
  return null;
}

export const useResumeStore = create<ResumeStoreState>()(
  persist(
    (set, get) => ({
      resumes: [initialSample],
      activeResumeId: initialSample.id,
      historyPast: [],
      historyFuture: [],
      lastSavedAt: initialSample.updatedAt,
      selectedSectionId: null,

      setSelectedSection: (sectionId) => set({ selectedSectionId: sectionId }),

      undo: () =>
        set((state) => {
          if (state.historyPast.length === 0) return {};
          const idx = state.resumes.findIndex((r) => r.id === state.activeResumeId);
          if (idx === -1) return {};
          const current = cloneDoc(state.resumes[idx]);
          const previous = state.historyPast[state.historyPast.length - 1];
          const resumes = [...state.resumes];
          resumes[idx] = { ...previous, updatedAt: new Date().toISOString() };
          return {
            resumes,
            historyPast: state.historyPast.slice(0, -1),
            historyFuture: [current, ...state.historyFuture.slice(0, MAX_HISTORY - 1)],
            lastSavedAt: resumes[idx].updatedAt,
          };
        }),

      redo: () =>
        set((state) => {
          if (state.historyFuture.length === 0) return {};
          const idx = state.resumes.findIndex((r) => r.id === state.activeResumeId);
          if (idx === -1) return {};
          const current = cloneDoc(state.resumes[idx]);
          const next = state.historyFuture[0];
          const resumes = [...state.resumes];
          resumes[idx] = { ...next, updatedAt: new Date().toISOString() };
          return {
            resumes,
            historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), current],
            historyFuture: state.historyFuture.slice(1),
            lastSavedAt: resumes[idx].updatedAt,
          };
        }),

      canUndo: () => get().historyPast.length > 0,
      canRedo: () => get().historyFuture.length > 0,

      createResume: (mode, title) =>
        set((state) => {
          const doc =
            mode === 'sample'
              ? { ...createSampleResume(), ...(title ? { title } : {}) }
              : createBlankResume(title);
          return {
            resumes: [doc, ...state.resumes],
            activeResumeId: doc.id,
            historyPast: [],
            historyFuture: [],
            lastSavedAt: doc.updatedAt,
            selectedSectionId: null,
          };
        }),

      duplicateResume: (id) =>
        set((state) => {
          const src = state.resumes.find((r) => r.id === id);
          if (!src) return {};
          const now = new Date().toISOString();
          const copy = cloneDoc(src);
          copy.id = createId('res');
          copy.title = `${src.title} (Copy)`;
          copy.createdAt = now;
          copy.updatedAt = now;
          return {
            resumes: [copy, ...state.resumes],
            activeResumeId: copy.id,
            historyPast: [],
            historyFuture: [],
            lastSavedAt: now,
            selectedSectionId: null,
          };
        }),

      deleteResume: (id) =>
        set((state) => {
          if (state.resumes.length <= 1) return {};
          const remaining = state.resumes.filter((r) => r.id !== id);
          const nextActive =
            state.activeResumeId === id ? remaining[0].id : state.activeResumeId;
          return {
            resumes: remaining,
            activeResumeId: nextActive,
            historyPast: state.activeResumeId === id ? [] : state.historyPast,
            historyFuture: state.activeResumeId === id ? [] : state.historyFuture,
            selectedSectionId: null,
          };
        }),

      switchResume: (id) =>
        set((state) => {
          if (!state.resumes.some((r) => r.id === id)) return {};
          return {
            activeResumeId: id,
            historyPast: [],
            historyFuture: [],
            selectedSectionId: null,
          };
        }),

      renameResume: (id, title) =>
        set((state) => {
          const resumes = state.resumes.map((r) =>
            r.id === id ? { ...r, title, updatedAt: new Date().toISOString() } : r,
          );
          return { resumes, lastSavedAt: new Date().toISOString() };
        }),

      importResumeJson: (doc) => {
        if (!doc || !doc.header || !Array.isArray(doc.sections) || !doc.settings) {
          return { ok: false, error: 'Invalid resume JSON format.' };
        }
        const now = new Date().toISOString();
        const imported: ResumeDocument = {
          ...cloneDoc(doc),
          id: createId('res'),
          title: doc.title ? `${doc.title} (Imported)` : 'Imported Resume',
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          resumes: [imported, ...state.resumes],
          activeResumeId: imported.id,
          historyPast: [],
          historyFuture: [],
          lastSavedAt: now,
          selectedSectionId: null,
        }));
        return { ok: true };
      },

      setTemplate: (templateId, applyDefaults = false) =>
        set((state) =>
          applyMutation(state, (doc) => {
            doc.templateId = templateId;
            if (applyDefaults) {
              const def = TEMPLATES.find((t) => t.id === templateId);
              if (def) {
                doc.settings.accentColor = def.defaultAccent;
                doc.settings.fontFamily = def.defaultFont;
                doc.settings.headingFontFamily = def.defaultHeadingFont;
              }
            }
          }),
        ),

      updateSettings: (patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            doc.settings = { ...doc.settings, ...patch };
          }),
        ),

      updateHeader: (patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            doc.header = { ...doc.header, ...patch };
          }),
        ),

      addCustomContact: (label, icon) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const list = doc.header.customContacts || [];
            list.push({
              id: createId('cnt'),
              label: label.trim() || 'Custom',
              value: '',
              icon: icon || 'link',
              show: true,
              showIcon: true,
            });
            doc.header.customContacts = list;
          }),
        ),

      updateCustomContact: (id, patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const item = doc.header.customContacts?.find((c) => c.id === id);
            if (item) Object.assign(item, patch);
          }),
        ),

      removeCustomContact: (id) =>
        set((state) =>
          applyMutation(state, (doc) => {
            if (!doc.header.customContacts) return;
            doc.header.customContacts = doc.header.customContacts.filter((c) => c.id !== id);
          }),
        ),

      updateAtsMeta: (patch) =>
        set((state) =>
          applyMutation(
            state,
            (doc) => {
              doc.atsMeta = { ...(doc.atsMeta || {}), ...patch };
            },
            false,
          ),
        ),

      addSection: (type, column = 'main', customTitle) =>
        set((state) => {
          let createdId: string | null = null;
          const next = applyMutation(state, (doc) => {
            const sec = createDefaultSection(type, column, customTitle);
            createdId = sec.id;
            doc.sections.push(sec);
          });
          return { ...next, selectedSectionId: createdId };
        }),

      removeSection: (sectionId) =>
        set((state) => ({
          ...applyMutation(state, (doc) => {
            doc.sections = doc.sections.filter((s) => s.id !== sectionId);
          }),
          selectedSectionId:
            state.selectedSectionId === sectionId ? null : state.selectedSectionId,
        })),

      toggleSectionVisibility: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec) sec.visible = !sec.visible;
          }),
        ),

      renameSection: (sectionId, title) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec) sec.title = title;
          }),
        ),

      setSectionColumn: (sectionId, column) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec) sec.column = column;
          }),
        ),

      setSectionColumns: (sectionId, columns) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec) sec.columns = columns;
          }),
        ),

      moveSection: (activeId, overId, targetColumn) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const activeIndex = doc.sections.findIndex((s) => s.id === activeId);
            if (activeIndex === -1) return;

            if (targetColumn && (!overId || overId === activeId)) {
              doc.sections[activeIndex].column = targetColumn;
              return;
            }
            if (!overId || activeId === overId) return;

            const overIndex = doc.sections.findIndex((s) => s.id === overId);
            if (overIndex === -1) {
              if (targetColumn) {
                const [moved] = doc.sections.splice(activeIndex, 1);
                moved.column = targetColumn;
                doc.sections.push(moved);
              }
              return;
            }

            const newColumn = targetColumn ?? doc.sections[overIndex].column;
            doc.sections[activeIndex].column = newColumn;
            doc.sections = arrayMove(doc.sections, activeIndex, overIndex);
          }),
        ),

      updateSummary: (sectionId, content) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'summary') sec.content = content;
          }),
        ),

      addExperienceItem: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'experience') {
              sec.items.unshift({
                id: createId('exp'),
                role: 'New Role Title',
                company: 'Company Name',
                location: 'City, State',
                startDate: '2024-01',
                endDate: '',
                current: true,
                bullets: [
                  { id: createId('b'), text: 'Describe your key achievement with measurable impact.' },
                ],
              });
            }
          }),
        ),

      updateExperienceItem: (sectionId, itemId, patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'experience') {
              const item = sec.items.find((i) => i.id === itemId);
              if (item) Object.assign(item, patch);
            }
          }),
        ),

      removeExperienceItem: (sectionId, itemId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'experience') {
              sec.items = sec.items.filter((i) => i.id !== itemId);
            }
          }),
        ),

      duplicateExperienceItem: (sectionId, itemId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'experience') {
              const idx = sec.items.findIndex((i) => i.id === itemId);
              if (idx === -1) return;
              const copy: ExperienceItem = JSON.parse(JSON.stringify(sec.items[idx]));
              copy.id = createId('exp');
              copy.bullets = copy.bullets.map((b) => ({ ...b, id: createId('b') }));
              sec.items.splice(idx + 1, 0, copy);
            }
          }),
        ),

      reorderExperienceItems: (sectionId, activeId, overId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'experience') {
              const oldIndex = sec.items.findIndex((i) => i.id === activeId);
              const newIndex = sec.items.findIndex((i) => i.id === overId);
              if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                sec.items = arrayMove(sec.items, oldIndex, newIndex);
              }
            }
          }),
        ),

      addEducationItem: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'education') {
              sec.items.push({
                id: createId('edu'),
                degree: 'Degree / Program',
                school: 'University Name',
                location: 'City',
                startDate: '2019-08',
                endDate: '2023-05',
                current: false,
                gpa: '',
                highlights: [],
              });
            }
          }),
        ),

      updateEducationItem: (sectionId, itemId, patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'education') {
              const item = sec.items.find((i) => i.id === itemId);
              if (item) Object.assign(item, patch);
            }
          }),
        ),

      removeEducationItem: (sectionId, itemId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'education') {
              sec.items = sec.items.filter((i) => i.id !== itemId);
            }
          }),
        ),

      reorderEducationItems: (sectionId, activeId, overId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'education') {
              const oldIndex = sec.items.findIndex((i) => i.id === activeId);
              const newIndex = sec.items.findIndex((i) => i.id === overId);
              if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                sec.items = arrayMove(sec.items, oldIndex, newIndex);
              }
            }
          }),
        ),

      addBullet: (sectionId, itemId, afterBulletId) => {
        const newId = createId('b');
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (!sec) return;
            const list = getBulletContainer(sec, itemId);
            if (!list) return;
            const newBullet: BulletItem = { id: newId, text: '' };
            if (afterBulletId) {
              const idx = list.findIndex((b) => b.id === afterBulletId);
              if (idx !== -1) {
                list.splice(idx + 1, 0, newBullet);
                return;
              }
            }
            list.push(newBullet);
          }),
        );
        return newId;
      },

      updateBullet: (sectionId, itemId, bulletId, text) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (!sec) return;
            const list = getBulletContainer(sec, itemId);
            const bullet = list?.find((b) => b.id === bulletId);
            if (bullet) bullet.text = text;
          }),
        ),

      removeBullet: (sectionId, itemId, bulletId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (!sec) return;
            const list = getBulletContainer(sec, itemId);
            if (!list) return;
            const idx = list.findIndex((b) => b.id === bulletId);
            if (idx !== -1) list.splice(idx, 1);
          }),
        ),

      reorderBullets: (sectionId, itemId, activeId, overId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (!sec) return;
            const list = getBulletContainer(sec, itemId);
            if (!list) return;
            const oldIndex = list.findIndex((b) => b.id === activeId);
            const newIndex = list.findIndex((b) => b.id === overId);
            if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
              const reordered = arrayMove(list, oldIndex, newIndex);
              list.splice(0, list.length, ...reordered);
            }
          }),
        ),

      addSkillGroup: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              sec.groups.push({
                id: createId('sg'),
                category: 'New Category',
                skills: ['Skill'],
              });
            }
          }),
        ),

      updateSkillGroupCategory: (sectionId, groupId, category) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              const grp = sec.groups.find((g) => g.id === groupId);
              if (grp) grp.category = category;
            }
          }),
        ),

      removeSkillGroup: (sectionId, groupId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              sec.groups = sec.groups.filter((g) => g.id !== groupId);
            }
          }),
        ),

      reorderSkillGroup: (sectionId, fromIdx, toIdx) =>
        set((state) =>
          applyMutation(state, (doc) => {
            if (fromIdx === toIdx) return;
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              if (fromIdx < 0 || toIdx < 0 || fromIdx >= sec.groups.length || toIdx >= sec.groups.length) return;
              sec.groups = arrayMove(sec.groups, fromIdx, toIdx);
            }
          }),
        ),

      addSkill: (sectionId, groupId, skill) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const parts = skill
              .split(',')
              .map((p) => p.trim())
              .filter(Boolean);
            if (parts.length === 0) return;
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              const grp = sec.groups.find((g) => g.id === groupId);
              if (grp) grp.skills.push(...parts);
            }
          }),
        ),

      removeSkill: (sectionId, groupId, skillIdx) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              const grp = sec.groups.find((g) => g.id === groupId);
              if (grp) grp.skills.splice(skillIdx, 1);
            }
          }),
        ),

      renameSkill: (sectionId, groupId, skillIdx, value) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              const grp = sec.groups.find((g) => g.id === groupId);
              if (!grp || grp.skills[skillIdx] === undefined) return;
              const parts = value
                .split(',')
                .map((p) => p.trim())
                .filter(Boolean);
              if (parts.length === 0) {
                grp.skills.splice(skillIdx, 1);
              } else {
                grp.skills.splice(skillIdx, 1, ...parts);
              }
            }
          }),
        ),

      reorderSkill: (sectionId, groupId, fromIdx, toIdx) =>
        set((state) =>
          applyMutation(state, (doc) => {
            if (fromIdx === toIdx) return;
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              const grp = sec.groups.find((g) => g.id === groupId);
              if (!grp) return;
              if (fromIdx < 0 || toIdx < 0 || fromIdx >= grp.skills.length || toIdx >= grp.skills.length) return;
              grp.skills = arrayMove(grp.skills, fromIdx, toIdx);
            }
          }),
        ),

      setSkillGroupSkills: (sectionId, groupId, skills) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'skills') {
              const grp = sec.groups.find((g) => g.id === groupId);
              if (grp) grp.skills = skills;
            }
          }),
        ),

      moveSkillBetweenGroups: (sectionId, fromGroupId, fromIdx, toGroupId, toIdx) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (!sec || sec.type !== 'skills') return;
            const fromGrp = sec.groups.find((g) => g.id === fromGroupId);
            const toGrp = sec.groups.find((g) => g.id === toGroupId);
            if (!fromGrp || !toGrp || fromGrp.skills[fromIdx] === undefined) return;
            const [moved] = fromGrp.skills.splice(fromIdx, 1);
            if (toIdx !== undefined && toIdx >= 0 && toIdx <= toGrp.skills.length) {
              toGrp.skills.splice(toIdx, 0, moved);
            } else {
              toGrp.skills.push(moved);
            }
          }),
        ),

      addListEntry: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (
              sec &&
              (sec.type === 'projects' ||
                sec.type === 'certifications' ||
                sec.type === 'awards' ||
                sec.type === 'publications' ||
                sec.type === 'volunteering' ||
                sec.type === 'custom')
            ) {
              sec.items.push({
                id: createId('item'),
                title: 'New Entry',
                subtitle: 'Organization / Tech',
                date: '2025-01',
                link: '',
                description: 'Brief summary of this entry.',
                bullets: [],
              });
            }
          }),
        ),

      updateListEntry: (sectionId, itemId, patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (
              sec &&
              (sec.type === 'projects' ||
                sec.type === 'certifications' ||
                sec.type === 'awards' ||
                sec.type === 'publications' ||
                sec.type === 'volunteering' ||
                sec.type === 'custom')
            ) {
              const item = sec.items.find((i) => i.id === itemId);
              if (item) Object.assign(item, patch);
            }
          }),
        ),

      removeListEntry: (sectionId, itemId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (
              sec &&
              (sec.type === 'projects' ||
                sec.type === 'certifications' ||
                sec.type === 'awards' ||
                sec.type === 'publications' ||
                sec.type === 'volunteering' ||
                sec.type === 'custom')
            ) {
              sec.items = sec.items.filter((i) => i.id !== itemId);
            }
          }),
        ),

      reorderListEntries: (sectionId, activeId, overId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (
              sec &&
              (sec.type === 'projects' ||
                sec.type === 'certifications' ||
                sec.type === 'awards' ||
                sec.type === 'publications' ||
                sec.type === 'volunteering' ||
                sec.type === 'custom')
            ) {
              const oldIndex = sec.items.findIndex((i) => i.id === activeId);
              const newIndex = sec.items.findIndex((i) => i.id === overId);
              if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                sec.items = arrayMove(sec.items, oldIndex, newIndex);
              }
            }
          }),
        ),

      addLanguage: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'languages') {
              sec.items.push({
                id: createId('lang'),
                name: 'Language',
                level: 'Proficient',
                rating: 3,
              });
            }
          }),
        ),

      updateLanguage: (sectionId, itemId, patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'languages') {
              const item = sec.items.find((i) => i.id === itemId);
              if (item) Object.assign(item, patch);
            }
          }),
        ),

      removeLanguage: (sectionId, itemId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'languages') {
              sec.items = sec.items.filter((i) => i.id !== itemId);
            }
          }),
        ),

      addCompactItem: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && (sec.type === 'strengths' || sec.type === 'achievements')) {
              sec.items.push({
                id: createId('cmp'),
                title: 'Highlight Title',
                description: 'Concise impact statement.',
              });
            }
          }),
        ),

      updateCompactItem: (sectionId, itemId, patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && (sec.type === 'strengths' || sec.type === 'achievements')) {
              const item = sec.items.find((i) => i.id === itemId);
              if (item) Object.assign(item, patch);
            }
          }),
        ),

      removeCompactItem: (sectionId, itemId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && (sec.type === 'strengths' || sec.type === 'achievements')) {
              sec.items = sec.items.filter((i) => i.id !== itemId);
            }
          }),
        ),

      reorderCompactItems: (sectionId, activeId, overId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && (sec.type === 'strengths' || sec.type === 'achievements')) {
              const oldIndex = sec.items.findIndex((i) => i.id === activeId);
              const newIndex = sec.items.findIndex((i) => i.id === overId);
              if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                sec.items = arrayMove(sec.items, oldIndex, newIndex);
              }
            }
          }),
        ),

      addMyTimeSlice: (sectionId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'my_time') {
              const color = MY_TIME_COLORS[sec.items.length % MY_TIME_COLORS.length];
              sec.items.push({
                id: createId('mt'),
                label: 'New Activity',
                hours: 15,
                color,
              });
            }
          }),
        ),

      updateMyTimeSlice: (sectionId, sliceId, patch) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'my_time') {
              const slice = sec.items.find((i) => i.id === sliceId);
              if (slice) Object.assign(slice, patch);
            }
          }),
        ),

      removeMyTimeSlice: (sectionId, sliceId) =>
        set((state) =>
          applyMutation(state, (doc) => {
            const sec = doc.sections.find((s) => s.id === sectionId);
            if (sec && sec.type === 'my_time') {
              sec.items = sec.items.filter((i) => i.id !== sliceId);
            }
          }),
        ),
    }),
    {
      name: 'resumeforge-studio-v1',
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        resumes: state.resumes,
        activeResumeId: state.activeResumeId,
        lastSavedAt: state.lastSavedAt,
      }),
      migrate: (persistedState: unknown) => {
        if (
          !persistedState ||
          typeof persistedState !== 'object' ||
          !Array.isArray((persistedState as { resumes?: unknown }).resumes) ||
          (persistedState as { resumes: ResumeDocument[] }).resumes.length === 0
        ) {
          const fresh = createSampleResume();
          return {
            resumes: [fresh],
            activeResumeId: fresh.id,
            lastSavedAt: fresh.updatedAt,
          };
        }
        return persistedState as {
          resumes: ResumeDocument[];
          activeResumeId: string;
          lastSavedAt: string;
        };
      },
    },
  ),
);

export function useActiveResume(): ResumeDocument {
  return useResumeStore(
    (s) => s.resumes.find((r) => r.id === s.activeResumeId) ?? s.resumes[0],
  );
}
