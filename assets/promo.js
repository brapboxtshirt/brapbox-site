// Year-end deal promo: a small pill under the nav bar plus a full promo banner in each page.
// Hides itself after Jan 10, 2027 (Pacific). The order page has its own banner, so it skips there.
// To turn it off early, delete the <script src="/assets/promo.js"> tag from each page.
(()=>{
  const END = Date.parse("2027-01-11T08:00:00Z");
  if (Date.now() >= END || location.pathname.indexOf("/order-shirts/") === 0) return;
  const days = Math.ceil((END - Date.now()) / 864e5);
  const st = document.createElement("style");
  st.textContent = `
.bb-promo{pointer-events:auto;display:flex;justify-content:center;margin:8px 16px 0}
.bb-promo a{display:inline-flex;align-items:center;gap:10px;max-width:100%;padding:7px 8px 7px 14px;border-radius:999px;background:#F8991D;color:#120700;font:600 .86rem/1.25 Archivo,'Helvetica Neue',Arial,sans-serif;text-decoration:none;box-shadow:0 6px 24px rgba(0,0,0,.35)}
.bb-promo a:hover{background:#ffab3d}.bb-promo b{font-weight:800}
.bb-promo i{font-style:normal;white-space:nowrap;padding:4px 10px;border-radius:999px;background:#120700;color:#F8991D;font-weight:700}
@media (max-width:560px){.bb-promo .lg{display:none}}
.bbp{position:relative;overflow:hidden;margin:clamp(24px,4vw,44px) 0;border-radius:28px;color:#120700;font-family:Archivo,'Helvetica Neue',Arial,sans-serif;background:repeating-linear-gradient(-45deg,#F8991D 0 22px,#f39114 22px 44px);display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);text-align:left}
.bbp *{box-sizing:border-box}
.bbp-copy{padding:clamp(22px,4vw,40px)}
.bbp-kick{display:inline-block;margin:0 0 10px;font-family:inherit;font-weight:800;font-size:.74rem;line-height:1;letter-spacing:.16em;text-transform:uppercase;background:#120700;color:#F8991D;padding:7px 12px;border-radius:6px;transform:rotate(-2deg)}
.bbp-h{margin:0;font-family:inherit;font-weight:900;font-stretch:125%;text-transform:uppercase;line-height:.95;font-size:clamp(1.9rem,4.2vw,3.2rem);color:#120700;letter-spacing:0}
.bbp-h b{color:#fff;-webkit-text-stroke:2.5px #120700;paint-order:stroke fill;text-shadow:4px 4px 0 #120700}
.bbp-sub{margin:12px 0 0;font-size:1rem;font-weight:600;max-width:44ch;line-height:1.45;color:#120700}
.bbp-cta{display:inline-flex;align-items:center;gap:10px;margin-top:18px;padding:14px 22px;border-radius:999px;background:#120700;color:#fff;font-family:inherit;font-weight:800;font-size:1rem;line-height:1;text-decoration:none;box-shadow:5px 5px 0 rgba(18,7,0,.35)}
.bbp-cta:hover{transform:translate(-2px,-2px);color:#fff}.bbp-cta span{color:#F8991D}
.bbp-art{position:relative;min-height:280px;background:#1b1b1d}
.bbp-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 60%;opacity:0;transition:opacity 1s;border-radius:0;margin:0}
.bbp-art img.on{opacity:1}
.bbp-art::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(243,145,20,1) 0,rgba(243,145,20,0) 18%)}
.bbp-stamp{position:absolute;z-index:2;top:14px;right:14px;width:100px;height:100px;border-radius:50%;display:grid;place-content:center;text-align:center;background:#120700;color:#fff;transform:rotate(12deg);box-shadow:0 0 0 4px #F8991D,0 0 0 7px #120700,0 10px 24px rgba(0,0,0,.35)}
.bbp-stamp small{font-family:inherit;font-weight:700;font-size:.64rem;line-height:1.2;letter-spacing:.18em;text-transform:uppercase;color:#F8991D}
.bbp-stamp b{font-family:inherit;font-weight:900;font-size:1.3rem;line-height:1;font-stretch:125%}
.bbp-stamp em{font-family:inherit;font-weight:700;font-size:.62rem;line-height:1.3;font-style:normal;color:#F8991D}
.bbp-cap{position:absolute;z-index:2;right:12px;bottom:10px;font-family:inherit;font-weight:600;font-size:.68rem;line-height:1;color:#fff;background:rgba(0,0,0,.45);padding:5px 9px;border-radius:999px}
@media (max-width:760px){.bbp{grid-template-columns:1fr}.bbp-art{min-height:240px}.bbp-art::after{background:linear-gradient(180deg,rgba(243,145,20,1) 0,rgba(243,145,20,0) 16%)}}
@media (prefers-reduced-motion:reduce){.bbp-art img{transition:none}}`;
  document.head.appendChild(st);

  // small pill under the nav
  const w = document.querySelector(".nav .wrap");
  if (w) {
    const d = document.createElement("div");
    d.className = "bb-promo";
    d.innerHTML = '<a href="/order-shirts/"><span><b>Year-end deal:</b> custom tees from $7.44<span class="lg">, ends Jan 10</span></span><i>Order now →</i></a>';
    w.appendChild(d);
  }

  // full banner
  const pics = [["stack-cream", "Stack of cream tees with a coffee shop logo"], ["stack-navy", "Stack of navy tees with a realty logo"], ["stack-safety", "Stack of safety green tees with a construction logo"], ["stack-royal", "Stack of royal blue tees with a plumbing logo"]];
  const b = document.createElement("aside");
  b.className = "bbp";
  b.setAttribute("aria-label", "Year-end deal");
  b.innerHTML = `<div class="bbp-copy"><p class="bbp-kick">Year-end deal</p>
<h2 class="bbp-h">Custom tees from <b>$7.44</b></h2>
<p class="bbp-sub">All inclusive: the t-shirt and the printing, no setup fees. Free shipping on 144+. Pick your pack and pay online.</p>
<a class="bbp-cta" href="/order-shirts/">Order now <span aria-hidden="true">→</span></a></div>
<div class="bbp-art">${pics.map((p, i) => `<img src="/p/promo/${p[0]}.jpg" alt="${p[1]}"${i ? ' loading="lazy"' : ' class="on"'}>`).join("")}
<div class="bbp-stamp"><small>Ends</small><b>JAN 10</b><em>${days > 1 ? days + " days left" : "Last day!"}</em></div><span class="bbp-cap">Sample designs</span></div>`;

  // where it goes: right after the page's hero
  const q = s => document.querySelector(s);
  const home = q("#what-we-print");
  const after = q("main .hs-hero") || q("main .ctas") || q("main .ct");
  if (home) {
    b.style.marginInline = "max(16px,calc((100vw - 1320px)/2 + 16px))";
    home.parentNode.insertBefore(b, home);
  } else if (after) after.insertAdjacentElement("afterend", b);
  else { const m = q("main .wrap") || q("main"); if (!m) return; m.prepend(b); }

  const imgs = b.querySelectorAll(".bbp-art img");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let i = 0;
    setInterval(() => { imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); }, 3500);
  }
})();
