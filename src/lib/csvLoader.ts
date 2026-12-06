import { APP_CONFIG } from '../config';
import localVenuesData from '../data/venues.json';
import type { Venue, VenueLoadResult, VenueStatus } from '../types/venue';

const TRUTHY_VALUES = new Set(['true', '1', 'yes', 'y', 'ได้', 'มี', 'ใช่']);

function parseBoolean(value: string | undefined): boolean {
  if (!value) return false;
  return TRUTHY_VALUES.has(value.trim().toLowerCase());
}

function parseSystems(value: string | undefined): string[] {
  if (!value) return [];
  const separator = value.includes('|') ? '|' : value.includes(';') ? ';' : ',';
  return value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseStatus(value: string | undefined): VenueStatus {
  const normalized = (value ?? '').trim().toLowerCase();
  if (normalized === 'closed' || normalized === 'ปิด' || normalized === 'ปิดกิจการ') {
    return 'closed';
  }
  return 'active';
}

/**
 * Minimal RFC 4180 CSV parser supporting quoted fields, escaped double-quotes,
 * embedded commas/newlines, and UTF-8 BOM stripping.
 */
export function parseCsvRows(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const char = cleaned[i];
    const nextChar = cleaned[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\r' && nextChar === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((value) => value.trim().length > 0));
}

export function parseVenuesFromCsv(csvText: string): Venue[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const indexOf = (name: string) => headers.indexOf(name);

  const venues: Venue[] = [];

  for (let r = 1; r < rows.length; r += 1) {
    const cols = rows[r];
    const get = (key: string): string => {
      const idx = indexOf(key);
      return idx >= 0 ? (cols[idx] ?? '').trim() : '';
    };

    const name = get('name');
    const lat = Number.parseFloat(get('lat'));
    const lng = Number.parseFloat(get('lng'));

    if (!name || Number.isNaN(lat) || Number.isNaN(lng)) {
      continue;
    }

    const id =
      get('id') ||
      `${name
        .toLowerCase()
        .replace(/[^a-z0-9ก-๙]+/g, '-')
        .replace(/^-|-$/g, '')}-${r}`;

    const logoUrl = get('logo_url');
    const bookingContact = get('booking_contact_url');
    const notes = get('notes');
    const advanceBooking = get('advance_booking_days');
    const openingHours = get('opening_hours');
    const foodDrink = get('food_drink');
    const parking = get('parking');
    const photosRaw = get('photos');
    const photos = photosRaw
      ? photosRaw
          .split('|')
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    venues.push({
      id,
      name,
      province: get('province') || 'ไม่ระบุจังหวัด',
      district: get('district') || '',
      lat,
      lng,
      logo_url: logoUrl || undefined,
      has_gm: parseBoolean(get('has_gm')),
      private_room: parseBoolean(get('private_room')),
      systems: parseSystems(get('systems')),
      price_range: get('price_range') || 'สอบถามทางร้าน',
      advance_booking_days: advanceBooking || undefined,
      opening_hours: openingHours || undefined,
      food_drink: foodDrink || undefined,
      parking: parking || undefined,
      transit_parking: get('transit_parking'),
      photos,
      google_maps_url:
        get('google_maps_url') || `https://www.google.com/maps?q=${lat},${lng}`,
      facebook_url: get('facebook_url'),
      booking_contact_url: bookingContact || undefined,
      last_verified: get('last_verified') || '-',
      status: parseStatus(get('status')),
      notes: notes || undefined,
    });
  }

  return venues;
}

export async function loadVenues(signal?: AbortSignal): Promise<VenueLoadResult> {
  const localVenues = localVenuesData as Venue[];
  const csvUrl = APP_CONFIG.GOOGLE_SHEETS_CSV_URL.trim();

  if (!csvUrl) {
    return {
      venues: localVenues,
      source: 'local',
    };
  }

  try {
    const response = await fetch(csvUrl, {
      signal,
      headers: { Accept: 'text/csv,text/plain,*/*' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const csvText = await response.text();
    const parsed = parseVenuesFromCsv(csvText);

    if (parsed.length === 0) {
      return {
        venues: localVenues,
        source: 'local',
        fallbackNotice:
          'ไม่พบข้อมูลร้านที่สมบูรณ์จาก Google Sheets กำลังแสดงข้อมูลสำรองในเครื่องแทน',
      };
    }

    return {
      venues: parsed,
      source: 'sheets',
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    return {
      venues: localVenues,
      source: 'local',
      fallbackNotice:
        'เชื่อมต่อ Google Sheets ไม่สำเร็จ กำลังแสดงข้อมูลสำรองในเครื่องแทน',
    };
  }
}
