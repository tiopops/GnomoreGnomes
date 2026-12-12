/* Gnomore Gnomes — mapa del reino (campaña).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe pintar el mapa y su cámara:
     - Un mapa grande del reino con la ruta de capítulos (los 4 mundos) que se va descubriendo.
     - Lo explorado se ve a todo color; lo demás, desaturado (máscara suave de bordes difuminados).
     - Cámara suave: se acerca al mundo del capítulo elegido y "VER REINO" vuelve a la vista general.
     - Resolución adaptativa: imagen ligera al alejar, completa al acercar; el mar se pausa al mover la cámara.
   NO conoce reglas de campaña: pregunta a `Campaign` (estado de cada capítulo) y le avisa al elegir uno
   (`Campaign._selectChapter`). La ficha del capítulo (franja) la pinta campaign.js. */

(function registerCampaignMapStrings() {
  Object.assign(STRINGS.es, { kn_home: "VER REINO", cmp_w3: "Poblado Hurrycrane", cmp_w4: "Fortaleza WallForge", kn_unknown: "???" });
  Object.assign(STRINGS.en, { kn_home: "WORLD MAP", cmp_w3: "Hurrycrane Village", cmp_w4: "WallForge Fortress", kn_unknown: "???" });
})();

const CampaignMap = {
  IMG_HI: "assets/campana/mapa_mundo.webp",
  IMG_LO: "assets/campana/mapa_mundo_lo.webp",
  // Versiones ya en gris (antes un filter CSS sobre la imagen entera: muy caro en móvil al mover la cámara).
  // Móvil / modo rendimiento: una sola resolución baja (800 px) y sin animaciones pesadas (ver _lite()).
  IMG_MINI: "assets/campana/mapa_mundo_mini.webp",
  GRAY_MINI: "assets/campana/mapa_mundo_mini_gris.webp",
  GRAY_HI: "assets/campana/mapa_mundo_gris.webp",
  GRAY_LO: "assets/campana/mapa_mundo_lo_gris.webp",
  NS: "http://www.w3.org/2000/svg",
  // Posición de cada capítulo en el mapa (0–1). 4 mundos × (4 niveles + jefe). Los capítulos que aún no existen
  // en CAMPAIGN_CHAPTERS salen como puntos "por descubrir".
  POS: [
    [.10, .86], [.21, .78], [.11, .68], [.22, .60], [.10, .50],
    [.25, .44], [.33, .35], [.27, .26], [.38, .21], [.52, .09],
    [.50, .30], [.42, .44], [.52, .54], [.63, .62], [.74, .46],
    [.66, .37], [.72, .27], [.81, .32], [.87, .21], [.80, .11],
  ],
  WORLDS: [{ id: 1, lx: .34, ly: .92 }, { id: 2, lx: .18, ly: .12 }, { id: 3, lx: .60, ly: .78 }, { id: 4, lx: .87, ly: .55 }],

  cam: { x: .5, y: .5, z: 1 }, camT: null, tw: null, shown: null, reachT: 0, raf: 0, lastT: 0, tier: "lo", _camInit: false,
  _e: null, _seg: [], _tip: null, _mc: null, _mx: null, _ro: null, _mk: "",

  t(k, v) { return Campaign.t(k, v); },
  // Lista de imágenes para precargar (que nada aparezca de golpe al abrir el mapa).
  _lite() { try { return typeof PerfMode !== "undefined" && (PerfMode.enabled || PerfMode._isPhone()); } catch (e) { return false; } },
  _imgs(tier) { return this._lite() ? [this.IMG_MINI, this.GRAY_MINI] : tier === "hi" ? [this.IMG_HI, this.GRAY_HI] : [this.IMG_LO, this.GRAY_LO]; },
  preloadList() { return this._lite() ? [this.IMG_MINI, this.GRAY_MINI] : [this.IMG_LO, this.IMG_HI, this.GRAY_LO, this.GRAY_HI, "assets/campana/mar_olas.webp"]; },

  // ---------- Estado de cada capítulo (lo decide Campaign) ----------
  _exists(i) { return !!Campaign.ch(i + 1); },
  _done(i) { return this._exists(i) && !!Campaign.s.done[i + 1]; },
  _unl(i) { return this._exists(i) && Campaign.unlocked(i + 1); },
  _cur() { for (let i = 0; i < 20; i++) if (this._unl(i) && !this._done(i)) return i; return -1; },
  _state(i) { return !this._exists(i) ? "ghost" : this._done(i) ? "done" : i === this._cur() ? "cur" : this._unl(i) ? "open" : "lock"; },
  // Hasta dónde llega la ruta descubierta: capítulos seguidos hechos, o el más lejano abierto (cuenta de pruebas).
  _reach() {
    let run = 0; while (run < 20 && this._done(run)) run++;
    let far = 0; for (let i = 0; i < 20; i++) if (this._unl(i)) far = i;
    return Math.max(0, Math.min(19, Math.max(run, far)));
  },
  _name(i) { const c = Campaign.ch(i + 1); return c ? this.t("cmp_ch" + (i + 1)).replace(/^[^·]*· /, "") : this.t("kn_unknown"); },

  // ---------- HTML ----------
  html() {
    return `<div class="p5-banner kn-frame"><div class="kn-stage${this._lite() ? " kn-lite" : ""}" id="kn-stage">
      <div class="kn-sea${this._lite() ? " kn-sea--static" : ""}" id="kn-sea"><i></i></div>
      <div class="kn-cam" id="kn-cam">
        <img class="kn-lay kn-gray" id="kn-gray" alt="" draggable="false"><canvas class="kn-lay kn-col" id="kn-col"></canvas>
        <svg class="kn-route" id="kn-route" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg>
      </div>
      <div class="kn-pins" id="kn-pins"></div>
      <button type="button" class="kn-home" id="kn-home"><i class="ph-bold ph-arrows-out"></i> ${this.t("kn_home")}</button>
    </div></div>`;
  },

  // ---------- Montaje (tras pintar el HTML) ----------
  mount() {
    this.destroy();
    const $ = (id) => document.getElementById(id);
    const stage = $("kn-stage");
    if (!stage || !Campaign.s) return;
    this._e = { stage, cam: $("kn-cam"), pins: $("kn-pins"), sea: $("kn-sea"), gray: $("kn-gray"), col: $("kn-col"), svg: $("kn-route"), home: $("kn-home") };
    this._buildRoute();
    this._buildNodes();
    this._mc = document.createElement("canvas"); this._mc.width = this._mc.height = 320; this._mx = this._mc.getContext("2d");
    const reach = this._reach(); this.reachT = reach;
    if (this.shown == null || this.shown > reach || this._lite()) this.shown = reach; // lo recién conseguido se descubre animado
    const sel = Math.max(0, (Campaign.sel || 1) - 1);
    if (!this._camInit) { this.cam = this._aim(sel, false); this._camInit = true; }
    this.camT = this._aim(sel, false);
    this._loadCol(this.tier); this._e.gray.src = this._imgs(this.tier)[1];
    this._cache = {}; this._pls = this._pn.map(([b]) => b.querySelector(".kn-plate")); this._wl = [...this._e.pins.querySelectorAll(".kn-wlab")];
    this._e.home.addEventListener("click", () => { Campaign._click(); this.camT = { x: .5, y: .5, z: 1 }; this.kick(); });
    if (typeof ResizeObserver !== "undefined") { this._ro = new ResizeObserver(() => { this._cache = {}; this._apply(); }); this._ro.observe(stage); }
    this._mk = ""; this._go = false; this.refresh(); this._frame(performance.now(), true); this.kick();
  },
  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
    if (this._ro) this._ro.disconnect(); this._ro = null; this._e = null; this._seg = []; this.tw = null;
  },

  _buildRoute() {
    const svg = this._e.svg, NS = this.NS, P = this.POS.map(([x, y]) => [x * 1000, y * 1000]);
    const defs = document.createElementNS(NS, "defs"); svg.appendChild(defs);
    const segPath = (i) => { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      return `M ${p1[0]} ${p1[1]} C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`; };
    const mk = (d, sw, col, ex) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", col); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); p.setAttribute("pathLength", "1"); p.dataset.sw = sw; p.setAttribute("stroke-width", sw); if (ex) Object.entries(ex).forEach(([k, v]) => p.setAttribute(k, v)); svg.appendChild(p); return p; };
    this._seg = [];
    for (let i = 0; i < 19; i++) {
      const d = segPath(i);
      const ghost = mk(d, 8, "#fff", { opacity: 0 }), shadow = mk(d, 19, "#14121a"), line = mk(d, 11, "#ffcf3f");
      const m = document.createElementNS(NS, "mask"); m.setAttribute("id", "knrm" + i); m.setAttribute("maskUnits", "userSpaceOnUse"); m.setAttribute("x", "-100"); m.setAttribute("y", "-100"); m.setAttribute("width", "1200"); m.setAttribute("height", "1200");
      const rp = document.createElementNS(NS, "path"); rp.setAttribute("d", d); rp.setAttribute("fill", "none"); rp.setAttribute("stroke", "#fff"); rp.setAttribute("stroke-width", "60"); rp.setAttribute("stroke-linecap", "round"); rp.setAttribute("pathLength", "1"); rp.setAttribute("stroke-dasharray", "1 2"); rp.setAttribute("stroke-dashoffset", "1");
      m.appendChild(rp); defs.appendChild(m); line.setAttribute("mask", `url(#knrm${i})`); shadow.setAttribute("mask", `url(#knrm${i})`);
      // Puntos separados a distancia fija (menos puntos, bien repartidos)
      const L = line.getTotalLength(), n = Math.max(2, Math.round(L / 46)), da = `0.001 ${(1 / n) - 0.001}`;
      [ghost, shadow, line].forEach((e) => e.setAttribute("stroke-dasharray", da));
      const pts = []; for (let s = 0; s <= 14; s++) { const q = line.getPointAtLength(L * s / 14); pts.push([q.x / 1000, q.y / 1000]); }
      this._seg.push({ ghost, shadow, line, rp, pts, L });
    }
    this._tip = document.createElementNS(NS, "g");
    this._tip.innerHTML = '<rect x="-10" y="-10" width="20" height="20" transform="rotate(45) translate(3 3)" fill="#000" opacity=".55"/><rect x="-10" y="-10" width="20" height="20" transform="rotate(45)" fill="#ffcf3f" stroke="#14121a" stroke-width="4"/>';
    svg.appendChild(this._tip);
  },

  _buildNodes() {
    const cam = this._e.pins; this._pn = [];
    this.WORLDS.forEach((w) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "kn-wlab" + (Campaign.worldChapters(w.id).length ? "" : " kn-wlab--ghost"); b.dataset.w = w.id;
      this._pn.push([b, w.lx, w.ly]);
      b.innerHTML = `<small>${this.t("cmp_world", { n: w.id })}</small>${this.t("cmp_w" + w.id)}`;
      b.addEventListener("click", () => this._pickWorld(w.id));
      cam.appendChild(b);
    });
    this.POS.forEach(([x, y], i) => {
      const n = i + 1, c = Campaign.ch(n), b = document.createElement("button"); b.type = "button"; b.className = "kn-node"; b.dataset.i = i;
      this._pn.push([b, x, y]); b.setAttribute("aria-label", this._name(i));
      const lock = c && c.boss && typeof CampaignBoss !== "undefined" ? CampaignBoss.lockHtml() : "";
      b.innerHTML = `<span class="kn-ring"></span><span class="kn-dia"><b></b></span><span class="kn-plate">${this._name(i)}</span>${lock}`;
      b.addEventListener("click", () => this._pick(i, b));
      cam.appendChild(b);
    });
  },

  _pick(i, el) {
    Campaign._click();
    if (!this._exists(i)) { el.classList.remove("kn-nope"); void el.offsetWidth; el.classList.add("kn-nope"); return; }
    Campaign._selectChapter(i + 1);
  },
  _pickWorld(id) {
    const cs = Campaign.worldChapters(id); if (!cs.length) return;
    const open = cs.filter((c) => Campaign.unlocked(c.n)), cur = open.filter((c) => !Campaign.s.done[c.n]);
    Campaign._click();
    Campaign._selectChapter((cur[0] || open[open.length - 1] || cs[0]).n);
  },

  // Repinta estados (hecho / actual / bloqueado / elegido) sin tocar la cámara.
  refresh() {
    if (!this._e) return;
    const sel = (Campaign.sel || 1) - 1, selW = Campaign.ch(sel + 1) ? Campaign.ch(sel + 1).world : 1;
    this._e.pins.querySelectorAll(".kn-node").forEach((b) => {
      const i = +b.dataset.i, c = Campaign.ch(i + 1), st = this._state(i);
      b.className = `kn-node kn-node--${st}${c && c.boss ? " kn-node--boss" : ""}${i === sel ? " kn-node--sel" : ""}${c && c.world === selW ? " kn-node--zin" : ""}`;
      b.style.zIndex = i === sel ? 9 : st === "cur" ? 8 : 5;
      const bb = b.querySelector("b");
      if (c && c.boss) bb.innerHTML = typeof CAMPAIGN_SKULL !== "undefined" ? CAMPAIGN_SKULL : "☠";
      else if (st === "lock" || st === "ghost") bb.innerHTML = '<i class="ph-fill ph-lock-simple"></i>';
      else bb.textContent = i + 1;
    });
  },
  // El jugador eligió un capítulo: se actualiza la marca y la cámara va suave hacia su mundo.
  select() {
    if (!this._e) return;
    this.refresh();
    this.camT = this._aim(Math.max(0, (Campaign.sel || 1) - 1), false);
    this.kick();
  },

  // ---------- Cámara ----------
  _worldBox(w) {
    const idx = []; this.POS.forEach((_, i) => { const c = Campaign.ch(i + 1); const cw = c ? c.world : Math.floor(i / 5) + 1; if (cw === w) idx.push(i); });
    const xs = idx.map((i) => this.POS[i][0]), ys = idx.map((i) => this.POS[i][1]);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  },
  _aim(i, overview) {
    if (overview) return { x: .5, y: .5, z: 1 };
    const c = Campaign.ch(i + 1), w = c ? c.world : Math.floor(i / 5) + 1, b = this._worldBox(w), p = this.POS[i];
    const span = Math.max(b.x1 - b.x0, b.y1 - b.y0) + .2, z = Math.max(1.4, Math.min(2.1, 1 / span));
    return { x: (b.x0 + b.x1) / 2 * .7 + p[0] * .3, y: (b.y0 + b.y1) / 2 * .7 + p[1] * .3, z };
  },
  _metrics() { const s = this._e.stage, W = s.clientWidth, H = s.clientHeight; return { W, H, M: Math.min(W, H) * .95 }; },
  _clamp(o) { const { W, H, M } = this._metrics(), hx = W / (2 * M * o.z), hy = H / (2 * M * o.z);
    return { x: hx >= .5 ? .5 : Math.max(hx, Math.min(1 - hx, o.x)), y: hy >= .5 ? .5 : Math.max(hy, Math.min(1 - hy, o.y)), z: o.z }; },
  // La capa a color ya no usa una máscara CSS sobre la imagen (muy cara en móvil al mover la cámara):
  // se "hornea" en un canvas (imagen × máscara) solo cuando cambia lo descubierto o la resolución.
  _loadCol(tier) {
    const im = new Image(); im.src = this._imgs(tier)[0];
    (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { if (this._e && this.tier === tier) { this._img = im; this._bake(); } });
  },
  _bake() {
    const im = this._img, c = this._e && this._e.col; if (!im || !c || !this._mc || !im.naturalWidth) return;
    if (c.width !== im.naturalWidth || c.height !== im.naturalHeight) { c.width = im.naturalWidth; c.height = im.naturalHeight; }
    const x = c.getContext("2d"); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, c.width, c.height);
    x.drawImage(im, 0, 0); x.globalCompositeOperation = "destination-in"; x.drawImage(this._mc, 0, 0, c.width, c.height); x.globalCompositeOperation = "source-over";
  },
  _setTier(tier) {
    if (tier === this.tier || this._lite()) return; this.tier = tier;
    const [src, gs] = this._imgs(tier), im = new Image(), ig = new Image(); im.src = src; ig.src = gs;
    const dec = (i) => (i.decode ? i.decode() : Promise.resolve()).catch(() => {});
    Promise.all([dec(im), dec(ig)]).then(() => { if (this.tier === tier && this._e) { this._img = im; this._bake(); this._e.gray.src = gs; } });
  },
  _apply() {
    const e = this._e; if (!e || !e.stage.clientWidth) return;
    // Rendimiento (móvil): nada de left/top (provocan layout), nada de querySelectorAll ni lecturas de layout por frame;
    // solo transforms y valores que de verdad cambian.
    const { W, H, M } = this._metrics(), o = this._clamp(this.cam), t = this.camT || o, C = this._cache || (this._cache = {});
    if (C.M !== M) { e.cam.style.width = e.cam.style.height = M + "px"; C.M = M; }
    const ox = W / 2 - o.x * M * o.z, oy = H / 2 - o.y * M * o.z;
    e.sea.style.transform = `translate3d(${(ox * .1).toFixed(1)}px, ${(oy * .1).toFixed(1)}px, 0) scale(${o.z.toFixed(4)})`;
    e.cam.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0) scale(${o.z.toFixed(5)})`;
    const sm = Math.max(.7, Math.min(1.4, M / 700)), wsm = Math.max(.78, Math.min(1.3, M / 700)), pk = Math.max(1, .95 / sm);
    // Marcadores en una capa SIN escalar: píxeles enteros, el texto se pinta nítido a su tamaño real.
    const xs = [];
    (this._pn || []).forEach(([b, x, y], k) => {
      let px = Math.round(ox + x * M * o.z), py = Math.round(oy + y * M * o.z); xs[k] = px;
      if (b._isW === undefined) b._isW = b.classList.contains("kn-wlab");
      if (b._isW) { // los letreros de mundo tampoco se cortan por el borde del mapa
        const hw = (b._w || (b._w = b.offsetWidth)) * wsm / 2 + 8, hh = (b._h || (b._h = b.offsetHeight)) * wsm / 2 + 8;
        px = Math.max(hw, Math.min(W - hw, px)); py = Math.max(hh, Math.min(H - hh, py)); }
      b.style.translate = px + "px " + py + "px";
    });
    // El letrero nunca se corta por el borde del mapa: se desplaza lo justo hacia dentro.
    (this._pls || []).forEach((pl, k) => { if (!pl) return;
      const w = pl._w || (pl._w = pl.offsetWidth), cx = xs[k], hw = w * sm * pk / 2, m = 8;
      const v = (cx - hw < m ? (m - (cx - hw)) / sm : cx + hw > W - m ? ((W - m) - (cx + hw)) / sm : 0).toFixed(1) + "px";
      if (pl._dx !== v) { pl._dx = v; pl.style.setProperty("--dx", v); } });
    if (C.sm !== sm) { C.sm = sm; e.pins.style.setProperty("--ns", sm.toFixed(4)); e.pins.style.setProperty("--ws", wsm.toFixed(4)); e.pins.style.setProperty("--pk", pk.toFixed(3)); (this._pls || []).forEach((pl) => { if (pl) pl._w = 0; }); (this._wl || []).forEach((l) => { l._w = l._h = 0; }); }
    const zin = o.z > 1.5, off = o.z > 1.25, hom = o.z > 1.15 || t.z > 1.15;
    if (C.zin !== zin) { C.zin = zin; e.pins.classList.toggle("kn-pins--zoom", zin); }
    if (C.off !== off) { C.off = off; (this._wl || []).forEach((l) => l.classList.toggle("kn-wlab--off", off)); }
    if (C.hom !== hom) { C.hom = hom; e.home.classList.toggle("kn-home--on", hom); }
    const moving = Math.abs(t.z - this.cam.z) > .002 || Math.abs(t.x - this.cam.x) > .002 || Math.abs(t.y - this.cam.y) > .002;
    if (C.mv !== moving) { C.mv = moving; e.sea.classList.toggle("kn-sea--rest", moving); }
    // Vista general: un letrero de mundo se oculta si taparía el letrero del capítulo elegido/actual.
    const ck = !moving && !off ? [W, H, o.z.toFixed(3), Campaign.sel].join("|") : "";
    if (ck && ck !== C.ov) { C.ov = ck;
      const pr = [...e.pins.querySelectorAll(".kn-node--sel .kn-plate, .kn-node--cur .kn-plate")].map((q) => q.getBoundingClientRect());
      (this._wl || []).forEach((l) => { l.classList.remove("kn-wlab--cover"); const r = l.getBoundingClientRect();
        if (pr.some((q) => q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)) l.classList.add("kn-wlab--cover"); }); }
    else if (!ck) C.ov = "";
    if (!moving) this._setTier(t.z > 1.3 ? "hi" : "lo"); else if (t.z > 1.3) this._setTier("hi");
  },
  // Móvil/APK: SIN bucle de animación en JavaScript. La cámara salta a su destino y son transiciones CSS
  // (transform/translate, que corre la tarjeta gráfica) las que hacen el movimiento. Cero trabajo por fotograma.
  _liteGo() {
    const e = this._e; if (!e) return;
    if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
    const T = this.camT || this.cam; this.cam.x = T.x; this.cam.y = T.y; this.cam.z = T.z; this.tw = null;
    this.shown = this.reachT;
    this._paintRoute(this.shown, this.cam.z);
    const full = this.reachT >= 19, mk = this.shown.toFixed(4) + "|" + full;
    if (mk !== this._mk) { this._mk = mk; this._drawMask(this.shown, full); }
    this._apply();
    if (!this._go) { this._go = true; requestAnimationFrame(() => requestAnimationFrame(() => { if (this._e) e.stage.classList.add("kn-lite--go"); })); }
  },
  kick() { if (this._e && this._lite()) { this._liteGo(); return; } if (this._e && !this.raf) { this.lastT = performance.now(); this.raf = requestAnimationFrame((t) => this._frame(t)); } },
  _ease: (p) => p * p * p * (p * (p * 6 - 15) + 10), // suavizado "smootherstep": arranca y frena despacio
  _frame(t, once) {
    if (!this._e) { this.raf = 0; return; }
    const cam = this.cam, T = this.camT || cam, dt = Math.min(.05, (t - this.lastT) / 1000 || .016); this.lastT = t; let busy = false;
    if (!this.tw || Math.abs(this.tw.to.x - T.x) + Math.abs(this.tw.to.y - T.y) + Math.abs(this.tw.to.z - T.z) > 1e-6) {
      const f = { ...cam }, dist = Math.hypot(T.x - f.x, T.y - f.y) * 1.6 + Math.abs(Math.log(T.z / f.z));
      this.tw = { from: f, to: { ...T }, t0: t, dur: this._lite() ? 420 : Math.min(2500, 1150 + dist * 1100) };
    }
    const p = Math.min(1, (t - this.tw.t0) / this.tw.dur), e = this._ease(p), a = this.tw.from, b = this.tw.to;
    cam.x = a.x + (b.x - a.x) * e; cam.y = a.y + (b.y - a.y) * e; cam.z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e);
    if (p < 1) busy = true; else { cam.x = b.x; cam.y = b.y; cam.z = b.z; }
    const dr = this.reachT - this.shown;
    if (this._lite()) this.shown = this.reachT;
    if (Math.abs(dr) > .0008 && !this._lite()) { this.shown += Math.sign(dr) * Math.min(Math.abs(dr), dt * (Math.abs(dr) > 3 ? 5 : 1.6)); busy = true; } else this.shown = this.reachT;
    const full = this.reachT >= 19 && Math.abs(this.shown - 19) < .02, mk = this.shown.toFixed(4) + "|" + full;
    this._paintRoute(this.shown, cam.z);
    if (mk !== this._mk && (!busy || t - (this._mt || 0) > 90 || full)) { this._mk = mk; this._mt = t; this._drawMask(this.shown, full); }
    this._apply();
    if (busy && !once) this.raf = requestAnimationFrame((tt) => this._frame(tt)); else this.raf = 0;
  },

  // ---------- Ruta y máscara de color ----------
  _paintRoute(reach, z) {
    const zk = Math.max(1, z * .8).toFixed(2), zc = zk !== this._zk; this._zk = zk;
    this._seg.forEach((s, i) => {
      const f = Math.max(0, Math.min(1, reach - i)), gh = i === Math.floor(reach + 1e-6) && f < 1 ? ".7" : "0";
      if (s._f !== f) { s._f = f; s.rp.setAttribute("stroke-dashoffset", String(1 - f)); }
      if (s._g !== gh) { s._g = gh; s.ghost.setAttribute("opacity", gh); } // solo el tramo que viene
      if (zc) [s.ghost, s.shadow, s.line].forEach((p) => p.setAttribute("stroke-width", String(p.dataset.sw / Math.max(1, z * .8))));
    });
    const seg = Math.min(this._seg.length - 1, Math.max(0, Math.ceil(reach - 1e-6) - 1)), f = reach <= 0 ? 0 : Math.min(1, reach - seg), S = this._seg[seg];
    const q = S.line.getPointAtLength(S.L * f);
    this._tip.setAttribute("transform", `translate(${q.x} ${q.y}) scale(${1 / Math.max(1, z * .9)})`);
    this._tip.style.opacity = this.reachT >= 19 ? 0 : 1;
  },
  _drawMask(reach, full) {
    const mx = this._mx, R = 320; mx.clearRect(0, 0, R, R);
    if (full) { mx.fillStyle = "#fff"; mx.fillRect(0, 0, R, R); }
    else {
      const OFF = 2400; mx.save(); mx.shadowColor = "#fff"; mx.shadowBlur = 26; mx.shadowOffsetX = OFF; mx.translate(-OFF, 0); mx.fillStyle = "#fff"; mx.strokeStyle = "#fff"; mx.lineCap = "round"; mx.lineJoin = "round";
      this.POS.forEach(([x, y], i) => { const k = i === 0 ? 1 : Math.max(0, Math.min(1, (reach - (i - 1) - .55) / .45)); if (k <= 0) return; const c = Campaign.ch(i + 1); mx.beginPath(); mx.arc(x * R, y * R, R * (c && c.boss ? .075 : .06) * k, 0, 7); mx.fill(); });
      mx.lineWidth = R * .05;
      this._seg.forEach((s, i) => {
        const f = Math.max(0, Math.min(1, reach - i)); if (f <= 0) return;
        mx.beginPath(); const n = Math.max(1, Math.round(14 * f));
        for (let k = 0; k <= n; k++) { const t = Math.min(14, k * 14 * f / n), a = Math.floor(t), b = Math.min(14, a + 1), q = s.pts[a], q2 = s.pts[b], u = t - a, X = (q[0] + (q2[0] - q[0]) * u) * R, Y = (q[1] + (q2[1] - q[1]) * u) * R; k ? mx.lineTo(X, Y) : mx.moveTo(X, Y); }
        mx.stroke();
      });
      mx.restore();
    }
    this._bake();
  },
};
