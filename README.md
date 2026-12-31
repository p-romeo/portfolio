# Portfolio site

Static resume for Paul Romeo — [Astro](https://astro.build/) site, GitHub Pages deploy.

## Edit content

Resume sections and copy live in **`src/pages/index.astro`**. Global chrome, meta, and CSP-safe assets:

| Path | Role |
|------|------|
| `src/pages/index.astro` | Resume content and structure |
| `src/layouts/Base.astro` | HTML shell, OG/Twitter meta, favicons |
| `src/styles/site.css` | Design tokens and layout |
| `public/theme.js` | Theme toggle, scroll reveal, console easter-egg hint |
| `public/Paul-Romeo-Resume.pdf` | Downloadable one-page PDF (must match live wording; see tests) |

Word source for manual PDF export: `tools/Paul-Romeo-Resume.docx`.

## Build & deploy

```bash
npm ci
npm test          # build to dist/ and run smoke tests
git push          # main → GitHub Actions → GitHub Pages
```

## Edge worker

`link-headers-worker/` adds RFC 8288 `Link` headers, `/.well-known/api-catalog`, and a small public `/status` API on Cloudflare (not part of the Astro build).