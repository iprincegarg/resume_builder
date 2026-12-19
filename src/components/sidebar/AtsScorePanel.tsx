import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
} from 'lucide-react';
import { analyzeResumeAts, type AtsCheckResult } from '../../utils/atsChecker';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';

function scoreColor(score: number) {
  if (score >= 85) return { stroke: '#059669', text: 'text-emerald-700', bg: 'bg-emerald-50', ring: 'ring-emerald-200' };
  if (score >= 70) return { stroke: '#0d9488', text: 'text-teal-700', bg: 'bg-teal-50', ring: 'ring-teal-200' };
  if (score >= 50) return { stroke: '#d97706', text: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-200' };
  return { stroke: '#e11d48', text: 'text-rose-700', bg: 'bg-rose-50', ring: 'ring-rose-200' };
}

export function AtsScorePanel() {
  const resume = useActiveResume();
  const updateAtsMeta = useResumeStore((s) => s.updateAtsMeta);
  const setSelectedSection = useResumeStore((s) => s.setSelectedSection);
  const addSkill = useResumeStore((s) => s.addSkill);
  const addSection = useResumeStore((s) => s.addSection);

  const [filter, setFilter] = useState<'issues' | 'all' | 'pass'>('issues');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const report = useMemo(() => analyzeResumeAts(resume), [resume]);
  const palette = scoreColor(report.overallScore);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - report.overallScore / 100);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const jumpToSection = (sectionId?: string) => {
    if (!sectionId) return;
    setSelectedSection(sectionId);
    const el = document.querySelector(`[data-section-id="${sectionId}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleAddMissingKeyword = (kw: string) => {
    const skillsSec = resume.sections.find((s) => s.type === 'skills');
    if (skillsSec && skillsSec.type === 'skills') {
      if (skillsSec.groups.length > 0) {
        addSkill(skillsSec.id, skillsSec.groups[0].id, kw);
        jumpToSection(skillsSec.id);
        return;
      }
    }
    // If no skills section exists yet, create one automatically
    addSection('skills', 'sidebar', 'Skills');
  };

  const filteredChecks = useMemo(() => {
    const orderRank = { critical: 0, warning: 1, pass: 2 };
    const sorted = [...report.checks].sort(
      (a, b) => orderRank[a.status] - orderRank[b.status],
    );
    if (filter === 'issues') return sorted.filter((c) => c.status !== 'pass');
    if (filter === 'pass') return sorted.filter((c) => c.status === 'pass');
    return sorted;
  }, [report.checks, filter]);

  const statusIcon = (status: AtsCheckResult['status']) => {
    if (status === 'pass') return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />;
    if (status === 'warning') return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />;
    return <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />;
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-bold text-slate-900">Live ATS Score</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Updates instantly as you edit your resume.
        </p>
      </div>

      {/* Main Score Gauge Card */}
      <div className={`rounded-2xl border p-3.5 ring-1 ${palette.bg} ${palette.ring} border-white`}>
        <div className="flex items-center gap-3.5">
          <div className="relative h-20 w-20 shrink-0">
            <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="rgba(148,163,184,0.28)"
                strokeWidth="8"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke={palette.stroke}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-xl font-extrabold leading-none ${palette.text}`}>
                {report.overallScore}
              </span>
              <span className="text-[9px] font-semibold text-slate-500">/100</span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className={`text-sm font-bold leading-tight ${palette.text}`}>
              {report.gradeLabel}
            </div>
            <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-emerald-700">
                {report.passCount} passed
              </span>
              {report.warningCount > 0 && (
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-amber-700">
                  {report.warningCount} tips
                </span>
              )}
              {report.criticalCount > 0 && (
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-rose-700">
                  {report.criticalCount} critical
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-600">
              {report.wordCount} words · {report.quantifiedBulletCount}/{report.bulletCount} quantified · {report.skillsCount} skills
            </div>
          </div>
        </div>
      </div>

      {/* Category Progress Bars */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Category Breakdown
        </div>
        {report.categories.map((cat) => (
          <div key={cat.id} className="space-y-0.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-700">{cat.label}</span>
              <span className="font-mono text-[10px] font-semibold text-slate-500">
                {cat.score}/{cat.maxScore}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${cat.percent}%`,
                  backgroundColor:
                    cat.percent >= 80
                      ? '#059669'
                      : cat.percent >= 55
                        ? '#d97706'
                        : '#e11d48',
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Target Job Description Keyword Matcher */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
            <Briefcase className="h-3.5 w-3.5 text-teal-600" />
            Target Job Description
          </label>
          {report.jdMatch.hasJd && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                report.jdMatch.matchPercent >= 70
                  ? 'bg-emerald-100 text-emerald-800'
                  : report.jdMatch.matchPercent >= 45
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
              }`}
            >
              {report.jdMatch.matchPercent}% match
            </span>
          )}
        </div>
        <textarea
          rows={3}
          value={resume.atsMeta?.targetJobDescription || ''}
          onChange={(e) => updateAtsMeta({ targetJobDescription: e.target.value })}
          placeholder="Paste a job description here to score keyword match & add missing skills in 1 click..."
          className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] leading-snug text-slate-700 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
        />

        {report.jdMatch.hasJd && (
          <div className="space-y-2 pt-1">
            {report.jdMatch.missing.length > 0 && (
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                  Missing Keywords (click to add to Skills)
                </div>
                <div className="flex flex-wrap gap-1">
                  {report.jdMatch.missing.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => handleAddMissingKeyword(kw)}
                      className="inline-flex items-center gap-0.5 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
                      title={`Add "${kw}" to your Skills section`}
                    >
                      <Plus className="h-2.5 w-2.5" />
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {report.jdMatch.matched.length > 0 && (
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                  Matched ({report.jdMatch.matched.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {report.jdMatch.matched.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-[11px] font-semibold">
        {([
          { id: 'issues', label: `To Fix (${report.warningCount + report.criticalCount})` },
          { id: 'all', label: `All (${report.checks.length})` },
          { id: 'pass', label: `Passed (${report.passCount})` },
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

      {/* Actionable Checklist */}
      <div className="space-y-2 pb-4">
        {filteredChecks.length === 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            <Sparkles className="h-4 w-4 shrink-0" />
            All checks in this filter passed! Great work.
          </div>
        )}

        {filteredChecks.map((check) => {
          const isOpen = expandedIds.has(check.id) || check.status === 'critical';
          return (
            <div
              key={check.id}
              className="rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-slate-300"
            >
              <button
                type="button"
                onClick={() => toggleExpand(check.id)}
                className="flex w-full items-start justify-between gap-2 text-left"
              >
                <div className="flex items-start gap-2 min-w-0">
                  {statusIcon(check.status)}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 leading-snug">
                      {check.title}
                    </div>
                    <div className="text-[11px] text-slate-500 leading-snug">
                      {check.summary}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="font-mono text-[10px] font-semibold text-slate-400">
                    {check.score}/{check.maxScore}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2 text-[11px]">
                  <p className="leading-snug text-slate-700">{check.suggestion}</p>

                  {check.examples && check.examples.length > 0 && (
                    <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[10px] leading-relaxed text-slate-600 space-y-0.5">
                      {check.examples.map((ex, i) => (
                        <div key={i} className="break-words">
                          • {ex}
                        </div>
                      ))}
                    </div>
                  )}

                  {check.targetSectionId && check.status !== 'pass' && (
                    <button
                      type="button"
                      onClick={() => jumpToSection(check.targetSectionId)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-800"
                    >
                      Go to section
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
