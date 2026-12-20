import { useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import {
  ACCENT_PALETTES,
  BACKGROUND_PATTERNS,
  DATE_FORMATS,
  FONT_OPTIONS,
  SKILLS_DISPLAY_MODES,
} from '../../data/designOptions';
import {
  CONTACT_FIELD_LIST,
  CONTACT_ICON_OPTIONS,
  getBuiltInContactIconId,
  getContactIconComponent,
  isContactFieldVisible,
  isContactIconVisible,
} from '../../utils/contactFields';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { toast } from '../common/ToastHost';

function IconPickerGrid({
  selectedIconId,
  onPick,
}: {
  selectedIconId: string;
  onPick: (iconId: string) => void;
}) {
  return (
    <div className="mt-2 grid grid-cols-6 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1.5">
      {CONTACT_ICON_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = selectedIconId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onPick(opt.id)}
            title={opt.label}
            aria-label={`Choose ${opt.label} icon`}
            className={`flex h-7 w-full items-center justify-center rounded-md border transition ${
              active
                ? 'border-teal-500 bg-teal-50 text-teal-700'
                : 'border-transparent bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/50 px-3 py-2">
      <div>
        <div className="text-xs font-medium text-slate-800">{label}</div>
        {description && (
          <div className="text-[10px] text-slate-500">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
          checked ? 'bg-teal-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}

export function DesignPanel() {
  const resume = useActiveResume();
  const updateSettings = useResumeStore((s) => s.updateSettings);
  const updateHeader = useResumeStore((s) => s.updateHeader);
  const addCustomContact = useResumeStore((s) => s.addCustomContact);
  const updateCustomContact = useResumeStore((s) => s.updateCustomContact);
  const removeCustomContact = useResumeStore((s) => s.removeCustomContact);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [openIconPickerId, setOpenIconPickerId] = useState<string | null>(null);
  const [addingContact, setAddingContact] = useState(false);
  const [newContactLabel, setNewContactLabel] = useState('');
  const [newContactIcon, setNewContactIcon] = useState('link');
  const { settings, header } = resume;

  const handleCreateCustomContact = () => {
    const clean = newContactLabel.trim();
    if (!clean) return;
    addCustomContact(clean, newContactIcon);
    setNewContactLabel('');
    setNewContactIcon('link');
    setAddingContact(false);
    toast.success(`Added "${clean}" contact field — edit its text directly on the header.`);
  };

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Please choose an image under 2 MB to keep browser storage fast.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateHeader({ photoDataUrl: reader.result });
        updateSettings({ showPhoto: true });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-sm font-bold text-slate-900">Design & Font</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Fine-tune typography, spacing, colors, and formatting rules.
        </p>
      </div>

      {/* Accent Color */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Accent Color
          </label>
          <span className="font-mono text-[10px] uppercase text-slate-500">
            {settings.accentColor}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_PALETTES.map((c) => {
            const active =
              settings.accentColor.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                onClick={() => updateSettings({ accentColor: c.hex })}
                title={c.name}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  active
                    ? 'scale-110 border-slate-900 ring-2 ring-slate-200'
                    : 'border-white shadow-sm hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
          <label
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dashed border-slate-300 bg-white text-[10px] font-bold text-slate-500 hover:border-slate-500"
            title="Pick custom hex color"
          >
            +
            <input
              type="color"
              value={settings.accentColor}
              onChange={(e) => updateSettings({ accentColor: e.target.value })}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Font Family */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Font Family
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {FONT_OPTIONS.map((font) => {
            const active = settings.fontFamily === font.family;
            return (
              <button
                key={font.id}
                onClick={() =>
                  updateSettings({
                    fontFamily: font.family,
                    headingFontFamily: undefined,
                  })
                }
                style={{ fontFamily: font.family }}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                  active
                    ? 'border-teal-500 bg-teal-50/70 font-semibold text-teal-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="truncate">{font.label}</div>
                <div className="text-[10px] font-sans text-slate-400">
                  {font.category}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sliders: Size, Line Height, Margins, Section Spacing */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Font Size</span>
            <span className="font-mono text-[11px] text-slate-500">
              {Math.round(settings.fontSizeScale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.85}
            max={1.2}
            step={0.02}
            value={settings.fontSizeScale}
            onChange={(e) =>
              updateSettings({ fontSizeScale: parseFloat(e.target.value) })
            }
            className="w-full accent-teal-600"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Line Height</span>
            <span className="font-mono text-[11px] text-slate-500">
              {settings.lineHeight.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={1.2}
            max={1.75}
            step={0.05}
            value={settings.lineHeight}
            onChange={(e) =>
              updateSettings({ lineHeight: parseFloat(e.target.value) })
            }
            className="w-full accent-teal-600"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Page Margins</span>
            <span className="font-mono text-[11px] text-slate-500">
              {settings.marginMm} mm
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={24}
            step={1}
            value={settings.marginMm}
            onChange={(e) =>
              updateSettings({ marginMm: parseInt(e.target.value, 10) })
            }
            className="w-full accent-teal-600"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Section Spacing</span>
            <span className="font-mono text-[11px] text-slate-500">
              {settings.sectionGapPx} px
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={28}
            step={2}
            value={settings.sectionGapPx}
            onChange={(e) =>
              updateSettings({ sectionGapPx: parseInt(e.target.value, 10) })
            }
            className="w-full accent-teal-600"
          />
        </div>
      </div>

      {/* Date Format */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Date Format
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {DATE_FORMATS.map((df) => {
            const active = settings.dateFormat === df.value;
            return (
              <button
                key={df.value}
                onClick={() => updateSettings({ dateFormat: df.value })}
                className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                  active
                    ? 'border-teal-500 bg-teal-50/70 font-semibold text-teal-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <div>{df.example}</div>
                <div className="text-[10px] text-slate-400">{df.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Skills Display Mode */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Skills Display
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {SKILLS_DISPLAY_MODES.map((m) => {
            const active = settings.skillsDisplayMode === m.value;
            return (
              <button
                key={m.value}
                onClick={() => updateSettings({ skillsDisplayMode: m.value })}
                className={`rounded-lg border px-2 py-1.5 text-center text-[11px] font-medium transition ${
                  active
                    ? 'border-teal-500 bg-teal-50/70 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Background Pattern */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Background Pattern
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {BACKGROUND_PATTERNS.map((bp) => {
            const active = settings.backgroundPattern === bp.value;
            return (
              <button
                key={bp.value}
                onClick={() => updateSettings({ backgroundPattern: bp.value })}
                className={`rounded-lg border px-1.5 py-1.5 text-center text-[10px] font-medium transition ${
                  active
                    ? 'border-teal-500 bg-teal-50/70 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {bp.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Profile Photo */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Profile Photo
        </label>
        <div className="flex items-center gap-2">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
          />
          <button
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ImagePlus className="h-3.5 w-3.5 text-teal-600" />
            {header.photoDataUrl ? 'Replace Photo' : 'Upload Photo'}
          </button>
          {header.photoDataUrl && (
            <button
              onClick={() => {
                updateHeader({ photoDataUrl: undefined });
                updateSettings({ showPhoto: false });
              }}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              title="Remove photo"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Contact Details & Per-Field Icon Picker/Toggles (values edited directly on the template) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Contact Details
          </label>
          <span className="text-[10px] text-slate-400">Click icon to change</span>
        </div>
        <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-2">
          {CONTACT_FIELD_LIST.map((field) => {
            const iconId = getBuiltInContactIconId(field.key, settings);
            const Icon = getContactIconComponent(iconId);
            const fieldShown = isContactFieldVisible(field.key, header, settings);
            const iconShown = isContactIconVisible(field.key, settings);
            const pickerOpen = openIconPickerId === `builtin:${field.key}`;
            const updateField = (patch: { show?: boolean; showIcon?: boolean; icon?: string }) => {
              const prev = settings.contactFields || {};
              updateSettings({
                contactFields: {
                  ...prev,
                  [field.key]: { ...prev[field.key], ...patch },
                },
              });
            };

            return (
              <div
                key={field.key}
                className={`rounded-lg border px-2 py-1.5 transition ${
                  fieldShown
                    ? 'border-slate-200 bg-white'
                    : 'border-dashed border-slate-200 bg-slate-50/70 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenIconPickerId(pickerOpen ? null : `builtin:${field.key}`)
                      }
                      title="Pick icon from library"
                      aria-label={`Change icon for ${field.label}`}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                        pickerOpen
                          ? 'border-teal-500 bg-teal-50 text-teal-700'
                          : 'border-slate-200 bg-slate-50 hover:border-teal-300 hover:bg-teal-50/60'
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 ${
                          fieldShown && iconShown ? 'text-teal-600' : 'text-slate-400'
                        }`}
                      />
                    </button>
                    <span className="truncate text-xs font-medium text-slate-800">
                      {field.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!fieldShown}
                      onClick={() => {
                        if (!settings.showIcons) {
                          updateSettings({ showIcons: true });
                          updateField({ showIcon: true });
                        } else {
                          updateField({ showIcon: !iconShown });
                        }
                      }}
                      title={
                        !fieldShown
                          ? 'Enable field to toggle its icon'
                          : iconShown
                            ? `Hide ${field.label} icon`
                            : `Show ${field.label} icon`
                      }
                      aria-label={`${iconShown ? 'Hide' : 'Show'} ${field.label} icon`}
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold transition disabled:opacity-35 ${
                        iconShown && fieldShown
                          ? 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
                          : 'border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                      }`}
                    >
                      Icon
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={fieldShown}
                      aria-label={`${fieldShown ? 'Hide' : 'Show'} ${field.label}`}
                      onClick={() => updateField({ show: !fieldShown })}
                      className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition ${
                        fieldShown ? 'bg-teal-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition ${
                          fieldShown ? 'translate-x-4' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {pickerOpen && (
                  <IconPickerGrid
                    selectedIconId={iconId}
                    onPick={(nextIconId) => {
                      updateField({ icon: nextIconId, showIcon: true });
                      if (!settings.showIcons) updateSettings({ showIcons: true });
                      setOpenIconPickerId(null);
                    }}
                  />
                )}
              </div>
            );
          })}

          {/* Custom Contact Fields */}
          {(header.customContacts || []).map((item) => {
            const Icon = getContactIconComponent(item.icon);
            const iconShown = settings.showIcons && item.showIcon;
            const pickerOpen = openIconPickerId === `custom:${item.id}`;

            return (
              <div
                key={item.id}
                className={`rounded-lg border px-2 py-1.5 transition ${
                  item.show
                    ? 'border-slate-200 bg-white'
                    : 'border-dashed border-slate-200 bg-slate-50/70 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenIconPickerId(pickerOpen ? null : `custom:${item.id}`)
                      }
                      title="Pick icon from library"
                      aria-label={`Change icon for ${item.label}`}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                        pickerOpen
                          ? 'border-teal-500 bg-teal-50 text-teal-700'
                          : 'border-slate-200 bg-slate-50 hover:border-teal-300 hover:bg-teal-50/60'
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 ${
                          item.show && iconShown ? 'text-teal-600' : 'text-slate-400'
                        }`}
                      />
                    </button>
                    <span className="truncate text-xs font-medium text-slate-800">
                      {item.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={!item.show}
                      onClick={() => {
                        if (!settings.showIcons) {
                          updateSettings({ showIcons: true });
                          updateCustomContact(item.id, { showIcon: true });
                        } else {
                          updateCustomContact(item.id, { showIcon: !item.showIcon });
                        }
                      }}
                      aria-label={`${iconShown ? 'Hide' : 'Show'} ${item.label} icon`}
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold transition disabled:opacity-35 ${
                        iconShown && item.show
                          ? 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
                          : 'border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                      }`}
                    >
                      Icon
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.show}
                      aria-label={`${item.show ? 'Hide' : 'Show'} ${item.label}`}
                      onClick={() => updateCustomContact(item.id, { show: !item.show })}
                      className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition ${
                        item.show ? 'bg-teal-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition ${
                          item.show ? 'translate-x-4' : 'translate-x-1'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeCustomContact(item.id)}
                      aria-label={`Remove ${item.label} contact field`}
                      title="Remove custom contact field"
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {pickerOpen && (
                  <IconPickerGrid
                    selectedIconId={item.icon}
                    onPick={(nextIconId) => {
                      updateCustomContact(item.id, { icon: nextIconId, showIcon: true });
                      if (!settings.showIcons) updateSettings({ showIcons: true });
                      setOpenIconPickerId(null);
                    }}
                  />
                )}
              </div>
            );
          })}

          {/* Add New Contact Field */}
          {addingContact ? (
            <div className="rounded-lg border border-teal-200 bg-teal-50/40 p-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-800">
                New Contact Field
              </div>
              <input
                autoFocus
                type="text"
                value={newContactLabel}
                onChange={(e) => setNewContactLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateCustomContact();
                  } else if (e.key === 'Escape') {
                    setAddingContact(false);
                  }
                }}
                placeholder="e.g., X / Twitter, Portfolio, Visa Status"
                className="mt-1.5 w-full rounded-md border border-teal-200 bg-white px-2 py-1 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
              />
              <IconPickerGrid
                selectedIconId={newContactIcon}
                onPick={setNewContactIcon}
              />
              <div className="mt-2 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAddingContact(false);
                    setNewContactLabel('');
                  }}
                  className="rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateCustomContact}
                  disabled={!newContactLabel.trim()}
                  className="rounded-md bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700 disabled:opacity-40"
                >
                  Add Field
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingContact(true)}
              className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-teal-400 hover:bg-teal-50/40 hover:text-teal-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Contact Field
            </button>
          )}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Display Options
        </label>
        <div className="space-y-1.5">
          <ToggleRow
            label="All Contact Icons"
            description="Master switch for contact icons"
            checked={settings.showIcons}
            onChange={(v) => updateSettings({ showIcons: v })}
          />
          <ToggleRow
            label="Achievement Icons"
            description="Show/hide icons in Achievements & Strengths"
            checked={settings.showAchievementIcons !== false}
            onChange={(v) => updateSettings({ showAchievementIcons: v })}
          />
          <ToggleRow
            label="Section Dividers"
            checked={settings.showDividers}
            onChange={(v) => updateSettings({ showDividers: v })}
          />
          <ToggleRow
            label="Show Header Photo"
            description="Some US ATS guides prefer photo off"
            checked={settings.showPhoto}
            onChange={(v) => updateSettings({ showPhoto: v })}
          />
          <ToggleRow
            label="Page Gaps"
            description="Show clean workspace separation between pages"
            checked={settings.showPageBreaks}
            onChange={(v) => updateSettings({ showPageBreaks: v })}
          />
          <ToggleRow
            label="Keep Sections Together"
            description="Tightens spacing first, else moves whole section to next page"
            checked={settings.smartPageBreak !== false}
            onChange={(v) => updateSettings({ smartPageBreak: v })}
          />
        </div>
      </div>
    </div>
  );
}
