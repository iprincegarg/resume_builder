import type {
  BulletItem,
  CompactItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ListEntryItem,
  ResumeHeader,
  ResumeSection,
  SectionColumn,
  SectionType,
  SkillGroup,
} from '../types/resume';
import type {
  CanonicalImportResult,
  MatchConfidence,
  ParsedSectionBlock,
  ParseWarning,
  UnstructuredBlock,
} from '../types/import';
import { createId } from './ids';

const MONTH_MAP: Record<string, string> = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12',
};

const EXACT_HEADINGS: Record<string, SectionType> = {
  summary: 'summary',
  experience: 'experience',
  education: 'education',
  skills: 'skills',
  projects: 'projects',
  certifications: 'certifications',
  languages: 'languages',
  awards: 'awards',
  publications: 'publications',
  strengths: 'strengths',
  achievements: 'achievements',
  volunteering: 'volunteering',
};

const SYNONYM_HEADINGS: { type: SectionType; aliases: string[] }[] = [
  {
    type: 'summary',
    aliases: [
      'professional summary', 'executive summary', 'career summary',
      'profile', 'about', 'about me', 'objective', 'career objective',
      'professional profile', 'overview', 'personal statement', 'bio',
    ],
  },
  {
    type: 'experience',
    aliases: [
      'work experience', 'professional experience', 'employment history',
      'employment', 'career history', 'work history', 'relevant experience',
      'professional background', 'experience history', 'positions held',
      'career', 'internship experience', 'internships',
    ],
  },
  {
    type: 'education',
    aliases: [
      'academic background', 'academic history', 'education background',
      'qualifications', 'educational qualifications', 'academics',
      'education and training', 'degrees', 'schooling',
    ],
  },
  {
    type: 'skills',
    aliases: [
      'technical skills', 'core competencies', 'core skills', 'key skills',
      'tech stack', 'technologies', 'tools and technologies', 'tools',
      'skills and tools', 'expertise', 'areas of expertise',
      'technical expertise', 'competencies', 'skills and abilities',
      'programming languages', 'software skills', 'hard skills', 'soft skills',
    ],
  },
  {
    type: 'projects',
    aliases: [
      'personal projects', 'key projects', 'selected projects',
      'notable projects', 'academic projects', 'side projects', 'portfolio',
      'open source', 'open source projects', 'case studies',
    ],
  },
  {
    type: 'certifications',
    aliases: [
      'licenses and certifications', 'licenses', 'certificates',
      'certifications and licenses', 'professional certifications',
      'certifications and courses', 'courses', 'training',
      'credentials', 'accreditations',
    ],
  },
  {
    type: 'languages',
    aliases: ['spoken languages', 'language skills', 'languages spoken'],
  },
  {
    type: 'awards',
    aliases: [
      'awards and honors', 'honors and awards', 'honors', 'recognition',
      'honours', 'distinctions', 'scholarships', 'prizes',
    ],
  },
  {
    type: 'publications',
    aliases: [
      'research', 'research and publications', 'papers', 'articles',
      'published work', 'presentations', 'talks', 'speaking',
    ],
  },
  {
    type: 'strengths',
    aliases: ['core strengths', 'key strengths', 'personal strengths', 'traits'],
  },
  {
    type: 'achievements',
    aliases: [
      'key achievements', 'accomplishments', 'notable achievements',
      'career highlights', 'highlights', 'impact', 'selected achievements',
    ],
  },
  {
    type: 'volunteering',
    aliases: [
      'volunteer', 'volunteer experience', 'volunteer work',
      'community service', 'community', 'community involvement',
      'extracurricular', 'extracurricular activities', 'leadership and service',
    ],
  },
];

const NOISE_LINE_RE = /^(page\s+\d+(\s*(of|\/)\s*\d+)?|\d+\s*\/\s*\d+|\d+|confidential|resume|curriculum vitae|cv)$/i;
const BULLET_PREFIX_RE = /^(?:[•●▪◦‣▸►\-–—*]|\d+[.)])\s+/;
const DATE_RANGE_RE =
  /((?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:[-–—]|to)\s*(?:present|current|now|ongoing|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4}))/i;
const SINGLE_DATE_RE =
  /\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|(?:19|20)\d{2})\b/i;

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/;
const LINKEDIN_RE = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_.-]+/i;
const URL_RE = /(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[a-zA-Z0-9_.-]+|[a-zA-Z0-9-]+\.(?:dev|io|me|com|org|net|co|ai)(?:\/[^\s,;|]*)?)/i;

function normalizeHeading(line: string): string {
  return line
    .trim()
    .replace(/^[•●▪◦#\-=_*|\s]+/, '')
    .replace(/[:\-=_*|]+$/, '')
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function matchHeadingToSection(
  rawLine: string,
): { matched: true; type: SectionType; confidence: 'exact' | 'synonym' } | { matched: false; looksLikeCustomHeading: boolean } {
  const cleaned = rawLine.trim();
  if (!cleaned || cleaned.length > 48) return { matched: false, looksLikeCustomHeading: false };
  if (BULLET_PREFIX_RE.test(cleaned)) return { matched: false, looksLikeCustomHeading: false };
  if (EMAIL_RE.test(cleaned) || URL_RE.test(cleaned)) return { matched: false, looksLikeCustomHeading: false };

  const norm = normalizeHeading(cleaned);
  if (!norm || norm.length < 3) return { matched: false, looksLikeCustomHeading: false };

  if (EXACT_HEADINGS[norm]) {
    return { matched: true, type: EXACT_HEADINGS[norm], confidence: 'exact' };
  }

  for (const entry of SYNONYM_HEADINGS) {
    if (entry.aliases.includes(norm)) {
      return { matched: true, type: entry.type, confidence: 'synonym' };
    }
  }

  // Fuzzy heading check: short ALL CAPS or ends with ":" and looks like a title (not a sentence)
  const wordCount = norm.split(' ').length;
  const endsWithColon = /:\s*$/.test(cleaned);
  const lettersOnly = cleaned.replace(/[^a-zA-Z]/g, '');
  const isAllCaps =
    lettersOnly.length >= 4 &&
    lettersOnly === lettersOnly.toUpperCase() &&
    wordCount <= 4 &&
    !/\d{4}/.test(cleaned);
  const isShortTitle =
    wordCount <= 3 &&
    endsWithColon &&
    !/[.,;!?]$/.test(cleaned.slice(0, -1)) &&
    !/\d{4}/.test(cleaned);

  // Also avoid treating random job titles like "SOFTWARE ENGINEER" as custom headings unless followed by colon or known cue
  const isLikelyCustomWord =
    /^(interests|hobbies|references|patents|conferences|activities|affiliations|memberships|side notes|extra|additional|additional information|other|notes|philosophy|life philosophy|books|favorite books|community|causes|teaching|mentoring|leadership|military|clearance|security clearance)$/i.test(
      norm,
    );

  if (isLikelyCustomWord || (isAllCaps && wordCount <= 3 && !isCommonRoleWord(norm)) || isShortTitle) {
    return { matched: false, looksLikeCustomHeading: true };
  }

  return { matched: false, looksLikeCustomHeading: false };
}

function isCommonRoleWord(norm: string): boolean {
  return /\b(engineer|developer|manager|director|analyst|designer|consultant|intern|lead|specialist|architect|officer|president|coordinator|associate)\b/i.test(
    norm,
  );
}

function parseSingleDate(raw: string): string {
  const s = raw.trim().toLowerCase().replace(/\./g, '');
  if (/^(present|current|now|ongoing)$/.test(s)) return 'Present';

  const my = s.match(/^([a-z]+)\s+(\d{4})$/);
  if (my && MONTH_MAP[my[1]]) {
    return `${my[2]}-${MONTH_MAP[my[1]]}`;
  }

  const num = s.match(/^(\d{1,2})\/(\d{4})$/);
  if (num) {
    return `${num[2]}-${num[1].padStart(2, '0')}`;
  }

  const yr = s.match(/^(\d{4})$/);
  if (yr) return yr[1];

  return raw.trim();
}

function parseDateRange(line: string): { startDate: string; endDate: string; current: boolean; remainder: string } | null {
  const m = line.match(DATE_RANGE_RE);
  if (!m) return null;
  const parts = m[1].split(/\s*(?:[-–—]|to)\s*/i);
  const startDate = parseSingleDate(parts[0] || '');
  const endRaw = parseSingleDate(parts[1] || '');
  const current = endRaw === 'Present';
  const remainder = line
    .replace(m[1], '')
    .replace(/[()[\]|•·]+\s*$/g, '')
    .replace(/^\s*[()[\]|•·]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return {
    startDate,
    endDate: current ? '' : endRaw,
    current,
    remainder,
  };
}

function stripBullet(line: string): string {
  return line.replace(BULLET_PREFIX_RE, '').trim();
}

function defaultColumnForType(type: SectionType): SectionColumn {
  if (
    type === 'skills' ||
    type === 'languages' ||
    type === 'certifications' ||
    type === 'awards' ||
    type === 'strengths' ||
    type === 'achievements' ||
    type === 'my_time'
  ) {
    return 'sidebar';
  }
  return 'main';
}

function buildExperienceItems(lines: string[]): ExperienceItem[] {
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  const pushCurrent = () => {
    if (current) items.push(current);
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || NOISE_LINE_RE.test(raw)) continue;

    const isBullet = BULLET_PREFIX_RE.test(raw);
    const range = !isBullet ? parseDateRange(raw) : null;

    if (range) {
      // A line with a date range typically anchors a role entry
      const prevRole: string = current?.role ?? '';
      const prevCompany: string = current?.company ?? '';
      if (current && (current.bullets.length > 0 || current.startDate)) {
        pushCurrent();
      }
      const cleaned = range.remainder;
      const split = cleaned.split(/\s*(?:@| at |\||—|–| - |,)\s*/i).filter(Boolean);
      const role = split[0] || prevRole || 'Role Title';
      const company = split[1] || prevCompany || '';
      const location = split[2] || '';

      current = {
        id: createId('exp'),
        role,
        company,
        location,
        startDate: range.startDate,
        endDate: range.endDate,
        current: range.current,
        bullets: [],
      };
      continue;
    }

    if (isBullet) {
      const text = stripBullet(raw);
      if (!current) {
        current = {
          id: createId('exp'),
          role: 'Role Title',
          company: '',
          location: '',
          startDate: '',
          endDate: '',
          current: false,
          bullets: [],
        };
      }
      if (text) current.bullets.push({ id: createId('b'), text });
      continue;
    }

    // Non-bullet line without date range
    if (!current) {
      // Check if next line has a date range or looks like company
      const split = raw.split(/\s*(?:\||—|–| - | at )\s*/i).filter(Boolean);
      current = {
        id: createId('exp'),
        role: split[0] || raw,
        company: split[1] || '',
        location: split[2] || '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [],
      };
    } else if (!current.company && raw.length < 70) {
      const split = raw.split(/\s*(?:\||,)\s*/).filter(Boolean);
      current.company = split[0] || raw;
      if (split[1] && !current.location) current.location = split[1];
    } else if (raw.length > 55 && current.bullets.length > 0) {
      // Likely wrapped continuation of previous bullet
      current.bullets[current.bullets.length - 1].text += ` ${raw}`;
    } else {
      current.bullets.push({ id: createId('b'), text: raw });
    }
  }

  pushCurrent();
  return items;
}

function buildEducationItems(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  for (const rawLine of lines) {
    const raw = rawLine.trim();
    if (!raw || NOISE_LINE_RE.test(raw)) continue;

    const isBullet = BULLET_PREFIX_RE.test(raw);
    const range = !isBullet ? parseDateRange(raw) : null;
    const gpaMatch = raw.match(/\b(?:gpa|cgpa)[:\s]*([\d.]+(?:\s*\/\s*[\d.]+)?)/i);

    if (range || (!isBullet && /\b(bachelor|master|ph\.?d|b\.?s\.?|m\.?s\.?|b\.?tech|m\.?tech|mba|b\.?a\.?|m\.?a\.?|associate|diploma|university|college|institute)\b/i.test(raw))) {
      if (current && (current.school && current.degree && range)) {
        items.push(current);
        current = null;
      }
      const lineWithoutRange = range ? range.remainder : raw;
      if (!current) {
        const parts = lineWithoutRange.split(/\s*(?:\||—|–|,| - )\s*/).filter(Boolean);
        current = {
          id: createId('edu'),
          degree: parts[0] || lineWithoutRange,
          school: parts[1] || '',
          location: parts[2] || '',
          startDate: range?.startDate || '',
          endDate: range?.endDate || '',
          current: range?.current || false,
          gpa: gpaMatch ? gpaMatch[1] : '',
          highlights: [],
        };
      } else {
        if (range) {
          current.startDate = range.startDate;
          current.endDate = range.endDate;
          current.current = range.current;
        }
        if (lineWithoutRange && !current.school) {
          current.school = lineWithoutRange;
        } else if (lineWithoutRange && !isBullet) {
          current.highlights.push({ id: createId('b'), text: lineWithoutRange });
        }
      }
      continue;
    }

    if (!current) {
      current = {
        id: createId('edu'),
        degree: raw,
        school: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        gpa: gpaMatch ? gpaMatch[1] : '',
        highlights: [],
      };
      continue;
    }

    if (gpaMatch && !current.gpa) {
      current.gpa = gpaMatch[1];
    } else if (isBullet) {
      current.highlights.push({ id: createId('b'), text: stripBullet(raw) });
    } else if (!current.school && raw.length < 70) {
      current.school = raw;
    } else {
      current.highlights.push({ id: createId('b'), text: raw });
    }
  }

  if (current) items.push(current);
  return items;
}

function buildSkillGroups(lines: string[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  const uncategorized: string[] = [];

  for (const rawLine of lines) {
    const raw = stripBullet(rawLine).trim();
    if (!raw || NOISE_LINE_RE.test(raw)) continue;

    // Detect "Category: skill1, skill2, skill3"
    const catMatch = raw.match(/^([A-Za-z0-9 &/+.#-]{2,28}):\s*(.+)$/);
    if (catMatch) {
      const skills = catMatch[2]
        .split(/[,;|•●]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length < 40);
      if (skills.length > 0) {
        groups.push({
          id: createId('sg'),
          category: catMatch[1].trim(),
          skills,
        });
        continue;
      }
    }

    const tokens = raw
      .split(/[,;|•●]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length < 42);
    uncategorized.push(...tokens);
  }

  if (uncategorized.length > 0) {
    groups.push({
      id: createId('sg'),
      category: groups.length > 0 ? 'Additional Skills' : 'Core Skills',
      skills: Array.from(new Set(uncategorized)),
    });
  }

  return groups;
}

function buildLanguages(lines: string[]): LanguageItem[] {
  const items: LanguageItem[] = [];
  for (const rawLine of lines) {
    const raw = stripBullet(rawLine).trim();
    if (!raw || NOISE_LINE_RE.test(raw)) continue;
    const m = raw.match(/^([A-Za-z ]+?)(?:\s*[:\-–—(]\s*([A-Za-z0-9 /+]+)\)?)?$/);
    if (!m) continue;
    const name = m[1].trim();
    const level = (m[2] || 'Proficient').trim();
    let rating = 3;
    if (/native|bilingual|mother/i.test(level)) rating = 5;
    else if (/fluent|c2|full/i.test(level)) rating = 4;
    else if (/intermediate|b1|b2|conversational/i.test(level)) rating = 3;
    else if (/basic|beginner|elementary|a1|a2/i.test(level)) rating = 2;
    items.push({ id: createId('lang'), name, level, rating });
  }
  return items;
}

function buildCompactItems(lines: string[]): CompactItem[] {
  const items: CompactItem[] = [];
  for (const rawLine of lines) {
    const raw = stripBullet(rawLine).trim();
    if (!raw || NOISE_LINE_RE.test(raw)) continue;
    const split = raw.split(/\s*[:\-–—]\s+/);
    if (split.length >= 2 && split[0].length <= 60) {
      items.push({
        id: createId('cmp'),
        title: split[0].trim(),
        description: split.slice(1).join(' — ').trim(),
      });
    } else {
      // Split cleanly at a word boundary instead of cutting mid-word
      let title = raw;
      let description = '';
      if (raw.length > 52) {
        const cut = raw.lastIndexOf(' ', 52);
        if (cut > 18) {
          title = raw.slice(0, cut).trim();
          description = raw.slice(cut).trim();
        }
      }
      items.push({
        id: createId('cmp'),
        title,
        description,
      });
    }
  }
  return items;
}

function buildListEntries(lines: string[]): ListEntryItem[] {
  const items: ListEntryItem[] = [];
  let current: ListEntryItem | null = null;

  for (const rawLine of lines) {
    const raw = rawLine.trim();
    if (!raw || NOISE_LINE_RE.test(raw)) continue;

    const isBullet = BULLET_PREFIX_RE.test(raw);
    const dateMatch = !isBullet ? raw.match(SINGLE_DATE_RE) : null;
    const linkMatch = raw.match(URL_RE);

    if (isBullet) {
      const text = stripBullet(raw);
      if (!current) {
        current = {
          id: createId('item'),
          title: text.slice(0, 48),
          subtitle: '',
          date: '',
          link: linkMatch ? linkMatch[0] : '',
          description: text.length > 48 ? text : '',
          bullets: [],
        };
      } else {
        current.bullets.push({ id: createId('b'), text });
      }
      continue;
    }

    if (!current || dateMatch || (raw.length < 60 && current.bullets.length > 0)) {
      if (current) items.push(current);
      const dateStr = dateMatch ? parseSingleDate(dateMatch[1]) : '';
      const cleaned = raw
        .replace(dateMatch ? dateMatch[0] : '', '')
        .replace(/[()[\]|]+$/g, '')
        .trim();
      const parts = cleaned.split(/\s*(?:\||—|–| - )\s*/).filter(Boolean);
      current = {
        id: createId('item'),
        title: parts[0] || cleaned || raw,
        subtitle: parts[1] || '',
        date: dateStr,
        link: linkMatch ? linkMatch[0] : '',
        description: '',
        bullets: [],
      };
    } else if (!current.description) {
      current.description = raw;
    } else {
      const bullets: BulletItem[] = current.bullets;
      bullets.push({ id: createId('b'), text: raw });
    }
  }

  if (current) items.push(current);
  return items;
}

export function buildTypedSection(
  heading: string,
  rawLines: string[],
  type: SectionType,
  column?: SectionColumn,
): ResumeSection {
  const id = createId('sec');
  const col = column ?? defaultColumnForType(type);
  const title = heading.trim() || type.replace('_', ' ');

  switch (type) {
    case 'summary':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        content: rawLines.map(stripBullet).filter(Boolean).join(' ').trim(),
      };
    case 'experience':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        items: buildExperienceItems(rawLines),
      };
    case 'education':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        items: buildEducationItems(rawLines),
      };
    case 'skills':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        groups: buildSkillGroups(rawLines),
      };
    case 'languages':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        items: buildLanguages(rawLines),
      };
    case 'strengths':
    case 'achievements':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        items: buildCompactItems(rawLines),
      };
    case 'my_time':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        items: [],
      };
    case 'projects':
    case 'certifications':
    case 'awards':
    case 'publications':
    case 'volunteering':
    case 'custom':
      return {
        id,
        type,
        title,
        visible: true,
        column: col,
        items: buildListEntries(rawLines),
      };
  }
}

function extractHeader(preambleLines: string[]): { header: ResumeHeader; leftover: string[] } {
  const joined = preambleLines.join(' \n ');
  const email = joined.match(EMAIL_RE)?.[0] || '';
  const phone = joined.match(PHONE_RE)?.[0]?.trim() || '';
  const linkedin = joined.match(LINKEDIN_RE)?.[0]?.replace(/^https?:\/\/(www\.)?/i, '') || '';

  let website = '';
  const allUrls = joined.match(new RegExp(URL_RE.source, 'gi')) || [];
  for (const u of allUrls) {
    if (!/linkedin\.com/i.test(u) && !u.includes('@')) {
      website = u.replace(/^https?:\/\/(www\.)?/i, '');
      break;
    }
  }

  let fullName = '';
  let headline = '';
  let location = '';
  const leftover: string[] = [];

  for (const rawLine of preambleLines) {
    const line = rawLine.trim();
    if (!line || NOISE_LINE_RE.test(line)) continue;

    // Skip contact-only lines
    const strippedContact = line
      .replace(EMAIL_RE, '')
      .replace(PHONE_RE, '')
      .replace(LINKEDIN_RE, '')
      .replace(URL_RE, '')
      .replace(/[|•·,;\-/\s]+/g, ' ')
      .trim();

    if (!strippedContact) continue;

    if (!fullName && strippedContact.length <= 42 && !/\d{3}/.test(strippedContact)) {
      fullName = strippedContact;
      continue;
    }

    if (
      !location &&
      /\b([A-Z][a-z]+,\s*[A-Z]{2}|India|USA|UK|Canada|Remote|Germany|Singapore|Australia|London|New York|San Francisco|Bangalore|Bengaluru|Mumbai|Delhi|Hyderabad|Pune|Austin|Seattle)\b/.test(
        strippedContact,
      ) &&
      strippedContact.length < 48
    ) {
      location = strippedContact;
      continue;
    }

    if (!headline && strippedContact.length <= 95 && !EMAIL_RE.test(line)) {
      headline = strippedContact;
      continue;
    }

    leftover.push(line);
  }

  return {
    header: {
      fullName: fullName || 'Imported Resume',
      headline,
      email,
      phone,
      location,
      linkedin,
      website,
    },
    leftover,
  };
}

export function parseRawLinesToCanonical(params: {
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  fileSizeBytes: number;
  pageCount: number;
  detectedLayout: 'single' | 'double';
  lines: string[];
  rawText: string;
  extractionWarnings?: ParseWarning[];
}): CanonicalImportResult {
  const warnings: ParseWarning[] = [...(params.extractionWarnings || [])];
  const nonEmptyLines = params.lines
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 0 && !NOISE_LINE_RE.test(l));

  if (nonEmptyLines.length === 0) {
    warnings.push({
      severity: 'error',
      message:
        'No selectable text found. This looks like a scanned or image-only PDF. Try uploading a text-based PDF or DOCX file.',
    });
    return {
      fileName: params.fileName,
      fileType: params.fileType,
      fileSizeBytes: params.fileSizeBytes,
      pageCount: params.pageCount,
      detectedLayout: params.detectedLayout,
      rawText: '',
      header: {
        fullName: 'Imported Resume',
        headline: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        website: '',
      },
      sections: [],
      unstructured: [],
      warnings,
      suggestedTemplate: 'minimalist',
      parseRate: 0,
    };
  }

  // Split document into preamble (header) + sections
  const preamble: string[] = [];
  const rawSections: {
    heading: string;
    matchedType: SectionType;
    confidence: MatchConfidence;
    lines: string[];
  }[] = [];

  let activeSection: (typeof rawSections)[number] | null = null;

  for (const line of nonEmptyLines) {
    const match = matchHeadingToSection(line);
    if (match.matched) {
      if (activeSection) rawSections.push(activeSection);
      activeSection = {
        heading: line.replace(/[:\-=_*|]+$/, '').trim(),
        matchedType: match.type,
        confidence: match.confidence,
        lines: [],
      };
      continue;
    }

    if (match.looksLikeCustomHeading && activeSection !== null) {
      rawSections.push(activeSection);
      activeSection = {
        heading: line.replace(/[:\-=_*|]+$/, '').trim(),
        matchedType: 'custom',
        confidence: 'custom',
        lines: [],
      };
      continue;
    }

    if (!activeSection) {
      preamble.push(line);
    } else {
      activeSection.lines.push(line);
    }
  }
  if (activeSection) rawSections.push(activeSection);

  const { header, leftover } = extractHeader(preamble);

  // Build parsed sections
  const sections: ParsedSectionBlock[] = [];
  const unstructured: UnstructuredBlock[] = [];

  if (leftover.length > 0) {
    unstructured.push({
      id: createId('unstr'),
      label: 'Header / Pre-section lines (unmatched)',
      lines: leftover,
      destination: rawSections.some((s) => s.matchedType === 'summary') ? 'discard' : 'summary',
    });
  }

  if (rawSections.length === 0 && nonEmptyLines.length > 0) {
    // Entire body couldn't be segmented — put it safely into unstructured!
    warnings.push({
      severity: 'warning',
      message:
        'Could not detect clear section headings. All body lines were placed in Unstructured Content so nothing is lost.',
    });
    unstructured.push({
      id: createId('unstr'),
      label: 'Unsegmented Resume Text',
      lines: nonEmptyLines.slice(Math.min(4, nonEmptyLines.length)),
      destination: 'custom',
    });
  }

  for (const rs of rawSections) {
    if (rs.lines.length === 0) continue;
    const built = buildTypedSection(rs.heading, rs.lines, rs.matchedType);
    sections.push({
      id: built.id,
      originalHeading: rs.heading,
      matchedType: rs.matchedType,
      confidence: rs.confidence,
      include: true,
      rawLines: rs.lines,
      section: built,
    });
  }

  // Warnings & diagnostics
  if (!header.email) {
    warnings.push({
      severity: 'warning',
      message: 'No email address detected — please verify your header contact details.',
    });
  }
  if (!sections.some((s) => s.matchedType === 'experience')) {
    warnings.push({
      severity: 'info',
      message: 'No Experience section was automatically matched. Check Custom / Unstructured blocks to reassign if needed.',
    });
  }
  if (params.detectedLayout === 'double') {
    warnings.push({
      severity: 'info',
      message: 'Two-column PDF layout detected — coordinate-aware column sorting was applied. Double-check section order below.',
    });
  }
  const customCount = sections.filter((s) => s.confidence === 'custom').length;
  if (customCount > 0) {
    warnings.push({
      severity: 'info',
      message: `${customCount} unrecognized heading${customCount > 1 ? 's were' : ' was'} preserved as Custom section${customCount > 1 ? 's' : ''} so no content is lost.`,
    });
  }

  // Estimate ATS parse rate (0-100)
  let score = 0;
  if (header.fullName && header.fullName !== 'Imported Resume') score += 12;
  if (header.email) score += 12;
  if (header.phone) score += 8;
  if (sections.some((s) => s.matchedType === 'experience')) score += 20;
  if (sections.some((s) => s.matchedType === 'education')) score += 15;
  if (sections.some((s) => s.matchedType === 'skills')) score += 15;
  const matchedRatio =
    sections.length > 0
      ? sections.filter((s) => s.confidence === 'exact' || s.confidence === 'synonym').length /
        sections.length
      : 0;
  score += Math.round(matchedRatio * 18);
  const parseRate = Math.min(100, Math.max(10, score));

  return {
    fileName: params.fileName,
    fileType: params.fileType,
    fileSizeBytes: params.fileSizeBytes,
    pageCount: params.pageCount,
    detectedLayout: params.detectedLayout,
    rawText: params.rawText,
    header,
    sections,
    unstructured,
    warnings,
    suggestedTemplate: params.detectedLayout === 'double' ? 'double-column' : 'ivy-league',
    parseRate,
  };
}
