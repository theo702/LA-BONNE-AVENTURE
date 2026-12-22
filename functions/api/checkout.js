// POST /api/checkout — re-synchro live, blocage temporaire, session de paiement Stripe.
import { loadSettings, validatePromo, computeQuote, loadEventRates } from '../_lib/pricing.js';
import { fetchExternalRanges } from '../_lib/ical.js';
import { getBusyRanges, overlaps, createPendingBooking, attachSession, createExtraOrder } from '../_lib/db.js';
import { loadAddonPrices, addonAvailability, applyAddons, addonOrders } from '../_lib/addons.js';
import { stripeSecret, stripeRequest } from '../_lib/stripe.js';

function isEmail(s) { return typeof s === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }

export async function onRequestPost(context) {
  try {
    return await handleCheckout(context);
  } catch (e) {
    return Response.json({
      ok: false,
      error: 'server',
      message: 'Erreur serveur : ' + (e && e.message ? e.message : String(e)),
    }, { status: 500 });
  }
}

async function handleCheckout({ env, request }) {
  const body = await request.json().catch(() => ({}));
  const settings = await loadSettings(env);

  const nights = (body.checkin && body.checkout)
    ? Math.round((Date.parse(body.checkout) - Date.parse(body.checkin)) / 86400000)
    : 0;
  const promoRes = await validatePromo(env, body.promo, { nights, checkin: body.checkin, checkout: body.checkout });
  if (!promoRes.ok) return Response.json({ ok: false, error: 'promo', message: promoRes.message }, { status: 400 });

  const base = computeQuote(body, { settings, promo: promoRes.promo, eventRates: await loadEventRates(env) });
  if (!base.ok) return Response.json(base, { status: 400 });

  const name = (body.name || '').toString().trim();
  const email = (body.email || '').toString().trim();
  const phone = (body.phone || '').toString().trim();
  if (!name) return Response.json({ ok: false, error: 'name', message: 'Nom requis.' }, { status: 400 });
  if (!isEmail(email)) return Response.json({ ok: false, error: 'email', message: 'Email invalide.' }, { status: 400 });

  if (!stripeSecret(env)) {
    return Response.json({ ok: false, error: 'config', message: 'Paiement non configuré.' }, { status: 500 });
  }

  // Garde-fou anti double-résa : re-synchro LIVE d'Airbnb + réservations en base.
  const [external, busy] = await Promise.all([
    fetchExternalRanges(env, { bypassCache: true }),
    getBusyRanges(env),
  ]);
  const conflict = [...external, ...busy].some((r) => overlaps(base.checkin, base.checkout, r.from, r.to));
  if (conflict) {
    return Response.json({ ok: false, error: 'unavailable', message: 'Ces dates viennent d’être réservées ailleurs.' }, { status: 409 });
  }

  // Options cochées : revérifiées avec le planning à jour. Jamais de surprise au paiement.
  const [prices, avail] = await Promise.all([
    loadAddonPrices(env), addonAvailability(env, base.checkin, base.checkout, [...external, ...busy]),
  ]);
  const quote = applyAddons(base, body, prices, avail);
  if ((body.early && !quote.early) || (body.late && !quote.late) || (body.weekly && !quote.weekly)) {
    return Response.json({
      ok: false, error: 'options',
      message: 'Un des horaires choisis n’est plus possible ce jour-là. Vérifiez le total avant de payer.',
    }, { status: 409 });
  }

  // Blocage temporaire (hold 3 h) — après quoi le calendrier se libère,
  // mais le séjour reste visible dans Mon espace jusqu’à paiement ou J-1.
  const { id } = await createPendingBooking(env, {
    checkin: quote.checkin, checkout: quote.checkout, nights: quote.nights,
    name, email, phone, guests: quote.guests, dog: quote.dog ? 1 : 0,
    amountCents: quote.totalCents, taxeCents: quote.taxeCents,
    discountCents: quote.discountCents, promoCode: quote.promoCode, currency: quote.currency,
  });

  for (const o of addonOrders(quote)) {
    await createExtraOrder(env, { ...o, extra_id: null, amount_cents: 0, currency: quote.currency, guest_name: name, email, status: 'panier', group_id: id });
  }

  // Session Stripe Checkout.
  const origin = env.SITE_URL || new URL(request.url).origin;
  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('success_url', `${origin}/?reservation=confirmee&session_id={CHECKOUT_SESSION_ID}`);
  form.set('cancel_url', `${origin}/?reservation=annulee`);
  form.set('customer_email', email);
  form.set('client_reference_id', id);
  form.set('metadata[booking_id]', id);
  form.set('payment_intent_data[metadata][booking_id]', id);
  // Empreinte bancaire (caution) : enregistre la carte du voyageur pour un éventuel
  // débit off-session (dégât), sans rien prélever de plus que le séjour.
  if ((settings.caution_cents || 0) > 0) {
    form.set('customer_creation', 'always');
    form.set('payment_intent_data[setup_future_usage]', 'off_session');
  }
  form.set('line_items[0][quantity]', '1');
  form.set('line_items[0][price_data][currency]', quote.currency);
  form.set('line_items[0][price_data][unit_amount]', String(quote.totalCents));
  form.set('line_items[0][price_data][product_data][name]', 'Séjour · La Bonne Aventure');
  form.set('line_items[0][price_data][product_data][description]',
    `${quote.checkin} → ${quote.checkout} · ${quote.nights} nuits · ménage inclus${quote.early ? ' · arrivée dès 12 h' : ''}${quote.late ? ' · départ jusqu’à 14 h' : ''}${quote.weekly ? ' · ménage + linge chaque semaine' : ''}`);
  form.set('expires_at', String(Math.floor(Date.now() / 1000) + 3 * 60 * 60));

  const stripe = await stripeRequest(env, '/v1/checkout/sessions', { method: 'POST', body: form });
  if (!stripe.ok) {
    return Response.json({
      ok: false,
      error: 'stripe',
      message: stripe.message || 'Impossible de créer le paiement.',
    }, { status: 502 });
  }

  const session = stripe.data;
  await attachSession(env, id, session.id);
  return Response.json({ ok: true, url: session.url });
}
