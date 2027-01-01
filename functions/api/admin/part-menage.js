// GET/POST /api/admin/part-menage — ce que je dois à Morgane sur les extras (35 %).
import { ensurePricingSchema } from '../../_lib/db.js';
import { listShares, addShare, setShareDone, setSharePaid, deleteShare, SHARE_PCT, SHARE_FROM } from '../../_lib/partMenage.js';

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
const bad = (message) => Response.json({ ok: false, message }, { status: 400 });

async function state(env) {
  const lines = await listShares(env, today());
  const due = lines.filter((l) => l.done && !l.paid && !l.upcoming);
  return { ok: true, pct: SHARE_PCT, from: SHARE_FROM, lines, due_cents: due.reduce((n, l) => n + l.share, 0), due_count: due.length };
}

export async function onRequestGet({ env }) {
  await ensurePricingSchema(env);
  return Response.json(await state(env), { headers: { 'cache-control': 'no-store' } });
}

export async function onRequestPost({ env, request }) {
  await ensurePricingSchema(env);
  const b = await request.json().catch(() => ({}));
  if (b.action === 'add') {
    const date = String(b.date || '');
    const amount = Math.round(Number(b.amount_cents) || 0);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return bad('Date invalide.');
    if (date < SHARE_FROM) return bad('Le calcul commence le 1er janvier 2027.');
    if (!['early_checkin', 'late_checkout', 'both'].includes(b.kind)) return bad('Type invalide.');
    if (amount <= 0 || amount > 50000) return bad('Prix invalide.');
    await addShare(env, { date, amount, kind: b.kind, guest: String(b.guest || '').trim().slice(0, 60) });
    return Response.json(await state(env));
  }
  const lines = await listShares(env, today());
  if (b.action === 'pay') {
    // Seulement les lignes que l'hôte avait sous les yeux, et réellement dues.
    const ids = new Set(Array.isArray(b.ids) ? b.ids.map(String) : []);
    for (const l of lines) if (ids.has(l.id) && l.done && !l.paid && !l.upcoming) await setSharePaid(env, l.id, l.share);
    return Response.json(await state(env));
  }
  const line = lines.find((l) => l.id === String(b.id || ''));
  if (!line) return bad('Ligne introuvable.');
  if (b.action === 'unpay') await setSharePaid(env, line.id, null);
  else if (b.action === 'done' && !line.paid) await setShareDone(env, line.id, !!b.done);
  else if (b.action === 'delete' && line.manual && !line.paid) await deleteShare(env, line.id);
  else return bad('Action impossible.');
  return Response.json(await state(env));
}
