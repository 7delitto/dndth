import type { Venue } from '../types/venue';

const STORAGE_KEY = 'dndth_custom_venues_v1';

interface StoredOverrides {
  /** Venues added or edited locally in the browser, keyed by venue.id */
  upserted: Record<string, Venue>;
  /** Venue IDs hidden/deleted locally */
  deletedIds: string[];
}

function readOverrides(): StoredOverrides {
  if (typeof window === 'undefined') {
    return { upserted: {}, deletedIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { upserted: {}, deletedIds: [] };
    const parsed = JSON.parse(raw) as Partial<StoredOverrides>;
    return {
      upserted: parsed.upserted ?? {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return { upserted: {}, deletedIds: [] };
  }
}

function writeOverrides(next: StoredOverrides): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

/**
 * Merges base venues (from Google Sheets or venues.json) with locally saved edits & additions.
 */
export function mergeVenuesWithLocalEdits(baseVenues: Venue[]): Venue[] {
  const { upserted, deletedIds } = readOverrides();
  const deletedSet = new Set(deletedIds);
  const seenIds = new Set<string>();
  const merged: Venue[] = [];

  for (const base of baseVenues) {
    if (deletedSet.has(base.id)) continue;
    seenIds.add(base.id);
    merged.push(upserted[base.id] ?? base);
  }

  for (const [id, customVenue] of Object.entries(upserted)) {
    if (!seenIds.has(id) && !deletedSet.has(id)) {
      merged.unshift(customVenue);
    }
  }

  return merged;
}

export function saveVenueOverride(venue: Venue): void {
  const current = readOverrides();
  current.upserted[venue.id] = venue;
  current.deletedIds = current.deletedIds.filter((id) => id !== venue.id);
  writeOverrides(current);
}

export function deleteVenueOverride(venueId: string): void {
  const current = readOverrides();
  delete current.upserted[venueId];
  if (!current.deletedIds.includes(venueId)) {
    current.deletedIds.push(venueId);
  }
  writeOverrides(current);
}

export function countLocalEdits(): number {
  const current = readOverrides();
  return Object.keys(current.upserted).length + current.deletedIds.length;
}

export function exportVenuesJsonDownload(venues: Venue[]): void {
  const blob = new Blob([JSON.stringify(venues, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'venues.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
