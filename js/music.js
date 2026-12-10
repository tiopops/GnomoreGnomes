// Música de fondo con crossfade. Dos pistas en bucle: menús (MainTheme) y
// partida/tutorial (MushBoomForestMainTheme). La pista que toca depende de si
// #screen-board está activa. Cualquier cambio (menú↔partida, on/off) se hace
// con fundido cruzado. Los navegadores bloquean el audio hasta el primer gesto
// del usuario, así que la música arranca en el primer clic/tecla.
const Music = {
  _KEY_ON: "gnomoregnomes_music",
  _KEY_VOL: "gnomoregnomes_music_vol",
  FADE_MS: 1800,
  TRACKS: {
    menu: "assets/musica/MainTheme.mp3",
    match: "assets/musica/MushBoomForestMainTheme.mp3",
    rock: "assets/musica/RocknTrollaMainTheme.mp3", // Colinas Rock'n Troll
    crane: "assets/musica/HurryCraneVillageMainTheme.mp3", // Poblado HurryCrane
    wall: "assets/musica/WallForgeMainTheme.mp3", // Fortaleza WallForge
    camp: "assets/musica/CampfirePlanning.mp3", // Campamento de la Campaña (suena al tocar algo del campamento)
  },
  enabled: true,
  volume: 0.2,
  _els: {},
  _gain: { menu: 0, match: 0, rock: 0, crane: 0, wall: 0, camp: 0 },
  _camp: false, // el jugador ya ha tocado algo del campamento (la pista entra con fundido suave)
  _duck: 1,
  _duckGoal: 1,
  _duckTimer: null,
  _target: null,
  _bg: false, // true mientras la app está en segundo plano / pantalla apagada
  _unlocked: false,
  _rate: 1, // velocidad de reproducción (la campaña la sube un 50 % en los últimos turnos)
  _timer: null,
  _last: 0,

  init() {
    try {
      const on = localStorage.getItem(this._KEY_ON);
      this.enabled = on === null ? true : on === "1";
      const v = parseFloat(localStorage.getItem(this._KEY_VOL));
      this.volume = isNaN(v) ? 0.2 : Math.min(1, Math.max(0, v));
    } catch (e) {}
    for (const k of Object.keys(this.TRACKS)) {
      const a = new Audio();
      a.src = this.TRACKS[k];
      a.loop = true;
      a.preload = k === "rock" || k === "crane" || k === "wall" || k === "camp" ? "metadata" : "auto";
      a.volume = 0;
      this._els[k] = a;
    }
    const unlock = () => {
      if (this._unlocked) return;
      this._unlocked = true;
      ["pointerdown", "keydown", "touchstart"].forEach((ev) => document.removeEventListener(ev, unlock, true));
      this._refresh();
    };
    ["pointerdown", "keydown", "touchstart"].forEach((ev) => document.addEventListener(ev, unlock, true));
    const board = document.getElementById("screen-board");
    if (board) new MutationObserver(() => this._refresh()).observe(board, { attributes: true, attributeFilter: ["class"] });
    const cs = document.getElementById("screen-campaign");
    if (cs) new MutationObserver(() => { if (!cs.classList.contains("screen--active")) this._camp = false; this._refresh(); }).observe(cs, { attributes: true, attributeFilter: ["class"] });
    this._bindBackground();
    this._refresh();
  },

  // Campamento: true al tocar un elemento del campamento; vuelve a false al salir de la pestaña/pantalla.
  setCamp(on) { this._camp = !!on; this._refresh(); },

  // Pedido explícito (APK): "la musica siga sonando cuando la apk esta en
  // segundo plano o dejo el smartphone en standby". Un <audio> en un WebView
  // de Android sigue sonando aunque la app no esté visible, así que se pausa
  // a mano al pasar a segundo plano (y también el AudioContext de los
  // efectos) y se reanuda al volver. Se escuchan TODAS las señales posibles
  // porque cada versión de WebView/Android dispara una distinta:
  // visibilitychange, pagehide/pageshow, freeze/resume y, si está instalado
  // el plugin nativo App de Capacitor, appStateChange.
  _bindBackground() {
    const hide = () => this._setBackground(true);
    const show = () => this._setBackground(false);
    document.addEventListener("visibilitychange", () => (document.hidden ? hide() : show()));
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", () => { if (!document.hidden) show(); });
    document.addEventListener("freeze", hide);
    document.addEventListener("resume", () => { if (!document.hidden) show(); });
    // Escritorio: ventana tapada por otra o sin foco (no siempre dispara visibilitychange).
    window.addEventListener("blur", hide);
    window.addEventListener("focus", () => { if (!document.hidden) show(); });
    try {
      const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (A && A.addListener) {
        A.addListener("appStateChange", (st) => (st && st.isActive ? show() : hide()));
        A.addListener("pause", hide);
        A.addListener("resume", show);
      }
    } catch (e) {}
    if (document.hidden) hide();
  },

  _setBackground(bg) {
    bg = !!bg;
    if (bg === this._bg) return;
    this._bg = bg;
    if (bg) {
      for (const k of Object.keys(this._els)) {
        const a = this._els[k];
        if (!a.paused) { a._bgResume = true; a.pause(); }
      }
      try { if (typeof SFX !== "undefined" && SFX.ctx && SFX.ctx.state === "running") SFX.ctx.suspend(); } catch (e) {}
    } else {
      try { if (typeof SFX !== "undefined" && SFX.ctx && SFX.ctx.state === "suspended") SFX.ctx.resume(); } catch (e) {}
      for (const k of Object.keys(this._els)) this._els[k]._bgResume = false;
      this._last = performance.now();
      this._refresh();
    }
  },

  // Fuerza una pista (p. ej. "menu") y su ritmo; forceTrack(null) devuelve el control.
  forceTrack(k, rate) { this._force = k || null; this.setTempo(rate || 1); this._refresh(); },

  _wanted() {
    if (!this.enabled) return null;
    if (this._force) return this._force;
    const board = document.getElementById("screen-board");
    if (!(board && board.classList.contains("screen--active"))) {
      const cs = document.getElementById("screen-campaign");
      return this._camp && cs && cs.classList.contains("screen--active") && document.getElementById("cc") ? "camp" : "menu";
    }
    const lvl = typeof LevelAssets !== "undefined" ? LevelAssets.current : null;
    return lvl === "colinas_rockntroll" ? "rock" : lvl === "hurrycrane_village" ? "crane" : lvl === "wallforge" ? "wall" : "match";
  },

  _refresh() {
    if (!this._unlocked || this._bg) return;
    this._target = this._wanted();
    for (const k of Object.keys(this._els)) {
      if (k === this._target && this._els[k].playbackRate !== this._rate) { try { this._els[k].playbackRate = this._rate; } catch (e) {} }
      if (k === this._target && this._els[k].paused) {
        const p = this._els[k].play();
        if (p && p.catch) p.catch(() => {});
      }
    }
    this._startLoop();
  },

  _startLoop() {
    if (this._timer) return;
    this._last = performance.now();
    this._timer = setInterval(() => this._tick(), 50);
  },

  _tick() {
    const now = performance.now();
    const dt = now - this._last;
    this._last = now;
    const step = dt / this.FADE_MS;
    let busy = false;
    for (const k of Object.keys(this._els)) {
      const goal = k === this._target ? 1 : 0;
      let g = this._gain[k];
      if (g < goal) g = Math.min(goal, g + step);
      else if (g > goal) g = Math.max(goal, g - step);
      if (g !== goal) busy = true;
      this._gain[k] = g;
      const a = this._els[k];
      a.volume = Math.min(1, Math.max(0, g * this.volume * this._duck));
      if (g === 0 && !a.paused && k !== this._target) a.pause();
    }
    // Atenuación temporal (Music.duck): baja rápido, vuelve despacio.
    if (this._duck !== this._duckGoal) {
      busy = true;
      const up = this._duckGoal > this._duck;
      const st = dt / (up ? 1000 : 150) * 0.8;
      this._duck = up ? Math.min(this._duckGoal, this._duck + st) : Math.max(this._duckGoal, this._duck - st);
    }
    if (!busy) { clearInterval(this._timer); this._timer = null; }
  },

  // Baja la música al 20 % durante `ms` (p. ej. mientras suenan los Tambores de Guerra) y la devuelve.
  duck(ms) {
    this._duckGoal = 0.2;
    if (this._duckTimer) clearTimeout(this._duckTimer);
    this._duckTimer = setTimeout(() => { this._duckGoal = 1; this._startLoop(); }, ms);
    this._startLoop();
  },

  // Acelera/normaliza la música (1 = normal, 1.5 = +50 %). Mantiene el tono, solo cambia el ritmo.
  setTempo(r) {
    this._rate = r || 1;
    for (const k of Object.keys(this._els)) {
      const a = this._els[k];
      try { a.preservesPitch = true; a.webkitPreservesPitch = true; a.playbackRate = this._rate; } catch (e) {}
    }
  },

  setEnabled(on) {
    this.enabled = !!on;
    try { localStorage.setItem(this._KEY_ON, this.enabled ? "1" : "0"); } catch (e) {}
    this._refresh();
  },

  setVolume(v) {
    this.volume = Math.min(1, Math.max(0, v));
    try { localStorage.setItem(this._KEY_VOL, String(this.volume)); } catch (e) {}
    for (const k of Object.keys(this._els)) this._els[k].volume = Math.min(1, this._gain[k] * this.volume * this._duck);
  },
};
document.addEventListener("DOMContentLoaded", () => Music.init());
