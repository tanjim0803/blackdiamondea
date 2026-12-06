# AGENTS.md — BlackDiamondEA Repository Reference

> Practical reference for AI coding agents working on this project.
> Verified against the working tree on **2026-12-06**.
> The code is the source of truth. `README.md` is long and partly outdated — see [README vs. reality](#readme-vs-reality).

---

## 1. What This Project Is

**BlackDiamondEA** is the public marketing and order-intake website for:

- **BlackDiamond Special EA** — a MetaTrader 4/MT5 Forex Expert Advisor sold in three lifetime plans.
- **Special Pro Tools** — a trading panel plus four AI indicators, sold individually or as bundles.

The site is a **Next.js App Router** application. It has no customer login, no payment gateway, and no database. Paid orders are collected through a form and written to **Google Sheets**; payment is completed manually through instructions on dedicated pages. A separate **reseller portal** talks to an external PHP backend.

### Current business flows

| Flow | Entry point | Destination |
|---|---|---|
| Buy an EA plan | `/pricing` → `/checkout?product=...&price=...` | `POST /api/orders` → Google Sheets → `/checkout/payment/{method}` |
| Free EA download | Header “Get Free AI” CTA, floating free-AI button, or global delayed popup | `POST /api/orders` → Google Sheets → public Google Drive link |
| Pro Tools purchase | `/special-pro-tools` → `/pro-tools-checkout?plan=...` | Client-side payment modal → Telegram message (no API persistence) |
| Reseller signup/login | `/reseller` | External PHP API on `blackdiamondea.info` → `localStorage` → `/reseller/dashboard` |
| Contact | `/contact-us` | EmailJS browser SDK |
| Market data | `/live-forex-chart`, `/economic-calendar`, `/forex-heat-map`, `/news` | Public Myfxbook iframes |

---

## 2. Quick Start

### Requirements

- Node.js **20.9+** (developed/inspected with Node 24).
- npm or pnpm. Both `package-lock.json` and `pnpm-lock.yaml` exist — **pick one and do not mix them**.

### Commands

```bash
npm install          # or: pnpm install
npm run dev          # Next.js dev server, http://localhost:3000
npm run build        # production build
npm start            # serve the production build
npm run lint         # ESLint flat config (eslint.config.mjs)
```

There is **no test script**, no type-check script, and no formatter script.

### Environment

Copy the variable names below into `.env.local` (already gitignored). Never commit real values.

```env
# Firebase (legacy — unused after auth removal; safe to leave unset)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=   # unused

# Google Sheets (server-only — never add NEXT_PUBLIC_)
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_SHEET_ID=

# EmailJS contact form (client-side identifiers)
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
```

> [!IMPORTANT]
> `src/lib/googleSheet.js` starts with `import "server-only"`. Never import it from a client component or a page marked `"use client"`.

---

## 3. Technology Stack (actual usage)

| Area | Choice |
|---|---|
| Framework | Next.js `16.1.1` (App Router) |
| UI | React `19.2.3`, React DOM `19.2.3` |
| Language | JavaScript / JSX only — **no TypeScript** |
| Styling | Tailwind CSS `^4` via `@tailwindcss/postcss` |
| Components | shadcn/ui, new-york style, JS, CSS variables (`components.json`) |
| Primitives | Radix UI packages |
| Icons | `lucide-react` |
| Class utils | `clsx`, `tailwind-merge`, `class-variance-authority`; helper `cn()` in `src/lib/utils.js` |
| Animation | `framer-motion`, Embla carousel + autoplay, CSS keyframes |
| Theme | `next-themes` (default dark) |
| Server data | `googleapis` (Google Sheets) |
| Contact email | `@emailjs/browser` |
| Installed but effectively unused | `react-toastify`, `firebase`, `react-firebase-hooks`, `react-hook-form`, `zod` (only inside `src/components/ui/form.jsx`) |

Path alias: `@/*` → `src/*` (`jsconfig.json`).

---

## 4. Directory Map

```text
.
├── AGENTS.md
├── README.md                  # detailed but partially outdated
├── package.json
├── next.config.mjs            # empty config
├── jsconfig.json              # @/* alias
├── eslint.config.mjs
├── postcss.config.mjs
├── components.json            # shadcn
├── public/
│   ├── assets/
│   │   ├── footer/            # payment/security badges, 24x7
│   │   ├── home/              # hero, articles, backtests, feedbacks, myfxbook, partners, payment methods
│   │   ├── icons/
│   │   └── pro-tools/         # panel + indicator screenshots
│   ├── logo.gif
│   ├── black-diamond-logo.gif
│   └── not-found-bg.webp
└── src/
    ├── app/                   # routes, API handlers, global CSS, root layout
    │   ├── api/orders/route.js
    │   ├── api/users/route.js
    │   ├── checkout/          # checkout + 7 payment instruction routes
    │   ├── reseller/          # standalone reseller portal
    │   └── <many page.js routes>
    ├── components/
    │   ├── checkout/          # checkout logic + one component per payment method
    │   ├── home/              # home-page sections
    │   ├── popup/             # free-download popups
    │   ├── shared/            # header, footer, widgets, theme, translate
    │   ├── ui/                # shadcn primitives
    │   ├── AffiliateTracker.jsx
    │   ├── ResellerAuthModal.jsx
    │   ├── TradingRiskCalculator.jsx
    │   └── theme-provider.js
    ├── lib/
    │   ├── googleSheet.js     # server-only Sheets client
    │   ├── utils.js           # cn(), getActiveTraders()
    │   └── fonts.js           # unused (Inter/Poppins)
    └── utils/
        ├── affiliate.js       # affiliateRef cookie helpers
        └── affiliateSignupHelper.js
```

---

## 5. Routes (App Router)

Grouped for navigation. Every route below is a real `page.js` / `page.jsx` file.

### Main / marketing

| Route | Source | Notes |
|---|---|---|
| `/` | `src/app/page.js` | Home composition; see [Home page](#9-home-page-composition) |
| `/pricing` | `src/app/pricing/page.js` | Three EA plans, links to `/checkout` |
| `/special-pro-tools` | `src/app/special-pro-tools/page.js` | Pro Tools catalog, lightbox galleries |
| `/pro-tools-checkout` | `src/app/pro-tools-checkout/page.jsx` | Only route with `export const metadata` |
| `/brokers` | `src/app/brokers/page.js` | Partner broker cards |
| `/blogs` | `src/app/blogs/page.js` | Hard-coded article cards; no article detail routes |
| `/contact-us` | `src/app/contact-us/page.js` | EmailJS contact form |
| `/faq` | `src/app/faq/page.js` | Accordion |
| `/about-us` | `src/app/about-us/page.js` | Placeholder heading only |
| `/services` | `src/app/services/page.js` | Placeholder heading only |
| `/client-reviews` | `src/app/client-reviews/page.js` | Placeholder heading only |
| `/cart` | `src/app/cart/page.js` | Renders only `Cart` |

### Checkout

| Route | Source | Notes |
|---|---|---|
| `/checkout` | `src/app/checkout/page.js` | Wraps `CheckoutContent` in `Suspense`; reads `product` and `price` query params |
| `/checkout/payment/card` | `.../card/page.js` | Card instructions |
| `/checkout/payment/paypal` | `.../paypal/page.js` | PayPal instructions |
| `/checkout/payment/stripe` | `.../stripe/page.js` | Stripe instructions |
| `/checkout/payment/crypto` | `.../crypto/page.js` | Multi-network crypto details |
| `/checkout/payment/bank` | `.../bank/page.js` | Bank transfer |
| `/checkout/payment/skrill` | `.../skrill/page.js` | Skrill |
| `/checkout/payment/perfect` | `.../perfect/page.js` | Perfect Money |

Each payment page reads `product`, `price`, `orderId` from the query string and renders a matching component from `src/components/checkout/`.

### Market widgets

| Route | Widget |
|---|---|
| `/live-forex-chart` | Myfxbook market quotes |
| `/economic-calendar` | Myfxbook calendar |
| `/forex-heat-map` | Myfxbook heat map |
| `/news` | Myfxbook news |

### Reseller / auth-adjacent

| Route | Source | Notes |
|---|---|---|
| `/reseller` | `src/app/reseller/page.jsx` | Full-screen `ResellerAuthModal`; header/footer hidden by layout |
| `/reseller/dashboard` | `src/app/reseller/dashboard/page.jsx` | Reads `reseller_user` from `localStorage`; inline styles |
| `/reset-password` | `src/app/reset-password/page.js` | Posts to external PHP endpoint; expects `email` + `token` query params |

> There are **no** `/login`, `/register`, `/verify-email`, or `/change-password` routes in the current tree. Authentication was removed in commit `fd9bfc0` ("remove auth feature from entire website").

### Legal

`/privacy-policy`, `/terms-condition`, `/refund-policy`, `/cookie-policy`, `/software-license-agreement`, `/anti-money-laundering-policy`, `/website-disclaimer`, `/risk-disclaimer`.

### Non-routes

- `src/app/(demo-page1)/page1.js`
- `src/app/(demo-page2)/page2.js`

These are **not routable** because the files are not named `page.js`.

No dynamic routes, rewrites, redirects, or middleware exist.

---

## 6. Rendering and Architecture Rules

### Root layout

`src/app/layout.js` is a **client component** (`"use client"`). It:

- Loads **Plus Jakarta Sans** (`--font-jakarta`) and **JetBrains Mono** (`--font-mono`) via `next/font/google`.
- Wraps the app in `ThemeProvider` with `attribute="class"`, `defaultTheme="dark"`, `enableSystem={false}`.
- Hides `<Header>`, `<Footer>`, global widgets, and the free-offer popup on any path starting with `/reseller`.
- Mounts `SocialSidebar`, `ScrollToTop`, `GetFreeAIButton`, `TelegramButton`, `FreeOfferPopupGlobal`.
- Injects the Histats analytics script via `next/script` (`afterInteractive`).
- Does **not** mount `OrdersNotification` or a `ToastContainer`.

Because the root layout is client-rendered, do not expect to export `metadata` from it. Only `src/app/pro-tools-checkout/page.jsx` currently exports metadata.

### `"use client"` pattern

Most route pages start with `"use client"` because they use the recurring **mouse-spotlight** effect (`useState` + `onMouseMove` + radial gradient). Server-component pages are the exception, not the default:

- Server pages: `/`, `/about-us`, `/services`, `/client-reviews`, `/cart`, `/blogs`, `/news`, `/pro-tools-checkout`, all checkout wrappers.
- Client pages: almost everything else.

When adding a page, use `"use client"` only if you need hooks, browser APIs, or the spotlight effect. Otherwise keep it server-side and export metadata.

### API/backend shape

- Two route handlers only: `src/app/api/orders/route.js` and `src/app/api/users/route.js`.
- All persistence goes through `src/lib/googleSheet.js` (`server-only`).
- No auth, middleware, sessions, rate limiting, or server-side validation library is applied.
- No `vercel.json`; `next.config.mjs` is intentionally empty.

---

## 7. Data Layer and API

### Google Sheets schema

Tabs must be named exactly `Users` and `Orders`.

**Users**

| Col | Field |
|---|---|
| A | Firebase UID / ID |
| B | Name |
| C | Email |
| D | Phone |

**Orders**

| Col | Field |
|---|---|
| A | Order ID (`ORD-<timestamp>`) |
| B | UID (`guest` when absent) |
| C | Name |
| D | Email |
| E | Phone (`N/A` for free orders) |
| F | Product |
| G | Price |
| H | Payment method |
| I | Status (`pending` by default) |
| J | Created at (ISO string) |

Helpers in `src/lib/googleSheet.js`: `getSheetsData`, `checkUserExists`, `addUser`, `getOrders`, `hasClaimedFreeProduct`, `addOrder`, `updateOrderStatus`. `updateOrderStatus` is exported but **never called**.

### `GET /api/orders`

- Without params: returns `{ success, data }` — every order row, sorted client-side (sorting has a minor field-name bug; see [Known issues](#12-known-issues-and-cautions)).
- With `?email=...`: returns `{ success, hasDownloaded, downloadLink? }` for the free product.
- **Unauthenticated and exposes all customer rows.**

### `POST /api/orders`

Request body:

```json
{
  "uid": "optional",
  "name": "required",
  "email": "required",
  "phone": "required for paid only",
  "product": "required",
  "price": "number",
  "paymentMethod": "optional"
}
```

Behavior:

- Validates name, email format, and product; phone is required only for paid products.
- Free product is the literal string `"BlackDiamond_Free"`.
- Free orders are de-duplicated by email via `hasClaimedFreeProduct`.
- Free orders return `{ success, downloadLink }`; already-claimed orders return `{ success, alreadyClaimed: true, downloadLink }`.
- Paid orders return `{ success, orderId }`.
- Free orders no longer require a Firebase account; they are tied to the email address.
- `uid` falls back to `"guest"`.
- No authentication/authorization.

### `GET /api/users`

Returns every row from the `Users` tab. **Unauthenticated.**

### `POST /api/users`

Body `{ uid, name, email, phone }`; appends only when the email does not already exist. No UI currently calls this route.

### Free-download link

Hard-coded in `src/app/api/orders/route.js` as `FREE_DOWNLOAD_LINK` (public Google Drive folder). Change it there if the distribution link changes.

---

## 8. Checkout, Popups, and Reseller

### Main checkout flow

1. `/pricing` plan cards link to:
   `/checkout?product=<plan name>&price=<price>`
2. `CheckoutContent` reads `product` and `price` from `useSearchParams`.
3. Paid orders require **name, email, phone, payment method**.
4. Free product hides phone/payment and submits `price: 0`, `paymentMethod: "free"`.
5. On success, paid orders redirect after ~1.2 s to `/checkout/payment/{method}` with `product`, `price`, `orderId`.
6. Free orders show a download button and set `localStorage.bd_free_claimed = "true"`.

Payment route map lives in `CheckoutContent.js`:

```js
paypal → /checkout/payment/paypal
skrill → /checkout/payment/skrill
bank_transfer → /checkout/payment/bank
card → /checkout/payment/card
stripe → /checkout/payment/stripe
crypto → /checkout/payment/crypto
perfect → /checkout/payment/perfect
```

### Payment instruction pages

- Components in `src/components/checkout/*PaymentContent.js`.
- They display plan, price, order ID, wallet/account details, copy buttons, method switchers, and Telegram support links.
- **No payment SDK, webhook, automatic verification, or status update.**
- Payment identifiers are hard-coded in components.
- A VIP branch checks for `product === "BlackDiamond_Unlimited"`, which the current pricing page never sends.

### Free-offer popups

Two separate popups exist:

1. **`FreeOfferPopup.js`** — used by `Header` and `GetFreeAIButton`. Simple name/email form → `POST /api/orders` → opens Drive link. No auth.
2. **`FreeOfferPopupGlobal.js`** — mounted in the root layout. The **working-tree** version is a 35-line wrapper: after a 7 s delay, or when `open-free-offer-popup` is dispatched, it opens `FreeOfferPopup` unless `bd_free_claimed` / `free_popup_dismissed` is set. At HEAD (`122ffcb`) this file still contains a legacy Firebase `useAuthState` implementation that breaks the build — see §12.

Storage keys:

- `localStorage.bd_free_claimed` — set after a free claim.
- `sessionStorage.free_popup_dismissed` — set when a popup is closed.

### Pro Tools checkout

`src/components/checkout/ProToolsCheckout.js` is fully client-side and **does not persist orders**:

- Reads `?plan=`.
- Shows sidebar selection for `single`, `bundle-1year`, or `bundle-lifetime`.
- Payment options: PayPal, Visa/Mastercard, Stripe, USDT TRC20.
- On submit, opens Telegram with a pre-filled order message to `https://t.me/bdeaspecial`.
- No `fetch` to `/api/orders`, no Google Sheets row.

### Reseller portal

- `ResellerAuthModal.jsx` calls `${API_BASE_URL}/register.php`, `login.php`, `forgot-password.php` with `API_BASE_URL = "https://blackdiamondea.info/backend"`.
- On success, stores the response object as `localStorage.reseller_user` and navigates to `/reseller/dashboard`.
- Dashboard trusts `reseller_user` entirely; there is no token validation or expiry.
- Affiliate helpers in `src/utils/affiliate.js` read/write the `affiliateRef` cookie for 30 days and auto-run `initAffiliateTracking()` on import.
- `AffiliateTracker.jsx` is not mounted anywhere.
- `/reset-password` posts to `https://app.blackdiamondea.info/reset-password.php`.

### Contact form

- `src/app/contact-us/page.js` calls `emailjs.sendForm()` with the three public EmailJS env vars.
- No server-side email, order notification, or Telegram bot automation exists.

---

## 9. Home Page Composition

`src/app/page.js` renders, in order:

1. `HeroSection`
2. `BestForexEA`
3. `WhatMakeUsDifferent`
4. `Myfxbook` (three portfolio carousels + risk calculator)
5. A dark-background wrapper containing `BacktestResult` and `Testimonial` (99 feedback images)
6. `Pricing` (home pricing cards)
7. `OurSpecialty`
8. `Articles`
9. `AnimatedBuyNow`
10. `OurPartners`

`Products`, `Categories`, `Markets`, and `Contact` are imported by `page.js` but **not rendered**. `Products` and `Markets` are placeholder components; `Categories` is an unused button grid; `home/contact-us.js` is an alternate sales form.

---

## 10. Content and Product Catalog

### EA plans (`/pricing` and home pricing)

| Plan | Price | Compare-at | Notes |
|---|---:|---:|---|
| `BlackDiamond Essential` | $312 | $410 | Starter live edition, 1 user |
| `BlackDiamond Duo` | $730 | $949 | Most popular, prop/FTMO, 3 users |
| `BlackDiamond Ultra` | $2,499 | $3,250 | Institutional/unlimited users |

The home `pricing.js` and the `/pricing` page maintain **separate hard-coded feature arrays**. If you change a plan, update both.

### Pro Tools catalog (`special-pro-tools` + `ProToolsCheckout`)

| ID | Product | Price | Compare-at |
|---|---|---:|---:|
| `aura-trading-panel-pro` | Aura Trading Panel Pro | $59 | $99 |
| `bd-sniper-ai-indicator` | BlackDiamond Sniper AI Indicator | $49 | $79 |
| `diamond-trend-sr-pro` | Diamond Trend SR Pro | $49 | $79 |
| `mbs-breakout-matrix` | MBS Breakout & Trend Matrix | $39 | $69 |
| `gold-scalper-momentum` | XAUUSD Momentum Pulse Scanner | $39 | $69 |

Bundles:

| Plan param | Bundle | Price |
|---|---|---:|
| `bundle-1year` | All 5 tools, 1 year | $99 |
| `bundle-lifetime` | All 5 tools, lifetime | $149 |

Product copy is duplicated between:
- `src/app/special-pro-tools/page.js` (marketing)
- `src/components/checkout/ProToolsCheckout.js` (checkout summary)

Keep both in sync.

---

## 11. Design System and Code Style

### Typography

- Headings/body: **Plus Jakarta Sans** via `--font-jakarta`.
- Monospace accents (prices, IDs): **JetBrains Mono** via `--font-mono`.
- `src/lib/fonts.js` (Inter/Poppins) is unused.
- Global heading sizes are defined in `src/app/globals.css`.

### Theme tokens (`src/app/globals.css`)

| Token | Light | Dark |
|---|---|---|
| `--background` | `#FFFFFF` | `#050507` |
| `--primary` | `#0284C7` | `#F59E0B` |
| `--secondary` | `#38BDF8` | `#D97706` |
| `--nav-bg` | `#FFFFFF` | `#0A0805` |
| `--nav-text` | `#0F172A` | `#FDE68A` |
| `--text-primary` | `#0F172A` | `#FFFFFF` |
| `--section-bg` | `#FAFAFA` | `#0B0B10` |

Visual identity:

- **Light mode:** snow white, slate, ocean blue/cyan (`#0284C7`, `#38BDF8`).
- **Dark mode:** obsidian black, amber/gold (`#F59E0B`, `#FDE68A`).
- The CSS remaps many `amber`/`yellow` classes to soft slate/blue in light mode, so amber-heavy markup is expected.
- Utilities: `.container`, `.text-body`, `.text-body-large`, `.gold-text-gradient`, `.gold-card-surface`.
- Custom scrollbar, Google Translate overrides, and floating-widget styles live in the same file.

### Recurring visual patterns

Preserve these when adding sections:

- Mouse-tracking radial spotlight over sections/cards.
- Subtle 48–52 px grid background using inline gradients.
- Gradient-border card wrappers: `p-[1px]` / `p-[1.5px]` + inner `rounded-3xl` panel.
- Glass surfaces: `bg-white/95 dark:bg-[#0B0B10]/95 backdrop-blur-2xl`.
- Gold/blue gradient CTAs, uppercase tracking-widest eyebrow labels.
- Rounded `2xl`/`3xl`, layered shadows, `hover:-translate-y-*`.
- `lucide-react` icons sized `w-4 h-4` to `w-6 h-6`.

### Components

- `src/components/ui/*` — shadcn primitives: accordion, badge, button, card, carousel, dropdown-menu, form, input, label, navigation-menu, select, separator, sheet, textarea.
- `src/components/shared/*` — header, mobile menu, footer, social links, sticky header, theme toggle, Google Translate, floating buttons, scroll-to-top.
- `src/components/home/*` — one file per home section.
- `src/components/checkout/*` — checkout + payment method screens.
- `src/components/popup/*` — free-offer popups.

Use `cn()` from `@/lib/utils` for conditional classes. Prefer existing UI primitives over raw HTML.

### Animation

- CSS keyframes: `animate-zoom-shake`, `animate-zoom-pulse`, `animate-shadow-pulse`, `zoomPulse`, `socialBeamSweep20s`.
- Framer Motion for modal/lightbox transitions (`Myfxbook`, `Testimonial`).
- Embla autoplay carousels (3 s).
- `TypewriterText` for the hero headline.

---

## 12. Known Issues and Cautions

> Read this before changing anything.

### Build status: HEAD is broken, the working tree is fixed

**At HEAD (`122ffcb`)**, `src/components/popup/FreeOfferPopupGlobal.js` imports:

```js
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
```

but **`src/lib/firebase.js` does not exist** (it was deleted with the auth feature), and the popup is mounted in the root layout — so `next build` from a clean checkout fails with `Module not found: Can't resolve '@/lib/firebase'`.

**The current working tree already fixes this** (uncommitted): `FreeOfferPopupGlobal.js` is now a 35-line wrapper around `FreeOfferPopup`, and `npm run build` succeeds. No `@/lib/firebase` or `react-firebase-hooks` imports remain under `src/`. Do not reintroduce the Firebase popup, and do not treat the failure as a new regression — verify with `git status` / `git diff` first.

If you ever need to restore the broken behavior: don't. The site intentionally removed customer auth; the popup only needs name + email.

### README vs. reality

`README.md` is extensive but stale. Do not trust it for:

- Authentication/login/register/change-password (removed).
- Fonts (now Plus Jakarta Sans + JetBrains Mono, not Oswald/Lato).
- Colors/tokens (now blue/cyan light + gold/black dark).
- Plan names/prices (now Essential/Duo/Ultra).
- Free download requiring an account (now only name + email).
- Current routes and component usage.

Use this file and the code as the source of truth.

### Other verified cautions

- **Uncommitted work exists (intentional — do not revert):** `src/components/popup/FreeOfferPopupGlobal.js` is rewritten (the build fix above); `src/app/special-pro-tools/page.js` switches the five trading-panel slides from `.gif` to `.mp4` with `<video autoPlay muted loop playsInline preload="metadata">` in both the slider and the lightbox; `public/assets/pro-tools/trading-panel-{1..5}.mp4` are new untracked files (≈1–3 MB each). The original `.gif` files remain on disk and tracked. Treat all of this as user work and commit it together.
- **API security:** `/api/orders` and `/api/users` are unauthenticated and expose PII and full order lists.
- **Free link is public:** the Google Drive URL is returned to any requester and is not access-controlled.
- **Payment details are hard-coded:** wallet addresses, PayPal email, and references live in checkout components.
- **No order status updates:** all orders are `pending`; `updateOrderStatus` is unused.
- **Pro Tools orders are not saved:** checkout only opens Telegram.
- **Reseller auth is client-trusted:** `localStorage.reseller_user` is the only session.
- **No tests, TypeScript, CI, or monitoring.**
- **No SEO:** only `/pro-tools-checkout` exports metadata; no sitemap, robots, Open Graph, or structured data.
- **Missing Pro Tools images:** `special-pro-tools/page.js` references `indicator-3-*.webp` and `indicator-4-*.webp`, which are absent from `public/assets/pro-tools/`. The slider has an error/fallback state, but add the images for production polish.
- **Unused/placeholder code:** `Products`, `Markets`, `Categories`, `home/contact-us.js`, `AffiliateTracker`, `lib/fonts.js`, `OrdersNotification`, `react-toastify`.
- **Dev-server lock:** `next build` fails with `.next/lock` if a dev server is already running. Stop the dev server before building.
- **Duplicate lockfiles:** `package-lock.json` and `pnpm-lock.yaml` coexist. Choose one package manager per change.
- **Formatting:** mixed style (some files use 2-space, some use 4-space, some long inline styles). Match the file you edit.

---

## 13. Guidelines for Future Changes

### General

1. **Stay in JavaScript/JSX.** Do not introduce TypeScript unless explicitly requested.
2. Use the `@/` alias for imports from `src`.
3. Match the surrounding style — many pages intentionally use long Tailwind class strings, inline gradients, and hard-coded content.
4. Support **both themes**. Every new surface needs `dark:` variants (blue/cyan in light, gold/black in dark).
5. Keep mobile behavior: desktop nav at `lg`, `Sheet` mobile menu below it.
6. Use `next/image` for local images. Use static imports for content images where existing components do; `public/` paths are also used in carousels.
7. Add `aria-label` / alt text for icon-only controls and images.
8. Never expose server-only Sheets credentials in client code.
9. Do not commit `.env.local` or real payment/account identifiers.

### Adding/changing a page

- Create `src/app/<slug>/page.js` (or `.jsx`) with a default export.
- If the page needs metadata, keep it a **server component** and export `metadata`.
- If it uses hooks/browser APIs, add `"use client"` at the top.
- Add the route to `Header`/`MobileMenu` only if it should be public navigation; many existing links are intentionally commented out.

### Changing plans or products

- Update `/pricing` (`src/app/pricing/page.js`).
- Update home pricing (`src/components/home/pricing.js`) separately.
- Update `CheckoutContent` payment routing only if method values change.
- Update Pro Tools catalog in **both** `special-pro-tools/page.js` and `ProToolsCheckout.js`.
- Update payment instruction pages if prices/details are shown there.

### Adding a payment method

1. Add the value/label to `PAYMENT_METHODS` in `CheckoutContent.js`.
2. Add a route mapping in `PAYMENT_ROUTES`.
3. Create `src/app/checkout/payment/<method>/page.js` wrapping a new content component in `Suspense`.
4. Create `src/components/checkout/<Method>PaymentContent.js` following an existing page.
5. Add the method to any relevant display/footer assets.

### Changing the free download

- Update `FREE_DOWNLOAD_LINK` in `src/app/api/orders/route.js`.
- Keep `hasClaimedFreeProduct` matching `BlackDiamond_Free`.

### Before finishing a task

```bash
npm run lint
npm run build
```

Fix only issues caused by your change. Report pre-existing failures rather than masking them. Note that the `@/lib/firebase` failure appears only on a clean HEAD checkout — the current working tree builds (`npm run build` verified on 2026-12-06).

---

## 14. External Services and Links

| Service | Where | Notes |
|---|---|---|
| Google Sheets | `src/lib/googleSheet.js` | Two tabs, service account |
| EmailJS | `src/app/contact-us/page.js` | Contact form only |
| Myfxbook | Market widget pages + home portfolio screenshots | Public iframes/local images |
| Histats | Root layout | Tracking script |
| Google Translate | `src/components/shared/google-translate.js` | Injected widget |
| Telegram | Header, floating button, payment pages, Pro Tools checkout | `t.me/bdspecialea` (channel), `t.me/bdeaspecial` (support) |
| Facebook / YouTube / Instagram / X | `social-media.js`, `SocialSidebar.js`, footer | Outbound links |
| External PHP | `blackdiamondea.info/backend/*`, `app.blackdiamondea.info/reset-password.php` | Reseller + reset password |
| Google Drive | Free EA download | Public folder link |

---

## 15. Deployment

- Hosted on **Vercel**; live site referenced in the README as `https://blackdiamondeaspecial.vercel.app/`.
- No `vercel.json`; framework auto-detection.
- Add all environment variables in Vercel for Production, Preview, and Development.
- `GOOGLE_*` variables must stay server-only (no `NEXT_PUBLIC_`).
- Ensure the Google service account has edit access to the spreadsheet, the Sheets API is enabled, and the tabs are named exactly `Users` and `Orders`.
- Myfxbook iframes, Google Translate, Histats, and EmailJS require third-party network access.

---

## 16. TL;DR for Agents

- This is a **Next.js 16 + React 19 + Tailwind v4 JS/JSX** marketing site for a Forex EA.
- **No customer auth**, **no payment gateway**, **Google Sheets is the database**.
- Root layout is client-side; design is dual-theme **blue/cyan light + gold/black dark**.
- Main order path: `/pricing` → `/checkout` → `POST /api/orders` → payment instructions.
- Free download: name + email → `POST /api/orders` → public Drive link.
- Pro Tools checkout is **Telegram-only**, not persisted.
- **Build:** clean HEAD fails on a missing `@/lib/firebase` import; the working tree already swaps it for a small `FreeOfferPopupGlobal` wrapper and builds. Run `git status` before blaming your change.
- **README is stale**; trust this file and the code.
- Preserve the existing visual language, both themes, and the uncommitted popup + Pro Tools `.mp4` fixes.
