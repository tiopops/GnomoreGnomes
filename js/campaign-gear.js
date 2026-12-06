/* Gnomore Gnomes — TALISMANES de campaña (equipo con ranuras).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - El catálogo de talismanes (GEAR_DEFS): cada uno sube de nivel con recursos (profundidad) y a nivel alto
       cambia cómo funciona (giro), no solo los números.
     - Las ranuras de equipo: se empieza con 2 y se compran la 3ª y la 4ª (cada una más cara).
     - Un talismán exclusivo por cada Hada rescatada (rejugabilidad: sin el hada del nivel N no se ve).
     - La pestaña TALISMANES de la pantalla de campaña, las fichas equipadas de la franja del mapa, el chip de
       "botín en juego" del HUD y la "próxima meta" (se ve lo cerca que estás de lo siguiente que puedes comprar).
   Guardado: SIN campos nuevos en la base de datos (las reglas de Firebase no cambian). Todo vive dentro del mapa
   `up` de Campaign.s: "g_<id>" = nivel, "eq" = máscara de bits de lo equipado, "slots" = ranuras extra compradas.
   El motor y js/campaign.js solo llaman a los ganchos de aquí, protegidos con `typeof CampaignGear`. */

const GEAR_BASE_SLOTS = 2;
const GEAR_MAX_EXTRA = 2;
// Coste de la ranura 3ª y 4ª (crece con cada una).
const GEAR_SLOT_COST = [{ madera: 18, roca: 12, metal: 5, p: 8 }, { madera: 30, roca: 24, metal: 12, p: 14 }];

// val[nivel-1] = número del efecto; twist = nivel desde el que se activa el giro (0 = no tiene).
const GEAR_DEFS = [
  { id: "saqueador", icon: "ph-skull", acc: "#d9566b", max: 3, twist: 3, val: [3, 2, 1],
    cost: [{ roca: 5, metal: 1, p: 3 }, { roca: 9, metal: 3, p: 6 }, { roca: 14, metal: 5, p: 9 }] },
  { id: "racha", icon: "ph-lightning", acc: "#ffcf3f", max: 3, twist: 3, val: [1, 2, 3],
    cost: [{ madera: 5, roca: 2, p: 3 }, { madera: 9, roca: 5, p: 6 }, { madera: 14, roca: 8, p: 9 }] },
  { id: "paracaidas", icon: "ph-parachute", acc: "#5d93e0", max: 3, twist: 3, val: [10, 20, 30],
    cost: [{ madera: 6, metal: 1, p: 3 }, { madera: 10, metal: 3, p: 6 }, { madera: 15, metal: 5, p: 9 }] },
  { id: "ganzua", icon: "ph-key", acc: "#e08a3c", max: 3, twist: 3, val: [2, 4, 4],
    cost: [{ madera: 4, roca: 3, p: 3 }, { madera: 8, roca: 6, p: 6 }, { madera: 12, roca: 9, p: 9 }] },
  { id: "ojo", icon: "ph-eye", acc: "#5fa84a", max: 3, twist: 0, val: [1, 2, 3],
    cost: [{ madera: 4, roca: 3, p: 3 }, { madera: 8, roca: 6, p: 6 }, { madera: 12, roca: 9, p: 9 }] },
  // Exclusivos de Hada: solo aparecen cuando rescatas el hada de ese nivel (estrella turquesa).
  { id: "hada1", fairy: 1, icon: "ph-butterfly", acc: "#4fe3d0", max: 2, twist: 0, val: [1, 2],
    cost: [{ madera: 8, roca: 8, metal: 2, p: 4 }, { madera: 16, roca: 16, metal: 6, p: 8 }] },
  { id: "hada2", fairy: 2, icon: "ph-sparkle", acc: "#4fe3d0", max: 2, twist: 0, val: [2, 4],
    cost: [{ madera: 8, roca: 8, metal: 2, p: 4 }, { madera: 16, roca: 16, metal: 6, p: 8 }] },
  { id: "hada3", fairy: 3, icon: "ph-star-four", acc: "#4fe3d0", max: 2, twist: 0, val: [1, 2],
    cost: [{ madera: 8, roca: 8, metal: 2, p: 4 }, { madera: 16, roca: 16, metal: 6, p: 8 }] },
  { id: "hada4", fairy: 4, icon: "ph-hourglass-high", acc: "#4fe3d0", max: 2, twist: 0, val: [1, 2],
    cost: [{ madera: 8, roca: 8, metal: 2, p: 4 }, { madera: 16, roca: 16, metal: 6, p: 8 }] },
];
const GEAR_SAVE_CAP = 75; // % máximo del botín que se salva al caer (Red de seguridad + Paracaídas)

(function registerGearStrings() {
  const es = {
    cmp_tab_gear: "TALISMANES", cmp_g_title: "TALISMANES", cmp_g_slots: "RANURAS", cmp_g_empty: "Vacía",
    cmp_g_equip: "Equipar", cmp_g_unequip: "Quitar", cmp_g_full: "Sin ranuras", cmp_g_get: "Conseguir", cmp_g_up: "Mejorar", cmp_g_max: "MÁX.",
    cmp_g_slot_buy: "Ranura {n}", cmp_g_slot_d: "Una ranura más para llevar otro talismán a la fase.",
    cmp_g_locked: "Rescata el hada del nivel {n} (3 estrellas y sacarla con vida) para desbloquearlo.",
    cmp_g_fairy_tag: "EXCLUSIVO DE HADA", cmp_g_next: "Siguiente", cmp_g_twist: "Giro",
    cmp_g_goal: "Próxima meta", cmp_g_goal_now: "¡Ya puedes comprar!", cmp_g_hint: "Equipa los talismanes antes de entrar a una fase. Sube de nivel los que uses y compra ranuras para llevar más.",
    cmp_g_chips: "Talismanes", cmp_g_none: "Sin talismanes", cmp_g_streak: "RACHA x{n}", cmp_g_streak_t: "¡RACHA x3! +1 turno", cmp_g_bag: "En juego",
    cmp_g_kept: "El Paracaídas salva {n} gnomo(s).", cmp_g_unlock: "Talismán nuevo: {name}.",
    cmp_g_saqueador_n: "Colmillo saqueador", cmp_g_saqueador_d: "Los neutrales derrotados sueltan botín: 1 recurso cada {v} bajas. Los muertos no protestan.", cmp_g_saqueador_t: "Además, +1 punto por cada baja.",
    cmp_g_racha_n: "Racha de estampador", cmp_g_racha_d: "Si estampas un gnomo en turnos seguidos, cada estampado gana +{v} punto(s) extra por cada turno de la racha (máximo x4). Si fallas un turno, se acaba la racha.", cmp_g_racha_t: "A la tercera seguida ganas 1 turno extra (una vez por fase).",
    cmp_g_paracaidas_n: "Paracaídas de emergencia", cmp_g_paracaidas_d: "Si caes, te salvas un {v}% más del botín (se suma a la Red de seguridad, máx. 75%). Caer con estilo, pero con los bolsillos llenos.", cmp_g_paracaidas_t: "Y conservas la mitad de los gnomos que habías estampado.",
    cmp_g_ganzua_n: "Ganzúa oxidada", cmp_g_ganzua_d: "Abrir un campamento da +{v} puntos al instante. Las cerraduras nunca fueron su fuerte.", cmp_g_ganzua_t: "Y 1 recurso al azar de regalo.",
    cmp_g_ojo_n: "Ojo de duende", cmp_g_ojo_d: "Ves más lejos: +{v} de visión. Y lo que ves no te gusta.", cmp_g_ojo_t: "",
    cmp_g_hada1_n: "Alas de hada", cmp_g_hada1_d: "+{v} de población máxima. El hada te presta amigos.", cmp_g_hada1_t: "",
    cmp_g_hada2_n: "Reserva estelar", cmp_g_hada2_d: "Empiezas con +{v} puntos de partida (no se extraen). Un regalito de polvo de hada.", cmp_g_hada2_t: "",
    cmp_g_hada3_n: "Lluvia de estrellas", cmp_g_hada3_d: "+{v} punto(s) extra por cada baja enemiga. Hasta las estrellas quieren verlos caer.", cmp_g_hada3_t: "",
    cmp_g_hada4_n: "Arena del tiempo", cmp_g_hada4_d: "+{v} turno(s) en todas las fases. El hada le hace trampas al reloj.", cmp_g_hada4_t: "",
  };
  const en = {
    cmp_tab_gear: "TALISMANS", cmp_g_title: "TALISMANS", cmp_g_slots: "SLOTS", cmp_g_empty: "Empty",
    cmp_g_equip: "Equip", cmp_g_unequip: "Remove", cmp_g_full: "No slots", cmp_g_get: "Get", cmp_g_up: "Upgrade", cmp_g_max: "MAX",
    cmp_g_slot_buy: "Slot {n}", cmp_g_slot_d: "One more slot to take another talisman into a level.",
    cmp_g_locked: "Rescue the fairy of level {n} (3 stars and get her out alive) to unlock it.",
    cmp_g_fairy_tag: "FAIRY EXCLUSIVE", cmp_g_next: "Next", cmp_g_twist: "Twist",
    cmp_g_goal: "Next goal", cmp_g_goal_now: "You can buy it now!", cmp_g_hint: "Equip your talismans before entering a level. Level up the ones you use and buy slots to carry more.",
    cmp_g_chips: "Talismans", cmp_g_none: "No talismans", cmp_g_streak: "STREAK x{n}", cmp_g_streak_t: "STREAK x3! +1 turn", cmp_g_bag: "At stake",
    cmp_g_kept: "The Parachute saves {n} gnome(s).", cmp_g_unlock: "New talisman: {name}.",
    cmp_g_saqueador_n: "Looter's Fang", cmp_g_saqueador_d: "Defeated neutrals drop loot: 1 resource every {v} kills. The dead don't complain.", cmp_g_saqueador_t: "Also, +1 point for every kill.",
    cmp_g_racha_n: "Stamper's Streak", cmp_g_racha_d: "Slam a gnome on back-to-back turns and each slam earns +{v} extra point(s) per turn of the streak (max x4). Miss a turn and the streak is over.", cmp_g_racha_t: "On the third in a row you gain 1 extra turn (once per level).",
    cmp_g_paracaidas_n: "Emergency Parachute", cmp_g_paracaidas_d: "If you fall, you save {v}% more of the loot (adds to the Safety net, max 75%). Falling in style, but with full pockets.", cmp_g_paracaidas_t: "And you keep half of the gnomes you had slammed.",
    cmp_g_ganzua_n: "Rusty Lockpick", cmp_g_ganzua_d: "Opening a camp gives +{v} points instantly. Locks were never their strong suit.", cmp_g_ganzua_t: "And 1 random resource as a gift.",
    cmp_g_ojo_n: "Goblin Eye", cmp_g_ojo_d: "You see further: +{v} vision. And you don't like what you see.", cmp_g_ojo_t: "",
    cmp_g_hada1_n: "Fairy Wings", cmp_g_hada1_d: "+{v} max population. The fairy lends you friends.", cmp_g_hada1_t: "",
    cmp_g_hada2_n: "Starry Reserve", cmp_g_hada2_d: "You start with +{v} match points (not extracted). A little gift of fairy dust.", cmp_g_hada2_t: "",
    cmp_g_hada3_n: "Star Shower", cmp_g_hada3_d: "+{v} extra point(s) for every enemy kill. Even the stars want to watch them fall.", cmp_g_hada3_t: "",
    cmp_g_hada4_n: "Hourglass Sand", cmp_g_hada4_d: "+{v} turn(s) in every level. The fairy cheats the clock.", cmp_g_hada4_t: "",
  };
  Object.assign(STRINGS.es, es);
  Object.assign(STRINGS.en, en);
})();

const CampaignGear = {
  t(k, v) { return I18N.t(k, v); },
  def(id) { return GEAR_DEFS.find((d) => d.id === id); },
  _up() { return (typeof Campaign !== "undefined" && Campaign.s && Campaign.s.up) || {}; },
  _bit(id) { return 1 << GEAR_DEFS.findIndex((d) => d.id === id); },

  // ---------- Estado ----------
  level(id) { return this._up()["g_" + id] || 0; },
  available(d) { return !d.fairy || (typeof Campaign !== "undefined" && Campaign.fairyDone(d.fairy)); },
  owned(id) { const d = this.def(id); return !!d && this.available(d) && this.level(id) > 0; },
  equipped(id) { return this.owned(id) && !!((this._up().eq || 0) & this._bit(id)); },
  slots() { return typeof CampaignCamp !== "undefined" ? CampaignCamp.slots() : GEAR_BASE_SLOTS; }, // la Fogata decide: nivel 1 → 2 ranuras, nivel 2 → 3, nivel 3 → 4
  equippedList() { return GEAR_DEFS.filter((d) => this.equipped(d.id)); },
  freeSlots() { return this.slots() - this.equippedList().length; },
  // Nivel con el que cuenta un talismán en la partida (0 si no está equipado, en el tutorial o fuera de Campaña).
  eff(id) {
    if (typeof Campaign === "undefined" || !Campaign.active || !Campaign.run || Campaign.run.tutorial) return 0;
    return this.equipped(id) ? this.level(id) : 0;
  },
  _val(id) { const l = this.eff(id), d = this.def(id); return l > 0 ? d.val[l - 1] : 0; },
  // Bonos numéricos que se suman a las mejoras de campaña (los lee js/campaign.js y el motor vía Campaign.bonus).
  bonus(name) {
    switch (name) {
      case "pop": return this._val("hada1");
      case "start": return this._val("hada2");
      case "cazador": return this._val("hada3");
      case "turnos": return this._val("hada4");
      case "vision": return this._val("ojo");
      default: return 0;
    }
  },
  // % del botín que se salva al caer.
  saveRate() { return this._val("paracaidas") / 100; },
  keepGnomes() { return this.eff("paracaidas") >= 3; },

  // ---------- Compra / equipar ----------
  _persist() { Campaign.persist(); Campaign.render(); },
  buyLevel(id) {
    const d = this.def(id);
    if (!d || !this.available(d)) return;
    const lv = this.level(id);
    if (lv >= d.max || !Campaign.canPay(d.cost[lv])) return;
    Campaign.pay(d.cost[lv]);
    Campaign.s.up["g_" + id] = lv + 1;
    if (lv === 0 && this.freeSlots() > 0) Campaign.s.up.eq = (Campaign.s.up.eq || 0) | this._bit(id); // el primero que consigues se equipa solo si hay hueco
    if (typeof SFX !== "undefined" && SFX.buy) SFX.buy();
    this._persist();
  },
  buySlot() {
    const n = this._up().slots || 0;
    if (n >= GEAR_MAX_EXTRA || !Campaign.canPay(GEAR_SLOT_COST[n])) return;
    Campaign.pay(GEAR_SLOT_COST[n]);
    Campaign.s.up.slots = n + 1;
    if (typeof SFX !== "undefined" && SFX.buy) SFX.buy();
    this._persist();
  },
  toggle(id) {
    if (!this.owned(id)) return;
    const on = this.equipped(id);
    if (!on && this.freeSlots() <= 0) { if (typeof SFX !== "undefined" && SFX.dropFail) SFX.dropFail(); return; }
    Campaign.s.up.eq = on ? ((Campaign.s.up.eq || 0) & ~this._bit(id)) : ((Campaign.s.up.eq || 0) | this._bit(id));
    if (!Campaign.s.up.eq) delete Campaign.s.up.eq;
    if (typeof SFX !== "undefined") { if (on && SFX.back) SFX.back(); else if (SFX.click) SFX.click(); }
    this._persist();
  },
  // Si se pierde un hada o cambia la cuenta, no se puede llevar más de lo que caben las ranuras.
  sanitize() {
    const s = Campaign.s; if (!s) return;
    const list = GEAR_DEFS.filter((d) => this.equipped(d.id));
    let eq = 0; list.slice(0, this.slots()).forEach((d) => { eq |= this._bit(d.id); });
    if (eq) s.up.eq = eq; else delete s.up.eq;
  },

  // ---------- Pantalla de campaña ----------
  _desc(d, lvShown) { return this.t("cmp_g_" + d.id + "_d", { v: d.val[Math.max(0, lvShown - 1)] }); },
  _card(d) {
    const t = (k, v) => this.t(k, v);
    const lv = this.level(d.id), avail = this.available(d), max = lv >= d.max, on = this.equipped(d.id);
    const pips = Array.from({ length: d.max }, (_, i) => `<i class="camp-pip${i < lv ? " camp-pip--on" : ""}"></i>`).join("");
    const tag = d.fairy ? `<span class="gear-tag">${t("cmp_g_fairy_tag")}</span>` : "";
    if (!avail) {
      return `<div class="camp-card camp-card--rel gear-card gear-card--locked" style="--acc:${d.acc}">
        <div class="camp-card__head"><span class="camp-card__badge"><i class="ph-fill ph-lock-simple camp-card__icon"></i></span><div class="camp-card__txt"><b>${t("cmp_g_" + d.id + "_n")}</b>${tag}<span>${t("cmp_g_locked", { n: d.fairy })}</span></div></div></div>`;
    }
    const showLv = lv || 1;
    const twistOn = d.twist && lv >= d.twist, twistTxt = d.twist ? t("cmp_g_" + d.id + "_t") : "";
    const nxt = !max && lv > 0 ? `<span class="gear-next"><b>${t("cmp_g_next")}:</b> ${this._desc(d, lv + 1)}</span>` : "";
    const costHtml = max ? "" : Campaign._costHtml(d.cost[lv]);
    const can = !max && Campaign.canPay(d.cost[lv]);
    const equipLbl = on ? t("cmp_g_unequip") : (this.freeSlots() > 0 ? t("cmp_g_equip") : t("cmp_g_full"));
    return `<div class="camp-card camp-card--rel gear-card${on ? " camp-card--on" : ""}${max ? " camp-card--max" : ""}" style="--acc:${d.acc}">
      <div class="camp-card__head"><span class="camp-card__badge"><i class="ph-fill ${d.icon} camp-card__icon"></i></span><div class="camp-card__txt"><b>${t("cmp_g_" + d.id + "_n")}</b>${tag}<span>${this._desc(d, showLv)}</span>
        ${d.twist && twistTxt ? `<span class="gear-twist${twistOn ? " gear-twist--on" : ""}"><i class="ph-fill ph-${twistOn ? "check-circle" : "lock-simple"}"></i> <b>${t("cmp_g_twist")} ${d.twist}:</b> ${twistTxt}</span>` : ""}${nxt}</div></div>
      <div class="camp-card__lvl"><span class="camp-pips">${pips}</span><em>${t("cmp_lvl", { a: lv, b: d.max })}</em></div>
      <div class="camp-card__foot"><span class="camp-costs">${costHtml}</span><span class="gear-btns">
        ${lv > 0 ? `<button type="button" class="camp-up__buy gear-eq${on ? " camp-up__buy--on" : ""}" data-gear-eq="${d.id}" ${!on && this.freeSlots() <= 0 ? "disabled" : ""}>${equipLbl}</button>` : ""}
        <button type="button" class="camp-up__buy" data-gear-buy="${d.id}" ${can ? "" : "disabled"}>${max ? t("cmp_g_max") : lv ? t("cmp_g_up") : t("cmp_g_get")}</button></span></div></div>`;
  },
  _slotsHtml() {
    const t = (k, v) => this.t(k, v);
    const eqs = this.equippedList(), total = this.slots(), extra = this._up().slots || 0;
    const tiles = [];
    for (let i = 0; i < total; i++) {
      const d = eqs[i];
      tiles.push(d
        ? `<button type="button" class="gear-slot gear-slot--on" style="--acc:${d.acc}" data-gear-eq="${d.id}" aria-label="${t("cmp_g_unequip")}"><i class="ph-fill ${d.icon}"></i><small>${t("cmp_g_" + d.id + "_n")}</small></button>`
        : `<span class="gear-slot gear-slot--empty"><i class="ph ph-plus"></i><small>${t("cmp_g_empty")}</small></span>`);
    }
    if (extra < GEAR_MAX_EXTRA) {
      const cost = GEAR_SLOT_COST[extra], can = Campaign.canPay(cost);
      tiles.push(`<div class="gear-slot gear-slot--buy"><i class="ph-fill ph-lock-simple"></i><small>${t("cmp_g_slot_buy", { n: total + 1 })}</small><span class="camp-costs">${Campaign._costHtml(cost)}</span>
        <button type="button" class="camp-up__buy" data-gear-slot ${can ? "" : "disabled"}>${t("cmp_g_get")}</button></div>`);
    }
    return `<div class="gear-slots"><h3 class="camp-sec__h"><i class="ph-fill ph-medal"></i><span>${t("cmp_g_slots")} ${eqs.length}/${total}</span></h3><div class="gear-slots__row">${tiles.join("")}</div></div>`;
  },
  paneHtml() {
    this.sanitize();
    const t = (k, v) => this.t(k, v);
    const reg = GEAR_DEFS.filter((d) => !d.fairy), fa = GEAR_DEFS.filter((d) => d.fairy);
    return `${this._slotsHtml()}${this.goalHtml("tab")}<p class="gear-hint">${t("cmp_g_hint")}</p>
      <section class="camp-sec" style="--acc:#ffcf3f"><div class="camp-grid camp-grid--rel gear-grid">${reg.map((d) => this._card(d)).join("")}</div></section>
      <section class="camp-sec" style="--acc:#4fe3d0"><h3 class="camp-sec__h"><i class="ph-fill ph-butterfly"></i><span>${t("cmp_g_fairy_tag")}</span></h3><div class="camp-grid camp-grid--rel gear-grid">${fa.map((d) => this._card(d)).join("")}</div></section>`;
  },
  bind(root) {
    root.querySelectorAll("[data-gear-buy]").forEach((b) => b.addEventListener("click", () => this.buyLevel(b.dataset.gearBuy)));
    root.querySelectorAll("[data-gear-eq]").forEach((b) => b.addEventListener("click", () => this.toggle(b.dataset.gearEq)));
    root.querySelectorAll("[data-gear-slot]").forEach((b) => b.addEventListener("click", () => this.buySlot()));
  },
  bindStrip(strip) {
    strip.querySelectorAll("[data-gear-open]").forEach((b) => b.addEventListener("click", () => { Campaign._click(); Campaign.tab = "camp"; if (typeof CampaignCamp !== "undefined") CampaignCamp.sel = "fogata"; Campaign.render(); }));
  },
  // Fichas de los talismanes equipados en la franja del mapa (pulsar abre la pestaña).
  stripHtml() {
    const list = this.equippedList();
    const chips = list.map((d) => `<i class="ph-fill ${d.icon}" style="color:${d.acc}" title="${this.t("cmp_g_" + d.id + "_n")}"></i>`).join("");
    const empty = Array.from({ length: Math.max(0, this.slots() - list.length) }, () => `<i class="ph ph-plus gear-chip__empty"></i>`).join("");
    return `<button type="button" class="gear-chips" data-gear-open aria-label="${this.t("cmp_g_chips")}"><span class="gear-chips__lb">${this.t("cmp_g_chips")}</span>${chips}${empty}</button>`;
  },

  // ---------- Próxima meta (efecto de gradiente de meta: lo siguiente siempre está cerca) ----------
  _goal() {
    const s = Campaign.s, best = { f: 2, cost: 1e9 };
    let pick = null;
    const consider = (name, icon, cost) => {
      if (!cost) return;
      const keys = ["p", "madera", "roca", "metal"];
      const have = (k) => (k === "p" ? s.pts || 0 : s.res[k] || 0);
      const total = keys.reduce((a, k) => a + (cost[k] || 0), 0);
      if (!total) return;
      const miss = keys.reduce((a, k) => a + Math.max(0, (cost[k] || 0) - have(k)), 0);
      const f = miss / total;
      if (f < best.f || (f === best.f && total < best.cost)) { best.f = f; best.cost = total; pick = { name, icon, cost, miss: keys.reduce((o, k) => { o[k] = Math.max(0, (cost[k] || 0) - have(k)); return o; }, {}), now: miss === 0 }; }
    };
    CAMPAIGN_UPGRADES.forEach((u) => { const lv = Campaign.upLevel(u.id); if (lv < u.max) consider(this.t("cmp_up_" + u.id), u.icon, u.cost[lv]); });
    GEAR_DEFS.forEach((d) => { if (!this.available(d)) return; const lv = this.level(d.id); if (lv < d.max) consider(this.t("cmp_g_" + d.id + "_n"), d.icon, d.cost[lv]); });
    return pick;
  },
  goalHtml(where) {
    if (typeof Campaign === "undefined" || !Campaign.s) return "";
    const g = this._goal();
    if (!g) return "";
    const miss = g.now ? "" : `<span class="camp-costs">${Campaign._costHtml(Object.assign({}, g.miss, { p: g.miss.p || 0 }))}</span>`;
    return `<div class="gear-goal gear-goal--${where}${g.now ? " gear-goal--now" : ""}"><i class="ph-fill ${g.now ? "ph-seal-check" : "ph-flag-checkered"}"></i><span class="gear-goal__txt">${g.now ? this.t("cmp_g_goal_now") + " " : this.t("cmp_g_goal") + ": "}<b>${g.name}</b></span>${miss}</div>`;
  },

  // ---------- Dentro de la partida ----------
  _run() { const r = Campaign.run; if (!r) return null; if (!r.gear) r.gear = { kills: 0, last: -9, streak: 0, bonusTurn: false }; return r.gear; },
  _pop(el, img, txt) {
    try {
      let x = window.innerWidth / 2, y = window.innerHeight * 0.4;
      const r = el && el.isConnected && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && r.width) { x = r.left + r.width / 2; y = r.top; }
      const n = document.createElement("div");
      n.className = "gear-pop";
      n.style.left = x + "px"; n.style.top = y + "px";
      n.innerHTML = `${img ? `<img src="${img}" alt="">` : ""}<b>${txt}</b>`;
      document.body.appendChild(n);
      requestAnimationFrame(() => n.classList.add("gear-pop--go"));
      setTimeout(() => n.remove(), 1100);
    } catch (e) {}
  },
  _giveRes(el) {
    if (typeof Resources === "undefined") return;
    const held = CAMPAIGN_RES.filter((k) => (Resources.counts[k] || 0) > 0);
    const k = (held.length ? held : CAMPAIGN_RES)[Math.floor(Math.random() * (held.length || CAMPAIGN_RES.length))];
    if (!(Resources.counts[k] || 0) && typeof Backpack !== "undefined" && Backpack.hasFreeSlot && !Backpack.hasFreeSlot()) return; // la mochila no tiene hueco para un tipo nuevo
    Resources.counts[k] = (Resources.counts[k] || 0) + 1;
    if (typeof Backpack !== "undefined" && Backpack.refreshResourceBadges) Backpack.refreshResourceBadges();
    if (typeof SFX !== "undefined" && SFX.itemEaten) SFX.itemEaten();
    this._pop(el, CAMPAIGN_RES_ICON[k], "+1");
    Campaign._refreshHud();
  },
  onKill(unit) {
    const g = this._run(); if (!g || Campaign.run.boss) return;
    const lv = this.eff("saqueador"); if (!lv) return;
    g.kills++;
    if (g.kills % this.def("saqueador").val[lv - 1] === 0) this._giveRes(unit && unit.el);
    if (lv >= 3 && typeof Glory !== "undefined") Glory.addNow("player", 1);
  },
  onCamp(camp) {
    const lv = this.eff("ganzua"); if (!lv) return;
    const el = camp && camp.gnomes && camp.gnomes[0] && camp.gnomes[0].el;
    if (typeof Glory !== "undefined") { if (el) Glory.addFlying("player", this.def("ganzua").val[lv - 1], el); else Glory.addNow("player", this.def("ganzua").val[lv - 1]); }
    if (lv >= 3) this._giveRes(el);
  },
  onStamp(unit) {
    const g = this._run(); if (!g || Campaign.run.boss) return;
    const lv = this.eff("racha"); if (!lv) return;
    const round = (typeof Turns !== "undefined" && Turns.roundNumber) || 1;
    if (g.last === round) return; // varios estampados en el mismo turno cuentan como un solo escalón
    g.streak = g.last === round - 1 ? g.streak + 1 : 1;
    g.last = round;
    if (g.streak >= 2) {
      const pts = this.def("racha").val[lv - 1] * Math.min(g.streak - 1, 3);
      if (typeof Glory !== "undefined") Glory.addFlying("player", pts, unit && unit.el);
      Campaign._banner(this.t("cmp_g_streak", { n: g.streak }));
      if (typeof SFX !== "undefined" && SFX.passSuccess) SFX.passSuccess();
    }
    if (lv >= 3 && g.streak >= 3 && !g.bonusTurn) {
      g.bonusTurn = true; Campaign.run.maxTurns += 1;
      Campaign._banner(this.t("cmp_g_streak_t"));
    }
    Campaign._refreshHud();
  },
  // HUD de la partida: racha viva y botín en juego (lo que perderías al caer).
  hudHtml() {
    const r = Campaign.run;
    if (!r || r.tutorial || r.boss) return "";
    const g = r.gear, round = (typeof Turns !== "undefined" && Turns.roundNumber) || 1;
    let out = "";
    if (g && this.eff("racha") && g.streak >= 2 && g.last >= round - 1) out += `<span class="camp-hud__item camp-hud__item--streak"><i class="ph-fill ph-lightning"></i> ${this.t("cmp_g_streak", { n: g.streak })}</span>`;
    const c = (typeof Resources !== "undefined" && Resources.counts) || {};
    const bag = CAMPAIGN_RES.reduce((a, k) => a + (c[k] || 0), 0) + Campaign.netPts();
    out += `<span class="camp-hud__item camp-hud__item--bag" title="${this.t("cmp_g_bag")}"><i class="ph-fill ph-backpack"></i> ${bag}</span>`;
    return out;
  },
};
