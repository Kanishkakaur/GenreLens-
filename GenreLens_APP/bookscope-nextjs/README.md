# BookScope — Next.js

A Book Theme Percentage Predictor built with Next.js 15, Tailwind CSS, Framer Motion, and Recharts.

## Pages

- `/` — Landing page
- `/login` — Login page
- `/register` — Register page
- `/dashboard` — Dashboard with mock theme analysis

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS v3**
- **Framer Motion** — animations
- **Recharts** — donut chart on dashboard
- **Lucide React** — icons
- **shadcn/ui** components (Button, Input, Label, Textarea, Checkbox)

## Fonts

Uses Google Fonts via `next/font/google`:
- **Playfair Display** — serif headings
- **Lato** — body text

## Notes

- The dashboard uses mock data only — no backend required.
- Clicking Login or Register redirects to `/dashboard` (simulating auth).
- To add real auth, integrate NextAuth.js or Clerk.
- To add real AI theme analysis, call an OpenAI-compatible endpoint from an API route in `app/api/`.
