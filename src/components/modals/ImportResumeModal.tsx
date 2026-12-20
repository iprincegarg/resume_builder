import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Copy,
  FileCode2,
  FileText,
  FileUp,
  Info,
  Layers,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CanonicalImportResult,
  ParsedSectionBlock,
  UnstructuredBlock,
} from '../../types/import';
import type { ResumeDocument, ResumeSection, SectionType, TemplateId } from '../../types/resume';
import { TEMPLATES } from '../../data/templates';
import { extractAndParseResumeFile } from '../../utils/resumeExtractor';
import { buildTypedSection } from '../../utils/sectionMatcher';
import { toYaml } from '../../utils/toYaml';
import { createId } from '../../utils/ids';
import { toast } from '../common/ToastHost';
import { useResumeStore } from '../../store/useResumeStore';

interface ImportResumeModalProps {
  open: boolean;
  onClose: () => void;
}

type ReviewTab = 'sections' | 'json' | 'yaml' | 'raw';

const SECTION_TYPE_OPTIONS: { value: SectionType; label: string }[] = [
  { value: 'summary', label: 'Summary' },
  { value: 'experience', label: 'Experience' },
  { value: 'education', label: 'Education' },
  { value: 'skills', label: 'Skills' },
  { value: 'projects', label: 'Projects' },
  { value: 'certifications', label: 'Certifications' },
  { value: 'languages', label: 'Languages' },
  { value: 'awards', label: 'Awards' },
  { value: 'publications', label: 'Publications' },
  { value: 'strengths', label: 'Strengths' },
  { value: 'achievements', label: 'Key Achievements' },
  { value: 'volunteering', label: 'Volunteering' },
  { value: 'custom', label: 'Custom Section' },
];

function badgeForConfidence(conf: ParsedSectionBlock['confidence']) {
  switch (conf) {
    case 'exact':
      return { label: 'Exact Match', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'synonym':
      return { label: 'Synonym Match', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
    case 'custom':
      return { label: 'Custom (Unrecognized Heading)', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'unstructured':
      return { label: 'Unstructured', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
}

export function ImportResumeModal({ open, onClose }: ImportResumeModalProps) {
  const importResumeJson = useResumeStore((s) => s.importResumeJson);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [draggingOver, setDraggingOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CanonicalImportResult | null>(null);
  const [reviewTab, setReviewTab] = useState<ReviewTab>('sections');
  const [targetTemplate, setTargetTemplate] = useState<TemplateId>('double-column');
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const buildFinalSections = (current: CanonicalImportResult): ResumeSection[] => {
    const built: ResumeSection[] = [];

    for (const block of current.sections) {
      if (!block.include || block.matchedType === 'unstructured') continue;
      if (block.section && block.section.type === block.matchedType) {
        built.push(block.section);
      } else {
        built.push(buildTypedSection(block.originalHeading, block.rawLines, block.matchedType));
      }
    }

    // Apply unstructured blocks according to user destination choice
    for (const u of current.unstructured) {
      if (u.destination === 'discard' || u.lines.length === 0) continue;
      if (u.destination === 'custom') {
        built.push(
          buildTypedSection('Additional / Unstructured', u.lines, 'custom', 'main'),
        );
        continue;
      }
      // Append into first matching section if present, else create one
      const existingIdx = built.findIndex((s) => s.type === u.destination);
      if (existingIdx !== -1 && built[existingIdx].type === 'summary') {
        const s = built[existingIdx];
        if (s.type === 'summary') {
          built[existingIdx] = {
            ...s,
            content: [s.content, ...u.lines].filter(Boolean).join(' '),
          };
        }
      } else {
        built.push(buildTypedSection(u.destination.replace('_', ' '), u.lines, u.destination));
      }
    }

    return built;
  };

  const previewCanonicalObject = useMemo(() => {
    if (!result) return null;
    return {
      source: {
        fileName: result.fileName,
        fileType: result.fileType,
        pages: result.pageCount,
        detectedLayout: result.detectedLayout,
        estimatedParseRate: result.parseRate,
      },
      header: result.header,
      sections: buildFinalSections(result).map((s) => ({
        type: s.type,
        title: s.title,
        column: s.column,
        ...('content' in s ? { content: s.content } : {}),
        ...('items' in s ? { items: s.items } : {}),
        ...('groups' in s ? { groups: s.groups } : {}),
      })),
      unstructured: result.unstructured
        .filter((u) => u.destination !== 'discard')
        .map((u) => ({
          label: u.label,
          destination: u.destination,
          lines: u.lines,
        })),
    };
  }, [result]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setResult(null);
        setError(null);
        setReviewTab('sections');
        setLoading(false);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const resetAll = () => {
    setResult(null);
    setError(null);
    setReviewTab('sections');
    setLoading(false);
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const processFile = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      if (file.name.toLowerCase().endsWith('.json')) {
        const text = await file.text();
        const parsedDoc = JSON.parse(text) as ResumeDocument;
        const res = importResumeJson(parsedDoc);
        if (res.ok) {
          toast.success('Resume restored from JSON backup — ready to continue editing.');
          handleClose();
        } else {
          setError(res.error || 'Invalid ResumeForge JSON backup.');
        }
        return;
      }
      const parsed = await extractAndParseResumeFile(file);
      setResult(parsed);
      setTargetTemplate(parsed.suggestedTemplate);
      setReviewTab('sections');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read resume file.');
    } finally {
      setLoading(false);
    }
  };

  const updateBlock = (id: string, patch: Partial<ParsedSectionBlock>) => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map((s) => {
          if (s.id !== id) return s;
          const next = { ...s, ...patch };
          if (patch.matchedType && patch.matchedType !== 'unstructured') {
            next.section = buildTypedSection(
              next.originalHeading,
              next.rawLines,
              patch.matchedType,
            );
          }
          return next;
        }),
      };
    });
  };

  const updateUnstructured = (id: string, patch: Partial<UnstructuredBlock>) => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        unstructured: prev.unstructured.map((u) => (u.id === id ? { ...u, ...patch } : u)),
      };
    });
  };

  const handleCommitImport = () => {
    if (!result) return;
    const tpl = TEMPLATES.find((t) => t.id === targetTemplate) ?? TEMPLATES[0];
    const now = new Date().toISOString();
    const doc: ResumeDocument = {
      id: createId('res'),
      title: result.header.fullName && result.header.fullName !== 'Imported Resume'
        ? `${result.header.fullName} — Resume`
        : result.fileName.replace(/\.(pdf|docx|txt)$/i, ''),
      createdAt: now,
      updatedAt: now,
      templateId: targetTemplate,
      settings: {
        pageSize: 'A4',
        fontFamily: tpl.defaultFont,
        headingFontFamily: tpl.defaultHeadingFont,
        fontSizeScale: 1,
        lineHeight: 1.42,
        marginMm: 14,
        sectionGapPx: 18,
        accentColor: tpl.defaultAccent,
        backgroundPattern: 'none',
        dateFormat: 'MMM YYYY',
        skillsDisplayMode: 'pills',
        showIcons: true,
        showDividers: true,
        showPhoto: false,
        showPageBreaks: true,
      },
      header: result.header,
      sections: buildFinalSections(result),
      atsMeta: {
        lastCheckedAt: now,
        score: result.parseRate,
      },
    };

    const res = importResumeJson(doc);
    if (res.ok) {
      handleClose();
    } else {
      setError(res.error || 'Could not import resume.');
    }
  };

  const copyText = (label: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedFormat(label);
    setTimeout(() => setCopiedFormat(null), 1600);
  };

  const jsonString = previewCanonicalObject
    ? JSON.stringify(previewCanonicalObject, null, 2)
    : '';
  const yamlString = previewCanonicalObject ? toYaml(previewCanonicalObject) : '';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import Resume"
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
              <FileUp className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Import Resume (PDF / DOCX / TXT / JSON)
              </h2>
              <p className="text-xs text-slate-500">
                Drop a ResumeForge .json backup to continue editing, or import a PDF/DOCX/TXT resume.
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close Import modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Upload State */}
        {!result && (
          <div className="flex-1 overflow-y-auto p-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.json"
              className="hidden"
              onChange={(e) => processFile(e.target.files?.[0])}
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDraggingOver(true);
              }}
              onDragLeave={() => setDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDraggingOver(false);
                processFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => !loading && fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition ${
                draggingOver
                  ? 'border-teal-500 bg-teal-50/70'
                  : 'border-slate-300 bg-slate-50/70 hover:border-teal-400 hover:bg-teal-50/30'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-10 w-10 animate-spin text-teal-600" />
                  <p className="mt-4 text-sm font-semibold text-slate-800">
                    Extracting text, detecting columns, and matching sections...
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Everything runs privately in your browser — your file is never uploaded.
                  </p>
                </>
              ) : (
                <>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                    <FileUp className="h-7 w-7 text-teal-600" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-slate-900">
                    Drop your PDF, DOCX, TXT, or .JSON backup here
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    or click to browse · 100% local coordinate-aware parser
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] text-slate-500">
                    <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                      Multi-column aware
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                      Synonym heading matcher
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                      JSON & YAML preview
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                      Unstructured fallback
                    </span>
                  </div>
                </>
              )}
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
          </div>
        )}

        {/* Review State */}
        {result && (
          <>
            {/* Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 font-semibold text-slate-800 ring-1 ring-slate-200">
                  <FileText className="h-3.5 w-3.5 text-teal-600" />
                  {result.fileName}
                </span>
                <span className="rounded-md bg-white px-2 py-1 text-slate-600 ring-1 ring-slate-200">
                  {result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                  {result.detectedLayout === 'double' ? '2-column' : '1-column'}
                </span>
                <span
                  className={`rounded-md px-2 py-1 font-bold ${
                    result.parseRate >= 75
                      ? 'bg-emerald-100 text-emerald-800'
                      : result.parseRate >= 45
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  Parse Rate: {result.parseRate}%
                </span>
              </div>
              <button
                onClick={resetAll}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 underline"
              >
                Upload another file
              </button>
            </div>

            {/* Review Tabs */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-5 py-2">
              <div className="flex items-center gap-1">
                {([
                  { id: 'sections', label: 'Sections & Matching', icon: Layers },
                  { id: 'json', label: 'Canonical JSON', icon: Code2 },
                  { id: 'yaml', label: 'YAML View', icon: FileCode2 },
                  { id: 'raw', label: 'Raw Text (ATS View)', icon: FileText },
                ] as const).map((tab) => {
                  const Icon = tab.icon;
                  const active = reviewTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setReviewTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-teal-50 text-teal-700 ring-1 ring-teal-200'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {(reviewTab === 'json' || reviewTab === 'yaml' || reviewTab === 'raw') && (
                <button
                  onClick={() =>
                    copyText(
                      reviewTab,
                      reviewTab === 'json'
                        ? jsonString
                        : reviewTab === 'yaml'
                          ? yamlString
                          : result.rawText,
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedFormat === reviewTab ? 'Copied!' : 'Copy'}
                </button>
              )}
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {reviewTab === 'sections' && (
                <>
                  {/* Warnings */}
                  {result.warnings.length > 0 && (
                    <div className="space-y-1.5">
                      {result.warnings.map((w, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                            w.severity === 'error'
                              ? 'border-rose-200 bg-rose-50 text-rose-800'
                              : w.severity === 'warning'
                                ? 'border-amber-200 bg-amber-50 text-amber-800'
                                : 'border-sky-200 bg-sky-50 text-sky-800'
                          }`}
                        >
                          {w.severity === 'info' ? (
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>{w.message}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Extracted Header */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Extracted Header
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Editable here or in live canvas
                      </span>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {([
                        { key: 'fullName', label: 'Full Name' },
                        { key: 'headline', label: 'Headline / Role' },
                        { key: 'email', label: 'Email' },
                        { key: 'phone', label: 'Phone' },
                        { key: 'location', label: 'Location' },
                        { key: 'linkedin', label: 'LinkedIn' },
                      ] as const).map((field) => (
                        <label key={field.key} className="block">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            {field.label}
                          </span>
                          <input
                            value={result.header[field.key]}
                            onChange={(e) =>
                              setResult((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      header: { ...prev.header, [field.key]: e.target.value },
                                    }
                                  : prev,
                              )
                            }
                            className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Matched Sections */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Matched Sections ({result.sections.length})
                    </h3>
                    {result.sections.map((block) => {
                      const badge = badgeForConfidence(block.confidence);
                      return (
                        <div
                          key={block.id}
                          className={`rounded-xl border p-3.5 transition ${
                            block.include
                              ? 'border-slate-200 bg-white'
                              : 'border-dashed border-slate-200 bg-slate-50 opacity-60'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={block.include}
                                onChange={(e) =>
                                  updateBlock(block.id, { include: e.target.checked })
                                }
                                className="h-4 w-4 rounded accent-teal-600"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-slate-900">
                                    {block.originalHeading}
                                  </span>
                                  <span
                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                                  >
                                    {badge.label}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500">
                                  {block.rawLines.length} lines extracted
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-500">Map to:</span>
                              <select
                                value={block.matchedType}
                                onChange={(e) =>
                                  updateBlock(block.id, {
                                    matchedType: e.target.value as SectionType,
                                    confidence:
                                      e.target.value === 'custom' ? 'custom' : block.confidence,
                                  })
                                }
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                              >
                                {SECTION_TYPE_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="mt-2.5 max-h-24 overflow-y-auto rounded-lg bg-slate-50 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-600">
                            {block.rawLines.slice(0, 6).map((line, i) => (
                              <div key={i} className="truncate">
                                {line}
                              </div>
                            ))}
                            {block.rawLines.length > 6 && (
                              <div className="mt-0.5 text-slate-400">
                                … +{block.rawLines.length - 6} more lines
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Unstructured / Unmapped Fallback */}
                  {result.unstructured.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Unstructured / Unmapped Content ({result.unstructured.length})
                      </h3>
                      {result.unstructured.map((u) => (
                        <div
                          key={u.id}
                          className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold text-amber-900">
                                {u.label}
                              </span>
                              <span className="ml-2 text-[11px] text-amber-700">
                                ({u.lines.length} lines)
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-amber-800">Action:</span>
                              <select
                                value={u.destination}
                                onChange={(e) =>
                                  updateUnstructured(u.id, {
                                    destination: e.target.value as UnstructuredBlock['destination'],
                                  })
                                }
                                className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none"
                              >
                                <option value="custom">Put in Custom Section ("Additional")</option>
                                <option value="summary">Append to Summary</option>
                                <option value="experience">Add as Experience block</option>
                                <option value="skills">Add as Skills block</option>
                                <option value="discard">Discard (noise)</option>
                              </select>
                            </div>
                          </div>
                          <div className="mt-2 max-h-28 overflow-y-auto rounded-lg bg-white/80 px-3 py-2 font-mono text-[11px] text-slate-700">
                            {u.lines.map((line, i) => (
                              <div key={i}>{line}</div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {reviewTab === 'json' && (
                <pre className="max-h-[55vh] overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[11.5px] leading-relaxed text-emerald-300">
                  {jsonString}
                </pre>
              )}

              {reviewTab === 'yaml' && (
                <pre className="max-h-[55vh] overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[11.5px] leading-relaxed text-sky-300">
                  {yamlString}
                </pre>
              )}

              {reviewTab === 'raw' && (
                <pre className="max-h-[55vh] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[11.5px] leading-relaxed text-slate-700">
                  {result.rawText || '(No text extracted)'}
                </pre>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-medium text-slate-600">Target Template:</span>
                <select
                  value={targetTemplate}
                  onChange={(e) => setTargetTemplate(e.target.value as TemplateId)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                >
                  {TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                      {tpl.id === result.suggestedTemplate ? ' (Recommended)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleClose}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCommitImport}
                  disabled={result.sections.length === 0 && result.unstructured.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-40"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Import into Builder
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
