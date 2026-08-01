# Session 16 — GitHub Pages Deploy Pipeline

## Goal

Every push to `main` builds and publishes automatically. Run this **early** — while the app is
small — so every later session ships to a live URL and pipeline breakage is always attributable to
the last change.

## Depends on

Session 1.

## Tasks

- **`vite.config.js`** — set `base` to the repo name for a project page:

  ```js
  export default defineConfig({ base: '/tomy-turnin-turbo-dashboard/' });
  ```

  Match this exactly to the repo name. A wrong `base` is the #1 cause of a blank white Pages
  deploy, and it works fine locally, which makes it maddening to diagnose.

- **`.github/workflows/deploy.yml`** — copy `memory-card-matching`'s working workflow verbatim; it's
  already correct:
  - Triggers: `push` to `main` + `workflow_dispatch`.
  - Permissions: `contents: read`, `pages: write`, `id-token: write`.
  - Concurrency group `pages`, `cancel-in-progress: true`.
  - Build job: `actions/checkout@v4` → `actions/setup-node@v4` (node 20, `cache: npm`) →
    `npm ci` → `npm run build` → `actions/configure-pages@v5` →
    `actions/upload-pages-artifact@v3` with `path: dist`.
  - Deploy job: `needs: build`, `environment: github-pages`, `actions/deploy-pages@v4`.

- **Repo settings** — Settings → Pages → Source: **GitHub Actions** (not "Deploy from a branch").
- Commit `package-lock.json` — `npm ci` fails without it.

## Verification

- Push, watch the Actions run go green.
- Load the live URL **on a real phone**, not just a desktop browser: check assets resolve (no 404s
  from a bad `base`), the canvas sizes correctly, and touch input works.
- Confirm a second push redeploys and the change is actually live (hard-refresh — Pages caches).

## Files touched

`vite.config.js`, `.github/workflows/deploy.yml` (new), `README.md`.

## Done when

- A push to `main` results in the updated game at
  `https://<user>.github.io/tomy-turnin-turbo-dashboard/` with no manual steps.
- No console errors or 404s on the deployed build.
