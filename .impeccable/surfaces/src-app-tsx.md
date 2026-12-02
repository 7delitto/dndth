---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface Brief — Dndth Venue Finder (`src/App.tsx`)

- **Scope:** Main interactive Thailand D&D & TRPG venue finder web application (desktop split-view & mobile Map/List toggle).
- **Visitor Mode:** Operate
- **Audience & Job:** Thai TRPG players and Game Masters finding a verified place to play D&D or tabletop RPGs across Thailand—confirming walk-in vs. appointment-only policy, GM availability, private soundproof rooms, supported game systems, transit/parking, and listing freshness before heading out or booking.
- **Constraints:** Natural Thai UI throughout; Leaflet.js with OpenStreetMap tiles (no paid Google Maps key); Google Sheets published CSV loader in `src/config.ts` with automatic fallback to `src/data/venues.json`; seed with `the haven club by Tabletop Society` plus 2 clearly labeled `[Sample]` venues; top-bar community submit button and per-venue pre-filled inaccuracy/closure report link; 44px+ mobile touch targets.

## Direction contract

**THESIS:** Dndth treats every TRPG venue as a crisp, scannable club session slip synced to a live OpenStreetMap—refusing both generic blue-pin store locators and clichés of fantasy-parchment or dark-neon gaming sites.

**OWN-WORLD:** Deep slate-charcoal command bar (`#1C2128`) trimmed with a warm brass-amber horizon (`#D98A1C`), a warm alabaster-stone directory rail (`#F5F2EB`) separated by 1px warm-stone hairlines (`#DDD6C7`), and high-contrast pure white venue ledger cards (`#FFFFFF`, full 1px border, 12px radius) anchored by a leading emerald (`#0F8A5F`) Walk-in or warm amber (`#C97A10`) Appointment-only status badge, stamped `อัปเดตล่าสุด` freshness tag, right-aligned tabular price readouts, and `Anuphan` + `Noto Sans Thai` typography.

**STORY:** A Thai player or GM immediately sees active TRPG venues across Thailand on both the list and map, filters effortlessly by province, access policy, GM/private room, or RPG system, trusts the verification date and venue notes (such as appointment-only notices), and hands off in one tap to Google Maps, Facebook, or Line/Discord—or submits/reports updates via community forms.

**FIRST VIEWPORT:** A 64px dark slate header holds the geometric `D20` amber emblem, `Dndth` title, Thai subtitle, and warm-amber `+ เพิ่มร้าน / อัปเดตข้อมูล` primary button. On desktop, the viewport splits into a 468px left filter-and-ledger column (search input, multi-filter province/access/service/system controls, result count bar, and structured white venue cards with primary `เปิดใน Google Maps` action) and a full-height interactive Leaflet map right with color-coded custom markers, floating dark-slate status legend, and a non-destructive slide-over detail drawer on marker/card selection. On mobile, an unmistakable two-sided `รายการร้าน / แผนที่` segmented toggle switches cleanly between full-width list and map with a bottom detail sheet.

**FORM:** Tabletop Club Ledger (position 3 on ordered grounded list; raised by Exposure Record tonal elevation & slide-over drawer, Cassette J-Card two-sided mobile toggle & tabular alignment, Centre-Rail 1px structural hairlines & clean state marks, and Design Annual anchored freshness stamp); `seed:ce00de2079095eb7`; chosen HTML sketch `.impeccable/mocks/decision/assigned.html`.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
