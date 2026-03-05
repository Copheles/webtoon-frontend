# Webtoon Frontend

React + Vite frontend for the webtoon platform.

## Stack

- shadcn/ui + Tailwind CSS
- React Hook Form + Zod
- React Query
- Redux Toolkit
- Axios
- React Router

## Environment

Create `.env` from `.env.example` and update the API URL:

```bash
cp .env.example .env
```

Required variable:

- `VITE_API_URL` (example: `http://localhost:8787/api/v1`)

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Cloudflare Pages

This project includes:

- `wrangler.toml` with `pages_build_output_dir = "dist"`
- `public/_redirects` for SPA route fallback

Deployment settings:

- Build command: `npm run build`
- Build output: `dist`

## Backend CORS alignment

When deploying frontend to Cloudflare Pages, add the Pages URL to backend `CORS_ORIGINS`:

```txt
https://your-webtoon.pages.dev
```

For local development, backend defaults already include:

- `http://localhost:3000`
- `http://localhost:5173`

If frontend and backend are on different sites (for example `pages.dev` and `workers.dev`), configure backend cookie settings:

- `SESSION_COOKIE_SAME_SITE=None`
- HTTPS enabled (required for `SameSite=None`)
