// Accès à la base D1 (réservations).

// Deux plages [aFrom,aTo) et [bFrom,bTo) se chevauchent-elles ? (dates 'YYYY-MM-DD')
export function overlaps(aFrom, aTo, bFrom, bTo) {
  return aFrom < bTo && bFrom < aTo;
}

// Plages occupées : réservations (confirmées + holds valides) + blocages manuels.
export async function getBusyRanges(env, opts = {}) {
  if (!env || !env.DB) return [];
  const nowIso = new Date().toISOString();
  const exceptId = opts.exceptId || null;
  let results = [];
  try {
    if (exceptId) {
      ({ results } = await env.DB.prepare(
        `SELECT checkin, checkout FROM bookings
          WHERE id != ?2
            AND (status = 'confirmed'
             OR (status = 'pending' AND hold_expires_at > ?1))`
      ).bind(nowIso, exceptId).all());
    } else {
      ({ results } = await env.DB.prepare(
        `SELECT checkin, checkout FROM bookings
          WHERE status = 'confirmed'
             OR (status = 'pending' AND hold_expires_at > ?1)`
      ).bind(nowIso).all());
    }
  } catch (e) {
    try {
      ({ results } = await env.DB.prepare(
        `SELECT checkin, checkout FROM bookings WHERE status = 'confirmed'`
      ).all());
    } catch (e2) { results = []; }
  }
  const ranges = (results || []).map((r) => ({ from: r.checkin, to: r.checkout, source: 'direct' }));
  try {
    const blocks = await env.DB.prepare(`SELECT date_from, date_to FROM manual_blocks`).all();
    for (const b of blocks.results || []) ranges.push({ from: b.date_from, to: b.date_to, source: 'manual' });
  } catch (e) { /* table absente en dev */ }
  return ranges;
}

// ---------- Blocages manuels ----------
export async function listBlocks(env) {
  const { results } = await env.DB.prepare(`SELECT * FROM manual_blocks ORDER BY date_from`).all();
  return results || [];
}
export async function createBlock(env, b) {
  await env.DB.prepare(
    `INSERT INTO manual_blocks (date_from, date_to, label, created_at) VALUES (?1,?2,?3,?4)`
  ).bind(b.date_from, b.date_to, b.label || null, new Date().toISOString()).run();
}
export async function deleteBlock(env, id) {
  await env.DB.prepare(`DELETE FROM manual_blocks WHERE id = ?1`).bind(id).run();
}

// ---------- Extras (catalogue) ----------
export async function listExtras(env, activeOnly = false) {
  const sql = `SELECT * FROM extras ${activeOnly ? 'WHERE active = 1' : ''} ORDER BY position, id`;
  const { results } = await env.DB.prepare(sql).all();
  return results || [];
}
export async function getExtra(env, id) {
  return env.DB.prepare(`SELECT * FROM extras WHERE id = ?1`).bind(id).first();
}
export async function createExtra(env, e) {
  await env.DB.prepare(
    `INSERT INTO extras (title, description, condition, price_cents, kind, active, position, created_at)
     VALUES (?1,?2,?3,?4,?5,?6,?7,?8)`
  ).bind(e.title, e.description || '', e.condition || '', e.price_cents, e.kind || 'none', e.active ? 1 : 0, e.position || 0, new Date().toISOString()).run();
}
export async function updateExtra(env, id, e) {
  await env.DB.prepare(
    `UPDATE extras SET title=?1, description=?2, condition=?3, price_cents=?4, kind=?5, active=?6, position=?7 WHERE id=?8`
  ).bind(e.title, e.description || '', e.condition || '', e.price_cents, e.kind || 'none', e.active ? 1 : 0, e.position || 0, id).run();
}
export async function deleteExtra(env, id) {
  await env.DB.prepare(`DELETE FROM extras WHERE id = ?1`).bind(id).run();
}

/** Crée une fois le Pack curiste s'il n'existe pas encore. Met à jour le texte si déjà présent. */
export async function seedPackCuristeOnce(env) {
  try {
    if (!env || !env.DB) return;
    const row = await env.DB.prepare(
      `SELECT id FROM extras WHERE title LIKE '%Pack curiste%' LIMIT 1`
    ).first();
    const copy = {
      title: 'Pack curiste : ménage + linge hebdo',
      description: 'Ménage complet et renouvellement du linge une fois par semaine (par samedi de séjour) — idéal pour les cures.',
      condition: 'Pour les séjours de plus de 14 jours · facturé par samedi, 4 au maximum · sous réserve de planning',
      price_cents: 4500,
      kind: 'weekly',
      active: 1,
      position: 5,
    };
    if (row) {
      await env.DB.prepare(
        `UPDATE extras SET description=?1, condition=?2, kind='weekly' WHERE id=?3`
      ).bind(copy.description, copy.condition, row.id).run();
      return;
    }
    await createExtra(env, copy);
  } catch (e) { /* non bloquant */ }
}

/** Aligne les textes flex (12h / 14h) sur les extras + packs déjà en base. */
export async function seedFlexHoursCopyOnce(env) {
  try {
    if (!env || !env.DB) return;
    const lateDesc = 'Restez jusqu’à 14h le jour du départ (au lieu de 10h).';
    const earlyDesc = 'Arrivez dès 12h (au lieu de 16h).';
    const bothDesc = 'Arrivée dès 12h et départ jusqu’à 14h — les deux pour le prix d’un.';
    const packMsg = 'Arrivée dès 12h et départ jusqu’à 14h — les deux pour le prix d’un.';
    await env.DB.prepare(
      `UPDATE extras SET description=?1, condition='Sous réserve de disponibilité' WHERE kind='late_checkout'`
    ).bind(lateDesc).run();
    await env.DB.prepare(
      `UPDATE extras SET description=?1, condition='Sous réserve de disponibilité' WHERE kind='early_checkin'`
    ).bind(earlyDesc).run();
    await env.DB.prepare(
      `UPDATE extras SET description=?1, condition='Sous réserve de disponibilité' WHERE kind='both'`
    ).bind(bothDesc).run();
    await env.DB.prepare(
      `UPDATE extra_promotions SET message=?1 WHERE kind='pack_flex'`
    ).bind(packMsg).run();
  } catch (e) { /* non bloquant */ }
}

// ---------- Commandes d'extras ----------
export async function createExtraOrder(env, o) {
  await ensurePricingSchema(env);
  const id = crypto.randomUUID();
  const status = o.status || 'pending';
  const groupId = o.group_id || null;
  const nowIso = new Date().toISOString();
  try {
    await env.DB.prepare(
      `INSERT INTO extra_orders (id, extra_id, title, amount_cents, currency, guest_name, email, kind, service_date, status, group_id, created_at)
       VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12)`
    ).bind(
      id, o.extra_id, o.title, o.amount_cents, o.currency || 'eur',
      o.guest_name || '', o.email || '', o.kind || 'none', o.service_date || null,
      status, groupId, nowIso
    ).run();
  } catch (e) {
    // Base non migrée (pas de group_id) : fallback.
    await env.DB.prepare(
      `INSERT INTO extra_orders (id, extra_id, title, amount_cents, currency, guest_name, email, kind, service_date, status, created_at)
       VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11)`
    ).bind(
      id, o.extra_id, o.title, o.amount_cents, o.currency || 'eur',
      o.guest_name || '', o.email || '', o.kind || 'none', o.service_date || null,
      status, nowIso
    ).run();
  }
  return { id };
}
export async function attachExtraSession(env, id, sessionId) {
  await env.DB.prepare(`UPDATE extra_orders SET stripe_session_id = ?1 WHERE id = ?2`).bind(sessionId, id).run();
}
export async function getExtraOrder(env, id) {
  return env.DB.prepare(`SELECT * FROM extra_orders WHERE id = ?1`).bind(id).first();
}
export async function listExtraOrdersByGroup(env, groupId) {
  if (!groupId) return [];
  try {
    const { results } = await env.DB.prepare(
      `SELECT * FROM extra_orders WHERE group_id = ?1 ORDER BY amount_cents DESC`
    ).bind(groupId).all();
    return results || [];
  } catch (e) {
    return [];
  }
}
export async function setExtraOrdersStatus(env, ids, status, fromStatuses) {
  const list = (ids || []).filter(Boolean);
  if (!list.length) return 0;
  let n = 0;
  const allowed = fromStatuses && fromStatuses.length ? fromStatuses : null;
  for (const id of list) {
    if (allowed) {
      for (const from of allowed) {
        const res = await env.DB.prepare(
          `UPDATE extra_orders SET status = ?1 WHERE id = ?2 AND status = ?3`
        ).bind(status, id, from).run();
        n += (res && res.meta && res.meta.changes) || 0;
      }
    } else {
      const res = await env.DB.prepare(
        `UPDATE extra_orders SET status = ?1 WHERE id = ?2`
      ).bind(status, id).run();
      n += (res && res.meta && res.meta.changes) || 0;
    }
  }
  return n;
}
export async function confirmExtraOrder(env, id) {
  // Confirme depuis pending/approved/requested — et « ressuscite » un cancelled
  // si le voyageur a malgré tout payé (ex. préchargement email qui avait refusé).
  await env.DB.prepare(
    `UPDATE extra_orders SET status = 'confirmed'
      WHERE id = ?1 AND status IN ('pending','approved','requested','cancelled')`
  ).bind(id).run();
}
export async function cancelExtraOrder(env, id) {
  const row = await getExtraOrder(env, id);
  const cancelable = `status IN ('pending','requested','approved')`;
  await env.DB.prepare(
    `UPDATE extra_orders SET status = 'cancelled' WHERE id = ?1 AND ${cancelable}`
  ).bind(id).run();
  if (row && row.stripe_session_id) {
    await env.DB.prepare(
      `UPDATE extra_orders SET status = 'cancelled'
        WHERE stripe_session_id = ?1 AND ${cancelable}`
    ).bind(row.stripe_session_id).run();
  }
  if (row && row.group_id) {
    try {
      await env.DB.prepare(
        `UPDATE extra_orders SET status = 'cancelled'
          WHERE group_id = ?1 AND ${cancelable}`
      ).bind(row.group_id).run();
    } catch (e) { /* ignore */ }
  }
}
export async function listExtraOrders(env, limit = 100) {
  await expireStalePendingExtras(env);
  const { results } = await env.DB.prepare(
    `SELECT * FROM extra_orders WHERE status != 'panier' ORDER BY created_at DESC LIMIT ?1`
  ).bind(limit).all();
  return results || [];
}

/**
 * Annule les extras non payés dont le jour concerné est dépassé.
 * - requested / approved : dès le lendemain du jour concerné
 * - pending (session Stripe) : seulement si le jour est passé ET la demande a > 2 jours
 *   (laisse le temps de payer ; le webhook Stripe expire gère l’abandon de session)
 */
export async function expireStalePendingExtras(env) {
  try {
    const res = await env.DB.prepare(
      `UPDATE extra_orders
          SET status = 'cancelled'
        WHERE (
            status IN ('requested', 'approved')
            AND (
              (service_date IS NOT NULL AND service_date != ''
                AND date(service_date) < date('now'))
              OR ((service_date IS NULL OR service_date = '')
                AND datetime(created_at) <= datetime('now', '-30 days'))
            )
          )
          OR (
            status IN ('pending', 'panier')
            AND datetime(created_at) <= datetime('now', '-2 days')
            AND (
              (service_date IS NOT NULL AND service_date != ''
                AND date(service_date) < date('now'))
              OR (service_date IS NULL OR service_date = '')
            )
          )`
    ).run();
    return (res && res.meta && res.meta.changes) || 0;
  } catch (e) {
    return 0;
  }
}

/** Token one-shot pour accepter / refuser une demande d'extra. */
export async function createExtraActionToken(env, orderId, groupId, ttlHours = 72) {
  await ensurePricingSchema(env);
  const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000).toISOString();
  await env.DB.prepare(
    `INSERT INTO extra_action_tokens (token, order_id, group_id, expires_at, used, created_at)
     VALUES (?1,?2,?3,?4,0,?5)`
  ).bind(token, orderId, groupId || null, expiresAt, new Date().toISOString()).run();
  return token;
}

/** Lit un token sans le consommer (page de confirmation). */
export async function getExtraActionToken(env, token) {
  await ensurePricingSchema(env);
  const row = await env.DB.prepare(
    `SELECT * FROM extra_action_tokens WHERE token = ?1`
  ).bind(token).first();
  if (!row || row.used) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return row;
}

export async function consumeExtraActionToken(env, token) {
  await ensurePricingSchema(env);
  const row = await getExtraActionToken(env, token);
  if (!row) return null;
  await env.DB.prepare(`UPDATE extra_action_tokens SET used = 1 WHERE token = ?1`).bind(token).run();
  return row;
}

// Réservations confirmées (pour l'export /calendar.ics).
export async function getConfirmed(env) {
  const { results } = await env.DB.prepare(
    `SELECT id, checkin, checkout FROM bookings WHERE status = 'confirmed' ORDER BY checkin`
  ).all();
  return results || [];
}

export async function createPendingBooking(env, b) {
  await ensurePricingSchema(env);
  const id = crypto.randomUUID();
  const nowIso = new Date().toISOString();
  // Blocage calendrier pour les autres voyageurs : 3 h (le séjour reste visible
  // dans Mon espace tant qu'il n'est pas payé / expiré à J-1).
  const holdExpires = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare(
    `INSERT INTO bookings
       (id, checkin, checkout, nights, guest_name, email, phone, guests,
        amount_total_cents, taxe_cents, discount_cents, promo_code, currency,
        status, payment_source, hold_expires_at, created_at, dog)
     VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,'pending','stripe',?14,?15,?16)`
  ).bind(
    id, b.checkin, b.checkout, b.nights, b.name, b.email, b.phone || '',
    b.guests, b.amountCents, b.taxeCents || 0, b.discountCents || 0, b.promoCode || null,
    b.currency, holdExpires, nowIso, b.dog ? 1 : 0
  ).run();
  return { id, holdExpires };
}

/** Réservation saisie à la main (ex. virement bancaire) — confirmée tout de suite. */
export async function createDirectBooking(env, b) {
  await ensurePricingSchema(env);
  const id = b.id || crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const source = (b.paymentSource === 'stripe') ? 'stripe' : 'virement';
  await env.DB.prepare(
    `INSERT INTO bookings
       (id, checkin, checkout, nights, guest_name, email, phone, guests,
        amount_total_cents, taxe_cents, discount_cents, promo_code, currency,
        status, payment_source, notes, hold_expires_at, created_at)
     VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,'confirmed',?14,?15,NULL,?16)`
  ).bind(
    id, b.checkin, b.checkout, b.nights, b.name, b.email || '', b.phone || '',
    b.guests || 1, b.amountCents, b.taxeCents || 0, b.discountCents || 0, b.promoCode || null,
    b.currency || 'eur', source, b.notes || null, nowIso
  ).run();
  return { id };
}

// ---------- Admin : réservations / réglages / promos / saisons ----------

export async function listBookings(env, limit = 200) {
  await ensurePricingSchema(env);
  // SELECT complet d'abord (colonnes caution + paiement) ; repli si la base n'est pas migrée.
  try {
    const { results } = await env.DB.prepare(
      `SELECT id, checkin, checkout, nights, guest_name, email, phone, guests, dog,
              amount_total_cents, taxe_cents, discount_cents, promo_code, currency,
              status, created_at, stripe_customer_id, stripe_payment_method,
              payment_source, notes
         FROM bookings ORDER BY created_at DESC LIMIT ?1`
    ).bind(limit).all();
    return results || [];
  } catch (e) {
    try {
      const { results } = await env.DB.prepare(
        `SELECT id, checkin, checkout, nights, guest_name, email, phone, guests,
                amount_total_cents, taxe_cents, discount_cents, promo_code, currency,
                status, created_at, stripe_customer_id, stripe_payment_method
           FROM bookings ORDER BY created_at DESC LIMIT ?1`
      ).bind(limit).all();
      return results || [];
    } catch (e2) {
      const { results } = await env.DB.prepare(
        `SELECT id, checkin, checkout, nights, guest_name, email, phone, guests,
                amount_total_cents, taxe_cents, discount_cents, promo_code, currency,
                status, created_at
           FROM bookings ORDER BY created_at DESC LIMIT ?1`
      ).bind(limit).all();
      return results || [];
    }
  }
}

/** Totaux CA direct : réservations confirmées + extras confirmés payés (hors annulés / pending / offerts). */
export async function bookingRevenueStats(env) {
  await ensurePricingSchema(env);
  // Purge les pending périmés avant d’agréger le CA.
  await expireStalePendingExtras(env);
  const year = String(new Date().getFullYear());

  const { results: bookRows } = await env.DB.prepare(
    `SELECT checkin, checkout, nights, amount_total_cents, payment_source, status, stripe_session_id,
            guest_name, notes, created_at
       FROM bookings WHERE status = 'confirmed'`
  ).all();
  const bookings = bookRows || [];

  let extras = [];
  try {
    const { results: extraRows } = await env.DB.prepare(
      `SELECT id, title, amount_cents, guest_name, email, kind, service_date, status, created_at
         FROM extra_orders
        WHERE status = 'confirmed'
          AND COALESCE(amount_cents, 0) > 0`
    ).all();
    extras = (extraRows || []).filter((e) => e && e.status === 'confirmed' && (e.amount_cents || 0) > 0);
  } catch (e) { extras = []; }

  function sourceOf(r) {
    if (r.payment_source === 'virement') return 'virement';
    if (r.payment_source === 'stripe') return 'stripe';
    return r.stripe_session_id ? 'stripe' : 'virement';
  }
  function extraDate(e) {
    if (e.service_date && /^\d{4}-\d{2}-\d{2}/.test(e.service_date)) return e.service_date.slice(0, 10);
    if (e.created_at) return String(e.created_at).slice(0, 10);
    return '';
  }
  function aggregate(bookItems, extraItems) {
    const out = {
      total_cents: 0,
      bookings_cents: 0,
      extras_cents: 0,
      count: 0,
      bookings_count: 0,
      extras_count: 0,
      nights: 0,
      stripe_cents: 0,
      virement_cents: 0,
      stripe_count: 0,
      virement_count: 0,
    };
    bookItems.forEach((r) => {
      const cents = r.amount_total_cents || 0;
      const src = sourceOf(r);
      out.total_cents += cents;
      out.bookings_cents += cents;
      out.count += 1;
      out.bookings_count += 1;
      out.nights += r.nights || 0;
      if (src === 'virement') { out.virement_cents += cents; out.virement_count += 1; }
      else { out.stripe_cents += cents; out.stripe_count += 1; }
    });
    extraItems.forEach((e) => {
      const cents = e.amount_cents || 0;
      out.total_cents += cents;
      out.extras_cents += cents;
      out.count += 1;
      out.extras_count += 1;
      // Les extras passent par Stripe
      out.stripe_cents += cents;
      out.stripe_count += 1;
    });
    return out;
  }

  const yearBooks = bookings.filter((r) => String(r.checkin || '').startsWith(year));
  const yearExtras = extras.filter((e) => extraDate(e).startsWith(year));

  const byMonth = {};
  for (let m = 1; m <= 12; m++) {
    const key = year + '-' + String(m).padStart(2, '0');
    byMonth[key] = { total_cents: 0, count: 0, bookings_cents: 0, extras_cents: 0 };
  }
  yearBooks.forEach((r) => {
    const key = String(r.checkin || '').slice(0, 7);
    if (byMonth[key]) {
      byMonth[key].total_cents += r.amount_total_cents || 0;
      byMonth[key].bookings_cents += r.amount_total_cents || 0;
      byMonth[key].count += 1;
    }
  });
  yearExtras.forEach((e) => {
    const key = extraDate(e).slice(0, 7);
    if (byMonth[key]) {
      byMonth[key].total_cents += e.amount_cents || 0;
      byMonth[key].extras_cents += e.amount_cents || 0;
      byMonth[key].count += 1;
    }
  });

  // Liste légère pour le PDF (triée)
  const extrasList = extras.slice().sort((a, b) => extraDate(a).localeCompare(extraDate(b)));

  return {
    year,
    all: aggregate(bookings, extras),
    year_stats: aggregate(yearBooks, yearExtras),
    by_month: byMonth,
    extras: extrasList,
  };
}

export async function getSettings(env) {
  return env.DB.prepare(`SELECT * FROM settings WHERE id = 1`).first();
}

export async function updateSettings(env, s) {
  // Colonnes historiques : toujours présentes → un seul UPDATE.
  await env.DB.prepare(
    `UPDATE settings SET
       nightly_cents=?1, cleaning_cents=?2, min_nights=?3, max_guests=?4,
       weekly_pct=?5, weekly_min_nights=?6, monthly_pct=?7, monthly_min_nights=?8,
       lastmin_days=?9, lastmin_pct=?10, taxe_enabled=?11, taxe_rate_pct=?12,
       taxe_cap_cents=?13, taxe_additional_pct=?14
     WHERE id = 1`
  ).bind(
    s.nightly_cents, s.cleaning_cents, s.min_nights, s.max_guests,
    s.weekly_pct, s.weekly_min_nights, s.monthly_pct, s.monthly_min_nights,
    s.lastmin_days, s.lastmin_pct, s.taxe_enabled, s.taxe_rate_pct,
    s.taxe_cap_cents, s.taxe_additional_pct
  ).run();
  // Colonnes ajoutées plus tard : tolérer une migration non encore appliquée
  // (sinon un simple enregistrement de réductions échouerait en entier).
  try {
    await env.DB.prepare(`UPDATE settings SET cleaning_emails=?1 WHERE id=1`).bind(s.cleaning_emails || '').run();
  } catch (e) { /* colonne absente : ignorer */ }
  try {
    await env.DB.prepare(`UPDATE settings SET dynamic_pricing_enabled=?1 WHERE id=1`).bind(s.dynamic_pricing_enabled ? 1 : 0).run();
  } catch (e) { /* colonne absente : ignorer */ }
  // Caution (colonne récente → UPDATE tolérant).
  try {
    await env.DB.prepare(`UPDATE settings SET caution_cents=?1 WHERE id=1`)
      .bind(Math.max(0, Math.round(s.caution_cents || 0))).run();
  } catch (e) { /* colonne absente : ignorer */ }
  // Tarifs par durée : la semaine et la cure sont stockées en TOTAL (prix pour la durée
  // de référence) → totaux ronds exacts. UPDATE tolérant (colonnes récentes).
  try {
    await env.DB.prepare(`UPDATE settings SET week_total_cents=?1, cure_total_cents=?2 WHERE id=1`)
      .bind(
        Math.max(0, Math.round(s.week_total_cents || 0)),
        Math.max(0, Math.round(s.cure_total_cents || 0))
      ).run();
  } catch (e) { /* colonnes absentes : ignorer */ }
  // Fidélité (colonnes récentes → UPDATE tolérant).
  try {
    await env.DB.prepare(
      `UPDATE settings SET loyalty_enabled=?1, loyalty_points_per_night=?2,
         loyalty_points_per_reward=?3, loyalty_reward_pct=?4 WHERE id=1`
    ).bind(
      s.loyalty_enabled ? 1 : 0,
      Math.max(1, Math.round(s.loyalty_points_per_night || 1)),
      Math.max(1, Math.round(s.loyalty_points_per_reward || 10)),
      Math.min(100, Math.max(0, s.loyalty_reward_pct || 0))
    ).run();
  } catch (e) { /* colonnes absentes : ignorer */ }
}

export async function listPromos(env) {
  // Un code dont la période est passée ne sert plus à rien : il s'efface tout seul, le lendemain.
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
  await env.DB.prepare(`DELETE FROM promo_codes WHERE valid_to IS NOT NULL AND valid_to <> '' AND valid_to < ?1`).bind(today).run();
  const { results } = await env.DB.prepare(`SELECT * FROM promo_codes ORDER BY created_at DESC`).all();
  return results || [];
}

export async function createPromo(env, p) {
  await env.DB.prepare(
    `INSERT INTO promo_codes (code, kind, value, min_nights, valid_from, valid_to, max_uses, used_count, active, created_at)
     VALUES (?1,?2,?3,?4,?5,?6,?7,0,1,?8)`
  ).bind(
    p.code.toUpperCase(), p.kind, p.value, p.min_nights || 0,
    p.valid_from || null, p.valid_to || null, p.max_uses || 0, new Date().toISOString()
  ).run();
}

export async function updatePromo(env, id, p) {
  await env.DB.prepare(
    `UPDATE promo_codes SET code=?1, kind=?2, value=?3, min_nights=?4, valid_from=?5, valid_to=?6, max_uses=?7 WHERE id=?8`
  ).bind(
    p.code.toUpperCase(), p.kind, p.value, p.min_nights || 0,
    p.valid_from || null, p.valid_to || null, p.max_uses || 0, id
  ).run();
}

export async function deletePromo(env, id) {
  await env.DB.prepare(`DELETE FROM promo_codes WHERE id = ?1`).bind(id).run();
}

export async function incrementPromoUse(env, code) {
  if (!code) return;
  await env.DB.prepare(`UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ?1`)
    .bind(String(code).toUpperCase()).run();
}

// Auto-réparation du schéma : complète les colonnes settings/bookings ajoutées au fil des
// phases si la base a été créée avec une version ancienne. Chaque instruction est idempotente
// / tolérante (try/catch) et ne coûte qu'un aller-retour.
export async function ensurePricingSchema(env) {
  if (!env || !env.DB) return;
  const run = async (sql) => { try { await env.DB.prepare(sql).run(); } catch (e) { /* déjà présent : ignorer */ } };
  await run(`ALTER TABLE settings ADD COLUMN dynamic_pricing_enabled INTEGER NOT NULL DEFAULT 1`);
  await run(`ALTER TABLE settings ADD COLUMN cleaning_emails TEXT NOT NULL DEFAULT ''`);
  await run(`ALTER TABLE settings ADD COLUMN extra_approval_emails TEXT NOT NULL DEFAULT ''`);
  // Caution (Phase 5).
  await run(`ALTER TABLE settings ADD COLUMN caution_cents INTEGER NOT NULL DEFAULT 0`);
  // Tarifs par durée en TOTAL (Phase 6) : 300 € la semaine, 750 € la cure.
  await run(`ALTER TABLE settings ADD COLUMN week_total_cents INTEGER NOT NULL DEFAULT 30000`);
  await run(`ALTER TABLE settings ADD COLUMN cure_total_cents INTEGER NOT NULL DEFAULT 75000`);
  // Empreinte bancaire : carte enregistrée pour débiter la caution en cas de dégât.
  await run(`ALTER TABLE bookings ADD COLUMN stripe_customer_id TEXT`);
  await run(`ALTER TABLE bookings ADD COLUMN stripe_payment_method TEXT`);
  // Blocage calendrier temporaire (réservation en attente de paiement).
  await run(`ALTER TABLE bookings ADD COLUMN hold_expires_at TEXT`);
  await run(`ALTER TABLE bookings ADD COLUMN dog INTEGER NOT NULL DEFAULT 0`);
  // Prestations ménage : montant payé au prestataire par séjour + suivi « payé ».
  await run(`ALTER TABLE settings ADD COLUMN cleaning_pay_cents INTEGER NOT NULL DEFAULT 0`);
  await run(`ALTER TABLE bookings ADD COLUMN cleaning_paid INTEGER NOT NULL DEFAULT 0`);
  await run(`ALTER TABLE bookings ADD COLUMN cleaning_pay_cents INTEGER`);
  // Sources iCal à importer (calendriers des autres plateformes), gérées depuis l'admin.
  await run(`CREATE TABLE IF NOT EXISTS ical_sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, url TEXT NOT NULL, created_at TEXT NOT NULL)`);
  // Nuits Airbnb passées, gardées pour le taux d'occupation (voir recordExternalNights).
  await run(`CREATE TABLE IF NOT EXISTS external_nights (night TEXT PRIMARY KEY)`);
  // Reprise de décembre 2026, relevée dans le calendrier Airbnb le 30/12/2026.
  await run(`INSERT OR IGNORE INTO external_nights (night) VALUES
    ('2026-12-01'),('2026-12-02'),('2026-12-03'),('2026-12-04'),('2026-12-05'),('2026-12-06'),('2026-12-07'),
    ('2026-12-08'),('2026-12-09'),('2026-12-10'),('2026-12-12'),('2026-12-18'),('2026-12-19'),('2026-12-20'),
    ('2026-12-24'),('2026-12-25'),('2026-12-26'),('2026-12-27'),('2026-12-28'),('2026-12-29')`);
  // Espace voyageur : connexion par lien magique + programme fidélité.
  await run(`CREATE TABLE IF NOT EXISTS magic_links (
    token TEXT PRIMARY KEY, email TEXT NOT NULL, expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`);
  await run(`CREATE TABLE IF NOT EXISTS loyalty_rewards (
    id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, tier INTEGER NOT NULL,
    promo_code TEXT NOT NULL, created_at TEXT NOT NULL)`);
  await run(`ALTER TABLE settings ADD COLUMN loyalty_enabled INTEGER NOT NULL DEFAULT 1`);
  await run(`ALTER TABLE settings ADD COLUMN loyalty_points_per_night INTEGER NOT NULL DEFAULT 1`);
  await run(`ALTER TABLE settings ADD COLUMN loyalty_points_per_reward INTEGER NOT NULL DEFAULT 10`);
  await run(`ALTER TABLE settings ADD COLUMN loyalty_reward_pct REAL NOT NULL DEFAULT 10`);
  // Rappels email pour les séjours « en attente » (paiement non finalisé).
  await run(`ALTER TABLE bookings ADD COLUMN reminder_sent_at TEXT`);
  // Offres / popups extras (réductions % et packs flexibilité).
  await run(`CREATE TABLE IF NOT EXISTS extra_promotions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    message TEXT,
    cta_label TEXT NOT NULL DEFAULT 'Profiter de l''offre',
    kind TEXT NOT NULL DEFAULT 'percent',
    percent REAL NOT NULL DEFAULT 0,
    target TEXT NOT NULL DEFAULT 'all',
    pack_price_cents INTEGER NOT NULL DEFAULT 1500,
    valid_from TEXT NOT NULL,
    valid_to TEXT NOT NULL,
    show_popup INTEGER NOT NULL DEFAULT 1,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  )`);
  // Paiement hors Stripe (virement) + notes libres pour l'historique comptable.
  await run(`ALTER TABLE bookings ADD COLUMN payment_source TEXT NOT NULL DEFAULT 'stripe'`);
  await run(`ALTER TABLE bookings ADD COLUMN notes TEXT`);
  // Extras : validation hôte avant paiement (arrivée anticipée / départ tardif).
  await run(`ALTER TABLE extra_orders ADD COLUMN group_id TEXT`);
  await run(`CREATE TABLE IF NOT EXISTS extra_action_tokens (
    token TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    group_id TEXT,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`);
  // Seed idempotent : virement 17→18 sept. 2026 · 50 € (saisie manuelle hôte).
  try {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO bookings
         (id, checkin, checkout, nights, guest_name, email, phone, guests,
          amount_total_cents, taxe_cents, discount_cents, promo_code, currency,
          status, payment_source, notes, hold_expires_at, created_at)
       VALUES (
         'direct-virement-2026-09-17',
         '2026-09-17', '2026-09-18', 1,
         'Client (virement)', '', '', 1,
         5000, 0, 0, NULL, 'eur',
         'confirmed', 'virement',
         'Virement bancaire 50 € reçu — saisie manuelle historique',
         NULL, '2026-09-17T18:00:00.000Z')`
    ).run();
  } catch (e) { /* ignore */ }
}

// ---------- Offres extras (promotions / packs) ----------
function todayYmd() { return new Date().toISOString().slice(0, 10); }

export async function listExtraPromotions(env, { activeOnly = false, liveOnly = false } = {}) {
  await ensurePricingSchema(env);
  let sql = `SELECT * FROM extra_promotions`;
  const where = [];
  if (activeOnly) where.push(`active = 1`);
  if (liveOnly) {
    where.push(`active = 1`);
    where.push(`valid_from <= ?1`);
    where.push(`valid_to >= ?1`);
  }
  if (where.length) sql += ` WHERE ` + where.join(' AND ');
  sql += ` ORDER BY valid_from DESC, id DESC`;
  try {
    const stmt = env.DB.prepare(sql);
    const { results } = liveOnly ? await stmt.bind(todayYmd()).all() : await stmt.all();
    return results || [];
  } catch (e) {
    return [];
  }
}

export async function getExtraPromotion(env, id) {
  await ensurePricingSchema(env);
  try {
    return await env.DB.prepare(`SELECT * FROM extra_promotions WHERE id = ?1`).bind(id).first();
  } catch (e) {
    return null;
  }
}

export async function createExtraPromotion(env, p) {
  await ensurePricingSchema(env);
  await env.DB.prepare(
    `INSERT INTO extra_promotions
      (title, message, cta_label, kind, percent, target, pack_price_cents,
       valid_from, valid_to, show_popup, active, created_at)
     VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12)`
  ).bind(
    p.title, p.message || '', p.cta_label || "Profiter de l'offre",
    p.kind || 'percent', Number(p.percent) || 0, p.target || 'all',
    Math.max(0, Math.round(Number(p.pack_price_cents) || 1500)),
    p.valid_from, p.valid_to, p.show_popup ? 1 : 0, p.active ? 1 : 0,
    new Date().toISOString()
  ).run();
}

export async function updateExtraPromotion(env, id, p) {
  await ensurePricingSchema(env);
  await env.DB.prepare(
    `UPDATE extra_promotions SET
       title=?1, message=?2, cta_label=?3, kind=?4, percent=?5, target=?6,
       pack_price_cents=?7, valid_from=?8, valid_to=?9, show_popup=?10, active=?11
     WHERE id=?12`
  ).bind(
    p.title, p.message || '', p.cta_label || "Profiter de l'offre",
    p.kind || 'percent', Number(p.percent) || 0, p.target || 'all',
    Math.max(0, Math.round(Number(p.pack_price_cents) || 1500)),
    p.valid_from, p.valid_to, p.show_popup ? 1 : 0, p.active ? 1 : 0, id
  ).run();
}

export async function deleteExtraPromotion(env, id) {
  await ensurePricingSchema(env);
  await env.DB.prepare(`DELETE FROM extra_promotions WHERE id = ?1`).bind(id).run();
}

/** Confirme toutes les commandes extras liées à une session Stripe (ex. pack = 2 lignes). */
// Options cochées pendant la réservation : statut « panier » jusqu'au paiement du séjour
// (invisibles dans l'admin et l'espace ménage), puis confirmées avec lui.
export async function confirmBookingAddons(env, bookingId) {
  try {
    await env.DB.prepare(`UPDATE extra_orders SET status = 'confirmed' WHERE group_id = ?1 AND status = 'panier'`).bind(bookingId).run();
    const { results } = await env.DB.prepare(`SELECT kind FROM extra_orders WHERE group_id = ?1 AND status = 'confirmed'`).bind(bookingId).all();
    const k = new Set((results || []).map((r) => r.kind));
    return { early: k.has('early_checkin'), late: k.has('late_checkout'), weekly: k.has('weekly') };
  } catch (e) { return { early: false, late: false, weekly: false }; }
}
export async function confirmExtraOrdersBySession(env, sessionId) {
  if (!sessionId) return [];
  const { results } = await env.DB.prepare(
    `SELECT id FROM extra_orders
      WHERE stripe_session_id = ?1
        AND status IN ('pending','approved','requested','cancelled')`
  ).bind(sessionId).all();
  const ids = (results || []).map((r) => r.id);
  for (const id of ids) {
    await env.DB.prepare(
      `UPDATE extra_orders SET status = 'confirmed'
        WHERE id = ?1 AND status IN ('pending','approved','requested','cancelled')`
    ).bind(id).run();
  }
  return ids;
}

// ---------- Espace voyageur : liens de connexion (magic link) ----------
export async function createMagicLink(env, email, ttlMinutes = 15) {
  const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();
  await env.DB.prepare(
    `INSERT INTO magic_links (token, email, expires_at, used, created_at) VALUES (?1,?2,?3,0,?4)`
  ).bind(token, email.toLowerCase(), expiresAt, new Date().toISOString()).run();
  return token;
}
// Valide + consomme (usage unique) un token. Renvoie l'email ou null si invalide/expiré/déjà utilisé.
export async function consumeMagicLink(env, token) {
  if (!token) return null;
  const row = await env.DB.prepare(`SELECT * FROM magic_links WHERE token = ?1`).bind(token).first();
  if (!row || row.used) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  await env.DB.prepare(`UPDATE magic_links SET used = 1 WHERE token = ?1`).bind(token).run();
  return row.email;
}

// ---------- Espace voyageur : réservations d'un email ----------
// Les pending trop proches de l'arrivée (la veille ou après) sont masqués —
// même logique que expireStalePending (plus de limite à 30 jours).
export async function listBookingsByEmail(env, email) {
  const { results } = await env.DB.prepare(
    `SELECT id, checkin, checkout, nights, guests, amount_total_cents, currency, status,
            hold_expires_at, created_at
       FROM bookings
      WHERE email = ?1
        AND status != 'cancelled'
        AND NOT (
          status = 'pending' AND checkin <= date('now', '+1 day')
        )
      ORDER BY checkin DESC`
  ).bind((email || '').toLowerCase()).all();
  return results || [];
}
// Nuits confirmées cumulées pour un email (base du calcul de points).
export async function confirmedNightsByEmail(env, email) {
  const row = await env.DB.prepare(
    `SELECT COALESCE(SUM(nights),0) AS n FROM bookings WHERE email = ?1 AND status = 'confirmed'`
  ).bind((email || '').toLowerCase()).first();
  return (row && row.n) || 0;
}

// ---------- Fidélité : récompenses déjà attribuées ----------
export async function listLoyaltyRewards(env, email) {
  const { results } = await env.DB.prepare(
    `SELECT id, tier, promo_code, created_at FROM loyalty_rewards WHERE email = ?1 ORDER BY tier`
  ).bind((email || '').toLowerCase()).all();
  return results || [];
}
export async function createLoyaltyReward(env, email, tier, promoCode) {
  await env.DB.prepare(
    `INSERT INTO loyalty_rewards (email, tier, promo_code, created_at) VALUES (?1,?2,?3,?4)`
  ).bind((email || '').toLowerCase(), tier, promoCode, new Date().toISOString()).run();
}

// ---------- Sources iCal (calendriers entrants des autres plateformes) ----------
export async function listIcalSources(env) {
  try {
    const { results } = await env.DB.prepare(`SELECT id, label, url FROM ical_sources ORDER BY id`).all();
    return results || [];
  } catch (e) { return []; }
}
export async function createIcalSource(env, s) {
  await env.DB.prepare(`INSERT INTO ical_sources (label, url, created_at) VALUES (?1,?2,?3)`)
    .bind(s.label, s.url, new Date().toISOString()).run();
}
export async function deleteIcalSource(env, id) {
  await env.DB.prepare(`DELETE FROM ical_sources WHERE id = ?1`).bind(id).run();
}

// Nuits externes déjà passées, depuis une date (statistiques de l'admin).
export async function listExternalNights(env, from) {
  try {
    const { results } = await env.DB.prepare(`SELECT night FROM external_nights WHERE night >= ?1 ORDER BY night`).bind(from).all();
    return (results || []).map((r) => r.night);
  } catch (e) { return []; }
}

// ---------- Prestations ménage (un séjour confirmé = un ménage à payer) ----------
export async function listPrestations(env) {
  const { results } = await env.DB.prepare(
    `SELECT id, checkin, checkout, nights, guest_name, cleaning_paid, cleaning_pay_cents
       FROM bookings WHERE status = 'confirmed' ORDER BY checkout DESC`
  ).all();
  return results || [];
}
export async function setCleaningPaid(env, id, paid) {
  await env.DB.prepare(`UPDATE bookings SET cleaning_paid = ?1 WHERE id = ?2`).bind(paid ? 1 : 0, id).run();
}
// cents = null → le séjour reprend le tarif par défaut ; sinon montant personnalisé.
export async function setCleaningPay(env, id, cents) {
  const v = (cents == null) ? null : Math.max(0, Math.round(cents));
  await env.DB.prepare(`UPDATE bookings SET cleaning_pay_cents = ?1 WHERE id = ?2`).bind(v, id).run();
}
export async function setCleaningPayRate(env, cents) {
  try {
    await env.DB.prepare(`UPDATE settings SET cleaning_pay_cents = ?1 WHERE id = 1`)
      .bind(Math.max(0, Math.round(cents || 0))).run();
  } catch (e) { /* colonne absente : ignorer */ }
}

// Applique UNE SEULE FOIS le nouveau modèle de prix par durée (120 €/nuit, 300 € la semaine
// dès 6 nuits, 750 € la cure dès 20 nuits, ménage inclus), mais uniquement si les réglages
// sont encore au tarif d'usine (60 €/nuit) → on n'écrase jamais des prix déjà personnalisés.
// Marqueur KV : après application, l'hôte reste libre de tout modifier depuis l'admin.
export async function seedTierPricingOnce(env) {
  try {
    if (!env.CACHE) return;
    if (await env.CACHE.get('seed:tier-prices-v6')) return;
    await ensurePricingSchema(env);
    const s = await getSettings(env);
    if (s && Number(s.nightly_cents) === 6000) {
      await env.DB.prepare(
        `UPDATE settings SET nightly_cents=12000, cleaning_cents=0, min_nights=1,
           weekly_min_nights=6, monthly_min_nights=20,
           week_total_cents=30000, cure_total_cents=75000 WHERE id=1`
      ).run();
    }
    await env.CACHE.put('seed:tier-prices-v6', '1');
  } catch (e) { /* non bloquant */ }
}

// ---------- Calendrier admin : blocage par date ----------
const addDayStr = (s, n) => { const d = new Date(Date.parse(s)); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// Réservations (directes) à afficher sur le calendrier admin : confirmées + holds valides.
export async function listCalendarBookings(env) {
  const nowIso = new Date().toISOString();
  const { results } = await env.DB.prepare(
    `SELECT id, checkin, checkout, guest_name, status FROM bookings
      WHERE status = 'confirmed' OR (status = 'pending' AND hold_expires_at > ?1)
      ORDER BY checkin`
  ).bind(nowIso).all();
  return results || [];
}

// Bloque une seule date (nuit). date_to est exclusif → date + 1 jour.
export async function blockDate(env, date, label) {
  await env.DB.prepare(
    `INSERT INTO manual_blocks (date_from, date_to, label, created_at) VALUES (?1,?2,?3,?4)`
  ).bind(date, addDayStr(date, 1), label || null, new Date().toISOString()).run();
}

/** Bloque une plage [dateFrom, dateTo] où dateTo est le dernier jour INCLUS (nuit). */
export async function blockRange(env, dateFrom, dateToInclusive, label) {
  const dateTo = addDayStr(dateToInclusive, 1); // exclusif en base
  if (dateTo <= dateFrom) {
    await blockDate(env, dateFrom, label);
    return;
  }
  await createBlock(env, { date_from: dateFrom, date_to: dateTo, label: label || null });
}

// Débloque une seule date : retire ce jour des blocages manuels, en scindant au besoin
// toute plage qui l'englobe (date_to exclusif).
export async function unblockDate(env, date) {
  const next = addDayStr(date, 1);
  const { results } = await env.DB.prepare(
    `SELECT id, date_from, date_to, label FROM manual_blocks WHERE date_from <= ?1 AND date_to > ?1`
  ).bind(date).all();
  for (const b of results || []) {
    await env.DB.prepare(`DELETE FROM manual_blocks WHERE id = ?1`).bind(b.id).run();
    if (b.date_from < date) await createBlock(env, { date_from: b.date_from, date_to: date, label: b.label });
    if (next < b.date_to) await createBlock(env, { date_from: next, date_to: b.date_to, label: b.label });
  }
}

/** Libère chaque nuit de [dateFrom, dateToInclusive]. */
export async function unblockRange(env, dateFrom, dateToInclusive) {
  let d = dateFrom;
  let guard = 0;
  const end = addDayStr(dateToInclusive, 1);
  while (d < end && guard < 1200) {
    await unblockDate(env, d);
    d = addDayStr(d, 1);
    guard++;
  }
}

export async function attachSession(env, id, sessionId) {
  await env.DB.prepare(`UPDATE bookings SET stripe_session_id = ?1 WHERE id = ?2`)
    .bind(sessionId, id).run();
}

export async function renewPendingHold(env, id) {
  // Chaque reprise de paiement rebloque les dates 3 h pour les autres.
  const holdExpires = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare(
    `UPDATE bookings SET hold_expires_at = ?1 WHERE id = ?2 AND status = 'pending'`
  ).bind(holdExpires, id).run();
  return holdExpires;
}

// Pending à rappeler : pas encore arrivés à J-1, créés depuis ≥ 1 jour,
// et jamais rappelés ou rappelés il y a ≥ 7 jours.
export async function listPendingForReminder(env) {
  const { results } = await env.DB.prepare(
    `SELECT id, checkin, checkout, nights, guests, guest_name, email, phone,
            amount_total_cents, currency, created_at, reminder_sent_at
       FROM bookings
      WHERE status = 'pending'
        AND checkin > date('now', '+1 day')
        AND date(created_at) <= date('now', '-1 day')
        AND (reminder_sent_at IS NULL
             OR date(reminder_sent_at) <= date('now', '-7 days'))
      ORDER BY checkin ASC
      LIMIT 50`
  ).all();
  return results || [];
}

// Expire (annule) les pending :
//  - réservations : dès J-1 de l'arrivée (le séjour reste payables tant que l’arrivée n’est pas imminente)
//  - extras : jour concerné dépassé (ou 30 jours si pas de date)
export async function expireStalePending(env) {
  const bookRes = await env.DB.prepare(
    `UPDATE bookings
        SET status = 'cancelled', hold_expires_at = NULL
      WHERE status = 'pending'
        AND checkin <= date('now', '+1 day')`
  ).run();
  const bookings = (bookRes && bookRes.meta && bookRes.meta.changes) || 0;
  const extras = await expireStalePendingExtras(env);
  return { bookings, extras, total: bookings + extras };
}

export async function markReminderSent(env, id) {
  await env.DB.prepare(
    `UPDATE bookings SET reminder_sent_at = ?1 WHERE id = ?2`
  ).bind(new Date().toISOString(), id).run();
}

// Enregistre le client Stripe + le moyen de paiement (empreinte bancaire) sur la résa,
// pour pouvoir débiter la caution off-session en cas de dégât. Tolérant si les colonnes
// n'existent pas encore (base ancienne non migrée).
export async function attachStripeCustomer(env, id, customerId, paymentMethod) {
  if (!customerId && !paymentMethod) return;
  try {
    await env.DB.prepare(`UPDATE bookings SET stripe_customer_id = ?1, stripe_payment_method = ?2 WHERE id = ?3`)
      .bind(customerId || null, paymentMethod || null, id).run();
  } catch (e) { /* colonnes absentes : ignorer */ }
}

export async function getBooking(env, id) {
  return env.DB.prepare(`SELECT * FROM bookings WHERE id = ?1`).bind(id).first();
}

export async function confirmBooking(env, id) {
  await env.DB.prepare(`UPDATE bookings SET status = 'confirmed', hold_expires_at = NULL WHERE id = ?1`)
    .bind(id).run();
}

export async function cancelBooking(env, id) {
  await env.DB.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?1 AND status = 'pending'`)
    .bind(id).run();
}

export async function deleteBookingById(env, id) {
  await env.DB.prepare(`DELETE FROM bookings WHERE id = ?1`).bind(id).run();
}
