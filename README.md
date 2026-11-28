# THE COURT

Mobile-first interactive web experience.

## Current flow

Start → Loading → Home → Archive → Gacha Animation

## Development

React + Vite + CSS.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Assets

All visual assets are stored locally in `public/assets/`.

`gacha-animated.webp` is derived from the supplied GIF by removing only the near-white background connected to the outer canvas edges. The white machine body and internal white details are preserved.

## Deployment

GitHub Pages via `.github/workflows/deploy-pages.yml`.

Every push to `main` builds the Vite app and deploys `dist` to GitHub Pages automatically. Vite uses a relative `base` so repository subpath assets resolve correctly on GitHub Pages.
