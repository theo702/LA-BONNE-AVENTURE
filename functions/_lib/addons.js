// Options cochées pendant la réservation : arrivée à 12 h, départ à 14 h, ménage + linge hebdo.
// Prix = ceux de l'admin (table extras + promos). Tout est recalculé et revérifié ici, côté serveur.
import { listExtras, listExtraPromotions } from './db.js';
import { extraAvailable } from './extraAvail.js';
import { weeklyPackQuote, WEEKLY_MIN_NIGHTS } from './weeklyPack.js';

// Prix des horaires flexibles : { early, late, both } en centimes (null = option désactivée).
export async function loadAddonPrices(env) {
  let extras = []; let promos = [];
  try { extras = await listExtras(env, true); } catch (e) { return { early: null, late: null, both: null, weekly: null }; }
  try { promos = await listExtraPromotions(env, { liveOnly: true }); } catch (e) { promos = []; }
  const price = (kind) => {
    const x = extras.find((e) => e.kind === kind);
    if (!x) return null;
    const p = promos.find((q) => q.kind === 'percent' && Number(q.percent) > 0 && ((q.target || 'all') === 'all' || q.target === kind));
    const pct = p ? Math.max(0, Math.min(100, Number(p.percent) || 0)) : 0;
    return Math.max(0, Math.round(x.price_cents * (100 - pct) / 100));
  };
  const early = price('early_checkin'); const late = price('late_checkout');
  let both = early != null && late != null ? early + late : null;
  if (both != null) {
    const duo = price('both');
    if (duo != null) both = Math.min(both, duo);
    const pack = promos.find((q) => q.kind === 'pack_flex');
    if (pack) both = Math.min(both, Math.max(0, Math.round(Number(pack.pack_price_cents) || 1500)));
  }
  return { early, late, both, weekly: price('weekly') };
}

// Quelqu'un part-il le matin de l'arrivée ? Quelqu'un arrive-t-il le jour du départ ?
// Si oui, le ménage n'a pas le temps : l'option n'est pas proposée. Les dates simplement
// fermées par l'hôte (« Not available », blocage manuel) ne comptent pas.
export async function addonAvailability(env, checkin, checkout, ranges) {
  const stays = (ranges || []).filter((r) => r && !r.blocked && r.source !== 'manual');
  const out = { early: true, late: true };
  if (stays.some((r) => r.to === checkin)) out.early = false;
  else out.early = (await extraAvailable(env, 'early_checkin', checkin)).available;
  if (stays.some((r) => r.from === checkout)) out.late = false;
  else out.late = (await extraAvailable(env, 'late_checkout', checkout)).available;
  return out;
}

// Ajoute les options au devis. want = { early, late, weekly } (cases cochées).
export function applyAddons(quote, want, prices, avail) {
  const early = !!want.early && avail.early && prices.early != null;
  const late = !!want.late && avail.late && prices.late != null;
  const sum = (e, l) => (e && l ? prices.both : e ? prices.early : l ? prices.late : 0) || 0;
  const w = prices.weekly != null && quote.nights >= WEEKLY_MIN_NIGHTS ? weeklyPackQuote(quote.checkin, quote.checkout, prices.weekly) : null;
  const weekly = !!want.weekly && !!(w && w.ok);

  const lines = quote.lines.slice();
  const flex = sum(early, late);
  if (early && late) lines.push({ key: 'bw.opt.both', label: 'Arrivée dès 12 h et départ jusqu’à 14 h', cents: flex });
  else if (early) lines.push({ key: 'bw.opt.lineEarly', label: 'Arrivée dès 12 h', cents: flex });
  else if (late) lines.push({ key: 'bw.opt.lineLate', label: 'Départ jusqu’à 14 h', cents: flex });
  if (weekly) lines.push({ key: 'bw.opt.weekly', label: `Ménage + linge × ${w.weeks} semaine${w.weeks > 1 ? 's' : ''}`, cents: w.amount_cents });
  const addonsCents = flex + (weekly ? w.amount_cents : 0);

  return {
    ...quote, lines, early, late, weekly, addonsCents,
    totalCents: quote.totalCents + addonsCents,
    // prix affiché à côté de chaque case : la seconde coûte moins (les deux ensemble = prix duo)
    options: {
      early: prices.early == null ? null : { available: avail.early, cents: late && !early ? prices.both - prices.late : prices.early },
      late: prices.late == null ? null : { available: avail.late, cents: early ? prices.both - prices.early : prices.late },
      weekly: w && w.ok ? { available: true, cents: w.amount_cents, weeks: w.weeks, unit_cents: w.unit_cents } : null,
    },
  };
}

// Lignes à enregistrer avec la réservation (montant 0 : déjà compté dans le total du séjour).
export function addonOrders(quote) {
  const list = [];
  if (quote.early) list.push({ kind: 'early_checkin', service_date: quote.checkin, title: 'Arrivée anticipée (payée avec le séjour)' });
  if (quote.late) list.push({ kind: 'late_checkout', service_date: quote.checkout, title: 'Départ tardif (payé avec le séjour)' });
  if (quote.weekly) list.push({ kind: 'weekly', service_date: quote.checkin, title: `Pack curiste × ${quote.options.weekly.weeks} sem. (payé avec le séjour)` });
  return list;
}
