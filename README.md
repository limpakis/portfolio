# Sotirios Lympakis — portfolio

A scroll-driven walk from an island, across the sea by ferry, to a port: each stop is a card about my work. Next.js (App Router), TypeScript, Tailwind CSS, GSAP and hand-drawn SVG. `/work` is the plain, static version, and visitors who prefer reduced motion get it on `/` too.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npx vitest run     # unit tests
npx playwright test
npm run build
```

Set `NEXT_PUBLIC_SITE_URL` to the public URL in production. Canonical links, Open Graph, `robots.txt` and `sitemap.xml` use it, and it falls back to `http://localhost:3000`.

Content lives in `src/site-content.ts` (profile, hobbies, hackathons) and `src/content.ts` (projects). `content.ts` is server-only, so hidden projects never reach the browser.
