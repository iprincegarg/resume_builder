import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { InlineText } from '../InlineText';
import { useResumeStore } from '../../../store/useResumeStore';
import {
  CONTACT_FIELD_LIST,
  getBuiltInContactIconId,
  getContactHref,
  getContactIconComponent,
  isContactFieldVisible,
  isContactIconVisible,
} from '../../../utils/contactFields';
import type { ResumeHeader, ResumeSettings, TemplateId } from '../../../types/resume';

function ClickableContactValue({
  value,
  placeholder,
  href,
  isBanner,
  isCentered,
  onChange,
}: {
  value: string;
  placeholder: string;
  href: string | null;
  isBanner: boolean;
  isCentered: boolean;
  onChange: (next: string) => void;
}) {
  const [editing, setEditing] = useState(false);

  if (editing || !href || !value.trim()) {
    return (
      <InlineText
        value={value}
        onChange={(v) => {
          onChange(v);
          setEditing(false);
        }}
        placeholder={placeholder}
        autoSize
        autoFocus={editing}
        className={`${isBanner ? 'placeholder:text-white/40' : ''} ${
          isCentered ? 'text-center' : ''
        }`}
      />
    );
  }

  const isExternal = /^https?:\/\//i.test(href);

  return (
    <span className="group/link relative inline-flex items-center gap-0.5">
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        onDoubleClick={(e) => {
          e.preventDefault();
          setEditing(true);
        }}
        className={`underline-offset-2 hover:underline ${
          isBanner ? 'text-white/90 hover:text-white' : 'text-inherit hover:opacity-80'
        }`}
        title="Click to open link · Double-click or use edit icon to change"
      >
        {value}
      </a>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setEditing(true);
        }}
        aria-label={`Edit ${placeholder}`}
        title="Edit"
        className={`no-print hidden rounded p-0.5 group-hover/link:inline-flex ${
          isBanner
            ? 'text-white/75 hover:bg-white/20 hover:text-white'
            : 'text-slate-400 hover:bg-slate-100 hover:text-teal-700'
        }`}
      >
        <Pencil className="h-2.5 w-2.5" />
      </button>
    </span>
  );
}

interface HeaderBlockProps {
  header: ResumeHeader;
  settings: ResumeSettings;
  templateId: TemplateId;
  headingFont: string;
}

export function HeaderBlock({
  header,
  settings,
  templateId,
  headingFont,
}: HeaderBlockProps) {
  const updateHeader = useResumeStore((s) => s.updateHeader);
  const updateCustomContact = useResumeStore((s) => s.updateCustomContact);
  const isBanner = templateId === 'executive';
  const isCentered = templateId === 'ivy-league';
  const isTech = templateId === 'tech-accent';
  const isCompact = templateId === 'compact';
  const isRoyal = templateId === 'royal-single';

  const visibleBuiltIn = CONTACT_FIELD_LIST.filter((meta) =>
    isContactFieldVisible(meta.key, header, settings),
  );
  const visibleCustom = (header.customContacts || []).filter((c) => c.show);
  const hasAnyContact = visibleBuiltIn.length > 0 || visibleCustom.length > 0;

  const textMain = isBanner ? 'text-white' : 'text-slate-900';
  const textSub = isBanner ? 'text-white/90' : '';
  const contactColor = isBanner ? 'text-white/85' : 'text-slate-600';
  const iconStyle = isBanner
    ? { color: 'rgba(255,255,255,0.8)' }
    : { color: settings.accentColor };

  return (
    <div
      className={`flex items-start gap-4 ${
        isCentered ? 'flex-col items-center text-center' : 'flex-row justify-between'
      } ${isTech ? 'border-l-4 pl-3.5' : ''}`}
      style={isTech ? { borderColor: settings.accentColor } : undefined}
    >
      <div className={`min-w-0 flex-1 ${isCentered ? 'w-full' : ''}`}>
        <InlineText
          value={header.fullName}
          onChange={(v) => updateHeader({ fullName: v })}
          placeholder="Your Full Name"
          style={{ fontFamily: headingFont }}
          className={`font-bold leading-tight tracking-tight ${
            isCompact ? 'text-[1.75em]' : isRoyal ? 'text-[2.1em] uppercase tracking-[0.02em]' : 'text-[2em]'
          } ${textMain} ${isCentered ? 'text-center' : ''}`}
        />
        <InlineText
          value={header.headline}
          onChange={(v) => updateHeader({ headline: v })}
          placeholder="Target Role | Core Specialty"
          style={isBanner ? undefined : { color: settings.accentColor }}
          className={`mt-0.5 font-semibold ${
            isCompact ? 'text-[0.9em]' : 'text-[0.98em]'
          } ${textSub} ${isCentered ? 'text-center' : ''}`}
        />

        {hasAnyContact && (
          <div
            className={`flex flex-wrap gap-x-3.5 gap-y-0.5 text-[0.75em] ${
              isCompact ? 'mt-1.5' : 'mt-2'
            } ${contactColor} ${isCentered ? 'justify-center' : ''}`}
          >
            {visibleBuiltIn.map((item) => {
              const Icon = getContactIconComponent(
                getBuiltInContactIconId(item.key, settings),
              );
              const showThisIcon = isContactIconVisible(item.key, settings);
              const val = header[item.key] || '';
              const href = getContactHref(item.key, val);
              return (
                <div key={item.key} className="inline-flex max-w-full items-center gap-1">
                  {showThisIcon && (
                    <Icon className="h-3.5 w-3.5 shrink-0" style={iconStyle} />
                  )}
                  <ClickableContactValue
                    value={val}
                    placeholder={item.placeholder}
                    href={href}
                    isBanner={isBanner}
                    isCentered={isCentered}
                    onChange={(v) => updateHeader({ [item.key]: v })}
                  />
                </div>
              );
            })}

            {visibleCustom.map((item) => {
              const Icon = getContactIconComponent(item.icon);
              const showThisIcon = settings.showIcons && item.showIcon;
              const href = getContactHref('custom', item.value);
              return (
                <div key={item.id} className="inline-flex max-w-full items-center gap-1">
                  {showThisIcon && (
                    <Icon className="h-3.5 w-3.5 shrink-0" style={iconStyle} />
                  )}
                  <ClickableContactValue
                    value={item.value}
                    placeholder={item.label}
                    href={href}
                    isBanner={isBanner}
                    isCentered={isCentered}
                    onChange={(v) => updateCustomContact(item.id, { value: v })}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {settings.showPhoto && header.photoDataUrl && (
        <div
          className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 shadow-sm"
          style={{ borderColor: isBanner ? 'rgba(255,255,255,0.65)' : settings.accentColor }}
        >
          <img
            src={header.photoDataUrl}
            alt={header.fullName}
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
