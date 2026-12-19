import { Globe, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { InlineText } from '../InlineText';
import { useResumeStore } from '../../../store/useResumeStore';
import type { ResumeHeader, ResumeSettings, TemplateId } from '../../../types/resume';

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
  const isBanner = templateId === 'executive';
  const isCentered = templateId === 'ivy-league';
  const isTech = templateId === 'tech-accent';
  const isCompact = templateId === 'compact';
  const isRoyal = templateId === 'royal-single';

  const contactItems = [
    { key: 'email' as const, value: header.email, placeholder: 'email@domain.com', icon: Mail },
    { key: 'phone' as const, value: header.phone, placeholder: '+1 555-0100', icon: Phone },
    { key: 'location' as const, value: header.location, placeholder: 'City, Country', icon: MapPin },
    { key: 'linkedin' as const, value: header.linkedin, placeholder: 'linkedin.com/in/you', icon: Linkedin },
    { key: 'website' as const, value: header.website, placeholder: 'portfolio.dev', icon: Globe },
  ];

  const textMain = isBanner ? 'text-white' : 'text-slate-900';
  const textSub = isBanner ? 'text-white/90' : '';
  const contactColor = isBanner ? 'text-white/85' : 'text-slate-600';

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

        <div
          className={`flex flex-wrap gap-x-3.5 gap-y-0.5 text-[0.75em] ${
            isCompact ? 'mt-1.5' : 'mt-2'
          } ${contactColor} ${isCentered ? 'justify-center' : ''}`}
        >
          {contactItems.map((item) => {
            const Icon = item.icon;
            if (!item.value && item.key === 'website') return null;
            return (
              <div key={item.key} className="inline-flex min-w-0 items-center gap-1">
                {settings.showIcons && (
                  <Icon
                    className="h-3.5 w-3.5 shrink-0"
                    style={isBanner ? { color: 'rgba(255,255,255,0.8)' } : { color: settings.accentColor }}
                  />
                )}
                <div className="min-w-[80px] max-w-[200px]">
                  <InlineText
                    value={item.value}
                    onChange={(v) => updateHeader({ [item.key]: v })}
                    placeholder={item.placeholder}
                    className={`w-auto min-w-[70px] ${
                      isBanner ? 'placeholder:text-white/40' : ''
                    } ${isCentered ? 'text-center' : ''}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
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
