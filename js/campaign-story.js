/* Gnomore Gnomes — La historia de Nizak al empezar los capítulos 2, 3 y 4 (solo Campaña).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Enseñar a Nizak contando un fragmento de la historia (1-2 frases) con la misma ventana que el jefe, y esperar a «Continuar».
     - Dejar que UNA unidad propia comente lo que dice Nizak en un globo sobre su cabeza.
   Los textos viven en js/tutorial-texts.js (claves story2, story3, story4: say, unit, button, mood y su en) y se editan desde debug/editar-dialogos-nizak.html.
   No conoce el resto de la campaña: Campaign.afterStart le pide la intro del capítulo y recibe una promesa. */
const CampaignStory = {
  CHAPTERS: [2, 3, 4],

  _steps(n) {
    let tx = null;
    try {
      if (localStorage.getItem("gg_tutorial_debug") === "1") {
        const draft = JSON.parse(localStorage.getItem("gg_tutorial_texts_draft") || "null");
        if (draft && draft["story" + n]) tx = draft["story" + n];
      }
    } catch (e) {}
    if (!tx && typeof TUTORIAL_TEXTS !== "undefined") tx = TUTORIAL_TEXTS["story" + n];
    if (!tx) return [];
    return tx.map((t) => {
      if (t.en && typeof I18N !== "undefined" && I18N.addTr) ["say", "button", "unit"].forEach((k) => { if (t[k] && t.en[k]) I18N.addTr(t[k], t.en[k]); });
      return t;
    });
  },
  has(n) { return this.CHAPTERS.includes(n) && this._steps(n).length > 0; },

  // Una unidad propia al azar (viva y en el tablero) para que comente.
  _speaker() {
    const us = (typeof Units !== "undefined" ? Units.list : []).filter((u) => u.team === "player" && !u.gnome && u.hp > 0 && u.el && u.el.isConnected);
    return us.length ? us[Math.floor(Math.random() * us.length)] : null;
  },

  // Devuelve una promesa que se cumple cuando el jugador pulsa «Continuar». Quien ya la vio puede saltarla.
  intro(n) {
    const steps = this._steps(n);
    if (!steps.length) return Promise.resolve();
    const s = Campaign.s, seen = !!(s && s.done["i" + n]);
    const sfx = (k) => { if (typeof SFX !== "undefined" && SFX[k]) { try { SFX[k](); } catch (e) {} } };
    return new Promise((resolve) => {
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
      let i = -1, typing = false, full = "", timer = 0, over = false, say = null, sayT = 0, speaker = null;
      const tr = (x) => (typeof I18N !== "undefined" && I18N.tr ? I18N.tr(x) : x);
      const mood = (m) => portrait.querySelectorAll(".tut-portrait__img").forEach((img) => {
        const on = img.dataset.mood === m;
        if (on && !img.classList.contains("tut-portrait__img--on")) { img.classList.remove("tut-portrait__img--on"); void img.offsetWidth; }
        img.classList.toggle("tut-portrait__img--on", on);
      });
      // El globo de la unidad: sobre su cabeza, con su nombre; sigue a la unidad si la ventana cambia de tamaño.
      const place = () => {
        if (!say || !speaker || !speaker.el.isConnected) return;
        const r = speaker.el.getBoundingClientRect(), w = say.offsetWidth, m = 8;
        const x = Math.max(w / 2 + m, Math.min(window.innerWidth - w / 2 - m, r.left + r.width / 2));
        say.style.left = x + "px"; say.style.top = Math.max(say.offsetHeight + m + 14, r.top + r.height * .12) + "px";
        const tail = say.querySelector(".unit-say__tail"); if (tail) tail.style.left = Math.max(18, Math.min(w - 18, w / 2 + (r.left + r.width / 2 - x))) + "px";
      };
      const hideSay = () => { clearTimeout(sayT); if (say) { const e = say; say = null; e.classList.add("unit-say--out"); setTimeout(() => e.remove(), 260); } };
      const showSay = (txt) => {
        speaker = this._speaker(); if (!speaker || !txt) return;
        const nm = (typeof UNIT_TYPES !== "undefined" && UNIT_TYPES[speaker.typeId] && UNIT_TYPES[speaker.typeId].name) || "";
        say = document.createElement("div");
        say.className = "unit-say unit-say--pop";
        say.innerHTML = `<div class="unit-say__in"><span class="unit-say__nm">${nm}</span>${tr(txt)}</div><i class="unit-say__tail"></i>`;
        document.body.appendChild(say);
        place();
        sfx("talk");
        if (speaker.el.animate) speaker.el.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 320, easing: "ease-out" });
      };
      const typed = () => { typing = false; portrait.classList.remove("tut-portrait--talk"); sayT = setTimeout(() => { if (!over && !say) showSay(steps[i].unit); }, 550); };
      const type = (text) => {
        text = tr(text);
        clearTimeout(timer);
        full = text; typing = true; let k = 0, ticks = 0;
        textEl.textContent = "";
        portrait.classList.add("tut-portrait--talk");
        const tick = () => {
          k += 3; ticks++;
          textEl.textContent = text.slice(0, k);
          if (typeof SFX !== "undefined" && SFX.talk && ticks % 2 === 1 && text[k - 1] !== " ") SFX.talk();
          if (k < text.length) timer = setTimeout(tick, 20); else typed();
        };
        tick();
      };
      const finish = () => {
        if (over) return;
        over = true;
        clearTimeout(timer); hideSay();
        document.removeEventListener("keydown", key); window.removeEventListener("resize", place);
        if (s && !s.done["i" + n]) { s.done["i" + n] = true; Campaign.persist(); }
        panel.classList.add("boss-intro--out"); dim.classList.add("boss-intro-dim--out");
        setTimeout(() => { panel.remove(); dim.remove(); }, 320);
        resolve();
      };
      const show = (k) => {
        i = k;
        const st = steps[k];
        mood(st.mood || "normal");
        btn.textContent = tr(st.button) || "OK";
        panel.classList.remove("tut-panel--pop"); void panel.offsetWidth; panel.classList.add("tut-panel--pop");
        hideSay();
        type(st.say);
      };
      const next = () => {
        if (typing) { clearTimeout(timer); textEl.textContent = full; typed(); return; }
        sfx("click");
        if (i + 1 >= steps.length) finish(); else show(i + 1);
      };
      const key = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); next(); } };
      document.addEventListener("keydown", key);
      window.addEventListener("resize", place);
      panel.querySelector(".tut-bubble").addEventListener("click", next);
      const sk = panel.querySelector(".tut-skip");
      if (sk) sk.addEventListener("click", () => { sfx("back"); finish(); });
      show(0);
    });
  },
};
