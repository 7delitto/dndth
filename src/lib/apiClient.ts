import type { PendingSubmission } from './venueStore';
import type { Venue } from '../types/venue';

export interface CloudVenuesResponse {
  venues: Venue[];
  pendingCount: number;
  storage: 'kv';
}

export async function fetchCloudVenues(
  signal?: AbortSignal,
): Promise<CloudVenuesResponse | null> {
  try {
    const res = await fetch('/api/venues', {
      signal,
      headers: { Accept: 'application/json' },
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // Local Vite dev server returns index.html for /api/* -> fallback to local mode
      return null;
    }

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as Partial<CloudVenuesResponse>;
    if (Array.isArray(data.venues)) {
      return {
        venues: data.venues,
        pendingCount: typeof data.pendingCount === 'number' ? data.pendingCount : 0,
        storage: 'kv',
      };
    }
    return null;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return null;
  }
}

export async function submitCloudPending(
  venue: Venue,
  action: 'create' | 'edit',
  submittedBy?: string,
): Promise<{ pendingCount: number }> {
  const res = await fetch('/api/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ venue, action, submittedBy }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || 'ส่งคำขอไม่สำเร็จ');
  }

  return (await res.json()) as { pendingCount: number };
}

export async function verifyCloudAdminPin(
  pin: string,
): Promise<{ ok: boolean; pending: PendingSubmission[] }> {
  const res = await fetch('/api/admin/verify', {
    method: 'POST',
    headers: { 'X-Admin-Pin': pin },
  });

  if (!res.ok) {
    return { ok: false, pending: [] };
  }

  const data = (await res.json()) as { pending?: PendingSubmission[] };
  return { ok: true, pending: Array.isArray(data.pending) ? data.pending : [] };
}

export async function fetchCloudPending(pin: string): Promise<PendingSubmission[]> {
  const res = await fetch('/api/admin/pending', {
    headers: { 'X-Admin-Pin': pin },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { pending?: PendingSubmission[] };
  return Array.isArray(data.pending) ? data.pending : [];
}

export async function approveCloudSubmission(
  pin: string,
  submissionId: string,
): Promise<{ venues: Venue[]; pending: PendingSubmission[]; approvedVenue: Venue }> {
  const res = await fetch('/api/admin/approve', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Pin': pin,
    },
    body: JSON.stringify({ submissionId }),
  });

  if (!res.ok) {
    throw new Error('อนุมัติคำขอไม่สำเร็จ');
  }

  return (await res.json()) as {
    venues: Venue[];
    pending: PendingSubmission[];
    approvedVenue: Venue;
  };
}

export async function rejectCloudSubmission(
  pin: string,
  submissionId: string,
): Promise<{ pending: PendingSubmission[] }> {
  const res = await fetch('/api/admin/reject', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Pin': pin,
    },
    body: JSON.stringify({ submissionId }),
  });

  if (!res.ok) {
    throw new Error('ลบคำขอไม่สำเร็จ');
  }

  return (await res.json()) as { pending: PendingSubmission[] };
}

export async function saveCloudVenue(
  pin: string,
  venue: Venue,
): Promise<{ venues: Venue[] }> {
  const res = await fetch('/api/admin/venues', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Pin': pin,
    },
    body: JSON.stringify({ venue }),
  });

  if (!res.ok) {
    throw new Error('บันทึกข้อมูลร้านไม่สำเร็จ');
  }

  return (await res.json()) as { venues: Venue[] };
}

export async function deleteCloudVenue(
  pin: string,
  venueId: string,
): Promise<{ venues: Venue[] }> {
  const res = await fetch(`/api/admin/venues/${encodeURIComponent(venueId)}`, {
    method: 'DELETE',
    headers: { 'X-Admin-Pin': pin },
  });

  if (!res.ok) {
    throw new Error('ลบร้านไม่สำเร็จ');
  }

  return (await res.json()) as { venues: Venue[] };
}

export async function importCloudVenues(
  pin: string,
  venues: Venue[],
): Promise<{ venues: Venue[]; importedCount: number }> {
  const res = await fetch('/api/admin/import', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Pin': pin,
    },
    body: JSON.stringify({ venues }),
  });

  if (!res.ok) {
    throw new Error('นำเข้าข้อมูลร้านไม่สำเร็จ');
  }

  return (await res.json()) as { venues: Venue[]; importedCount: number };
}

export async function testCloudAdminNotification(
  pin: string,
): Promise<{ ok: boolean; sent: boolean; status?: number; error?: string }> {
  const res = await fetch('/api/admin/test-notify', {
    method: 'POST',
    headers: { 'X-Admin-Pin': pin },
  });

  if (!res.ok) {
    throw new Error('ทดสอบแจ้งเตือนไม่สำเร็จ');
  }

  return (await res.json()) as { ok: boolean; sent: boolean; status?: number; error?: string };
}

export async function saveCloudAdminWebhook(
  pin: string,
  webhookUrl: string,
): Promise<{ ok: boolean; configured: boolean }> {
  const res = await fetch('/api/admin/webhook', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Pin': pin,
    },
    body: JSON.stringify({ webhookUrl }),
  });

  if (!res.ok) {
    throw new Error('บันทึกลิงก์แจ้งเตือนไม่สำเร็จ');
  }

  return (await res.json()) as { ok: boolean; configured: boolean };
}
