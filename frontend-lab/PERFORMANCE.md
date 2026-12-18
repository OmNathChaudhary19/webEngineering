# PERFORMANCE.md - Assignment 1.6 (Web Performance)

## Scope
- Project: `frontend-lab` (React + Vite SPA)
- Branch: `assignment-1.6`
- Measurement method: production build only (`npm run build`) served locally, Lighthouse CLI (`--preset=perf`), headless Chrome, mobile emulation.
- Commands used:
  - `npm run build && npx vite preview --port 4174 --strictPort`
  - `npx lighthouse http://localhost:4173 --preset=perf --output=html --output=json --output-path=./lighthouse/before --chrome-flags="--headless=new --no-sandbox" --quiet`
  - `npx lighthouse http://localhost:4174 --preset=perf --output=html --output=json --output-path=./lighthouse/after --chrome-flags="--headless=new --no-sandbox" --quiet`

Note: Lighthouse scores vary (+/- a few points). Runs used the same mode/settings; this environment captured one baseline and one after report.

## Baseline (before optimisations)
To make the lab meaningful, Home first included a heavy hero image:
- `https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=2000` (large image, no explicit dimensions/srcset/priority tuning)

Reports:
- `lighthouse/before.report.html`
- `lighthouse/before.report.json`

| Metric | Before |
|---|---:|
| Performance score | 75 |
| FCP | 2.13 s |
| LCP | 5.33 s |
| TBT | 18 ms |
| CLS | 0.099 |
| Speed Index | 2.94 s |
| Total transferred (Lighthouse) | ~400 KiB (410,076 B) |
| Hero image transferred | ~300 KiB (307,644 B) |

## Change log (what / why / effect)

| Change | Why | Effect |
|---|---|---|
| Optimised hero image in `src/pages/Home.jsx` (Unsplash `auto=format&fit=crop&w=800&q=75&fm=webp`, `srcSet` 480/800/1200, `sizes`, fixed `width`/`height`, `fetchPriority="high"`, `decoding="async"`, responsive class) | Reduce LCP image bytes, serve right size/format, reserve space to prevent layout shift | Hero image transfer dropped **307,644 B -> 38,543 B**; LCP improved **5.33 s -> 2.90 s**; CLS improved **0.099 -> 0** |
| Added `preconnect` to `https://images.unsplash.com` and hero `preload` in `index.html` | Start connection/download earlier on critical path | Supports faster hero/LCP discovery and fetch |
| Added loading skeleton with reserved space in `src/pages/Users.jsx` | Avoid layout jump while data loads | Stabilizes layout (CLS-safe loading pattern) |
| Kept route/code splitting from Assignment 1.5 (`React.lazy` + `Suspense`, split chunks) | Reduce JS needed for first paint/navigation | No TBT regression; app JS remains split |
| Added cache-header simulation in `vite.config.js` (`preview.headers`) and `serve.js` (Express static headers) | Demonstrate SPA caching strategy | Verified with `curl -I` (HTML revalidates, hashed assets immutable in `serve.js`) |

## Caching headers (implemented / verified)

### Vite preview config (`vite.config.js`)
```js
preview: {
  headers: { 'Cache-Control': 'no-cache' }, // default: HTML revalidates
},
```

Verification (Vite preview):
- `curl -I http://localhost:4174/` -> `Cache-Control: no-cache`
- `curl -I http://localhost:4174/assets/index-CSOYBwqf.js` -> `Cache-Control: no-cache` (Vite preview applies configured header globally in this setup)

### `serve.js` (fine-grained SPA caching)
Verification (`node serve.js`, port 4000):
- `curl -I http://localhost:4000/` -> `Cache-Control: no-cache`
- `curl -I http://localhost:4000/assets/index-CSOYBwqf.js` -> `Cache-Control: public, max-age=31536000, immutable`

This matches the SPA rule: revalidate HTML, cache hashed assets forever.

## Deployment header table (real deployment notes)

| Resource | Example header | Why |
|---|---|---|
| `index.html` (SPA shell) | `Cache-Control: no-cache` | Browser revalidates so it picks up new hashed asset references after deploy |
| `/assets/*.<hash>.js\|css\|woff2` | `Cache-Control: public, max-age=31536000, immutable` | Content-hash URL changes when content changes; safe long-term caching |
| Versioned images/fonts | `Cache-Control: public, max-age=31536000, immutable` | Same content-addressed caching benefit |
| API JSON (`/api/*`) | `Cache-Control: no-store` or short `max-age` + `ETag` | Protect freshness/privacy; allow conditional revalidation when appropriate |
| CDN edge (cacheable assets) | `Cache-Control: public, s-maxage=86400, stale-while-revalidate=60` | Serve near users; reduce origin load |

CDN purge on deploy: purge/revalidate `index.html` (and any non-hashed manifest) after deploy; keep hashed assets cached. Cloudflare: purge by URL/API for HTML. CloudFront: invalidate `/index.html` (avoid `/*` unless necessary).

Service worker comparison (4.5): HTTP/CDN caching is network/browser-level; service workers add app-controlled runtime strategies (cache-first/stale-while-revalidate/network-first) and offline behavior. They complement each other.

## After (optimised) Lighthouse

Reports:
- `lighthouse/after.report.html`
- `lighthouse/after.report.json`

| Metric | Before | After | Δ |
|---|---:|---:|---:|
| Performance score | 75 | 93 | +18 |
| FCP | 2.13 s | 2.22 s | +0.09 s (small variance) |
| LCP | 5.33 s | 2.90 s | -2.43 s |
| TBT | 18 ms | 23 ms | +5 ms (noise) |
| CLS | 0.099 | 0.000 | -0.099 |
| Speed Index | 2.94 s | 2.40 s | -0.54 s |
| Total transferred (Lighthouse) | ~400 KiB | ~138 KiB | -262 KiB |
| Hero image transferred | ~300 KiB | ~38 KiB | -262 KiB |

Target: Performance >= 90 on mobile (achieved: 93).

## Remaining opportunities (not fixed, and why)

- **Vendor JS size (`react-vendor`)**: still the largest chunk, but required for React/Router runtime and already split for caching.
- **Minor FCP variance**: small regression in this run is likely run-to-run noise; LCP/CLS/overall score improved clearly.
- **Further micro-optimisations** (font self-hosting, more aggressive preloading): not necessary for this lab; no custom web fonts are loaded.

## Short answers

### What blocks rendering?
CSS is render-blocking because the browser needs CSSOM to build the render tree. Synchronous JavaScript is parser-blocking (it can block HTML parsing/DOM construction). Large images/fonts/JS can also delay LCP by increasing network and main-thread work.

### `no-cache` vs `no-store`
- `no-cache`: response may be stored, but must be revalidated before reuse.
- `no-store`: response must not be stored at all.

### Why hashed filenames pair with `immutable`?
Hashed filenames are content-addressed: if content changes, the filename/URL changes. So an existing hashed URL always maps to the same bytes and can be cached with `public, max-age=31536000, immutable`. `index.html` stays `no-cache` so clients revalidate and discover new hashed filenames.

### CLS cause and fix
A common CLS cause is content loading without reserved space (images without dimensions, injected banners, late-loading UI). Fix by reserving space (`width`/`height` or aspect-ratio), using placeholders/skeletons, and avoiding inserting content above existing content.
