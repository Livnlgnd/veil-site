# VEIL — showcase & interactive demo

**Live site:** https://livnlgnd.github.io/veil-site/  
**Interactive demo:** https://livnlgnd.github.io/veil-site/demo/

VEIL is a creator subscription platform concept: an Instagram-style visual feed, a paywall on every post (Free / Subscribers only / Pay-per-view), tips, granular creator geo-blocking by country, state or city, a Creator Studio with wallet and payouts, and an operator admin panel.

This repository contains the **static GitHub Pages showcase and a browser-only interactive demo**. It has no build step and no server. The full-stack production implementation described on the site (Next.js App Router, API routes, Prisma, PostgreSQL, storage and payment adapters) is kept in a private repository and is not distributed here. See [“What is real vs. simulated”](#what-is-real-vs-simulated).

---

## What’s in the site

| Path | What it is |
| --- | --- |
| `index.html`, `styles.css`, `main.js` | Marketing showcase: hero, features, paywall / geo-blocking / admin deep dives, 12-screen product tour with lightbox, stack & code tabs, quick start, seed accounts, FAQ |
| `demo/index.html`, `demo/style.css`, `demo/app.js` | Dependency-free interactive demo — the whole product recreated client-side |
| `shots/*.jpg` | 1600×900 screenshots captured from the interactive demo, used in the tour and deep dives |
| `assets/feed/*` | Demo feed photography, creator avatars and covers |
| `assets/og.jpg`, `assets/favicon.svg` | Social preview image and favicon |
| `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll` | GitHub Pages housekeeping |
| `.github/workflows/pages.yml` | GitHub Actions workflow that publishes the repository root to GitHub Pages |

All asset paths are relative, so the site works from `https://<user>.github.io/<repo>/`.

---

## The interactive demo

Open `/demo/` and use **Viewing as** in the top bar to move between three seeded personas:

| Role | Persona | Demo email | Starting state |
| --- | --- | --- | --- |
| Subscriber | Ava Chen | `ava@platform.local` | Subscribed to Lena, follows Maya & Lena |
| Creator | Maya Chen | `maya@platform.local` | $12.99/mo, blocks Florida + New York City |
| Admin | Veil Ops | `admin@platform.local` | Full operator access |

All demo accounts use the password `Admin123!` (no login screen in the static demo — roles switch instantly). The seed mirrors the production seed data described on the site.

### Things to try

- **Paywalls** — With Maya’s subscriber post, hit **Subscribe to unlock**, pay with the mock card (`Visa •••• 4242`, always approves) and watch the post reveal instantly. Do the same with a **PPV** post (e.g. Maya’s *Sunset Slow Flow*, $14, or Rio’s *After Hours*, $22). The receipt includes a mock reference ID.
- **Tips** — Tap **Tip** on any post or profile. Pick $5 / $10 / $25 / $50 or a custom amount ($1–$500) and add a note. After the mock checkout, your tip appears highlighted in the post’s comments.
- **Engagement** — Like, double-tap a post or tap the media for a heart burst. Post comments and replies. As **Creator**, pin or delete comments on Maya’s posts.
- **Composer** — As Creator, open **Creator Studio → New post**. Pick up to six media items (some are videos with durations), write a caption, then choose **Free**, **Subscribers only** or **Pay-per-view** ($5–$100). Publish and switch to Subscriber to see the new post gated.
- **Geo-blocking** — The fixed **Dev location spoofer** at the bottom replaces the edge geo headers. Use the presets or selects:
  - **New York** or **Miami** → Maya is blocked (city rule / Florida state rule)
  - **Los Angeles** → Rio is blocked (California)
  - **Toronto** → Lena is blocked (city rule)
  - **Berlin** → Rio is blocked (city rule)
  - **Russia** → platform-wide override (country rule from the admin seed)

  Try applying a blocked city while on Maya’s profile: the page becomes the **“Content unavailable in your region”** screen with a `GEO_BLOCKED` code. Back in the feed, blocked creators are removed from Explore / Following and a notice explains who is hidden and why.
- **Creator Studio** — Earnings breakdown (subscriptions, PPV, tips) minus the live commission, subscribers, top tippers, post performance, **Geo-blocking** manager (add/remove countries, states and cities with autocomplete), and **Payouts** (request via ACH, wire or Paxum; status tracks Pending → Approved → Paid as the admin acts on it).
- **Admin panel** — Overview with GMV, net platform revenue, active creators/subscribers and pending payouts; **Creators** (approve/reject KYC applications, feature, suspend/reinstate — suspended creators disappear from the feed); **Moderation** (remove reported posts/comments and issue strikes, or dismiss, with a strike log and audit trail); **Financials & payouts** (change the global commission with the slider and save, approve/reject payouts, mark paid, view the full transaction log); **Geo-compliance** (platform-wide country/state/city overrides).
- **Reset** — The circular-arrow button in the top bar resets everything, including the location.

Everything is local component state, so a page reload also resets the demo.

### What is real vs. simulated

- **Real, in your browser:** every screen above, all prices and fee maths, access rules, geo-rule matching, feed filtering, the composer, moderation, payout states and the mock payment flow. It is plain HTML/CSS/JS.
- **Simulated:** there is no backend, database, authentication or real payment gateway in this repository. “Payments” never leave the page; card details are not collected. Media is a curated local image library rather than uploads. The production architecture (Next.js API routes, Prisma, PostgreSQL, S3-compatible storage with local fallback, `PaymentGateway` adapters for Mock / Stripe Connect / CCBill, real sessions and payouts) is described on the site and in the code preview, and lives in a private repository.

---

## Run locally

No build step is required.

```powershell
# from the repository root
python -m http.server 8137 --directory .
# open http://localhost:8137/        (showcase)
# open http://localhost:8137/demo/   (interactive demo)
```

Or with Node:

```bash
npx serve .
```

`index.html` loads Inter and Fraunces from Google Fonts; offline they fall back to system fonts.

---

## Before publishing / customising

- Canonical URLs, Open Graph and Twitter meta tags in `index.html` point at `https://livnlgnd.github.io/veil-site/`. Update them if you rename the repo or add a custom domain (`CNAME`).
- Licensing / project links point at [github.com/Livnlgnd](https://github.com/Livnlgnd). Swap in your own listing or contact URL in the FAQ, final CTA and footer.
- Demo photography comes from Unsplash (free licence) and is stored locally in `assets/feed/`. Replace it with your own imagery and update `MEDIA_LIBRARY`, the creator profiles and the seed posts near the top of `demo/app.js`.
- The product tour images in `shots/` were captured from the demo at 1600×900. If you change the UI, recapture them (any Playwright script or manual screenshot at 1600×900 works).
- The demo’s seed data — creators, posts, comments, tips, geo-block lists, reports, payouts and the demo ledger — is all defined in `demo/app.js` (`CREATORS`, `seedPosts`, `seedLedger`, `freshState`).

---

## How this page is published

The repository root is the site. The included workflow (`.github/workflows/pages.yml`) uploads it with `actions/upload-pages-artifact` and deploys via `actions/deploy-pages` on every push to `main`.

1. Push this repository to GitHub (branch `main`).
2. Open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. Push to `main` or run the workflow manually.

Alternatively choose **Deploy from a branch → `main` → `/ (root)`**; the `.nojekyll` file keeps GitHub from processing the folder with Jekyll.

Superseded / unreferenced files are not present in this repo — everything under `assets/`, `shots/`, `demo/` and the root is part of the published site.

---

## Credits

- Demo photography: [Unsplash](https://unsplash.com) contributors (free Unsplash licence), cropped and stored locally.
- Typefaces: [Inter](https://fonts.google.com/specimen/Inter) and [Fraunces](https://fonts.google.com/specimen/Fraunces) via Google Fonts (SIL Open Font License).
- Creators, members, prices, reports and payments in the demo are fictional.
