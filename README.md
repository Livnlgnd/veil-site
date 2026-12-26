# VEIL — creator subscription platform demo

**Live demo:** https://livnlgnd.github.io/veil-site/ (redirects straight to `/demo/`)  
**Demo URL:** https://livnlgnd.github.io/veil-site/demo/

VEIL is a multi-creator subscription platform concept: an Instagram-style visual feed, a paywall on every post (Free / Subscribers only / Pay-per-view), tips, granular geo-blocking by country, state or city, a Creator Studio with wallet and payouts for **each creator**, and an operator admin panel.

This repository contains a **static, browser-only interactive demo** published with GitHub Pages. There is no build step and no server. The full-stack production implementation (Next.js App Router, API routes, Prisma, PostgreSQL, storage and payment adapters, role-based auth) is kept private and is not distributed here.

> **Landing page status: hidden for now.** The marketing/showcase landing page source has been moved to `landing/` and is intentionally **not deployed** by the Pages workflow. The root URL redirects to the demo. See [Bringing the landing page back](#bringing-the-landing-page-back).

---

## What’s in the repository

| Path | What it is | Deployed? |
| --- | --- | --- |
| `index.html` (root) | Minimal redirect page that sends `/` to `./demo/` | Yes |
| `demo/index.html`, `demo/style.css`, `demo/app.js` | The interactive demo — the whole product recreated client-side | Yes |
| `assets/feed/*`, `assets/favicon.svg` | Demo feed photography, avatars, covers, favicon | Yes |
| `assets/og.jpg` | Social preview image for the landing page | Not linked while hidden |
| `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll` | GitHub Pages housekeeping | Yes |
| `landing/index.html`, `landing/styles.css`, `landing/main.js` | The hidden marketing/showcase landing page (hero, features, deep dives, product tour, stack & code tabs, quick start, FAQ) | **No** |
| `shots/*.jpg` | 1600×900 screenshots used by the hidden landing page | **No** |
| `.github/workflows/pages.yml` | Assembles `_site/` (redirect + demo + assets) and deploys it to GitHub Pages | — |

All asset paths inside the demo are relative, so it works from `https://<user>.github.io/<repo>/demo/`.

---

## The interactive demo

Open the demo and use **Viewing as** in the top bar. It now lists the subscriber, **each creator account separately**, and the operator:

| Account | Email | Notes |
| --- | --- | --- |
| Subscriber · Ava | `ava@platform.local` | Subscribed to Lena, follows Maya & Lena; has 0 PPV unlocks |
| Creator · Maya Chen | `maya@platform.local` | $12.99/mo · 5 posts · blocks **Florida** (state) and **New York City** (city) |
| Creator · Lena Ortiz | `lena@platform.local` | $9.99/mo · 5 posts · blocks **Texas** (state) and **Toronto** (city) |
| Creator · Rio Tanaka | `rio@platform.local` | $15.99/mo · 5 posts · blocks **California** (state) and **Berlin** (city) |
| Admin · Veil Ops | `admin@platform.local` | Full operator console at `/admin` |

All demo accounts use the password `Admin123!` (no login screen in the static demo — role and creator switch instantly).

### Stories

The feed’s story rail intentionally shows only the member’s own **Your story** ring. Other creators’ stories and the highlight tiles were removed from the demo; the highlight rings on a creator’s profile are a separate feature and remain.

### It is a multi-creator platform, not a single creator page

- **Three independent creator businesses.** Maya, Lena and Rio each have their own handle, bio, monthly price, posts, subscriber list, wallet, payout history and geo-block rules. Numbers in one Studio never leak into another — the seeded demo ledger gives each creator her own subscriptions, PPV unlocks, tips and payouts.
- **Switch creators in two places.** Use the **Viewing as** dropdown in the top bar (Creator · Maya / Lena / Rio), or the **creator pills** at the top of Creator Studio. A role-protected gate in the Studio lets you jump straight into any creator’s dashboard.
- **Everything follows the active creator.** The composer publishes as that creator (“Publishing as Lena Ortiz · @lenaortiz”), the Geo-blocking tab edits only that creator’s list, the Payouts tab requests from only that creator’s available balance, and comments/owner previews/pin-delete controls belong to whoever owns the post.
- **Subscribers see one shared feed.** All creators’ posts appear together in Explore, with the three creator profiles, verified badges, the member’s own story ring and the creator rail. Following only shows creators you follow.
- **One operator sees everyone.** Admin → Overview shows revenue by creator (Maya, Lena and Rio side by side), the creator roster covers all three plus KYC applicants, and payouts/transactions/moderation are platform-wide.

### Things to try

- **Paywalls** — As Subscriber, hit **Subscribe to unlock** on Maya’s subscriber post, pay with the mock card (`Visa •••• 4242`, always approves) and watch the post reveal instantly. Try a **PPV** post too (Maya’s *Sunset Slow Flow* $14, Lena’s *Steak Night Formula* $9, Rio’s *After Hours* $22). The receipt includes a mock reference ID.
- **Tips** — Tap **Tip** on any post or profile. Pick $5 / $10 / $25 / $50 or a custom amount ($1–$500) and add a note. After checkout the tip appears highlighted in the post’s comments.
- **Engagement** — Like, double-tap a post or tap the media for a heart burst. Post comments and replies. As a creator, pin or delete comments on **your own** posts (Maya can moderate Maya’s posts, Lena Lena’s, and so on).
- **Composer** — Switch to Creator · Lena (or Rio, or Maya), open **Creator Studio → New post**, pick up to six media items, write a caption, choose **Free**, **Subscribers only** or **Pay-per-view** ($5–$100) and publish. The post appears at the top of Following as that creator, and in their profile grid. Switch to Subscriber to see its paywall.
- **Geo-blocking** — The fixed **Dev location spoofer** at the bottom replaces the edge geo headers. Use the presets or selects:
  - **New York** or **Miami** → Maya is blocked (city rule / Florida state rule)
  - **Los Angeles** → Rio is blocked (California state rule)
  - **Toronto** → Lena is blocked (city rule)
  - **Berlin** → Rio is blocked (city rule)
  - **Russia** → platform-wide override (country rule from the admin seed)

  Apply a blocked city while on a creator’s profile to see the **“Content unavailable in your region”** screen with its `GEO_BLOCKED` code. In the feed, blocked creators are removed from Explore / Following with a notice explaining who is hidden and why.
- **Creator Studio (per creator)** — Overview: earnings breakdown (subscriptions, PPV, tips) minus the live commission, subscribers, top tippers, post performance. **Geo-blocking**: add/remove countries, states and cities for the active creator, with autocomplete and a live match against the spoofed visitor. **Payouts**: request via ACH, wire or Paxum from the active creator’s balance; status moves Pending → Approved → Paid as the operator acts on it.
- **Admin panel** — Overview (GMV, net revenue, active creators/subscribers, pending payouts, revenue by creator), **Creators** (approve/reject KYC, feature, suspend/reinstate — a suspended creator disappears from the feed and profile links show an “Account suspended” screen), **Moderation** (remove reported posts/comments and issue strikes, or dismiss; strike log and audit trail), **Financials & payouts** (global commission slider, approve/reject/mark-paid payouts, full transaction log), **Geo-compliance** (platform-wide country/state/city overrides).
- **Reset** — The circular-arrow button in the top bar resets everything (role back to Subscriber · Ava, creator back to Maya, location back to London).

Everything is local component state, so a page reload also resets the demo.

### What is real vs. simulated

- **Real, in your browser:** every screen above, all prices and fee maths, per-creator access rules, geo-rule matching, feed filtering, the composer, moderation, payout states and the mock payment flow. Plain HTML/CSS/JS.
- **Simulated:** there is no backend, database, authentication or real payment gateway here. “Payments” never leave the page and card details are not collected. Media comes from a curated local image library rather than uploads. The production architecture (Next.js API routes, Prisma, PostgreSQL, S3-compatible storage with local fallback, `PaymentGateway` adapters for Mock / Stripe Connect / CCBill, real sessions and payouts) is described in the hidden landing page and lives in a private repository.

---

## Run locally

No build step is required.

```powershell
# from the repository root
python -m http.server 8137 --directory .
# open http://localhost:8137/        (redirects to the demo)
# open http://localhost:8137/demo/   (demo directly)
```

Or with Node: `npx serve .`

The demo does not load external fonts or scripts. The hidden landing page loads Inter and Fraunces from Google Fonts when restored.

---

## Customising the demo

- Seed data (creators, posts, comments, tips, geo-block lists, reports, payouts, demo ledger) lives near the top of `demo/app.js`: `CREATORS`, `seedPosts()`, `seedLedger()`, `freshState()`.
- To add a fourth creator, add an entry to `CREATORS` with `id`, `name`, `handle`, `niche`, `avatar`, `cover`, `price`, `subs`, `verified`, `bio`, `blocks`, then add seed posts with `creator: '<id>'`, a `creatorAdmin` entry in `freshState()`, and their email in `CREATOR_EMAILS`. The role switcher, Studio pills, composer, geo-block editor, payouts and admin views pick the creator up automatically.
- Demo photography comes from Unsplash (free licence) and is stored locally in `assets/feed/`. Replace it and update `MEDIA_LIBRARY` to change the media library.

---

## How this page is published

`.github/workflows/pages.yml` runs on every push to `main` (and manually). It assembles a public folder and deploys it with `actions/deploy-pages`:

```
_site/
├─ index.html        redirect → ./demo/
├─ 404.html · robots.txt · sitemap.xml · .nojekyll
├─ demo/             demo/index.html · style.css · app.js
└─ assets/           feed/ · favicon.svg · og.jpg
```

`landing/` and `shots/` are **not** copied into `_site/`, so the hidden landing page is not reachable online while it is hidden.

1. Push to `main` (or run the workflow manually from **Actions**).
2. **Settings → Pages → Source** is already set to **GitHub Actions**.

---

## Bringing the landing page back

The landing page is fully intact in `landing/`. To restore it:

1. Move the files back to the repository root (overwriting the redirect `index.html`):

   ```powershell
   Move-Item landing\index.html index.html -Force
   Move-Item landing\styles.css styles.css -Force
   Move-Item landing\main.js main.js -Force
   ```

2. In `.github/workflows/pages.yml`, replace the “Assemble public site” + `path: _site` steps with a single upload of the repository root:

   ```yaml
   - name: Upload static site
     uses: actions/upload-pages-artifact@v3
     with:
       path: .
   ```

3. Restore the demo’s link back to the showcase in `demo/index.html` (replace the “Interactive demo” banner label with `<a class="banner-link" href="../">&larr; Back to showcase</a>` and point the brand link at `../`). Optionally restore the hero/CTA copy edits from git history.
4. Commit and push. Update the canonical/OG URLs if you rename the repo or add a custom domain (`CNAME`).
5. Optional: recapture `shots/*.jpg` at 1600×900 from the current demo if you edit the UI again (the checked-in set already includes the three-creator Studio).

Before restoring, note that the copy inside `landing/index.html` still describes the platform as multi-creator (three demo creators, per-creator Studios); it was last edited while hidden, so give it a quick proofread after restoring.

When the landing page is restored, its content still points licensing/project links at [github.com/Livnlgnd](https://github.com/Livnlgnd) and uses relative paths (`./assets/...`, `./shots/...`, `./demo/`), so it works unchanged at the site root.

---

## Credits

- Demo photography: [Unsplash](https://unsplash.com) contributors (free Unsplash licence), cropped and stored locally.
- Typefaces (landing page only): [Inter](https://fonts.google.com/specimen/Inter) and [Fraunces](https://fonts.google.com/specimen/Fraunces) via Google Fonts (SIL Open Font License).
- Creators, members, prices, reports and payments in the demo are fictional.
