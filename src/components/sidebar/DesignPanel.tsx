import { useRef } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import {
  ACCENT_PALETTES,
  BACKGROUND_PATTERNS,
  DATE_FORMATS,
  FONT_OPTIONS,
  SKILLS_DISPLAY_MODES,
} from '../../data/designOptions';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { toast } from '../common/ToastHost';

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
  const photoInputRef = useRef<HTMLInputElement>(null);
  const { settings, header } = resume;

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

      {/* Toggles */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Display Options
        </label>
        <div className="space-y-1.5">
          <ToggleRow
            label="Contact Icons"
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
