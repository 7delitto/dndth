import seedVenues from '../src/data/venues.json';
import type { Venue } from '../src/types/venue';

interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

interface Env {
  ASSETS: AssetsFetcher;
  DNDTH_KV?: KVNamespace;
  ADMIN_PIN?: string;
  NOTIFY_WEBHOOK_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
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
const WEBHOOK_KEY = 'admin_webhook_v1';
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

async function sendAdminNotification(
  env: Env,
  kv: KVNamespace,
  item: PendingSubmission,
  pendingCount: number,
  siteOrigin: string,
): Promise<{ sent: boolean; status?: number; error?: string }> {
  const isEdit = item.action === 'edit';
  const title = isEdit ? '✏️ คำขอแก้ไขข้อมูลร้าน (DND-TH)' : '🆕 คำขอเพิ่มร้านใหม่ (DND-TH)';
  const location = [item.venue.district, item.venue.province].filter(Boolean).join(' · ');
  const systems = item.venue.systems?.slice(0, 5).join(', ') || '-';
  const sender = item.submittedBy || 'ไม่ระบุ';
  const summaryLines = [
    `${title}`,
    `ร้าน: ${item.venue.name}`,
    `พื้นที่: ${location || '-'}`,
    `ระบบเกม: ${systems}`,
    `ผู้ส่ง: ${sender}`,
    `รออนุมัติทั้งหมด: ${pendingCount} รายการ`,
    `เปิดหน้าเว็บเพื่ออนุมัติ: ${siteOrigin}`,
  ];
  const plainText = summaryLines.join('\n');

  const kvWebhook = (await kv.get(WEBHOOK_KEY))?.trim();
  const webhookUrl = env.NOTIFY_WEBHOOK_URL?.trim() || kvWebhook;
  const tgToken = env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = env.TELEGRAM_CHAT_ID?.trim();

  if (!webhookUrl && !(tgToken && tgChatId)) {
    return { sent: false, error: 'NO_WEBHOOK_CONFIGURED' };
  }

  let lastStatus: number | undefined;
  let lastError: string | undefined;

  if (webhookUrl) {
    try {
      const lower = webhookUrl.toLowerCase();
      let res: Response;
      if (lower.includes('discord.com/api/webhooks') || lower.includes('discordapp.com/api/webhooks')) {
        const discordPayload = JSON.stringify({
          content: `${title} — **${item.venue.name}**`,
          embeds: [
            {
              title: item.venue.name,
              url: siteOrigin,
              color: isEdit ? 0xf2c679 : 0xd98a1c,
              fields: [
                { name: 'ประเภท', value: isEdit ? 'แก้ไขข้อมูลร้าน' : 'เพิ่มร้านใหม่', inline: true },
                { name: 'พื้นที่', value: location || '-', inline: true },
                { name: 'ผู้ส่งข้อมูล', value: sender, inline: true },
                { name: 'ระบบเกม', value: systems, inline: false },
                { name: 'คิวรออนุมัติ', value: `${pendingCount} รายการ`, inline: true },
              ],
              footer: { text: `กดเข้า ${siteOrigin} แล้วเปิดเมนูแอดมินเพื่ออนุมัติ` },
            },
          ],
        });
        const discordHeaders = {
          'Content-Type': 'application/json',
          'User-Agent': 'DND-TH-Notifier/1.0',
        };
        res = await fetch(webhookUrl, {
          method: 'POST',
          headers: discordHeaders,
          body: discordPayload,
        });
        // Fallback if Cloudflare edge hits 530/1016 routing to discord.com
        if (res.status === 530 || res.status === 521 || res.status === 522) {
          const altUrl = webhookUrl.replace('https://discord.com/', 'https://discordapp.com/');
          if (altUrl !== webhookUrl) {
            res = await fetch(altUrl, {
              method: 'POST',
              headers: discordHeaders,
              body: discordPayload,
            });
          }
        }
      } else if (lower.includes('ntfy.sh/')) {
        res = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            Title: isEdit ? `Edit: ${item.venue.name}` : `New Venue: ${item.venue.name}`,
            Priority: 'high',
            Click: siteOrigin,
          },
          body: plainText,
        });
      } else {
        res = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'DND-TH-Notifier/1.0',
          },
          body: JSON.stringify({
            text: plainText,
            action: item.action,
            pendingCount,
            venue: {
              id: item.venue.id,
              name: item.venue.name,
              province: item.venue.province,
              district: item.venue.district,
            },
          }),
        });
      }
      lastStatus = res.status;
      if (!res.ok) {
        lastError = (await res.text().catch(() => '')).slice(0, 180) || `HTTP ${res.status}`;
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'WEBHOOK_FETCH_ERROR';
    }
  }

  if (tgToken && tgChatId) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: plainText,
        }),
      });
      lastStatus = res.status;
      if (!res.ok) {
        lastError = (await res.text().catch(() => '')).slice(0, 180) || `HTTP ${res.status}`;
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'TELEGRAM_FETCH_ERROR';
    }
  }

  return {
    sent: !lastError,
    status: lastStatus,
    error: lastError,
  };
}

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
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

        await sendAdminNotification(env, kv, item, updated.length, url.origin);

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

      // GET /api/admin/webhook — check if webhook is configured
      if (url.pathname === '/api/admin/webhook' && request.method === 'GET') {
        const kvWebhook = (await kv.get(WEBHOOK_KEY))?.trim();
        const activeUrl = env.NOTIFY_WEBHOOK_URL?.trim() || kvWebhook || '';
        return json({
          configured: Boolean(activeUrl),
          source: env.NOTIFY_WEBHOOK_URL?.trim() ? 'env' : kvWebhook ? 'kv' : 'none',
        });
      }

      // POST /api/admin/webhook — save webhook URL in KV (private, admin-only)
      if (url.pathname === '/api/admin/webhook' && request.method === 'POST') {
        const body = (await request.json()) as { webhookUrl?: string };
        const nextUrl = (body.webhookUrl ?? '').trim();
        await kv.put(WEBHOOK_KEY, nextUrl);
        return json({ ok: true, configured: Boolean(nextUrl) });
      }

      // POST /api/admin/test-notify — send a test notification to verify webhook
      if (url.pathname === '/api/admin/test-notify' && request.method === 'POST') {
        const pending = await readPending(kv);
        const testItem: PendingSubmission = {
          submissionId: 'test-notify',
          action: 'create',
          submittedAt: new Date().toISOString(),
          submittedBy: 'แอดมิน (ทดสอบระบบแจ้งเตือน)',
          venue: {
            id: 'test-venue',
            name: 'ทดสอบระบบแจ้งเตือน DND-TH',
            province: 'กรุงเทพมหานคร',
            district: 'ทดสอบการเชื่อมต่อ Discord',
            lat: 13.7367,
            lng: 100.5631,
            has_gm: true,
            private_room: false,
            systems: ['D&D 5e'],
            price_range: '-',
            transit_parking: '-',
            google_maps_url: url.origin,
            facebook_url: '',
            last_verified: '2026-12',
            status: 'active',
          },
        };
        const result = await sendAdminNotification(env, kv, testItem, pending.length, url.origin);
        return json({ ok: result.sent, ...result });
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
