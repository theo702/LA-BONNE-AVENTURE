// GET  /api/admin/calendar → état temps réel (résas directes, blocages, Airbnb).
// POST /api/admin/calendar → actions : block | unblock (1 date ou plage).
import { loadSettings } from '../../_lib/pricing.js';
import {
  listCalendarBookings, listBlocks, blockDate, unblockDate, blockRange, unblockRange,
  ensurePricingSchema, listExternalNights,
} from '../../_lib/db.js';
import { fetchExternalRanges } from '../../_lib/ical.js';

const isDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);

export async function onRequestGet({ env }) {
  const s = await loadSettings(env);
  let bookings = [], blocks = [], external = [];
  try {
    [bookings, blocks, external] = await Promise.all([
      listCalendarBookings(env), listBlocks(env),
      fetchExternalRanges(env, { bypassCache: true }).catch(() => []),  // admin : toujours relu en direct
    ]);
  } catch (e) { /* on ne casse pas le calendrier si une source échoue */ }

  await ensurePricingSchema(env).catch(() => {});
  const pastNights = await listExternalNights(env, new Date().toISOString().slice(0, 8) + '01');

  return Response.json({
    ok: true,
    pastNights,
    minNights: s.min_nights,
    currency: s.currency,
    bookings: bookings.map((b) => ({ id: b.id, from: b.checkin, to: b.checkout, guest: b.guest_name, status: b.status })),
    blocks: (blocks || []).map((b) => ({ id: b.id, from: b.date_from, to: b.date_to, label: b.label || null })),
    external: (external || []).map((r) => ({ from: r.from, to: r.to, blocked: !!r.blocked })),
  }, { headers: { 'cache-control': 'no-store' } });
}

export async function onRequestPost({ env, request }) {
  const b = await request.json().catch(() => ({}));
  const action = (b.action || '').toString();
  const date = (b.date || '').toString();
  const dateFrom = (b.date_from || date || '').toString();
  const dateTo = (b.date_to || date || '').toString(); // dernier jour INCLUS

  if (!isDate(dateFrom) || !isDate(dateTo)) {
    return Response.json({ ok: false, message: 'Date invalide.' }, { status: 400 });
  }
  if (dateTo < dateFrom) {
    return Response.json({ ok: false, message: 'La fin doit être après le début.' }, { status: 400 });
  }

  const multi = dateFrom !== dateTo;
  if (action === 'block') {
    if (multi) await blockRange(env, dateFrom, dateTo, b.label);
    else await blockDate(env, dateFrom, b.label);
    return Response.json({ ok: true });
  }
  if (action === 'unblock') {
    if (multi) await unblockRange(env, dateFrom, dateTo);
    else await unblockDate(env, dateFrom);
    return Response.json({ ok: true });
  }
  return Response.json({ ok: false, message: 'Action inconnue.' }, { status: 400 });
}
