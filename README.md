# ResumeForge Studio

An interactive, local-first **Resume Builder** with **9 ATS-safe templates**, **PDF/DOCX/TXT import** (canonical JSON/YAML + section matching), **design customization**, and a **live ATS Score Checker** with job-description keyword matching.

Everything runs **100% locally in your browser** — no backend server or API key required. Your resumes are auto-saved in `localStorage`.

---

## Prerequisites

- **Node.js** `>= 18` (built and tested with Node `v24.14.0`)
- **npm** `>= 9` (bundled with Node.js)

Verify your versions:

```bash
node -v
npm -v
```

---

## Local Setup

1. **Navigate to the project folder**

   ```bash
   cd path/to/resume_builder
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Open in your browser**

   Visit the URL printed in the terminal (default: [http://localhost:5173](http://localhost:5173)).

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite dev server with hot reload |
| `npm run build` | Type-checks with `tsc --noEmit` and builds production files into `dist/` |
| `npm run preview` | Serves the production build locally for verification |

---

## Key Features

- **Drag-and-Drop Live Editor:** Reorder sections in the left **Sections** panel (and swap columns on 2-column layouts), reorder roles/entries/bullets inline, and edit any field directly on the canvas with `Ctrl+Z` / `Ctrl+Y` undo/redo.
- **9 ATS-Safe Templates:** Classic Single, Double Column, Sidebar Left, Ivy League, Minimalist, Tech Accent, Compact Pro, Executive, and Contemporary — with live personalized thumbnails and `1-Col` / `2-Col` filters.
- **Design Customizer:** Accent palettes + custom hex picker, 8 Google Fonts, font size, line height, margins, section spacing, `A4` / `US Letter`, consistent date format (`MMM YYYY`, `MM/YYYY`, `MMMM YYYY`, `YYYY`), skills display modes, achievement icon toggle, profile photo upload, and subtle background patterns.
- **Smart Pagination & Page Gaps:** Keeps sections/entries/bullets intact across pages, avoids stranded headings, and displays clean workspace gaps between pages.
- **Skills Chip Tools:** Click any chip to reorder (`↑`/`↓`), move across groups, edit inline (comma splits into multiple chips), or delete; use **Pack rows** in the Skills top-right bar to tuck short chips together.
- **PDF / DOCX / TXT Import:** Local coordinate-aware parser (`pdfjs-dist` + `mammoth`) converts resumes to canonical JSON/YAML, matches headings into template sections, and routes unmatched content into **Unstructured** review blocks (nothing leaves your browser).
- **Live ATS Score Checker:** 20 checks across 5 categories (`0–100`) with actionable suggestions, exact flagged examples, target **Job Description keyword matching**, and 1-click skill additions.
- **Date Validation:** Start/end date pickers validate chronological order (year and month) with optional end dates on Projects/Certifications/Awards/Custom entries.
- **Multi-Resume & JSON Backup:** Create, duplicate, rename, delete, and import/export `.json` backups from **My Resumes**.

---

## Printing / Exporting to PDF

1. Click **Print / PDF** in the top bar (or press `Ctrl+P` / `Cmd+P`).
2. Choose **Save as PDF** as the destination.
3. Keep **Margins** set to **Default** (the app injects clean `@page` margins around all four sides of every page) and enable **Background graphics** to preserve colors, banners, and skill pills.

---

## Tech Stack

- **UI & Build:** React 19, TypeScript, Vite, Tailwind CSS v4
- **State & Persistence:** Zustand + `localStorage` auto-save
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`
- **File Parsing:** `pdfjs-dist` (bundled local worker), `mammoth`
- **Icons & Fonts:** `lucide-react`, Google Fonts

---

## Project Structure

```text
src/
├── types/                  # Resume & canonical import TypeScript schemas
├── data/                   # Templates, fonts/palettes/sections catalog, sample resume
├── store/                  # Zustand store (CRUD, undo/redo, persistence)
├── utils/                  # ATS checker, PDF/DOCX extractor, section matcher, YAML, date utils
├── components/
│   ├── layout/             # TopBar, Sidebar
│   ├── sidebar/            # SectionsPanel, TemplatesPanel, DesignPanel, AtsScorePanel
│   ├── modals/             # AddSectionModal, ResumesModal, ImportResumeModal
│   ├── editor/             # InlineText, CanvasViewport, SortableBullets, SectionBlocks/
│   └── templates/          # ResumeSheet (unified renderer + smart pagination)
├── App.tsx
└── index.css               # Theme tokens, compact rules, @media print styles
```

---

## Troubleshooting

- **Port `5173` already in use:** Vite will automatically pick the next free port (check terminal output), or run `npm run dev -- --port 3000`.
- **Resetting local resume data:** Open DevTools → Application → Local Storage → delete the `resumeforge-studio-v1` key and refresh.
- **Scanned/image-only PDF import shows no text:** Image-based PDFs (e.g., flattened exports) have no selectable text layer. Export a text-based PDF or `.docx` and import again.
