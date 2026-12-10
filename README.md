# LabCraft — Nirma University Lab Manual & Report Studio

Generate print-ready **Nirma University** lab practical files and case-study/project reports in **PDF** and editable **Word (`.docx`)** directly in the browser.

## Features (Implemented Phases 1–3)

- **Exact Nirma Cover Page:** Double-line border, serif typography, student/team roll numbers, faculty guide, and Institute of Technology crest.
- **10-Second Bulk Ingestion:** Drop multiple `.c`, `.cpp`, `.py`, `.java`, `.sql`, `.js`, or `.ts` files to auto-detect languages, clean titles, extract `// Aim:` comments, and normalize indentation.
- **`Ctrl+V` Screenshot Paste:** Paste terminal screenshots directly from clipboard with automatic browser-side Canvas compression and IndexedDB persistence (`idb-keyval`).
- **Dual Client-Side Export:**
  - **PDF (`.pdf`)** via `@react-pdf/renderer` + `refractor` syntax highlighting.
  - **Word (`.docx`)** via `docx` with native Word double borders, shaded syntax-colored code blocks, and embedded figures.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Run with Docker

```bash
docker compose up --build -d
```

App runs at `http://localhost:3000`.
