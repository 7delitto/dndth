import seedVenues from '../src/data/venues.json';
import type { Venue } from '../src/types/venue';

interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsFetcher;
  DNDTH_KV?: KVNamespace;
  ADMIN_PIN?: string;
}

interface PendingSubmission {
  submissionId: string;
  action: 'create' | 'edit';
  submittedAt: string;
  submittedBy?: string;
  venue: Venue;
}

const VENUES_KEY = 'venues_v1';
const PENDING_KEY = 'pending_v1';
const DEFAULT_ADMIN_PIN = '8705';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isAuthorized(request: Request, env: Env): boolean {
  const expectedPin = (env.ADMIN_PIN || DEFAULT_ADMIN_PIN).trim();
  const providedPin = (request.headers.get('X-Admin-Pin') || '').trim();
  return providedPin.length > 0 && providedPin === expectedPin;
}

async function readVenues(kv: KVNamespace): Promise<Venue[]> {
  const raw = await kv.get(VENUES_KEY);
  if (!raw) {
    return seedVenues as Venue[];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Venue[]) : (seedVenues as Venue[]);
  } catch {
    return seedVenues as Venue[];
  }
}

async function readPending(kv: KVNamespace): Promise<PendingSubmission[]> {
  const raw = await kv.get(PENDING_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingSubmission[]) : [];
  } catch {
    return [];
  }
}

function upsertVenue(list: Venue[], incoming: Venue): Venue[] {
  const idx = list.findIndex((v) => v.id === incoming.id);
  if (idx >= 0) {
    const copy = [...list];
    copy[idx] = incoming;
    return copy;
  }
  return [incoming, ...list];
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    if (!env.DNDTH_KV) {
      return json(
        {
          error: 'KV_NOT_BOUND',
          message:
            'ยังไม่ได้ผูก KV Binding ชื่อ DNDTH_KV ใน Cloudflare Dashboard (Settings -> Bindings)',
        },
        503,
      );
    }

    const kv = env.DNDTH_KV;

    // GET /api/venues — public live venues + pending badge count
    if (url.pathname === '/api/venues' && request.method === 'GET') {
      const [venues, pending] = await Promise.all([readVenues(kv), readPending(kv)]);
      return json({
        venues,
        pendingCount: pending.length,
        storage: 'kv',
      });
    }

    // POST /api/submissions — public visitor add/edit request (goes to pending queue)
    if (url.pathname === '/api/submissions' && request.method === 'POST') {
      try {
        const body = (await request.json()) as {
          venue?: Venue;
          action?: 'create' | 'edit';
          submittedBy?: string;
        };

        if (!body.venue || !body.venue.name) {
          return json({ error: 'INVALID_PAYLOAD', message: 'ข้อมูลร้านไม่ครบถ้วน' }, 400);
        }

        const item: PendingSubmission = {
          submissionId: `sub-${Date.now().toString(36)}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          action: body.action === 'edit' ? 'edit' : 'create',
          submittedAt: new Date().toISOString(),
          submittedBy: body.submittedBy?.trim() || undefined,
          venue: body.venue,
        };

        const current = await readPending(kv);
        const updated = [item, ...current];
        await kv.put(PENDING_KEY, JSON.stringify(updated));

        return json({ ok: true, submission: item, pendingCount: updated.length }, 201);
      } catch {
        return json({ error: 'BAD_JSON', message: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
      }
    }

    // POST /api/admin/verify — verify admin PIN
    if (url.pathname === '/api/admin/verify' && request.method === 'POST') {
      if (!isAuthorized(request, env)) {
        return json({ error: 'UNAUTHORIZED', message: 'รหัส PIN ไม่ถูกต้อง' }, 401);
      }
      const pending = await readPending(kv);
      return json({ ok: true, pending });
    }

    // All /api/admin/* routes below require valid X-Admin-Pin
    if (url.pathname.startsWith('/api/admin/')) {
      if (!isAuthorized(request, env)) {
        return json({ error: 'UNAUTHORIZED', message: 'รหัส PIN ไม่ถูกต้อง' }, 401);
      }

      // GET /api/admin/pending
      if (url.pathname === '/api/admin/pending' && request.method === 'GET') {
        const pending = await readPending(kv);
        return json({ pending });
      }

      // POST /api/admin/approve
      if (url.pathname === '/api/admin/approve' && request.method === 'POST') {
        const body = (await request.json()) as { submissionId?: string };
        const pending = await readPending(kv);
        const target = pending.find((p) => p.submissionId === body.submissionId);
        if (!target) {
          return json({ error: 'NOT_FOUND', message: 'ไม่พบคำขอนี้แล้ว' }, 404);
        }

        const venues = await readVenues(kv);
        const nextVenues = upsertVenue(venues, target.venue);
        const nextPending = pending.filter((p) => p.submissionId !== target.submissionId);

        await Promise.all([
          kv.put(VENUES_KEY, JSON.stringify(nextVenues)),
          kv.put(PENDING_KEY, JSON.stringify(nextPending)),
        ]);

        return json({
          ok: true,
          approvedVenue: target.venue,
          venues: nextVenues,
          pending: nextPending,
        });
      }

      // POST /api/admin/reject
      if (url.pathname === '/api/admin/reject' && request.method === 'POST') {
        const body = (await request.json()) as { submissionId?: string };
        const pending = await readPending(kv);
        const nextPending = pending.filter((p) => p.submissionId !== body.submissionId);
        await kv.put(PENDING_KEY, JSON.stringify(nextPending));
        return json({ ok: true, pending: nextPending });
      }

      // POST /api/admin/venues — direct admin save/edit
      if (url.pathname === '/api/admin/venues' && request.method === 'POST') {
        const body = (await request.json()) as { venue?: Venue };
        if (!body.venue || !body.venue.name) {
          return json({ error: 'INVALID_PAYLOAD', message: 'ข้อมูลร้านไม่ครบถ้วน' }, 400);
        }
        const venues = await readVenues(kv);
        const nextVenues = upsertVenue(venues, body.venue);
        await kv.put(VENUES_KEY, JSON.stringify(nextVenues));
        return json({ ok: true, venues: nextVenues, venue: body.venue });
      }

      // POST /api/admin/import — bulk import / sync seed venues into KV
      if (url.pathname === '/api/admin/import' && request.method === 'POST') {
        const body = (await request.json()) as { venues?: Venue[] };
        if (!Array.isArray(body.venues) || body.venues.length === 0) {
          return json({ error: 'INVALID_PAYLOAD', message: 'ไม่มีข้อมูลร้านสำหรับนำเข้า' }, 400);
        }
        let nextVenues = await readVenues(kv);
        let importedCount = 0;
        for (const item of body.venues) {
          if (item && item.id && item.name) {
            nextVenues = upsertVenue(nextVenues, item);
            importedCount += 1;
          }
        }
        await kv.put(VENUES_KEY, JSON.stringify(nextVenues));
        return json({ ok: true, venues: nextVenues, importedCount });
      }

      // DELETE /api/admin/venues/:id — direct admin delete
      if (url.pathname.startsWith('/api/admin/venues/') && request.method === 'DELETE') {
        const id = decodeURIComponent(url.pathname.slice('/api/admin/venues/'.length));
        const venues = await readVenues(kv);
        const nextVenues = venues.filter((v) => v.id !== id);
        await kv.put(VENUES_KEY, JSON.stringify(nextVenues));
        return json({ ok: true, venues: nextVenues });
      }
    }

    return json({ error: 'NOT_FOUND' }, 404);
  },
};
