import type { ResumeDocument, ResumeSection, SectionType } from '../types/resume';
import { createId } from '../utils/ids';
import { MY_TIME_COLORS } from './designOptions';

export function createSampleResume(): ResumeDocument {
  const now = new Date().toISOString();
  return {
    id: createId('res'),
    title: 'Senior Product Engineer — 2026',
    createdAt: now,
    updatedAt: now,
    templateId: 'double-column',
    settings: {
      pageSize: 'A4',
      fontFamily: "'Inter', sans-serif",
      fontSizeScale: 1,
      lineHeight: 1.42,
      marginMm: 14,
      sectionGapPx: 18,
      accentColor: '#0d9488',
      backgroundPattern: 'none',
      dateFormat: 'MMM YYYY',
      skillsDisplayMode: 'pills',
      showIcons: true,
      showDividers: true,
      showPhoto: false,
      showPageBreaks: true,
    },
    header: {
      fullName: 'Prince Garg',
      headline: 'Senior Full-Stack Engineer | React, TypeScript & AI Systems',
      email: 'prince@example.com',
      phone: '+1 (415) 555-0194',
      location: 'San Francisco, CA',
      linkedin: 'https://www.linkedin.com/in/imprincegarg/',
      website: 'https://www.linkedin.com/in/imprincegarg/',
    },
    sections: [
      {
        id: 'sec_summary',
        type: 'summary',
        title: 'Summary',
        visible: true,
        column: 'main',
        content:
          'Product-focused Full-Stack Engineer with 7+ years building high-throughput web applications and AI-assisted developer tools. Led front-end architecture serving 1.4M monthly active users, cut p95 latency by 42%, and partnered closely with design and growth to lift activation by 18%.',
      },
      {
        id: 'sec_experience',
        type: 'experience',
        title: 'Experience',
        visible: true,
        column: 'main',
        items: [
          {
            id: 'exp_1',
            role: 'Senior Software Engineer',
            company: 'NovaFlow Labs',
            location: 'San Francisco, CA',
            startDate: '2023-03',
            endDate: '',
            current: true,
            bullets: [
              {
                id: 'b_1',
                text: 'Architected a real-time collaborative canvas in React, TypeScript, and WebSockets supporting 85,000+ weekly teams with 99.98% uptime.',
              },
              {
                id: 'b_2',
                text: 'Reduced initial bundle size by 38% and improved Largest Contentful Paint from 3.1s to 1.4s through route splitting and caching.',
              },
              {
                id: 'b_3',
                text: 'Mentored 5 engineers across code reviews, technical RFCs, and automated Playwright E2E coverage, cutting regressions by 51%.',
              },
            ],
          },
          {
            id: 'exp_2',
            role: 'Software Engineer II',
            company: 'BrightPulse Analytics',
            location: 'Seattle, WA',
            startDate: '2020-06',
            endDate: '2023-02',
            current: false,
            bullets: [
              {
                id: 'b_4',
                text: 'Built a self-serve dashboard builder using Drag-and-Drop primitives and PostgreSQL materialized views, cutting report setup time by 60%.',
              },
              {
                id: 'b_5',
                text: 'Designed Node.js ingestion pipelines processing 12M daily events and reduced cloud compute spend by $14,000/month.',
              },
              {
                id: 'b_6',
                text: 'Collaborated with PMs on onboarding experiments that lifted trial-to-paid conversion by 18% over two quarters.',
              },
            ],
          },
          {
            id: 'exp_3',
            role: 'Frontend Engineer',
            company: 'Craftly Commerce',
            location: 'Austin, TX',
            startDate: '2018-07',
            endDate: '2020-05',
            current: false,
            bullets: [
              {
                id: 'b_7',
                text: 'Delivered a reusable accessible design system (42 components) adopted across 4 customer-facing web apps.',
              },
              {
                id: 'b_8',
                text: 'Streamlined checkout flow UX and payment webhooks, boosting mobile completion rates by 9.4%.',
              },
            ],
          },
        ],
      },
      {
        id: 'sec_projects',
        type: 'projects',
        title: 'Projects',
        visible: true,
        column: 'main',
        items: [
          {
            id: 'proj_1',
            title: 'PulseDoc — Open-Source Resume Parser',
            subtitle: 'TypeScript, PDF.js, Node.js',
            date: '2025-09',
            link: 'github.com/princegarg/pulsedoc',
            description: 'Fast deterministic resume-to-JSON extractor tested against 1,200+ PDF layouts.',
            bullets: [
              {
                id: 'pb_1',
                text: 'Earned 1.8k+ GitHub stars and achieved 96.4% heading extraction accuracy across multi-column PDFs.',
              },
            ],
          },
        ],
      },
      {
        id: 'sec_education',
        type: 'education',
        title: 'Education',
        visible: true,
        column: 'main',
        items: [
          {
            id: 'edu_1',
            degree: 'B.S. in Computer Science',
            school: 'University of Texas at Austin',
            location: 'Austin, TX',
            startDate: '2014-08',
            endDate: '2018-05',
            current: false,
            gpa: '3.85 / 4.0',
            highlights: [],
          },
        ],
      },
      {
        id: 'sec_achievements',
        type: 'achievements',
        title: 'Key Achievements',
        visible: true,
        column: 'sidebar',
        items: [
          {
            id: 'ach_1',
            title: '42% Faster API Latency',
            description: 'Eliminated N+1 queries and introduced Redis edge caching across core endpoints.',
          },
          {
            id: 'ach_2',
            title: '$168k Annual Infra Savings',
            description: 'Right-sized workers and migrated batch analytics to incremental rollups.',
          },
        ],
      },
      {
        id: 'sec_skills',
        type: 'skills',
        title: 'Skills',
        visible: true,
        column: 'sidebar',
        groups: [
          {
            id: 'sg_1',
            category: 'Frontend',
            skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Vite', 'Zustand'],
          },
          {
            id: 'sg_2',
            category: 'Backend & Data',
            skills: ['Node.js', 'PostgreSQL', 'Redis', 'GraphQL', 'REST APIs', 'Docker'],
          },
          {
            id: 'sg_3',
            category: 'Cloud & Testing',
            skills: ['AWS', 'Playwright', 'CI/CD', 'System Design'],
          },
        ],
      },
      {
        id: 'sec_strengths',
        type: 'strengths',
        title: 'Strengths',
        visible: true,
        column: 'sidebar',
        items: [
          {
            id: 'str_1',
            title: 'Product Ownership',
            description: 'Translates ambiguous user problems into crisp, measurable milestones.',
          },
          {
            id: 'str_2',
            title: 'Performance Tuning',
            description: 'Profiles rendering, memory, and query plans before scaling infrastructure.',
          },
        ],
      },
      {
        id: 'sec_my_time',
        type: 'my_time',
        title: 'My Time',
        visible: true,
        column: 'sidebar',
        items: [
          { id: 'mt_1', label: 'Architecture & Coding', hours: 50, color: MY_TIME_COLORS[0] },
          { id: 'mt_2', label: 'Product & Design Sync', hours: 20, color: MY_TIME_COLORS[1] },
          { id: 'mt_3', label: 'Mentoring & Reviews', hours: 18, color: MY_TIME_COLORS[2] },
          { id: 'mt_4', label: 'Performance & R&D', hours: 12, color: MY_TIME_COLORS[3] },
        ],
      },
      {
        id: 'sec_languages',
        type: 'languages',
        title: 'Languages',
        visible: true,
        column: 'sidebar',
        items: [
          { id: 'lang_1', name: 'English', level: 'Native', rating: 5 },
          { id: 'lang_2', name: 'Hindi', level: 'Fluent', rating: 4 },
        ],
      },
    ],
  };
}

export function createBlankResume(title = 'Untitled Resume'): ResumeDocument {
  const now = new Date().toISOString();
  return {
    id: createId('res'),
    title,
    createdAt: now,
    updatedAt: now,
    templateId: 'minimalist',
    settings: {
      pageSize: 'A4',
      fontFamily: "'IBM Plex Sans', sans-serif",
      fontSizeScale: 1,
      lineHeight: 1.45,
      marginMm: 16,
      sectionGapPx: 18,
      accentColor: '#0369a1',
      backgroundPattern: 'none',
      dateFormat: 'MMM YYYY',
      skillsDisplayMode: 'pills',
      showIcons: true,
      showDividers: true,
      showPhoto: false,
      showPageBreaks: true,
    },
    header: {
      fullName: 'Your Full Name',
      headline: 'Target Role | Key Specialty',
      email: 'you@email.com',
      phone: '+1 (000) 000-0000',
      location: 'City, Country',
      linkedin: 'linkedin.com/in/yourname',
      website: '',
    },
    sections: [
      createDefaultSection('summary', 'main'),
      createDefaultSection('experience', 'main'),
      createDefaultSection('education', 'main'),
      createDefaultSection('skills', 'sidebar'),
    ],
  };
}

export function createDefaultSection(
  type: SectionType,
  column: 'main' | 'sidebar',
  customTitle?: string,
): ResumeSection {
  const id = createId('sec');
  switch (type) {
    case 'summary':
      return {
        id,
        type,
        title: customTitle || 'Summary',
        visible: true,
        column,
        content: 'Write a 2–3 sentence summary highlighting your experience, core strengths, and measurable impact.',
      };
    case 'experience':
      return {
        id,
        type,
        title: customTitle || 'Experience',
        visible: true,
        column,
        items: [
          {
            id: createId('exp'),
            role: 'Job Title',
            company: 'Company Name',
            location: 'City, State',
            startDate: '2023-01',
            endDate: '',
            current: true,
            bullets: [
              { id: createId('b'), text: 'Action verb + what you built or led + quantified result (%, $, time saved).' },
            ],
          },
        ],
      };
    case 'education':
      return {
        id,
        type,
        title: customTitle || 'Education',
        visible: true,
        column,
        items: [
          {
            id: createId('edu'),
            degree: 'Degree Name',
            school: 'University / Institution',
            location: 'City',
            startDate: '2018-08',
            endDate: '2022-05',
            current: false,
            gpa: '',
            highlights: [],
          },
        ],
      };
    case 'skills':
      return {
        id,
        type,
        title: customTitle || 'Skills',
        visible: true,
        column,
        groups: [
          {
            id: createId('sg'),
            category: 'Core Skills',
            skills: ['Skill 1', 'Skill 2', 'Skill 3'],
          },
        ],
      };
    case 'projects':
    case 'certifications':
    case 'awards':
    case 'publications':
    case 'volunteering':
    case 'custom': {
      const titles: Record<typeof type, string> = {
        projects: 'Projects',
        certifications: 'Certifications',
        awards: 'Awards',
        publications: 'Publications',
        volunteering: 'Volunteering',
        custom: 'Custom Section',
      };
      return {
        id,
        type,
        title: customTitle || titles[type],
        visible: true,
        column,
        items: [
          {
            id: createId('item'),
            title: type === 'certifications' ? 'Certification Name' : type === 'awards' ? 'Award Title' : 'Entry Title',
            subtitle: type === 'certifications' ? 'Issuing Organization' : 'Subtitle / Tech Stack',
            date: '2025-01',
            link: '',
            description: 'Short description or context for this entry.',
            bullets: [],
          },
        ],
      };
    }
    case 'languages':
      return {
        id,
        type,
        title: customTitle || 'Languages',
        visible: true,
        column,
        items: [
          { id: createId('lang'), name: 'English', level: 'Native', rating: 5 },
        ],
      };
    case 'strengths':
      return {
        id,
        type,
        title: customTitle || 'Strengths',
        visible: true,
        column,
        items: [
          { id: createId('str'), title: 'Key Strength', description: 'One concise line explaining how you apply it.' },
        ],
      };
    case 'achievements':
      return {
        id,
        type,
        title: customTitle || 'Key Achievements',
        visible: true,
        column,
        items: [
          { id: createId('ach'), title: 'Standout Metric', description: 'Describe the result and why it mattered.' },
        ],
      };
    case 'my_time':
      return {
        id,
        type,
        title: customTitle || 'My Time',
        visible: true,
        column,
        items: [
          { id: createId('mt'), label: 'Deep Work', hours: 45, color: MY_TIME_COLORS[0] },
          { id: createId('mt'), label: 'Collaboration', hours: 30, color: MY_TIME_COLORS[1] },
          { id: createId('mt'), label: 'Strategy & Growth', hours: 25, color: MY_TIME_COLORS[2] },
        ],
      };
  }
}
