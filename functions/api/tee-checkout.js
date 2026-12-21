// POST /api/tee-checkout -> { url } : a Square-hosted checkout link for a screen printed t-shirt pack.
// Needs Cloudflare Pages secrets:
//   SQUARE_ACCESS_TOKEN  (production access token from the Square Developer dashboard)
//   SQUARE_LOCATION_ID   (optional; defaults to the BrapBox Inc. location)
// Prices live here, not in the browser, so the customer can't change what they pay.
// Keep every number in sync with the PRICING block on order-shirts/index.html.

// ---------- PRICING (cents) ----------
// Per shirt, front print, 1 to 2 colors, at the 24 pack.
const STYLES = {
  g2000: { name: "Gildan 2000", cents: 944 },
  nl3600: { name: "Next Level 3600", cents: 1054 },
};
// Volume discount per shirt, by pack size.
const PACK_OFF = { 24: 0, 36: 25, 48: 50, 72: 75, 96: 100, 144: 125, 250: 150, 500: 200 };
// Upcharge per shirt for big sizes.
const SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];
const SIZE_UP = { "2XL": 200, "3XL": 300, "4XL": 400 };
// Back print, 1 to 2 colors, per shirt.
const BACK_CENTS = 300;
// 50% off the back print for orders placed through Dec 31, 2026 PT (Antonio, Dec 21).
// BACK50_MODE "link": only orders from /order-shirts/?offer=back50. "all": every order.
const BACK50_MODE = "all";
const BACK50_END = Date.UTC(2027, 0, 1, 8); // Jan 1, 2027 00:00 PT
// Shipping: 44 cents per shirt, shown to the customer only as one "Standard ground shipping" total.
const SHIP_CENTS = 44;
const MIN_PACK = 72; // deal minimum (Antonio, Dec 21, 2026); 24/36/48 shown crossed out
const FREE_SHIP_MIN = 144; // packs of 144+ ship free (Antonio, Dec 19, 2026)
// These are already the year-end sale prices (Antonio, Dec 19, 2026). No extra discount at checkout.
// --------------------------------------

// Shop color name -> mill color name, per style.
const COLORS = {
  White: { g2000: "White", nl3600: "White" },
  Black: { g2000: "Black", nl3600: "Black" },
  Navy: { g2000: "Navy", nl3600: "Midnight Navy" },
  "Heather Gray": { g2000: "Sport Grey", nl3600: "Heather Gray" },
  Cream: { g2000: "Natural", nl3600: "Cream" },
  "Safety Green": { g2000: "Safety Green", nl3600: null },
  Orange: { g2000: "Orange", nl3600: "Classic Orange" },
  "Royal Blue": { g2000: "Royal", nl3600: "Royal" },
};
const SITE = "https://www.brapboxscreenprinting.com";
const DEFAULT_LOCATION = "W5N0H5DZGV7K7";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export function price({ style, pack, sizes, back, ship, backCents = BACK_CENTS }) {
  const st = STYLES[style];
  const unit = st.cents - PACK_OFF[pack];
  const lines = [];
  for (const s of SIZES) {
    const q = sizes[s] || 0;
    if (q) lines.push({ size: s, q, cents: unit + (SIZE_UP[s] || 0) });
  }
  let sub = lines.reduce((t, l) => t + l.q * l.cents, 0);
  if (back) sub += pack * backCents;
  const shipping = ship && pack < FREE_SHIP_MIN ? pack * SHIP_CENTS : 0;
  return { st, unit, lines, shipping, total: sub + shipping };
}

export async function onRequestPost({ request, env }) {
  if (!env.SQUARE_ACCESS_TOKEN) return json({ ok: false, error: "checkout_not_configured" }, 503);
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }

  const pack = Number.parseInt(d.pack, 10);
  // Customer-typed shirt color (Antonio, Dec 21). Same price; shop confirms availability.
  const colorText = String(d.colorText || "").replace(/[^\w\s&/#'.,()-]/g, "").trim().slice(0, 40);
  const ref = String(d.ref || "");
  const back = d.back === true;
  const sizes = {};
  let n = 0;
  for (const s of SIZES) {
    const q = Number.parseInt((d.sizes || {})[s] ?? 0, 10);
    if (!(q >= 0 && q <= 500)) return json({ ok: false, error: "bad_request" }, 400);
    sizes[s] = q;
    n += q;
  }
  if (!Object.hasOwn(STYLES, d.style) || !((Object.hasOwn(COLORS, d.color) && COLORS[d.color][d.style]) || (d.color === "Other" && colorText)) || !(pack in PACK_OFF) || pack < MIN_PACK || n !== pack || !/^BB-T[\d-]{6,12}$/.test(ref)) {
    return json({ ok: false, error: "bad_request" }, 400);
  }

  const back50 = Date.now() < BACK50_END && (BACK50_MODE === "all" || d.offer === "back50");
  const backCents = back50 ? BACK_CENTS / 2 : BACK_CENTS;
  const p = price({ style: d.style, pack, sizes, back, ship: d.ship === "ship", backCents });
  const mill = d.color === "Other" ? `${colorText} (requested color)` : COLORS[d.color][d.style];

  const pre = {};
  if (/^\S+@\S+\.\S+$/.test(d.email || "")) pre.buyer_email = String(d.email).slice(0, 200);
  const digits = String(d.phone || "").replace(/\D/g, "");
  if (digits.length === 10) pre.buyer_phone_number = "+1" + digits;
  else if (digits.length === 11 && digits[0] === "1") pre.buyer_phone_number = "+" + digits;

  const line_items = p.lines.map((l) => ({
    name: `${p.st.name} tee, ${mill}, size ${l.size}`,
    quantity: String(l.q),
    base_price_money: { amount: l.cents, currency: "USD" },
    note: `Order ${ref}. Front print, 1 to 2 colors.`,
  }));
  if (back) {
    line_items.push({
      name: back50 ? "Back print, 1 to 2 colors (50% off, ordered by Dec 31)" : "Back print, 1 to 2 colors",
      quantity: String(pack),
      base_price_money: { amount: backCents, currency: "USD" },
      note: `Order ${ref}.`,
    });
  }
  if (p.shipping) {
    line_items.push({
      name: "Standard ground shipping",
      quantity: "1",
      base_price_money: { amount: p.shipping, currency: "USD" },
    });
  }
  const order = { location_id: env.SQUARE_LOCATION_ID || DEFAULT_LOCATION, reference_id: ref, line_items };

  const body = {
    idempotency_key: ref + "-" + crypto.randomUUID(),
    description: `T-shirt order ${ref}`,
    order,
    checkout_options: {
      redirect_url: `${SITE}/order-shirts/?paid=${encodeURIComponent(ref)}`,
      ask_for_shipping_address: d.ship === "ship",
      merchant_support_email: "brapboxtshirt@gmail.com",
      enable_coupon: false,
      accepted_payment_methods: { apple_pay: true, google_pay: true, cash_app_pay: true, afterpay_clearpay: true },
    },
    pre_populated_data: pre,
    payment_note: `T-shirts ${ref}`,
  };

  const send = (b) => fetch("https://connect.squareup.com/v2/online-checkout/payment-links", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.SQUARE_ACCESS_TOKEN}`,
      "Square-Version": "2024-10-17",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(b),
  });
  let r = await send(body);
  let j = await r.json().catch(() => ({}));
  // Square rejects some emails/phones it can't validate: retry once without pre-filled contact info.
  if (r.status === 400 && Object.keys(pre).length) {
    console.log("square rejected prefill, retrying without it", JSON.stringify(j.errors || j).slice(0, 300));
    r = await send({ ...body, idempotency_key: ref + "-" + crypto.randomUUID(), pre_populated_data: undefined });
    j = await r.json().catch(() => ({}));
  }
  const url = j && j.payment_link && j.payment_link.url;
  if (!r.ok || !url) {
    console.log("square checkout failed", r.status, JSON.stringify(j.errors || j).slice(0, 500));
    return json({ ok: false, error: "square_error" }, 502);
  }
  return json({ ok: true, url, value: p.total / 100 });
}

export function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405);
}
