import type { Venue, VenueFilters } from '../types/venue';

const THAI_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export interface UserCoordinates {
  lat: number;
  lng: number;
}

/**
 * Formats YYYY-MM (e.g. "2026-12") into compact Thai month + year (e.g. "ธ.ค. 2026"),
 * keeping unknown formats intact.
 */
export function formatVerifiedDate(raw: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(raw.trim());
  if (!match) return raw;
  const year = match[1];
  const monthIdx = Number.parseInt(match[2], 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return raw;
  return `${THAI_MONTHS[monthIdx]} ${year}`;
}

export function isSampleVenue(venue: Venue): boolean {
  return venue.name.trim().toLowerCase().startsWith('[sample]');
}

/**
 * Extracts 1-2 clean monogram initials for fallback logo badges when logo_url is unset or fails.
 */
export function getVenueInitials(name: string): string {
  const cleaned = name
    .replace(/^\[Sample\]\s*/i, '')
    .replace(/^the\s+/i, '')
    .trim();

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || 'TR';
}

export function getBookingChannelLabel(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes('line.me') || lower.includes('lin.ee')) {
    return 'จองผ่าน Line OA';
  }
  if (lower.includes('discord.gg') || lower.includes('discord.com')) {
    return 'จองผ่าน Discord';
  }
  return 'ช่องทางจอง (Line/Discord)';
}

/**
 * Computes straight-line distance in kilometers between two lat/lng points (Haversine).
 */
export function calculateDistanceKm(
  from: UserCoordinates,
  to: UserCoordinates,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export function formatDistanceKm(distanceKm: number): string {
  if (distanceKm < 1) {
    const meters = Math.max(50, Math.round((distanceKm * 1000) / 50) * 50);
    return `${meters} ม.`;
  }
  if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)} กม.`;
  }
  return `${Math.round(distanceKm)} กม.`;
}

export function filterVenues(venues: Venue[], filters: VenueFilters): Venue[] {
  const q = filters.query.trim().toLowerCase();

  return venues.filter((venue) => {
    if (!filters.showClosed && venue.status === 'closed') {
      return false;
    }

    if (filters.province !== 'all' && venue.province !== filters.province) {
      return false;
    }

    if (filters.hasGmOnly && !venue.has_gm) {
      return false;
    }

    if (filters.privateRoomOnly && !venue.private_room) {
      return false;
    }

    if (filters.system !== 'all' && !venue.systems.includes(filters.system)) {
      return false;
    }

    if (q.length > 0) {
      const searchable = [
        venue.name,
        venue.district,
        venue.province,
        venue.transit_parking,
        venue.notes ?? '',
        ...venue.systems,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function getUniqueProvinces(venues: Venue[]): string[] {
  const set = new Set<string>();
  for (const v of venues) {
    if (v.province) set.add(v.province);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'th'));
}

export function getUniqueSystems(venues: Venue[]): string[] {
  const set = new Set<string>();
  for (const v of venues) {
    for (const s of v.systems) {
      if (s) set.add(s);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'en'));
}

export function countActiveFilters(filters: VenueFilters): number {
  let count = 0;
  if (filters.query.trim().length > 0) count += 1;
  if (filters.province !== 'all') count += 1;
  if (filters.hasGmOnly) count += 1;
  if (filters.privateRoomOnly) count += 1;
  if (filters.system !== 'all') count += 1;
  return count;
}
