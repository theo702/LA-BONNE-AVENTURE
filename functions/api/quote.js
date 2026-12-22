// POST /api/quote — valide les dates + code promo et calcule le prix (contrôle serveur).
import { loadSettings, validatePromo, computeQuote, loadEventRates } from '../_lib/pricing.js';
import { fetchExternalRanges } from '../_lib/ical.js';
import { getBusyRanges, overlaps } from '../_lib/db.js';
import { loadAddonPrices, addonAvailability, applyAddons } from '../_lib/addons.js';
import { clientIp, isLimited, hit, tooMany } from '../_lib/ratelimit.js';

export async function onRequestPost({ env, request }) {
  const body = await request.json().catch(() => ({}));
  const settings = await loadSettings(env);

  const nights = (body.checkin && body.checkout)
    ? Math.round((Date.parse(body.checkout) - Date.parse(body.checkin)) / 86400000)
    : 0;
  // Anti « devinette » de codes promo : 15 codes faux par heure et par IP.
  const kPromo = 'promo:ip:' + clientIp(request);
  if (body.promo && String(body.promo).trim() && await isLimited(env, [[kPromo, 15]])) {
    return tooMany('Trop d’essais de code promo. Réessayez plus tard.');
  }
  const promoRes = await validatePromo(env, body.promo, { nights, checkin: body.checkin, checkout: body.checkout });
  if (!promoRes.ok) {
    await hit(env, [[kPromo, 60 * 60]]);
    return Response.json({ ok: false, error: 'promo', message: promoRes.message }, { status: 400 });
  }

  const quote = computeQuote(body, { settings, promo: promoRes.promo, eventRates: await loadEventRates(env) });
  if (!quote.ok) return Response.json(quote, { status: 400 });

  // Disponibilité (cache 30 min — suffisant pour un devis, revérifié au paiement).
  let blocked = [];
  try {
    const [external, busy] = await Promise.all([fetchExternalRanges(env, {}), getBusyRanges(env)]);
    blocked = [...external, ...busy];
  } catch (err) { blocked = []; }
  const conflict = blocked.some((r) => overlaps(quote.checkin, quote.checkout, r.from, r.to));
  if (conflict) {
    return Response.json({ ok: false, error: 'unavailable', message: 'Ces dates ne sont plus disponibles.' }, { status: 409 });
  }

  // Options (arrivée 12 h, départ 14 h, ménage hebdo) : prix de l'admin + planning du jour.
  const [prices, avail] = await Promise.all([loadAddonPrices(env), addonAvailability(env, quote.checkin, quote.checkout, blocked)]);
  return Response.json(applyAddons(quote, body, prices, avail), { headers: { 'cache-control': 'no-store' } });
}
