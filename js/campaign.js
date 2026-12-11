/* Gnomore Gnomes — modo CAMPAÑA (extracción).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - El estado de la campaña (capítulos hechos, gnomos y recursos extraídos, mejoras
       compradas), guardado en localStorage por cuenta (gg_campaign_<uid>).
     - El mapa de capítulos, la tienda de mejoras de campaña, y su tutorial.
     - La intro "La Guerra Eterna" narrada por Nizak al empezar cada capítulo.
     - La partida de campaña. El motor normal solo le avisa con ganchos mínimos protegidos por
       `Campaign.active` (units, obelisks, gnome, glory, armory, artifacts, newgame-flow, matchcleanup).
       Sin Campaña activa nada de esto cambia el juego normal.

   Reglas pedidas (resumen): conseguir X gnomos por nivel; gnomos enjaulados por neutrales
   (Rastreadores) o sueltos; los gnomos se ESTAMPAN contra el Obelisco propio, que no pierde vida (es un
   sacrificio) y solo sirve de zona de extracción; puntos de partida (los sobrantes SÍ se extraen y compran mejoras): empiezas con 1 y 1 unidad básica, +3 por baja de neutral y los puntos del gnomo al estamparlo
   (tope +5 por gnomo); sin puntos por turno; población máxima 3 (mejorable); se extraen gnomos, madera, roca y metal,
   que compran mejoras de campaña; Rompeobeliscos
   furtivos (1 vida, 1 daño) aparecen lejos y se acercan a golpear el Obelisco; avisos al empezar turno.
   PENDIENTE: barras de experiencia/niveles de unidad, nube, GnomOgro (cap. 5), mapa de regiones. */

// Posición de cada isla en el mapa: [x, y, x móvil, y móvil, ancho, ancho móvil] (% del tablero / px)
const CAMPAIGN_MAP_POS = { 1: [12, 56, 32, 79, 150, 118], 2: [31, 32, 68, 66, 168, 128], 3: [50, 58, 32, 47, 176, 128], 4: [69, 30, 68, 28, 184, 134], 5: [88, 56, 44, 8, 200, 150], 6: [12, 56, 32, 79, 150, 118], 7: [31, 32, 68, 66, 168, 128], 8: [50, 58, 32, 47, 176, 128], 9: [69, 30, 68, 28, 184, 134], 10: [88, 56, 44, 8, 200, 150] };

const CAMPAIGN_CHAPTERS = [
  { n: 1, levelId: "mushboom_forest", goal: 3, req: { gnomes: 0, res: 0 }, camps: 2, guards: [1, 1], cages: 2, pool: ["rastreador"], aggro: 4, sneak: { every: 4, max: 1 }, foe: { arma: 0, armadura: 0 }, tempo: 1 },
  { n: 2, levelId: "mushboom_forest", goal: 4, req: { gnomes: 3, res: 8 }, camps: 3, guards: [1, 2], cages: 2, pool: ["rastreador"], aggro: 5, sneak: { every: 3, max: 2 }, foe: { arma: 0, armadura: 0 }, tempo: 0.9 },
  { n: 3, levelId: "mushboom_forest", goal: 5, req: { gnomes: 8, res: 24 }, camps: 4, guards: [2, 2], cages: 2, pool: ["rastreador", "rastreador", "portamuros"], aggro: 5, sneak: { every: 3, max: 3 }, foe: { arma: 1, armadura: 0 }, tempo: 0.85 },
  { n: 4, levelId: "mushboom_forest", goal: 6, req: { gnomes: 15, res: 50 }, camps: 5, guards: [2, 3], cages: 2, pool: ["rastreador", "portamuros"], aggro: 6, sneak: { every: 2, max: 4 }, foe: { arma: 1, armadura: 1 }, tempo: 0.8 },
  { n: 5, levelId: "mushboom_forest", boss: true, goal: 1, req: { gnomes: 24, res: 90 } },
  // Mundo 2: Colinas Rock'n Troll. Se abre al vencer al GnomOgro. El jefe (capítulo 10) está por definir (tbd): su isla sale bloqueada.
  { n: 6, world: 2, levelId: "colinas_rockntroll", goal: 5, req: { gnomes: 24, res: 90 }, camps: 4, guards: [2, 2], cages: 2, pool: ["rastreador", "portamuros"], aggro: 6, sneak: { every: 3, max: 3 }, foe: { arma: 1, armadura: 1 }, tempo: 0.85 },
  { n: 7, world: 2, levelId: "colinas_rockntroll", goal: 6, req: { gnomes: 30, res: 120 }, camps: 5, guards: [2, 3], cages: 2, pool: ["rastreador", "portamuros", "portamuros"], aggro: 6, sneak: { every: 3, max: 4 }, foe: { arma: 2, armadura: 1 }, tempo: 0.82 },
  { n: 8, world: 2, levelId: "colinas_rockntroll", goal: 7, req: { gnomes: 40, res: 160 }, camps: 5, guards: [3, 3], cages: 2, pool: ["rastreador", "portamuros", "portamuros"], aggro: 7, sneak: { every: 2, max: 4 }, foe: { arma: 2, armadura: 2 }, tempo: 0.8 },
  { n: 9, world: 2, levelId: "colinas_rockntroll", goal: 8, req: { gnomes: 52, res: 210 }, camps: 6, guards: [3, 3], cages: 2, pool: ["rastreador", "portamuros", "portamuros"], aggro: 7, sneak: { every: 2, max: 5 }, foe: { arma: 3, armadura: 2 }, tempo: 0.78 },
  { n: 10, world: 2, levelId: "colinas_rockntroll", boss: true, tbd: true, goal: 1, req: { gnomes: 70, res: 280 } },
];
CAMPAIGN_CHAPTERS.forEach((c) => { if (!c.world) c.world = 1; });
// Mundos: el primer capítulo de cada uno (las unidades de su raza se abren al superarlo) y su isla.
const CAMPAIGN_WORLDS = [{ id: 1, first: 1, levelId: "mushboom_forest" }, { id: 2, first: 6, levelId: "colinas_rockntroll" }];

// Límite de turnos del nivel: se autoajusta con el objetivo (3 turnos por gnomo: abrir jaula, cogerlo, golpearlo y
// estamparlo), los campamentos (1 por campamento para llegar a ellos) y la dureza de sus guardias (medio turno
// por guardia), y se aprieta con el `tempo` del capítulo. Capítulo 1 → 18, 2 → 21, 3 → 25, 4 → 28; el jefe
// tiene un tope fijo.
// CURVA DE DIFICULTAD (pedida: que crezca para que compense gastar recursos en mejoras). Cada capítulo pide
// una mejora concreta: `tempo` aprieta los turnos (→ Reloj de arena / Prórroga) y `foe` da a TODOS los
// neutrales del capítulo +ataque / +defensa (→ Arma / Armadura). Se aplica en Armory vía Campaign.foeBonus.
function campaignTurnLimit(ch) {
  if (ch.boss) return CAMPAIGN_BOSS.turns; // jefe: ver js/campaign-boss.js
  const avgGuards = ch.guards ? (ch.guards[0] + ch.guards[1]) / 2 : 1;
  return Math.round((6 + ch.goal * 3 + (ch.camps || 0) + (ch.camps || 0) * avgGuards * 0.5) * (ch.tempo || 1));
}

// Mejoras exclusivas de campaña: se pagan con los recursos extraídos.
// Categorías de mejoras (mismos colores que las ramas del árbol de habilidades de las partidas normales).
const CAMPAIGN_CATS = [
  { id: "combate", acc: "#d9566b", icon: "ph-sword" },
  { id: "ejercito", acc: "#5d93e0", icon: "ph-users-three" },
  { id: "extraccion", acc: "#5fa84a", icon: "ph-package" },
];
const CAMPAIGN_UPGRADES = [
  { id: "arma", cat: "combate", icon: "ph-sword", max: 2, cost: [{ roca: 4, metal: 1 }, { roca: 8, metal: 3 }] },
  { id: "armadura", cat: "combate", icon: "ph-shield", max: 2, cost: [{ madera: 4, metal: 1 }, { madera: 8, metal: 3 }] },
  { id: "cazador", cat: "combate", icon: "ph-coins", max: 3, cost: [{ metal: 2 }, { metal: 4 }, { metal: 6 }] },
  { id: "prov", cat: "ejercito", icon: "ph-basket", max: 3, cost: [{ madera: 3 }, { madera: 6 }, { madera: 9 }] },
  { id: "pop", cat: "ejercito", icon: "ph-users-three", max: 5, cost: [{ madera: 4, roca: 2 }, { madera: 6, roca: 4 }, { madera: 9, roca: 6 }, { madera: 12, roca: 9 }, { madera: 16, roca: 13 }] },
  { id: "carga", cat: "ejercito", icon: "ph-hand-grabbing", max: 3, cost: [{ roca: 3, metal: 1 }, { roca: 6, metal: 2 }, { roca: 9, metal: 4 }] },
  { id: "turnos", cat: "extraccion", icon: "ph-hourglass-high", max: 3, cost: [{ madera: 4, roca: 2 }, { madera: 7, roca: 5 }, { madera: 10, roca: 8 }] },
  { id: "vision", cat: "extraccion", icon: "ph-binoculars", max: 1, cost: [{ roca: 6, metal: 2 }] },
  { id: "recolector", cat: "extraccion", icon: "ph-hand-coins", max: 2, cost: [{ madera: 6, metal: 1 }, { madera: 12, metal: 3 }] },
  { id: "botin", cat: "extraccion", icon: "ph-package", max: 2, cost: [{ madera: 5, roca: 5 }, { madera: 10, roca: 10 }] },
  { id: "prorroga", cat: "extraccion", icon: "ph-timer", max: 3, cost: [{ roca: 4, metal: 1 }, { roca: 8, metal: 3 }, { roca: 12, metal: 6 }] },
  { id: "seguro", cat: "extraccion", icon: "ph-first-aid-kit", max: 2, cost: [{ madera: 5, metal: 1 }, { madera: 10, metal: 4 }] },
];
// Más exigentes (+30%, redondeado; lo que costaba 1 sigue costando 1).
CAMPAIGN_UPGRADES.forEach((u) => u.cost.forEach((c) => { ["madera", "roca", "metal"].forEach((k) => { if (c[k]) c[k] = Math.round(c[k] * 1.3); }); }));
// Coste en puntos de cada nivel de mejora (además de los recursos): 2, 4, 6... (vision cuesta el doble).
CAMPAIGN_UPGRADES.forEach((u) => u.cost.forEach((c, i) => { c.p = (u.id === "vision" ? 4 : 2) * (i + 1); }));
// Nuestra calavera (la de "este golpe lo mata", ver units.js) en vez de la de Phosphor: para el jefe y todo lo suyo.
const CAMPAIGN_SKULL = '<img class="camp-skull-img" src="assets/iconos/calavera_miedo.png" alt="" draggable="false">';
const CAMPAIGN_RES = ["madera", "roca", "metal"];
// Materiales de botín de enemigos (los consumen las profesiones del campamento, js/campaign-camp.js). Iconos Phosphor de relleno hasta tener las imágenes.
const CAMPAIGN_MATS = ["lana", "seda", "hierba", "colmillo"];
const CAMPAIGN_MAT_ICON = { lana: { i: "ph-t-shirt", c: "#e8d9b0", img: "assets/iconos/materiales/lana.webp" }, seda: { i: "ph-sparkle", c: "#c58bff", img: "assets/iconos/materiales/seda.webp" }, hierba: { i: "ph-plant", c: "#6fdc6f", img: "assets/iconos/materiales/hierba.webp" }, colmillo: { i: "ph-tooth", c: "#f1ecdf", img: "assets/iconos/materiales/colmillo.webp" } };
const CAMPAIGN_PTS_ICON = "assets/iconos/gloria_mushboom_forest.png"; // los puntos sobrantes de la partida también se extraen
// Gnomos que tiene cada capítulo en total: los de las jaulas de sus campamentos + 1 suelto. Los que ya estampaste NO vuelven a aparecer al rejugarlo.
function campaignChapterGnomes(ch) { return ch.boss ? 0 : (ch.camps || 0) * (ch.cages || 0) + 1; }
const CAMPAIGN_RES_ICON = { madera: "assets/iconos/recurso_madera.png", roca: "assets/iconos/recurso_roca.png", metal: "assets/iconos/recurso_metal.png" };

const CAMPAIGN_INTRO_VOICES = { es: "assets/campana/voz_intro_es.mp3?v=1", en: "assets/campana/voz_intro_en.mp3?v=1" };
// Tiempos de los 4 subtítulos de la intro por idioma (cada locución tiene su propio ritmo); sin entrada = los de español.
const CAMPAIGN_INTRO_SUB_TIMES = { es: [[0.3, 10.5], [10.9, 20.2], [20.4, 31.3], [31.6, 40.8]], en: [[0.3, 10.0], [10.4, 20.4], [20.7, 29.5], [31.5, 40.0]] }; // añadir aquí la voz de cada idioma nuevo
const CAMPAIGN_KILL_POINTS = 3;
const CAMPAIGN_START_GLORY = 1;
const CAMPAIGN_CONSOLATION = 1; // puntos por turno del ingreso de consuelo (solo si no tienes salida, ver Campaign.isDesperate)
const CAMPAIGN_RETREAT_KEEP = 0.5; // parte del botín que conservas al retirarte
const CAMPAIGN_EXTRACT_ICON = "assets/iconos/extraccion.png?v=2";
const CAMPAIGN_EXTRACT_RADIUS = 2;
const CAMPAIGN_BASE_POP = 3;
const CAMPAIGN_BASE_CARRY = 5;

(function registerCampaignStrings() {
  const es = {
    cmp_abandon: "Abandonar campaña", cmp_abandon_q: "¿ABANDONAR LA CAMPAÑA?", cmp_abandon_info: "Esto es una locura y lo sabes. Si abandonas, la campaña vuelve a CERO. No hay copia de seguridad, ni papelera, ni segunda oportunidad: Nizak no devuelve nada.", cmp_abandon_lose: "Vas a perder para siempre:", cmp_abandon_l1: "Todos los capítulos superados y las hadas rescatadas", cmp_abandon_l2: "Todos los recursos y materiales", cmp_abandon_l3: "Todas las mejoras, talismanes y el campamento", cmp_abandon_l4: "Tu plantilla de unidades, con sus niveles", cmp_abandon_warn: "NO SE PUEDE DESHACER", cmp_abandon_yes: "SÍ, ABANDONAR", cmp_abandon_no: "CANCELAR",
    cmp_stat_stamped: "ESTAMPADOS", cmp_star_hint: "Completa el capítulo · estampa a todos los gnomos · elimina todos los campamentos en una misma partida", cmp_res_stars: "ESTRELLAS", cmp_depleted: "Ya no quedan gnomos aquí: solo puedes entrar a por el hada, y el nivel no da nada más.", cmp_depleted_btn: "AGOTADO", cmp_perfect: "¡Nivel perfecto! Ya no da nada más, pero puedes volver cuando quieras.", cmp_fairy_saved: "¡HADA RESCATADA! Su retrato ya es tuyo.", cmp_fairy_bonus: "¡NIVEL PERFECTO! +2 de cada recurso extra.", cmp_best: "MEJOR", cmp_res_fairy: "Hada rescatada",
    menu_campaign: "Campaña", cmp_title: "CAMPAÑA", cmp_gnomes: "GNOMOS", cmp_goal: "Estampa {n} gnomos contra el Obelisco.",
    cmp_play: "JUGAR", cmp_soon: "PRÓXIMAMENTE", cmp_locked: "BLOQUEADO", cmp_done: "COMPLETADO", cmp_chapter: "CAPÍTULO {n}",
    cmp_need: "Necesitas {g} gnomos y {r} recursos extraídos (tienes {hg} y {hr}).", cmp_need_prev: "Completa el capítulo anterior.",
    cmp_boss: "El GnomOgro te espera... pero aún no está listo.", cmp_shop: "MEJORAS DE CAMPAÑA", cmp_tab_map: "MAPA", cmp_tab_up: "MEJORAS",
    cmp_buy: "COMPRAR", cmp_max: "AL MÁXIMO",
    cmp_up_prov: "Provisiones", cmp_up_prov_d: "Empiezas cada nivel con +2 puntos por nivel de mejora.",
    cmp_up_arma: "Garrotes afilados", cmp_up_arma_d: "+1 de ataque a todas tus unidades.",
    cmp_up_armadura: "Cortezas duras", cmp_up_armadura_d: "+1 de aguante a todas tus unidades.",
    cmp_up_pop: "Más barracones", cmp_up_pop_d: "+1 de población máxima.",
    cmp_cat_combate: "COMBATE", cmp_cat_ejercito: "EJÉRCITO", cmp_cat_extraccion: "EXTRACCIÓN", cmp_lvl: "NIVEL {a}/{b}",
    cmp_up_cazador: "Botín de guerra", cmp_up_cazador_d: "Cada neutral que derrotas te da +1 punto de gloria extra por nivel.",
    cmp_up_turnos: "Margen de turnos", cmp_up_turnos_d: "+2 turnos en el límite de cada nivel por nivel de mejora.",
    cmp_up_vision: "Catalejo", cmp_up_vision_d: "Todas tus unidades y tu Obelisco ven una casilla más lejos: campamentos y jaulas se descubren antes.",
    cmp_up_recolector: "Manos largas", cmp_up_recolector_d: "Cada fuente de recursos te da +1 unidad extra por nivel al recogerla.",
    cmp_up_botin: "Saco sin fondo", cmp_up_botin_d: "Al extraer te llevas +1 de cada recurso recogido (+2 en el nivel 2).",
    cmp_up_prorroga: "Prórroga", cmp_up_prorroga_d: "Si se acaba el tiempo antes de extraer, conservas un 10% de los recursos por nivel (sin ella, nada).",
    cmp_up_seguro: "Red de seguridad", cmp_up_seguro_d: "Si caes, te salvas un 20% de los recursos por nivel (los gnomos se pierden igual).",
    cmp_res_ins: "Tu red de seguridad rescata el {p}% de los recursos.", cmp_res_tprc: "No reuniste a todos los gnomos a tiempo: gracias a la Prórroga solo conservas el {p}% de los recursos.",
    cmp_up_carga: "Gnomos más cargables", cmp_up_carga_d: "Los gnomos aguantan +1 punto de golpes antes de estamparlos.",
    cmp_how: "CÓMO SE JUEGA",
    cmp_hud: "{a}/{b}", cmp_hud_t_g: "Gnomos estampados / objetivo", cmp_hud_t_turns: "Turnos que te quedan", cmp_extract: "Extraer", cmp_extract_q: "¿EXTRAER Y TERMINAR?", cmp_extract_far: "UNIDADES DEMASIADO LEJOS DEL OBELISCO", cmp_extract_info: "Te llevas los gnomos, los recursos y los puntos que te sobren.",
    cmp_ret_q: "¿Retirarte del capítulo? Te llevas la mitad del botín y a quien siga en pie. Los gnomos estampados no cuentan.", cmp_ret_yes: "RETIRARSE", cmp_ret_no: "SEGUIR", cmp_res_ret: "RETIRADA", cmp_res_retn: "Te largas a tiempo: te llevas la mitad del botín y a tus supervivientes. El orgullo se queda en el campo de batalla.",
    cmp_yes: "EXTRAER", cmp_no: "SEGUIR", cmp_res_ok: "¡CAPÍTULO SUPERADO!", cmp_res_part: "EXTRACCIÓN COMPLETADA", cmp_res_fail: "HAS CAÍDO",
    cmp_res_loot: "BOTÍN", cmp_res_lost: "BOTÍN PERDIDO", cmp_res_g: "Gnomos estampados", cmp_res_k: "Neutrales derrotados", cmp_res_goal: "Objetivo: {n} gnomos", cmp_res_half: "Al caer te quedas sin nada: ni gnomos, ni recursos, ni puntos.", cmp_res_time: "¡SE ACABÓ EL TIEMPO!", cmp_res_timeup: "No reuniste a todos los gnomos a tiempo: te vas con las manos vacías.", cmp_hud_turns: "{a} turnos", cmp_stat_gnomes: "gnomos", cmp_stat_turns: "turnos", cmp_stat_camps: "campamentos", cmp_stat_foeatk: "ataque enemigo", cmp_stat_foedef: "defensa enemiga", cmp_warn_turns: "¡QUEDAN {n} TURNOS!",
    cmp_back_map: "VOLVER AL MAPA", cmp_free: "¡JAULA ABIERTA!", cmp_done_banner: "¡OBJETIVO CUMPLIDO!", cmp_warn_ob: "¡ATACAN TU OBELISCO!", cmp_warn_none: "YA NO QUEDAN GNOMOS EN LA ZONA",
    cmp_skip: "SALTAR", cmp_hold_skip: "MANTÉN PARA SALTAR", cmp_start: "COMENZAR", cmp_war: "LA GUERRA ETERNA", cmp_next: "SIGUIENTE", cmp_ok: "ENTENDIDO", cmp_nizak: "Nizak",
    cmp_ch1: "Capítulo 1 · Claro de las Setas", cmp_ch2: "Capítulo 2 · Orilla Pantanosa", cmp_ch3: "Capítulo 3 · Espesura Profunda", cmp_ch4: "Capítulo 4 · Cumbre del Hongo", cmp_ch5: "Capítulo 5 · El GnomOgro", cmp_ch6: "Capítulo 6 · Colina de los Riffs", cmp_ch7: "Capítulo 7 · Cañón del Eco", cmp_ch8: "Capítulo 8 · Pico del Solo", cmp_ch9: "Capítulo 9 · Gran Anfiteatro", cmp_ch10: "Capítulo 10 · El Telón", cmp_world: "MUNDO {n}", cmp_w1: "Bosque MushBoom", cmp_w2: "Colinas Rock'n Troll", cmp_tbd: "El jefe de este mundo sigue en el camerino. Vuelve pronto.",
    cmp_intro1: "El reino de Gnomoria lleva felizmente en guerra más de tres siglos... Una felicidad que solo sus habitantes entienden, pero felicidad al fin y al cabo.|La llamaron: La Guerra Eterna, una tradición que pasó de padres a hijos. Para aquellos que pudieron llegar a tener descendencia, claro.|¡Hasta que llegaron ELLOS! Los gnomos, y mancharon todo con sus arcoíris, sus chuches sin gluten y su empeño en acabar... ¡CON NUESTRA GUERRA!|Así se fundó Gnomore Gnomes. Ahora nuestra guerra puede esperar, pero las ganas de exterminar a los gnomos, no.",
    cmp_tut1_t: "El objetivo", cmp_tut1: "Cada capítulo te pide estampar un número de gnomos contra tu Obelisco. Empiezas con 1 unidad básica y 1 punto de partida. Población máxima: 3 (mejorable en el CAMPAMENTO).",
    cmp_tut2_t: "Jaulas y neutrales", cmp_tut2: "Los gnomos están enjaulados en campamentos vigilados por Rastreadores. Derrota a todos los guardias de un campamento y las jaulas se abren. Cada baja te da +3 puntos.",
    cmp_tut3_t: "Estampar gnomos", cmp_tut3: "Un gnomo libre huye de ti como siempre. Cógelo, pégale para cargarle puntos (hasta +5) y llévalo al Obelisco: aquí no le hace daño, es un sacrificio, y los puntos del gnomo pasan a tu bolsa.",
    cmp_tut4_t: "Puntos y recursos", cmp_tut4: "Usa los puntos para reclutar, pero ojo: los que te sobren al extraer te los llevas y también compran mejoras. Nadie te da puntos por turno. Recoge además madera, roca y metal.",
    cmp_tut5_t: "Furtivos", cmp_tut5: "De vez en cuando aparecen Rompeobeliscos lejos de tu base y se acercan a golpear el Obelisco. Son débiles, pero si lo derriban, pierdes. Te avisaré al empezar tu turno.",
    cmp_tut6_t: "Extraer", cmp_tut6: "Con el Obelisco seleccionado, el icono de salida a la derecha de reclutar termina la partida, pero solo si todas tus unidades vivas están junto al obelisco. Te llevas los gnomos, los recursos y los puntos que te sobren; se invierten en mejoras desde el menú de campaña. Si caes, te quedas sin nada.",
  };
  const en = {
    cmp_abandon: "Abandon campaign", cmp_abandon_q: "ABANDON THE CAMPAIGN?", cmp_abandon_info: "This is madness and you know it. If you abandon, the campaign goes back to ZERO. No backup, no recycle bin, no second chances: Nizak refunds nothing.", cmp_abandon_lose: "You will lose forever:", cmp_abandon_l1: "Every cleared chapter and rescued fairy", cmp_abandon_l2: "All resources and materials", cmp_abandon_l3: "All upgrades, talismans and the camp", cmp_abandon_l4: "Your unit roster, with their levels", cmp_abandon_warn: "THIS CANNOT BE UNDONE", cmp_abandon_yes: "YES, ABANDON", cmp_abandon_no: "CANCEL",
    cmp_stat_stamped: "SLAMMED", cmp_star_hint: "Finish the chapter · slam every gnome · wipe out every camp in a single match", cmp_res_stars: "STARS", cmp_depleted: "No gnomes left here: you can only go in for the fairy, and the level gives nothing more.", cmp_depleted_btn: "DEPLETED", cmp_perfect: "Perfect level! It gives nothing more, but you can return any time.", cmp_fairy_saved: "FAIRY RESCUED! Her portrait is yours.", cmp_fairy_bonus: "PERFECT LEVEL! +2 of every extra resource.", cmp_best: "BEST", cmp_res_fairy: "Fairy rescued",
    menu_campaign: "Campaign", cmp_title: "CAMPAIGN", cmp_gnomes: "GNOMES", cmp_goal: "Slam {n} gnomes into the Obelisk.",
    cmp_play: "PLAY", cmp_soon: "COMING SOON", cmp_locked: "LOCKED", cmp_done: "COMPLETED", cmp_chapter: "CHAPTER {n}",
    cmp_need: "You need {g} gnomes and {r} extracted resources (you have {hg} and {hr}).", cmp_need_prev: "Complete the previous chapter.",
    cmp_boss: "The GnomOgre awaits... but it isn't ready yet.", cmp_shop: "CAMPAIGN UPGRADES", cmp_tab_map: "MAP", cmp_tab_up: "UPGRADES",
    cmp_buy: "BUY", cmp_max: "MAXED",
    cmp_up_prov: "Provisions", cmp_up_prov_d: "Start every level with +2 points per upgrade level.",
    cmp_up_arma: "Sharpened clubs", cmp_up_arma_d: "+1 attack for all your units.",
    cmp_up_armadura: "Hardened bark", cmp_up_armadura_d: "+1 toughness for all your units.",
    cmp_up_pop: "More barracks", cmp_up_pop_d: "+1 maximum population.",
    cmp_cat_combate: "COMBAT", cmp_cat_ejercito: "ARMY", cmp_cat_extraccion: "EXTRACTION", cmp_lvl: "LEVEL {a}/{b}",
    cmp_up_cazador: "War spoils", cmp_up_cazador_d: "Every neutral you defeat gives +1 extra glory point per level.",
    cmp_up_turnos: "Turn margin", cmp_up_turnos_d: "+2 turns on every level's limit per upgrade level.",
    cmp_up_vision: "Spyglass", cmp_up_vision_d: "All your units and your Obelisk see one tile further: camps and cages show up sooner.",
    cmp_up_recolector: "Long arms", cmp_up_recolector_d: "Every resource source gives +1 extra unit per level when collected.",
    cmp_up_botin: "Bottomless sack", cmp_up_botin_d: "When you extract you take +1 of every resource you collected (+2 at level 2).",
    cmp_up_prorroga: "Extension", cmp_up_prorroga_d: "If time runs out before extraction you keep 10% of the resources per level (without it, nothing).",
    cmp_up_seguro: "Safety net", cmp_up_seguro_d: "If you fall, you save 20% of the resources per level (gnomes are still lost).",
    cmp_res_ins: "Your safety net rescues {p}% of the resources.", cmp_res_tprc: "You did not gather every gnome in time: thanks to Extension you only keep {p}% of the resources.",
    cmp_up_carga: "Sturdier gnomes", cmp_up_carga_d: "Gnomes can take +1 point of hits before the slam.",
    cmp_how: "HOW TO PLAY",
    cmp_hud: "{a}/{b}", cmp_hud_t_g: "Gnomes slammed / goal", cmp_hud_t_turns: "Turns you have left", cmp_extract: "Extract", cmp_extract_q: "EXTRACT AND FINISH?", cmp_extract_far: "UNITS TOO FAR FROM THE OBELISK", cmp_extract_info: "You keep the gnomes, the resources and the points you have left.",
    cmp_ret_q: "Retreat from the chapter? You keep half the loot and whoever is still standing. Slammed gnomes do not count.", cmp_ret_yes: "RETREAT", cmp_ret_no: "KEEP GOING", cmp_res_ret: "RETREAT", cmp_res_retn: "You bail out in time: half the loot and your survivors come with you. Your pride stays on the battlefield.",
    cmp_yes: "EXTRACT", cmp_no: "KEEP GOING", cmp_res_ok: "CHAPTER CLEARED!", cmp_res_part: "EXTRACTION COMPLETE", cmp_res_fail: "YOU HAVE FALLEN",
    cmp_res_loot: "LOOT", cmp_res_lost: "LOOT LOST", cmp_res_g: "Gnomes slammed", cmp_res_k: "Neutrals defeated", cmp_res_goal: "Goal: {n} gnomes", cmp_res_half: "When you fall you keep nothing: no gnomes, no resources, no points.", cmp_res_time: "TIME IS UP!", cmp_res_timeup: "You did not gather every gnome in time: you leave empty-handed.", cmp_hud_turns: "{a} turns", cmp_stat_gnomes: "gnomes", cmp_stat_turns: "turns", cmp_stat_camps: "camps", cmp_stat_foeatk: "enemy attack", cmp_stat_foedef: "enemy armour", cmp_warn_turns: "{n} TURNS LEFT!",
    cmp_back_map: "BACK TO THE MAP", cmp_free: "CAGE OPEN!", cmp_done_banner: "GOAL REACHED!", cmp_warn_ob: "YOUR OBELISK IS UNDER ATTACK!", cmp_warn_none: "NO GNOMES LEFT IN THE AREA",
    cmp_skip: "SKIP", cmp_hold_skip: "HOLD TO SKIP", cmp_start: "BEGIN", cmp_war: "THE ETERNAL WAR", cmp_next: "NEXT", cmp_ok: "GOT IT", cmp_nizak: "Nizak",
    cmp_ch1: "Chapter 1 · Mushroom Glade", cmp_ch2: "Chapter 2 · Boggy Shore", cmp_ch3: "Chapter 3 · Deep Thicket", cmp_ch4: "Chapter 4 · Fungus Peak", cmp_ch5: "Chapter 5 · The GnomOgre", cmp_ch6: "Chapter 6 · Riff Hill", cmp_ch7: "Chapter 7 · Echo Canyon", cmp_ch8: "Chapter 8 · Solo Peak", cmp_ch9: "Chapter 9 · Grand Amphitheater", cmp_ch10: "Chapter 10 · The Curtain", cmp_world: "WORLD {n}", cmp_w1: "MushBoom Forest", cmp_w2: "Rock'n Troll Hills", cmp_tbd: "This world's boss is still in the dressing room. Come back soon.",
    cmp_intro1: "The kingdom of Gnomoria has been happily at war for more than three centuries... A happiness only its inhabitants understand, but happiness all the same.|They called it The Eternal War, a tradition passed down from parents to children. For those who managed to have children, of course.|Until THEY came! The gnomes, who stained everything with their rainbows, gluten-free candy and their determination to end... OUR WAR!|Thus Gnomore Gnomes was founded. Our war can wait now, but our hunger to exterminate the gnomes cannot.",
    cmp_tut1_t: "The goal", cmp_tut1: "Every chapter asks you to slam a number of gnomes into your Obelisk. You start with 1 basic unit and 1 match point. Maximum population: 3 (upgradeable at the CAMP).",
    cmp_tut2_t: "Cages and neutrals", cmp_tut2: "Gnomes are caged in camps guarded by Trackers. Defeat every guard of a camp and the cages open. Each kill gives you +3 points.",
    cmp_tut3_t: "Slamming gnomes", cmp_tut3: "A free gnome runs from you as usual. Grab it, hit it to charge points (up to +5) and take it to the Obelisk: it takes no damage here, it's a sacrifice, and the gnome's points go into your pool.",
    cmp_tut4_t: "Points and resources", cmp_tut4: "Spend points on recruiting, but mind this: the ones you have left when you extract come with you and also buy upgrades. Nobody gives you points per turn. Gather wood, rock and metal too.",
    cmp_tut5_t: "Sneakers", cmp_tut5: "Now and then Obelisk Breakers appear far from your base and creep up to hit the Obelisk. They are weak, but if they bring it down, you lose. I'll warn you at the start of your turn.",
    cmp_tut6_t: "Extract", cmp_tut6: "With the Obelisk selected, the exit icon right of recruit ends the match, but only if all your living units are next to the obelisk. You keep the gnomes, the resources and any points left; invest them in upgrades from the campaign menu. If you fall, you keep nothing.",
  };
  Object.assign(STRINGS.es, es);
  Object.assign(STRINGS.en, en);
})();

const Campaign = {
  active: false,
  run: null,
  s: null,
  sel: 1,
  _uid: null,
  _hud: null,
  _camps: [],

  t(k, v) { return I18N.t(k, v); },
  _sleep(ms) { return new Promise((r) => setTimeout(r, ms)); },
  ch(n) { return CAMPAIGN_CHAPTERS.find((c) => c.n === n); },
  worldChapters(w) { return CAMPAIGN_CHAPTERS.filter((c) => c.world === w); },
  // Un mundo está abierto para reclutar sus unidades al superar su primer capítulo (el 1 siempre; los que aún no existen, nunca).
  worldOpen(w) { const W = CAMPAIGN_WORLDS.find((x) => x.id === w); return !!W && (w === 1 || this.tester() || !!(this.s && this.s.done && this.s.done[W.first])); },
  _click() { if (typeof SFX !== "undefined" && SFX.click) SFX.click(); },
  _cheb(a, b) { return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col)); },

  // ---------- Progreso ----------
  _key() { return "gg_campaign_" + (this._uid || "guest"); },
  _defaults() { return { v: 2, t: 0, gnomes: 0, pts: 0, got: {}, camps: {}, res: { madera: 0, roca: 0, metal: 0 }, earnedRes: 0, done: {}, up: {}, seenTut: false }; },
  get _db() { return typeof Account !== "undefined" ? Account._db : null; },
  // Normaliza lo que llega de localStorage o de la base de datos (solo números y mapas de números/booleanos).
  _norm(raw) {
    const d = this._defaults();
    if (!raw || typeof raw !== "object") return d;
    const n = (v) => (typeof v === "number" && isFinite(v) && v >= 0 ? Math.floor(v) : 0);
    const map = (m, bool) => { const o = {}; if (m && typeof m === "object") Object.keys(m).slice(0, 60).forEach((k) => { const v = bool ? !!m[k] : n(m[k]); if (v) o[k] = v; }); return o; };
    d.t = n(raw.t); d.gnomes = n(raw.gnomes); d.pts = n(raw.pts); d.earnedRes = n(raw.earnedRes); d.got = map(raw.got, false); d.camps = map(raw.camps, false);
    CAMPAIGN_RES.forEach((k) => { d.res[k] = n(raw.res && raw.res[k]); });
    d.done = map(raw.done, true); d.up = this._unpackUp(map(raw.up, false)); d.seenTut = !!raw.seenTut;
    if (typeof CampaignCraft !== "undefined") CampaignCraft.migrate(d.up);
    return d;
  },
  // ---------- Empaquetado compacto de `up` para Firestore ----------
  // En memoria/localStorage `up` es un mapa legible (arma: 2, st_forja: 1, m_lana: 7...). En la base de datos viaja en ~11 números:
  //   a0,a1,a2 = niveles (1 dígito por clave, orden FIJO de _UP_ORDER: solo se puede AÑADIR al final) · mt = 4 materiales x 3 dígitos
  //   ci = pociones (6 dígitos) + objetos de Forja/Sastrería (6) · x = desbloqueos de unidades (4) + talismanes equipados (4) + ranuras (1)
  //   r0..r4 = plantilla (ya compacta). Cada número lleva un "1" delante para no perder ceros. Lo que no esté en el orden viaja suelto.
  _UP_ORDER: ["st_fogata", "st_forja", "st_joyeria", "st_sastreria", "st_alquimia", "arma", "armadura", "cazador", "prov", "pop", "carga", "turnos", "vision", "recolector", "botin", "prorroga", "seguro", "saco",
    "g_saqueador", "g_racha", "g_paracaidas", "g_ganzua", "g_ojo", "g_hada1", "g_hada2", "g_hada3", "g_hada4", "bolsa"],
  _UP_MATS: ["lana", "seda", "hierba", "colmillo"],
  _packUp(up) {
    const out = {}, used = {}, ord = this._UP_ORDER, c9 = (v) => Math.max(0, Math.min(9, v | 0));
    for (let g = 0; g * 12 < ord.length; g++) {
      const ks = ord.slice(g * 12, g * 12 + 12); ks.forEach((k) => { used[k] = 1; });
      if (ks.some((k) => up[k])) out["a" + g] = Number("1" + ks.map((k) => c9(up[k])).join(""));
    }
    const m = this._UP_MATS.map((k) => { used["m_" + k] = 1; return String(Math.max(0, Math.min(999, up["m_" + k] | 0))).padStart(3, "0"); }).join("");
    if (Number(m)) out.mt = Number("1" + m);
    ["pot", "gi", "unl", "eq", "slots"].forEach((k) => { used[k] = 1; });
    const ci = String(Math.min(999999, up.pot | 0)).padStart(6, "0") + String(Math.min(999999, up.gi | 0)).padStart(6, "0");
    if (Number(ci)) out.ci = Number("1" + ci);
    const x = String(Math.min(9999, up.unl | 0)).padStart(4, "0") + String(Math.min(9999, up.eq | 0)).padStart(4, "0") + String(c9(up.slots));
    if (Number(x)) out.x = Number("1" + x);
    Object.keys(up).forEach((k) => { if (!used[k] && up[k]) out[k] = up[k]; }); // r0..r4 y cualquier clave futura
    return out;
  },
  _unpackUp(p) {
    const up = {}, ord = this._UP_ORDER, dig = (n) => String(n).slice(1);
    Object.keys(p).forEach((k) => { if (!/^(a\d|mt|ci|x)$/.test(k)) up[k] = p[k]; }); // sueltas / formato antiguo
    for (let g = 0; g * 12 < ord.length; g++) if (p["a" + g]) dig(p["a" + g]).split("").forEach((d, i) => { const k = ord[g * 12 + i]; if (k && +d) up[k] = +d; });
    if (p.mt) { const d = dig(p.mt); this._UP_MATS.forEach((k, i) => { const v = +d.slice(i * 3, i * 3 + 3); if (v) up["m_" + k] = v; }); }
    if (p.ci) { const d = dig(p.ci); if (+d.slice(0, 6)) up.pot = +d.slice(0, 6); if (+d.slice(6, 12)) up.gi = +d.slice(6, 12); }
    if (p.x) { const d = dig(p.x); if (+d.slice(0, 4)) up.unl = +d.slice(0, 4); if (+d.slice(4, 8)) up.eq = +d.slice(4, 8); if (+d[8]) up.slots = +d[8]; }
    return up;
  },
  hasProgress() {
    const s = this.s;
    return !!(s && (s.gnomes > 0 || s.pts > 0 || s.earnedRes > 0 || s.seenTut || Object.keys(s.done).length || Object.keys(s.up).length || CAMPAIGN_RES.some((k) => s.res[k] > 0)));
  },
  // Herramienta de pruebas: abrir el juego con ?recursos99 sube a 99 (como mínimo) todos los recursos, materiales y puntos.
  // Cuenta de pruebas (Account.isTester): todos los capítulos abiertos (jefe incluido) y recursos, materiales, gemas y puntos infinitos.
  tester() { return typeof Account !== "undefined" && !!Account.isTester && Account.isTester(); },
  _testerTop() {
    if (!this.s || !this.tester()) return;
    const BIG = 99999;
    CAMPAIGN_RES.forEach((k) => { this.s.res[k] = BIG; });
    CAMPAIGN_MATS.forEach((k) => { this.s.up["m_" + k] = 999; }); // 999 = tope de lo que guarda la base de datos
    this.s.pts = BIG;
    if (typeof CampaignCraft !== "undefined") this._gems().forEach((g) => { const d = 99 - CampaignCraft.gem(g); if (d > 0) CampaignCraft.addGem(g, d); });
  },
  _cheat99() {
    this._testerTop();
    if (!/(?:^|[?&])recursos99(?:=|&|$)/.test(location.search) || !this.s) return;
    CAMPAIGN_RES.forEach((k) => { this.s.res[k] = Math.max(99, this.s.res[k] || 0); });
    CAMPAIGN_MATS.forEach((k) => { this.s.up["m_" + k] = Math.max(99, this.s.up["m_" + k] || 0); });
    this.s.pts = Math.max(99, this.s.pts || 0);
    this.persist();
  },
  load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(this._key()) || "null"); } catch (e) {}
    this.s = this._norm(raw);
    this._cheat99();
    this._pull();
  },
  // Base de datos (Firestore): campaign/{uid}. Gana la copia más reciente (t); sin red o sin sesión sigue en este navegador.
  async _pull() {
    const uid = this._uid, db = this._db;
    if (!uid || !db) return;
    try {
      const snap = await db.collection("campaign").doc(uid).get();
      if (uid !== this._uid) return;
      if (snap.exists) {
        const r = this._norm(snap.data());
        if (r.t >= (this.s.t || 0)) {
          this.s = r;
          this._cheat99();
          try { localStorage.setItem(this._key(), JSON.stringify(this.s)); } catch (e) {}
          this.render();
        } else this._push();
      } else if (this.hasProgress()) this._push();
    } catch (e) { console.warn("campaign:", e && e.code); }
  },
  async _push() {
    const uid = this._uid, db = this._db;
    if (!uid || !db || !this.s) return;
    try { const o = this._norm(this.s); o.up = this._packUp(o.up); await db.collection("campaign").doc(uid).set(o); } catch (e) { console.warn("campaign:", e && e.code); }
  },
  persist(now) {
    if (!this.s) return;
    this.s.t = Date.now();
    try { localStorage.setItem(this._key(), JSON.stringify(this.s)); } catch (e) {}
    clearTimeout(this._pushT);
    if (now) this._push(); else this._pushT = setTimeout(() => this._push(), 400);
  },
  // ---------- Abandonar campaña (botón del menú principal) ----------
  _askAbandon() {
    if (this._askEl) return;
    const ov = document.createElement("div");
    ov.className = "camp-ask";
    ov.innerHTML = `<div class="camp-ask__panel camp-ask__panel--danger">
      <div class="camp-ask__warn"><i class="ph-fill ph-warning"></i> ${this.t("cmp_abandon_warn")}</div>
      <div class="camp-ask__q">${this.t("cmp_abandon_q")}</div>
      <div class="camp-ask__info">${this.t("cmp_abandon_info")}</div>
      <div class="camp-ask__lose"><b>${this.t("cmp_abandon_lose")}</b><ul>${[1,2,3,4].map(n => `<li><i class="ph-fill ph-x-circle"></i> ${this.t("cmp_abandon_l" + n)}</li>`).join("")}</ul></div>
      <div class="camp-ask__row"><button class="camp-ask__btn camp-ask__btn--yes camp-ask__btn--cancel">${this.t("cmp_abandon_no")}</button><button class="camp-ask__btn camp-ask__btn--no camp-ask__btn--danger">${this.t("cmp_abandon_yes")}</button></div></div>`;
    document.body.appendChild(ov);
    this._askEl = ov;
    const close = () => { ov.remove(); this._askEl = null; };
    ov.querySelector(".camp-ask__btn--cancel").addEventListener("click", () => { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); close(); });
    ov.querySelector(".camp-ask__btn--danger").addEventListener("click", () => { this._click(); close(); this.abandon(); });
    ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  },
  abandon() {
    this.s = this._defaults();
    this.tab = "map"; this.sel = 1;
    this.persist(true);
    this.render();
    if (typeof SFX !== "undefined" && SFX.defeat) SFX.defeat();
  },
  upLevel(id) { return (this.s && this.s.up[id]) || 0; },
  // arma / armadura / carga / saco eran mejoras globales: ahora son objetos de unidad (Forja y Sastrería), solo los talismanes de la Joyería son globales.
  _UNIT_ONLY: ["arma", "armadura", "carga", "saco"],
  bonus(id) { return this.active && this.s && !this._UNIT_ONLY.includes(id) ? this.upLevel(id) + this._gb(id) : 0; },
  // Bonos de los Talismanes equipados (js/campaign-gear.js); 0 si ese archivo no está o no hay partida.
  _gb(id) { return typeof CampaignGear !== "undefined" ? CampaignGear.bonus(id) : 0; },
  // Veteranía de los neutrales del capítulo en juego (arma / armadura); 0 fuera de Campaña y en el tutorial.
  foeBonus(id) { if (!this.active || !this.run) return 0; const ch = this.ch(this.run.n); return (ch && ch.foe && ch.foe[id]) || 0; },
  fogataPop() { // la Fogata da +1 de población en sus niveles 1, 3 y 5
    const lv = typeof CampaignCamp !== "undefined" && CampaignCamp.lv ? CampaignCamp.lv("fogata") : 1;
    return Math.floor((Math.max(1, lv) - 1) / 2);
  },
  popLimit() { return CAMPAIGN_BASE_POP + this.fogataPop() + this.upLevel("pop") + this._gb("pop"); },
  gnomeCap() { return CAMPAIGN_BASE_CARRY + (typeof CampaignCraft !== "undefined" ? CampaignCraft.paddedBonus() : 0); },
  _gems() { return typeof CampaignCraft !== "undefined" ? CampaignCraft.GEM_IDS : []; },
  _have(k) { return CAMPAIGN_MATS.includes(k) ? (this.s.up["m_" + k] || 0) : this._gems().includes(k) ? CampaignCraft.gem(k) : (this.s.res[k] || 0); },
  canPay(cost) { return (this.s.pts || 0) >= (cost.p || 0) && CAMPAIGN_RES.concat(CAMPAIGN_MATS, this._gems()).every((r) => this._have(r) >= (cost[r] || 0)); },
  // Campamentos eliminados en la MEJOR partida de ese capítulo (no se acumula entre intentos).
  campsBest(n) { const ch = this.ch(n); return ch ? Math.min(ch.camps || 0, (this.s.camps && this.s.camps[n]) || 0) : 0; },
  // Estrellas: 1 = capítulo completado, 2 = todos los gnomos estampados, 3 = todos los campamentos eliminados en una misma partida.
  starFlags(n) {
    const ch = this.ch(n);
    if (!ch || ch.boss) return [false, false, false];
    return [!!this.s.done[n], this.remaining(n) <= 0, this.campsBest(n) >= (ch.camps || 0)];
  },
  stars(n) { return this.starFlags(n).filter(Boolean).length; },
  // Hada rescatada y mejor puntuación de cada capítulo. Se guardan dentro de los mapas ya existentes del documento
  // ("f<n>" en done, "s<n>" en got) para no tener que tocar las reglas de la base de datos.
  fairyDone(n) { return !!(this.s.done && this.s.done["f" + n]); },
  bestScore(n) { return (this.s.got && this.s.got["s" + n]) || 0; },
  // Nivel PERFECTO (estrellas turquesa): las 3 estrellas y el hada rescatada.
  perfect(n) { const ch = this.ch(n); return !!ch && !ch.boss && this.starFlags(n).every(Boolean) && this.fairyDone(n); },
  _starsHtml(n, cls) { return `<span class="camp-stars ${cls || ""}${this.perfect(n) ? " camp-stars--fairy" : ""}">${this.starFlags(n).map((on) => `<i class="ph-fill ph-star camp-star${on ? " camp-star--on" : ""}"></i>`).join("")}</span>`; },
  remaining(n) { const ch = this.ch(n); return ch ? Math.max(0, campaignChapterGnomes(ch) - ((this.s.got && this.s.got[n]) || 0)) : 0; },
  pay(cost) {
    if (this.tester()) { this._testerTop(); return; } // cuenta de pruebas: nada se gasta
    CAMPAIGN_RES.forEach((r) => { this.s.res[r] -= cost[r] || 0; });
    CAMPAIGN_MATS.forEach((r) => { if (cost[r]) { this.s.up["m_" + r] = Math.max(0, (this.s.up["m_" + r] || 0) - cost[r]); if (!this.s.up["m_" + r]) delete this.s.up["m_" + r]; } });
    this._gems().forEach((g) => { if (cost[g]) CampaignCraft.addGem(g, -cost[g]); });
    this.s.pts -= cost.p || 0;
  },
  totalRes() { return CAMPAIGN_RES.reduce((a, r) => a + (this.s.res[r] || 0), 0); },

  unlocked(n) {
    const c = this.ch(n);
    if (c && c.tbd) return false; // jefe del mundo por definir: ni la cuenta de pruebas entra
    if (n === 1 || this.tester()) return true;
    if (c && c.boss) return CampaignBoss.ready(); // el jefe se abre con el Hada de todos los niveles anteriores
    return !!(this.s.done[n - 1] && this.s.gnomes >= c.req.gnomes && this.s.earnedRes >= c.req.res);
  },

  // ---------- Arranque ----------
  init() {
    document.addEventListener("gg:authchange", (e) => {
      this._uid = e.detail && e.detail.user ? e.detail.user.uid : null;
      this.load();
      this.render();
    });
    this.load();
    const btn = document.getElementById("btn-campaign");
    if (btn) btn.addEventListener("click", () => {
      this._click();
      this.render();
      goToScreen("screen-campaign");
    });
    if (typeof Turns !== "undefined") Turns.registerTurnStartListener(this);
    document.addEventListener("gg:langchange", () => { this.render(); this._refreshHud(); });
  },

  // ---------- Pantalla del mapa ----------
  _costHtml(cost) {
    const pts = cost.p ? `<span data-tip="${this._rn("pts")}" class="camp-cost camp-cost--pts${(this.s.pts || 0) >= cost.p ? "" : " camp-cost--no"}"><img src="${CAMPAIGN_PTS_ICON}" alt="">${cost.p}</span>` : "";
    const mats = CAMPAIGN_MATS.filter((r) => cost[r]).map((r) => `<span data-tip="${this._rn(r)}" class="camp-cost${this._have(r) >= cost[r] ? "" : " camp-cost--no"}"><img src="${CAMPAIGN_MAT_ICON[r].img}" alt="">${cost[r]}</span>`).join("");
    const gems = this._gems().filter((g) => cost[g]).map((g) => { const d = CampaignCraft.GEMS.find((x) => x.id === g); return `<span data-tip="${CampaignCraft.t("cr_gem_" + g)}" class="camp-cost${this._have(g) >= cost[g] ? "" : " camp-cost--no"}">${CampaignCraft.ic(d, "cr-ic--cost")}${cost[g]}</span>`; }).join("");
    return pts + gems + CAMPAIGN_RES.filter((r) => cost[r]).map((r) => `<span data-tip="${this._rn(r)}" class="camp-cost${(this.s.res[r] || 0) >= cost[r] ? "" : " camp-cost--no"}"><img src="${CAMPAIGN_RES_ICON[r]}" alt="">${cost[r]}</span>`).join("") + mats;
  },


  // ---------- Mapa: islas flotantes + franja de ficha ----------
  _mapPoints(mobile) { return this.worldChapters(this._mapWorld || 1).map((c) => { const p = CAMPAIGN_MAP_POS[c.n] || [50, 50, 50, 50]; return mobile ? [p[2], p[3]] : [p[0], p[1]]; }); },
  _mapRoutes(mobile) {
    const P = this._mapPoints(mobile).map(([x, y]) => [x * 10, y * 10]);
    return this.worldChapters(this._mapWorld || 1).slice(0, -1).map((c, i) => {
      const [x0, y0] = P[i], [x1, y1] = P[i + 1], my = Math.min(y0, y1) - 70;
      return `<path class="${this.s.done[c.n] ? "cmp-route cmp-route--done" : "cmp-route"}" d="M ${x0} ${y0} Q ${(x0 + x1) / 2} ${my} ${x1} ${y1}"/>`;
    }).join("");
  },
  _mapSky() {
    const rnd = (i) => { const v = Math.sin(i * 78.233) * 43758.5453; return v - Math.floor(v); };
    let h = "";
    for (let i = 0; i < 26; i++) h += `<i class="cmp-star" style="left:${(rnd(i) * 100).toFixed(1)}%;top:${(rnd(i + 50) * 100).toFixed(1)}%;opacity:${(.35 + rnd(i + 9) * .5).toFixed(2)}"></i>`;
    [[4, 78, 34, 16, 0], [30, 86, 40, 14, 1], [62, 80, 34, 18, 0], [84, 88, 30, 12, 1], [14, 14, 26, 10, 1], [46, 8, 24, 9, 0], [76, 10, 28, 10, 1]].forEach(([x, y, w, ht, k]) => { h += `<div class="cmp-cloud${k ? " cmp-cloud--b" : ""}" style="left:${x}%;top:${y}%;width:${w}%;height:${ht}%"></div>`; });
    return h;
  },
  _mapHtml(sel) {
    const t = (k, v) => this.t(k, v);
    const pop = !this._mapShown; this._mapShown = true;
    const isles = this.worldChapters(sel.world).map((c, i) => {
      const p = CAMPAIGN_MAP_POS[c.n] || [50, 50, 50, 50], un = this.unlocked(c.n), done = !!this.s.done[c.n];
      const cls = ["cmp-isle", un ? "cmp-isle--open" : "cmp-isle--locked", c.boss ? "cmp-isle--boss" : "", c.n === sel.n ? "cmp-isle--sel" : "", pop ? "cmp-isle--pop" : ""].join(" ");
      const badge = done ? `<span class="cmp-badge cmp-badge--done"><i class="ph-bold ph-check"></i></span>` : !un && !c.boss ? `<span class="cmp-badge"><i class="ph-fill ph-lock-simple"></i></span>` : "";
      const here = "";
      const stars = !c.boss && un ? this._starsHtml(c.n, "cmp-isle__stars") : "";
      const name = t("cmp_ch" + c.n).replace(/^[^·]*· /, "");
      return `<div class="${cls}" style="--x:${p[0]}%;--y:${p[1]}%;--mx:${p[2]}%;--my:${p[3]}%;--w:${p[4] || 170}px;--wm:${p[5] || 120}px;--d:${i * .1}s;--fd:${-i * 1.1}s">
        <button type="button" class="cmp-isle__btn" data-n="${c.n}" aria-label="${name}">
          <i class="ph-fill ph-caret-down cmp-arrow"></i>
          <span class="cmp-isle__float">${here}<img class="cmp-isle__img" src="assets/niveles/isla_${c.levelId}.png" alt="">${c.boss ? (c.tbd ? `<span class="cmp-skull">${CAMPAIGN_SKULL}</span>` : CampaignBoss.lockHtml() || `<span class="cmp-skull">${CAMPAIGN_SKULL}</span>`) : ""}<span class="cmp-num"><span>${c.n}</span></span>${badge}</span>
          <span class="cmp-shadow"></span><span class="cmp-name">${name}</span>${stars}
        </button></div>`;
    }).join("");
    return `<div class="p5-banner cmp-frame"><div class="cmp-scroll"><div class="cmp-board"><div class="cmp-band cmp-band--1"></div><div class="cmp-band cmp-band--2"></div><div class="cmp-band cmp-band--3"></div>${this._mapSky()}
      <svg class="cmp-svg cmp-svg--d" viewBox="0 0 1000 1000" preserveAspectRatio="none">${this._mapRoutes(false)}</svg>
      <svg class="cmp-svg cmp-svg--m" viewBox="0 0 1000 1000" preserveAspectRatio="none">${this._mapRoutes(true)}</svg>${isles}</div></div></div>`;
  },
  _stripHtml(sel) {
    const t = (k, v) => this.t(k, v);
    let status, action;
    if (sel.tbd) {
      status = t("cmp_tbd");
      action = `<button class="p5-banner p5-banner--action camp-play" disabled><span class="p5-banner__label"><i class="ph-fill ph-lock-simple"></i> ${t("cmp_locked")}</span></button>`;
    } else if (sel.boss) {
      const rdy = CampaignBoss.ready();
      status = rdy ? t("cmp_boss_open") : t("cmp_boss_lock");
      action = rdy ? `<button class="p5-banner p5-banner--action camp-play" data-play="${sel.n}"><span class="p5-banner__label">${t("cmp_play")}</span></button>`
        : `<button class="p5-banner p5-banner--action camp-play" disabled><span class="p5-banner__label"><i class="ph-fill ph-lock-simple"></i> ${t("cmp_locked")}</span></button>`;
    }
    else if (!this.unlocked(sel.n)) {
      status = this.s.done[sel.n - 1] ? t("cmp_need", { g: sel.req.gnomes, r: sel.req.res, hg: this.s.gnomes, hr: this.s.earnedRes }) : t("cmp_need_prev");
      action = `<button class="p5-banner p5-banner--action camp-play" disabled><span class="p5-banner__label"><i class="ph-fill ph-lock-simple"></i> ${t("cmp_locked")}</span></button>`;
    } else {
      status = this.s.done[sel.n] ? t("cmp_done") : "";
      if (this.remaining(sel.n) <= 0) status = this.perfect(sel.n) ? t("cmp_perfect") : t("cmp_depleted");
      action = `<button class="p5-banner p5-banner--action camp-play" data-play="${sel.n}"><span class="p5-banner__label">${t("cmp_play")}</span></button>`;
    }

    const tile = (ic, val, lb, cls) => `<span class="cmp-tile${cls ? " " + cls : ""}">${ic === "ph-skull" ? CAMPAIGN_SKULL : `<i class="ph-fill ${ic}"></i>`}<b>${val}</b><small>${lb}</small></span>`;
    const tiles = sel.tbd ? "" : sel.boss ? (CampaignBoss.ready() ? `<div class="cmp-tiles">${tile("ph-skull", CAMPAIGN_BOSS.hp, t("cmp_boss_t_hp"))}${tile("ph-hourglass-medium", campaignTurnLimit(sel), t("cmp_stat_turns"))}${tile("ph-sparkle", "×" + (typeof CampaignCamp !== "undefined" ? Math.min(CAMPAIGN_BOSS.maxFairies, Math.max(1, CampaignCamp.roster().length)) : 1), t("cmp_boss_t_fairy"))}</div>` : CampaignBoss.reqHtml()) : `<div class="cmp-tiles">${tile("ph-users-three", sel.goal, t("cmp_stat_gnomes"))}${tile("ph-hammer", campaignChapterGnomes(sel) - this.remaining(sel.n) + "/" + campaignChapterGnomes(sel), t("cmp_stat_stamped"))}${tile("ph-hourglass-medium", campaignTurnLimit(sel), t("cmp_stat_turns"))}${tile("ph-tent", this.campsBest(sel.n) + "/" + sel.camps, t("cmp_stat_camps"))}${sel.foe && sel.foe.arma ? tile("ph-sword", "+" + sel.foe.arma, t("cmp_stat_foeatk"), "cmp-tile--foe") : ""}${sel.foe && sel.foe.armadura ? tile("ph-shield", "+" + sel.foe.armadura, t("cmp_stat_foedef"), "cmp-tile--foe") : ""}</div>`;
    const stars = sel.boss || !this.unlocked(sel.n) ? "" : this._starsHtml(sel.n, "cmp-strip__stars");
    const gearChips = typeof CampaignGear !== "undefined" && (sel.boss ? CampaignBoss.ready() : this.unlocked(sel.n)) ? CampaignGear.stripHtml() : "";
    const nav = (d, ic) => `<button type="button" class="cmp-nav cmp-nav--${d < 0 ? "prev" : "next"}" data-nav="${d}" ${(d < 0 && sel.n <= 1) || (d > 0 && sel.n >= CAMPAIGN_CHAPTERS.length) ? "disabled" : ""} aria-label="${d < 0 ? "‹" : "›"}"><i class="ph-fill ${ic}"></i></button>`;
    return `<div class="cmp-strip__body">
      ${nav(-1, "ph-caret-left")}${nav(1, "ph-caret-right")}
      <div class="cmp-strip__id"><div class="cmp-strip__kicker">${t("cmp_chapter", { n: sel.n })}</div><div class="cmp-strip__name">${t("cmp_ch" + sel.n).replace(/^[^·]*· /, "")}</div>${stars}${this.bestScore(sel.n) > 0 && !sel.boss ? `<div class="cmp-strip__best"><i class="ph-fill ph-trophy"></i> ${t("cmp_best")} <b>${this.bestScore(sel.n)}</b></div>` : ""}</div>
      ${tiles}
      ${gearChips}
      <div class="cmp-strip__act">${action}</div>
      ${status ? `<p class="cmp-strip__status">${status}</p>` : ""}${sel.boss || !this.unlocked(sel.n) ? "" : `<p class="cmp-strip__hint">${t("cmp_star_hint")}</p>`}
    </div>`;
  },
  _selectChapter(n) {
    const root = document.getElementById("camp-root"), sel = this.ch(n);
    if (!root || !sel) return;
    this.sel = n;
    if (sel.world !== (this._mapWorld || 1)) { this._mapShown = false; return this.render(); } // otro mundo: se pinta su mapa
    root.querySelectorAll(".cmp-isle").forEach((el) => el.classList.toggle("cmp-isle--sel", +el.querySelector(".cmp-isle__btn").dataset.n === n));
    const strip = root.querySelector("#cmp-strip");
    if (!strip) return this.render();
    strip.innerHTML = this._stripHtml(sel);
    strip.classList.remove("cmp-strip--in"); void strip.offsetWidth; strip.classList.add("cmp-strip--in");
    this._bindStrip(strip);
    this._centerOnSel(true);
  },
  _bindStrip(strip) {
    if (typeof CampaignGear !== "undefined") CampaignGear.bindStrip(strip);
    const pb = strip.querySelector("[data-play]");
    if (pb) pb.addEventListener("click", () => { this._click(); this.play(+pb.dataset.play); });
    strip.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => { this._click(); this._selectChapter(Math.max(1, Math.min(CAMPAIGN_CHAPTERS.length, (this.sel || 1) + (+b.dataset.nav)))); }));
  },
  // Móvil vertical: el mapa es un visor con scroll propio; la isla elegida se centra sola.
  _centerOnSel(smooth) {
    if (!window.matchMedia("(max-width: 640px)").matches) return;
    const root = document.getElementById("camp-root");
    const frame = root && root.querySelector(".cmp-scroll"), isle = root && root.querySelector(".cmp-isle--sel");
    if (!frame || !isle || !frame.clientHeight) return;
    const board = frame.querySelector(".cmp-board"), y = board.offsetTop + isle.offsetTop;
    frame.scrollTo({ top: Math.max(0, y - frame.clientHeight * 0.42), behavior: smooth ? "smooth" : "auto" });
  },

  render() {
    const root = document.getElementById("camp-root");
    if (!root || !this.s) return;
    if (!this._pre && typeof Artifacts !== "undefined" && typeof ART_DEFS !== "undefined") { // precarga: nada aparece de golpe al abrir la pestaña
      this._pre = ["cushion"].concat(ART_DEFS.map((d) => d.id)).map((k) => { const im = new Image(); im.src = Artifacts.img(k); return im; }).concat([CAMPAIGN_EXTRACT_ICON, "assets/niveles/isla_mushboom_forest.png", "assets/niveles/isla_colinas_rockntroll.png", "assets/campana/hada_idle_midres.png", "assets/campana/hada_corre_midres.png"].concat(typeof CampaignCamp !== "undefined" ? CampaignCamp.preloadList() : []).map((u) => { const im = new Image(); im.src = u; return im; }));
    }
    const t = (k, v) => this.t(k, v);
    const sel = this.ch(this.sel) || this.ch(1);
    this._mapWorld = sel.world;
    const nodes = this._mapHtml(sel);

    const tab = this.tab === "camp" && typeof CampaignCamp !== "undefined" ? "camp" : "map"; // solo MAPA y CAMPAMENTO (las mejoras viven en las profesiones)
    const res = tab === "camp" ? CampaignCamp.chipsHtml() : CAMPAIGN_RES.map((r) => `<span class="camp-chip" data-tip="${this._rn(r)}"><img src="${CAMPAIGN_RES_ICON[r]}" alt=""><b>${this.s.res[r] || 0}</b></span>`).join("");
    const tabs = [["map", "ph-map-trifold", t("cmp_tab_map"), ""]].concat(typeof CampaignCamp !== "undefined" ? [["camp", "ph-campfire", t("cmp_tab_camp"), ""]] : [])
      .map(([id, ic, lb, sm]) => `<button type="button" class="camp-tab${tab === id ? " camp-tab--on" : ""}" data-tab="${id}"><i class="ph-fill ${ic}"></i><span>${lb}</span>${sm ? `<small>${sm}</small>` : ""}</button>`).join("");
    const worlds = tab === "map" ? `<div class="camp-worlds">` + CAMPAIGN_WORLDS.map((w) => { const first = this.ch(w.first), open = this.unlocked(w.first); return `<button type="button" class="camp-tab camp-tab--world${sel.world === w.id ? " camp-tab--on" : ""}${open ? "" : " camp-tab--lock"}" data-world="${w.first}" data-tip="${t("cmp_w" + w.id)}"><i class="ph-fill ${open ? "ph-globe-hemisphere-west" : "ph-lock-simple"}"></i><span><b class="cw-lb">${t("cmp_world", { n: "" }).trim()} </b>${w.id}</span></button>`; }).join("") + `</div>` : "";
    const pane = tab === "map"
      ? `<div class="camp-pane camp-pane--map">${nodes}<div class="p5-banner cmp-strip" id="cmp-strip">${this._stripHtml(sel)}</div></div>`
      : `<div class="camp-pane camp-pane--camp">${CampaignCamp.paneHtml()}</div>`;
    root.innerHTML = `
      <div class="camp-tabs">${tabs}</div>${worlds}
      ${tab === "camp" ? `<div class="camp-top"><span class="camp-chip"><i class="ph-fill ph-users-three"></i> <span class="camp-chip__lb">${t("cmp_gnomes")}</span> <b>${CampaignCamp.fmt(this.s.gnomes)}</b></span><span class="camp-chip camp-chip--pts" data-tip="${this._rn("pts")}"><img src="${CAMPAIGN_PTS_ICON}" alt=""><b>${CampaignCamp.fmt(this.s.pts || 0)}</b></span>${res}</div>` : ""}
      ${pane}
      ${this.hasProgress() ? `<div class="camp-foot"><button type="button" class="p5-banner p5-banner--action camp-abandon" data-abandon><span class="p5-banner__label"><i class="ph ph-arrow-counter-clockwise"></i> ${t("cmp_abandon")}</span></button></div>` : ""}`;
    const abBtn = root.querySelector("[data-abandon]");
    if (abBtn) abBtn.addEventListener("click", () => { this._click(); this._askAbandon(); });
    if (typeof Music !== "undefined" && Music._refresh) { if (tab !== "camp") Music._camp = false; Music._refresh(); }
    root.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { this._click(); this.tab = b.dataset.tab; this.render(); }));
    root.querySelectorAll(".cmp-isle__btn").forEach((b) => b.addEventListener("click", () => { this._click(); this._selectChapter(+b.dataset.n); }));
    root.querySelectorAll("[data-world]").forEach((b) => b.addEventListener("click", () => { this._click(); const W = CAMPAIGN_WORLDS.find((x) => x.first === +b.dataset.world); if (W && sel.world !== W.id) this._selectChapter(W.first); }));
    const strip0 = root.querySelector("#cmp-strip");
    if (strip0) this._bindStrip(strip0);
    root.querySelectorAll("[data-buy]").forEach((b) => b.addEventListener("click", () => this.buy(b.dataset.buy)));
    if (tab === "camp") CampaignCamp.bind(root); else if (typeof CampaignCamp !== "undefined") CampaignCamp._seen = false; // el campamento enlaza sus propios botones (talismanes incluidos)
    if (tab === "map") requestAnimationFrame(() => this._centerOnSel(false));
    if (!this._bossPre) this._bossPre = CampaignBoss.preload();
    if (tab === "map") CampaignBoss.maybeUnlock(); // candado del jefe: rebota, se abre y desaparece (una sola vez)
  },

  buy(id) {
    const u = CAMPAIGN_UPGRADES.find((x) => x.id === id);
    if (!u) return;
    const lv = this.upLevel(id);
    if (lv >= u.max || !this.canPay(u.cost[lv])) return;
    this.pay(u.cost[lv]);
    this.s.up[id] = lv + 1;
    this.persist();
    if (typeof SFX !== "undefined" && SFX.buy) SFX.buy();
    this.render();
  },

  // ---------- Tutorial (la escena y el guion viven en js/tutorial-campaign.js) ----------
  // Pone el motor en modo campaña dentro de la escena de práctica: sin guardado, sin avance de capítulos.
  beginTutorial() {
    this.active = true;
    this.run = { n: 0, goal: 2, delivered: 0, kills: 0, over: false, warnedNone: true, warnedDone: false, spawned: 0, tutorial: true };
    this._camps = [];
    const ob = Obelisks.byTeam("player");
    this._setupObelisk(ob);
    if (typeof Glory !== "undefined") { Glory.points.player = 0; Glory.addNow("player", CAMPAIGN_START_GLORY); }
    this._showHud();
  },

  // ---------- Partida ----------
  async play(n) {
    const ch = this.ch(n);
    if (!ch || !this.unlocked(n)) return; // un capítulo agotado también se puede jugar (para el hada), pero ya no da nada más
    this.active = true;
    // Objetivo: lo que falte para el del capítulo (si ya lo superaste, hasta lo que quede), nunca más de los gnomos que quedan.
    const left = this.remaining(n), had = (this.s.got && this.s.got[n]) || 0;
    const goal = this.s.done[n] ? Math.min(ch.goal, left) : Math.max(1, Math.min(ch.goal - had, left));
    this.run = { n, goal, total: left, maxTurns: campaignTurnLimit(ch) + 2 * this.upLevel("turnos"), delivered: 0, kills: 0, over: false, warnedNone: false, warnedDone: false, spawned: 0, depleted: left <= 0 };
    this.run.maxTurns += this._gb("turnos"); // Arena del tiempo (talismán de Hada)
    if (ch.boss) Object.assign(this.run, { goal: 1, boss: true, warnedNone: true, depleted: !!this.s.done[n] }); // jefe: se vence una sola vez con premio
    this._camps = [];
    if (typeof matchDraft !== "undefined") matchDraft.modeId = "campaign";
    // Capítulo 1: el vídeo aparece ANTES que nada (cortina negra encima) y el nivel se construye por debajo mientras suena.
    this._cinePre = null;
    if (ch.n === 1) {
      this._cinePre = this._cinematic(ch);
      await new Promise((r) => setTimeout(r, 450)); // deja que la cortina esté ya a la vista antes de montar el tablero
    }
    await startMatch({ modeId: "campaign", raceId: "mushboom_forest", levelId: ch.levelId, opponents: 1 });
    const board = document.getElementById("screen-board");
    if (!board || !board.classList.contains("screen--active")) this.onLeaveBoard();
  },

  // Tras construir la partida: intro de Nizak antes de empezar a jugar.
  async afterStart() {
    const ch = this.ch(this.run.n);
    if (ch.n === 1) {
      await (this._cinePre || this._cinematic(ch));
      this._cinePre = null;
      const c = CampaignIntro._cine;
      if (c) { CampaignIntro._cine = null; c.style.transition = "opacity .5s"; c.style.opacity = "0"; setTimeout(() => c.remove(), 520); }
    }
    if (!this.active || !this.run) return;
    if (!ch.boss && typeof CampaignStory !== "undefined" && CampaignStory.has(ch.n)) await CampaignStory.intro(ch.n); // capítulos 2-4: Nizak cuenta un trozo de la historia
    if (ch.boss) await CampaignBoss.intro(); // historia de Nizak y aparición del GnomOgro
    if (!this.active || !this.run) return;
    this.run.ready = true; // a partir de aquí ya valen los avisos de turno
    if (typeof Turns !== "undefined") Turns.showTurnBanner();
  },

  _free(r, c, size) {
    if (r < 0 || c < 0 || r >= size || c >= size) return false;
    if (typeof Obelisks !== "undefined" && !Obelisks._tileFree(r, c)) return false;
    const mods = [typeof Resources !== "undefined" && Resources, typeof Bushes !== "undefined" && Bushes, typeof Oracle !== "undefined" && Oracle,
      typeof Drums !== "undefined" && Drums, typeof Altar !== "undefined" && Altar, typeof Bumpers !== "undefined" && Bumpers];
    return mods.every((m) => !(m && m.at && m.at(r, c)));
  },

  onMatchBuilt(size) {
    const ch = this.ch(this.run.n);
    if (typeof Obelisks !== "undefined") {
      const eo = Obelisks.byTeam("enemy");
      if (eo) { eo.el.remove(); Obelisks.list = Obelisks.list.filter((o) => o !== eo); }
    }
    if (typeof Villages !== "undefined") Villages.resetAll();
    if (typeof Altar !== "undefined") Altar.resetAll();
    if (typeof Gnome !== "undefined") Gnome.resetAll();
    if (typeof Fairy !== "undefined") Fairy.resetAll();

    const ob = Obelisks.byTeam("player");
    this._setupObelisk(ob);
    if (typeof CampaignWild !== "undefined") CampaignWild.spawn(ch);

    // Puntos de partida (no se extraen) y una unidad básica junto al Obelisco.
    if (typeof Glory !== "undefined") { Glory.points.player = 0; Glory.addNow("player", CAMPAIGN_START_GLORY + 2 * this.upLevel("prov") + this._gb("start")); }
    this.run.startPts = (typeof Glory !== "undefined" && Glory.points && Glory.points.player) || 0; // fondos de partida: se devuelven, no se extraen
    if (ch.boss) { // el jefe tiene su propia preparación (js/campaign-boss.js)
      CampaignBoss.setup(size, ob);
      if (typeof Obelisks.refreshAll === "function") Obelisks.refreshAll();
      this._showHud();
      return;
    }
    const roster = Object.keys(UNIT_TYPES).filter((k) => UNIT_TYPES[k].raceId === "mushboom_forest");
    roster.sort((a, b) => Units.recruitPriceFor(a) - Units.recruitPriceFor(b));
    const adj = Obelisks._adjacentFreeTiles(ob);
    const brought = typeof CampaignCamp !== "undefined" ? CampaignCamp.spawnRoster(ob) : 0; // plantilla del campamento (vida y experiencia incluidas)
    if (!brought && adj.length) {
      const spot = adj[Math.floor(Math.random() * adj.length)];
      const u = Units.spawnUnit({ typeId: roster[0], row: spot.row, col: spot.col, team: "player" });
      if (typeof Fog !== "undefined" && Fog.revealForUnit) Fog.revealForUnit(u);
    }

    // Campamentos de Rastreadores con gnomos enjaulados.
    const placed = [];
    // Solo aparecen los gnomos que aún no has estampado en este capítulo (el suelto solo en la primera visita completa).
    const leftG = Math.max(0, this.remaining(this.run.n)), fresh = leftG >= campaignChapterGnomes(ch);
    const toCage = leftG - (fresh ? 1 : 0), nCamps = Math.min(ch.camps, Math.ceil(toCage / ch.cages));
    for (let k = 0; k < nCamps; k++) {
      const cagesHere = Math.min(ch.cages, toCage - k * ch.cages);
      let spot = null;
      for (let minD = 8; minD >= 3 && !spot; minD -= 1) {
        for (let a = 0; a < 300 && !spot; a++) {
          const r = 2 + Math.floor(Math.random() * (size - 4)), c = 2 + Math.floor(Math.random() * (size - 4));
          if (!this._free(r, c, size)) continue;
          if (this._cheb({ row: r, col: c }, ob) < minD + 2) continue;
          if (placed.some((p) => this._cheb(p, { row: r, col: c }) < minD)) continue;
          if (!Obelisks._hasFreeRing(r, c, size)) continue;
          spot = { row: r, col: c };
        }
      }
      if (!spot) continue;
      placed.push(spot);
      const camp = { row: spot.row, col: spot.col, guards: [], gnomes: [], open: false };
      const nG = ch.guards[0] + Math.floor(Math.random() * (ch.guards[1] - ch.guards[0] + 1));
      const ring = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && this._free(spot.row + dr, spot.col + dc, size)) ring.push({ row: spot.row + dr, col: spot.col + dc });
      for (let g = 0; g < nG && ring.length; g++) {
        const p = ring.splice(Math.floor(Math.random() * ring.length), 1)[0];
        const typeId = ch.pool[Math.floor(Math.random() * ch.pool.length)];
        camp.guards.push(Units.spawnUnit({ typeId, row: p.row, col: p.col, team: "enemy" }).id);
      }
      for (let g = 0; g < cagesHere; g++) {
        const gn = Gnome.spawnNear(spot.row, spot.col);
        this._cage(gn);
        camp.gnomes.push(gn);
      }
      this._camps.push(camp);
    }

    // Un gnomo suelto cerca del inicio para aprender a cogerlo.
    if (fresh) Gnome.spawnNear(Math.min(size - 1, ob.row + (ob.row < size / 2 ? 4 : -4)), Math.min(size - 1, ob.col + (ob.col < size / 2 ? 3 : -3)));
    // El Hada: una por fase, escondida en un sitio distinto cada vez.
    if (typeof Fairy !== "undefined" && !this.run.tutorial) Fairy.place(size, ob, (r, c) => this._free(r, c, size));
    // Las unidades que salen del obelisco al empezar "aparecen" igual que si acabaran de llegar andando: si el hada las ve, huye.
    if (typeof Fairy !== "undefined" && !this.run.tutorial) setTimeout(() => {
      if (!this.run || this.run.over || typeof Units === "undefined") return;
      Units.list.filter((u) => u.team === "player" && !u.gnome).forEach((u) => Fairy.reactToPlayerMove(u));
    }, 900);
    if (typeof Obelisks.refreshAll === "function") Obelisks.refreshAll();
    this._showHud();
  },

  _cage(gn) {
    gn.caged = true;
    if (!gn.el) return;
    if (gn.spriteEl) gn.spriteEl.style.opacity = "0";
    const img = document.createElement("img");
    img.className = "camp-cage";
    img.src = "assets/campana/gnomoenjaula.png";
    img.alt = "";
    img.draggable = false;
    gn.el.appendChild(img);
    gn._cageEl = img;
  },
  _openCage(gn) {
    gn.caged = false;
    if (gn.spriteEl) gn.spriteEl.style.opacity = "";
    const img = gn._cageEl;
    if (img) { img.classList.add("camp-cage--open"); setTimeout(() => img.remove(), 520); gn._cageEl = null; }
    // Como en la partida normal: al quedar libre, el gnomo sale huyendo de la unidad del jugador más cercana (si lo ve).
    setTimeout(() => {
      if (!this.run || this.run.over || !gn.el || gn.heldBy || gn.busy || typeof Units === "undefined") return;
      let best = null, bd = 99;
      Units.list.forEach((u) => { if (u.team !== "player") return; const d = this._cheb(u, gn); if (d < bd) { bd = d; best = u; } });
      if (best) gn.reactToPlayerMove(best);
    }, 560);
  },

  _setupObelisk(ob) {
    if (!ob || !ob.el) return;
    ob.el.classList.add("obelisk--campaign");
    const menu = ob.el.querySelector(".obelisk__menu");
    if (!menu || menu.querySelector(".obelisk__menu-btn--extract") || (this.run && this.run.boss)) return; // en el jefe no se extrae desde el obelisco
    const btn = document.createElement("button");
    btn.className = "obelisk__menu-btn obelisk__menu-btn--extract";
    btn.setAttribute("aria-label", this.t("cmp_extract"));
    btn.innerHTML = `<img class="obelisk__menu-extract-icon" src="${CAMPAIGN_EXTRACT_ICON}" alt="" draggable="false">`;
    btn.addEventListener("click", (e) => { e.stopPropagation(); this._click(); this._askExtract(); });
    if (typeof Tooltip !== "undefined") Tooltip.attach(btn, this.t("cmp_extract"));
    menu.appendChild(btn);
  },

  // ---------- Marcador ----------
  _showHud() {
    if (!this._hud) { this._hud = document.createElement("div"); this._hud.className = "camp-hud"; document.body.appendChild(this._hud); }
    this._hud.style.display = "flex";
    this._refreshHud();
    clearInterval(this._hudT); // el chip de botín en juego sigue lo que recoges
    this._hudT = setInterval(() => { if (this.run && !this.run.over && this._hud && this._hud.style.display !== "none") this._refreshHud(); }, 700);
  },
  _refreshHud() {
    if (!this._hud || !this.run) return;
    const r = this.run;
    this._hud.classList.toggle("camp-hud--ok", !r.boss && r.delivered >= r.goal);
    const left = r.maxTurns ? Math.max(0, r.maxTurns - ((typeof Turns !== "undefined" && Turns.roundNumber) || 1) + 1) : 0;
    const og = r.boss && typeof GnomOgro !== "undefined" ? GnomOgro.current : null;
    const first = r.boss ? `<span data-tip="GnomOgro" class="camp-hud__item${og ? "" : " camp-hud__item--dim"}">${CAMPAIGN_SKULL} ${this.t("cmp_hud_boss", { a: og ? og.hp : (r.over ? 0 : CAMPAIGN_BOSS.hp), b: CAMPAIGN_BOSS.hp })}</span>` : `<span class="camp-hud__item" data-tip="${this.t("cmp_hud_t_g")}"><i class="ph-fill ph-users-three"></i> ${this.t("cmp_hud", { a: r.delivered, b: r.goal })}</span>`;
    this._hud.innerHTML = first +
      (r.maxTurns ? `<span data-tip="${this.t("cmp_hud_t_turns")}" class="camp-hud__item${left <= 3 && r.delivered < r.goal ? " camp-hud__item--warn" : ""}"><i class="ph-fill ph-hourglass-medium"></i> ${this.t("cmp_hud_turns", { a: left })}</span>` : "") + (typeof CampaignGear !== "undefined" ? CampaignGear.hudHtml() : "");
  },
  _bump() { if (!this._hud) return; this._hud.classList.remove("camp-hud--bump"); void this._hud.offsetWidth; this._hud.classList.add("camp-hud--bump"); },
  _bannerRed(txt) { if (typeof Banners !== "undefined") Banners.text(txt, 1, "red"); else this._banner(txt); },
  _tempo(r) { if (typeof Music !== "undefined" && Music.setTempo) Music.setTempo(r); },
  _banner(txt) { if (typeof Turns !== "undefined" && Turns.showBanner) Turns.showBanner(txt); },

  // ---------- Eventos del motor ----------
  onUnitRemoved(unit, cause) {
    const run = this.run;
    // Una unidad propia que cae: se apunta cómo murió (el campamento le pondrá su tumba si no se revive).
    if (run && !run.tutorial && !run.boss && unit.team === "player" && !unit.gnome && unit.rosterIx != null) { (run.deaths = run.deaths || {})[unit.rosterIx] = { cause: cause || "otro" }; return; }
    if (!run || run.over || unit.team !== "enemy") return;
    run.kills++;
    if (typeof UnitXP !== "undefined") UnitXP.onKill(unit.lastHitBy); // XP para quien dio el golpe final
    if (typeof Glory !== "undefined") Glory.addNow("player", CAMPAIGN_KILL_POINTS + this.upLevel("cazador") + this._gb("cazador"));
    if (typeof CampaignGear !== "undefined") CampaignGear.onKill(unit);
    if (typeof CampaignCamp !== "undefined") CampaignCamp.onKill(unit); // ratios de botín (lana, hierba, colmillo...)
    this._camps.forEach((camp) => {
      if (camp.open) return;
      if (camp.guards.every((id) => !Units.list.some((u) => u.id === id))) {
        camp.open = true;
        if (typeof CampaignGear !== "undefined") CampaignGear.onCamp(camp);
        camp.gnomes.forEach((g) => this._openCage(g));
        this._banner(this.t("cmp_free"));
        if (typeof SFX !== "undefined" && SFX.passSuccess) SFX.passSuccess();
      }
    });
  },

  // Un gnomo se ha estampado contra el Obelisco propio (js/obelisks.js): sacrificio, sin daño al Obelisco.
  onSacrifice(unit, pts) {
    const run = this.run;
    if (!run || run.over) return;
    if (!run.boss) run.delivered++; // en el jefe los gnomos no se extraen: solo dan puntos y experiencia
    if (typeof UnitXP !== "undefined") UnitXP.addXp(unit, UNITXP_STAMP); // XP para quien llevó el gnomo
    if (typeof SFX !== "undefined" && SFX.stampScore) { try { SFX.stampScore(); } catch (e) {} }
    if (pts > 0 && typeof Glory !== "undefined") Glory.addFlying("player", pts, unit.el);
    if (typeof CampaignGear !== "undefined") CampaignGear.onStamp(unit);
    if (run.boss) return;
    this._refreshHud(); this._bump();
    if (run.delivered >= run.goal && !run.warnedDone) { run.warnedDone = true; this._banner(this.t("cmp_done_banner")); }
  },

  // Inicio de turno del jugador: avisos.
  onTurnStart(team) {
    const run = this.run;
    if (!this.active || !run || run.over || team !== "player") return;
    this._consolation();
    this._refreshHud();
    if (run.maxTurns && !run.tutorial && run.delivered < run.goal) {
      const left = run.maxTurns - Turns.roundNumber + 1;
      if (left > 0 && left <= 3) { this._bannerRed(this.t("cmp_warn_turns", { n: left })); this._tempo(1.5); if (typeof SFX !== "undefined" && SFX.ensureCtx) { /* aviso sonoro lo da el propio cartel */ } }
      else this._tempo(1);
    } else this._tempo(1);
    const ob = Obelisks.byTeam("player");
    if (ob && Units.list.some((u) => u.typeId === "rompeobeliscos" && this._cheb(u, ob) <= 1)) this._banner(this.t("cmp_warn_ob"));
    if (run.ready && !run.warnedNone && Gnome.list.length && !Gnome.list.some((g) => g.caged)) { run.warnedNone = true; this._banner(this.t("cmp_warn_none")); }
  },

  // ---------- IA de los neutrales ----------
  async onTurnEnd(team) {
    if (!this.active || team !== "player" || !this.run || this.run.over || this.run.tutorial) return;
    if (this.run.boss) { // el GnomOgro actúa tras tus flechas y vuelve a recibirlas al terminar
      await CampaignBoss.volley();
      if (this.run.over) return;
      await CampaignBoss.act();
      if (this.run.over) return;
      await CampaignBoss.volley();
      if (!this.run.over) this._checkStuck();
      return;
    }
    this._maybeSpawnSneaker();
    await this.neutralTurn();
    if (typeof CampaignWild !== "undefined") CampaignWild.tickPoison();
    this._checkStuck();
  },

  _maybeSpawnSneaker() {
    const ch = this.ch(this.run.n), sn = ch.sneak;
    if (!sn || Turns.roundNumber % sn.every !== 0) return;
    if (Units.list.filter((u) => u.typeId === "rompeobeliscos").length >= sn.max) return;
    const ob = Obelisks.byTeam("player"), size = Units.boardSize;
    let best = null;
    for (let a = 0; a < 250; a++) {
      const r = Math.floor(Math.random() * size), c = Math.floor(Math.random() * size);
      if (!this._free(r, c, size)) continue;
      const d = this._cheb({ row: r, col: c }, ob);
      if (d < 10) continue;
      if (!best || d > best.d) best = { row: r, col: c, d };
      if (d >= 14) break;
    }
    if (best) Units.spawnUnit({ typeId: "rompeobeliscos", row: best.row, col: best.col, team: "enemy" });
  },

  async neutralTurn() {
    const guards = Units.list.filter((u) => u.team === "enemy");
    if (!guards.length) return;
    Turns._resetTeamActions("enemy");
    const prevTeam = Turns.activeTeam;
    Turns.activeTeam = "enemy"; // canAct/Movement solo dejan actuar al equipo activo
    const ep = typeof MatchCleanup !== "undefined" ? MatchCleanup.epoch : 0;
    try {
      for (const g of guards) {
        for (let i = 0; i < TURNS_MAX_ACTIONS; i++) {
          if ((typeof MatchCleanup !== "undefined" && MatchCleanup.epoch !== ep) || !g.el || !Units.list.includes(g) || this.run.over) break;
          if (!Turns.canAct(g)) break;
          let acted = false;
          try { acted = g.wild && typeof CampaignWild !== "undefined" ? await CampaignWild.act(g) : g.typeId === "rompeobeliscos" ? await this._sneakAct(g) : await this._guardAct(g); } catch (e) { console.warn("[Campaign] neutral", e); }
          if (!acted) break;
          await this._sleep(240);
        }
      }
    } finally { Turns.activeTeam = prevTeam; }
  },

  async _guardAct(g) {
    const ch = this.ch(this.run.n);
    let best = null;
    Units.list.filter((u) => u.team === "player").forEach((u) => {
      if (typeof Bushes !== "undefined" && Bushes.isHidingUnit(u)) return; // escondido en un arbusto: los neutrales no lo ven
      const d = this._cheb(u, g);
      if (!best || d < best.d) best = { u, d };
    });
    if (!best || best.d > ch.aggro) return false;
    const opts = Combat.attackableEnemies(g);
    const pick = opts.find((o) => o.target === best.u) || opts[0];
    if (pick) { await Combat.approachAndAttack(g, pick.target); return true; }
    const dest = Turns._aiPickMoveTileToward(g, { row: best.u.row, col: best.u.col });
    if (!dest) return false;
    await Movement.moveTo(g, dest.row, dest.col);
    return true;
  },

  // Rompeobeliscos: golpean al jugador si lo tienen pegado; si no, se acercan poco a poco al Obelisco y le pegan.
  async _sneakAct(u) {
    const ob = Obelisks.byTeam("player");
    if (!ob) return false;
    const close = Combat.attackableEnemies(u).find((o) => o.approach.row === u.row && o.approach.col === u.col);
    if (close) { await Combat.attack(u, close.target); return true; }
    if (this._cheb(u, ob) <= 1) { await this._hitObelisk(u, ob); return true; }
    const dest = Turns._aiPickMoveTileToward(u, { row: ob.row, col: ob.col });
    if (!dest) return false;
    await Movement.moveTo(u, dest.row, dest.col);
    if (typeof Turns.forceOutOfActions === "function") Turns.forceOutOfActions(u); // solo avanzan una vez por turno: llegan poco a poco
    return true;
  },

  async _hitObelisk(u, ob) {
    Units.faceTowardsTile(u, ob.row, ob.col);
    Turns.useAction(u);
    ob.hp = Math.max(0, ob.hp - 1);
    if (typeof Units.updateHpBar === "function") Units.updateHpBar(ob);
    if (typeof SFX !== "undefined" && SFX.hit) SFX.hit();
    ob.el.classList.remove("obelisk--camp-hit"); void ob.el.offsetWidth; ob.el.classList.add("obelisk--camp-hit");
    await this._sleep(380);
    if (ob.hp <= 0) await Obelisks._destroy(ob);
  },

  // Sin salida: ninguna unidad viva, nadie de la plantilla que puedas revivir con tus puntos más lo que consigas malvendiendo.
  // Antes era derrota; ahora el obelisco te da un ingreso de consuelo (+1 punto por turno) hasta que puedas reclutar.
  // Se ve en el desglose de Puntos de Gloria. (De momento solo existe en campaña.)
  isDesperate() {
    if (!this.active || !this.run || this.run.over || this.run.tutorial) return false;
    if (Units.list.some((u) => u.team === "player" && !u.gnome && u.hp > 0)) return false;
    // Lo que puedes reunir: tus puntos más todo lo que se pueda malvender (ahora también recursos y materiales, que valen poco).
    const pts = ((typeof Glory !== "undefined" && Glory.points && Glory.points.player) || 0) + (typeof Malvender !== "undefined" && Malvender.totalValue ? Malvender.totalValue() : 0);
    if (typeof CampaignCamp !== "undefined" && this.run.squad) return !(CampaignCamp.recruitOptions() || []).some((o) => o.price <= pts);
    const cheapest = Math.min(...Object.keys(UNIT_TYPES).filter((k) => UNIT_TYPES[k].raceId === "mushboom_forest").map((k) => Units.recruitPriceFor(k)));
    return pts < cheapest;
  },
  _checkStuck() { this._refreshHud(); },
  _consolation() {
    if (!this.isDesperate() || typeof Glory === "undefined") return;
    Glory.addNow("player", CAMPAIGN_CONSOLATION);
    if (typeof SFX !== "undefined" && SFX.gloryCoin) SFX.gloryCoin(0);
  },

  // Retirada: te vas del capítulo con la mitad del botín (recursos, materiales y puntos) y con la plantilla que siga viva.
  _askRetreat() {
    if (!this.active || !this.run || this.run.over || this.run.tutorial || this._askEl) return;
    const el = document.createElement("div");
    el.className = "mp-overlay mp-overlay--visible mp-overlay--confirm";
    el.innerHTML = '<div class="mp-panel mp-panel--small p5-banner"><div class="mp-body"><div class="mp-wait">' + this.t("cmp_ret_q") + '</div><div class="mp-actions">'
      + '<button type="button" class="p5-banner p5-banner--action mp-btn" data-act="yes" style="--p5-tone:#5a1d1d"><span class="p5-banner__label">' + this.t("cmp_ret_yes") + '</span></button>'
      + '<button type="button" class="p5-banner p5-banner--action mp-btn" data-act="no" style="--p5-tone:#2b2733"><span class="p5-banner__label">' + this.t("cmp_ret_no") + '</span></button></div></div></div>';
    el.querySelector('[data-act="no"]').addEventListener("click", () => { if (typeof SFX !== "undefined" && SFX.click) SFX.click(); el.remove(); });
    el.querySelector('[data-act="yes"]').addEventListener("click", () => { if (typeof SFX !== "undefined" && SFX.click) SFX.click(); el.remove(); this._finish("retreat"); });
    document.body.appendChild(el);
  },

  // ---------- Extracción y resultado ----------
  // Extraer exige que TODAS las unidades vivas aliadas estén a ≤ CAMPAIGN_EXTRACT_RADIUS casillas del obelisco.
  _farUnits() {
    const ob = (typeof Obelisks !== "undefined" && Obelisks.byTeam) ? Obelisks.byTeam("player") : null;
    if (!ob) return [];
    return Units.list.filter((u) => u.team === "player" && this._cheb(u, ob) > CAMPAIGN_EXTRACT_RADIUS);
  },

  // Puntos extraíbles = lo ganado por encima de los fondos de partida (entrar y salir sin hacer nada no da nada).
  _rn(k) { return typeof CampaignCamp !== "undefined" && CampaignCamp.resName ? CampaignCamp.resName(k) : k; },
  netPts() {
    const r = this.run, cur = (typeof Glory !== "undefined" && Glory.points && Glory.points.player) || 0;
    return r && !r.tutorial ? Math.max(0, cur - (r.startPts || 0)) : cur;
  },

  _askExtract() {
    if (!this.run || this.run.over || this._askEl) return;
    const far = this._farUnits();
    if (far.length) {
      this._banner(this.t("cmp_extract_far"));
      if (typeof SFX !== "undefined" && SFX.back) SFX.back();
      far.forEach((u) => { const el = u.el; if (!el) return; el.classList.remove("unit--far"); void el.offsetWidth; el.classList.add("unit--far"); setTimeout(() => el.classList.remove("unit--far"), 1600); });
      return;
    }
    const ov = document.createElement("div");
    ov.className = "camp-ask";
    const c = Resources.counts;
    ov.innerHTML = `<div class="camp-ask__panel">
      <div class="camp-ask__q">${this.t("cmp_extract_q")}</div>
      <div class="camp-ask__info">${this.t("cmp_extract_info")}<br><b>${this.run.delivered}/${this.run.goal}</b> ${this.t("cmp_gnomes").toLowerCase()}
        <span class="camp-costs"><span class="camp-cost camp-cost--pts" data-tip="${this._rn("pts")}"><img src="${CAMPAIGN_PTS_ICON}" alt="">${this.netPts()}</span>${CAMPAIGN_RES.map((r) => `<span class="camp-cost" data-tip="${this._rn(r)}"><img src="${CAMPAIGN_RES_ICON[r]}" alt="">${c[r] || 0}</span>`).join("")}</span></div>
      <div class="camp-ask__row"><button class="camp-ask__btn camp-ask__btn--yes">${this.t("cmp_yes")}</button><button class="camp-ask__btn camp-ask__btn--no">${this.t("cmp_no")}</button></div></div>`;
    document.body.appendChild(ov);
    this._askEl = ov;
    const close = () => { ov.remove(); this._askEl = null; };
    ov.querySelector(".camp-ask__btn--no").addEventListener("click", () => { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); close(); });
    ov.querySelector(".camp-ask__btn--yes").addEventListener("click", () => { this._click(); close(); if (this.run.tutorial) { this.run.tutExtracted = true; if (typeof Fairy !== "undefined") Fairy.lose(); return; } this._finish("extract"); });
    ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  },

  // Se acabaron los turnos: si ya reuniste a todos los gnomos, se extrae normal; si no, conservas los gnomos y SOLO la mitad de los recursos.
  onTurnLimit(roundNumber) {
    const r = this.run;
    if (!r || r.over || r.tutorial || !r.maxTurns || roundNumber <= r.maxTurns) return;
    this._finish(r.delivered >= r.goal ? "extract" : "timeout");
  },

  onGameEnd(playerWon) { if (!this.run || this.run.over || this.run.tutorial) return; this._finish(playerWon ? "extract" : "fallen"); },

  _finish(kind) {
    const r = this.run;
    if (!r || r.over) return;
    r.over = true;
    this._tempo(1);
    if (typeof Obelisks !== "undefined") Obelisks.gameOver = true;
    if (typeof Units !== "undefined") Units.deselect();
    if (typeof Turns !== "undefined") Turns.hideButton();
    const fallen = kind === "fallen", timeout = kind === "timeout", retreat = kind === "retreat";
    const wasPerfect = this.perfect(r.n);
    const boss = !!r.boss, killed = kind === "boss";
    const rescued = !boss && kind === "extract" && typeof Fairy !== "undefined" && Fairy.carrierAlive();
    if (rescued) Fairy.lose(); // al extraer, el hada se va y la unidad pierde el bonus
    const got = {};
    const lvB = this.upLevel("botin"), lvP = this.upLevel("prorroga"), lvS = this.upLevel("seguro");
    const saveR = Math.min(0.75, 0.2 * lvS + (typeof CampaignGear !== "undefined" ? CampaignGear.saveRate() : 0)); // Red de seguridad + Paracaídas, con tope
    r.saveR = saveR;
    CAMPAIGN_RES.forEach((k) => {
      const n = (Resources.counts && Resources.counts[k]) || 0;
      got[k] = retreat ? Math.floor(n * CAMPAIGN_RETREAT_KEEP) : fallen ? Math.floor(n * saveR) : timeout ? Math.floor(n * 0.1 * lvP) : (n > 0 ? n + lvB : 0);
    });
    // Puntos sobrantes de la partida: también se extraen (con las mismas reglas de prórroga y red de seguridad que los recursos).
    const leftPts = this.netPts();
    got.pts = retreat ? Math.floor(leftPts * CAMPAIGN_RETREAT_KEEP) : fallen ? Math.floor(leftPts * saveR) : timeout ? Math.floor(leftPts * 0.1 * lvP) : leftPts;
    if (killed && !r.depleted) { r.bossLoot = CampaignBoss.rollReward(r.bossTaps || 0); CAMPAIGN_RES.forEach((k) => { got[k] += r.bossLoot[k] || 0; }); } // premio de la primera victoria sobre el jefe: de 5 a 10 de cada recurso según las pulsaciones de la paliza final
    // Nivel agotado (ya no quedan gnomos): se puede jugar, pero no da botín.
    if (r.depleted) { got.pts = 0; CAMPAIGN_RES.forEach((k) => { got[k] = 0; }); }
    this.s.pts = (this.s.pts || 0) + got.pts;
    // Mejor puntuación (la partida peor no la sustituye).
    const score = (r.delivered || 0) * 100 + (r.kills || 0) * 10 + got.pts;
    this.s.got = this.s.got || {};
    if (!r.depleted && !timeout && !retreat && !boss && score > this.bestScore(r.n)) this.s.got["s" + r.n] = score;
    r.score = score;
    // Campamentos de esta partida: los abiertos + los que no se montaron porque sus gnomos ya estaban estampados. Se guarda el MEJOR intento.
    const ch0 = this.ch(r.n), campsTotal = (ch0 && ch0.camps) || 0;
    const cleared = Math.min(campsTotal, this._camps.filter((c) => c.open).length + Math.max(0, campsTotal - this._camps.length));
    r.campsCleared = cleared;
    if (!timeout && !retreat && cleared > this.campsBest(r.n)) { this.s.camps = this.s.camps || {}; this.s.camps[r.n] = cleared; }
    const completed = boss ? killed : !fallen && !retreat && r.delivered >= r.goal;
    if (!fallen && !timeout && !retreat) { // si se acaba el tiempo antes de extraer no se conserva nada (ni gnomos)
      const n = Math.min(r.delivered, this.remaining(r.n));
      this.s.gnomes += n;
      this.s.got[r.n] = ((this.s.got && this.s.got[r.n]) || 0) + n; // los gnomos estampados no vuelven a aparecer en este capítulo
    } else if (fallen && !boss && typeof CampaignGear !== "undefined" && CampaignGear.keepGnomes()) { // Paracaídas nivel 3: te quedas con la mitad de los estampados
      const n = Math.min(Math.floor(r.delivered / 2), this.remaining(r.n));
      if (n > 0) { this.s.gnomes += n; this.s.got[r.n] = ((this.s.got && this.s.got[r.n]) || 0) + n; r.keptGnomes = n; }
    }
    CAMPAIGN_RES.forEach((k) => { this.s.res[k] += got[k]; this.s.earnedRes += got[k]; });
    if (typeof CampaignCamp !== "undefined") { got.mats = CampaignCamp.finish(boss && killed ? "boss" : kind, r, saveR, lvP); CampaignCamp.settleRoster(boss ? "boss" : kind); }
    if (completed) this.s.done[r.n] = true;
    // Hada rescatada: se desbloquea su retrato y, si el nivel ya tiene las 3 estrellas, se vuelve PERFECTO (+2 de cada recurso, una sola vez).
    const newFairy = rescued && !this.fairyDone(r.n);
    if (rescued) {
      this.s.done["f" + r.n] = true;
      if (typeof Avatars !== "undefined" && Avatars.onFairyRescued) Avatars.onFairyRescued();
      if (typeof FairySFX !== "undefined") FairySFX.rescue();
    }
    const bonus = !wasPerfect && this.perfect(r.n);
    if (bonus) CAMPAIGN_RES.forEach((k) => { got[k] += 2; this.s.res[k] += 2; this.s.earnedRes += 2; });
    this.persist();
    if (typeof SFX !== "undefined") { if (fallen && SFX.defeat) SFX.defeat(); else if (SFX.victory) SFX.victory(); }
    this._showResult({ completed, fallen, timeout, retreat, got, rescued: newFairy || (rescued && this.fairyDone(r.n)), newFairy, bonus, boss, again: boss && killed && r.depleted });
  },

  // Un golpe (puño, gnomo machacado o flecha de un tótem) ha acabado con el GnomOgro del jefe.
  onBossKilled(killerTeam) {
    const r = this.run;
    if (!r || !r.boss || r.over) return;
    if (killerTeam === "player") { r.kills++; this._finish("boss"); this._refreshHud(); }
  },

  _showResult({ completed, fallen, timeout, retreat, got, rescued, newFairy, bonus, boss, again }) {
    const r = this.run;
    const title = retreat ? this.t("cmp_res_ret") : boss && completed ? this.t("cmp_res_boss_ok") : fallen ? this.t("cmp_res_fail") : timeout ? this.t("cmp_res_time") : completed ? this.t("cmp_res_ok") : this.t("cmp_res_part");
    const ov = document.createElement("div");
    ov.className = "camp-result";
    const bad = fallen || timeout;
    const maxCamps = (this.ch(r.n) || {}).camps || 0;
    const fairyNote = bonus ? this.t("cmp_fairy_bonus") : newFairy ? this.t("cmp_fairy_saved") + (typeof CampaignGear !== "undefined" && CampaignGear.def("hada" + r.n) ? " " + this.t("cmp_g_unlock", { name: this.t("cmp_g_hada" + r.n + "_n") }) : "") : "";
    const note0 = retreat ? this.t("cmp_res_retn") : boss && completed ? this.t(again ? "cmp_res_boss_again" : "cmp_res_boss_note") : fairyNote ? fairyNote : fallen ? ((r.saveR || 0) > 0 ? this.t("cmp_res_ins", { p: Math.round(r.saveR * 100) }) : this.t("cmp_res_half"))
      : timeout ? (this.upLevel("prorroga") ? this.t("cmp_res_tprc", { p: 10 * this.upLevel("prorroga") }) : this.t("cmp_res_timeup")) : "";
    const note = (note0 + (r.keptGnomes ? " " + this.t("cmp_g_kept", { n: r.keptGnomes }) : "")).trim();
    const row = (icon, label, val, small, i) => `<div class="res-row${bad ? " res-row--bad" : ""}" style="animation-delay:${0.1 + i * 0.12}s">${icon === "ph-skull" && boss ? CAMPAIGN_SKULL : `<i class="ph-fill ${icon}"></i>`}<span class="res-row__label">${label}</span><span class="res-row__val">${val}${small ? `<small> / ${small}</small>` : ""}</span></div>`;
    const loot = [[CAMPAIGN_PTS_ICON, got.pts || 0, "pts"]].concat(CAMPAIGN_RES.map((k) => [CAMPAIGN_RES_ICON[k], got[k] || 0, k]));
    const lost = loot.every((x) => !x[1]);
    ov.innerHTML = `<div class="p5-banner res-card"><div class="res-body">
      <h2 class="res-title${bad ? " res-title--bad" : ""}">${title}</h2>
      ${boss ? "" : `<div class="res-stars${this.perfect(r.n) ? " res-stars--fairy" : ""}">${this.starFlags(r.n).map((on) => `<i class="ph-fill ph-star res-star${on ? " res-star--on" : ""}"></i>`).join("")}</div>`}
      <div class="res-rows">${boss ? `${row("ph-skull", this.t("cmp_res_boss_k"), completed ? "✔" : "✘", 0, 0)}${row("ph-hourglass-medium", this.t("cmp_res_boss_t"), Math.min((typeof Turns !== "undefined" && Turns.roundNumber) || 1, r.maxTurns || 99), r.maxTurns || 0, 1)}` : `${row("ph-flag-banner", this.t("cmp_res_g"), r.delivered, r.goal, 0)}${row("ph-skull", this.t("cmp_res_k"), r.kills, 0, 1)}${row("ph-tent", this.t("cmp_stat_camps"), r.campsCleared || 0, maxCamps, 2)}`}</div>
      <div class="res-loot-h">${this.t(lost && bad ? "cmp_res_lost" : "cmp_res_loot")}</div>
      <div class="res-loot">${loot.map((x, i) => `<div data-tip="${this._rn(x[2])}" class="res-tile${x[1] ? "" : " res-tile--zero"}" style="animation-delay:${0.5 + i * 0.09}s"><img src="${x[0]}" alt=""><b>+${x[1]}</b></div>`).join("")}${CAMPAIGN_MATS.filter((k) => got.mats && got.mats[k]).map((k, i) => `<div data-tip="${this._rn(k)}" class="res-tile" style="animation-delay:${0.9 + i * 0.09}s"><img src="${CAMPAIGN_MAT_ICON[k].img}" alt=""><b>+${got.mats[k]}</b></div>`).join("")}</div>
      ${typeof CampaignGear !== "undefined" ? CampaignGear.goalHtml("res") : ""}
      ${note ? `<p class="res-note${fairyNote ? " res-note--fairy" : ""}">${note}</p>` : ""}
      <div class="res-foot"><button type="button" class="p5-banner p5-banner--action res-go"><span class="p5-banner__label"><i class="ph-fill ph-map-trifold"></i> ${this.t("cmp_back_map")}</span></button></div></div></div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add("camp-result--on"));
    ov.querySelector(".res-go").addEventListener("click", () => { this._click(); ov.remove(); this.leaveToMap(); });
    this._resultEl = ov;
  },

  leaveToMap() {
    if (this._resultEl) { this._resultEl.remove(); this._resultEl = null; }
    if (typeof Glory !== "undefined") Glory.hideHud();
    if (typeof SettingsMenu !== "undefined") SettingsMenu.hideButton();
    if (typeof Backpack !== "undefined") Backpack.hideButton();
    this.render();
    if (typeof showScreen === "function") showScreen("screen-campaign");
    if (typeof screenHistory !== "undefined") { screenHistory.length = 0; screenHistory.push("main-menu", "screen-campaign"); }
  },

  onLeaveBoard() {
    if (!this.active && !this._hud) return;
    this.active = false;
    if (typeof Fairy !== "undefined") Fairy.resetAll();
    this._tempo(1);
    if (this._hud) this._hud.style.display = "none";
    clearInterval(this._hudT);
    ["_askEl", "_resultEl"].forEach((k) => { if (this[k]) { this[k].remove(); this[k] = null; } });
    if (typeof Obelisks !== "undefined") Obelisks.gameOver = false;
    this._camps = [];
  },

  // Escena de vídeo del capítulo 1 (3D con los sprites del juego, sin voces): subtítulos propios en el idioma elegido.
  _cinematic(ch) {
    const lang = typeof I18N !== "undefined" ? I18N.currentLang : "es";
    let L = this.t("cmp_intro1").split("|");
    try { // subtítulos editables desde debug/editar-dialogos-nizak.html (clave intro1 de TUTORIAL_TEXTS)
      let tx = typeof TUTORIAL_TEXTS !== "undefined" ? TUTORIAL_TEXTS.intro1 : null;
      if (localStorage.getItem("gg_tutorial_debug") === "1") { const d = JSON.parse(localStorage.getItem("gg_tutorial_texts_draft") || "null"); if (d && d.intro1) tx = d.intro1; }
      if (tx && tx.length) L = L.map((es, i) => { const t = tx[i]; if (!t) return es; return (lang === "en" ? (t.en && t.en.say) : t.say) || es; });
    } catch (e) {}
    const T = CAMPAIGN_INTRO_SUB_TIMES[lang] || CAMPAIGN_INTRO_SUB_TIMES.es;
    return CampaignIntro.playVideo({
      src: "assets/campana/intro_guerra.mp4?v=19",
      voice: CAMPAIGN_INTRO_VOICES[lang] || null, // locución aparte por idioma (sin entrada = sin voz)
      nizak: this.t("cmp_nizak"), hold: this.t("cmp_hold_skip"),
      subs: T.map((x, i) => ({ t0: x[0], t1: x[1], text: L[i] })),
      onStart: () => { if (typeof Music !== "undefined" && Music.duck) Music.duck(41500); },
    });
  },
};

document.addEventListener("DOMContentLoaded", () => Campaign.init());
