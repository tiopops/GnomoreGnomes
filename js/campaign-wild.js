/* Gnomore Gnomes — Fauna salvaje de la Campaña (jabato lanudo, araña tejetrampas).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Colocar fauna suelta por el mapa (fuera de los campamentos): jabatos cerca de arbustos, arañas cerca de pinos.
     - Que NO atacan hasta que les haces daño (entonces van a por el agresor).
     - El veneno de la araña (la unidad se tiñe de verde y pierde 1 de vida al empezar tu siguiente turno)
       y el antídoto (poción equipable que lo anula una vez).
   campaign.js solo llama a spawn / act / tickPoison con ganchos mínimos (typeof). El botín lo reparte campaign-camp.js. */
const WILD_TYPES = {
  jabato_lanudo: { near: "bush", count: (n) => (n >= 3 ? 3 : 2), push: true },
  arana_tejetrampas: { near: "pino", count: (n) => (n >= 2 ? 3 : 2), poison: true },
};
const CampaignWild = {
  isWild(u) { return !!(u && WILD_TYPES[u.typeId]); },
  _nearTiles(kind, size) {
    const src = kind === "bush" ? ((typeof Bushes !== "undefined" && Bushes.list) || []) : ((typeof Resources !== "undefined" && Resources.list) || []).filter((r) => r.kind === kind);
    const out = [];
    src.forEach((s) => { for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const r = s.row + dr, c = s.col + dc; if ((dr || dc) && Campaign._free(r, c, size)) out.push({ row: r, col: c }); } });
    return out;
  },
  spawn(ch) {
    const run = Campaign.run; if (!run || run.tutorial || run.boss) return;
    const size = Units.boardSize, ob = Obelisks.byTeam("player");
    Object.keys(WILD_TYPES).forEach((typeId) => {
      const w = WILD_TYPES[typeId], n = w.count(ch.n);
      let pool = this._nearTiles(w.near, size).filter((p) => Campaign._cheb(p, ob) >= 7);
      for (let i = 0; i < n; i++) {
        if (!pool.length) pool = Array.from({ length: 60 }, () => ({ row: Math.floor(Math.random() * size), col: Math.floor(Math.random() * size) })).filter((p) => Campaign._free(p.row, p.col, size) && Campaign._cheb(p, ob) >= 7);
        if (!pool.length) break;
        const p = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        if (!Campaign._free(p.row, p.col, size) || Units.list.some((u) => u.row === p.row && u.col === p.col)) { i--; if (!pool.length) break; continue; }
        const u = Units.spawnUnit({ typeId, row: p.row, col: p.col, team: "enemy" });
        if (u) { u.wild = true; u.wildHp = u.hp; }
      }
    });
  },
  // Turno de un animal: solo reacciona si alguien le ha hecho daño.
  async act(u) {
    if (u.hp < (u.wildHp || u.maxHp)) u.provoked = true;
    u.wildHp = u.hp;
    if (!u.provoked) return false;
    let best = null;
    Units.list.filter((x) => x.team === "player").forEach((x) => { const d = Campaign._cheb(x, u); if (!best || d < best.d) best = { x, d }; });
    if (!best || best.d > 7) return false;
    const opts = Combat.attackableEnemies(u), pick = opts.find((o) => o.target === best.x) || opts[0];
    const w = WILD_TYPES[u.typeId];
    if (pick) {
      const tgt = pick.target;
      await Combat.approachAndAttack(u, tgt);
      if (w.poison && Units.list.includes(tgt) && Units.list.includes(u) && Campaign._cheb(tgt, u) <= 1) this.poison(tgt);
      return true;
    }
    const dest = Turns._aiPickMoveTileToward(u, { row: best.x.row, col: best.x.col });
    if (!dest) return false;
    await Movement.moveTo(u, dest.row, dest.col);
    return true;
  },
  poison(t) {
    if (t.antidote) { t.antidote = false; this._txt(t, "cc_antidote_used"); if (typeof SFX !== "undefined" && SFX.passSuccess) SFX.passSuccess(); return; }
    t.poisoned = true; if (t.el) t.el.classList.add("unit--poisoned");
    this._txt(t, "cc_poisoned"); if (typeof SFX !== "undefined" && SFX.hit) SFX.hit();
  },
  // Al empezar tu turno: los envenenados pierden 1 de vida y se curan del veneno.
  tickPoison() {
    Units.list.filter((u) => u.poisoned).forEach((u) => {
      u.poisoned = false; if (u.el) u.el.classList.remove("unit--poisoned");
      u.hp = Math.max(1, u.hp - 1); if (Units.updateHpBar) Units.updateHpBar(u);
      Units.spawnFloatingText(u, "-1", { className: "dmg-popup" });
    });
  },
  _txt(u, k) { try { Units.spawnFloatingText(u, I18N.t(k), { className: "dmg-popup" }); } catch (e) {} },
};
(function () {
  Object.assign(STRINGS.es, { cc_poisoned: "Veneno", cc_antidote_used: "Antídoto" });
  Object.assign(STRINGS.en, { cc_poisoned: "Poison", cc_antidote_used: "Antidote" });
})();
