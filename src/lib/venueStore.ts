import { APP_CONFIG } from '../config';
import type { Venue } from '../types/venue';

const STORAGE_KEY = 'dndth_custom_venues_v1';
const PENDING_STORAGE_KEY = 'dndth_pending_submissions_v1';

export interface PendingSubmission {
  submissionId: string;
  action: 'create' | 'edit';
  submittedAt: string;
  submittedBy?: string;
  venue: Venue;
}

interface StoredOverrides {
  /** Approved venues added or edited locally in the browser, keyed by venue.id */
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

export function readPendingSubmissions(): PendingSubmission[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingSubmission[]) : [];
  } catch {
    return [];
  }
}

function writePendingSubmissions(items: PendingSubmission[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(items));
}

/**
 * Adds a visitor submission to the pending approval queue (does NOT update the live map yet).
 * Optionally forwards a summary to SUBMISSION_WEBHOOK_URL if configured.
 */
export function enqueuePendingSubmission(
  venue: Venue,
  action: 'create' | 'edit',
  submittedBy?: string,
): PendingSubmission {
  const item: PendingSubmission = {
    submissionId: `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    submittedAt: new Date().toISOString(),
    submittedBy: submittedBy?.trim() || undefined,
    venue,
  };

  const existing = readPendingSubmissions();
  writePendingSubmissions([item, ...existing]);

  const webhookUrl = APP_CONFIG.SUBMISSION_WEBHOOK_URL.trim();
  if (webhookUrl) {
    const actionLabel = action === 'create' ? 'เพิ่มร้านใหม่' : 'ขอแก้ไขข้อมูลร้าน';
    void fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `[DND-TH] มีคำขอ${actionLabel}: **${venue.name}** (${venue.province})${
          item.submittedBy ? ` โดย ${item.submittedBy}` : ''
        }`,
        submission: item,
      }),
    }).catch(() => {
      // Non-blocking notification
    });
  }

  return item;
}

export function approvePendingSubmission(submissionId: string): Venue | null {
  const items = readPendingSubmissions();
  const target = items.find((item) => item.submissionId === submissionId);
  if (!target) return null;

  saveVenueOverride(target.venue);
  writePendingSubmissions(items.filter((item) => item.submissionId !== submissionId));
  return target.venue;
}

export function rejectPendingSubmission(submissionId: string): void {
  const items = readPendingSubmissions();
  writePendingSubmissions(items.filter((item) => item.submissionId !== submissionId));
}

/**
 * Merges base venues (from Google Sheets or venues.json) with approved local edits & additions.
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
