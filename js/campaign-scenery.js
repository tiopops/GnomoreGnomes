/* Gnomore Gnomes — Escenografía de capítulo de la Campaña.
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Qué "carácter" tiene el escenario de cada capítulo (THEMES), para que el nivel generado al azar
       parezca lo que cuenta su descripción: espesura = muchos árboles y arbustos con emboscadores dentro,
       pantano = agua por todas partes y todo teñido de berenjena, etc.
     - Devolver opciones al generador de mapa (mapOpts), ajustar cuántos árboles/rocas/menas se reparten
       (beforeResources), añadir arbustos y esconder enemigos dentro (build / hide) y teñir el tablero (applyTint).
   Añadir un capítulo nuevo = añadir una entrada a THEMES; nada más se toca. El jefe (capítulos 5 y 10) tiene arena propia. */
const CAMPAIGN_SCENERY = {
  // lakes/bonus/puddles: agua · res: multiplicador de recursos · bushes: arbustos extra (en matorrales) · hide: enemigos escondidos en arbustos · tint: color del tablero
  2: { lakes: 2.6, bonus: 5, puddles: 9, res: { pino: 0.8 }, bushes: 4, tint: "rgba(84,34,104,.26)" }, // Orilla Pantanosa
  3: { lakes: 0.6, res: { pino: 2.6 }, bushes: 16, hide: 4, tint: "rgba(8,72,22,.16)" }, // Espesura Profunda
  4: { lakes: 0.5, res: { pino: 0.7, roca: 1.5 }, bushes: 3, tint: "rgba(150,40,70,.10)" }, // Cumbre del Hongo
  1: { res: { pino: 0.7, roca: 0.8 } }, // Claro de las Setas: despejado
  6: { lakes: 0.5, res: { roca: 1.6, mena: 1.4 } }, // Colina de los Riffs
  7: { lakes: 0.4, res: { roca: 2.3, mena: 1.3, pino: 0.5 }, bushes: 2, tint: "rgba(160,80,24,.13)" }, // Cañón del Eco
  8: { lakes: 0.3, res: { roca: 1.7, mena: 1.8, pino: 0.5 }, hide: 3, bushes: 5, tint: "rgba(90,112,156,.14)" }, // Pico del Solo
  9: { lakes: 0.4, res: { pino: 0.4, roca: 1.2 }, hide: 3, bushes: 6 }, // Gran Anfiteatro: llano abierto con matojos
};

const CampaignScenery = {
  _base: null, _tint: null,
  theme() {
    const r = typeof Campaign !== "undefined" && Campaign.active && Campaign.run;
    if (!r || r.tutorial || r.boss) return null;
    return CAMPAIGN_SCENERY[r.n] || null;
  },
  tintColor() { const t = this.theme(); return t && t.tint || null; },

  mapOpts() {
    const t = this.theme(); if (!t) return {};
    return { lakesMul: t.lakes, lakeBonus: t.bonus, puddles: t.puddles };
  },

  // Cuántos recursos de cada tipo se reparten (se guarda el valor original y se restaura en cada partida).
  beforeResources() {
    if (typeof RESOURCE_NODE_TYPES === "undefined") return;
    if (!this._base) { this._base = {}; Object.keys(RESOURCE_NODE_TYPES).forEach((k) => (this._base[k] = RESOURCE_NODE_TYPES[k].count)); }
    const t = this.theme();
    Object.keys(this._base).forEach((k) => (RESOURCE_NODE_TYPES[k].count = Math.round(this._base[k] * ((t && t.res && t.res[k]) || 1))));
  },

  _ok(r, c, size, ob, minD) {
    return Campaign._free(r, c, size) && Resources._tileFree(r, c, size) && !Units.list.some((u) => u.row === r && u.col === c)
      && !(Gnome && Gnome.isAt && Gnome.isAt(r, c)) && Campaign._cheb({ row: r, col: c }, ob) >= minD;
  },
  // Arbustos en matorrales (grupos de 2-4 pegados), repartidos por todo el mapa.
  build(size, ob) {
    const t = this.theme(); if (!t || !t.bushes || typeof Bushes === "undefined") return;
    let left = t.bushes, guard = 0;
    while (left > 0 && guard++ < 600) {
      const r = 1 + Math.floor(Math.random() * (size - 2)), c = 1 + Math.floor(Math.random() * (size - 2));
      if (!this._ok(r, c, size, ob, 6) || Bushes.at(r, c)) continue;
      const n = Math.min(left, 2 + Math.floor(Math.random() * 3));
      Bushes._create(r, c); left--;
      for (let k = 1; k < n; k++) for (let a = 0; a < 8; a++) {
        const rr = r + Math.floor(Math.random() * 3) - 1, cc = c + Math.floor(Math.random() * 3) - 1;
        if (!this._ok(rr, cc, size, ob, 6) || Bushes.at(rr, cc)) continue;
        Bushes._create(rr, cc); left--; break;
      }
    }
  },
  // Emboscadores: enemigos metidos en arbustos; al entrar el jugador, la emboscada los revela (y le cuesta 1 de vida).
  hide(ch, size, ob) {
    const t = this.theme(); if (!t || !t.hide || typeof Bushes === "undefined" || !ch.pool) return;
    const spots = Bushes.list.filter((b) => !b.hiddenUnitId && !Units.list.some((u) => u.row === b.row && u.col === b.col) && Campaign._cheb(b, ob) >= 6);
    for (let i = 0; i < t.hide && spots.length; i++) {
      const b = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
      const u = Units.spawnUnit({ typeId: ch.pool[Math.floor(Math.random() * ch.pool.length)], row: b.row, col: b.col, team: "enemy" });
      if (u) b.hiddenUnitId = u.id;
    }
    if (typeof Fog !== "undefined" && Fog.applyVisibility) Fog.applyVisibility();
    if (Bushes.refreshOcclusion) Bushes.refreshOcclusion();
  },

  // Tono del tablero: una sola capa de color plano (cero coste por fotograma).
  applyTint() {
    this.clear();
    const col = this.tintColor(), vp = document.getElementById("board-viewport");
    if (!col || !vp) return;
    const L = document.createElement("div"); L.className = "amb-layer cs-tint";
    const d = document.createElement("div"); d.className = "amb-tint"; d.style.background = col; L.appendChild(d);
    vp.appendChild(L); this._tint = L;
  },
  clear() { if (this._tint) this._tint.remove(); this._tint = null; document.querySelectorAll(".cs-tint").forEach((e) => e.remove()); },
};
