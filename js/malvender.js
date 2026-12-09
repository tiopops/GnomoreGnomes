/* Gnomore Gnomes — Malvender (campaña).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Qué objetos de la mochila se pueden malvender y por cuántos puntos de gloria.
     - Pintar su popup (mismo lenguaje que Reclutar/Tienda Goblin: reutiliza sus clases) y venderlos.
     - Decir si queda algo que vender (Malvender.hasSellable) — lo usa Campaign.isDesperate para el
       ingreso de consuelo — y pintar/apagar el icono del menú del Obelisco (syncButton).
   Pedido explícito: "malvender no debe estar dentro de reclutar, si no como otra opción encima del
   obelisco en el modo campaña" y "malvender es solo en el modo campaña de momento": el icono solo
   se ve en campaña (Campaign.active, sin tutorial); en partida rápida el menú queda como siempre.
   Venta = la mitad del precio de la Tienda Goblin (mínimo 1). Pedido explícito: "todo lo de la mochila
   debe poder venderse con malvender, incluso los recursos": objetos y pociones, cartas del Oráculo,
   reliquias, materiales de campaña y recursos del nivel (estos últimos de uno en uno, ya que se apilan). */

const MALVENDER_PRICE = { setarcoiris: 1, bevida: 2, atrapapinreles: 1, senuelo: 2, katapum: 3, totemvision: 1, oraculo_renacido: 3, oraculo_afortunado: 3, oraculo_eterno: 3 };
// Recursos del nivel y materiales de campaña: precio por UNIDAD.
const MALVENDER_RES_PRICE = { madera: 1, roca: 1, metal: 2, fragmento: 1, lana: 1, seda: 1, hierba: 1, colmillo: 2 };

// Descripción en el tono de Nizak (la de siempre del objeto vive en ITEM_DESCRIPTIONS; aquí solo la del tendero).
const MALVENDER_FLAVOR = {
  setarcoiris: "La comida favorita de los gnomos. Ahora, de los usureros.",
  bevida: "Sabe a medicina, cura a medias y cobra entera.",
  atrapapinreles: "Atrapa pinreles. Con suerte, también dedos de tendero.",
  senuelo: "Un gnomo de madera con muy mala idea dentro. Lo compro precisamente por eso.",
  katapum: "Cohete sin garantía. Si explota en mi tienda, no lo he visto.",
  totemvision: "Mira mucho y no dice nada. Mejor cliente que tú.",
  oraculo_renacido: "Una carta que te devuelve puntos al morir. Yo te devuelvo puntos antes. Más cómodo.",
  oraculo_afortunado: "Dicen que da suerte. A mí me la da: la compro barata.",
  oraculo_eterno: "Eterna, dice. Hasta que salga por esa puerta.",
  madera: "Madera. Cruje, pesa y no hace preguntas.",
  roca: "Una roca. Pregunto poco, pago menos.",
  metal: "Metal de verdad. Lo pagaría más caro, pero no se lo digas a nadie.",
  fragmento: "Un trozo de roca para tirar. Pequeño, pero con muy mala intención.",
  lana: "Lana de gnomo con fuerte olor a gnomo.",
  seda: "Seda fina. Lo único fino que ha pasado por mi tienda hoy.",
  hierba: "Hierba. La compro por kilos y la vendo por gramos.",
  colmillo: "Un colmillo. De quién es, no consta; de quién era, tampoco.",
  relic: "Una reliquia. Valía mucho para ti; para mí vale lo que pone en la etiqueta.",
  cpot: "Pócima artesanal. Pregunta a quién se la dio por los efectos secundarios.",
};

const Malvender = {
  _el: null,
  _sel: null,
  _busy: false,
  _btns: [],

  // De momento solo en campaña (sin tutorial).
  available() {
    return typeof Campaign !== "undefined" && Campaign.active && !!Campaign.run && !Campaign.run.tutorial && !Campaign.run.over;
  },

  priceOf(entry) {
    if (!entry) return 0;
    if (entry.kind === "resource") return MALVENDER_RES_PRICE[entry.resourceId] || 1;
    if (entry.kind === "mat") return MALVENDER_RES_PRICE[entry.matId] || 1;
    if (entry.kind === "relic") return Math.max(2, (entry.relic && entry.relic.durability) || 0);
    if (entry.itemId === "cpot") return Math.max(1, Math.ceil((entry.lvl || 1) / 2));
    return MALVENDER_PRICE[entry.itemId] || 0;
  },

  // Todo lo que hay en la mochila: reliquias, recursos, materiales y objetos (el mismo orden que sus huecos).
  entries() {
    if (typeof Backpack === "undefined" || !Backpack._allSlotEntries) return [];
    return Backpack._allSlotEntries().filter((it) => this.priceOf(it) > 0);
  },

  hasSellable() { return this.entries().length > 0; },
  // Puntos que sacarías vendiéndolo TODO (los recursos y materiales valen por unidad).
  totalValue() { return this.entries().reduce((n, e) => n + this.priceOf(e) * (e.count || 1), 0); },

  _name(entry) {
    if (entry.kind === "resource") return RESOURCE_TYPES[entry.resourceId].name;
    if (entry.kind === "mat") return typeof CampaignCamp !== "undefined" ? CampaignCamp.resName(entry.matId) : entry.matId;
    if (entry.kind === "relic") return RELIC_TYPES[entry.relic.relicId].name;
    if (entry.itemId === "cpot" && typeof CampaignCraft !== "undefined") return CampaignCraft.slotName(entry);
    return ITEM_TYPES[entry.itemId].name;
  },

  _icon(entry) {
    if (entry.kind === "resource") return `<img src="${RESOURCE_TYPES[entry.resourceId].iconUrl}" class="backpack-slot__icon" alt="">`;
    if (entry.kind === "mat") return `<span class="backpack-slot__icon backpack-slot__mat">${CampaignCamp._resIcon(entry.matId, true)}</span>`;
    if (entry.kind === "relic") return `<img src="${RELIC_TYPES[entry.relic.relicId].iconUrl}" class="backpack-slot__icon" alt="">`;
    if (entry.itemId === "cpot" && typeof CampaignCraft !== "undefined") {
      const d = CampaignCraft.def(entry.potId);
      if (d) return `<span class="backpack-slot__icon backpack-slot__pot">${CampaignCraft.ic(d)}</span>`;
    }
    const def = ITEM_TYPES[entry.itemId];
    return `<img src="${def.iconUrl}" class="backpack-slot__icon" alt="${def.name}">`;
  },

  _gloryIcon() {
    const img = document.querySelector(".glory-hud__icon");
    return img ? img.getAttribute("src") : "";
  },

  _chip(txt, id) {
    const src = this._gloryIcon();
    return `<div class="or-cost rc__cost" ${id ? `id="${id}"` : ""}><span class="or-chip__in"><b>${src ? `<img src="${src}" alt="">` : ""}<span>${txt}</span></b></span></div>`;
  },

  // ---------- Icono del menú del Obelisco ----------
  // Se crea siempre (el Obelisco se pinta antes de que Campaign.active esté a true) y aquí se decide si se ve y si está apagado.
  syncButton(btn) {
    if (!btn) return;
    const on = this.available();
    btn.style.display = on ? "" : "none";
    btn.classList.toggle("obelisk__menu-btn--off", on && !this.hasSellable());
  },
  registerButton(btn) { this._btns.push(btn); },
  syncAll() { this._btns.forEach((b) => this.syncButton(b)); },

  // ---------- Popup ----------
  open(obelisk) {
    if (!this.available() || this._el || this._busy) return;
    if (typeof Obelisks !== "undefined" && (Obelisks.gameOver || Obelisks._overlayEl)) return;
    if (typeof Turns !== "undefined" && obelisk && Turns.activeTeam !== obelisk.team) return;
    if (!this.hasSellable()) { if (typeof SFX !== "undefined" && SFX.dropFail) SFX.dropFail(); return; }
    SFX.click();
    this._obelisk = obelisk;
    this._sel = this.entries()[0].uid;
    const overlay = document.createElement("div");
    overlay.className = "backpack-overlay backpack-overlay--recruit backpack-overlay--malvender";
    overlay.addEventListener("click", () => this.close());
    const panel = document.createElement("div");
    panel.className = "backpack-panel backpack-panel--recruit";
    panel.addEventListener("click", (e) => e.stopPropagation());
    panel.innerHTML = `<div class="p5-banner backpack-panel__bg">
        <div class="p5-banner__label backpack-panel__title">${I18N.t("malv_title")}</div>
        <div class="mv-ptsrow"><div class="mv-pts"></div></div>
        <div class="backpack-slots backpack-slots--recruit"></div>
        <div class="backpack-desc"><p class="backpack-desc__text"></p></div>
        <button class="p5-banner p5-banner--action shop-buy-btn"><span class="p5-banner__label">${I18N.t("malv_btn")}</span></button>
      </div>
      <button class="backpack-close-btn" aria-label="${I18N.t("malv_close")}"><i class="ph ph-x backpack-close-btn__icon"></i></button>`;
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    this._el = overlay;
    this._panel = panel;
    panel.querySelector(".backpack-close-btn").addEventListener("click", (e) => { e.stopPropagation(); this.close(); });
    panel.querySelector(".shop-buy-btn").addEventListener("click", (e) => { e.stopPropagation(); this._ask(); });
    this._render();
    if (typeof Obelisks !== "undefined" && Obelisks._fitGeneric) Obelisks._fitGeneric(overlay, panel);
    requestAnimationFrame(() => overlay.classList.add("backpack-overlay--visible"));
  },

  close() {
    if (!this._el) return;
    const el = this._el;
    this._el = null;
    el.classList.remove("backpack-overlay--visible");
    if (typeof SFX !== "undefined" && SFX.back) SFX.back();
    setTimeout(() => el.remove(), 220);
    this.syncAll();
  },

  _render() {
    if (!this._el) return;
    const list = this.entries();
    if (!list.length) { this.close(); return; }
    if (!list.some((e) => e.uid === this._sel)) this._sel = list[0].uid;
    const pts = typeof Glory !== "undefined" ? Glory.points.player : 0;
    this._panel.querySelector(".mv-pts").innerHTML = this._chip(pts, "mvPtsChip");
    const slots = this._panel.querySelector(".backpack-slots");
    slots.innerHTML = "";
    list.forEach((it) => {
      const b = document.createElement("button");
      b.className = "backpack-slot" + (it.uid === this._sel ? " backpack-slot--selected" : "");
      b.dataset.uid = it.uid;
      b.innerHTML = this._icon(it) + `<span class="shop-slot__price"><span class="shop-slot__price__num">${it.count ? "×" + it.count : this.priceOf(it)}</span></span>`;
      b.addEventListener("click", (e) => { e.stopPropagation(); SFX.click(); this._sel = it.uid; this._render(); });
      slots.appendChild(b);
    });
    const it = list.find((e) => e.uid === this._sel);
    const flavor = MALVENDER_FLAVOR[it.kind === "resource" ? it.resourceId : it.kind === "mat" ? it.matId : it.kind === "relic" ? "relic" : it.itemId] || "";
    this._panel.querySelector(".backpack-desc__text").innerHTML =
      `<div class="rc"><div class="rc__head"><strong class="recruit-name rc__name">${this._name(it)}</strong>${this._chip("+" + this.priceOf(it))}</div><p class="rc__flavor">${flavor}</p></div>`;
    if (typeof Obelisks !== "undefined" && Obelisks._fitGeneric) this._refit();
  },

  _refit() {
    const panel = this._panel;
    if (!panel) return;
    panel.style.setProperty("--fit", "1");
    const W = panel.offsetWidth, H = panel.offsetHeight;
    if (!W || !H) return;
    const f = Math.min(1, (typeof POPUP_MAX_H !== "undefined" ? POPUP_MAX_H : 880) / H, (innerHeight * 0.97 - innerHeight * 0.015) / H, (innerWidth * 0.96) / W);
    panel.style.setProperty("--fit", f.toFixed(3));
    panel.style.setProperty("--top", Math.max(0, (innerHeight - H * f) / 2).toFixed(1) + "px");
  },

  // Confirmación (mismo panel que "Salir de la partida"): vender no tiene vuelta atrás.
  _ask() {
    const it = this.entries().find((e) => e.uid === this._sel);
    if (!it || this._busy) return;
    const el = document.createElement("div");
    el.className = "mp-overlay mp-overlay--visible mp-overlay--confirm";
    el.innerHTML = `<div class="mp-panel mp-panel--small p5-banner"><div class="mp-body"><div class="mp-wait">${I18N.t("malv_q", { n: (it.count ? "1 × " : "") + this._name(it), p: this.priceOf(it) })}</div><div class="mp-actions">
      <button type="button" class="p5-banner p5-banner--action mp-btn" data-act="yes" style="--p5-tone:#5a1d1d"><span class="p5-banner__label">${I18N.t("malv_btn")}</span></button>
      <button type="button" class="p5-banner p5-banner--action mp-btn" data-act="no" style="--p5-tone:#2b2733"><span class="p5-banner__label">${I18N.t("malv_no")}</span></button></div></div></div>`;
    el.addEventListener("click", (e) => { if (e.target === el) el.remove(); });
    el.querySelector('[data-act="no"]').addEventListener("click", () => { SFX.click(); el.remove(); });
    el.querySelector('[data-act="yes"]').addEventListener("click", () => { el.remove(); this._sell(it); });
    document.body.appendChild(el);
  },

  // Quita UNA unidad de lo vendido (los recursos y materiales se apilan; lo demás ocupa un hueco entero).
  _remove(it) {
    if (it.kind === "resource") Resources.counts[it.resourceId] = Math.max(0, (Resources.counts[it.resourceId] || 0) - 1);
    else if (it.kind === "mat") { const r = Campaign.run; if (r && r.mats) r.mats[it.matId] = Math.max(0, (r.mats[it.matId] || 0) - 1); }
    else if (it.kind === "relic") { const l = Relics.list("player"), i = l.findIndex((r) => "relic-" + r.uid === it.uid); if (i >= 0) l.splice(i, 1); if (Relics._refreshUi) Relics._refreshUi("player"); }
    else Backpack.inventory = Backpack.inventory.filter((e) => e.uid !== it.uid);
    if (Backpack._slotsEl && Backpack._renderSlots) Backpack._renderSlots();
  },

  _sell(it) {
    if (this._busy || !this._el) return;
    this._busy = true;
    const price = this.priceOf(it);
    const slot = it.count > 1 ? null : this._panel.querySelector(`.backpack-slot[data-uid="${it.uid}"]`);
    if (typeof SFX !== "undefined") { SFX.buy(); }
    if (slot) slot.classList.add("backpack-slot--out");
    setTimeout(() => {
      this._remove(it);
      if (typeof Glory !== "undefined") Glory.addNow("player", price);
      if (typeof SFX !== "undefined" && SFX.gloryCoin) SFX.gloryCoin(price);
      this._busy = false;
      this._render();
      const chip = this._el && this._el.querySelector("#mvPtsChip");
      if (chip && chip.animate) chip.animate([{ transform: "scale(1)" }, { transform: "scale(1.22,.82)" }, { transform: "scale(.94,1.1)" }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.7,.3,1)" });
      this.syncAll();
    }, 300);
  },
};
