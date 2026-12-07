/* Gnomore Gnomes — LEYENDA DE RECURSOS del campamento: una chuleta consultable ("?" junto a los recursos, o tocar uno de ellos)
   que explica cómo conseguir cada recurso y material. Regla de oro: un archivo por mecánica. Solo lee los datos públicos
   CAMP_DROPS / CAMPAIGN_RES / CAMPAIGN_MATS (campaign-camp.js) y pinta una ventana; no conoce nada más del campamento. */
(function registerLegendStrings() {
  const es = {
    cc_drop_jabato: "Jabato", cc_drop_arana: "Araña",
    lg_open: "¿De dónde sale cada cosa?", lg_title: "¿De dónde sale cada cosa?", lg_sub: "Chuleta para gnomos con mala memoria. Toca una fila y te cuento quién la suelta y con qué suerte.",
    lg_foot: "Poblado enemigo: donde tienen gnomos en jaulas. El porcentaje es la suerte de que cada enemigo suelte el recurso al caer; el 1–3 es cuántos suelta. Sin trampa (de momento).",
    lg_map_madera: "Árboles del mapa", lg_map_roca: "Rocas del mapa", lg_map_metal: "Minas del mapa (escaso)",
    lg_d_madera: "Se tala en los árboles del mapa y se cobra al terminar el nivel. Los árboles no se quejan, de momento.",
    lg_d_roca: "Se pica en las rocas del mapa. También la sueltan los poblados enemigos, que las guardan para tirártelas.",
    lg_d_metal: "Del mapa solo se saca en las minas, y el resto se lo quedan los jefes. Se lo quitas con educación.",
    lg_d_lana: "Jabatos y jefes van sobrados. Pregunta antes de esquilar.",
    lg_d_seda: "La fabrican las arañas. Son rarillas para soltarla, así que paciencia y guantes.",
    lg_d_hierba: "Crece donde hay setas y malas ideas. Cae de casi cualquier cosa que respire.",
    lg_d_colmillo: "Para conseguirlo hay que ganarse la confianza de un jabato. O la de su mandíbula.",
  };
  const en = {
    cc_drop_jabato: "Boarling", cc_drop_arana: "Spider",
    lg_open: "Where does everything come from?", lg_title: "Where does everything come from?", lg_sub: "Cheat sheet for gnomes with bad memory. Tap a row and I'll tell you who drops it and how lucky you need to be.",
    lg_foot: "Enemy village: where they keep gnomes in cages. The percentage is the chance each enemy drops the resource when it falls; the 1–3 is how many. No cheating (yet).",
    lg_map_madera: "Trees on the map", lg_map_roca: "Rocks on the map", lg_map_metal: "Mines on the map (scarce)",
    lg_d_madera: "Chopped from trees on the map and collected when the level ends. Trees don't complain, so far.",
    lg_d_roca: "Mined from rocks on the map. Enemy villages drop it too: they keep it to throw at you.",
    lg_d_metal: "On the map you only get it from mines, and bosses keep the rest. You take it politely.",
    lg_d_lana: "Boarlings and bosses have plenty. Ask before shearing.",
    lg_d_seda: "Made by spiders. They are stingy with it, so be patient and wear gloves.",
    lg_d_hierba: "Grows where there are mushrooms and bad ideas. Drops from almost anything that breathes.",
    lg_d_colmillo: "To get one you must earn a boarling's trust. Or its jaw's.",
  };
  Object.assign(STRINGS.es, es);
  Object.assign(STRINGS.en, en);
})();

const CampaignLegend = {
  _el: null, _prevFocus: null,
  t(k, v) { return I18N.t(k, v); },
  _keys() { return CAMPAIGN_RES.concat(CAMPAIGN_MATS); },
  // fuentes de un recurso: del mapa (madera/roca/metal) + las bajas de CAMP_DROPS que lo sueltan, de más a menos probable
  _sources(k) {
    const out = [];
    if (CAMPAIGN_RES.includes(k)) out.push({ name: this.t("lg_map_" + k), icon: "ph-tree" });
    CAMP_DROPS.filter((d) => d.t[k]).sort((a, b) => b.t[k][0] - a.t[k][0]).forEach((d) => {
      const [p, a, b] = d.t[k];
      out.push({ name: this.t("cc_drop_" + d.id), icon: d.icon, pc: Math.round(p * 100), n: a === b ? String(a) : a + "–" + b, r: p >= .4 ? ["c", "cc_common"] : p >= .15 ? ["u", "cc_unc"] : ["r", "cc_rare"] });
    });
    return out;
  },
  _row(k) {
    const src = this._sources(k).map((s) => s.pc === undefined
      ? `<span class="lg-tag"><i class="ph-fill ${s.icon}"></i>${s.name}</span>`
      : `<span class="lg-tag"><i class="ph-fill ${s.icon}"></i>${s.name} <b class="lg-pc lg-pc--${s.r[0]}">${s.pc}%</b> <em>${s.n} · ${this.t(s.r[1])}</em></span>`).join("");
    return `<button type="button" class="lg-row" data-lg="${k}" aria-expanded="false"><span class="lg-ic">${CampaignCamp._resIcon(k)}</span><span class="lg-tx"><b>${CampaignCamp.resName(k)}</b><span class="lg-d">${this.t("lg_d_" + k)}</span><span class="lg-tags">${src}</span></span></button>`;
  },
  close() {
    if (!this._el) return;
    document.removeEventListener("keydown", this._key, true);
    this._el.remove(); this._el = null;
    if (this._prevFocus && this._prevFocus.isConnected) try { this._prevFocus.focus({ preventScroll: true }); } catch (e) {}
  },
  open(k) {
    this.close();
    if (typeof SFX !== "undefined" && SFX.click) SFX.click();
    this._prevFocus = document.activeElement;
    const el = document.createElement("div"); el.className = "lg lg-on";
    el.innerHTML = `<div class="lg-box" role="dialog" aria-modal="true" aria-labelledby="lg-t"><div class="lg-hd"><h3 id="lg-t">${this.t("lg_title")}</h3><button type="button" class="backpack-close-btn lg-x" aria-label="${this.t("cc_close")}"><i class="ph ph-x backpack-close-btn__icon"></i></button></div><p class="lg-sub">${this.t("lg_sub")}</p><div class="lg-ls">${this._keys().map((x) => this._row(x)).join("")}</div><p class="lg-ft">${this.t("lg_foot")}</p></div>`;
    document.body.appendChild(el); this._el = el;
    const rows = [...el.querySelectorAll(".lg-row")];
    const expand = (b, on) => { rows.forEach((r) => r.setAttribute("aria-expanded", "false")); b.setAttribute("aria-expanded", on ? "true" : "false"); };
    rows.forEach((b) => b.addEventListener("click", () => { if (typeof SFX !== "undefined" && SFX.click) SFX.click(); const on = b.getAttribute("aria-expanded") !== "true"; expand(b, on); if (on) requestAnimationFrame(() => b.scrollIntoView({ block: "nearest", behavior: "smooth" })); }));
    el.querySelector(".lg-x").addEventListener("click", () => { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); this.close(); });
    el.addEventListener("click", (e) => { if (e.target === el) { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); this.close(); } });
    this._key = (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); this.close(); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const i = rows.indexOf(document.activeElement); rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].focus(); }
    };
    document.addEventListener("keydown", this._key, true);
    const first = (k && rows.find((r) => r.dataset.lg === k)) || rows[0];
    expand(first, !!k); first.focus({ preventScroll: true });
    if (k) requestAnimationFrame(() => first.scrollIntoView({ block: "nearest" }));
  },
};
