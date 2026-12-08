/* Gnomore Gnomes — panel de información de la unidad seleccionada.
   Regla de oro: un archivo por mecánica. Este archivo solo gestiona el botón
   de información (esquina inferior izquierda) y la ventana emergente con las
   estadísticas — no toca selección, movimiento ni combate directamente, se
   entera de cada selección a través de la API pública de js/units.js
   (Units.registerSelectionListener), igual que movement.js/combat.js se
   conectan vía registerRangeProvider pero para UI que no vive sobre el
   tablero.

   A diferencia del radio de movimiento/ataque, el panel de información
   funciona para CUALQUIER unidad seleccionada (también un rival) — solo
   sirve para consultar datos, no para actuar.

   Interacción (cambiada para el modo Campaña, donde la ficha tiene que poder
   usarse con calma para repartir puntos de experiencia): se abre al PULSAR la
   cara de la unidad y se queda abierta hasta pulsar fuera de la tarjeta (el
   fondo oscuro recoge ese toque, no llega al juego) o en la X de la esquina;
   también se cierra al volver a pulsar la cara, al cambiar de unidad y con B
   en el mando. */

// Recorte de la cara dentro del círculo de información, UNO POR TIPO DE
// PERSONAJE (mismo patrón que GNOME_ATTACH_OFFSETS en gnome.js): cada
// sprite tiene la cabeza en un sitio distinto, así que un único recorte
// para todos no encaja bien con ninguno en particular.
//
// Implementado con background-image (no <img>+object-fit/transform como
// antes): con object-fit:cover, un sprite casi tan ancho como alto dentro
// de un círculo también casi cuadrado deja muy poco margen de sobra para
// mover — object-position apenas tenía nada que recorrer y el resultado
// era que arrastrar los sliders de posición no se notaba. Con
// background-position + background-size si que hay margen real que
// recorrer siempre (el "zoom" agranda la imagen de fondo más allá del
// propio círculo a propósito), así que "x"/"y" desplazan la cara de
// verdad. No hace falta un transform-origin aparte: background-position
// ya expresa directamente "qué punto de la imagen se ve en el centro".
//   x/y: background-position (%), 0=borde izq./sup., 100=borde der./inf.
//   zoom: background-size, en % del ancho del círculo (100% = la imagen
//         cubre el círculo justo; más alto = más cerca/recortado).
// Pedido explícito (vuelta atrás): "El recorte de la cara debe ser
// individual para cada pesrsonaje en calibrar char" — se prueba una
// versión compartida por todos los personajes (un único objeto) en una
// pasada anterior, pero se pide volver a UNA ENTRADA POR TIPO DE PERSONAJE,
// como al principio. `default` es el respaldo para cualquier typeId sin
// entrada propia todavía. Las 6 ya están calibradas por separado desde
// debug/calibrar-char.html — recalíbralas una a una ahí si hace falta
// ajustar alguna en particular.
// Calibrado con debug/calibrar-char.html.
const FACE_OFFSETS = {
  hombre_arbol: { x: 72, y: 14, zoom: 225 },
  surcabosques: { x: 86, y: 24, zoom: 180 },
  seta_artificiero: { x: 72, y: 29, zoom: 180 },
  goblin_lanzador: { x: 76, y: 25, zoom: 195 },
  urgamentes: { x: 79, y: 10, zoom: 155 },
  punoroca: { x: 92, y: 14, zoom: 200 },
  manos_largas: { x: 83, y: 29, zoom: 190 },
  ala_fugaz: { x: 85, y: 30, zoom: 225 },
  nidobot: { x: 67, y: 20, zoom: 190 },
  magonifico: { x: 62, y: 100, zoom: 190 },
  trazaflechas: { x: 46, y: 19, zoom: 250 },
  portamuros: { x: 65, y: 24, zoom: 195 },
  rastreador: { x: 60, y: 17, zoom: 225 },
  jabato_lanudo: { x: 100, y: 55, zoom: 170 },
  arana_tejetrampas: { x: 33, y: 77, zoom: 220 },
  rompeobeliscos: { x: 55, y: 28, zoom: 210 },
  default: { x: 72, y: 14, zoom: 225 },
};

// Descripción corta de cada personaje, mostrada en el popup justo debajo de
// su sprite (pedido explícito: "vamos a añadirle a los popup una pequeña
// descripcion, debajo de su sprite") — igual que FACE_OFFSETS arriba, una
// entrada por typeId en vez de vivir dentro de UNIT_TYPES (js/units.js) para
// no mezclar datos de calibración/flavor con las estadísticas de juego.
// Editable desde debug/configurar-personajes.html (antes calibrar-tamano.html
// — pedido explícito: "esta descripcion se podra editar tambien desde
// calibrar-tamano que ahora pasa a llamarse configurar-personajes"), que
// genera el bloque completo listo para pegar aquí. Un typeId sin entrada
// simplemente no muestra ningún párrafo de descripción en el popup.
const UNIT_DESCRIPTIONS = {
  hombre_arbol: "Nunca tuvo prisa por llegar a ningún sitio, hasta que le preguntaron si quería unirse al equipo para aplastar Gnomos.",
  surcabosques: "Se desliza entre los árboles más rápido de lo que nadie puede seguirle la pista. Las piernas más fuertes y la vista más aguda del bosque.",
  seta_artificiero: "Experimenta con esporas explosivas y, milagrosamente, casi nunca se hace daño a sí mismo. Tiene un par de dedos menos.",
  goblin_lanzador: "Tiene un LanzaGnomos y sabe cómo usarlo. Nadie lanza un Gnomo más lejos que él ni con tanta mala leche.",
  urgamentes: "Iba a escribir una descripción original, pero me está obligando a pulsar teclas asl azarar kaskopkdmk klamsdd asdf",
  punoroca: "Sus puños son más duros que la piedra de la que sacó el nombre. Si estás en su camino, formarás parte del camino.",
  manos_largas: "Dicen que nunca ha robado nada... son las cosas las que se le pegan a los dedos. Difícil de creer cuando ocurre todos los días.",
  ala_fugaz: "Aterriza siempre donde quiere, aunque casi nunca como quiere. Necesita unos ajustes aquí y allá... o una buena colchoneta donde aterrizar.",
  nidobot: "Robot Incubador AlaTech 2.0. Modelo de última generación. Algunos clientes reportan que es algo inestable. Pero en el manual lo pone bien claro.",
  magonifico: "Dicen que es el mago más magnífico del reino. Lo dicen él, su sombrero y su mochila de pociones. Los tres a la vez.",
  trazaflechas: "Si te ha mirado, ya te ha apuntado. Si te ha apuntado, ya eres un dibujo en su cuaderno de blancos.",
  portamuros: "Lleva el muro a todas partes por si acaso. Lo del «por si acaso» suele acabar encima de alguien.",
  rastreador: "Guarda los campamentos y las jaulas con una devoción que ya quisieran los obeliscos. No es muy listo, pero es lo único que se interpone entre tú y los gnomos. Y entre tú y unos cuantos moratones.",
  jabato_lanudo: "Resistente, lanudo y con muy mal despertar. No te ataca hasta que le pegas, y entonces te empuja con unas ganas que dan que pensar. Suelta colmillos con generosidad.",
  arana_tejetrampas: "Teje trampas, vende seguros contra las trampas que teje y no ataca hasta que la molestas. Su picadura envenena: pierdes 1 de vida y un poco de dignidad. Suelta seda de araña a espuertas.",
  rompeobeliscos: "Odia los obeliscos con una pasión inexplicable. Aparece lejos de tu base, avanza sin mirar a nadie y se pone a golpear tu Obelisco hasta que cae. Su terapeuta dice que es un problema de infancia.",
};

const UnitInfo = {
  buttonEl: null,
  overlayEl: null,
  currentUnit: null,

  faceEl: null,

  ensureButton() {
    if (this.buttonEl) return this.buttonEl;
    const btn = document.createElement("button");
    btn.id = "unit-info-btn";
    btn.className = "unit-info-btn";
    btn.setAttribute("aria-label", "Mantén pulsado para ver las estadísticas dla unidad");
    // La cara del propio personaje seleccionado, recortada en círculo, en
    // vez de un icono genérico de "i" — así el botón identifica de un
    // vistazo A QUIÉN estás consultando (útil sobre todo cuando hay varias
    // unidades parecidas en pantalla). Es un <div> con background-image
    // (no un <img>, ver FACE_OFFSETS arriba) para poder recortar/mover la
    // cara con background-position + background-size.
    // Indicador de acciones restantes (pedido explícito: "2 bolitas que se
    // apaguen...que indique las acciones que les faltan a los personajes...
    // sobre el icono de sus caras" — mockup aprobado: misma silueta
    // irregular --gg-badge-clip/--gg-badge-tilt que el resto de badges del
    // juego, no un rectángulo redondeado, ver settings-gear-btn/backpack-
    // close-btn/option-card__icon en style.css) — arriba-izquierda del
    // círculo de la cara, el único hueco libre: el abanico de botones de
    // acción del gnomo solo aparece a la DERECHA (UI_LAYOUT.actionButtons,
    // -34°/11°) y la mochila vive justo ENCIMA de este círculo, no a su
    // izquierda.
    btn.innerHTML =
      '<span class="unit-info-btn__face-wrap">' +
      '<div class="unit-info-btn__face" role="img"></div>' +
      '<div class="unit-info-action-dots">' +
      '<span class="unit-info-action-dot"></span>' +
      '<span class="unit-info-action-dot"></span>' +
      "</div>" +
      "</span>";
    this.faceEl = btn.querySelector(".unit-info-btn__face");
    this.actionDotsEl = btn.querySelector(".unit-info-action-dots");
    this.actionDotEls = Array.from(btn.querySelectorAll(".unit-info-action-dot"));
    btn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (this.overlayEl) this.closePopup();
      else this.openPopup();
    });
    // Evita que un long-press dispare además el menú contextual táctil.
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.body.appendChild(btn);
    this.buttonEl = btn;
    return btn;
  },

  onSelect(unit) {
    if (this.overlayEl && this.currentUnit && this.currentUnit.id !== unit.id) this.closePopup(); // otra unidad: la ficha abierta ya no es suya
    this.currentUnit = unit;
    const btn = this.ensureButton();
    const type = UNIT_TYPES[unit.typeId];
    this.faceEl.setAttribute("aria-label", type.name);
    this.faceEl.classList.toggle("unit-info-btn__face--enemy", unit.team !== "player");
    // Recorte individual por personaje (ver FACE_OFFSETS arriba) — se
    // aplica inline porque el resto de reglas de .unit-info-btn__face sí
    // son fijas en el CSS.
    const face = FACE_OFFSETS[unit.typeId] || FACE_OFFSETS.default;
    this.faceEl.style.backgroundImage = `url(${type.spriteUrl})`;
    this.faceEl.style.backgroundPosition = `${face.x}% ${face.y}%`;
    this.faceEl.style.backgroundSize = `${face.zoom}% auto`;
    // Si ya estaba visible (cambio directo de una unidad seleccionada a
    // otra) no hace falta re-disparar la transición de entrada.
    requestAnimationFrame(() => btn.classList.add("unit-info-btn--visible"));
    this._renderActionDots(unit);
  },

  onDeselect() {
    this.currentUnit = null;
    if (this.buttonEl) this.buttonEl.classList.remove("unit-info-btn--visible");
    this.closePopup();
  },

  // Pinta las 2 bolitas del indicador de acciones restantes según
  // Turns.actionsUsed — encendida (amarilla) mientras esa acción todavía
  // esté disponible, apagada (gris) en cuanto se gasta. Se llama al
  // seleccionar (onSelect) y cada vez que Turns cambia el conteo de
  // acciones de la unidad seleccionada ahora mismo (ver refreshActionDots).
  // Pedido explícito: "debe invertirse el orden...primero se consume el de
  // la izquierda y luego el de la derecha" — antes se apagaba desde la
  // derecha (i >= remaining); ahora se apaga desde la izquierda según el
  // número YA gastado (i < used), sin tocar el orden de los <span> en el DOM.
  _renderActionDots(unit) {
    if (!this.actionDotEls || this.actionDotEls.length === 0) return;
    const used = typeof Turns !== "undefined" ? Turns.actionsUsed[unit.id] || 0 : 0;
    this.actionDotEls.forEach((dot, i) => {
      dot.classList.toggle("unit-info-action-dot--spent", i < used);
    });
  },

  // Versión pública para que js/turns.js avise cuando cambie el conteo de
  // acciones de la unidad que esté seleccionada AHORA MISMO — no hace falta
  // que turns.js sepa nada de cómo se pinta el indicador, solo que existe.
  refreshActionDots() {
    if (this.currentUnit) this._renderActionDots(this.currentUnit);
  },

  // Una fila de estadística como 5 "pips" (puntos) rellenos hasta `value` —
  // más legible de un vistazo que un número, y dejando claro que la escala
  // siempre es sobre 5 para las 4 estadísticas del juego.
  // `bonus` (Armería, js/armory.js) se suma a `value` antes de repartir los
  // 5 huecos visuales — pedido explícito: "Si con alguna de estas mejoras,
  // las estadisticas de un personaje superase el maximo visualmente
  // permitido de los personajes, esto se indicara con un +x en la derecha
  // de la barra correspondiente. Las estadisticas que aumenten los huecos
  // de la barra...deben mostrarse de color amarillo." Los primeros `value`
  // huecos se pintan normal (el bonus nunca "roba" el color de la base),
  // los siguientes hasta 5 se pintan en amarillo (unit-stat-pip--bonus), y
  // lo que sobre de los 5 huecos se indica aparte con un "+X" en vez de
  // intentar dibujar más pips de los que caben.
  // Casillas por estadística: 5 en partida rápida; en Campaña son 10, porque
  // ahí se acumulan base (hasta 5 con las subidas de nivel) + objeto (hasta +3)
  // + poción (hasta +3 mientras dura) + hada, y con 5 se desbordaba casi siempre.
  statSlots() {
    return typeof UnitXP !== "undefined" && UnitXP.enabled() ? 10 : 5;
  },
  statRow(icon, label, value, bonus = 0) {
    const N = this.statSlots();
    const total = value + bonus;
    const visible = Math.min(N, total);
    const overflow = Math.max(0, total - N);
    const pips = Array.from({ length: N }, (_, i) => {
      if (i >= visible) return '<span class="unit-stat-pip"></span>';
      const isBonusPip = i >= value;
      return `<span class="unit-stat-pip unit-stat-pip--filled${isBonusPip ? " unit-stat-pip--bonus" : ""}"></span>`;
    }).join("");
    const overflowLabel = overflow > 0 ? `<span class="unit-stat-overflow">+${overflow}</span>` : "";
    return `
      <div class="unit-stat-row">
        <i class="ph ${icon} unit-stat-icon"></i>
        <span class="unit-stat-label">${label}</span>
        <span class="unit-stat-pips">${pips}</span>
        ${overflowLabel}
      </div>`;
  },

  openPopup() {
    if (!this.currentUnit) return;
    // Si ya hay una abierta, no se recrea — en móvil un mismo toque puede
    // disparar el pointerdown más de una vez (o llegar uno "fantasma" justo
    // después del real); antes esto llamaba a closePopup() y volvía a
    // crear el overlay, lo que cortaba en seco la transición de entrada a
    // mitad de camino y se veía como un parpadeo justo al abrirse.
    if (this.overlayEl) return;
    const unit = this.currentUnit;
    const type = UNIT_TYPES[unit.typeId];
    SFX.click();

    const overlay = document.createElement("div");
    overlay.className = "unit-info-overlay";
    // Descripción de flavor (ver UNIT_DESCRIPTIONS arriba) — solo se pinta
    // el párrafo si el personaje tiene una definida, para no dejar un hueco
    // vacío mientras se van rellenando desde configurar-personajes.html.
    const desc = UNIT_DESCRIPTIONS[unit.typeId];
    // Habilidad especial de un solo uso (js/abilities.js) — mismo patrón
    // que la descripción de flavor: solo se pinta el bloque si este tipo
    // tiene una definida (LanzaGnomos todavía no la tiene, "falta por
    // definir"). El icono es el mismo que el del botón de activarla, así
    // se reconoce de un vistazo cuál es. Cuando ya se gastó (unit.abilityUsed)
    // se marca como tal en vez de desaparecer del todo, para que se pueda
    // seguir consultando QUÉ hacía aunque ya no quede disponible.
    const ability = ABILITIES[unit.typeId];
    // pointer-events: none en el propio overlay (ver CSS) — es solo un
    // resumen mientras se mantiene pulsado, no debe poder interceptar ni
    // absorber ningún clic/toque de la pantalla que hay debajo.
    // Pedido explícito: "actualiza las interfaces que aparecen al pulsar la
    // cara de los personajes para que se adecuen al estilo actual de
    // interfaces, checkboxes, botones, etc" — esta tarjeta se quedó con el
    // lenguaje visual ANTIGUO (borde/sombra/esquinas redondeadas normales,
    // ver style.css) de antes de que el proyecto adoptara el "banderín" de
    // doble capa (.p5-banner, el mismo que usan .backpack-panel__bg/
    // .obelisk-gameover-panel/.settings-panel) — se añade esa clase aquí
    // para que este popup use exactamente el mismo marco/sombra dura que
    // todos los demás. Todo el contenido real vive dentro de
    // .unit-info-card__content (position:relative + z-index propio, ver
    // CSS): mismo motivo documentado ya varias veces en este archivo para
    // .backpack-slots/.backpack-desc — sin eso, el ::after de relleno de
    // .p5-banner (z-index:1) taparía cualquier hijo sin z-index propio.
    overlay.innerHTML = `
      <div class="unit-info-wrap">
      <div class="p5-banner unit-info-card">
        <div class="unit-info-card__content">
          <div class="unit-info-head">
            <div class="unit-info-portrait${unit.team !== "player" ? " unit-info-portrait--enemy" : ""}">
              <img src="${type.spriteUrl}" alt="">
            </div>
            <div class="unit-info-head__text">
              <h2 class="unit-info-name">${type.name}</h2>
              <div class="unit-info-hp"><i class="ph ph-heart"></i><b>${unit.hp}</b> / ${unit.maxHp} <span>vida</span></div>
              ${desc ? `<p class="unit-info-desc">${desc}</p>` : ""}
            </div>
          </div>
          <div class="unit-info-stats">
            ${this.statRow("ph-shield", "Aguante", type.aguante, (typeof Armory !== "undefined" ? Armory.defenseBonus(unit.team) : 0) + (typeof UnitXP !== "undefined" ? UnitXP.bonus(unit, "aguante") : 0))}
            ${this.statRow("ph-footprints", "Movimiento", type.movimiento, (typeof Relics !== "undefined" ? Relics.moveBonus(unit.team) : 0) + (typeof UnitXP !== "undefined" ? UnitXP.bonus(unit, "movimiento") : 0))}
            ${this.statRow("ph-boxing-glove", "Fuerza", type.fuerza, (typeof Armory !== "undefined" ? Armory.attackBonus(unit.team) : 0) + (typeof UnitXP !== "undefined" ? UnitXP.bonus(unit, "fuerza") : 0))}
            ${this.statRow("ph-wind", "Agilidad", type.agilidad, (typeof UnitXP !== "undefined" ? UnitXP.bonus(unit, "agilidad") : 0))}
            ${this.statRow("ph-eye", "Percepción", type.percepcion, (typeof UnitXP !== "undefined" ? UnitXP.bonus(unit, "percepcion") : 0))}
          </div>
          ${typeof CampaignCamp !== "undefined" && CampaignCamp.itemRow ? CampaignCamp.itemRow(unit) : ""}
          ${
            ability
              ? `<div class="unit-info-ability${unit.abilityUsed ? " unit-info-ability--used" : ""}">
                  <div class="unit-info-ability__header">
                    ${
                      ability.iconImg
                        ? `<img class="unit-info-ability__icon-img${unit.typeId === "surcabosques" ? " unit-info-ability__icon-img--surcabosques" : ""}" src="${ability.iconImg}" alt="">`
                        : `<i class="ph ${ability.icon}"></i>`
                    }
                    <span class="unit-info-ability__name">${ability.name}</span>
                    ${unit.abilityUsed ? '<span class="unit-info-ability__tag">Ya usada</span>' : ""}
                  </div>
                  <p class="unit-info-ability__desc">${ability.description}</p>
                </div>`
              : ""
          }
        </div>
      </div>
      <button type="button" class="backpack-close-btn unit-info-close" aria-label="Cerrar"><i class="ph ph-x backpack-close-btn__icon"></i></button>
      </div>`;
    // Pulsar fuera de la tarjeta (el fondo) la cierra; la X también.
    overlay.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target === overlay) { e.preventDefault(); this.closePopup(); }
    });
    overlay.querySelector(".unit-info-close").addEventListener("click", (e) => { e.stopPropagation(); this.closePopup(); });
    document.body.appendChild(overlay);
    this.overlayEl = overlay;
    requestAnimationFrame(() => overlay.classList.add("unit-info-overlay--visible"));
  },

  closePopup() {
    if (!this.overlayEl) return;
    const el = this.overlayEl;
    this.overlayEl = null;
    SFX.back();
    el.classList.remove("unit-info-overlay--visible");
    // Espera a que termine la transición de salida (ver css) antes de
    // quitarlo del DOM, para no cortar la animación de golpe.
    setTimeout(() => el.remove(), 220);
  },
};

Units.registerSelectionListener(UnitInfo);
