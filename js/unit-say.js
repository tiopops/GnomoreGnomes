/* Gnomore Gnomes — Globo de una unidad propia que comenta lo que dice Nizak (campaña).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe elegir una unidad propia al azar, pintar su globo
   sobre su cabeza (con su nombre) y retirarlo. No sabe quién lo pide: CampaignStory, CampaignBoss, etc. lo usan igual.
   Uso: const say = UnitSay.create(); say.show("texto"); say.hide(); say.destroy(); */
const UnitSay = {
  _speaker() {
    const us = (typeof Units !== "undefined" ? Units.list : []).filter((u) => u.team === "player" && !u.gnome && u.hp > 0 && u.el && u.el.isConnected);
    return us.length ? us[Math.floor(Math.random() * us.length)] : null;
  },

  create() {
    let el = null, speaker = null;
    const tr = (x) => (typeof I18N !== "undefined" && I18N.tr ? I18N.tr(x) : x);
    // Sigue a la unidad si la ventana cambia de tamaño.
    const place = () => {
      if (!el || !speaker || !speaker.el.isConnected) return;
      const r = speaker.el.getBoundingClientRect(), w = el.offsetWidth, m = 8;
      const x = Math.max(w / 2 + m, Math.min(window.innerWidth - w / 2 - m, r.left + r.width / 2));
      el.style.left = x + "px"; el.style.top = Math.max(el.offsetHeight + m + 14, r.top + r.height * .12) + "px";
      el.style.setProperty("--tx", Math.max(22, Math.min(w - 22, w / 2 + (r.left + r.width / 2 - x))) + "px"); // posición del pico
    };
    const api = {
      get active() { return !!el; },
      hide() { if (el) { const e = el; el = null; e.classList.add("unit-say--out"); setTimeout(() => e.remove(), 260); } },
      show(txt) {
        if (el || !txt) return;
        speaker = UnitSay._speaker(); if (!speaker) return;
        const nm = (typeof UNIT_TYPES !== "undefined" && UNIT_TYPES[speaker.typeId] && UNIT_TYPES[speaker.typeId].name) || "";
        el = document.createElement("div");
        el.className = "unit-say unit-say--pop";
        el.innerHTML = `<div class="unit-say__in"><span class="unit-say__nm">${nm}</span>${tr(txt)}</div>`;
        document.body.appendChild(el);
        place();
        window.addEventListener("resize", place);
        if (typeof SFX !== "undefined" && SFX.talk) { try { SFX.talk(); } catch (e) {} }
        if (speaker.el.animate) speaker.el.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 320, easing: "ease-out" });
      },
      destroy() { api.hide(); window.removeEventListener("resize", place); },
    };
    return api;
  },

  // Registra la traducción inglesa de la réplica (campo `unit`) de un paso para que I18N.tr la encuentre.
  addTr(step) {
    if (step && step.unit && step.en && step.en.unit && typeof I18N !== "undefined" && I18N.addTr) I18N.addTr(step.unit, step.en.unit);
  },
};
