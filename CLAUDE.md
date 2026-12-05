# nexoratechno-web

Company website for Nexora Technology: Next.js 16 App Router, next-intl (EN unprefixed, VI under `/vi`), headless WordPress for blog, careers and case studies. Product intent and design principles: `PRODUCT.md`.

## Risk zones

- `src/app/api/contact/` — contact form endpoint (spam, mail delivery).
- `src/app/api/revalidate/` and `src/lib/revalidate-token.ts` — token-guarded cache refresh.
- WordPress proxy rewrites and redirects in `next.config.ts` (wp-admin, wp-json, graphql, renamed slugs).
- `Dockerfile`, `docker-compose.yml`, `.github/workflows/deploy.yml` — every push to `main` deploys to production.

## Test commands

- Unit: `npm test` (runs `node --test src/lib/*.test.ts`). Pure helpers in `src/lib/` get a `*.test.ts` beside them.
- Types: `npx tsc --noEmit`.
- Build: `npm run build` (prerenders both locales; WordPress may be unreachable locally, listings then render empty).
- `npm run lint` is currently broken (ESLint config); do not use it as a gate.
- Full suite = all three above; there is no larger suite.

## Branches and deploy

- `main` is production: `.github/workflows/deploy.yml` builds and deploys on every push to `main`. Work on a branch, merge only when the content is ready to go live.
