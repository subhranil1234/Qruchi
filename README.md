# QRUCHI — Customer-Side Digital Menu SaaS (Phase 01)

**QRUCHI** (`QR + রুচি`) is a mobile-first, responsive customer-facing digital menu web application built with Next.js (App Router), TypeScript, Tailwind CSS v4, Motion, Lucide React, and Zustand.

## Key Features (Phase 01 — Customer Frontend)

- **QR Entry & Multi-Tenant Architecture:** Restaurant-slug and table routing (`/menu/abc-cafe`, `/menu/shantiniketan-tea-house` menu-only demo, and invalid-slug fallback).
- **Digital Menu & Category Browsing:** Home showcase, Explore Menu categories, Today's Specials, sticky category tabs, and horizontal dish cards.
- **Dish Details & Customisation:** Expandable single-choice and multi-choice customisations, special instructions, dietary & spice metadata, and instant price recalculation.
- **Instant Search & Accessible Filter Sheet:** Client-side search across names, Bengali names, descriptions, categories, and tags, plus dietary, bestseller, chef's special, offer, availability, price, and spice filters.
- **Cart, Favourites & Local Persistence:** Restaurant-scoped Zustand stores persisted in `localStorage` with integer minor-unit currency calculations.
- **Daily Sequential Token & Branded Slip Export:** Order confirmation generates a daily resetting token (`#1`, `#2`, ...) and auto-downloads a branded PNG slip with a low-storage screenshot safety notice.
- **Light & Optional Dark Theme:** Official Heritage Cream (`#FAF6EF`), Forest Green (`#0B4D2E`), Soft Sage (`#E5EFE7`), and Saffron (`#FF9500`) design tokens with dark mode support.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000/menu/abc-cafe` in your browser.

## Production Build

```bash
npm run build
npm run start
```

## Vercel Deployment

Import this repository into Vercel with the default Next.js preset (`npm run build`). No backend or environment variables are required for Phase 01.
