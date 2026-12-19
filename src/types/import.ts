import type { ResumeHeader, ResumeSection, SectionType, TemplateId } from './resume';

export type MatchConfidence = 'exact' | 'synonym' | 'custom' | 'unstructured';

export interface ParsedSectionBlock {
  id: string;
  originalHeading: string;
  matchedType: SectionType | 'unstructured';
  confidence: MatchConfidence;
  include: boolean;
  rawLines: string[];
  /** Built typed section (only when matchedType !== 'unstructured') */
  section?: ResumeSection;
}

export interface UnstructuredBlock {
  id: string;
  label: string;
  lines: string[];
  /** Target action selected by user in review modal */
  destination: 'discard' | 'custom' | SectionType;
}

export interface ParseWarning {
  severity: 'info' | 'warning' | 'error';
  message: string;
}

export interface CanonicalImportResult {
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  fileSizeBytes: number;
  pageCount: number;
  detectedLayout: 'single' | 'double';
  rawText: string;
  header: ResumeHeader;
  sections: ParsedSectionBlock[];
  unstructured: UnstructuredBlock[];
  warnings: ParseWarning[];
  suggestedTemplate: TemplateId;
  parseRate: number; // 0-100 estimate for future ATS Parse Rate check
}
