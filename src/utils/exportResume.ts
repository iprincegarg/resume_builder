import type { ResumeDocument } from '../types/resume';
import { getVisibleContactEntries, getVisibleContactValues, normalizeWebUrl } from './contactFields';
import { formatDateRange, formatResumeDate } from './formatDate';

function safeFileName(title: string, ext: string): string {
  const base = title
    .trim()
    .replace(/[^a-z0-9-_]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  return `${base || 'resume'}.${ext}`;
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportResumeAsJson(doc: ResumeDocument) {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  triggerDownload(blob, safeFileName(doc.title, 'json'));
}

export function exportResumeAsTxt(doc: ResumeDocument) {
  const lines: string[] = [];
  const { header, settings } = doc;

  lines.push(header.fullName.toUpperCase());
  if (header.headline) lines.push(header.headline);
  const contact = getVisibleContactValues(header, settings).join(' | ');
  if (contact) lines.push(contact);
  lines.push('');

  for (const sec of doc.sections.filter((s) => s.visible)) {
    lines.push(sec.title.toUpperCase());
    lines.push('-'.repeat(Math.min(48, Math.max(12, sec.title.length))));

    switch (sec.type) {
      case 'summary':
        if (sec.content.trim()) lines.push(sec.content.trim());
        break;
      case 'experience':
        for (const item of sec.items) {
          const range = formatDateRange(item.startDate, item.endDate, item.current, settings.dateFormat);
          lines.push([item.role, range].filter(Boolean).join('  |  '));
          lines.push([item.company, item.location].filter(Boolean).join(', '));
          for (const b of item.bullets) {
            if (b.text.trim()) lines.push(`  - ${b.text.trim()}`);
          }
          lines.push('');
        }
        break;
      case 'education':
        for (const item of sec.items) {
          const range = formatDateRange(item.startDate, item.endDate, item.current, settings.dateFormat);
          lines.push([item.degree, range].filter(Boolean).join('  |  '));
          lines.push([item.school, item.location, item.gpa ? `GPA: ${item.gpa}` : ''].filter(Boolean).join(', '));
          for (const h of item.highlights) {
            if (h.text.trim()) lines.push(`  - ${h.text.trim()}`);
          }
        }
        break;
      case 'skills':
        for (const g of sec.groups) {
          lines.push(`${g.category}: ${g.skills.join(', ')}`);
        }
        break;
      case 'languages':
        lines.push(sec.items.map((l) => `${l.name} (${l.level})`).join(', '));
        break;
      case 'strengths':
      case 'achievements':
        for (const item of sec.items) {
          lines.push(`- ${item.title}${item.description ? `: ${item.description}` : ''}`);
        }
        break;
      case 'my_time':
        for (const s of sec.items) {
          lines.push(`- ${s.label}: ${s.hours}`);
        }
        break;
      default:
        for (const item of sec.items) {
          const dt =
            item.date && (item.endDate || item.current)
              ? formatDateRange(item.date, item.endDate || '', Boolean(item.current), settings.dateFormat)
              : formatResumeDate(item.date, settings.dateFormat);
          lines.push([item.title, dt].filter(Boolean).join('  |  '));
          if (item.subtitle) lines.push(item.subtitle);
          if (item.link) lines.push(item.link);
          if (item.description) lines.push(item.description);
          for (const b of item.bullets) {
            if (b.text.trim()) lines.push(`  - ${b.text.trim()}`);
          }
          lines.push('');
        }
        break;
    }
    lines.push('');
  }

  const blob = new Blob([lines.join('\n').trim() + '\n'], {
    type: 'text/plain;charset=utf-8',
  });
  triggerDownload(blob, safeFileName(doc.title, 'txt'));
}

/**
 * Generates a real, selectable, ATS-safe Word (.docx) file using dynamic import('docx')
 * so the library adds 0 bytes to the initial bundle.
 */
export async function exportResumeAsDocx(doc: ResumeDocument) {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    ExternalHyperlink,
    HeadingLevel,
    Packer,
    Paragraph,
    TextRun,
  } = await import('docx');

  const accentHex = doc.settings.accentColor.replace('#', '') || '0d9488';
  const children: InstanceType<typeof Paragraph>[] = [];

  // Name & Headline
  children.push(
    new Paragraph({
      alignment: doc.templateId === 'ivy-league' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: doc.header.fullName,
          bold: true,
          size: 36,
          color: '0f172a',
        }),
      ],
    }),
  );

  if (doc.header.headline) {
    children.push(
      new Paragraph({
        alignment: doc.templateId === 'ivy-league' ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: doc.header.headline,
            bold: true,
            size: 22,
            color: accentHex,
          }),
        ],
      }),
    );
  }

  const contactEntries = getVisibleContactEntries(doc.header, doc.settings);

  if (contactEntries.length > 0) {
    const contactRuns: (InstanceType<typeof TextRun> | InstanceType<typeof ExternalHyperlink>)[] = [];
    contactEntries.forEach((entry, idx) => {
      if (idx > 0) {
        contactRuns.push(new TextRun({ text: '  |  ', size: 18, color: '94a3b8' }));
      }
      if (entry.href) {
        contactRuns.push(
          new ExternalHyperlink({
            link: entry.href,
            children: [
              new TextRun({
                text: entry.value,
                size: 18,
                color: accentHex,
              }),
            ],
          }),
        );
      } else {
        contactRuns.push(new TextRun({ text: entry.value, size: 18, color: '475569' }));
      }
    });

    children.push(
      new Paragraph({
        alignment: doc.templateId === 'ivy-league' ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 180 },
        children: contactRuns,
      }),
    );
  }

  const pushHeading = (title: string) => {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 180, after: 80 },
        border: {
          bottom: { color: accentHex, space: 3, style: BorderStyle.SINGLE, size: 8 },
        },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            size: 22,
            color: doc.templateId === 'royal-single' || doc.templateId === 'ivy-league' ? '0f172a' : accentHex,
          }),
        ],
      }),
    );
  };

  for (const sec of doc.sections.filter((s) => s.visible)) {
    pushHeading(sec.title);

    switch (sec.type) {
      case 'summary':
        if (sec.content.trim()) {
          children.push(
            new Paragraph({
              spacing: { after: 100 },
              children: [new TextRun({ text: sec.content.trim(), size: 20, color: '334155' })],
            }),
          );
        }
        break;
      case 'experience':
        for (const item of sec.items) {
          const range = formatDateRange(item.startDate, item.endDate, item.current, doc.settings.dateFormat);
          children.push(
            new Paragraph({
              spacing: { before: 80, after: 20 },
              children: [
                new TextRun({ text: item.role, bold: true, size: 21, color: '0f172a' }),
                ...(range ? [new TextRun({ text: `   (${range})`, size: 18, color: '64748b' })] : []),
              ],
            }),
          );
          const sub = [item.company, item.location].filter(Boolean).join(' · ');
          if (sub) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: sub, bold: true, size: 19, color: accentHex })],
              }),
            );
          }
          for (const b of item.bullets) {
            if (!b.text.trim()) continue;
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 30 },
                children: [new TextRun({ text: b.text.trim(), size: 19, color: '334155' })],
              }),
            );
          }
        }
        break;
      case 'education':
        for (const item of sec.items) {
          const range = formatDateRange(item.startDate, item.endDate, item.current, doc.settings.dateFormat);
          children.push(
            new Paragraph({
              spacing: { before: 60, after: 20 },
              children: [
                new TextRun({ text: item.degree, bold: true, size: 21, color: '0f172a' }),
                ...(range ? [new TextRun({ text: `   (${range})`, size: 18, color: '64748b' })] : []),
              ],
            }),
          );
          const meta = [item.school, item.location, item.gpa ? `GPA: ${item.gpa}` : '']
            .filter(Boolean)
            .join(' · ');
          if (meta) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: meta, size: 19, color: accentHex })],
              }),
            );
          }
        }
        break;
      case 'skills':
        for (const g of sec.groups) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: `${g.category}: `, bold: true, size: 19, color: '0f172a' }),
                new TextRun({ text: g.skills.join(', '), size: 19, color: '334155' }),
              ],
            }),
          );
        }
        break;
      case 'languages':
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: sec.items.map((l) => `${l.name} (${l.level})`).join('  •  '),
                size: 19,
                color: '334155',
              }),
            ],
          }),
        );
        break;
      case 'strengths':
      case 'achievements':
        for (const item of sec.items) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 35 },
              children: [
                new TextRun({ text: item.title, bold: true, size: 19, color: '0f172a' }),
                ...(item.description
                  ? [new TextRun({ text: `: ${item.description}`, size: 19, color: '334155' })]
                  : []),
              ],
            }),
          );
        }
        break;
      case 'my_time':
        for (const s of sec.items) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 25 },
              children: [new TextRun({ text: `${s.label}: ${s.hours}`, size: 19, color: '334155' })],
            }),
          );
        }
        break;
      default:
        for (const item of sec.items) {
          const dt =
            item.date && (item.endDate || item.current)
              ? formatDateRange(item.date, item.endDate || '', Boolean(item.current), doc.settings.dateFormat)
              : formatResumeDate(item.date, doc.settings.dateFormat);
          children.push(
            new Paragraph({
              spacing: { before: 60, after: 20 },
              children: [
                new TextRun({ text: item.title, bold: true, size: 20, color: '0f172a' }),
                ...(dt ? [new TextRun({ text: `   (${dt})`, size: 18, color: '64748b' })] : []),
              ],
            }),
          );
          if (item.subtitle || item.link) {
            children.push(
              new Paragraph({
                spacing: { after: 20 },
                children: [
                  ...(item.subtitle ? [new TextRun({ text: item.subtitle, color: accentHex, size: 18 })] : []),
                  ...(item.subtitle && item.link ? [new TextRun({ text: '  |  ', size: 18, color: '94a3b8' })] : []),
                  ...(item.link
                    ? [
                        new ExternalHyperlink({
                          link: normalizeWebUrl(item.link),
                          children: [new TextRun({ text: item.link, size: 18, color: '475569' })],
                        }),
                      ]
                    : []),
                ],
              }),
            );
          }
          if (item.description) {
            children.push(
              new Paragraph({
                spacing: { after: 30 },
                children: [new TextRun({ text: item.description, size: 19, color: '334155' })],
              }),
            );
          }
          for (const b of item.bullets) {
            if (!b.text.trim()) continue;
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 25 },
                children: [new TextRun({ text: b.text.trim(), size: 19, color: '334155' })],
              }),
            );
          }
        }
        break;
    }
  }

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            size:
              doc.settings.pageSize === 'A4'
                ? { width: 11906, height: 16838 }
                : { width: 12240, height: 15840 },
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  triggerDownload(blob, safeFileName(doc.title, 'docx'));
}
