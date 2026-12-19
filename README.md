# KHM TOP Consulting — Client Demo Showcase (khmtopconsulting.com)

Handoff note for Ngon Kim's other GitHub account.

## What this repo is

This repository serves the **KHM TOP Consulting Client Demo Showcase** at:

- **https://khmtopconsulting.com** (custom domain)
- Admin page: **https://khmtopconsulting.com/admin/**

It is a copy of the showcase that lives at
[toodooacademy/app-trailers → `showcase/`](https://github.com/toodooacademy/app-trailers/tree/main/showcase)
(live at https://toodooacademy.github.io/app-trailers/showcase/).

It was copied into its own repo so the showcase can have its own custom domain
**without touching** `/app-trailers/schools/`, `church-demo/`, `rfid-demo/` or any other
demo in `app-trailers`. The original copy in `app-trailers` is still there and unchanged.

Changes made in the copy:

- Contact email changed from the placeholder `hello@topconsulting.example` to `kimngon895@gmail.com`
  (and the "Placeholder address" label turned off).
- The site was rebuilt with Vite base `/` instead of `/app-trailers/showcase/`, so all assets load
  from the root of `khmtopconsulting.com`.
- Links to other demos that live in `app-trailers` (church demo, RFID demo) still point to their
  absolute `https://toodooacademy.github.io/app-trailers/...` URLs, so they keep working.
- The admin page's "view live site" link now points to `https://khmtopconsulting.com/`.

## Layout

| Path | What it is |
| --- | --- |
| `index.html`, `admin/`, `assets/`, `clients/`, `favicon.svg` | The **built** static site that GitHub Pages serves from the repo root. |
| `showcase-src/` | The **source code** (React + Vite + Tailwind). Edit here, then rebuild and copy the output to the root. |
| `showcase-src/src/content/site.json` | Brand copy, contact email, and the list of client demos shown in the reel. |
| `showcase-src/src/config/studio.ts` | Studio branding settings. |
| `showcase-src/src/demos/` | The concept prototypes shown in the reel. |
| `CNAME` | Contains `khmtopconsulting.com` — this is what sets the GitHub Pages custom domain. **Do not delete.** |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is. **Do not delete.** |

## Deployment setup

- **GitHub Pages**: enabled, deploying from branch `main`, folder `/` (root). Every push to `main` redeploys automatically.
- **Custom domain**: `khmtopconsulting.com` (set by the `CNAME` file and in Settings → Pages).
- **DNS**: managed at **GoDaddy**. For the domain to reach GitHub Pages it needs:
  - `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  - `CNAME` record for `www` → `toodooacademy.github.io`
  - Remove the old Render records (`A @ 216.24.57.1` and `CNAME www → clover-booster-demo.onrender.com`) if they are still there.
  - After DNS resolves, turn on **Enforce HTTPS** in Settings → Pages.

## Work on it from another computer / account

Clone:

```bash
git clone https://github.com/toodooacademy/khmtopconsulting.git
cd khmtopconsulting
```

Edit and preview locally (needs Node 20+):

```bash
cd showcase-src
npm install
npm run dev        # opens http://localhost:5173
```

Build and publish:

```bash
cd showcase-src
npm run build                      # base is "/" by default — do NOT set VITE_BASE
cd ..
rm -rf assets admin clients
cp -a showcase-src/dist/. .        # copy the build to the repo root (keeps CNAME, README, .nojekyll)
git add -A
git commit -m "Update showcase"
git push origin main               # GitHub Pages redeploys automatically
```

Small text-only fixes can also be made straight in the GitHub web editor, but remember the
root files are the build output — rebuild from `showcase-src/` for real changes.

## Give another GitHub account access

1. Open https://github.com/toodooacademy/khmtopconsulting/settings/access
2. **Settings → Collaborators → Add people**, enter the other account's username or email, and send the invite.
3. The other account accepts the invite (email or https://github.com/toodooacademy/khmtopconsulting/invitations), then can clone and push.

## Important: the /admin/ page

The built-in admin at `/admin/` still saves content to
`toodooacademy/app-trailers` (`showcase-src/src/content/site.json` on `main`), and the
`app-trailers` GitHub Action then rebuilds the **old** `app-trailers/showcase/` copy.
Publishing from `/admin/` on khmtopconsulting.com therefore **does not update this repo**.
Until the admin is repointed to `toodooacademy/khmtopconsulting`, edit
`showcase-src/src/content/site.json` here and rebuild as described above.
