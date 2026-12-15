(function () {
  const CFG = window.CATALOG_CONFIG || {};
  const PROMOS = window.PROMOS || { items: [] };
  const PAGE = 40;
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => "$" + Math.round(n).toLocaleString("es-CO");
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const waNumber = String(CFG.whatsapp || "").replace(/\D/g, "");
  const store = CFG.store || "Santos Parfum";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ---------- Productos ----------
  const ARABES = new Set(["LATTAFA", "ARMAF", "AFNAN", "BHARARA", "ORIENTICA", "AL HARAMAIN", "RASASI", "FRENCH AVENUE",
    "AHLI", "ILMIN", "GAME OF SPADES", "MAISON ALEXANDER", "PARIS CORNER", "AHMED MAGHRIBI", "RAVE", "DUMONT", "LORENZO"]);
  const isBody = (s) => /SPLASH|CREMA|MANTEQUILLA|AEROSOL|ARRURR?U|KIT CORPORAL/.test(s);
  const isSet = (s) => /COFRE|ESTUCHE|SET |SET$|COMBO|COLLECTION|KIT/.test(s);

  const PRODUCTS = (window.PRODUCTS || []).map((p, i) => {
    const parts = p.name.split(" - ");
    const brand = parts.length > 1 ? parts[0].trim() : p.brand;
    const title = parts.length > 1 ? parts.slice(1).join(" · ") : p.name;
    const cats = [];
    if (isBody(p.name)) cats.push("cuerpo");
    else if (ARABES.has(brand) || ARABES.has(p.brand)) cats.push("arabes");
    else cats.push("disenador");
    if (isSet(p.name)) cats.push("regalo");
    return { ...p, brand, title, cats, order: i };
  });
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));

  // ---------- Promociones ----------
  const promos = PROMOS.items
    .map((pr) => {
      const items = pr.products.map((id) => byId.get(id)).filter(Boolean);
      if (items.length !== pr.products.length) return null; // promo con un producto que ya no está
      const before = items.reduce((s, p) => s + p.price, 0);
      return { ...pr, items, before, image: items[0].image, isPromo: true };
    })
    .filter(Boolean);
  promos.forEach((pr) => byId.set(pr.id, pr));

  // Destacados: primero los productos de las promociones
  const featuredRank = new Map();
  promos.forEach((pr) => pr.items.forEach((p) => { if (!featuredRank.has(p.id)) featuredRank.set(p.id, featuredRank.size); }));

  const pct = (pr) => Math.round((1 - pr.price / pr.before) * 100);
  const pics = (pr) => pr.items.map((p) => `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`).join("");

  $("promoRow").innerHTML = promos.map((pr) => `
    <article class="promo">
      <div class="promo-pics">${pics(pr)}
        <span class="ribbon">${esc(pr.tag || "Navidad")}</span>
        <span class="off">-${pct(pr)}%</span>
      </div>
      <div class="promo-body">
        <h3>${esc(pr.name)}</h3>
        <p>${esc(pr.text)}</p>
        <div class="prices"><s>${fmt(pr.before)}</s><strong>${fmt(pr.price)}</strong></div>
        <button class="btn gold" data-add="${esc(pr.id)}">Agregar combo</button>
      </div>
    </article>`).join("");
  $("promoValid").textContent = PROMOS.validUntil || "";

  // ---------- Ventana de Navidad ----------
  $("xmasTitle").textContent = PROMOS.title || "Promociones de Navidad";
  $("xmasSub").textContent = PROMOS.subtitle || "";
  $("xmasValid").textContent = PROMOS.validUntil || "";
  $("xmasList").innerHTML = promos.map((pr) => `
    <div class="xmas-item">
      <div class="pics">${pics(pr)}</div>
      <div>
        <span class="tag">${esc(pr.tag || "Navidad")} · -${pct(pr)}%</span>
        <h3>${esc(pr.name)}</h3>
        <div class="prices"><s>${fmt(pr.before)}</s><strong>${fmt(pr.price)}</strong></div>
        <button class="btn gold" data-add="${esc(pr.id)}">Agregar</button>
      </div>
    </div>`).join("");

  function openXmas(open) {
    $("xmasModal").classList.toggle("open", open);
    $("xmasModal").setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) { try { sessionStorage.setItem("santos-xmas", "1"); } catch (e) {} }
  }
  $("closeXmas").addEventListener("click", () => openXmas(false));
  $("xmasGo").addEventListener("click", () => { openXmas(false); $("catalogo").scrollIntoView(); });
  $("xmasModal").addEventListener("click", (e) => { if (e.target.id === "xmasModal") openXmas(false); });

  // Nieve
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    document.querySelectorAll(".snow").forEach((box) => {
      let html = "";
      for (let i = 0; i < 38; i++) {
        const size = 6 + Math.random() * 12;
        html += `<span class="flake" style="left:${Math.random() * 100}%;font-size:${size}px;` +
          `animation-duration:${7 + Math.random() * 9}s;animation-delay:${-Math.random() * 14}s;` +
          `--dx:${Math.round(Math.random() * 80 - 40)}px;opacity:${0.4 + Math.random() * 0.5}">❄</span>`;
      }
      box.innerHTML = html;
    });
  }

  // ---------- Catálogo ----------
  const CATS = [
    ["", "Todos"],
    ["arabes", "Árabes"],
    ["disenador", "Diseñador"],
    ["regalo", "Estuches y cofres"],
    ["cuerpo", "Splash y cremas"]
  ];
  let cat = "";
  let shown = PAGE;
  $("chips").innerHTML = CATS.map(([k, label]) =>
    `<button class="chip" role="tab" data-cat="${k}" aria-selected="${k === cat}">${label}</button>`).join("");

  const brands = [...new Set(PRODUCTS.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, "es"));
  $("brand").insertAdjacentHTML("beforeend", brands.map((b) => `<option>${esc(b)}</option>`).join(""));

  function filtered() {
    const q = norm($("q").value.trim());
    const brand = $("brand").value;
    let list = PRODUCTS.filter((p) =>
      (!q || norm(p.name + " " + p.brand).includes(q)) &&
      (!brand || p.brand === brand) &&
      (!cat || p.cats.includes(cat)));
    const s = $("sort").value;
    const rank = (p) => (featuredRank.has(p.id) ? featuredRank.get(p.id) : 1e4 + p.order);
    if (s === "low") list = list.slice().sort((a, b) => a.price - b.price);
    else if (s === "high") list = list.slice().sort((a, b) => b.price - a.price);
    else if (s === "name") list = list.slice().sort((a, b) => a.name.localeCompare(b.name, "es"));
    else list = list.slice().sort((a, b) => rank(a) - rank(b));
    return list;
  }

  function card(p) {
    return `<article class="card">
      <div class="pic"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></div>
      <div class="body">
        <span class="brand">${esc(p.brand)}</span>
        <h3 class="name">${esc(p.title)}</h3>
        <span class="price">${fmt(p.price)}</span>
        <button class="add" data-add="${esc(p.id)}">Agregar al pedido</button>
      </div>
    </article>`;
  }

  function render() {
    const list = filtered();
    $("count").textContent = `${list.length} ${list.length === 1 ? "producto" : "productos"}`;
    $("grid").innerHTML = list.length
      ? list.slice(0, shown).map(card).join("")
      : `<p class="empty">No encontramos fragancias con esa búsqueda.</p>`;
    $("more").parentElement.hidden = shown >= list.length;
  }

  // ---------- Pedido ----------
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem("santos-cart") || "{}"); } catch (e) { cart = {}; }
  for (const id of Object.keys(cart)) if (!byId.has(id)) delete cart[id];

  function saveCart() {
    try { localStorage.setItem("santos-cart", JSON.stringify(cart)); } catch (e) {}
    renderCart();
  }

  const itemName = (it) => (it.isPromo ? `🎁 ${it.name}` : it.name);

  function renderCart() {
    const ids = Object.keys(cart);
    const units = ids.reduce((s, id) => s + cart[id], 0);
    const total = ids.reduce((s, id) => s + cart[id] * byId.get(id).price, 0);
    $("cartCount").textContent = units;
    $("cartTotal").textContent = fmt(total);
    $("sendWa").disabled = units === 0;
    $("cartList").innerHTML = ids.length
      ? ids.map((id) => {
          const it = byId.get(id);
          const sub = it.isPromo ? `<div class="p">${esc(it.items.map((p) => p.title).join(" + "))}</div>` : "";
          return `<li>
            <img src="${esc(it.image)}" alt="">
            <div><div class="n">${esc(itemName(it))}</div>${sub}<div class="p">${fmt(it.price)} c/u</div></div>
            <div class="qty">
              <button data-dec="${esc(id)}" aria-label="Quitar uno">−</button>
              <span>${cart[id]}</span>
              <button data-inc="${esc(id)}" aria-label="Agregar uno">+</button>
            </div>
          </li>`;
        }).join("")
      : `<li class="empty">Aún no has agregado fragancias.</li>`;
  }

  let toastTimer;
  function toast(msg) {
    $("toast").textContent = msg;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 1800);
  }

  function addToCart(id, btn) {
    if (!byId.has(id)) return;
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    toast("✓ Agregado a tu pedido");
    if (btn) {
      const old = btn.textContent;
      btn.classList.add("done");
      btn.textContent = "✓ Agregado";
      setTimeout(() => { btn.classList.remove("done"); btn.textContent = old; }, 900);
    }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (b) addToCart(b.dataset.add, b);
  });

  function openCart(open) {
    $("drawer").classList.toggle("open", open);
    $("drawer").setAttribute("aria-hidden", String(!open));
  }

  // Mensaje de WhatsApp: sin referencias, solo nombres, cantidades y precios
  function waLink(text) {
    return `https://wa.me/${waNumber}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  }

  // ---------- Eventos ----------
  ["brand", "sort"].forEach((id) => $(id).addEventListener("input", () => { shown = PAGE; render(); }));
  $("q").addEventListener("input", () => {
    shown = PAGE; render();
    if ($("q").value && window.scrollY < $("catalogo").offsetTop - 200) $("catalogo").scrollIntoView();
  });
  $("chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    cat = c.dataset.cat;
    document.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-selected", String(x === c)));
    shown = PAGE; render();
  });
  $("more").addEventListener("click", () => { shown += PAGE; render(); });

  $("cartList").addEventListener("click", (e) => {
    const inc = e.target.dataset.inc, dec = e.target.dataset.dec;
    if (inc) cart[inc]++;
    if (dec && --cart[dec] <= 0) delete cart[dec];
    if (inc || dec) saveCart();
  });

  $("cartBtn").addEventListener("click", () => openCart(true));
  $("closeCart").addEventListener("click", () => openCart(false));
  $("drawer").addEventListener("click", (e) => { if (e.target.id === "drawer") openCart(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { openCart(false); openXmas(false); } });
  $("clearCart").addEventListener("click", () => { cart = {}; saveCart(); });

  const hello = `Hola ${store}, quiero información sobre sus perfumes.`;
  $("waFloat").href = waLink(hello);
  $("footWa").href = waLink(hello);

  $("sendWa").addEventListener("click", () => {
    const ids = Object.keys(cart);
    if (!ids.length) return;
    if (!waNumber) { alert("El número de WhatsApp de la tienda aún no está configurado."); return; }
    let total = 0;
    const lines = ids.map((id) => {
      const it = byId.get(id);
      total += it.price * cart[id];
      const extra = it.isPromo ? ` (${it.items.map((p) => p.name).join(" + ")})` : "";
      return `• ${cart[id]} x ${it.isPromo ? "Promo Navidad: " + it.name : it.name}${extra} — ${fmt(it.price * cart[id])}`;
    });
    const msg = `Hola ${store}, quiero hacer este pedido:\n\n${lines.join("\n")}\n\nTotal: ${fmt(total)}`;
    window.open(waLink(msg), "_blank", "noopener");
  });

  render();
  renderCart();

  let seen = false;
  try { seen = sessionStorage.getItem("santos-xmas") === "1"; } catch (e) {}
  if (promos.length && !seen) setTimeout(() => openXmas(true), 350);
})();
