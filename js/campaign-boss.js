/* Gnomore Gnomes — el JEFE de la Campaña: la fase del GnomOgro.
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Cuándo se desbloquea la fase (hace falta el Hada de TODOS los niveles anteriores: las estrellas turquesas),
       el candado del mapa y su animación de apertura.
     - Preparar la partida del jefe: TODA la plantilla del campamento sale (como mucho 4, al azar, con Hada) (si cae un portador, su hada queda
       suelta por el mapa y hay que cazarla otra vez; las unidades que se recluten después salen sin ella), tótems
       neutrales de 5 cargas repartidos junto al camino del GnomOgro, gnomos que van apareciendo, y el GnomOgro
       (js/gnomogro.js) con el doble de vida.
     - La paliza final: al caer el GnomOgro, la cámara se acerca, Nizak avisa y durante 10 segundos hay que pulsar sobre
       él sin parar; las pulsaciones (máximo 100) deciden el botín (de 5 a 10 de cada recurso).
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
  hp: 40, maxFairies: 4, fairyLure: 3,             // vida del GnomOgro: más que una partida normal (30)
  totems: 5,          // tótems neutrales repartidos
  beatSecs: 10,       // duración de la paliza final
  beatMax: 100,       // pulsaciones que cuentan como máximo
  rewardMin: 5,       // tope bajo del rango de CADA recurso con 100 pulsaciones (con menos, el rango baja en proporción)
  rewardMax: 10,      // tope alto del rango con 100 pulsaciones
  totemHp: 5,         // = las 5 cargas de un gnomo
  arrowRange: 2,      // casillas a las que un tótem propio dispara al GnomOgro
  arrowDmg: 1,
  captureGlory: 5,    // puntos al capturar un tótem neutral: lo mismo que estampar un gnomo cargado, y los tótems son solo 5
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
    cmp_res_boss_note: "De todo un poco, y más cuanto más a conciencia fuera la paliza: hasta diez de cada uno. Nizak aún no sabe si aplaudirte o salir corriendo.",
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
    cmp_res_boss_note: "A bit of everything, and the more thorough the beating the more you get: up to ten of each. Nizak can't decide whether to applaud or run away.",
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
  // Las unidades que se reclutan durante la partida salen SIN hada (la plantilla del principio la lleva toda, ver setup).
  onUnitSpawn() {},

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

  // Distancia (en casillas) de un punto al segmento A-B y posición relativa (0 = A, 1 = B) de su proyección.
  _segDist(p, A, B) {
    const dx = B.col - A.col, dy = B.row - A.row, L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.col - A.col) * dx + (p.row - A.row) * dy) / L2));
    return { t, d: Math.hypot(p.col - (A.col + t * dx), p.row - (A.row + t * dy)) };
  },

  setup(size, ob) {
    this._bossSpawned = false;
    this._bossSpot = null;

    // 1) Dónde nacerá el GnomOgro: lejos del Obelisco (aparece durante la historia de Nizak).
    const cands = [];
    for (let r = 1; r < size - 1; r++) for (let c = 1; c < size - 1; c++) {
      if (!this._freeTile(r, c, size) || Obelisks.isAdjacent(r, c)) continue;
      cands.push({ row: r, col: c, d: Campaign._cheb({ row: r, col: c }, ob) });
    }
    cands.sort((a, b) => b.d - a.d);
    const top = cands.slice(0, 8);
    this._bossSpot = top.length ? top[Math.floor(Math.random() * top.length)] : { row: size - 2, col: size - 2 };

    // 2) TODA la plantilla del campamento, pegada al Obelisco y con Hada (+1 a todo). Se bendice cuando ya está en pie
    //    con su vida y experiencia (si no, la plantilla le pisaría el bonus de aguante).
    this._starting = true;
    const brought = typeof CampaignCamp !== "undefined" ? CampaignCamp.spawnRoster(ob, true) : 0;
    if (!brought) {
      const roster = Object.keys(UNIT_TYPES).filter((k) => UNIT_TYPES[k].raceId === "mushboom_forest");
      roster.sort((a, b) => Units.recruitPriceFor(a) - Units.recruitPriceFor(b));
      const adj = Obelisks._adjacentFreeTiles(ob);
      if (adj.length) {
        const spot = adj[Math.floor(Math.random() * adj.length)];
        const u = Units.spawnUnit({ typeId: roster[0], row: spot.row, col: spot.col, team: "player" });
        if (u && typeof Fog !== "undefined" && Fog.revealForUnit) Fog.revealForUnit(u);
      }
    }
    // Hada: como mucho 4 unidades (al azar) la llevan; el resto sale sin ella.
    const mine = Units.list.filter((u) => u.team === "player" && !u.gnome && u.el);
    for (let i = mine.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mine[i], mine[j]] = [mine[j], mine[i]]; }
    mine.slice(0, CAMPAIGN_BOSS.maxFairies).forEach((u) => { if (typeof Fairy !== "undefined" && Fairy.bless) Fairy.bless(u, true); });
    this._starting = false;

    // 3) Tótems neutrales de 5 cargas, repartidos de forma irregular pero cerca del camino del GnomOgro (la línea que va
    //    de donde nace hasta nuestro Obelisco): cuanto más cerca de esa línea, más probable. Separados entre sí y del Obelisco.
    const A = this._bossSpot, pool = [];
    for (let r = 1; r < size - 1; r++) for (let c = 1; c < size - 1; c++) {
      const p = { row: r, col: c };
      if (!this._freeTile(r, c, size) || Obelisks.isAdjacent(r, c) || Campaign._cheb(p, ob) < 4 || Campaign._cheb(p, A) < 3) continue;
      const sd = this._segDist(p, A, ob);
      pool.push({ row: r, col: c, w: Math.exp(-Math.pow(sd.d / 3.2, 2)) * (sd.t > 0.08 && sd.t < 0.95 ? 1 : 0.2) + 0.015 });
    }
    const placed = [];
    for (let k = 0; k < CAMPAIGN_BOSS.totems; k++) {
      const sep = k < 3 ? 4 : 3;
      const ok = pool.filter((q) => !placed.some((p) => this._cheb(p, q) < sep));
      if (!ok.length) break;
      let roll = Math.random() * ok.reduce((a, q) => a + q.w, 0), pick = ok[ok.length - 1];
      for (const q of ok) { roll -= q.w; if (roll <= 0) { pick = q; break; } }
      placed.push({ row: pick.row, col: pick.col });
    }
    placed.forEach((p) => {
      const v = Villages._create(p.row, p.col);
      v.fixedMax = CAMPAIGN_BOSS.totemHp; // Skills.refreshWalls lo respeta al capturarlo
      Skills.setMaxHp(v, CAMPAIGN_BOSS.totemHp);
      v.hp = CAMPAIGN_BOSS.totemHp;
      Units.updateHpBar(v);
    });

    // 4) Gnomos sueltos al empezar (luego van apareciendo solos, como en partida rápida: Gnome.ensureLooseGnome).
    if (typeof Gnome !== "undefined") for (let i = 0; i < 3; i++) Gnome.spawnNear(Math.floor(Math.random() * size), Math.floor(Math.random() * size));
    if (typeof Fog !== "undefined" && Fog.applyVisibility) Fog.applyVisibility();
  },

  _spawnBoss() {
    if (this._bossSpawned || !this._bossSpot || typeof GnomOgro === "undefined") return;
    this._bossSpawned = true;
    GnomOgro.resetAll();
    GnomOgro.spawn("enemy", this._bossSpot.row, this._bossSpot.col, { hp: CAMPAIGN_BOSS.hp });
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
      if (t.en && typeof I18N !== "undefined" && I18N.addTr) ["say", "button", "unit"].forEach((k) => { if (t[k] && t.en[k]) I18N.addTr(t[k], t.en[k]); });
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
      let i = -1, typing = false, full = "", timer = 0, over = false, sayT = 0;
      const bubble = UnitSay.create(); // réplica de una unidad propia (campo `unit` del paso)
      const sfx = (n) => { if (typeof SFX !== "undefined" && SFX[n]) { try { SFX[n](); } catch (e) {} } };
      const mood = (m) => portrait.querySelectorAll(".tut-portrait__img").forEach((img) => {
        const on = img.dataset.mood === m;
        if (on && !img.classList.contains("tut-portrait__img--on")) { img.classList.remove("tut-portrait__img--on"); void img.offsetWidth; }
        img.classList.toggle("tut-portrait__img--on", on);
      });
      const typed = () => { typing = false; portrait.classList.remove("tut-portrait--talk"); clearTimeout(sayT); sayT = setTimeout(() => { if (!over && !bubble.active && steps[i]) bubble.show(steps[i].unit); }, 550); };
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
        clearTimeout(timer); clearTimeout(sayT); bubble.destroy();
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
        clearTimeout(sayT); bubble.hide();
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

  // ---------- La paliza final ----------
  // Botín por recurso según las pulsaciones: 5 con 0, 10 con 100 (o más), proporcional en medio.
  // Botín de la paliza: TODOS los recursos del campamento (madera, roca, metal y los materiales), cada uno con una cantidad
  // al azar dentro de un rango que sube con las pulsaciones: con 100 sale de 5 a 10 de cada uno; con menos, el rango baja en proporción.
  range(taps) {
    const k = Math.max(0, Math.min(CAMPAIGN_BOSS.beatMax, taps | 0)) / CAMPAIGN_BOSS.beatMax;
    return [Math.max(1, Math.round(CAMPAIGN_BOSS.rewardMin * k)), Math.max(2, Math.round(CAMPAIGN_BOSS.rewardMax * k))];
  },
  rollReward(taps) {
    const [lo, hi] = this.range(taps), out = {};
    CAMPAIGN_RES.concat(CAMPAIGN_MATS).forEach((k) => { out[k] = lo + Math.floor(Math.random() * (hi - lo + 1)); });
    return out;
  },

  // Una sola frase de Nizak con el mismo marco que la historia. Se cumple al pulsar el botón (o Intro/Espacio).
  _nizakLine(key) {
    let tx = typeof TUTORIAL_TEXTS !== "undefined" && TUTORIAL_TEXTS[key] && TUTORIAL_TEXTS[key][0];
    try { // con «Usar mis cambios en el juego» del editor de diálogos se ve el borrador
      if (localStorage.getItem("gg_tutorial_debug") === "1") { const d = JSON.parse(localStorage.getItem("gg_tutorial_texts_draft") || "null"); if (d && d[key] && d[key][0]) tx = d[key][0]; }
    } catch (e) {}
    if (!tx) return Promise.resolve();
    if (tx.en && typeof I18N !== "undefined" && I18N.addTr) ["say", "button", "unit"].forEach((k) => { if (tx[k] && tx.en[k]) I18N.addTr(tx[k], tx.en[k]); });
    return new Promise((resolve) => {
      const panel = document.createElement("div");
      panel.className = "tut-panel tut-panel--pop boss-intro boss-intro--finale";
      panel.innerHTML = `
        <div class="tut-portrait">${Object.keys(TUTORIAL_GUIDE_IMGS).map((k) => `<img class="tut-portrait__img" data-mood="${k}" src="${TUTORIAL_GUIDE_IMGS[k]}" alt="${TUTORIAL_GUIDE_NAME}">`).join("")}</div>
        <div class="tut-main"><div class="tut-bubble"><div class="tut-name">${TUTORIAL_GUIDE_NAME}</div><p class="tut-text"></p><button type="button" class="tut-btn"></button></div></div>`;
      document.body.appendChild(panel);
      const portrait = panel.querySelector(".tut-portrait"), textEl = panel.querySelector(".tut-text"), btn = panel.querySelector(".tut-btn");
      const tr = (t) => (typeof I18N !== "undefined" && I18N.tr ? I18N.tr(t) : t);
      portrait.querySelectorAll(".tut-portrait__img").forEach((img) => img.classList.toggle("tut-portrait__img--on", img.dataset.mood === (tx.mood || "aplaude")));
      btn.textContent = tr(tx.button) || "OK";
      const text = tr(tx.say);
      let n = 0, typing = true, timer = 0, over = false;
      const bubble = UnitSay.create(); let sayT = 0;
      const done = () => { typing = false; portrait.classList.remove("tut-portrait--talk"); clearTimeout(sayT); sayT = setTimeout(() => { if (!over && !bubble.active) bubble.show(tx.unit); }, 550); };
      portrait.classList.add("tut-portrait--talk");
      const tick = () => {
        n += 3;
        textEl.textContent = text.slice(0, n);
        if (typeof SFX !== "undefined" && SFX.talk && (n / 3) % 2 === 1 && text[n - 1] !== " ") SFX.talk();
        if (n < text.length) timer = setTimeout(tick, 20); else done();
      };
      const finish = () => {
        if (over) return;
        over = true;
        clearTimeout(timer); clearTimeout(sayT); bubble.destroy();
        document.removeEventListener("keydown", key);
        panel.classList.add("boss-intro--out");
        setTimeout(() => panel.remove(), 320);
        resolve();
      };
      const next = () => {
        if (typing) { clearTimeout(timer); textEl.textContent = text; done(); return; }
        if (typeof SFX !== "undefined" && SFX.click) SFX.click();
        finish();
      };
      const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } };
      document.addEventListener("keydown", key);
      panel.querySelector(".tut-bubble").addEventListener("click", next);
      tick();
    });
  },

  // Gotas de sangre (color plano, sin contorno) que saltan del GnomOgro al recibir una pulsación.
  _bloodBurst(g, n) {
    const { x, y } = getTileCenter(g.row, g.col, Units.boardSize);
    const cols = ["#b3122a", "#8f0d1f", "#d4202e"];
    for (let k = 0; k < n; k++) {
      const e = document.createElement("i");
      const sz = 5 + Math.random() * 7, ox = (Math.random() - 0.5) * 90, oy = -60 - Math.random() * 90;
      e.style.cssText = `position:absolute;left:${x + ox}px;top:${y + oy}px;width:${sz}px;height:${sz}px;border-radius:50%;background:${cols[k % 3]};pointer-events:none;z-index:${(g.row + g.col) * 10 + 9}`;
      Units.container.appendChild(e);
      const dx = (Math.random() - 0.5) * 120, up = 20 + Math.random() * 50, down = 40 + Math.random() * 60, dur = 480 + Math.random() * 300;
      const a = e.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${dx * 0.55}px,${-up}px)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px,${down}px)`, opacity: 0 }], { duration: dur, easing: "ease-in" });
      a.onfinish = () => e.remove();
    }
  },

  // El GnomOgro ya está a 0: la cámara se acerca, Nizak avisa y hay que pulsarle encima durante 10 segundos.
  // Devuelve el número de pulsaciones que cuentan (máximo 100).
  async finale(g) {
    if (!g || !g.el) return 0;
    const sleep = (ms) => this._sleep(ms);
    const bv = typeof BoardView !== "undefined" ? BoardView : null;
    document.body.classList.add("boss-finale"); // solo se puede tocar al GnomOgro (ver campaign.css)
    if (typeof Units.clearRangeOverlays === "function") Units.clearRangeOverlays();
    if (typeof Fog !== "undefined" && Fog.revealAround) Fog.revealAround(g.row, g.col, 4, true); // se ve el espectáculo aunque haya caído bajo la niebla
    if (typeof Fog !== "undefined" && Fog.applyVisibility) Fog.applyVisibility();
    g.el.classList.remove("unit--fog-hidden");
    if (g.hpBarEl) g.hpBarEl.style.opacity = "0";
    g.el.classList.remove("gnomogro--targeted");
    // De rodillas: encogido y agachado, y se queda así hasta el final.
    if (g.spriteEl && g.spriteEl.animate) g.spriteEl.animate([{ transform: "scale(1,1) translateY(0)" }, { transform: "scale(1.06,.9) translateY(6px)" }], { duration: 600, easing: "ease-out", fill: "forwards" });
    if (typeof SFX !== "undefined" && SFX.explosion) SFX.explosion();
    GnomOgro._shakeViewport(true);
    // Cámara: se centra en él y se acerca.
    this._panTo(g.row, g.col);
    await sleep(500);
    if (bv && bv._zoomAt) { // el zoom se ancla en el propio GnomOgro (si está en un borde del mapa, la cámara no puede centrarlo)
      const r = (g.spriteEl || g.el).getBoundingClientRect();
      bv._zoomAt(r.left + r.width / 2, r.top + r.height * 0.55, 1.75);
    }
    await sleep(700);
    await this._nizakLine("bossend");
    if (typeof Music !== "undefined" && Music.forceTrack) Music.forceTrack("menu", 1.35);

    // La paliza.
    const bar = document.createElement("div");
    bar.className = "boss-beat";
    bar.innerHTML = '<div class="boss-beat__time"><i></i></div><div class="boss-beat__n"><i class="ph-fill ph-fist"></i><b>0</b></div>';
    document.body.appendChild(bar);
    requestAnimationFrame(() => bar.classList.add("boss-beat--on"));
    const fill = bar.querySelector(".boss-beat__time i"), num = bar.querySelector(".boss-beat__n b");
    const hint = document.createElement("i");
    hint.className = "ph-fill ph-hand-tap boss-tap-hint";
    g.el.appendChild(hint);
    let taps = 0, live = true;
    const hit = () => {
      if (!live) return;
      taps++;
      if (hint.isConnected) hint.remove();
      if (taps <= CAMPAIGN_BOSS.beatMax) num.textContent = String(taps);
      bar.classList.remove("boss-beat--pop"); void bar.offsetWidth; bar.classList.add("boss-beat--pop");
      if (g.spriteEl && g.spriteEl.animate) {
        const rot = (Math.random() - 0.5) * 5;
        g.spriteEl.animate([{ transform: "scale(1.06,.9) translateY(6px) rotate(0deg)" }, { transform: `scale(1.2,.74) translateY(10px) rotate(${rot}deg)`, offset: 0.3 }, { transform: `scale(.97,1) translateY(4px) rotate(${-rot / 2}deg)`, offset: 0.7 }, { transform: "scale(1.06,.9) translateY(6px) rotate(0deg)" }], { duration: 170, easing: "ease-out" });
      }
      this._bloodBurst(g, 3 + Math.floor(Math.random() * 3));
      if (typeof SFX !== "undefined" && SFX.hit) SFX.hit();
      if (taps % 10 === 0) GnomOgro._shakeViewport(false);
    };
    const onPointer = (e) => { e.preventDefault(); e.stopPropagation(); hit(); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(); } };
    g.el.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey);
    const t0 = performance.now(), total = CAMPAIGN_BOSS.beatSecs * 1000;
    await new Promise((resolve) => {
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / total);
        fill.style.transform = `scaleX(${(1 - k).toFixed(4)})`;
        if (k < 1) requestAnimationFrame(step); else resolve();
      };
      step();
    });
    live = false;
    g.el.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("keydown", onKey);
    if (hint.isConnected) hint.remove();
    bar.classList.remove("boss-beat--on");
    setTimeout(() => bar.remove(), 360);
    document.body.classList.remove("boss-finale");
    if (typeof Music !== "undefined" && Music.forceTrack) Music.forceTrack(null, 1);
    return Math.min(CAMPAIGN_BOSS.beatMax, taps);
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
    // Objetivo principal: tu Obelisco (marcha en línea hacia él y lo golpea al llegar). Prioridad sobre el camino: quien lleva un hada.
    // Si un portador está al lado, lo machaca; si queda a CAMPAIGN_BOSS.fairyLure casillas o menos, se desvía a por él. Si no, sigue a lo suyo.
    const seen = mine.filter((u) => !(typeof Bushes !== "undefined" && Bushes.isHidingUnit(u)));
    const isCar = (u) => u.fairyBonus > 0 || u.fairyBoss;
    const ob = Obelisks.byTeam("player");
    const adjCar = mine.filter((u) => isCar(u) && near(u) <= 1).sort(byDist), adjAny = mine.filter((u) => near(u) <= 1).sort(byDist);
    const lure = seen.filter((u) => isCar(u) && near(u) <= CAMPAIGN_BOSS.fairyLure).sort(byDist);
    if (adjCar.length) {
      await GnomOgro._attackUnit(adjCar[0]);
    } else if (lure.length) {
      await GnomOgro._moveToward(lure[0], this._hooks);
    } else if (ob && ob.el && this._cheb(ob, g) <= 1) {
      await GnomOgro._attackObelisk(ob); // el golpe de área también alcanza a quien esté pegado
    } else if (adjAny.length) {
      await GnomOgro._attackUnit(adjAny[0]);
    } else if (ob && ob.el) {
      await GnomOgro._moveToward(ob, this._hooks);
    } else {
      const t = seen.sort(byDist)[0]; if (t) await GnomOgro._moveToward(t, this._hooks);
    }
    if (typeof GnomOgro !== "undefined" && !GnomOgro.current) return; // murió en su propio turno (p. ej. una seta explotó): la paliza final manda la cámara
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
