import type { ResumeDocument, ResumeSection } from '../types/resume';
import { isContactFieldVisible } from './contactFields';
import { validateDateRange } from './validateDateRange';

export type AtsCategoryId =
  | 'essentials'
  | 'sections'
  | 'content'
  | 'tailoring'
  | 'structure';

export type AtsCheckStatus = 'pass' | 'warning' | 'critical';

export interface AtsCheckResult {
  id: string;
  category: AtsCategoryId;
  title: string;
  status: AtsCheckStatus;
  score: number;
  maxScore: number;
  summary: string;
  suggestion: string;
  targetSectionId?: string;
  examples?: string[];
}

export interface AtsCategorySummary {
  id: AtsCategoryId;
  label: string;
  score: number;
  maxScore: number;
  percent: number;
}

export interface JdMatchResult {
  hasJd: boolean;
  matchPercent: number;
  matched: string[];
  missing: string[];
  totalKeywords: number;
}

export interface AtsReport {
  overallScore: number;
  gradeLabel: string;
  passCount: number;
  warningCount: number;
  criticalCount: number;
  categories: AtsCategorySummary[];
  checks: AtsCheckResult[];
  jdMatch: JdMatchResult;
  wordCount: number;
  bulletCount: number;
  quantifiedBulletCount: number;
  skillsCount: number;
}

const STRONG_ACTION_VERBS = new Set([
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'boosted',
  'championed', 'collaborated', 'consolidated', 'created', 'cut', 'decreased',
  'defined', 'delivered', 'deployed', 'designed', 'developed', 'directed',
  'drove', 'eliminated', 'enabled', 'engineered', 'enhanced', 'established',
  'exceeded', 'executed', 'expanded', 'expedited', 'formulated', 'founded',
  'generated', 'grew', 'guided', 'headed', 'implemented', 'improved',
  'increased', 'initiated', 'innovated', 'integrated', 'launched', 'led',
  'lowered', 'managed', 'mentored', 'migrated', 'modernized', 'negotiated',
  'onboarded', 'optimized', 'orchestrated', 'owned', 'partnered', 'piloted',
  'pioneered', 'planned', 'prioritised', 'prioritized', 'produced', 'raised',
  'rebuilt', 'redesigned', 'reduced', 'reengineered', 'refactored', 'released',
  'resolved', 'restructured', 'revamped', 'scaled', 'shipped', 'simplified',
  'spearheaded', 'standardized', 'streamlined', 'strengthened', 'supervised',
  'surpassed', 'transformed', 'trimmed', 'unified', 'upgraded', 'validated',
]);

const WEAK_CLICHES = [
  'responsible for',
  'worked on',
  'helped with',
  'tasked with',
  'duties included',
  'hard worker',
  'team player',
  'detail-oriented',
  'detail oriented',
  'go-getter',
  'self-starter',
  'think outside the box',
  'synergy',
  'a lot of',
  'very good',
  'fast learner',
  'passionate about',
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your',
  'you', 'are', 'our', 'their', 'about', 'into', 'over', 'more', 'than', 'also',
  'such', 'work', 'working', 'experience', 'years', 'year', 'role', 'team',
  'ability', 'skills', 'skill', 'strong', 'good', 'great', 'high', 'using',
  'used', 'based', 'across', 'through', 'within', 'including', 'preferred',
  'required', 'plus', 'must', 'like', 'help', 'build', 'make', 'ensure',
  'support', 'develop', 'manage', 'drive', 'lead', 'create', 'new', 'well',
  'both', 'other', 'who', 'what', 'when', 'where', 'which', 'will', 'would',
  'should', 'could', 'been', 'being', 'were', 'was', 'has', 'had', 'not',
  'but', 'all', 'any', 'can', 'may', 'etc', 'per', 'job', 'description',
  'company', 'candidate', 'looking', 'seeking', 'join', 'responsibilities',
  'requirements', 'qualifications', 'bonus', 'nice', 'preferred', 'excellent',
  'proven', 'track', 'record', 'understanding', 'knowledge', 'familiarity',
  'hands', 'environment', 'fast', 'paced', 'able', 'degree', 'bachelor',
  'master', 'computer', 'science', 'related', 'field', 'minimum', 'least',
  'deep', 'solid', 'demonstrated', 'effective', 'written', 'verbal',
]);

// High-signal multi-word phrases common in tech, product, business, and design JDs
const KNOWN_PHRASES = [
  'product management', 'product strategy', 'product roadmap', 'go to market',
  'user experience', 'user research', 'design system', 'machine learning',
  'artificial intelligence', 'generative ai', 'agentic ai', 'large language models',
  'prompt engineering', 'system design', 'data analysis', 'data science',
  'project management', 'stakeholder management', 'cross-functional',
  'customer retention', 'conversion rate', 'a/b testing', 'ab testing',
  'agile', 'scrum', 'kanban', 'ci/cd', 'rest api', 'graphql', 'react',
  'typescript', 'javascript', 'node.js', 'next.js', 'python', 'java',
  'sql', 'postgresql', 'mongodb', 'redis', 'docker', 'kubernetes', 'aws',
  'azure', 'gcp', 'figma', 'jira', 'confluence', 'analytics', 'kpi', 'kpis',
  'okr', 'okrs', 'prd', 'saas', 'b2b', 'b2c', 'llm', 'llms', 'rag', 'nlp',
  'tailwind', 'playwright', 'testing', 'automation', 'seo', 'crm', 'erp',
  'roadmap', 'prioritization', 'wireframing', 'prototyping', 'monetization',
  'onboarding', 'lifecycle', 'growth', 'revenue', 'arr', 'csat', 'nps',
  'tensorflow', 'pytorch', 'spark', 'kafka', 'snowflake', 'tableau', 'power bi',
  'excel', 'git', 'github', 'linux', 'microservices', 'serverless', 'devops',
  'security', 'compliance', 'gdpr', 'accessibility', 'performance', 'scalability',
];

function collectSectionText(sec: ResumeSection): string {
  switch (sec.type) {
    case 'summary':
      return sec.content;
    case 'experience':
      return sec.items
        .map((i) => [i.role, i.company, i.location, ...i.bullets.map((b) => b.text)].join(' '))
        .join(' ');
    case 'education':
      return sec.items
        .map((i) => [i.degree, i.school, i.gpa || '', ...i.highlights.map((h) => h.text)].join(' '))
        .join(' ');
    case 'skills':
      return sec.groups.map((g) => [g.category, ...g.skills].join(' ')).join(' ');
    case 'languages':
      return sec.items.map((l) => `${l.name} ${l.level}`).join(' ');
    case 'strengths':
    case 'achievements':
      return sec.items.map((i) => `${i.title} ${i.description}`).join(' ');
    case 'my_time':
      return sec.items.map((i) => i.label).join(' ');
    default:
      return sec.items
        .map((i) => [i.title, i.subtitle, i.description, ...i.bullets.map((b) => b.text)].join(' '))
        .join(' ');
  }
}

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

function extractJdKeywords(jd: string): string[] {
  const lower = jd.toLowerCase();
  const found = new Set<string>();

  // 1. Capture known high-signal phrases & technical terms
  for (const phrase of KNOWN_PHRASES) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
    if (re.test(lower)) {
      found.add(phrase);
    }
  }

  // 2. Capture frequent single meaningful tokens (appearing >= 2 times, or capitalized acronyms)
  const counts = new Map<string, number>();
  const tokens = lower.match(/[a-z][a-z0-9+#.-]{2,}/g) || [];
  for (const tok of tokens) {
    const clean = tok.replace(/[.,;:'"()]+$/g, '');
    if (clean.length < 3 || STOP_WORDS.has(clean) || /^\d+$/.test(clean)) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }

  const sortedExtras = Array.from(counts.entries())
    .filter(([tok, cnt]) => cnt >= 2 && !found.has(tok))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14);

  for (const [tok] of sortedExtras) {
    found.add(tok);
  }

  return Array.from(found).slice(0, 28);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function analyzeResumeAts(doc: ResumeDocument): AtsReport {
  const visible = doc.sections.filter((s) => s.visible);
  const { header, settings } = doc;
  const targetJd = doc.atsMeta?.targetJobDescription?.trim() || '';

  const allText = [
    header.fullName,
    header.headline,
    header.email,
    header.location,
    ...visible.map(collectSectionText),
  ].join(' ');
  const lowerAllText = allText.toLowerCase();
  const wordCount = countWords(allText);

  const summarySec = visible.find((s) => s.type === 'summary');
  const expSec = visible.find((s) => s.type === 'experience');
  const eduSec = visible.find((s) => s.type === 'education');
  const skillsSec = visible.find((s) => s.type === 'skills');

  // Collect all bullets across experience + projects/custom
  const experienceBullets: { text: string; sectionId: string }[] = [];
  for (const sec of visible) {
    if (sec.type === 'experience') {
      for (const item of sec.items) {
        for (const b of item.bullets) {
          if (b.text.trim()) experienceBullets.push({ text: b.text.trim(), sectionId: sec.id });
        }
      }
    } else if (
      sec.type === 'projects' ||
      sec.type === 'volunteering' ||
      sec.type === 'custom'
    ) {
      for (const item of sec.items) {
        for (const b of item.bullets) {
          if (b.text.trim()) experienceBullets.push({ text: b.text.trim(), sectionId: sec.id });
        }
      }
    }
  }

  const allSkills: string[] = [];
  if (skillsSec && skillsSec.type === 'skills') {
    for (const grp of skillsSec.groups) {
      for (const sk of grp.skills) {
        if (sk.trim()) allSkills.push(sk.trim());
      }
    }
  }

  const checks: AtsCheckResult[] = [];

  // ── 1. ATS ESSENTIALS (20 pts) ─────────────────────────────────────────────
  const emailShown = isContactFieldVisible('email', header, settings);
  const validEmail = emailShown && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(header.email.trim());
  checks.push({
    id: 'email',
    category: 'essentials',
    title: 'Valid Email Address',
    status: validEmail ? 'pass' : 'critical',
    score: validEmail ? 6 : 0,
    maxScore: 6,
    summary: validEmail
      ? `Detected: ${header.email}`
      : emailShown
        ? 'Missing or invalid email address'
        : 'Email is hidden in Design → Contact Details',
    suggestion: validEmail
      ? 'Great — recruiters and ATS systems can extract your email cleanly.'
      : 'Enable and add a valid, professional email address in the header.',
  });

  const phoneShown = isContactFieldVisible('phone', header, settings);
  const validPhone = phoneShown && header.phone.replace(/\D/g, '').length >= 8;
  checks.push({
    id: 'phone',
    category: 'essentials',
    title: 'Phone Number',
    status: validPhone ? 'pass' : 'warning',
    score: validPhone ? 4 : 0,
    maxScore: 4,
    summary: validPhone
      ? 'Readable phone number found'
      : phoneShown
        ? 'Missing or incomplete phone number'
        : 'Phone is hidden in Design → Contact Details',
    suggestion: validPhone
      ? 'Phone number is present and clearly formatted.'
      : 'Include a reachable phone number with country/area code in the header.',
  });

  const locationShown = isContactFieldVisible('location', header, settings);
  const hasLocation =
    locationShown &&
    header.location.trim().length >= 2 &&
    !/^city,?\s*country$/i.test(header.location.trim());
  checks.push({
    id: 'location',
    category: 'essentials',
    title: 'Location',
    status: hasLocation ? 'pass' : 'warning',
    score: hasLocation ? 3 : 1,
    maxScore: 3,
    summary: hasLocation
      ? `Location: ${header.location}`
      : locationShown
        ? 'Location is missing or placeholder'
        : 'Location is hidden in Design → Contact Details',
    suggestion: hasLocation
      ? 'City/country helps recruiters filter by time zone or hybrid eligibility.'
      : 'Add your city and country (or "Remote") in the header.',
  });

  const hasLinks =
    (isContactFieldVisible('linkedin', header, settings) && header.linkedin.trim().length > 4) ||
    (isContactFieldVisible('website', header, settings) && header.website.trim().length > 4) ||
    (isContactFieldVisible('github', header, settings) && (header.github || '').trim().length > 4);
  checks.push({
    id: 'links',
    category: 'essentials',
    title: 'LinkedIn / Portfolio Link',
    status: hasLinks ? 'pass' : 'warning',
    score: hasLinks ? 3 : 0,
    maxScore: 3,
    summary: hasLinks ? 'Online profile link included' : 'No visible LinkedIn, website, or GitHub link',
    suggestion: hasLinks
      ? 'Great — recruiters frequently check LinkedIn or portfolio URLs.'
      : 'Add your LinkedIn, website, or GitHub URL in Design → Contact Details.',
  });

  const hasRealName =
    header.fullName.trim().length >= 3 &&
    !/^(your full name|imported resume)$/i.test(header.fullName.trim());
  const hasHeadline =
    header.headline.trim().length >= 5 &&
    !/^target role/i.test(header.headline.trim());
  checks.push({
    id: 'headline',
    category: 'essentials',
    title: 'Name & Target Role Headline',
    status: hasRealName && hasHeadline ? 'pass' : 'warning',
    score: (hasRealName ? 2 : 0) + (hasHeadline ? 2 : 0),
    maxScore: 4,
    summary:
      hasRealName && hasHeadline
        ? 'Clear name and target role headline'
        : 'Add a specific role title under your name',
    suggestion:
      hasRealName && hasHeadline
        ? 'Your headline helps ATS match your target job family immediately.'
        : 'Include your full name and a targeted headline (e.g., "Senior Product Manager | AI & SaaS").',
  });

  // ── 2. RESUME SECTIONS (20 pts) ────────────────────────────────────────────
  const requiredDefs = [
    { key: 'summary', label: 'Summary Section', sec: summarySec, pts: 4 },
    { key: 'experience', label: 'Work Experience Section', sec: expSec, pts: 7 },
    { key: 'education', label: 'Education Section', sec: eduSec, pts: 4 },
    { key: 'skills', label: 'Skills Section', sec: skillsSec, pts: 5 },
  ];

  for (const req of requiredDefs) {
    const present = Boolean(req.sec);
    const hasContent = req.sec ? collectSectionText(req.sec).trim().length > 10 : false;
    checks.push({
      id: `sec-${req.key}`,
      category: 'sections',
      title: req.label,
      status: present && hasContent ? 'pass' : req.key === 'experience' ? 'critical' : 'warning',
      score: present && hasContent ? req.pts : present ? Math.round(req.pts / 2) : 0,
      maxScore: req.pts,
      summary:
        present && hasContent
          ? `Visible as "${req.sec?.title}"`
          : present
            ? `"${req.sec?.title}" is empty or very short`
            : `Missing visible ${req.label.replace(' Section', '')} section`,
      suggestion:
        present && hasContent
          ? 'Recognizable section is visible and populated.'
          : `Add or populate a visible ${req.label.replace(' Section', '')} section using a standard ATS heading.`,
      targetSectionId: req.sec?.id,
    });
  }

  // ── 3. CONTENT QUALITY & IMPACT (25 pts) ───────────────────────────────────
  const metricRe = /(\d+\s*%|\$\s*\d|\b\d+[kKmMbBxX+]\b|\b\d+\s*(users|clients|projects|engineers|members|developers|days|weeks|months|years|hours|countries|apps|teams|x|times)\b|\b\d+\.\d+\b)/i;
  const quantified = experienceBullets.filter((b) => metricRe.test(b.text));
  const weakUnquantified = experienceBullets.filter((b) => !metricRe.test(b.text));
  const metricRatio = experienceBullets.length > 0 ? quantified.length / experienceBullets.length : 0;

  checks.push({
    id: 'metrics',
    category: 'content',
    title: 'Quantified Impact & Metrics',
    status:
      experienceBullets.length === 0
        ? 'critical'
        : metricRatio >= 0.45
          ? 'pass'
          : metricRatio >= 0.25
            ? 'warning'
            : 'critical',
    score:
      experienceBullets.length === 0
        ? 0
        : metricRatio >= 0.45
          ? 8
          : metricRatio >= 0.25
            ? 5
            : quantified.length > 0
              ? 3
              : 1,
    maxScore: 8,
    summary:
      experienceBullets.length === 0
        ? 'No bullet points found to evaluate'
        : `${quantified.length} of ${experienceBullets.length} bullets include numbers (${Math.round(metricRatio * 100)}%)`,
    suggestion:
      metricRatio >= 0.45
        ? 'Strong use of numbers, percentages, and scale metrics.'
        : 'Add measurable outcomes (%, $, team size, latency, users, time saved) to more bullets.',
    targetSectionId: expSec?.id,
    examples:
      metricRatio < 0.45
        ? weakUnquantified.slice(0, 3).map((b) => b.text.slice(0, 78) + (b.text.length > 78 ? '…' : ''))
        : undefined,
  });

  // Strong Action Verbs
  const verbStarts = experienceBullets.map((b) => {
    const firstWord = b.text.replace(/[^a-zA-Z\s]/g, '').trim().split(/\s+/)[0]?.toLowerCase() || '';
    return { text: b.text, verb: firstWord, strong: STRONG_ACTION_VERBS.has(firstWord) };
  });
  const strongVerbCount = verbStarts.filter((v) => v.strong).length;
  const verbRatio = experienceBullets.length > 0 ? strongVerbCount / experienceBullets.length : 0;

  checks.push({
    id: 'action-verbs',
    category: 'content',
    title: 'Strong Action Verbs',
    status: verbRatio >= 0.55 ? 'pass' : verbRatio >= 0.3 ? 'warning' : 'critical',
    score: verbRatio >= 0.55 ? 5 : verbRatio >= 0.3 ? 3 : 1,
    maxScore: 5,
    summary:
      experienceBullets.length === 0
        ? 'Add experience bullets starting with action verbs'
        : `${strongVerbCount} of ${experienceBullets.length} bullets start with a strong verb`,
    suggestion:
      verbRatio >= 0.55
        ? 'Bullets lead cleanly with decisive, impact-oriented verbs.'
        : 'Start bullets with verbs like Led, Built, Architected, Reduced, Launched, Automated, or Increased.',
    targetSectionId: expSec?.id,
    examples:
      verbRatio < 0.55
        ? verbStarts
            .filter((v) => !v.strong)
            .slice(0, 3)
            .map((v) => `"${v.verb || '…'}" — ${v.text.slice(0, 62)}…`)
        : undefined,
  });

  // Bullet Length & Fragment Check
  const tooLong = experienceBullets.filter((b) => countWords(b.text) > 30 || b.text.length > 205);
  const tooShort = experienceBullets.filter((b) => countWords(b.text) < 4);
  const lengthIssues = tooLong.length + tooShort.length;

  checks.push({
    id: 'bullet-length',
    category: 'content',
    title: 'Bullet Length & Clarity',
    status: lengthIssues === 0 ? 'pass' : lengthIssues <= 3 ? 'warning' : 'critical',
    score: lengthIssues === 0 ? 4 : lengthIssues <= 3 ? 2 : 1,
    maxScore: 4,
    summary:
      lengthIssues === 0
        ? 'All bullets are crisp and scannable'
        : `${tooLong.length} long bullet(s) · ${tooShort.length} fragment(s) under 4 words`,
    suggestion:
      lengthIssues === 0
        ? 'Great readability — ideal length for a 6-second recruiter scan.'
        : 'Trim bullets over 30 words into 1–2 concise lines and merge tiny broken fragments (e.g., leftovers from PDF import).',
    targetSectionId: expSec?.id,
    examples: [...tooShort.slice(0, 2), ...tooLong.slice(0, 2)].map(
      (b) => `${b.text.slice(0, 74)}${b.text.length > 74 ? '…' : ''}`,
    ),
  });

  // Repetition Check (repeated starting verbs)
  const verbFreq = new Map<string, number>();
  for (const v of verbStarts) {
    if (v.verb.length >= 3) verbFreq.set(v.verb, (verbFreq.get(v.verb) || 0) + 1);
  }
  const repeatedVerbs = Array.from(verbFreq.entries())
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1]);

  checks.push({
    id: 'repetition',
    category: 'content',
    title: 'Word & Verb Variety',
    status: repeatedVerbs.length === 0 ? 'pass' : repeatedVerbs.length <= 2 ? 'warning' : 'critical',
    score: repeatedVerbs.length === 0 ? 4 : repeatedVerbs.length <= 2 ? 2 : 1,
    maxScore: 4,
    summary:
      repeatedVerbs.length === 0
        ? 'Good variety of opening verbs'
        : `${repeatedVerbs.length} opening verb(s) repeated 3+ times`,
    suggestion:
      repeatedVerbs.length === 0
        ? 'Varied phrasing keeps recruiters engaged.'
        : 'Swap repeated starting verbs for sharper alternatives (e.g., Built → Engineered / Shipped / Architected).',
    targetSectionId: expSec?.id,
    examples: repeatedVerbs.slice(0, 4).map(([verb, count]) => `"${verb}" used ${count}×`),
  });

  // Clichés & Filler Check
  const foundCliches = WEAK_CLICHES.filter((phrase) => lowerAllText.includes(phrase));
  checks.push({
    id: 'cliches',
    category: 'content',
    title: 'Avoid Clichés & Weak Phrases',
    status: foundCliches.length === 0 ? 'pass' : 'warning',
    score: foundCliches.length === 0 ? 4 : 1,
    maxScore: 4,
    summary:
      foundCliches.length === 0
        ? 'No weak filler phrases or clichés detected'
        : `Found ${foundCliches.length} cliché/weak phrase(s)`,
    suggestion:
      foundCliches.length === 0
        ? 'Clean, concrete professional wording.'
        : 'Replace generic buzzwords with specific evidence and measurable results.',
    examples: foundCliches.length > 0 ? foundCliches.slice(0, 4).map((c) => `"${c}"`) : undefined,
  });

  // ── 4. TAILORING & SKILLS (20 pts) ─────────────────────────────────────────
  const bloatedChips = allSkills.filter((s) => countWords(s) > 4);
  checks.push({
    id: 'skills-quality',
    category: 'tailoring',
    title: 'Skills Coverage & Clean Tags',
    status:
      allSkills.length >= 8 && bloatedChips.length === 0
        ? 'pass'
        : allSkills.length >= 4
          ? 'warning'
          : 'critical',
    score:
      allSkills.length >= 8 && bloatedChips.length === 0
        ? 8
        : allSkills.length >= 8
          ? 6
          : allSkills.length >= 4
            ? 4
            : 1,
    maxScore: 8,
    summary: `${allSkills.length} skills listed${bloatedChips.length > 0 ? ` · ${bloatedChips.length} combined chip(s)` : ''}`,
    suggestion:
      allSkills.length >= 8 && bloatedChips.length === 0
        ? 'Well-structured, scannable skill keywords.'
        : bloatedChips.length > 0
          ? 'Click combined chips and split them with commas so each skill matches ATS queries cleanly.'
          : 'Aim for 8–20 concise hard & technical skills relevant to your target role.',
    targetSectionId: skillsSec?.id,
    examples: bloatedChips.length > 0 ? bloatedChips.slice(0, 3) : undefined,
  });

  // Target Job Description Keyword Match
  let jdMatch: JdMatchResult = {
    hasJd: false,
    matchPercent: 0,
    matched: [],
    missing: [],
    totalKeywords: 0,
  };

  if (targetJd.length >= 25) {
    const keywords = extractJdKeywords(targetJd);
    const matched: string[] = [];
    const missing: string[] = [];
    for (const kw of keywords) {
      const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(kw)}(?:$|[^a-z0-9])`, 'i');
      if (re.test(lowerAllText)) matched.push(kw);
      else missing.push(kw);
    }
    const matchPercent =
      keywords.length > 0 ? Math.round((matched.length / keywords.length) * 100) : 0;
    jdMatch = {
      hasJd: true,
      matchPercent,
      matched,
      missing,
      totalKeywords: keywords.length,
    };

    const jdScore = Math.round((matchPercent / 100) * 12);
    checks.push({
      id: 'jd-match',
      category: 'tailoring',
      title: 'Job Description Keyword Match',
      status: matchPercent >= 70 ? 'pass' : matchPercent >= 45 ? 'warning' : 'critical',
      score: jdScore,
      maxScore: 12,
      summary: `${matched.length} of ${keywords.length} JD keywords matched (${matchPercent}%)`,
      suggestion:
        matchPercent >= 70
          ? 'Strong alignment with the target job description!'
          : 'Weave missing keywords naturally into your Summary, Skills, or Experience bullets.',
      targetSectionId: skillsSec?.id,
      examples: missing.length > 0 ? missing.slice(0, 6) : undefined,
    });
  } else {
    checks.push({
      id: 'jd-match',
      category: 'tailoring',
      title: 'Job Description Match',
      status: 'warning',
      score: 6,
      maxScore: 12,
      summary: 'No target job description pasted yet (neutral baseline)',
      suggestion:
        'Paste a job posting above to unlock exact keyword match % and missing skill suggestions.',
    });
  }

  // ── 5. STRUCTURE & FORMAT (15 pts) ─────────────────────────────────────────
  const summaryWords =
    summarySec && summarySec.type === 'summary' ? countWords(summarySec.content) : 0;
  checks.push({
    id: 'summary-length',
    category: 'structure',
    title: 'Summary Length',
    status: summaryWords >= 22 && summaryWords <= 95 ? 'pass' : 'warning',
    score: summaryWords >= 22 && summaryWords <= 95 ? 4 : summaryWords > 0 ? 2 : 0,
    maxScore: 4,
    summary:
      summaryWords === 0
        ? 'No summary text yet'
        : `${summaryWords} words (ideal: 25–90 words)`,
    suggestion:
      summaryWords >= 22 && summaryWords <= 95
        ? 'Concise, focused professional summary.'
        : summaryWords < 22
          ? 'Expand your summary to 2–3 crisp sentences highlighting role, years of experience, and biggest win.'
          : 'Trim your summary slightly so recruiters skim it in under 5 seconds.',
    targetSectionId: summarySec?.id,
  });

  checks.push({
    id: 'word-count',
    category: 'structure',
    title: 'Overall Resume Length',
    status: wordCount >= 300 && wordCount <= 1050 ? 'pass' : 'warning',
    score: wordCount >= 300 && wordCount <= 1050 ? 5 : wordCount >= 180 ? 3 : 1,
    maxScore: 5,
    summary: `${wordCount} total words (ideal: 350–950 words / 1–2 pages)`,
    suggestion:
      wordCount >= 300 && wordCount <= 1050
        ? 'Well-balanced content depth for 1–2 pages.'
        : wordCount < 300
          ? 'Add more specific accomplishments, tools, and project context.'
          : 'Consider trimming older or less relevant bullets to keep it focused within 2 pages.',
  });

  // Dates completeness & chronological validity across Experience & Education
  let missingDates = 0;
  let invalidDates = 0;
  const invalidDateExamples: string[] = [];
  if (expSec && expSec.type === 'experience') {
    for (const item of expSec.items) {
      if (!item.startDate.trim() || (!item.current && !item.endDate.trim())) missingDates += 1;
      const v = validateDateRange(item.startDate, item.endDate, item.current);
      if (!v.valid) {
        invalidDates += 1;
        invalidDateExamples.push(`${item.role}: ${v.error}`);
      }
    }
  }
  if (eduSec && eduSec.type === 'education') {
    for (const item of eduSec.items) {
      if (!item.startDate.trim() && !item.endDate.trim()) missingDates += 1;
      const v = validateDateRange(item.startDate, item.endDate, false);
      if (!v.valid) {
        invalidDates += 1;
        invalidDateExamples.push(`${item.degree}: ${v.error}`);
      }
    }
  }
  checks.push({
    id: 'dates',
    category: 'structure',
    title: 'Consistent & Valid Dates',
    status: invalidDates > 0 ? 'critical' : missingDates === 0 ? 'pass' : 'warning',
    score: invalidDates > 0 ? 0 : missingDates === 0 ? 3 : 1,
    maxScore: 3,
    summary:
      invalidDates > 0
        ? `${invalidDates} entry(ies) have an end date earlier than the start date`
        : missingDates === 0
          ? `Formatted uniformly as ${settings.dateFormat}`
          : `${missingDates} experience/education entry(ies) missing dates`,
    suggestion:
      invalidDates > 0
        ? 'Fix chronological order so the end year/month is never earlier than the start year/month.'
        : missingDates === 0
          ? 'Consistent date formatting makes timeline parsing effortless for ATS.'
          : 'Click any "Dates" label on Experience or Education to add complete start/end dates.',
    targetSectionId: expSec?.id || eduSec?.id,
    examples: invalidDateExamples.length > 0 ? invalidDateExamples : undefined,
  });

  // Photo / Layout ATS Hygiene
  checks.push({
    id: 'ats-hygiene',
    category: 'structure',
    title: 'ATS-Safe Format Settings',
    status: settings.showPhoto ? 'warning' : 'pass',
    score: settings.showPhoto ? 2 : 3,
    maxScore: 3,
    summary: settings.showPhoto
      ? 'Header photo is enabled (some US/UK ATS guides prefer off)'
      : `Selectable-text ${settings.pageSize} layout, photo hidden`,
    suggestion: settings.showPhoto
      ? 'For US/UK corporate roles, turning off "Show Header Photo" in Design avoids potential ATS/bias flags.'
      : 'Clean, text-selectable structure optimized for ATS parsing.',
  });

  // Aggregate categories
  const categoryOrder: { id: AtsCategoryId; label: string }[] = [
    { id: 'essentials', label: 'ATS Essentials' },
    { id: 'sections', label: 'Sections' },
    { id: 'content', label: 'Content & Impact' },
    { id: 'tailoring', label: 'Tailoring & Skills' },
    { id: 'structure', label: 'Structure' },
  ];

  const categories: AtsCategorySummary[] = categoryOrder.map((cat) => {
    const items = checks.filter((c) => c.category === cat.id);
    const score = items.reduce((sum, c) => sum + c.score, 0);
    const maxScore = items.reduce((sum, c) => sum + c.maxScore, 0);
    return {
      id: cat.id,
      label: cat.label,
      score,
      maxScore,
      percent: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
    };
  });

  const totalScore = checks.reduce((sum, c) => sum + c.score, 0);
  const totalMax = checks.reduce((sum, c) => sum + c.maxScore, 0);
  const overallScore = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

  const gradeLabel =
    overallScore >= 85
      ? 'ATS-Ready'
      : overallScore >= 70
        ? 'Good — Easy Wins Left'
        : overallScore >= 50
          ? 'Needs Optimization'
          : 'Needs Major Fixes';

  return {
    overallScore,
    gradeLabel,
    passCount: checks.filter((c) => c.status === 'pass').length,
    warningCount: checks.filter((c) => c.status === 'warning').length,
    criticalCount: checks.filter((c) => c.status === 'critical').length,
    categories,
    checks,
    jdMatch,
    wordCount,
    bulletCount: experienceBullets.length,
    quantifiedBulletCount: quantified.length,
    skillsCount: allSkills.length,
  };
}
