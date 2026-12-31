# AGENTS.md — paulromeo.net portfolio

Instructions for AI agents working in this repo.

## What this is

Static portfolio built with **Astro 7**. Resume content lives in `src/pages/index.astro`; the hidden easter egg is `src/pages/31337.astro`. GitHub Pages deploys `dist/` on push to `main`. Live at https://paulromeo.net.

Edge extras (Link headers, status API, RFC 9727 catalog) live in `link-headers-worker/` and deploy separately on Cloudflare Workers.

## Rules

1. **Edit content in `src/pages/index.astro`** for resume text. Layout and global styles: `src/layouts/Base.astro`, `src/styles/site.css`, `public/theme.js`. Only add dependencies when clearly needed; the site is intentionally small.
2. **Verify claims before writing them.** Cert dates/IDs, repo existence, live-site URLs. A sourced number or nothing.
3. **Deploy = push to `main`** (`.github/workflows/deploy.yml` runs `npm test` and publishes `dist/`). After deploy, spot-check https://paulromeo.net/.
4. **Never commit secrets.** No keys anywhere in this repo.
5. **Code style: minimal diff.** Shortest change that works. No speculative abstraction or dead helpers.
6. **Don't break:** CSP (single external script `theme.js`, self-hosted fonts, no inline styles), the Bold layout + `prefers-reduced-motion` / reduced-transparency fallbacks, logo dark-mode swapping via `Logo.astro`, `llms.txt` and sitemap generation, and the `/31337` easter egg contract enforced in `tests/smoke.test.cjs`.

## Checks

```bash
npm test    # astro build + smoke tests in tests/smoke.test.cjs
```

After resume wording changes, regenerate `public/Paul-Romeo-Resume.pdf` (see comment above `PDF_TEXT_HASH` in the smoke test).