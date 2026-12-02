---
name: Dndth
description: Tabletop Club Ledger design system for Thailand's D&D and TRPG venue finder.
colors:
  brass-amber: "#D98A1C"
  brass-amber-hover: "#E59A2C"
  brass-amber-active: "#C27812"
  walkin-emerald: "#0F8A5F"
  walkin-tint: "#E3F6EE"
  walkin-ink: "#095C3F"
  appointment-amber: "#C97A10"
  appointment-tint: "#FEF3DC"
  appointment-wash: "#FEF8EA"
  appointment-ink: "#8C5105"
  slate-command: "#1C2128"
  slate-hover: "#2C3440"
  slate-ink-secondary: "#364150"
  slate-ink-muted: "#525B66"
  slate-ink-subtle: "#636C77"
  header-subtitle: "#C5CEDB"
  alabaster-rail: "#F5F2EB"
  stone-band: "#EFECE3"
  ledger-white: "#FFFFFF"
  parchment-tint: "#F9F7F2"
  stone-hairline: "#DDD6C7"
  stone-control-border: "#C9BFA9"
  stone-divider-soft: "#E5DFD3"
  service-chip-bg: "#EEF1F4"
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
    textColor: "#14181E"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "44px"
  button-amber-hover:
    backgroundColor: "{colors.brass-amber-hover}"
  button-amber-active:
    backgroundColor: "{colors.brass-amber-active}"
  button-primary:
    backgroundColor: "{colors.slate-command}"
    textColor: "{colors.ledger-white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.slate-hover}"
  button-secondary:
    backgroundColor: "{colors.ledger-white}"
    textColor: "{colors.slate-command}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-secondary-hover:
    backgroundColor: "{colors.alabaster-rail}"
  button-booking:
    backgroundColor: "{colors.appointment-wash}"
    textColor: "{colors.appointment-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-booking-hover:
    backgroundColor: "{colors.appointment-tint}"
  chip-filter:
    backgroundColor: "{colors.ledger-white}"
    textColor: "{colors.slate-command}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "34px"
  chip-filter-walkin:
    backgroundColor: "{colors.walkin-emerald}"
    textColor: "{colors.ledger-white}"
  chip-filter-appointment:
    backgroundColor: "{colors.appointment-amber}"
    textColor: "{colors.ledger-white}"
  chip-filter-service:
    backgroundColor: "{colors.slate-command}"
    textColor: "{colors.parchment-tint}"
  input-search:
    backgroundColor: "{colors.ledger-white}"
    textColor: "{colors.slate-command}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 44px 0 40px"
    height: "40px"
  card-venue:
    backgroundColor: "{colors.ledger-white}"
    textColor: "{colors.slate-command}"
    rounded: "{rounded.lg}"
    padding: "16px"
  drawer-detail:
    backgroundColor: "{colors.ledger-white}"
    textColor: "{colors.slate-command}"
    rounded: "{rounded.xl}"
    width: "380px"
  badge-walkin:
    backgroundColor: "{colors.walkin-tint}"
    textColor: "{colors.walkin-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  badge-appointment:
    backgroundColor: "{colors.appointment-tint}"
    textColor: "{colors.appointment-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  stamp-freshness:
    backgroundColor: "{colors.alabaster-rail}"
    textColor: "{colors.slate-ink-muted}"
    typography: "{typography.micro}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
---

# Design System: Dndth

## Overview

**Creative North Star: "Tabletop Club Ledger"**

Dndth is designed as a crisp, utilitarian club directory built for Thai tabletop RPG players and Game Masters deciding where to run a session. Every venue reads like a high-contrast physical club slip—leading with the venue name, verified date stamp, access policy, logistics, and direct map or booking handoffs—paired with a live OpenStreetMap workspace rather than decorative fantasy chrome or dark-neon gaming tropes.

The visual structure relies on stark tonal separation between command chrome and working paper. A deep slate-charcoal header (`#1C2128`) trimmed with a 2px brass-amber rule (`#D98A1C`) anchors the application above a warm alabaster-stone rail (`#F5F2EB`) and slightly deeper stone control bands (`#EFECE3`). Pure white venue cards (`#FFFFFF`) sit flat on the rail, separated by 1px warm-stone hairlines (`#DDD6C7`), while only map-floating elements—custom squared markers, zoom controls, legend, and detail drawer—lift with ambient shadow.

Information density is tuned for fast operational scanning in natural Thai. `Anuphan` headings anchor titles with tight tracking, `Noto Sans Thai` keeps dense transit and badge rows legible, and tabular numerals align prices, venue totals, and `อัปเดตล่าสุด` timestamps across every card and counter.

**Key Characteristics:**
- Dark slate-charcoal header anchored by a 2px brass-amber horizon trim and geometric D20 emblem
- Warm alabaster-stone directory rail with flat, 1px-bordered pure white venue ledger cards
- Two-signal access coding—emerald for Walk-in venues and warm amber for Appointment-only venues—synchronized across cards, filter chips, map pins, and legend
- Title-first venue hierarchy with stamped verification dates and right-aligned tabular price readouts
- Strict 44×44px mobile touch target floor that compacts cleanly at desktop (`1024px+`) split-view widths

## Colors

A disciplined warm-stone and dark-slate neutral foundation punctuated by a restrained brass-amber brand trim and two mutually exclusive access-policy signal hues.

### Primary
- **Brass Amber** (`#D98A1C`): Brand trim and primary command accent—used for the 2px header bottom border, D20 emblem fill, primary `+ เพิ่มร้าน / อัปเดตข้อมูล` header CTA, selected venue card border and 25% opacity ring, booking handoff button border, caret color, and keyboard `:focus-visible` outlines.
- **Brass Amber Hover** (`#E59A2C`): Lifted warm hover fill for the primary header CTA.
- **Brass Amber Active** (`#C27812`): Pressed active fill for the primary header CTA.

### Secondary
- **Walk-in Emerald** (`#0F8A5F`): Positive access signal for active Walk-in filter chips, Walk-in squared map pins, map legend swatches, and positive GM/private-room icons inside the detail drawer.
- **Walk-in Tint** (`#E3F6EE`): Soft emerald badge background on venue cards and detail sheets when walk-in play is allowed.
- **Walk-in Ink** (`#095C3F`): High-contrast dark emerald label ink paired with Walk-in Tint.

### Tertiary
- **Appointment Amber** (`#C97A10`): Caution-warm access signal for active Appointment-only filter chips, appointment map pins, and map legend swatches.
- **Appointment Tint** (`#FEF3DC`): Warm cream-amber background for appointment policy badges, text selection highlights, booking button hovers, filter reset hovers, and CSV fallback notices.
- **Appointment Wash** (`#FEF8EA`): Light amber surface for verified-venue operational notes and booking channel action buttons (Line / Discord).
- **Appointment Ink** (`#8C5105`): Deep burnt-amber ink for appointment badges, booking buttons, filter reset controls, and list footer contribution links.

### Neutral
- **Slate Command** (`#1C2128`): Dark charcoal-slate chrome and primary ink—used for the 64px header bar, primary text, dark `เปิดใน Google Maps` action buttons, active service filter chips (`มี GM`, `ห้องส่วนตัว`), active mobile view tab, 95%-opacity floating map legend, and hover/selected map pin outlines.
- **Slate Hover** (`#2C3440`): Hover fill for dark slate primary buttons across cards, empty states, and the detail drawer.
- **Slate Ink Secondary** (`#364150`): Secondary dark ink for transit/parking lines, RPG system tags, detail drawer triggers, and inactive mobile tabs.
- **Slate Ink Muted** (`#525B66`): Muted ink for district/province captions, icons, freshness stamps, result counts, and logistics labels.
- **Slate Ink Subtle** (`#636C77`): Quiet metadata ink for data-source indicators, inaccuracy report links, and footer prompts.
- **Header Subtitle** (`#C5CEDB`): Cool light-slate ink for the Thai directory subtitle on the dark header bar.
- **Alabaster Rail** (`#F5F2EB`): Primary workspace canvas for the directory rail, card freshness stamps, drawer header band, drawer logistics panel, and secondary button hover fill.
- **Stone Band** (`#EFECE3`): Recessed warm-stone band for the filter bar, mobile segmented toggle bar, card logistics horizontal rules, skeleton blocks, and closed-venue status badges.
- **Ledger White** (`#FFFFFF`): High-contrast crisp white surface for venue cards, detail drawer body, search inputs, selects, unselected chips, secondary buttons, and 2px map pin borders.
- **Parchment Tint** (`#F9F7F2`): Warm off-white ink on dark slate chrome (header title, active mobile tab, active dark chips, map legend) and background fill for RPG system tags.
- **Stone Hairline** (`#DDD6C7`): Primary 1px structural border separating the directory rail from the map, framing venue cards at rest, dividing filter/drawer headers, and edging freshness stamps.
- **Stone Control Border** (`#C9BFA9`): Slightly firmer 1px border for interactive controls at rest (search input, province/system selects, unselected filter chips, outlined secondary buttons).
- **Stone Divider Soft** (`#E5DFD3`): Subtle 1px divider for the result-count bar, RPG system tag borders, and close-button hover fill.
- **Service Chip Background** (`#EEF1F4`): Cool light-slate pill background for venue capability tags (`มี GM ประจำร้าน`, `ห้องส่วนตัว`).

### Named Rules
**The Brass Trim Rule.** Brand brass-amber (`#D98A1C`) is reserved for command chrome and active focus—the header horizon line, D20 emblem, primary community CTA, selected card ring, booking button border, and keyboard focus outlines. It never floods card backgrounds or body surfaces.

**The Two-Signal Policy Rule.** Walk-in emerald (`#0F8A5F` / `#E3F6EE` / `#095C3F`) and appointment amber (`#C97A10` / `#FEF3DC` / `#8C5105`) are exclusive to venue access status across badges, filter chips, map pins, and the floating map legend. Never reuse those hues for decorative tags or unrelated services.

## Typography

**Display Font:** Anuphan (with Noto Sans Thai, system-ui, sans-serif fallback)
**Body Font:** Noto Sans Thai (with system-ui, -apple-system, sans-serif fallback)

**Character:** Compact, geometric Thai-first legibility. `Anuphan` gives venue names and the `Dndth` wordmark sturdy, club-signage weight at tight tracking, while `Noto Sans Thai` keeps multi-line addresses, transit notes, and dense badge rows balanced and clear without decorative flourishes.

### Hierarchy
- **Display** (`700`, `20px` / `22px` at `sm+`, line-height `1`, tracking `-0.02em`): `Dndth` brand wordmark inside the 64px dark header.
- **Headline** (`700`, `18px`, line-height `1.375`, tracking `-0.01em`): Venue name heading inside the detail drawer header band.
- **Title** (`700`, `16px` / `17px` at `sm+`, line-height `1.375`, tracking `-0.01em`): Venue card titles and empty-state heading.
- **Body** (`400`–`600`, `14px`, line-height `1.5`): Search input text, mobile segmented view tabs, primary drawer CTA, and general body copy.
- **Label** (`500`–`600`, `12px`, line-height `1.33`): Filter chips, policy/service/system badges, logistics lines, action handoff buttons, map legend, and standard map pin labels (`Anuphan` `700` on map pins).
- **Micro** (`500`–`600`, `11px`, line-height `1.2`, tabular numerals): `อัปเดตล่าสุด` verification stamps, `[Sample]` badges, inaccuracy report links, data source tag, compact zoomed-out map pins, and map attribution.

### Named Rules
**The Tabular Ledger Rule.** Every price range, venue count, and verification date (`อัปเดตล่าสุด`) uses `font-variant-numeric: tabular-nums` so numbers align cleanly across stacked cards and map counters.

**The Title-First Ledger Rule.** Venue cards and the detail drawer open directly with the venue's `Anuphan` heading—never preceded by an uppercase eyebrow, kicker, or decorative category strip.

## Layout

Dndth runs as a viewport-locked (`100dvh`, `overflow-hidden`) split-workspace application with zero page-level scrollbars; only the venue card stream and detail drawer scroll internally using thin warm-stone scrollbars (`7px`).

- **Command Header (`64px`):** Fixed full-width top bar (`px-4` mobile, `px-6` at `640px+`) anchoring the emblem, title, desktop Thai subtitle (visible at `768px+`), and community submit CTA.
- **Desktop Split Workspace (`1024px+`):** Two-column CSS grid (`468px` fixed left directory rail + `1fr` live Leaflet map right), separated by a single 1px vertical warm-stone hairline (`#DDD6C7`). Inside the rail, the filter bar and result summary stay pinned above the scrolling card feed (`px-5 py-3`, `12px` vertical card gap).
- **Mobile Single-Pane Mode (`<1024px`):** A full-width two-sided segmented toggle (`รายการร้าน / แผนที่`) sits directly beneath the header. Switching to Map reveals a compact collapsible filter bar above the full-bleed map; tapping any card or map pin opens the detail drawer as a bottom sheet (`12px` edge inset, `max-h: 84vh`) over a 50% slate scrim.
- **Responsive Touch Density:** Every interactive control enforces a `44px` minimum height on mobile (`<1024px`)—including buttons, filter chips, selects, search clear buttons, card footer links, and `44×44px` Leaflet zoom controls—compacting to `30px–40px` desktop heights at `lg` (`1024px+`).

## Elevation & Depth

Dndth uses a **hybrid flat-rail, lifted-map** elevation model. Within the left directory rail, depth comes strictly from warm-stone tonal layering (`#EFECE3` filter band → `#F5F2EB` alabaster rail → `#FFFFFF` venue cards) and crisp 1px borders (`#DDD6C7`). Cards never cast drop shadows; selection is communicated via a brass-amber border (`#D98A1C`) and subtle 2px 25%-opacity ring instead of lift.

Only elements floating over the desaturated OpenStreetMap canvas (`saturate(0.84) contrast(1.02)`) use dark-slate ambient shadows (`rgba(28, 33, 40, ...)`), with motion governed by an exponential ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)` at `180ms` for pins and `200ms` for the detail drawer, disabled under `prefers-reduced-motion: reduce`).

### Shadow Vocabulary
- **Map Control Float** (`box-shadow: 0 4px 12px rgba(28, 33, 40, 0.14)`): Leaflet zoom control container at top-right of the map.
- **Map Button Float** (`box-shadow: 0 4px 12px rgba(28, 33, 40, 0.16)`): Floating white `ดูทั้งหมด` fit-bounds action beside the map legend.
- **Legend Float** (`box-shadow: 0 6px 18px rgba(28, 33, 40, 0.22)`): Dark-slate status legend overlay at top-left of the map.
- **Pin Rest** (`box-shadow: 0 4px 12px rgba(28, 33, 40, 0.26)`): Status-coded custom venue map pins at rest.
- **Pin Hover** (`box-shadow: 0 8px 18px rgba(28, 33, 40, 0.32)`): Hovered or list-linked map pins, paired with `scale(1.06)` and a 2px `#1C2128` outline.
- **Pin Selected** (`box-shadow: 0 10px 22px rgba(28, 33, 40, 0.36)`): Active selected map pin, paired with `scale(1.08)` and a 3px `#1C2128` outline.
- **Detail Drawer Overlay** (`box-shadow: 0 20px 48px rgba(28, 33, 40, 0.28)`): Floating `380px` desktop detail drawer (`20px` bottom/right offset) and mobile bottom sheet.

### Named Rules
**The Grounded Rail, Lifted Map Rule.** All rail surfaces (filter bar, venue cards, inputs) stay flat at rest and communicate hierarchy through warm-stone tonal steps (`#EFECE3` → `#F5F2EB` → `#FFFFFF`) and 1px hairlines (`#DDD6C7`). Drop shadows are reserved exclusively for floating map overlays—custom pins, Leaflet zoom controls, the floating legend, and the detail drawer.

## Shapes

Every surface follows a measured, squared-off radius progression that feels closer to printed club index cards and brass signage than bubbly consumer apps:

- **Micro Stamps (`4px`):** `อัปเดตล่าสุด` verification date stamps on venue cards (`rounded`).
- **Status Badges & Map Pins (`6px`):** Access policy badges, service/RPG system tags, sample venue notes, and squared-off custom Leaflet pins with rotated `9×9px` diamond bottom pointers (`rounded-md`).
- **Interactive Controls (`8px`):** Header D20 emblem, all buttons, search input, select dropdowns, filter toggle chips, operational callout notes, map legend, Leaflet zoom controls, and active mobile toggle tabs (`rounded-lg`).
- **Cards & Panels (`12px`):** Venue ledger cards, empty-state card, detail drawer logistics box, and the mobile segmented control outer track (`rounded-xl`).
- **Overlay Sheets (`16px`):** Detail drawer and mobile bottom sheet (`rounded-2xl`).
- **Circular Utility Wells (`9999px`):** Reserved strictly for the empty-state search icon well and custom thin scrollbar thumbs.

All interactive borders remain 1px solid, except the 2px brass-amber header bottom trim (`#D98A1C`) and 2px crisp white pin border (`#FFFFFF`) that separates markers from map streets.

### Named Rules
**The Squared Ledger Geometry Rule.** Interactive controls, badges, map pins, and cards step through crisp, measured radii (4px stamps, 6px badges and map pins, 8px buttons/inputs/chips, 12px cards, 16px detail drawer) rather than pill capsules on chips or buttons, maintaining a structured ledger cadence.

## Components

### Buttons
Crisp, tactile, single-row handoff controls tuned for fast tapping without shadows inside the rail.
- **Shape:** Measured square-soft corners (`8px` radius).
- **Command Amber (Header Primary):** Brass-amber fill (`#D98A1C`), deep charcoal ink (`#14181E`), `44px` height, `14px–16px` horizontal padding; shifts to `#E59A2C` on hover and `#C27812` on press.
- **Primary Slate (Map Handoff / Reset):** Slate command fill (`#1C2128`), pure white ink (`#FFFFFF`), `44px` mobile / `36px` desktop card height (`44px` full-width in detail drawer); shifts to `#2C3440` on hover.
- **Secondary Outlined (Facebook / Suggest Venue):** Pure white fill (`#FFFFFF`), 1px stone control border (`#C9BFA9`), slate ink (`#1C2128`); shifts to `#F5F2EB` alabaster wash on hover.
- **Booking Amber (Line / Discord):** Warm amber wash (`#FEF8EA`), 1px brass-amber border (`#D98A1C`), burnt-amber ink (`#8C5105`); shifts to `#FEF3DC` on hover.
- **Focus:** Global `2px solid #D98A1C` outline with `2px` offset on `:focus-visible`.

### Chips
Compact, scannable toggle controls and metadata tags with strict color separation between policy signals and neutral services.
- **Filter Toggle Chips:** `8px` radius, `44px` mobile (2-column grid) / `34px` desktop (`flex-wrap`) height, `12px` semibold text, 1px `#C9BFA9` border on `#FFFFFF` when unselected. Selecting switches fill and border to `#0F8A5F` (`Walk-in ได้`), `#C97A10` (`ต้องนัดล่วงหน้า`), or `#1C2128` (`มี GM`, `ห้องส่วนตัว`) with light ink.
- **Status & Capability Badges:** `6px` radius, `2px` vertical padding. Access badges use Walk-in (`#E3F6EE` / `#095C3F`) or Appointment (`#FEF3DC` / `#8C5105`); GM & private room badges use cool service tint (`#EEF1F4` / `#28313D`); RPG systems use parchment tint (`#F9F7F2`) with 1px `#E5DFD3` border.

### Cards / Containers
Structured club session slips designed to answer policy, transit, price, and freshness in one vertical sweep.
- **Corner Style:** Softly squared (`12px` radius).
- **Background:** Pure white (`#FFFFFF`) over `#F5F2EB` alabaster rail.
- **Shadow Strategy:** Completely flat at rest and on hover; selection uses `#D98A1C` border with `ring-2` (`rgba(217, 138, 28, 0.25)`).
- **Border:** 1px `#DDD6C7` at rest, shifting to `#B9AE96` on hover.
- **Internal Padding:** `14px` mobile / `16px` at `640px+`, with `1px` `#EFECE3` horizontal dividers framing the transit + tabular price logistics row and `#F2EFE8` above the detail/report footer. Closed venues reduce opacity to `80%`.

### Inputs / Fields
High-contrast white form controls seated inside the recessed `#EFECE3` stone filter band.
- **Style:** Pure white (`#FFFFFF`) fill, 1px `#C9BFA9` border, `8px` radius. Search input includes a left search icon, suppresses native browser clear icons, and reveals a `44×44px` (mobile) / `40×40px` (desktop) custom clear button when populated. Province and system selects use `appearance-none` with a custom right-aligned chevron icon.
- **Focus:** Border shifts from `#C9BFA9` to `#1C2128` alongside the global amber `:focus-visible` ring.

### Navigation
Dual-mode chrome combining a persistent dark command bar with a mobile-only two-sided view switcher.
- **Header Bar:** `64px` height, `#1C2128` background, `2px solid #D98A1C` bottom border, `36×36px` amber D20 badge, `Dndth` display heading, vertical `#374151` divider + Thai count subtitle at `md+`, and right-aligned brass-amber CTA.
- **Mobile Segmented Toggle (`<1024px`):** Seated in a `#EFECE3` band with a `1px #DDD6C7` bottom border; a `12px`-radius `#E2DCCE` track holds two equal `44px`-tall tabs (`รายการร้าน (N)` and `แผนที่`), activating with `#1C2128` fill and `#F9F7F2` ink.

### Squared Map Pins & Detail Drawer
The signature spatial pair synchronizing list selection with OpenStreetMap geography.
- **Squared Map Pins:** Custom Leaflet `divIcon` labels (`6px` radius, `2px` white border, `7×7px` inner `2px`-radius square dot, `Anuphan` `12px`/`700` label truncated at `172px`, and a rotated `9×9px` bottom pointer). Color-coded `#0F8A5F` (Walk-in), `#C97A10` (Appointment), or `#6B7280` (Closed), scaling to `1.06` on hover and `1.08` with a `3px #1C2128` outline when selected, with north-to-south vertical collision offsetting when zoomed out.
- **Detail Drawer:** `16px`-radius floating white sheet (`380px` wide on desktop bottom-right, full-width bottom sheet with `50%` `#1C2128` mobile scrim) topped with a full `#F5F2EB` tonal header band, `44×44px` close button, `#F5F2EB` structured `<dl>` logistics block, RPG system chips, full-width Google Maps CTA, secondary social/booking buttons, and pre-filled issue report footer. Closes on `Escape` or mobile scrim click.

## Do's and Don'ts

### Do:
- **Do** preserve the warm-stone tonal ladder—filter band (`#EFECE3`), alabaster rail (`#F5F2EB`), and pure white venue cards (`#FFFFFF`) separated by 1px stone hairlines (`#DDD6C7`)—so venue entries stay high-contrast and scannable.
- **Do** enforce a 44×44px minimum touch target on mobile across all buttons, tabs, filter chips, clear icons, and Leaflet zoom controls, tightening to compact desktop heights (30px–40px) only at `1024px` and above.
- **Do** synchronize access status colors (`#0F8A5F` for Walk-in, `#C97A10` for Appointment-only) across venue cards, filter chips, map markers, and the map legend so list and map read as one system.
- **Do** surface `อัปเดตล่าสุด` verification dates with tabular numerals on every card and detail sheet, and keep `[Sample]` listings visually distinct from verified venues with quiet stone notes (`#F5F2EB`) instead of warm amber operational callouts (`#FEF8EA`).
- **Do** respect `prefers-reduced-motion: reduce` by disabling pin scale/lift transitions and drawer entrance animations.

### Don't:
- **Don't** apply drop shadows to venue cards or filter controls inside the left rail; reserve box-shadows for map-floating overlays (pins, zoom control, legend, detail drawer).
- **Don't** place eyebrows, kickers, or colored accent bars above venue titles in cards or the detail drawer; lead directly with the venue name in `Anuphan`.
- **Don't** repurpose walk-in emerald (`#0F8A5F`) or appointment amber (`#C97A10`) for RPG system tags, service chips, or general UI decoration.
- **Don't** introduce dark-mode fantasy parchment textures, neon glows, or full-pill filter chips that break the grounded slate-and-alabaster club ledger aesthetic.
- **Don't** hide the map/list view switcher or filter access on mobile viewports below `1024px`.
