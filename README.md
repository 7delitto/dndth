# DND-TH — แผนที่และรายชื่อร้านเล่น D&D และ TRPG ในประเทศไทย

**DND-TH** is a mobile-first, low-maintenance Thailand D&D & TRPG Venue Finder built with **React, Vite, Tailwind CSS, TypeScript, and Leaflet.js** (OpenStreetMap tiles — no paid Google Maps API key required). Every venue pin on the map displays its store logo, with advance booking treated as the standard across Thailand's TRPG venues.

## Quick Start

```bash
npm install
npm run dev
```

Build for production (static SPA ready for Vercel, Cloudflare Pages, Netlify, or GitHub Pages):

```bash
npm run build
npm run preview
```

---

## Low-Maintenance Updates via Google Sheets (No Code Edits)

DND-TH automatically loads venue data from a published **Google Sheets CSV URL** defined in [`src/config.ts`](src/config.ts). If the URL is left empty (`""`) or fails to load, the app automatically falls back to the local seed file [`src/data/venues.json`](src/data/venues.json).

### Step 1: Create Your Google Sheet

Create a Google Sheet with the following **exact column headers** in Row 1:

| Column | Example | Notes |
| --- | --- | --- |
| `id` | `the-haven-club` | Unique slug (auto-generated if blank) |
| `name` | `the haven club by Tabletop Society` | Venue display name |
| `province` | `กรุงเทพมหานคร` | Province name in Thai |
| `district` | `สุขุมวิท 101/1, บางนา` | Neighborhood / district |
| `lat` | `13.6869` | Latitude (decimal) |
| `lng` | `100.6126` | Longitude (decimal) |
| `logo_url` | `https://.../haven-logo.png` or `/logos/haven-club.svg` | Optional store logo URL displayed on map pins & cards (falls back to initials if blank) |
| `has_gm` | `TRUE` | `TRUE` (`มี GM ประจำร้าน`) or `FALSE` (`เช่าโต๊ะ/ห้องอย่างเดียว`) |
| `private_room` | `TRUE` | `TRUE` (`มีห้องส่วนตัว/เก็บเสียง`) or `FALSE` |
| `systems` | `D&D 5e \| Daggerheart \| Call of Cthulhu` | Separate systems with `\|`, `;`, or `,` |
| `price_range` | `350 บาท/คน/Session` | Price per person per session |
| `advance_booking_days` | `ล่วงหน้าอย่างน้อย 3 วัน` | Advance booking lead time |
| `opening_hours` | `13:00–22:00 (หยุดวันจันทร์)` | Opening hours & closed days |
| `food_drink` | `มีอาหาร/เครื่องดื่มขาย` | Food & drink policy |
| `parking` | `มีที่จอดรถในโครงการ` | Dedicated parking availability |
| `transit_parking` | `BTS ปุณณวิถี` | BTS/MRT & transit access |
| `photos` | `https://.../1.jpg \| https://.../2.jpg` | Optional store atmosphere photos separated by `\|` |
| `google_maps_url` | `https://maps.google.com/...` | Direct Google Maps link |
| `facebook_url` | `https://facebook.com/...` | Venue Facebook page URL |
| `booking_contact_url` | `https://line.me/...` | Optional Line OA / Discord invite URL |
| `last_verified` | `2026-12` | `YYYY-MM` freshness date |
| `status` | `active` | `active` or `closed` |
| `notes` | `นัดหมายรอบเล่นล่วงหน้าผ่านเพจร้าน` | Optional highlighted notice |

> **Store Logos (`logo_url`):** You can either paste a direct image URL (`https://...png` / `.webp` / `.jpg`) in Google Sheets, or place logo files in `public/logos/` (e.g., `public/logos/my-shop.png`) and reference them as `/logos/my-shop.png`.

### Step 2: Publish the Sheet as CSV

1. Open your Google Sheet.
2. Go to **File → Share → Publish to web** (*ไฟล์ → แชร์ → เผยแพร่ไปยังเว็บ*).
3. Under **Link**, choose the specific tab containing your venues.
4. Change the format dropdown from *Web page* to **Comma-separated values (.csv)**.
5. Click **Publish** and copy the generated `https://docs.google.com/spreadsheets/d/e/.../pub?output=csv` URL.

### Step 3: Paste the URL into `src/config.ts`

Open [`src/config.ts`](src/config.ts) and update:

```ts
export const APP_CONFIG = {
  GOOGLE_SHEETS_CSV_URL:
    'https://docs.google.com/spreadsheets/d/e/YOUR_PUBLISHED_ID/pub?gid=0&single=true&output=csv',
  SUBMIT_VENUE_FORM_URL:
    'https://docs.google.com/forms/d/e/YOUR_SUBMIT_VENUE_FORM_ID/viewform',
  REPORT_ISSUE_FORM_URL:
    'https://docs.google.com/forms/d/e/YOUR_REPORT_ISSUE_FORM_ID/viewform',
  REPORT_ISSUE_VENUE_FIELD_PARAM: 'entry.123456789',
  ...
};
```

> **Tip (Pre-filling Venue Name on Reports):** In Google Forms, click the **⋮ menu → Get pre-filled link**, type a placeholder venue name in the venue field, click **Get link**, and copy the `entry.XXXXXXXXX` parameter name into `REPORT_ISSUE_VENUE_FIELD_PARAM`.

Once deployed, any row you add or update in Google Sheets appears live on **DND-TH** automatically—no code edits or redeploys required.
