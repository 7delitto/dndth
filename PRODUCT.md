# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, Vite, Tailwind CSS, Leaflet.js (OpenStreetMap tiles), TypeScript — deployed as a static SPA (Vercel / Netlify / GitHub Pages). Zero paid map API keys required.

## Users

Primary users are Thai tabletop RPG players and Game Masters (GMs) in Thailand planning a D&D or TRPG session (tonight, this weekend, or for a campaign), often checking on mobile while commuting or coordinating with their party via Line or Discord. Secondary contributors are community players and venue owners submitting new venues or reporting closures/inaccuracies.

## Product Purpose

**Dndth** (Thailand D&D & TRPG Venue Finder) helps Thai TRPG players and GMs quickly find verified places to play tabletop RPGs across Thailand—knowing immediately whether a venue allows walk-ins or requires booking in advance, whether resident GMs or private soundproof rooms are available, which game systems are played there, how to get there (BTS/MRT/parking), and how recently the listing was verified.

## Positioning

Unlike generic map apps or scattered Facebook groups where board-game cafés and TRPG-friendly tables blur together, Dndth is a focused, low-maintenance Thai-language directory structured specifically around TRPG session logistics (walk-in vs. appointment-only policy, GM availability, private rooms, supported game systems, and verification freshness), powered directly by a community-maintainable Google Sheet CSV with automatic local fallback.

## Operating Context

- Used on smartphones on the go (one-handed filtering, fast Map / List switching, direct handoff to Google Maps, Facebook, and Line OA / Discord) and on desktop during session planning (side-by-side filterable venue list + interactive map).
- Community curation happens via Google Forms linked from the navbar ("+ เพิ่มร้าน / อัปเดตข้อมูล") and per-venue report buttons ("แจ้งข้อมูลคลาดเคลื่อน / ร้านปิด", pre-filling the venue name when supported).
- Maintainers update venues by editing a Google Sheet published as CSV and pasting the URL once into `src/config.ts`, without touching application code.

## Capabilities and Constraints

- **UI Language:** Natural Thai (ภาษาไทย) across all labels, filters, badges, buttons, and empty states.
- **Data Architecture:** Fetch from a configurable published Google Sheets CSV URL in `src/config.ts`, automatically falling back to local `src/data/venues.json` when the URL is unset or unavailable.
- **Venue Schema:** `id`, `name`, `province`, `district`, `lat`, `lng`, `walk_in`, `has_gm`, `private_room`, `systems`, `price_range`, `transit_parking`, `google_maps_url`, `facebook_url`, `booking_contact_url` (optional), `last_verified`, `status` (`active` | `closed`), plus optional notes.
- **Mapping:** Leaflet.js with OpenStreetMap tiles (no paid Google Maps API key). Custom status-coded map pins (e.g., green for Walk-in available, amber for Appointment-only) synced with venue cards and detail view.
- **Filtering & Search:** Text search (name, district, province) + multi-filters for Province (`จังหวัด`), Access (`Walk-in ได้` / `ต้องนัดล่วงหน้า`), Service (`มี GM ประจำร้าน` / `มีห้องส่วนตัว`), and Game System (`D&D 5e`, `Daggerheart`, `Call of Cthulhu`, `Pathfinder`, etc.).
- **Action Handoffs:** Open in Google Maps, venue Facebook page, and booking channel (Line/Discord when available), plus pre-filled inaccuracy/closure report link.

## Brand Commitments

- **Name:** DND-TH (Thailand D&D & TRPG Venue Finder).
- **Binding visual commitments from brief:** Clean, modern tabletop RPG aesthetic featuring a dark slate/charcoal header with warm amber/gold accents, high-contrast readable cards, venue logos on map pins and cards, advance-booking-by-default (no Walk-in filter), and mobile-friendly touch targets; split view on desktop (filterable venue list left, interactive map right) and easy Map / List toggle on mobile.

## Evidence on Hand

- **Verified real venue seed:** `the haven club by Tabletop Society` (Sukhumvit 101/1, Bang Na, Bangkok; `walk_in: false`, note: "ต้องนัดหมายล่วงหน้า ไม่มี walk-in").
- **Synthetic test fixtures (must be clearly labeled `[Sample]`):** 2 sample venues in Bangkok and Chiang Mai so all filters, badges, and map pins can be tested immediately.
- **Configurable external links (placeholders until maintainer sets real URLs in `src/config.ts`):** Google Sheets CSV URL, Add/Update Venue Google Form URL, Report Issue Google Form URL. Future work must not invent fake venue reviews, fake occupancy counts, or unverified venue details.

## Product Principles

1. **Session-logistics clarity first:** Walk-in vs. appointment policy, GM/room availability, transit/parking, and freshness date must be scannable in seconds before a party commits.
2. **Zero-friction mobile-to-map handoff:** Every touch target and toggle works effortlessly on mobile, handing players directly to Google Maps, Facebook, or Line/Discord.
3. **Honest data & freshness:** Clearly distinguish real verified listings from `[Sample]` fixtures and always surface `อัปเดตล่าสุด` plus an easy way to report closed or changed venues.
4. **Low-maintenance community sustainability:** Non-technical maintainers can keep Thailand's TRPG directory current through a single Google Sheet and two Google Forms without code edits.

## Accessibility & Inclusion

- Natural, idiomatic Thai typography with clear line-height and legible contrast across dark header and light/high-contrast cards.
- Mobile-friendly touch targets (minimum 44×44px interactive controls), keyboard navigation, and accessible labels on icon buttons, map/list toggles, and filters.
