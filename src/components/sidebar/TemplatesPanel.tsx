import { useState } from 'react';
import { Check, Globe, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { TEMPLATES } from '../../data/templates';
import { PAGE_DIMENSIONS } from '../../data/designOptions';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { PageSize, TemplateDefinition } from '../../types/resume';

function MiniSkills({ accent, compact }: { accent: string; compact?: boolean }) {
  const tags = ['React', 'TypeScript', 'Product', 'SQL', 'AI/LLM', 'AWS'];
  return (
    <div className={`flex flex-wrap ${compact ? 'gap-[2px]' : 'gap-[3px]'}`}>
      {tags.map((t) => (
        <span
          key={t}
          className="rounded-[2px] border px-[4px] py-[1px] text-[6.5px] font-semibold text-slate-700"
          style={{ borderColor: `${accent}45`, backgroundColor: `${accent}12` }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function MiniSectionHeading({
  title,
  accent,
  headingFont,
  variant,
}: {
  title: string;
  accent: string;
  headingFont: string;
  variant: 'ivy' | 'minimal' | 'tech' | 'compact' | 'royal' | 'standard';
}) {
  if (variant === 'royal') {
    return (
      <div
        className="mb-[3px] border-b-[1.8px] border-slate-900 pb-[1px] text-[7.2px] font-bold uppercase tracking-[0.04em] text-slate-900"
        style={{ fontFamily: headingFont }}
      >
        {title}
      </div>
    );
  }
  if (variant === 'tech') {
    return (
      <div
        className="mb-[3px] rounded-[2px] px-[5px] py-[1.5px] text-[7.5px] font-bold uppercase tracking-[0.08em]"
        style={{ backgroundColor: `${accent}18`, color: accent, fontFamily: headingFont }}
      >
        {title}
      </div>
    );
  }
  if (variant === 'compact') {
    return (
      <div className="mb-[2px] flex items-center gap-[3px] border-b border-slate-200 pb-[1.5px]">
        <span className="h-[7px] w-[2.5px] rounded-[1px]" style={{ backgroundColor: accent }} />
        <span
          className="text-[7px] font-bold uppercase tracking-[0.07em]"
          style={{ color: accent, fontFamily: headingFont }}
        >
          {title}
        </span>
      </div>
    );
  }
  return (
    <div
      className={`mb-[3px] pb-[1.5px] text-[7.5px] font-bold uppercase ${
        variant === 'ivy'
          ? 'border-b border-slate-900 tracking-[0.11em] text-slate-900'
          : variant === 'minimal'
            ? 'border-b border-slate-200 tracking-[0.08em]'
            : 'border-b-[1.5px] tracking-[0.08em]'
      }`}
      style={{
        fontFamily: headingFont,
        ...(variant === 'ivy'
          ? {}
          : variant === 'minimal'
            ? { color: accent }
            : { color: accent, borderColor: `${accent}CC` }),
      }}
    >
      {title}
    </div>
  );
}

function MiniExperience({
  accent,
  headingFont,
  variant,
  showSecond = true,
}: {
  accent: string;
  headingFont: string;
  variant: 'ivy' | 'minimal' | 'tech' | 'compact' | 'royal' | 'standard';
  showSecond?: boolean;
}) {
  return (
    <div>
      <MiniSectionHeading
        title="Experience"
        accent={accent}
        headingFont={headingFont}
        variant={variant}
      />
      <div className="space-y-[4px]">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[7.5px] font-bold text-slate-900">Senior Product Engineer</span>
            <span className="text-[6px] text-slate-500">2023 - Present</span>
          </div>
          <div className="text-[6.8px] font-semibold" style={{ color: accent }}>
            NovaFlow Labs · San Francisco
          </div>
          <ul className="mt-[2px] space-y-[1.5px] text-[6.2px] leading-[1.28] text-slate-600">
            <li className="flex items-start gap-[3px]">
              <span className="mt-[3px] h-[2.5px] w-[2.5px] shrink-0 rounded-full" style={{ backgroundColor: accent }} />
              <span>Led collaborative canvas serving 85k+ weekly teams at 99.98% uptime.</span>
            </li>
            <li className="flex items-start gap-[3px]">
              <span className="mt-[3px] h-[2.5px] w-[2.5px] shrink-0 rounded-full" style={{ backgroundColor: accent }} />
              <span>Cut bundle size by 38% and lifted trial conversion by 18%.</span>
            </li>
          </ul>
        </div>
        {showSecond && (
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[7.5px] font-bold text-slate-900">Software Engineer II</span>
              <span className="text-[6px] text-slate-500">2020 - 2023</span>
            </div>
            <div className="text-[6.8px] font-semibold" style={{ color: accent }}>
              BrightPulse Analytics · Seattle
            </div>
            <ul className="mt-[2px] space-y-[1.5px] text-[6.2px] leading-[1.28] text-slate-600">
              <li className="flex items-start gap-[3px]">
                <span className="mt-[3px] h-[2.5px] w-[2.5px] shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                <span>Built ingestion pipelines for 12M daily events, saving $14k/mo.</span>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniSidebarContent({ accent, headingFont }: { accent: string; headingFont: string }) {
  return (
    <div className="space-y-[6px]">
      <div>
        <MiniSectionHeading
          title="Skills"
          accent={accent}
          headingFont={headingFont}
          variant="standard"
        />
        <MiniSkills accent={accent} />
      </div>
      <div>
        <MiniSectionHeading
          title="Achievements"
          accent={accent}
          headingFont={headingFont}
          variant="standard"
        />
        <div className="space-y-[2.5px] text-[6px] leading-[1.25] text-slate-600">
          <div>
            <div className="font-bold text-slate-800">42% Faster Latency</div>
            <div>Introduced edge caching across core APIs.</div>
          </div>
          <div>
            <div className="font-bold text-slate-800">$168k Infra Saved</div>
            <div>Optimized batch analytics pipelines.</div>
          </div>
        </div>
      </div>
      <div>
        <MiniSectionHeading
          title="Languages"
          accent={accent}
          headingFont={headingFont}
          variant="standard"
        />
        <div className="flex items-center justify-between text-[6px] text-slate-700">
          <span className="font-semibold">English</span>
          <span className="flex gap-[2px]">
            {[1, 2, 3, 4, 5].map((d) => (
              <span
                key={d}
                className="h-[4px] w-[4px] rounded-full"
                style={{ backgroundColor: accent }}
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

function TemplateThumbnail({
  template,
  sampleName,
  sampleRole,
}: {
  template: TemplateDefinition;
  sampleName: string;
  sampleRole: string;
}) {
  const accent = template.defaultAccent;
  const bodyFont = template.defaultFont;
  const headingFont = template.defaultHeadingFont || bodyFont;
  const isIvy = template.id === 'ivy-league';
  const isRoyal = template.id === 'royal-single';
  const isMinimal = template.id === 'minimalist';
  const isTech = template.id === 'tech-accent';
  const isCompact = template.id === 'compact';
  const isBanner = template.layout === 'banner-double';
  const isTinted = template.layout === 'tinted-double';
  const isLeftSidebar = template.layout === 'double-left';
  const isSingle = template.layout === 'single';

  const variant: 'ivy' | 'minimal' | 'tech' | 'compact' | 'royal' | 'standard' = isRoyal
    ? 'royal'
    : isIvy
      ? 'ivy'
      : isMinimal
        ? 'minimal'
        : isTech
          ? 'tech'
          : isCompact
            ? 'compact'
            : 'standard';

  const renderHeader = (invert = false) => (
    <div
      className={`${isIvy ? 'text-center' : ''} ${
        isTech ? 'border-l-[3px] pl-[7px]' : ''
      }`}
      style={isTech ? { borderColor: accent } : undefined}
    >
      <div
        className={`truncate font-bold leading-tight ${
          isCompact ? 'text-[12.5px]' : isRoyal ? 'text-[13.5px] uppercase tracking-[0.02em]' : 'text-[14px]'
        } ${invert ? 'text-white' : 'text-slate-900'}`}
        style={{ fontFamily: headingFont }}
      >
        {sampleName}
      </div>
      <div
        className={`truncate font-semibold ${isCompact ? 'text-[7.2px]' : 'text-[8px]'}`}
        style={{ color: invert ? 'rgba(255,255,255,0.9)' : accent }}
      >
        {sampleRole}
      </div>
      <div
        className={`mt-[3px] flex flex-wrap gap-x-[6px] gap-y-[1px] text-[5.8px] ${
          isIvy ? 'justify-center' : ''
        } ${invert ? 'text-white/80' : 'text-slate-500'}`}
      >
        <span className="inline-flex items-center gap-[2px]">
          <Mail className="h-[5.5px] w-[5.5px]" /> email@example.com
        </span>
        <span className="inline-flex items-center gap-[2px]">
          <Phone className="h-[5.5px] w-[5.5px]" /> +1 415-555-0194
        </span>
        <span className="inline-flex items-center gap-[2px]">
          <MapPin className="h-[5.5px] w-[5.5px]" /> San Francisco
        </span>
        <span className="inline-flex items-center gap-[2px]">
          <Linkedin className="h-[5.5px] w-[5.5px]" /> linkedin.com/in/you
        </span>
        {isSingle && (
          <span className="inline-flex items-center gap-[2px]">
            <Globe className="h-[5.5px] w-[5.5px]" /> portfolio.dev
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="relative h-[176px] w-full overflow-hidden rounded-lg border border-slate-200 bg-white text-left shadow-inner"
      style={{ fontFamily: bodyFont }}
    >
      {/* Executive Full-Bleed Banner */}
      {isBanner && (
        <div className="px-[11px] py-[9px]" style={{ backgroundColor: accent }}>
          {renderHeader(true)}
        </div>
      )}

      {/* Contemporary Soft Tinted Header */}
      {isTinted && (
        <div
          className="border-b-2 px-[11px] py-[8px]"
          style={{ backgroundColor: `${accent}14`, borderColor: accent }}
        >
          {renderHeader(false)}
        </div>
      )}

      {/* Body Area */}
      <div className={isBanner || isTinted ? 'px-[10px] py-[8px]' : 'px-[11px] py-[9px]'}>
        {!isBanner && !isTinted && (
          <div
            className={`${isCompact ? 'mb-[5px] pb-[4px]' : 'mb-[7px] pb-[5px]'} ${
              isIvy ? 'border-b-[1.5px] border-slate-900' : isMinimal || isTech ? '' : 'border-b border-slate-200'
            }`}
            style={
              isCompact
                ? { borderBottom: `1px solid ${accent}66` }
                : undefined
            }
          >
            {renderHeader(false)}
          </div>
        )}

        {isSingle ? (
          isRoyal ? (
            <div className="space-y-[5px]">
              <div>
                <MiniSectionHeading
                  title="About Me"
                  accent={accent}
                  headingFont={headingFont}
                  variant="royal"
                />
                <p className="text-[6px] leading-[1.28] text-slate-600">
                  Senior product leader with 8+ years scaling AI-powered & SaaS products. Drove 95% retention and lowered LLM costs by 40%.
                </p>
              </div>
              <div>
                <MiniSectionHeading
                  title="Key Achievements"
                  accent={accent}
                  headingFont={headingFont}
                  variant="royal"
                />
                <div className="grid grid-cols-2 gap-x-[8px] gap-y-[2.5px] text-[5.8px] leading-[1.22]">
                  <div className="border-b border-slate-200 pb-[2px] font-bold text-slate-900">
                    95% customer retention in SaaS ERP
                  </div>
                  <div className="border-b border-slate-200 pb-[2px] font-bold text-slate-900">
                    1.5× revenue uplift on GenAI suite
                  </div>
                  <div className="font-bold text-slate-900">
                    Reduced AHT by 85% via AI workflows
                  </div>
                  <div className="font-bold text-slate-900">
                    +60% product adoption with automation
                  </div>
                </div>
              </div>
              <MiniExperience
                accent={accent}
                headingFont={headingFont}
                variant="royal"
                showSecond={false}
              />
              <div>
                <MiniSectionHeading
                  title="Skills & Tools"
                  accent={accent}
                  headingFont={headingFont}
                  variant="royal"
                />
                <div className="flex flex-wrap gap-x-[5px] gap-y-[2px]">
                  {['Roadmapping', 'PRDs', 'LLMs', 'RAG', 'A/B Testing', 'SQL'].map((s) => (
                    <span
                      key={s}
                      className="border-b border-slate-300 px-[2px] text-[5.8px] font-semibold text-slate-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className={isCompact ? 'space-y-[4px]' : 'space-y-[6px]'}>
              <div>
                <MiniSectionHeading
                  title="Summary"
                  accent={accent}
                  headingFont={headingFont}
                  variant={variant}
                />
                <p className="text-[6.2px] leading-[1.3] text-slate-600">
                  Full-stack product engineer with 7+ years building high-scale web apps and AI workflows. Cut latency by 42% and lifted activation by 18%.
                </p>
              </div>
              <MiniExperience
                accent={accent}
                headingFont={headingFont}
                variant={variant}
                showSecond={true}
              />
              <div>
                <MiniSectionHeading
                  title="Skills"
                  accent={accent}
                  headingFont={headingFont}
                  variant={variant}
                />
                <MiniSkills accent={accent} compact={isCompact} />
              </div>
            </div>
          )
        ) : isLeftSidebar ? (
          <div className="grid grid-cols-12 items-start gap-[7px]">
            <div
              className="col-span-4 rounded-[5px] p-[6px]"
              style={{ backgroundColor: `${accent}10` }}
            >
              <MiniSidebarContent accent={accent} headingFont={headingFont} />
            </div>
            <div className="col-span-8 space-y-[6px]">
              <div>
                <MiniSectionHeading
                  title="Summary"
                  accent={accent}
                  headingFont={headingFont}
                  variant="standard"
                />
                <p className="text-[6.2px] leading-[1.28] text-slate-600">
                  Product-minded engineer scaling React, TypeScript & AI apps for 1.4M+ monthly users.
                </p>
              </div>
              <MiniExperience
                accent={accent}
                headingFont={headingFont}
                variant="standard"
                showSecond={true}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-12 items-start gap-[7px]">
            <div className="col-span-8 space-y-[6px]">
              <div>
                <MiniSectionHeading
                  title="Summary"
                  accent={accent}
                  headingFont={headingFont}
                  variant="standard"
                />
                <p className="text-[6.2px] leading-[1.28] text-slate-600">
                  Product-minded engineer scaling React, TypeScript & AI apps for 1.4M+ monthly users.
                </p>
              </div>
              <MiniExperience
                accent={accent}
                headingFont={headingFont}
                variant="standard"
                showSecond={true}
              />
            </div>
            <div
              className={`col-span-4 ${
                isBanner
                  ? 'rounded-[5px] bg-slate-50 p-[5px]'
                  : isTinted
                    ? 'rounded-[5px] border border-slate-200 bg-white p-[5px]'
                    : 'border-l border-slate-100 pl-[6px]'
              }`}
            >
              <MiniSidebarContent accent={accent} headingFont={headingFont} />
            </div>
          </div>
        )}
      </div>

      {/* Subtle bottom paper fade */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-white/95 to-transparent" />
    </div>
  );
}

export function TemplatesPanel() {
  const resume = useActiveResume();
  const setTemplate = useResumeStore((s) => s.setTemplate);
  const updateSettings = useResumeStore((s) => s.updateSettings);
  const [filter, setFilter] = useState<'all' | 'single' | 'double'>('all');

  const visibleTemplates = TEMPLATES.filter((t) => {
    if (filter === 'single') return t.layout === 'single';
    if (filter === 'double') return t.layout !== 'single';
    return true;
  });

  const singleCount = TEMPLATES.filter((t) => t.layout === 'single').length;
  const doubleCount = TEMPLATES.length - singleCount;

  const previewName =
    resume.header.fullName &&
    !/^(your full name|imported resume)$/i.test(resume.header.fullName.trim())
      ? resume.header.fullName
      : 'Aarav Mehta';
  const previewRole =
    resume.header.headline && !/^target role/i.test(resume.header.headline.trim())
      ? resume.header.headline
      : 'Senior Full-Stack Engineer | React & AI';

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          Templates ({TEMPLATES.length})
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Live mini previews personalized with your name — switch anytime with zero data loss.
        </p>
      </div>

      {/* Page Size Selector */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Page Size
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['A4', 'LETTER'] as PageSize[]).map((size) => {
            const dim = PAGE_DIMENSIONS[size];
            const active = resume.settings.pageSize === size;
            return (
              <button
                key={size}
                onClick={() => updateSettings({ pageSize: size })}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500/30'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">
                    {dim.label}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-teal-600" />}
                </div>
                <span className="text-[10px] text-slate-500">{dim.sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-[11px] font-semibold">
        {([
          { id: 'all', label: `All (${TEMPLATES.length})` },
          { id: 'single', label: `1-Col (${singleCount})` },
          { id: 'double', label: `2-Col (${doubleCount})` },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`flex-1 rounded-md px-2 py-1 transition ${
              filter === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Template Grid with Real Dummy Thumbnails */}
      <div className="space-y-3 pb-4">
        {visibleTemplates.map((tpl) => {
          const active = resume.templateId === tpl.id;
          return (
            <button
              key={tpl.id}
              onClick={() => setTemplate(tpl.id, true)}
              className={`group w-full rounded-xl border p-2 text-left transition ${
                active
                  ? 'border-teal-500 bg-teal-50/40 ring-1 ring-teal-500/30 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <TemplateThumbnail
                template={tpl}
                sampleName={previewName}
                sampleRole={previewRole}
              />
              <div className="mt-2 flex items-start justify-between gap-2 px-0.5">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">
                      {tpl.name}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {tpl.atsTag}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {tpl.tagline}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                    Best for: {tpl.bestFor}
                  </p>
                </div>
                {active && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
