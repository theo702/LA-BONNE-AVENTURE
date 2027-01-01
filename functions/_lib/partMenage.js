// Part de Morgane sur les extras : 35 % du prix des arrivées anticipées et départs tardifs.
// Le ménage supplémentaire (pack hebdo) n'y est pas : il est payé directement.
import { listExtraOrders } from './db.js';
import { loadAddonPrices } from './addons.js';

export const SHARE_PCT = 35;
export const SHARE_FROM = '2027-01-01'; // avant cette date : ancien accord, rien n'est compté
const KINDS = ['early_checkin', 'late_checkout'];
export const shareOf = (cents) => Math.round((cents || 0) * SHARE_PCT / 100);

// Une ligne « commande » ne garde que son état (fait / payé) ; une ligne « m… » est saisie à la main.
export async function ensureShareSchema(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS cleaner_share (
    id TEXT PRIMARY KEY, service_date TEXT, kind TEXT, guest TEXT, amount_cents INTEGER,
    done INTEGER NOT NULL DEFAULT 1, paid_at TEXT, paid_cents INTEGER, created_at TEXT NOT NULL)`).run();
}

async function cancelledBookings(env) {
  try {
    const { results } = await env.DB.prepare(`SELECT id FROM bookings WHERE status = 'cancelled'`).all();
    return new Set((results || []).map((r) => r.id));
  } catch (e) { return new Set(); }
}

export async function listShares(env, today) {
  await ensureShareSchema(env);
  const [orders, prices, cancelled, saved] = await Promise.all([
    listExtraOrders(env, 1000), loadAddonPrices(env), cancelledBookings(env),
    env.DB.prepare(`SELECT * FROM cleaner_share`).all().then((r) => r.results || []),
  ]);
  const state = new Map(saved.map((r) => [r.id, r]));

  // Une demande « les deux » = deux lignes en base, une seule ici.
  const groups = new Map();
  for (const o of orders) {
    if (o.status !== 'confirmed' || !KINDS.includes(o.kind) || !o.service_date) continue;
    if (o.group_id && cancelled.has(o.group_id)) continue;
    const k = o.group_id || o.id;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(o);
  }
  const lines = [];
  for (const [id, list] of groups) {
    const early = list.some((o) => o.kind === 'early_checkin');
    const late = list.some((o) => o.kind === 'late_checkout');
    const kind = early && late ? 'both' : early ? 'early_checkin' : 'late_checkout';
    let amount = list.reduce((n, o) => n + (o.amount_cents || 0), 0);
    // Option payée avec le séjour : le prix n'est pas détaillé, on prend le tarif actuel.
    const withStay = !amount && list.some((o) => /avec le s[ée]jour/i.test(o.title || ''));
    if (withStay) amount = (kind === 'both' ? prices.both : early ? prices.early : prices.late) || 0;
    if (!amount) continue;
    lines.push({ id, kind, amount, withStay, manual: false, guest: list[0].guest_name || '', date: list.map((o) => o.service_date).sort().pop() });
  }
  for (const r of saved) {
    if (r.service_date) lines.push({ id: r.id, kind: r.kind, amount: r.amount_cents || 0, withStay: false, manual: true, guest: r.guest || '', date: r.service_date });
  }
  return lines.filter((l) => l.date >= SHARE_FROM).map((l) => {
    const s = state.get(l.id);
    const done = s ? !!s.done : true;
    const paid = !!(s && s.paid_at);
    return { ...l, done, paid, paidAt: paid ? s.paid_at : null, share: paid ? s.paid_cents : shareOf(l.amount), upcoming: l.date > today };
  }).sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function addShare(env, o) {
  await ensureShareSchema(env);
  await env.DB.prepare(`INSERT INTO cleaner_share (id, service_date, kind, guest, amount_cents, created_at) VALUES (?1,?2,?3,?4,?5,?6)`)
    .bind('m' + crypto.randomUUID(), o.date, o.kind, o.guest, o.amount, new Date().toISOString()).run();
}
export async function setShareDone(env, id, done) {
  await env.DB.prepare(`INSERT INTO cleaner_share (id, done, created_at) VALUES (?1,?2,?3)
    ON CONFLICT(id) DO UPDATE SET done = ?2`).bind(id, done ? 1 : 0, new Date().toISOString()).run();
}
export async function setSharePaid(env, id, paidCents) {
  const now = new Date().toISOString();
  const at = paidCents == null ? null : now;
  await env.DB.prepare(`INSERT INTO cleaner_share (id, paid_at, paid_cents, created_at) VALUES (?1,?2,?3,?4)
    ON CONFLICT(id) DO UPDATE SET paid_at = ?2, paid_cents = ?3`).bind(id, at, paidCents, now).run();
}
export async function deleteShare(env, id) {
  await env.DB.prepare(`DELETE FROM cleaner_share WHERE id = ?1 AND service_date IS NOT NULL AND paid_at IS NULL`).bind(id).run();
}
