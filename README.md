# Developer Portfolio

A modern, responsive developer portfolio built with React, TypeScript, Tailwind CSS, Vite, and Express. Features a dark/light developer studio interface, full blog-style project case studies, live GitHub activity insights, and a built-in content management dashboard.

## Features

- **Responsive Studio UI** — Dark mode by default with a synced light mode toggle, smooth Framer Motion transitions, and clean typography (`Space Grotesk`, `Inter`, `JetBrains Mono`).
- **Project Showcase & Case Studies** — Searchable and filterable project archive (`/projects`) with full post-style case study routes (`/projects/:slug`), syntax-highlighted code blocks with copy buttons, lightbox screenshots, and Previous/Next navigation.
- **Live GitHub Activity** — Repository stats, language distribution, and a Jan–Dec calendar contribution heatmap.
- **Content Management Dashboard** — Manage hero identity, projects and case-study sections, skills with custom logo uploads, career/education timelines, downloadable resume PDFs, SEO metadata, section visibility, and JSON backups.

## Run Locally

**Prerequisites:** Node.js 18+

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure any needed values:
   - `ADMIN_PASSWORD` — Password for the admin dashboard (defaults to `admin123` if unset).
   - `GEMINI_API_KEY` — Optional key for resume PDF/DOCX parsing inside the admin dashboard.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```
