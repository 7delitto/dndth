---
name: DND-TH
description: Nocturnal Tabletop Ledger design system for Thailand's dark-slate D&D and TRPG venue finder and logo-pinned map.
colors:
  brass-amber: "#D98A1C"
  brass-amber-hover: "#E59A2C"
  brass-amber-active: "#C27812"
  amber-gold-ink: "#F2C679"
  amber-wash-dark: "#2B2317"
  amber-wash-hover: "#3A2E1D"
  amber-border: "#6B4D1D"
  location-sky: "#38BDF8"
  distance-sky-ink: "#7DD3FC"
  distance-sky-bg: "#182736"
  distance-sky-border: "#254463"
  slate-obsidian: "#13171D"
  slate-map-canvas: "#151A22"
  slate-input: "#161B23"
  slate-rail: "#171C24"
  slate-well: "#181D26"
  slate-band: "#1C222C"
  slate-card: "#212834"
  slate-surface-hover: "#262F3D"
  slate-chip: "#2A3342"
  slate-border: "#2D3646"
  slate-border-strong: "#394457"
  slate-border-hover: "#4A566B"
  ivory-ink: "#EFECE6"
  ivory-action: "#EAE5DA"
  ivory-action-hover: "#F5F2EB"
  slate-ink-secondary: "#C6CDD8"
  slate-ink-muted: "#97A3B5"
  pin-rim-stone: "#C8C1B4"
typography:
  display:
    fontFamily: "Anuphan, Noto Sans Thai, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Anuphan, Noto Sans Thai, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Anuphan, Noto Sans Thai, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Noto Sans Thai, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Noto Sans Thai, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0em"
  micro:
    fontFamily: "Noto Sans Thai, system-ui, -apple-system, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0em"
    fontFeature: "tnum"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  2xs: "6px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  header: "64px"
  rail: "468px"
  touch-min: "44px"
components:
  button-amber:
    backgroundColor: "{colors.brass-amber}"
    textColor: "{colors.slate-obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "44px"
  button-amber-hover:
    backgroundColor: "{colors.brass-amber-hover}"
  button-amber-active:
    backgroundColor: "{colors.brass-amber-active}"
  button-primary:
    backgroundColor: "{colors.ivory-action}"
    textColor: "{colors.slate-obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.ivory-action-hover}"
  button-secondary:
    backgroundColor: "{colors.slate-well}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-secondary-hover:
    backgroundColor: "{colors.slate-chip}"
  button-booking:
    backgroundColor: "{colors.amber-wash-dark}"
    textColor: "{colors.amber-gold-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-booking-hover:
    backgroundColor: "{colors.amber-wash-hover}"
  chip-filter:
    backgroundColor: "{colors.slate-input}"
    textColor: "{colors.slate-ink-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "34px"
  chip-filter-active:
    backgroundColor: "{colors.brass-amber}"
    textColor: "{colors.slate-obsidian}"
  input-search:
    backgroundColor: "{colors.slate-input}"
    textColor: "{colors.ivory-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 44px 0 40px"
    height: "40px"
  card-venue:
    backgroundColor: "{colors.slate-card}"
    textColor: "{colors.ivory-ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  drawer-detail:
    backgroundColor: "{colors.slate-card}"
    textColor: "{colors.ivory-ink}"
    rounded: "{rounded.xl}"
    width: "380px"
  badge-booking:
    backgroundColor: "{colors.amber-wash-dark}"
    textColor: "{colors.amber-gold-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  badge-distance:
    backgroundColor: "{colors.distance-sky-bg}"
    textColor: "{colors.distance-sky-ink}"
    typography: "{typography.micro}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
  stamp-freshness:
    backgroundColor: "{colors.slate-input}"
    textColor: "{colors.slate-ink-muted}"
    typography: "{typography.micro}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
  pin-logo:
    backgroundColor: "{colors.slate-card}"
    textColor: "{colors.brass-amber}"
    rounded: "{rounded.lg}"
    padding: "3px"
    size: "48px"
---

# Design System: DND-TH

## Overview

**Creative North Star: "Nocturnal Tabletop Ledger"**

DND-TH is a low-glare, dark-slate club directory and live map crafted for Thai tabletop RPG players and Game Masters coordinating evening and weekend sessions. Rather than decorative fantasy parchment or neon esports chrome, every surface reads like an eye-comfortable obsidian-slate ledger trimmed in warm brass-amber and legible warm-ivory typography—letting real store logos stand out clearly across both venue cards and the inverted dark OpenStreetMap workspace.

The entire application assumes advance booking by default (`จองล่วงหน้า`), eliminating walk-in policy clutter so players can scan each store's identity, proximity distance, resident GM availability, private rooms, supported RPG systems, BTS/MRT transit, price range, and verification date in seconds. Surfaces step quietly from deepest slate obsidian (`#13171D`) in the header to slate rail (`#171C24`), elevated control bands (`#1C222C`), and flat bordered venue cards (`#212834`), while map-floating overlays—48×48px store-logo pins, zoom controls, geolocation bar, and the detail drawer—lift with deep nocturnal shadows.

Typography is tuned for fast Thai operational scanning on dark ground. `Anuphan` gives the `DND-TH` wordmark, venue names, and map pin captions crisp architectural clarity at tight tracking, `Noto Sans Thai` keeps multi-line transit directions and dense badge rows balanced, and tabular numerals align prices, distances, venue totals, and `อัปเดตล่าสุด` dates across every stacked slip.

**Key Characteristics:**
- Eye-comfortable dark-slate tonal ladder (`#13171D` → `#171C24` → `#1C222C` → `#212834`) anchored by a 2px brass-amber header horizon and geometric D20 emblem
- Advance-booking-by-default directory flow with Walk-in filtering removed, pairing warm amber booking accents with warm ivory primary map-handoff buttons
- Framed venue logo markers (`48×48px`) with stone rims and floating store-name captions over CSS-darkened OpenStreetMap tiles, synced with card hover and selection
- Dedicated sky-blue proximity signal (`#38BDF8` / `#7DD3FC`) reserved strictly for user geolocation and `ห่าง X กม.` distance pills
- Strict `44×44px` mobile touch target floor across controls, tabs, and Leaflet zoom buttons that compacts cleanly at desktop (`1024px+`) split-view widths

## Colors

A disciplined cool-slate dark neutral ladder (`hue ~260°`) paired with warm ivory inks, restrained brass-amber command and booking accents, and a dedicated sky-blue geolocation signal.

### Primary
- **Brass Amber** (`#D98A1C`): Brand trim and active command accent—used for the 2px header bottom border, D20 emblem fill, `+ เพิ่มร้าน / อัปเดตข้อมูล` header CTA, active service filter chips (`มี GM ประจำร้าน`, `มีห้องส่วนตัว`), active mobile view tabs, selected venue card border and 30%-opacity ring, hovered/selected logo pin borders and selected pin captions, GM/private-room capability icons, map guidance icon, fallback monogram ink, checkbox accent, input focus borders, caret color, and keyboard `:focus-visible` outlines.
- **Brass Amber Hover** (`#E59A2C`): Lifted warm hover fill for the primary header CTA.
- **Brass Amber Active** (`#C27812`): Pressed active fill for the primary header CTA.
- **Amber Gold Ink** (`#F2C679`): Luminous warm-gold label ink on dark amber surfaces—booking handoff buttons (Line OA / Discord), verified venue operational notes, detail drawer booking badge, CSV fallback and geolocation notices, active filter reset control, and list footer contribution link.
- **Amber Wash Dark** (`#2B2317`): Recessed dark-amber surface fill for booking channel buttons, verified operational notes, advance-booking badges, status notices, and filter reset hover fill.
- **Amber Wash Hover** (`#3A2E1D`): Slightly lifted dark-amber hover fill for booking handoff buttons.
- **Amber Border** (`#6B4D1D`): Muted bronze-amber 1px border framing dark-amber booking buttons, verified venue notes, booking policy badges, and status banners.

### Secondary
- **Location Sky** (`#38BDF8`): Live user-location beacon fill on the dark map (`16×16px` pulsing dot) and the `พื้นที่ของฉัน` crosshair/spinner icon on the floating map toolbar.
- **Distance Sky Ink** (`#7DD3FC`): High-contrast sky-blue tabular text for `ห่าง X กม.` distance pills on venue cards and inside the detail drawer.
- **Distance Sky Background** (`#182736`): Deep navy-slate pill fill behind distance readouts.
- **Distance Sky Border** (`#254463`): 1px steel-blue border framing distance pills.

### Neutral
- **Slate Obsidian** (`#13171D`): Deepest slate chrome and dark button ink—used for the 64px header bar, dark ink on brass-amber and warm-ivory buttons/tabs/selected pin captions, mobile segmented toggle outer track, fallback logo badge background, and translucent (`92%–94%`) map guidance/pin caption chips.
- **Slate Map Canvas** (`#151A22`): Dark ground behind CSS-darkened OpenStreetMap tiles inside the Leaflet viewport.
- **Slate Input** (`#161B23`): Recessed field surface for the search input, province/system selects, unselected filter chips, freshness stamps, mobile map filter toggle button, and `VenueLogo` image outer frame.
- **Slate Rail** (`#171C24`): Base workspace canvas for `body`, the left directory rail, and the pinned result summary bar.
- **Slate Well** (`#181D26`): Recessed interior panel fill for the detail drawer header band, `<dl>` logistics box, RPG system chips, sample venue notes, skeleton loading blocks, empty-state icon well, and secondary outlined action buttons.
- **Slate Band** (`#1C222C`): Control band fill for the filter bar, mobile segmented toggle wrapper, mobile map filter strip, floating map utility buttons, Leaflet zoom buttons, and neutral `เช่าโต๊ะ/ห้องอย่างเดียว` service tag.
- **Slate Card** (`#212834`): Elevated card surface for venue ledger cards, the detail drawer body, empty-state and skeleton cards, and `48×48px` venue logo map pin frames and pointers.
- **Slate Surface Hover** (`#262F3D`): Subtle hover fill for Leaflet zoom buttons and floating map utility buttons.
- **Slate Chip** (`#2A3342`): Raised slate surface for positive service tags (`มี GM ประจำร้าน`, `ห้องส่วนตัว`), secondary button hovers, drawer close-button hover, and primary skeleton bars.
- **Slate Border** (`#2D3646`): Primary 1px structural hairline separating the rail/map split, framing venue cards at rest, dividing header subtitle and card logistics rows, edging freshness stamps and RPG system tags, and filling closed-venue status badges.
- **Slate Border Strong** (`#394457`): Firmer 1px interactive border for search input, selects, unselected filter chips, secondary buttons, floating map buttons, Leaflet zoom controls, logo frames, pin captions, and thin scrollbar thumbs.
- **Slate Border Hover** (`#4A566B`): Hovered border state on venue cards at rest.
- **Ivory Ink** (`#EFECE6`): Primary warm off-white ink for headings, body text, input values, active pin captions, and the user geolocation dot rim.
- **Ivory Action** (`#EAE5DA`): High-contrast warm parchment-ivory fill for primary card/drawer `เปิดใน Google Maps` handoffs and empty-state `ล้างตัวกรองทั้งหมด` reset buttons (paired with `#13171D` ink).
- **Ivory Action Hover** (`#F5F2EB`): Brighter warm-ivory hover fill for primary action buttons and text-selection foreground.
- **Slate Ink Secondary** (`#C6CDD8`): Secondary cool-light ink for unselected filter chips, transit/parking directions, RPG system tags, detail drawer links, inactive mobile tabs, and map attribution links.
- **Slate Ink Muted** (`#97A3B5`): Muted metadata ink for district/province lines, freshness stamps, venue counts, icons, logistics labels, inaccuracy report links, footer prompts, and map attribution.
- **Pin Rim Stone** (`#C8C1B4`): Warm-stone 2px border framing custom venue logo map pins and their rotated bottom pointers at rest so logos separate cleanly from dark map roads.

### Named Rules
**The Nocturnal Brass & Ivory Rule.** Brass-amber (`#D98A1C`) owns command chrome, active toggles, and focus states, while warm ivory (`#EAE5DA`) owns primary venue handoffs (`เปิดใน Google Maps`). Neither accent floods large card or rail backgrounds, preserving eye comfort across long dark-slate sessions.

**The Sky-Only Proximity Rule.** Location sky (`#38BDF8` / `#7DD3FC` / `#182736`) is reserved exclusively for live user geolocation and `ห่าง X กม.` distance pills. Never reuse blue/cyan hues for RPG systems, booking status, or decorative chips.

## Typography

**Display Font:** Anuphan (with Noto Sans Thai, system-ui, sans-serif fallback)
**Body Font:** Noto Sans Thai (with system-ui, -apple-system, sans-serif fallback)

**Character:** Architectural, low-glare Thai-first legibility on dark surfaces. `Anuphan` lends the `DND-TH` wordmark, venue headings, fallback monograms, and map pin captions clean geometric solidity at tight tracking, while `Noto Sans Thai` keeps dense Thai transit lines, notes, and tags effortless to scan.

### Hierarchy
- **Display** (`700`, `20px` / `22px` at `sm+`, line-height `1`, tracking `-0.02em`): `DND-TH` brand wordmark inside the 64px dark command header.
- **Headline** (`700`, `18px`, line-height `1.375`, tracking `-0.01em`): Venue name heading inside the detail drawer header band.
- **Title** (`700`, `16px` / `17px` at `sm+`, line-height `1.375`, tracking `-0.01em`): Venue card headings and empty-state heading.
- **Body** (`400`–`600`, `14px`, line-height `1.5`): Search input text, mobile segmented view tabs, full-width drawer primary CTA, and fallback `md` logo monograms (`Anuphan` `700`).
- **Label** (`500`–`600`, `12px`, line-height `1.33`): Filter selects and toggle chips, capability/system/booking badges, operational notes, logistics lines, card/drawer handoff buttons, floating map bar/buttons, and desktop header subtitle (`md+`).
- **Micro** (`500`–`600`, `11px`, line-height `1.2`, tabular numerals): `อัปเดตล่าสุด` verification stamps, `ห่าง X กม.` distance pills, `ข้อมูลตัวอย่าง` badges, data source indicator, card report links, geolocation notices, map attribution, and floating map pin captions (`Anuphan` `600`, line-height `1.25`).

### Named Rules
**The Tabular Ledger Rule.** Every price range, proximity distance (`ห่าง X กม.`), venue count, and verification date (`อัปเดตล่าสุด`) uses `font-variant-numeric: tabular-nums` so numeric readouts align crisply across stacked dark cards and counters.

**The Title-First Ledger Rule.** Venue cards and the detail drawer open directly with the store logo and `Anuphan` venue heading—never preceded by an uppercase eyebrow, kicker, or colored category strip.

## Layout

DND-TH runs as a viewport-locked (`100dvh`, `overflow-hidden`) split-workspace application with zero page-level scrollbars; only the venue card stream and detail drawer scroll internally using thin dark-slate scrollbars (`7px`, `#394457` thumb on transparent track).

- **Command Header (`64px`):** Fixed full-width `#13171D` top bar (`px-4` mobile, `px-6` at `640px+`) anchoring the `36×36px` brass-amber D20 emblem, `DND-TH` wordmark, desktop Thai subtitle with active venue count and advance-booking note (visible at `768px+`), and community submit CTA.
- **Desktop Split Workspace (`1024px+`):** Two-column CSS grid (`468px` fixed left directory rail + `1fr` dark interactive Leaflet map right), separated by a single 1px vertical slate border (`#2D3646`). Inside the rail, the filter bar and result summary stay pinned above the scrolling card feed (`px-5 py-3`, `12px` vertical card gap).
- **Mobile Single-Pane Mode (`<1024px`):** A full-width two-sided segmented toggle (`รายการร้าน (N)` / `แผนที่`) sits directly beneath the header. Switching to Map reveals a compact collapsible filter bar above the full-bleed dark map; tapping any card or logo map pin opens the detail drawer as a bottom sheet (`12px` edge inset, `max-h: 84vh`) over a 70% `#0B0E14` scrim.
- **Responsive Touch Density:** Every interactive control enforces a `44px` minimum height on mobile (`<1024px`)—including buttons, filter chips, selects, search clear buttons, card footer links, and `44×44px` Leaflet zoom controls—compacting to `30px–40px` desktop heights (`36×36px` zoom controls) at `lg` (`1024px+`).

## Elevation & Depth

DND-TH uses a **grounded dark-rail, lifted dark-map** elevation model. Within the left directory rail, hierarchy comes purely from controlled dark-slate luminance steps (`#161B23` recessed inputs → `#171C24` rail → `#1C222C` filter band → `#212834` venue cards) and crisp 1px structural borders (`#2D3646` / `#394457`). Cards never cast drop shadows; selection is signaled with a `#D98A1C` border and 2px 30%-opacity amber ring.

Only elements floating over the CSS-darkened OpenStreetMap canvas (`invert(100%) hue-rotate(180deg) brightness(86%) contrast(94%) saturate(55%)` on `#151A22`) carry deep nocturnal ambient shadows (`rgba(7, 10, 15, ...)` / `rgba(5, 8, 14, 0.68)`). Motion uses an exponential ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)` at `180ms` for logo pins and `200ms` for the detail drawer, plus a `2.6s` ease-in-out pulse on the geolocation dot—all disabled under `prefers-reduced-motion: reduce`).

### Shadow Vocabulary
- **Map Button Float** (`box-shadow: 0 6px 16px rgba(7, 10, 15, 0.4)`): Floating map utility buttons (`พื้นที่ของฉัน`, `ดูทั้งประเทศ`) and geolocation notice banners (`0.45` alpha).
- **Map Control Float** (`box-shadow: 0 6px 18px rgba(7, 10, 15, 0.45)`): Top-right Leaflet zoom controls and the top-left advance-booking guidance pill.
- **Pin Caption Float** (`box-shadow: 0 4px 14px rgba(7, 10, 15, 0.48)`): Floating store-name caption pill anchored beneath each logo map pin.
- **Pin Rest** (`box-shadow: 0 8px 20px rgba(7, 10, 15, 0.55)`): Framed `48×48px` venue logo map pins at rest over dark streets.
- **Pin Hover** (`box-shadow: 0 12px 26px rgba(7, 10, 15, 0.65)`): Hovered or list-linked venue logo pins, paired with `scale(1.07)` and a brass-amber border.
- **Pin Selected** (`box-shadow: 0 0 0 4px rgba(217, 138, 28, 0.32), 0 12px 28px rgba(7, 10, 15, 0.7)`): Active selected logo map pin, paired with `scale(1.1)`, amber frame, and solid amber caption.
- **User Dot Pulse** (`box-shadow: 0 0 0 6px rgba(56, 189, 248, 0.22), 0 2px 10px rgba(7, 10, 15, 0.5)`): Geolocation beacon pulsing softly outward to a 12px `0.08`-opacity sky halo.
- **Detail Drawer Overlay** (`box-shadow: 0 24px 56px rgba(5, 8, 14, 0.68)`): Floating `380px` desktop detail drawer (`20px` bottom/right offset) and mobile bottom sheet.

### Named Rules
**The Grounded Rail, Lifted Map Rule.** All rail surfaces (filter bar, inputs, venue cards) stay flat at rest and convey structure via dark-slate tonal steps (`#161B23` → `#171C24` → `#1C222C` → `#212834`) and 1px borders (`#2D3646`). Drop shadows are reserved exclusively for floating map overlays—logo pins, pin captions, zoom controls, map utility buttons, the geolocation beacon, and the detail drawer.

## Shapes

Every surface follows a measured, squared-off radius scale suited to a modern tabletop club ledger rather than oversized pill capsules:

- **Micro Stamps (`4px`):** `อัปเดตล่าสุด` verification stamps and `ห่าง X กม.` distance pills on venue cards (`rounded`).
- **Badges & Captions (`6px`):** Service/system/booking/closed/sample badges, sample notes, inner `VenueLogo` images, and floating map pin captions (`rounded-md`).
- **Controls & Logo Frames (`8px`):** Header D20 emblem, all action buttons, search input, select dropdowns, service filter chips, verified operational notes, `VenueLogo` outer frames (`40×40px` / `44×44px`), inner map pin logo images, floating map bar/buttons, Leaflet zoom container, and active mobile view tabs (`rounded-lg`).
- **Cards, Panels & Logo Pins (`12px`):** Venue ledger cards, empty-state and skeleton cards, detail drawer `<dl>` logistics box, mobile segmented toggle outer track, and `48×48px` venue logo map pin frames (`rounded-xl`) with rotated `11×11px` diamond bottom pointers.
- **Overlay Sheets (`16px`):** Floating detail drawer and mobile bottom sheet (`rounded-2xl`).
- **Circular Utility Wells (`9999px`):** Reserved strictly for the `16×16px` user geolocation dot, empty-state search icon well, and custom thin scrollbar thumbs.

Structural borders remain `1px solid`, with three purposeful `2px` exceptions: the brass-amber header horizon trim (`#D98A1C`), the `2px` warm-stone/amber rim framing venue logo map pins against dark map roads, and the `2.5px` ivory border outlining the live geolocation beacon.

### Named Rules
**The Squared Ledger Geometry Rule.** Interactive controls, badges, logo frames, and cards step cleanly through `4px`, `6px`, `8px`, `12px`, and `16px` radii rather than pill capsules on chips or buttons, preserving crisp visual alignment across cards and map pins.

## Components

### Buttons
High-contrast, single-row handoff controls tuned for effortless mobile tapping with zero box-shadows inside the rail.
- **Shape:** Measured square-soft corners (`8px` radius).
- **Command Amber (Header Primary):** Brass-amber fill (`#D98A1C`), slate-obsidian ink (`#13171D`), `44px` height, `14px–16px` horizontal padding; shifts to `#E59A2C` on hover and `#C27812` on press.
- **Primary Ivory (Map Handoff / Reset):** Warm ivory fill (`#EAE5DA`), slate-obsidian ink (`#13171D`), `44px` mobile / `36px` desktop card height (`44px` full-width in detail drawer); lifts to `#F5F2EB` on hover.
- **Secondary Dark Outlined (Facebook / Suggest Venue):** Recessed slate well (`#181D26`), 1px `#394457` border, ivory ink (`#EFECE6`); lifts to `#2A3342` on hover.
- **Booking Amber (Line OA / Discord):** Dark-amber wash (`#2B2317`), 1px `#6B4D1D` border, amber-gold ink (`#F2C679`); lifts to `#3A2E1D` on hover.
- **Map Floating Utility (`พื้นที่ของฉัน` / `ดูทั้งประเทศ`):** `#1C222C` fill, 1px `#394457` border, ambient map shadow; lifts to `#262F3D` on hover.
- **Focus:** Global `2px solid #D98A1C` outline with `2px` offset on `:focus-visible`.

### Chips
Compact toggle filters and scannable capability/system metadata tags designed for instant dark-mode contrast.
- **Service Filter Toggle Chips:** `8px` radius, `44px` mobile (2-column grid) / `34px` desktop (`flex-wrap`) height, `12px` semibold text. Unselected uses `#161B23` fill, `#C6CDD8` ink, and 1px `#394457` border; activating (`มี GM ประจำร้าน`, `มีห้องส่วนตัว`) flips to solid `#D98A1C` fill/border with `#13171D` dark ink.
- **Capability, Policy & System Badges:** `6px` radius. Advance-booking badge uses `#2B2317` fill, 1px `#6B4D1D` border, `#F2C679` ink; positive GM & private-room tags use `#2A3342` fill with `#D98A1C` icons; neutral table-only tags use `#1C222C` / `#97A3B5`; RPG systems use `#181D26` with 1px `#2D3646` border; proximity distance uses `#182736` / `#254463` / `#7DD3FC`.

### Cards / Containers
Title-and-logo-first dark venue slips structured to surface identity, capabilities, transit, price, and freshness in one vertical sweep.
- **Corner Style:** Softly squared (`12px` radius).
- **Background:** Slate card (`#212834`) over `#171C24` rail.
- **Shadow Strategy:** Completely flat at rest and hover; selection applies `#D98A1C` border with `ring-2` (`rgba(217, 138, 28, 0.3)`).
- **Border:** 1px `#2D3646` at rest, shifting to `#4A566B` on hover.
- **Internal Padding:** `14px` mobile / `16px` at `640px+`, opening with `VenueLogo` (`40×40px`), `Anuphan` title, and anchored right-aligned freshness + distance stamps; `1px` `#2D3646` horizontal rules frame the transit + tabular price logistics row above handoff buttons and the detail/report footer. Closed venues drop to `75%` opacity.

### Inputs / Fields
Recessed dark controls seated inside the `#1C222C` filter band.
- **Style:** Slate input (`#161B23`) fill, 1px `#394457` border, `8px` radius, `#EFECE6` text. Search input features a left search icon, suppresses native WebKit search clear buttons, and exposes a `44×44px` (mobile) / `40×40px` (desktop) custom clear button when non-empty. Province and RPG system selects use `appearance-none` with a custom right chevron.
- **Focus:** Border transitions from `#394457` to `#D98A1C` alongside the global amber `:focus-visible` ring.

### Navigation
Dual-mode nocturnal chrome combining a persistent command header with a mobile-only two-sided view switcher.
- **Header Bar:** `64px` height, `#13171D` background, `2px solid #D98A1C` bottom border, `36×36px` brass-amber D20 emblem, `DND-TH` display wordmark, vertical `#2D3646` divider + Thai active count & advance-booking subtitle (`md+`), and right-aligned brass-amber submit CTA.
- **Mobile Segmented Toggle (`<1024px`):** Seated in a `#1C222C` strip with 1px `#2D3646` bottom border; a `12px`-radius `#13171D` track holds two equal `44px`-tall tabs (`รายการร้าน (N)` and `แผนที่`), activating with `#D98A1C` fill and `#13171D` ink.

### Venue Logo Map Pins & Detail Drawer
The signature spatial pair binding real store brand marks across list cards, dark map geography, and full logistics inspection.
- **Venue Logo (`VenueLogo`) & Map Pins:** `VenueLogo` renders a `40×40px` (`sm` in cards) or `44×44px` (`md` in drawer) `#161B23` rounded frame (`8px` radius, `1px #394457` border) with automatic graceful fallback to an `Anuphan` `#D98A1C` monogram on `#13171D`. On the dark Leaflet map, each venue renders as a `48×48px` (`12px` radius) `#212834` framed logo marker with a `2px #C8C1B4` stone rim, rotated `11×11px` diamond pointer, and floating `#13171D`/94% store-name caption (`max-width: 162px`, `6px` radius). Hovering shifts border to `#D98A1C` and scales to `1.07`; selecting scales to `1.1`, adds a 4px amber glow ring, and flips the caption to solid `#D98A1C` with `#13171D` ink. Closed venues desaturate (`grayscale(0.9)`, `opacity: 0.78`). Nearby pins automatically stagger (`+68px X / +74px Y`) to prevent overlap.
- **Detail Drawer:** `16px`-radius floating `#212834` sheet (`380px` wide at desktop bottom-right, full-width bottom sheet over 70% `#0B0E14` mobile scrim) topped with a `#181D26` tonal header band, `md` venue logo, `44×44px` close button, advance-booking/distance/sample badges, `#181D26` structured `<dl>` logistics box, RPG system chips, full-width warm-ivory Google Maps CTA, secondary Facebook/booking handoffs, and pre-filled issue report link. Dismisses on `Escape` or mobile scrim click.

## Do's and Don'ts

### Do:
- **Do** maintain the nocturnal slate luminance ladder (`#13171D` header → `#161B23` inputs → `#171C24` rail → `#1C222C` control band → `#212834` venue cards) separated by 1px `#2D3646` / `#394457` borders so dark surfaces stay legible without glare.
- **Do** display each venue's logo (with automatic `Anuphan` brass-amber monogram fallback) consistently across cards, the detail drawer, and `48×48px` map pins so players recognize venues immediately across list and map.
- **Do** enforce a `44×44px` minimum touch target on mobile across all buttons, filter chips, tabs, clear icons, and Leaflet zoom controls, compacting to `30px–40px` desktop heights only at `1024px` and above.
- **Do** surface `อัปเดตล่าสุด` verification dates and `ห่าง X กม.` distances with tabular numerals, and keep `[Sample]` listings visually quieter (`#181D26` note) than verified venue operational callouts (`#2B2317` / `#F2C679`).
- **Do** respect `prefers-reduced-motion: reduce` by disabling logo pin transforms, drawer entrance keyframes, and geolocation dot pulsing.

### Don't:
- **Don't** apply drop shadows to venue cards, inputs, or filter bands inside the left rail; reserve box-shadows strictly for floating map overlays (logo pins, captions, zoom controls, map utility buttons, geolocation dot, and detail drawer).
- **Don't** reintroduce Walk-in filter chips or green/amber split access-policy badges—DND-TH treats advance booking as the default across Thailand's TRPG venues.
- **Don't** place eyebrows, kickers, or colored accent strips above venue titles in cards or the detail drawer; lead directly with the store logo and `Anuphan` heading.
- **Don't** reuse location sky (`#38BDF8` / `#7DD3FC`) outside user geolocation and proximity distance indicators.
- **Don't** introduce light parchment card surfaces, neon gaming glows, or full-pill filter chips that break the grounded dark-slate ledger aesthetic.
