# BUILD.md - Assignment 1.5 (Vite Code Splitting)

## Baseline build (before lazy routes / manual chunks)

Command:

`ash
npm run build
`

Output (Vite v8.3.8, before changes):

| File | Size | Gzip |
|---|---:|---:|
| dist/index.html | 0.46 kB | 0.29 kB |
| dist/assets/index-BP_ht1Jj.css | 11.39 kB | 3.31 kB |
| dist/assets/index-DJDSE58s.js | 305.94 kB | 95.69 kB |

## After build (lazy routes + dynamic import + vendor/query splitting)

Commands:

`ash
npm run build
npx vite preview
`

Output (Vite v8.3.8 + Rolldown, after changes):

| File | Size | Gzip |
|---|---:|---:|
| dist/index.html | 0.70 kB | 0.36 kB |
| dist/assets/index-BvrVLMod.css | 11.45 kB | 3.32 kB |
| dist/assets/Login-Dkr6t6V9.js | 0.25 kB | 0.22 kB |
| dist/assets/Card-CCVKLPrc.js | 0.25 kB | 0.22 kB |
| dist/assets/NotFound-D7N7Q1-o.js | 0.25 kB | 0.22 kB |
| dist/assets/rolldown-runtime-WkwZ5CU-.js | 0.59 kB | 0.36 kB |
| dist/assets/HeavyTip-DHZBLbuO.js | 0.61 kB | 0.42 kB |
| dist/assets/useUsers-dzQJU1NP.js | 0.64 kB | 0.44 kB |
| dist/assets/Home-CgCkRPbd.js | 1.08 kB | 0.62 kB |
| dist/assets/UserDetail-BxFtaLei.js | 2.08 kB | 0.77 kB |
| dist/assets/index-u_jIjWlA.js | 6.41 kB | 2.62 kB |
| dist/assets/Users-DLAJADM3.js | 7.24 kB | 2.81 kB |
| dist/assets/query-CF5gVoqS.js | 35.38 kB | 10.40 kB |
| dist/assets/react-vendor-CIWZBqSn.js | 256.88 kB | 81.53 kB |

## Before / After summary

| Metric | Before | After |
|---|---:|---:|
| JS files (chunks) | 1 | 12 |
| Total JS (kB, minified) | 305.94 | 311.66 |
| Total JS (gzip kB) | 95.69 | 100.63 |
| Largest JS chunk (kB, minified) | 305.94 (index-*.js) | 256.88 (eact-vendor-*.js) |
| Largest JS chunk (gzip kB) | 95.69 | 81.53 |

### What changed
- Route pages are lazy-loaded (React.lazy + Suspense) so page code is split into separate chunks (Home, Users, UserDetail, Login, NotFound).
- A heavy/non-route component (HeavyTip) is loaded only on button click via dynamic import().
- Vendor libraries are split into dedicated chunks (eact-vendor, query) using Rolldown dvancedChunks (see config note below).
- Total bytes increased slightly because code splitting adds small runtime/chunk overhead, but the initial route no longer needs all page code in one app chunk and vendor code is separated for better long-term caching.

## Chunk map (emitted JS chunks)

| Chunk | Contains / purpose |
|---|---|
| index-*.js | App entry/shell (router setup, layout wiring, small shared app code) |
| eact-vendor-*.js | React vendor libraries: eact, eact-dom, eact-router-dom |
| query-*.js | TanStack Query vendor code (@tanstack/react-query) |
| Home-*.js | Home route (lazy loaded) |
| Users-*.js | Users route (lazy loaded) |
| UserDetail-*.js | User detail route (lazy loaded) |
| Login-*.js | Login route (lazy loaded) |
| NotFound-*.js | 404 route (lazy loaded) |
| HeavyTip-*.js | Non-route widget loaded on demand by button click (import()) |
| useUsers-*.js | Shared users hooks module chunk |
| Card-*.js | Shared Card UI chunk |
| olldown-runtime-*.js | Rolldown runtime/helper code for chunk loading |

## Vite config note (Rolldown)

This project uses Vite 8.3.8 (Rolldown-based production build). The assignment's manualChunks object form caused a build error (manualChunks is not a function) in this version, and Rolldown also warned that dvancedChunks is deprecated in favor of codeSplitting. I kept a working equivalent vendor split using uild.rolldownOptions.output.advancedChunks and documented the migration path.

Current config (ite.config.js) uses:
- isualizer({ filename: 'dist/stats.html', gzipSize: true, open: false })
- sourcemap: true
- chunkSizeWarningLimit: 250
- olldownOptions.output.advancedChunks groups for eact-vendor and query

## Treemap (bundle analysis)

- Generated file: dist/stats.html (Rollup Visualizer treemap, gzip sizes enabled)
- Screenshot to capture for submission: open dist/stats.html and take a screenshot of the treemap.

### Top 3 largest modules (from treemap/build output) and action

| # | Module/chunk area | Evidence (size) | Action |
|---|---|---:|---|
| 1 | eact-dom (inside eact-vendor chunk) | eact-vendor is 256.88 kB / 81.53 kB gzip (largest chunk) | **Accept**. Core dependency required for React app; keep isolated in vendor chunk for long-term caching. |
| 2 | @tanstack/react-query (inside query chunk) | query is 35.38 kB / 10.40 kB gzip | **Accept / keep split**. Needed for server-state features; separate chunk avoids re-downloading when app code changes. |
| 3 | eact-router / router runtime (inside eact-vendor chunk) | Contributes to largest vendor chunk | **Accept for now**. Needed for routing across the app; if app grew, consider route-level architecture review but router is usually shared. |

> Note: exact per-module byte labels are visible in the treemap (dist/stats.html). The table above names the largest offenders by chunk/module area and gives an action for each.

## Network verification (what to screenshot)

1. Run 
pm run build && npx vite preview.
2. Open DevTools -> Network (JS filter).
3. Load / first, then navigate to /users.
4. Confirm Users-*.js (and useUsers-*.js if shown) is fetched on navigation to /users, not on initial / load.
5. On Home, click **Load performance tip** and confirm HeavyTip-*.js loads on demand.

Screenshot #1 (submission): Network panel showing route chunk loading on navigation.  
Screenshot #2 (submission): dist/stats.html treemap.

## Webpack mapping (equivalent split concept)

`js
// webpack.config.js (explanation only)
module.exports = {
  entry: './src/main.jsx',
  output: {
    filename: '[name].[contenthash].js',
    clean: true,
  },
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        reactVendor: {
          test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom)[\\/]/,
          name: 'react-vendor',
          chunks: 'all',
        },
        query: {
          test: /[\\/]node_modules[\\/]@tanstack[\\/]/,
          name: 'query',
          chunks: 'all',
        },
      },
    },
  },
  module: {
    rules: [
      { test: /\.jsx?$/, use: 'babel-loader' },
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
    ],
  },
};
`

## Cache note (hashed filenames)

Vite emits hashed filenames like Users-DLAJADM3.js. The hash is derived from file contents, so:
- unchanged files keep the same URL and can be cached for a long time (Cache-Control: public, max-age=31536000, immutable);
- when code changes, the filename hash changes, forcing browsers/CDNs to fetch the new file (cache busting) without needing to invalidate the old cached URL manually.

This is why vendor chunks are useful: libraries change less often than app code, so eact-vendor/query can stay cached across many app releases.

## Short answers

### Why does Vite dev start faster than Webpack?
Vite serves source files over native ESM in development and transforms files on demand (only when the browser requests them). It avoids bundling the whole app before startup. Webpack typically builds a full bundle graph first, so startup gets slower as the project grows.

### What does tree-shaking need from your code?
Tree-shaking needs **static ES module syntax** (import/export) so the bundler can analyze dependencies at build time. It works poorly (or not at all) with dynamic CommonJS patterns like equire()/conditional exports because the dependency graph is not fully statically knowable.

### Why do vendor chunks help caching?
Vendor code (React, router, query libraries) changes less frequently than application code. Splitting vendors into separate hashed chunks lets browsers/CDNs keep caching them across deployments while only downloading the smaller app chunks that changed.
