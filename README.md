# Harmony Harikesh — Website

Single-page marketing site for **Harmony Harikesh** (Advaitya Projects), 4 BHK Sky Living at Science City Road, Ahmedabad.

Built with Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4 and GSAP ScrollTrigger.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint
```

## Configuration

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used for canonical, Open Graph, sitemap and structured-data URLs (e.g. `https://www.example.com`). On Vercel it falls back to the production domain automatically. |
| `NEXT_PUBLIC_GTM_ID` | Optional Google Tag Manager container ID (e.g. `GTM-XXXXXXX`) loaded via `@next/third-parties/google`. |

## Project structure

```
src/
  app/
    layout.tsx            # fonts, metadata, Open Graph, JSON-LD, skip link
    page.tsx              # section order (S01 → S14, enquiry, footer)
    globals.css           # design tokens + shared component classes (.btn, .eyebrow, .glass, .media-frame …)
    api/enquire/route.ts  # enquiry endpoint → forwards to the sales desk Google Form
    robots.ts, sitemap.ts
  components/
    Header.tsx, Footer.tsx, WhatsAppConcierge.tsx, EnquirySection.tsx, CampaignVideo.tsx
    CinematicScrollController.tsx   # all GSAP scroll choreography (Urvashi journey, reveals)
    sections/S01…S14                 # page sections in order
  lib/constants.ts        # site facts, contact details, navigation, media paths, gallery
```

Campaign films stream from Vercel Blob (URLs in `src/lib/constants.ts`); the `.mp4` files under `public/media` are Git LFS source copies.

## Motion & accessibility

All content is present in the server-rendered HTML. `CinematicScrollController` applies the "before" states of reveals at runtime, and skips them entirely when the visitor prefers reduced motion, so nothing is ever hidden without JavaScript.
