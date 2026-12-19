# KHM Top Consulting

A static pitch site. Live client builds open in the reel beside design concepts. The page auto-advances, pauses when you hover, and opens any frame so a visitor can use it.

Web prototypes sit in a browser chrome. Phone prototypes sit in a phone. SoundSprouts uses a landscape tablet frame.

## Run

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

The build is a plain static site in `dist/`. Vite `base` defaults to `/`. Set `VITE_BASE` when the site lives on a subpath.

The public copy is published inside [toodooacademy/app-trailers](https://github.com/toodooacademy/app-trailers) at `showcase/`, the same way `church-demo/` and `rfid-demo/` are served from the `main` branch:

```bash
VITE_BASE=/app-trailers/showcase/ npm run build
```

Live URL: https://toodooacademy.github.io/app-trailers/showcase/

Admin: https://toodooacademy.github.io/app-trailers/showcase/admin/

Only the GitHub user `toodooacademy` can sign in, and only with a fine-grained personal access token that can push to `toodooacademy/app-trailers` (Contents: Read and write). Create it at GitHub → Settings → Developer settings → Fine-grained tokens, choose that one repository, then paste it once on the admin login screen. The token stays in that browser and is not part of the site. Saving publishes `showcase-src/src/content/site.json`, and GitHub Actions rebuilds `showcase/`.

## Rebrand the studio

Edit **`src/config/studio.ts`** only. That file owns:

- studio name, mark, and eyebrow
- headline, lede, and contact copy
- accent color (applied as `--accent` on load)
- services and footer

The page title and meta description follow the same file.

## The prototypes

Each demo is a self-contained component in `src/demos/`. The order, names, and frames are registered in `src/demos/registry.tsx`.

| | Name | Frame |
| --- | --- | --- |
| 1 | Lena UGC | Browser |
| 2 | Visura | Browser |
| 3 | Fitting Room | Browser |
| 4 | AeroRail | Browser |
| 5 | Mango Lane | Browser |
| 6 | Halcyon | Browser |
| 7 | Sorrel | Browser |
| 8 | Zest | Phone |
| 9 | Forkful | Phone |
| 10 | SoundSprouts | Tablet |
| 11 | Nexora AI | Phone |
| 12 | Stayora | Phone |
| 13 | Pivot | Phone |
| 14 | Hopscotch | Phone |
| 15 | Stack'd | Phone |
| 16 | Marigold | Phone |
| 17 | Lantern | Browser |
| 18 | Signal & Soul | Browser |
| 19 | Sable | Browser |

Names, prices, and people inside the prototypes are fictional. Photos are Unsplash URLs. Illustrations are original SVG and CSS.

## Preview

A temporary public preview of the production build is served while this environment is running:

https://interview-lcd-erp-nations.trycloudflare.com

Local screenshots of the reel and several enlarged prototypes are in `docs/screenshots/`.

## Reel behavior

- Filter with All / Web / Mobile.
- The stage advances every 4.8 seconds. Hover pauses it. The pause button holds it.
- Click the stage or a tile to enlarge it. Arrow keys move between prototypes. Escape, the X, or the backdrop closes.
- Inside a prototype, use its own navigation. Buttons, forms, and toggles are live.
