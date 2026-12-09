/* Gnomore Gnomes — el JEFE de la Campaña: la fase del GnomOgro.
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Cuándo se desbloquea la fase (hace falta el Hada de TODOS los niveles anteriores: las estrellas turquesas),
       el candado del mapa y su animación de apertura.
     - Preparar la partida del jefe: 3 unidades con Hada (y que las siguientes que se recluten la hereden hasta
       volver a tener 3), tótems neutrales de 5 cargas, gnomos que van apareciendo, y el GnomOgro (js/gnomogro.js).
     - La IA del GnomOgro de la Campaña (lento pero agresivo, va a por las unidades con Hada, pisa los tótems
       neutrales) y las flechas de los tótems capturados cuando lo tienen a 2 casillas o menos.
     - La historia que cuenta Nizak al empezar (textos en js/tutorial-texts.js, escenario "boss").
   Lo demás (vida del GnomOgro, ataque, ser golpeado o machacado con gnomos) ya lo hace js/gnomogro.js; el
   marcador, el resultado y el guardado son de js/campaign.js, que solo llama aquí con ganchos mínimos.

   Pedido explícito: "para poder acceder a la fase del boss hay que tener las hadas de los niveles anteriores
   (estrellas turquesas) ... un candado, una animación de rebote lo abrirá y desaparecerá con un fade ... Nizak
   contará una historia al iniciarse ... empezarás con 3 unidades con hada ... totems neutrales con 5 puntos de
   vida ... hay que matar al gnomogro: pegándole, lanzándole gnomos cargados o con las flechas de los totems
   capturados si está a 2 casillas o menos; es lento pero muy agresivo, prioriza las unidades con hada y rompe
   los totems neutrales si se cruza con ellos ... si se completa da 10 recursos de cada ... los gnomos aparecen
   gradualmente como en partida rápida". */

const CAMPAIGN_BOSS = {
  // Capítulos cuya Hada hace falta (estrellas turquesas = las 3 estrellas + el hada rescatada). Se añade un número
  // aquí si algún día hay más niveles antes del jefe.
  needs: [1, 2, 3, 4],
  // Turnos: el GnomOgro tarda unos 12 en llegar andando (una casilla por turno) y hacen falta otros ~14 para
  // desgastarlo con tótems, golpes y gnomos. Las mejoras de turnos de la Campaña se suman a esto.
  turns: 26,
  fairyUnits: 3,      // unidades con Hada a la vez
  totems: 5,          // tótems neutrales repartidos
  totemHp: 5,         // = las 5 cargas de un gnomo
  arrowRange: 2,      // casillas a las que un tótem propio dispara al GnomOgro
  arrowDmg: 1,
  captureGlory: 5,    // puntos al capturar un tótem neutral: lo mismo que estampar un gnomo cargado, y los tótems son solo 5
  reward: 10,         // de CADA recurso, solo la primera vez
  lock: { closed: "assets/campana/candado_cerrado.png?v=1", open: "assets/campana/candado_abierto.png?v=1" },
};

(function registerBossStrings() {
  const es = {
    cmp_boss_lock: "El GnomOgro odia a las hadas, y a ti te van a ver pasar con una a cuestas. Para plantarle cara necesitas el hada de CADA nivel anterior: estrellas turquesas en todos.",
    cmp_boss_open: "Candado fuera. El GnomOgro te espera con el estómago vacío y las hadas en el menú.",
    cmp_boss_t_hp: "VIDA", cmp_boss_t_fairy: "HADAS", cmp_boss_t_f1: "HADA",
    cmp_boss_skip: "Saltar historia",
    cmp_hud_boss: "GnomOgro {a}/{b}",
    cmp_res_boss_ok: "¡GNOMOGRO FUERA DE JUEGO!",
    cmp_res_boss_k: "GnomOgro derrotado", cmp_res_boss_t: "Turnos usados",
    cmp_res_boss_note: "Diez de cada recurso por quitarle el apetito a un gigante. Nizak aún no sabe si aplaudirte o salir corriendo.",
    cmp_res_boss_again: "Ya lo habías derrotado: esta vez solo la gloria. Y la gloria no se come.",
  };
  const en = {
    cmp_boss_lock: "The GnomOgre hates fairies, and you'll be walking in with one on your back. To face him you need the fairy from EVERY previous level: turquoise stars on all of them.",
    cmp_boss_open: "Padlock gone. The GnomOgre is waiting with an empty stomach and fairies on the menu.",
    cmp_boss_t_hp: "HEALTH", cmp_boss_t_fairy: "FAIRIES", cmp_boss_t_f1: "FAIRY",
    cmp_boss_skip: "Skip story",
    cmp_hud_boss: "GnomOgre {a}/{b}",
    cmp_res_boss_ok: "GNOMOGRE DOWN!",
    cmp_res_boss_k: "GnomOgre defeated", cmp_res_boss_t: "Turns used",
    cmp_res_boss_note: "Ten of every resource for ruining a giant's appetite. Nizak can't decide whether to applaud or run away.",
    cmp_res_boss_again: "You'd already beaten him: glory only this time. And glory isn't edible.",
  };
  Object.assign(STRINGS.es, es);
  Object.assign(STRINGS.en, en);
})();

const CampaignBoss = {
  _starting: false,
  _bossSpot: null,
  _bossSpawned: false,
  _unlocking: false,

  _sleep(ms) { return new Promise((r) => setTimeout(r, ms)); },
  _cheb(a, b) { return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col)); },
  // ¿Estamos en la partida del jefe?
  on() { return typeof Campaign !== "undefined" && Campaign.active && !!Campaign.run && !!Campaign.run.boss && !Campaign.run.over; },

  // ---------- Desbloqueo y candado del mapa ----------
  missing() { return CAMPAIGN_BOSS.needs.filter((n) => !Campaign.perfect(n)); },
  ready() { return Campaign.tester() || this.missing().length === 0; }, // la cuenta de pruebas entra siempre

  // Una ficha por nivel necesario: turquesa (con estrella) si ya tienes su hada, apagada (con candado) si no.
  reqHtml() {
    const t = (k) => I18N.t(k);
    return `<div class="cmp-tiles cmp-tiles--req">${CAMPAIGN_BOSS.needs.map((n) => {
      const ok = Campaign.perfect(n);
      return `<span class="cmp-tile cmp-tile--req${ok ? " cmp-tile--ok" : ""}"><i class="ph-fill ${ok ? "ph-star" : "ph-lock-simple"}"></i><b>${n}</b><small>${t("cmp_boss_t_f1")}</small></span>`;
    }).join("")}</div>`;
  },

  // El candado sobre la isla del jefe: se ve hasta que se abre por primera vez.
  lockHtml() {
    if (!Campaign.s || Campaign.s.done.l5 || Campaign.tester()) return "";
    const L = CAMPAIGN_BOSS.lock;
    const img = (cls, src, icon) => `<img class="cmp-lock__img ${cls}" src="${src}" alt="" draggable="false" onerror="CampaignBoss._lockFallback(this,'${icon}')">`;
    return `<span class="cmp-lock"><span class="cmp-lock__in">${img("cmp-lock__img--closed", L.closed, "ph-lock-simple")}${img("cmp-lock__img--open", L.open, "ph-lock-simple-open")}</span></span>`;
  },
  // Si falta el sprite, se pinta el icono equivalente (no se rompe nada).
  _lockFallback(img, icon) {
    const i = document.createElement("i");
    i.className = `ph-fill ${icon} cmp-lock__img ${img.className.replace("cmp-lock__img ", "")} cmp-lock__fb`;
    img.replaceWith(i);
  },
  preload() {
    return [CAMPAIGN_BOSS.lock.closed, CAMPAIGN_BOSS.lock.open].map((u) => { const im = new Image(); im.src = u; return im; });
  },

  // Cuando por fin tienes todas las hadas: el candado rebota, se abre y se desvanece (una sola vez).
  maybeUnlock(tries = 0) {
    const s = Campaign.s;
    if (!s || s.done.l5 || this.missing().length || Campaign.tester() || this._unlocking || tries > 60) return;
    const lock = document.querySelector(".cmp-isle--boss .cmp-lock");
    const screen = document.getElementById("screen-campaign");
    if (!lock || lock.offsetParent === null || !screen || !screen.classList.contains("screen--active") || Campaign.tab === "up") {
      setTimeout(() => this.maybeUnlock(tries + 1), 400);
      return;
    }
    this._play(lock);
  },
  async _play(lock) {
    this._unlocking = true;
    const s = Campaign.s;
    s.done.l5 = true; // ya no se repetirá
    Campaign.persist();
    const inner = lock.querySelector(".cmp-lock__in");
    const sfx = (n) => { if (typeof SFX !== "undefined" && SFX[n]) { try { SFX[n](); } catch (e) {} } };
    try {
      await this._sleep(500);
      inner.classList.add("cmp-lock__in--bounce");
      setTimeout(() => sfx("hit"), 150);
      setTimeout(() => sfx("hit"), 520);
      await this._sleep(780);
      lock.classList.add("cmp-lock--open"); // cambia el sprite al candado abierto
      sfx("passSuccess");
      inner.classList.remove("cmp-lock__in--bounce");
      void inner.offsetWidth;
      inner.classList.add("cmp-lock__in--pop");
      await this._sleep(650);
      lock.classList.add("cmp-lock--gone");
      await this._sleep(560);
    } finally {
      this._unlocking = false;
      Campaign.render();
    }
  },

  // ---------- Preparar la partida ----------
  // Unidades con Hada: las que se crean mientras haya menos de 3 portadoras vivas nacen con ella.
  onUnitSpawn(unit) {
    if (!this.on() || !unit || unit.team !== "player") return;
    const have = Units.list.filter((u) => u !== unit && u.team === "player" && u.fairyBoss).length;
    if (have >= CAMPAIGN_BOSS.fairyUnits) return;
    if (typeof Fairy === "undefined" || !Fairy.bless) return;
    Fairy.bless(unit, this._starting);
    if (!this._starting && typeof FairySFX !== "undefined") FairySFX.catch();
  },

  // Tótem neutral capturado: puntos de golpe que vuelan al marcador (sirven para reclutar y se extraen como el resto).
  onCapture(village) {
    if (!this.on() || typeof Glory === "undefined") return;
    Glory.addFlying("player", CAMPAIGN_BOSS.captureGlory, village.el);
    if (typeof SFX !== "undefined" && SFX.glory) { try { SFX.glory(); } catch (e) {} }
  },

  _freeTile(r, c, size) {
    if (!Campaign._free(r, c, size)) return false;
    if (typeof TerrainMap !== "undefined" && !TerrainMap.isWalkable(r, c)) return false;
    if (Units.unitAt(r, c) || (typeof Gnome !== "undefined" && Gnome.isAt(r, c))) return false;
    if (typeof Villages !== "undefined" && Villages.at(r, c)) return false;
    if (typeof GnomOgro !== "undefined" && GnomOgro.at(r, c)) return false;
    return true;
  },

  setup(size, ob) {
    this._bossSpawned = false;
    this._bossSpot = null;
    // 1) Las 3 unidades con Hada, pegadas al Obelisco.
    this._starting = true;
    const roster = Object.keys(UNIT_TYPES).filter((k) => UNIT_TYPES[k].raceId === "mushboom_forest");
    roster.sort((a, b) => Units.recruitPriceFor(a) - Units.recruitPriceFor(b));
    const adj = Obelisks._adjacentFreeTiles(ob);
    for (let i = 0; i < CAMPAIGN_BOSS.fairyUnits && adj.length; i++) {
      const spot = adj.splice(Math.floor(Math.random() * adj.length), 1)[0];
      const u = Units.spawnUnit({ typeId: roster[i % roster.length], row: spot.row, col: spot.col, team: "player" });
      if (typeof Fog !== "undefined" && Fog.revealForUnit) Fog.revealForUnit(u);
    }
    this._starting = false;

    // 2) Tótems neutrales de 5 cargas, repartidos (separados entre sí y del Obelisco).
    const placed = [];
    for (let a = 0; a < 900 && placed.length < CAMPAIGN_BOSS.totems; a++) {
      const r = 1 + Math.floor(Math.random() * (size - 2)), c = 1 + Math.floor(Math.random() * (size - 2));
      if (!this._freeTile(r, c, size) || Obelisks.isAdjacent(r, c)) continue;
      const sep = a < 450 ? 4 : 3;
      if (Campaign._cheb({ row: r, col: c }, ob) < 4 || placed.some((p) => this._cheb(p, { row: r, col: c }) < sep)) continue;
      placed.push({ row: r, col: c });
    }
    placed.forEach((p) => {
      const v = Villages._create(p.row, p.col);
      v.fixedMax = CAMPAIGN_BOSS.totemHp; // Skills.refreshWalls lo respeta al capturarlo
      Skills.setMaxHp(v, CAMPAIGN_BOSS.totemHp);
      v.hp = CAMPAIGN_BOSS.totemHp;
      Units.updateHpBar(v);
    });

    // 3) Gnomos sueltos al empezar (luego van apareciendo solos, como en partida rápida: Gnome.ensureLooseGnome).
    if (typeof Gnome !== "undefined") for (let i = 0; i < 3; i++) Gnome.spawnNear(Math.floor(Math.random() * size), Math.floor(Math.random() * size));

    // 4) Dónde nacerá el GnomOgro: lejos del Obelisco (aparece durante la historia de Nizak).
    const cands = [];
    for (let r = 1; r < size - 1; r++) for (let c = 1; c < size - 1; c++) {
      if (!this._freeTile(r, c, size) || Obelisks.isAdjacent(r, c)) continue;
      cands.push({ row: r, col: c, d: Campaign._cheb({ row: r, col: c }, ob) });
    }
    cands.sort((a, b) => b.d - a.d);
    const top = cands.slice(0, 8);
    this._bossSpot = top.length ? top[Math.floor(Math.random() * top.length)] : { row: size - 2, col: size - 2 };
    if (typeof Fog !== "undefined" && Fog.applyVisibility) Fog.applyVisibility();
  },

  _spawnBoss() {
    if (this._bossSpawned || !this._bossSpot || typeof GnomOgro === "undefined") return;
    this._bossSpawned = true;
    GnomOgro.resetAll();
    GnomOgro.spawn("enemy", this._bossSpot.row, this._bossSpot.col);
    const g = GnomOgro.current;
    if (g) { g.isCampaignBoss = true; GnomOgro._shakeViewport(true); }
    if (typeof Campaign !== "undefined") Campaign._refreshHud();
  },

  // ---------- La historia de Nizak ----------
  _steps() {
    let tx = null;
    try {
      if (localStorage.getItem("gg_tutorial_debug") === "1") {
        const draft = JSON.parse(localStorage.getItem("gg_tutorial_texts_draft") || "null");
        if (draft && draft.boss) tx = draft.boss;
      }
    } catch (e) {}
    if (!tx && typeof TUTORIAL_TEXTS !== "undefined") tx = TUTORIAL_TEXTS.boss;
    if (!tx) return [];
    return tx.map((t) => {
      if (t.en && typeof I18N !== "undefined" && I18N.addTr) ["say", "button"].forEach((k) => { if (t[k] && t.en[k]) I18N.addTr(t[k], t.en[k]); });
      return t;
    });
  },

  _panTo(row, col) {
    if (typeof BoardView === "undefined" || typeof getTileCenter !== "function") return;
    const c = getTileCenter(row, col, Units.boardSize);
    BoardView.panToContentPoint(c.x, c.y);
  },

  // Devuelve una promesa que se cumple cuando Nizak termina. Quien ya la vio puede saltarla.
  intro() {
    const steps = this._steps();
    const s = Campaign.s, seen = !!(s && s.done.i5);
    const ob = Obelisks.byTeam("player");
    return new Promise((resolve) => {
      if (!steps.length) { this._spawnBoss(); resolve(); return; }
      const dim = document.createElement("div");
      dim.className = "boss-intro-dim";
      const panel = document.createElement("div");
      panel.className = "tut-panel tut-panel--pop boss-intro";
      panel.innerHTML = `
        <div class="tut-portrait">${Object.keys(TUTORIAL_GUIDE_IMGS).map((k) => `<img class="tut-portrait__img" data-mood="${k}" src="${TUTORIAL_GUIDE_IMGS[k]}" alt="${TUTORIAL_GUIDE_NAME}">`).join("")}</div>
        <div class="tut-main">
          <div class="tut-bubble"><div class="tut-name">${TUTORIAL_GUIDE_NAME}</div><p class="tut-text"></p><button type="button" class="tut-btn"></button></div>
          ${seen ? `<button type="button" class="tut-skip">${I18N.t("cmp_boss_skip")}</button>` : ""}
        </div>`;
      document.body.appendChild(dim);
      document.body.appendChild(panel);
      const portrait = panel.querySelector(".tut-portrait"), textEl = panel.querySelector(".tut-text"), btn = panel.querySelector(".tut-btn");
      let i = -1, typing = false, full = "", timer = 0, over = false;
      const sfx = (n) => { if (typeof SFX !== "undefined" && SFX[n]) { try { SFX[n](); } catch (e) {} } };
      const mood = (m) => portrait.querySelectorAll(".tut-portrait__img").forEach((img) => {
        const on = img.dataset.mood === m;
        if (on && !img.classList.contains("tut-portrait__img--on")) { img.classList.remove("tut-portrait__img--on"); void img.offsetWidth; }
        img.classList.toggle("tut-portrait__img--on", on);
      });
      const typed = () => { typing = false; portrait.classList.remove("tut-portrait--talk"); };
      const type = (text) => {
        if (typeof I18N !== "undefined" && I18N.tr) text = I18N.tr(text);
        clearTimeout(timer);
        full = text; typing = true; let n = 0, ticks = 0;
        textEl.textContent = "";
        portrait.classList.add("tut-portrait--talk");
        const tick = () => {
          n += 3; ticks++;
          textEl.textContent = text.slice(0, n);
          if (typeof SFX !== "undefined" && SFX.talk && ticks % 2 === 1 && text[n - 1] !== " ") SFX.talk();
          if (n < text.length) timer = setTimeout(tick, 20); else typed();
        };
        tick();
      };
      const finish = () => {
        if (over) return;
        over = true;
        clearTimeout(timer);
        document.removeEventListener("keydown", key);
        this._spawnBoss(); // por si se saltó antes de que apareciera
        if (!s.done.i5) { s.done.i5 = true; Campaign.persist(); }
        panel.classList.add("boss-intro--out"); dim.classList.add("boss-intro-dim--out");
        setTimeout(() => { panel.remove(); dim.remove(); }, 320);
        if (ob) this._panTo(ob.row, ob.col);
        resolve();
      };
      const show = (k) => {
        i = k;
        const st = steps[k];
        mood(st.mood || "normal");
        btn.textContent = (typeof I18N !== "undefined" && I18N.tr ? I18N.tr(st.button) : st.button) || "OK";
        panel.classList.remove("tut-panel--pop"); void panel.offsetWidth; panel.classList.add("tut-panel--pop");
        type(st.say);
        if (k === 1) { this._spawnBoss(); const b = this._bossSpot; if (b) this._panTo(b.row, b.col); }   // aparece el GnomOgro
        if (k === steps.length - 1 && ob) setTimeout(() => this._panTo(ob.row, ob.col), 900);              // y la cámara vuelve a casa
      };
      const next = () => {
        if (typing) { clearTimeout(timer); textEl.textContent = full; typed(); return; }
        sfx("click");
        if (i + 1 >= steps.length) finish(); else show(i + 1);
      };
      const key = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); next(); } };
      document.addEventListener("keydown", key);
      panel.querySelector(".tut-bubble").addEventListener("click", next);
      const sk = panel.querySelector(".tut-skip");
      if (sk) sk.addEventListener("click", () => { sfx("back"); finish(); });
      show(0);
    });
  },

  // ---------- La IA del GnomOgro ----------
  _hooks: {
    // Los tótems capturados le cierran el paso; los neutrales los pisa.
    blocked(r, c) { const v = typeof Villages !== "undefined" && Villages.at(r, c); return !!v && v.owner !== "neutral"; },
    async onEnter(r, c) {
      const v = typeof Villages !== "undefined" && Villages.at(r, c);
      if (v && v.owner === "neutral") await CampaignBoss._crush(v);
    },
  },

  async _crush(v) {
    Villages.list = Villages.list.filter((x) => x !== v);
    if (v.el) {
      v.el.style.pointerEvents = "none";
      if (v.el.animate) { try { await v.el.animate([{ transform: "scale(1,1)", opacity: 1 }, { transform: "scale(1.25,0.12)", opacity: 0 }], { duration: 260, easing: "ease-in", fill: "forwards" }).finished; } catch (e) {} }
      v.el.remove();
    }
    if (typeof SFX !== "undefined" && SFX.explosion) SFX.explosion();
    if (typeof GnomOgro !== "undefined") GnomOgro._shakeViewport(false);
    if (typeof Villages.deselect === "function") Villages.deselect();
  },

  // Un turno del GnomOgro: si tiene a alguien al lado lo machaca (golpe de área); si no, da UN paso hacia
  // la unidad con Hada más cercana (o hacia cualquier otra; si todas se esconden en arbustos, hacia el Obelisco).
  async act() {
    const g = typeof GnomOgro !== "undefined" ? GnomOgro.current : null;
    if (!g || !this.on()) return;
    const mine = Units.list.filter((u) => u.team === "player" && u.el);
    if (!mine.length) return;
    const near = (a) => this._cheb(a, g);
    const byDist = (a, b) => near(a) - near(b);
    const follow = this._follow(g);
    await follow.start();
    const adjacent = mine.filter((u) => near(u) <= 1).sort((a, b) => (b.fairyBoss ? 1 : 0) - (a.fairyBoss ? 1 : 0) || byDist(a, b));
    if (adjacent.length) {
      await GnomOgro._attackUnit(adjacent[0]);
    } else {
      const seen = mine.filter((u) => !(typeof Bushes !== "undefined" && Bushes.isHidingUnit(u)));
      const withFairy = seen.filter((u) => u.fairyBoss);
      const pool = withFairy.length ? withFairy : seen;
      const target = pool.length ? pool.sort(byDist)[0] : Obelisks.byTeam("player");
      if (target) await GnomOgro._moveToward(target, this._hooks);
    }
    if (typeof Campaign !== "undefined") Campaign._refreshHud();
    await follow.end();
  },

  // La cámara acompaña al GnomOgro mientras actúa y luego vuelve a donde estaba.
  _follow(g) {
    const bv = typeof BoardView !== "undefined" ? BoardView : null;
    let saved = null;
    return {
      start: async () => {
        if (!bv || !bv.viewportEl) return;
        saved = { x: bv.targetPanX, y: bv.targetPanY };
        this._panTo(g.row, g.col);
        await this._sleep(520);
      },
      end: async () => {
        if (!bv || !saved) return;
        await this._sleep(260);
        bv.targetPanX = saved.x; bv.targetPanY = saved.y;
        if (bv._clampTargetPan) bv._clampTargetPan();
        if (bv._startLoop) bv._startLoop();
      },
    };
  },

  // Tótems propios a 2 casillas o menos del GnomOgro: una flecha cada uno.
  async volley() {
    if (!this.on() || typeof GnomOgro === "undefined") return;
    const towers = Villages.list.filter((v) => v.owner === "player" && GnomOgro.current && this._cheb(v, GnomOgro.current) <= CAMPAIGN_BOSS.arrowRange);
    for (const v of towers) {
      const g = GnomOgro.current;
      if (!g || !this.on()) return;
      if (v.spriteEl && v.spriteEl.animate) v.spriteEl.animate([{ transform: "scale(1,1)" }, { transform: "scale(1.08,0.94)" }, { transform: "scale(1,1)" }], { duration: 260, easing: "ease-out" });
      if (typeof Skills !== "undefined" && Skills._flyArrow) await Skills._flyArrow(v, g);
      const dmg = Math.min(g.hp, CAMPAIGN_BOSS.arrowDmg);
      g.hp = Math.max(0, g.hp - CAMPAIGN_BOSS.arrowDmg);
      Units.updateHpBar(g);
      Units.spawnFloatingText(g, `-${dmg}`, { className: "dmg-popup" });
      Units.playShake(g);
      if (typeof SFX !== "undefined" && SFX.hit) SFX.hit();
      Campaign._refreshHud();
      if (g.hp <= 0) { await GnomOgro._die("player"); return; }
      await this._sleep(150);
    }
  },
};
