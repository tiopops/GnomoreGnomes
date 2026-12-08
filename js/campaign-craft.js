/* Gnomore Gnomes — LO QUE SE FABRICA EN EL CAMPAMENTO (objetos de unidad, pociones y joyas).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - El catálogo de objetos que fabrican Forja, Sastrería y Alquimia (CRAFT_DEFS). El nivel del taller en el momento de fabricar
       decide la POTENCIA del objeto (y su coste): un objeto de nivel L da +ceil(0.6·L), dura L niveles jugados (un uso = un nivel
       jugado con él) y las pociones duran L turnos. Sin objetos exclusivos de nivel: todo se puede fabricar siempre.
     - La RESERVA donde cae todo lo fabricado (3 huecos + los que da la Bolsa de campamento, hasta 6) y la pregunta de qué tirar si está llena.
     - Las GEMAS de la Joyería (5 colores, se fabrican con recursos) y el coste en gemas de los talismanes (perpetuos o de ranura).
     - Cómo se aplican los objetos en la partida: bonos de la unidad que los lleva y pociones que viajan en la mochila.
   Solo los talismanes de la Joyería dan beneficios globales (perpetuos); lo demás afecta a la unidad que lo lleva.
   Guardado: SIN campos nuevos en la base de datos. Todo vive dentro del mapa `up` de Campaign.s:
     gm = gemas (2 dígitos por color), rv0/rv1 = reserva (hasta 3 objetos cada uno), ui0/ui1 = objeto de cada unidad de la plantilla
     (3 + 2 unidades), bolsa = nivel de la Bolsa de campamento. Un objeto = 4 dígitos: código(2) · nivel(1) · usos que le quedan(1).
   js/campaign.js, js/campaign-camp.js y js/backpack.js solo llaman a los ganchos de aquí, protegidos con `typeof CampaignCraft`. */

const CRAFT_SCALE = [1, 1.6, 2.4, 3.4, 4.6]; // coste de fabricar según el nivel del taller
const CRAFT_MAG = (l) => Math.ceil(0.6 * l);  // potencia de un objeto de nivel l: 1, 2, 2, 3, 3
const CRAFT_BASE_SLOTS = 3, CRAFT_BAG_MAX = 3;

// kind: gear (se equipa y se gasta por niveles jugados) · pot (viaja en la mochila del nivel y se bebe)
const CRAFT_DEFS = [
  { id: "garrote", code: 1, img: "assets/iconos/campamento/it_garrote.webp", st: "forja", kind: "gear", icon: "ph-knife", stat: "fuerza", cost: { metal: 2, colmillo: 2 } },
  { id: "coraza", code: 2, img: "assets/iconos/campamento/it_coraza.webp", st: "forja", kind: "gear", icon: "ph-shield-chevron", stat: "aguante", cost: { metal: 2, roca: 3 } },
  { id: "afilador", code: 8, img: "assets/iconos/campamento/it_afilador.webp", st: "forja", kind: "gear", all: true, icon: "ph-sword", stat: "fuerza", cost: { metal: 3, roca: 3, colmillo: 1 } },
  { id: "esnorquel", code: 9, img: "assets/iconos/campamento/it_esnorquel.webp", st: "forja", kind: "gear", icon: "ph-waves", stat: "esnorquel", cost: { metal: 2, madera: 2, seda: 1 } },
  { id: "plomo", code: 10, img: "assets/iconos/campamento/it_plomo.webp", st: "forja", kind: "gear", icon: "ph-boot", stat: "plomo", cost: { metal: 3, roca: 2 } },
  { id: "pinchos", code: 17, img: "assets/iconos/campamento/it_pinchos.webp", st: "forja", kind: "gear", icon: "ph-asterisk-simple", stat: "pinchos", cost: { metal: 2, colmillo: 3 } },
  { id: "capa", code: 3, img: "assets/iconos/campamento/it_capa.webp", st: "sastreria", kind: "gear", icon: "ph-scarf", stat: "movimiento", cost: { lana: 4, madera: 2 } },
  { id: "fajin", code: 4, img: "assets/iconos/campamento/it_fajin.webp", st: "sastreria", kind: "gear", icon: "ph-sparkle", stat: "agilidad", cost: { lana: 3, seda: 1 } },
  { id: "gorro", code: 5, img: "assets/iconos/campamento/it_gorro.webp", st: "sastreria", kind: "gear", icon: "ph-hard-hat", stat: "percepcion", cost: { lana: 3, hierba: 2 } },
  { id: "acolchada", code: 6, img: "assets/iconos/campamento/it_acolchada.webp", st: "sastreria", kind: "gear", all: true, icon: "ph-t-shirt", stat: "gnomo", cost: { lana: 5, seda: 1 } },
  { id: "saco", code: 7, img: "assets/iconos/campamento/it_saco.webp", st: "sastreria", kind: "gear", all: true, icon: "ph-bed", stat: "descanso", cost: { lana: 4, madera: 4 } },
  { id: "vigor", code: 11, img: "assets/iconos/campamento/pot_vigor.webp", st: "alquimia", kind: "pot", icon: "ph-sneaker", stat: "movimiento", cost: { hierba: 2, madera: 1 } },
  { id: "furia", code: 12, img: "assets/iconos/campamento/pot_furia.webp", st: "alquimia", kind: "pot", icon: "ph-fire", stat: "fuerza", cost: { hierba: 3, colmillo: 1 } },
  { id: "reflejos", code: 13, img: "assets/iconos/campamento/pot_reflejos.webp", st: "alquimia", kind: "pot", icon: "ph-wind", stat: "agilidad", cost: { hierba: 3, lana: 1 } },
  { id: "ojo", code: 14, img: "assets/iconos/campamento/pot_ojo.webp", st: "alquimia", kind: "pot", icon: "ph-eye", stat: "percepcion", cost: { hierba: 4, seda: 1 } },
  { id: "cura", code: 15, img: "assets/iconos/campamento/pot_cura.webp", st: "alquimia", kind: "pot", icon: "ph-first-aid-kit", stat: "cura", cost: { hierba: 3 } },
  { id: "antidoto", code: 16, img: "assets/iconos/campamento/pot_antidoto.webp", st: "alquimia", kind: "pot", icon: "ph-shield-plus", stat: "antidoto", cost: { hierba: 3, seda: 1 } },
];
CRAFT_DEFS.forEach((d) => { d.cost = d.cost || {}; });

// Gemas de la Joyería: cada una se funde con recursos. A más nivel de Joyería, más gemas salen de cada fundición.
const CRAFT_GEMS = [
  { id: "rubi", c: "#e0566b", img: "assets/iconos/campamento/gem_rubi.webp", cost: { roca: 3, colmillo: 1 } },
  { id: "zafiro", c: "#5d93e0", img: "assets/iconos/campamento/gem_zafiro.webp", cost: { metal: 2, roca: 1 } },
  { id: "esmeralda", c: "#5fa84a", img: "assets/iconos/campamento/gem_esmeralda.webp", cost: { hierba: 3, madera: 1 } },
  { id: "amatista", c: "#a45be0", img: "assets/iconos/campamento/gem_amatista.webp", cost: { seda: 1, lana: 2 } },
  { id: "topacio", c: "#ffcf3f", img: "assets/iconos/campamento/gem_topacio.webp", cost: { madera: 3, metal: 1 } },
];
const CRAFT_GEM_IDS = CRAFT_GEMS.map((g) => g.id);
// Qué colores pide cada talismán (los perpetuos son mejoras globales; los de ranura se equipan antes de jugar) y qué material extra.
const CRAFT_TAL = {
  saqueador: { gems: ["rubi"], mat: "colmillo" }, racha: { gems: ["rubi", "topacio"], mat: "madera" },
  paracaidas: { gems: ["zafiro", "amatista"], mat: "seda" }, ganzua: { gems: ["topacio", "esmeralda"], mat: "metal" }, ojo: { gems: ["esmeralda", "zafiro"], mat: "hierba" },
  turnos: { gems: ["topacio"], mat: "roca" }, prorroga: { gems: ["topacio", "zafiro"], mat: "roca" }, prov: { gems: ["topacio", "esmeralda"], mat: "madera" },
  vision: { gems: ["zafiro"], mat: "metal" }, recolector: { gems: ["esmeralda"], mat: "madera" }, botin: { gems: ["amatista", "topacio"], mat: "lana" },
  seguro: { gems: ["amatista"], mat: "hierba" }, pop: { gems: ["rubi", "topacio"], mat: "madera" }, cazador: { gems: ["rubi"], mat: "colmillo" },
};
const CRAFT_PERPETUAL = ["turnos", "prorroga", "prov", "vision", "recolector", "botin", "seguro", "pop", "cazador"];
const CRAFT_GEM_TABLE = { 1: [8], 2: [4, 9], 3: [3, 6, 10], 4: [3, 5, 8, 12], 5: [3, 5, 8, 11, 15] };
// Coste del nivel l (1-based) de un talismán con `max` niveles: gemas de CADA color + material + puntos.
function craftTalCost(id, l, max) {
  const t = CRAFT_TAL[id], n = (CRAFT_GEM_TABLE[max] || CRAFT_GEM_TABLE[5])[l - 1] || 3, c = {};
  t.gems.forEach((g) => { c[g] = t.gems.length > 1 ? Math.ceil(n * .65) : n; });
  c[t.mat] = (c[t.mat] || 0) + n; c.p = 2 * l;
  return c;
}
var CraftTalImgs = [];
(function retuneTalismans() {
  if (typeof CAMPAIGN_UPGRADES !== "undefined") {
    const TAL_IMG = { pop: "tal_pop", cazador: "tal_cazador", seguro: "tal_seguro", botin: "tal_botin", prorroga: "tal_prorroga", vision: "tal_vision", recolector: "tal_recolector" };
    CAMPAIGN_UPGRADES.forEach((u) => { if (TAL_IMG[u.id]) u.img = "assets/iconos/campamento/" + TAL_IMG[u.id] + ".webp"; });
    CraftTalImgs = Object.values(TAL_IMG).map((n) => "assets/iconos/campamento/" + n + ".webp");
    CRAFT_PERPETUAL.forEach((id) => { const u = CAMPAIGN_UPGRADES.find((x) => x.id === id); if (u) u.cost = Array.from({ length: u.max }, (_, i) => craftTalCost(id, i + 1, u.max)); });
    // La Bolsa de campamento: un hueco más de reserva por nivel (hasta 3), pagada sobre todo con puntos.
    if (!CAMPAIGN_UPGRADES.some((u) => u.id === "bolsa")) CAMPAIGN_UPGRADES.push({ id: "bolsa", cat: "ejercito", icon: "ph-handbag", max: CRAFT_BAG_MAX, cost: [{ lana: 4, madera: 4, p: 6 }, { lana: 8, seda: 2, p: 12 }, { lana: 14, seda: 4, p: 20 }] });
  }
  if (typeof GEAR_DEFS !== "undefined") {
    GEAR_DEFS.forEach((d) => { if (CRAFT_TAL[d.id]) d.cost = Array.from({ length: d.max }, (_, i) => craftTalCost(d.id, i + 1, d.max)); });
  }
})();

(function registerCraftStrings() {
  const es = {
    cr_garrote: "Garrote afilado", cr_garrote_d: "+{m} de fuerza a quien lo lleve. Cuanto más pesa, menos preguntas.",
    cr_coraza: "Coraza de corteza", cr_coraza_d: "+{m} de aguante. Es fea, pero duele menos.",
    cr_esnorquel: "Casco esnórquel", cr_esnorquel_d: "Si la unidad acaba en el agua, se salva de ahogarse (hasta {m} veces). Sale mojada, pero sale.",
    cr_plomo: "Botas de plomo", cr_plomo_d: "Los empujones la mueven {m} casilla(s) menos. Con {m} de peso ya nadie la mueve de su sitio.",
    cr_pinchos: "Armadura de pinchos", cr_pinchos_d: "Quien la golpea recibe {m} de daño de vuelta. Abrazar al gnomo sale caro.",
    cr_afilador: "Piedra de afilar", cr_afilador_d: "Toda tu escuadra gana +{m} de fuerza mientras dure. Hay que afilar a todos, no solo al valiente.",
    cr_capa: "Capa de retal", cr_capa_d: "+{m} de movimiento. Corre más quien huele peor.",
    cr_fajin: "Fajín de seda", cr_fajin_d: "+{m} de agilidad. Seda de araña: el lujo de quien ya no teme a nada.",
    cr_gorro: "Gorro de fibraespora", cr_gorro_d: "+{m} de percepción. Ves más lejos y alucinas un poco.",
    cr_acolchada: "Ropa acolchada talla Gnomo", cr_acolchada_d: "Mientras dure, los gnomos de tu escuadra aguantan {m} golpe(s) más antes de estamparlos. Más relleno, más rebote.",
    cr_saco: "Saco de dormir", cr_saco_d: "Tras cada capítulo, TODA tu escuadra recupera un {p}% de vida. Dormir también es una estrategia.",
    cr_vigor: "Poción de vigor", cr_vigor_d: "+{l} de movimiento durante {l} turno(s). Cafeína de bosque.",
    cr_furia: "Poción de furia", cr_furia_d: "+{l} de fuerza durante {l} turno(s). Efectos secundarios: todos.",
    cr_reflejos: "Poción de reflejos", cr_reflejos_d: "+{l} de agilidad durante {l} turno(s). Esquivar es de cobardes inteligentes.",
    cr_ojo: "Elixir de visión", cr_ojo_d: "+{l} de percepción durante {l} turno(s). Ver para creer, creer para sufrir.",
    cr_cura: "Poción de curación", cr_cura_d: "Cura {h} de vida al instante. Sabe a bosque y a mala decisión.",
    cr_antidoto: "Antídoto", cr_antidoto_d: "Anula los próximos {l} veneno(s). Las arañas se lo toman a mal.",
    cr_dur: "Durabilidad: puedes usarlo en {n} capítulos", cr_dur1: "Durabilidad: puedes usarlo en 1 capítulo", cr_dur_left: "Durabilidad: puedes usarlo en {n} capítulos", cr_dur_left1: "Durabilidad: puedes usarlo en 1 capítulo", cr_lvl: "Nivel {n}",
    cr_reserve: "RESERVA", cr_reserve_d: "Lo que fabricas cae aquí. Equípalo a una unidad desde su ficha.", cr_reserve_empty: "Reserva vacía.",
    cr_craft: "Fabricar", cr_toss: "Tirar", cr_equip: "Equipar", cr_unequip: "Guardar en la reserva",
    cr_full_t: "Reserva llena", cr_full_d: "No cabe nada más. ¿Qué tiras?", cr_full_new: "Tirar lo nuevo", cr_full_nomake: "No fabricar (no gastas nada)",
    cr_gems: "GEMAS", cr_gems_d: "Fúndelas con recursos. Los talismanes piden gemas de cada color.", cr_gem_yield: "Salen {n} gema(s) por fundición.", cr_melt: "Fundir", cr_have: "Tienes {n}",
    cr_gem_rubi: "Rubí", cr_gem_zafiro: "Zafiro", cr_gem_esmeralda: "Esmeralda", cr_gem_amatista: "Amatista", cr_gem_topacio: "Topacio",
    cr_h_perp: "TALISMANES PERPETUOS", cr_h_perp_d: "Funcionan siempre, en todos los capítulos. Son lo único del campamento que da ventajas globales.", cr_h_slot: "TALISMANES DE RANURA", cr_h_slot_d: "Equípalos antes de jugar. Duran para siempre.",
    cr_bolsa: "Bolsa de campamento", cr_bolsa_d: "Un hueco más en la reserva por nivel (hasta 3). Más sitio para la chatarra.",
    cr_pot_get: "Poción en la mochila", cr_pot_drunk: "+{l} {s}",
    cr_wk: "Equipo", cr_stat_gnomo: "Gnomos", cr_stat_descanso: "Descanso", cr_stat_cura: "Curación", cr_stat_antidoto: "Antídoto",
    cmp_up_turnos: "Amuleto del reloj de arena", cmp_up_prorroga: "Amuleto de prórroga", cmp_up_prov: "Talismán de provisiones", cmp_up_vision: "Catalejo encantado", cmp_up_recolector: "Anillo de manos largas",
    cmp_up_botin: "Colgante sin fondo", cmp_up_seguro: "Amuleto de red de seguridad", cmp_up_pop: "Estandarte de reclutas", cmp_up_cazador: "Medalla de cazador",
    cmp_up_bolsa: "Bolsa de campamento", cmp_up_bolsa_d: "Un hueco más en la reserva por nivel (hasta 3). Más sitio para la chatarra.",
  };
  const en = {
    cr_garrote: "Sharpened club", cr_garrote_d: "+{m} strength to whoever carries it. The heavier, the fewer questions.",
    cr_coraza: "Bark cuirass", cr_coraza_d: "+{m} toughness. It's ugly, but it hurts less.",
    cr_esnorquel: "Snorkel helmet", cr_esnorquel_d: "If the unit ends up in the water, it avoids drowning (up to {m} times). It comes out soaked, but it comes out.",
    cr_plomo: "Lead boots", cr_plomo_d: "Pushes move it {m} tile(s) less. Weighed down by {m}, nobody budges it.",
    cr_pinchos: "Spiked armour", cr_pinchos_d: "Whoever hits it takes {m} damage back. Hugging the gnome comes at a price.",
    cr_afilador: "Whetstone", cr_afilador_d: "Your whole squad gains +{m} strength while it lasts. Everyone needs sharpening, not just the brave one.",
    cr_capa: "Scrap cape", cr_capa_d: "+{m} movement. The smellier runs faster.",
    cr_fajin: "Silk sash", cr_fajin_d: "+{m} agility. Spider silk: luxury for those who fear nothing.",
    cr_gorro: "Sporefiber cap", cr_gorro_d: "+{m} perception. You see further and hallucinate a little.",
    cr_acolchada: "Padded gnome-size clothes", cr_acolchada_d: "While it lasts, the gnomes of your squad take {m} more hit(s) before the slam. More stuffing, more bounce.",
    cr_saco: "Sleeping bag", cr_saco_d: "After every chapter, your WHOLE squad recovers {p}% of its health. Sleeping is a strategy too.",
    cr_vigor: "Vigor potion", cr_vigor_d: "+{l} movement for {l} turn(s). Forest caffeine.",
    cr_furia: "Fury potion", cr_furia_d: "+{l} strength for {l} turn(s). Side effects: all of them.",
    cr_reflejos: "Reflex potion", cr_reflejos_d: "+{l} agility for {l} turn(s). Dodging is for smart cowards.",
    cr_ojo: "Sight elixir", cr_ojo_d: "+{l} perception for {l} turn(s). Seeing is believing, believing is suffering.",
    cr_cura: "Healing potion", cr_cura_d: "Heals {h} health at once. Tastes of forest and bad decisions.",
    cr_antidoto: "Antidote", cr_antidoto_d: "Cancels the next {l} poison(s). Spiders take it personally.",
    cr_dur: "Durability: usable in {n} chapters", cr_dur1: "Durability: usable in 1 chapter", cr_dur_left: "Durability: usable in {n} more chapters", cr_dur_left1: "Durability: usable in 1 more chapter", cr_lvl: "Level {n}",
    cr_reserve: "RESERVE", cr_reserve_d: "Whatever you craft lands here. Equip it to a unit from its card.", cr_reserve_empty: "Reserve is empty.",
    cr_craft: "Craft", cr_toss: "Discard", cr_equip: "Equip", cr_unequip: "Back to the reserve",
    cr_full_t: "Reserve full", cr_full_d: "Nothing else fits. What do you discard?", cr_full_new: "Discard the new one", cr_full_nomake: "Don't craft (costs nothing)",
    cr_gems: "GEMS", cr_gems_d: "Smelt them from resources. Talismans ask for gems of each colour.", cr_gem_yield: "Each smelt gives {n} gem(s).", cr_melt: "Smelt", cr_have: "You have {n}",
    cr_gem_rubi: "Ruby", cr_gem_zafiro: "Sapphire", cr_gem_esmeralda: "Emerald", cr_gem_amatista: "Amethyst", cr_gem_topacio: "Topaz",
    cr_h_perp: "PERPETUAL TALISMANS", cr_h_perp_d: "They always work, on every chapter. The only thing in camp that gives global perks.", cr_h_slot: "SLOT TALISMANS", cr_h_slot_d: "Equip them before playing. They last forever.",
    cr_bolsa: "Camp bag", cr_bolsa_d: "One more reserve slot per level (up to 3). More room for the junk.",
    cr_pot_get: "Potion in the backpack", cr_pot_drunk: "+{l} {s}",
    cr_wk: "Gear", cr_stat_gnomo: "Gnomes", cr_stat_descanso: "Rest", cr_stat_cura: "Healing", cr_stat_antidoto: "Antidote",
    cmp_up_turnos: "Hourglass Charm", cmp_up_prorroga: "Extension charm", cmp_up_prov: "Provisions Talisman", cmp_up_vision: "Enchanted spyglass", cmp_up_recolector: "Long-arms ring",
    cmp_up_botin: "Bottomless pendant", cmp_up_seguro: "Safety net charm", cmp_up_pop: "Recruits' banner", cmp_up_cazador: "Hunter's medal",
    cmp_up_bolsa: "Camp bag", cmp_up_bolsa_d: "One more reserve slot per level (up to 3). More room for the junk.",
  };
  Object.assign(STRINGS.es, es);
  Object.assign(STRINGS.en, en);
})();

// Un icono para que el objeto "poción" no rompa ningún sitio que lea ITEM_TYPES (tienda, habilidades). En la mochila se pinta con Phosphor.
if (typeof ITEM_TYPES !== "undefined" && !ITEM_TYPES.cpot) {
  ITEM_TYPES.cpot = { name: "Poción", iconUrl: "assets/iconos/campamento/pot_cura.webp" };
  if (typeof ITEM_DESCRIPTIONS !== "undefined") ITEM_DESCRIPTIONS.cpot = "Una poción de Alquimia. Dásela a una unidad.";
}

const CampaignCraft = {
  DEFS: CRAFT_DEFS, GEMS: CRAFT_GEMS, GEM_IDS: CRAFT_GEM_IDS, TAL: CRAFT_TAL, PERPETUAL: CRAFT_PERPETUAL,
  t(k, v) { return I18N.t(k, v); },
  _up() { return (Campaign.s && Campaign.s.up) || {}; },
  // Icono de un objeto/poción/gema: sprite propio si lo tiene; si no, el glifo de Phosphor.
  ic(d, cls) { return d.img ? `<img class="cr-ic${cls ? " " + cls : ""}" src="${d.img}" alt="" draggable="false">` : `<i class="ph-fill ${d.icon || "ph-diamond"}"></i>`; },
  preloadList() { return CRAFT_DEFS.map((d) => d.img).concat(CRAFT_GEMS.map((g) => g.img)).concat(CraftTalImgs).filter(Boolean); },
  def(id) { return CRAFT_DEFS.find((d) => d.id === id) || null; },
  byCode(c) { return CRAFT_DEFS.find((d) => d.code === c) || null; },
  name(d) { return this.t("cr_" + d.id); },
  mag(l) { return CRAFT_MAG(l); },
  durTxt(n, left) { return this.t("cr_dur" + (left ? "_left" : "") + (n === 1 ? "1" : ""), { n }); },
  uses(l) { return Math.max(1, l); },
  // Coste de fabricar `d` con el taller en nivel `l`.
  cost(d, l) { const k = CRAFT_SCALE[Math.max(1, Math.min(5, l)) - 1], o = {}; Object.keys(d.cost).forEach((r) => { o[r] = Math.max(1, Math.ceil(d.cost[r] * k)); }); return o; },
  // Texto de lo que hace un objeto de nivel l (la poción muestra su efecto, el equipo su potencia).
  desc(d, l) {
    const m = CRAFT_MAG(l);
    const v = { m, l, p: Math.min(75, 15 * l), h: 3 * l + 2 };
    let o = this.t("cr_" + d.id + "_d", v);
    Object.keys(v).forEach((k) => { o = o.split("{" + k + "}").join(v[k]); }); // I18N solo sustituye la primera aparición
    return o;
  },
  statLine(d, l) { return d.kind === "gear" && ["fuerza", "movimiento", "agilidad", "percepcion", "aguante"].includes(d.stat) ? `+${CRAFT_MAG(l)} ${this.t("cc_stat_" + d.stat)}` : ""; },

  // ---------- Gemas (2 dígitos por color) ----------
  gem(k) { const i = CRAFT_GEM_IDS.indexOf(k); return Math.floor((this._up().gm || 0) / Math.pow(100, i)) % 100; },
  addGem(k, n) {
    const i = CRAFT_GEM_IDS.indexOf(k); if (i < 0) return; const u = this._up(), cur = this.gem(k), nw = Math.max(0, Math.min(99, cur + n));
    u.gm = (u.gm || 0) + (nw - cur) * Math.pow(100, i); if (!u.gm) delete u.gm;
  },
  gemYield(jl) { return 1 + Math.floor((Math.max(1, jl) - 1) / 2); }, // 1,1,2,2,3 por fundición
  melt(k) {
    const g = CRAFT_GEMS.find((x) => x.id === k), jl = CampaignCamp.lv("joyeria"); if (!g || jl < 1 || this.gem(k) >= 99 || !CampaignCamp._paid(g.cost)) return;
    this.addGem(k, this.gemYield(jl)); CampaignCamp._done("buy");
  },

  // ---------- Entradas (código·nivel·usos) y su empaquetado ----------
  _eStr(e) { return e ? String(e.c).padStart(2, "0") + Math.min(9, e.l) + Math.min(9, e.u) : "0000"; },
  _eParse(s) { const c = +s.slice(0, 2); return c ? { c, l: +s[2] || 1, u: +s[3] || 1 } : null; },
  // Lista → número con un "1" delante (3 objetos por número).
  _packList(list) { if (!list.some(Boolean)) return 0; return Number("1" + [0, 1, 2].map((i) => this._eStr(list[i])).join("")); },
  _unpackList(n) { if (!n) return [null, null, null]; const s = String(n).slice(1).padEnd(12, "0"); return [0, 1, 2].map((i) => this._eParse(s.slice(i * 4, i * 4 + 4))); },
  make(d, l) { return { c: d.code, l, u: d.kind === "gear" ? this.uses(l) : 1 }; },

  // ---------- Reserva ----------
  reserveMax() { return CRAFT_BASE_SLOTS + Math.min(CRAFT_BAG_MAX, Campaign.upLevel("bolsa")); },
  reserve() { const u = this._up(); return this._unpackList(u.rv0).concat(this._unpackList(u.rv1)).filter(Boolean); },
  _saveReserve(list) {
    const u = this._up(), l = list.slice(0, 6), a = this._packList(l.slice(0, 3)), b = this._packList(l.slice(3, 6));
    if (a) u.rv0 = a; else delete u.rv0; if (b) u.rv1 = b; else delete u.rv1;
  },
  reserveFull() { return this.reserve().length >= this.reserveMax(); },
  // Mete un objeto en la reserva; si está llena pregunta qué tirar y llama a `done(ok)` al terminar.
  stash(entry, done, opt) {
    const list = this.reserve();
    if (list.length < this.reserveMax()) { list.push(entry); this._saveReserve(list); if (done) done(true); return; }
    this._askFull(entry, (ix) => {
      if (ix === -2) { if (done) done(false); return; }            // cancelar: nada cambia
      if (ix === -1) { if (done) done(true, true); return; }       // se tira lo nuevo
      list.splice(ix, 1); list.push(entry); this._saveReserve(list); if (done) done(true);
    }, opt || {});
  },
  discard(i) { const list = this.reserve(); if (i < 0 || i >= list.length) return; list.splice(i, 1); this._saveReserve(list); CampaignCamp._done("back"); },
  craft(id) {
    const d = this.def(id), l = CampaignCamp.lv(d && d.st); if (!d || l < 1) return;
    const cost = this.cost(d, l); if (!Campaign.canPay(cost)) { if (typeof SFX !== "undefined" && SFX.dropFail) SFX.dropFail(); return; }
    this.stash(this.make(d, l), (ok, tossed) => {
      if (!ok) return;
      Campaign.pay(cost); CampaignCamp._done("buy");
    }, { noMake: true });
  },
  // Pequeño diálogo propio: reserva llena.
  _askFull(entry, cb, opt) {
    document.querySelectorAll(".cc-modal").forEach((e) => e.remove());
    const list = this.reserve(), t = (k, v) => this.t(k, v), row = (e, i) => { const d = this.byCode(e.c); return `<button type="button" class="cc-pk" data-ix="${i}">${this.ic(d)}<span>${this.name(d)} · ${t("cr_lvl", { n: e.l })}${d.kind === "gear" ? " · " + this.durTxt(e.u, true) : ""}</span></button>`; };
    const nd = this.byCode(entry.c), m = document.createElement("div");
    m.className = "cc-modal";
    m.innerHTML = `<div class="cc-modal__box"><h4 class="cc-h"><i class="ph-fill ph-warning"></i> ${t("cr_full_t")}</h4><p class="cc-note">${t("cr_full_d")}</p><div class="cc-picks cc-picks--col">${list.map(row).join("")}</div>`
      + `<div class="cc-modal__new">${this.ic(nd)}<span>${this.name(nd)} · ${t("cr_lvl", { n: entry.l })}</span></div>`
      + `<div class="cc-modal__btns"><button type="button" class="camp-up__buy" data-ix="-1"><i class="ph-fill ph-trash"></i> ${t("cr_full_new")}</button>${opt.noMake ? `<button type="button" class="camp-up__buy" data-ix="-2"><i class="ph-fill ph-x"></i> ${t("cr_full_nomake")}</button>` : ""}</div></div>`;
    document.body.appendChild(m);
    const fin = (ix) => { m.remove(); if (typeof SFX !== "undefined" && SFX.click) SFX.click(); cb(ix); };
    m.querySelectorAll("[data-ix]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); fin(+b.dataset.ix); }));
    m.addEventListener("click", (ev) => { if (ev.target === m) { if (opt.noMake) fin(-2); } });
  },

  // ---------- Unidades: equipar desde la reserva / guardar en la reserva ----------
  // La plantilla guarda `item` ({c,l,u}) por unidad; Camp lo empaqueta en ui0/ui1 a través de estos dos métodos.
  packUnitItems(roster) { const u = this._up(), it = roster.map((r) => r.item || null); const a = this._packList(it.slice(0, 3)), b = this._packList(it.slice(3, 5)); if (a) u.ui0 = a; else delete u.ui0; if (b) u.ui1 = b; else delete u.ui1; },
  unpackUnitItems() { const u = this._up(); return this._unpackList(u.ui0).concat(this._unpackList(u.ui1)).slice(0, 5); },
  equip(i, ri) {
    const list = CampaignCamp.campUnits(), r = list[i], res = this.reserve(), e = res[ri]; if (!r || !e) return;
    const old = r.item || null; res.splice(ri, 1); if (old) res.push(old);
    this._saveReserve(res); CampaignCamp._commit(i, { item: e }); CampaignCamp._done("click");
  },
  unequip(i) {
    const list = CampaignCamp.campUnits(), r = list[i]; if (!r || !r.item) return;
    this.stash(r.item, (ok, tossed) => { if (!ok) return; CampaignCamp._commit(i, { item: null }); CampaignCamp._done("back"); }, { noMake: true });
  },

  // ---------- En la partida ----------
  // Al salir la unidad: aplica su equipo (o lleva su poción a la mochila).
  applyToUnit(u, e) {
    const d = e && this.byCode(e.c); if (!d) return;
    if (d.kind === "pot") {
      if (typeof Backpack !== "undefined" && Backpack.hasFreeSlot && Backpack.hasFreeSlot()) { Backpack.inventory.push({ uid: Backpack._nextUid++, itemId: "cpot", potId: d.id, lvl: e.l }); if (Backpack.pop) Backpack.pop(); return "taken"; }
      return "kept"; // sin hueco: se queda con la unidad para el siguiente nivel
    }
    const m = CRAFT_MAG(e.l);
    u.gearCode = d.code;
    if (d.all) (this._squad = this._squad || []).push({ d, e }); // efecto para TODA la escuadra (ver applySquad) u.gearLv = e.l; u.gearDur = e.u;
    if (d.all) { /* lo reparte applySquad */ }
    else if (["fuerza", "movimiento", "agilidad", "percepcion"].includes(d.stat)) u.gearStats = { [d.stat]: m };
    else if (d.stat === "esnorquel") u.snorkel = m;
    else if (d.stat === "plomo") u.leadBoots = m;
    else if (d.stat === "pinchos") u.spikes = m;
    else if (d.stat === "aguante") { u.gearHp = m; u.maxHp += m; u.hp += m; if (Units.updateHpBar) Units.updateHpBar(u); }
  },
  // Objetos "de escuadra": quien los lleva los gasta, pero el efecto es para todas las unidades que salen.
  applySquad(units) {
    const sq = this._squad || []; this._squad = [];
    sq.forEach(({ d, e }) => {
      const m = CRAFT_MAG(e.l);
      units.forEach((u) => {
        if (d.stat === "gnomo") u.padded = Math.max(u.padded || 0, m);
        else if (d.stat === "descanso") u.sleepPct = Math.min(75, (u.sleepPct || 0) + 15 * e.l);
        else { u.gearStats = u.gearStats || {}; u.gearStats[d.stat] = (u.gearStats[d.stat] || 0) + m; }
      });
    });
  },
  paddedBonus() { if (typeof Units === "undefined" || !Campaign.active) return 0; return Units.list.reduce((a, u) => (u.team === "player" && u.hp > 0 && u.padded ? Math.max(a, u.padded) : a), 0); },
  // Casco esnórquel: si la unidad acaba en el agua, gasta una carga y se salva (devuelve true).
  snorkelSaves(u) { if (!u || !(u.snorkel > 0)) return false; u.snorkel--; return true; },
  gearBonus(u, stat) { return (u && u.gearStats && u.gearStats[stat]) || 0; },
  potBonus(u, stat) {
    if (!u || !u.pots || !u.pots.length) return 0; const round = (typeof Turns !== "undefined" && Turns.roundNumber) || 1;
    return u.pots.reduce((a, p) => (p.stat === stat && round <= p.until ? a + p.mag : a), 0);
  },
  // Beber una poción de la mochila sobre una unidad.
  drink(target, entry) {
    const d = this.def(entry.potId), l = entry.lvl || 1; if (!d || !target) return;
    const round = (typeof Turns !== "undefined" && Turns.roundNumber) || 1;
    let txt = "";
    if (d.stat === "cura") { const h = 3 * l + 2; target.hp = Math.min(target.maxHp, target.hp + h); if (Units.updateHpBar) Units.updateHpBar(target); txt = `+${h}`; }
    else if (d.stat === "antidoto") { target.antidote = (target.antidote || 0) + l; txt = "x" + l; }
    else { target.pots = target.pots || []; target.pots.push({ stat: d.stat, mag: l, until: round + l - 1 }); txt = `+${l} ${this.t("cc_stat_" + d.stat)}`; }
    if (typeof UnitXP !== "undefined" && UnitXP._paint) UnitXP._paint(target);
    if (typeof SFX !== "undefined" && SFX.itemEaten) SFX.itemEaten();
    try { Units.spawnFloatingText(target, txt, { className: "dmg-popup popup--good" }); } catch (e2) {}
  },
  // Lo que no se bebió vuelve a la reserva al extraer (si cabe).
  returnPotions() {
    if (typeof Backpack === "undefined") return;
    const left = Backpack.inventory.filter((it) => it.itemId === "cpot"); if (!left.length) return;
    const list = this.reserve(); left.forEach((it) => { const d = this.def(it.potId); if (d && list.length < this.reserveMax()) list.push({ c: d.code, l: it.lvl || 1, u: 1 }); });
    this._saveReserve(list); Backpack.inventory = Backpack.inventory.filter((it) => it.itemId !== "cpot");
  },
  // Mochila: icono y descripción de una poción.
  slotHtml(it) { const d = this.def(it.potId); return d ? `<span class="backpack-slot__icon backpack-slot__pot">${this.ic(d)}</span><span class="shop-slot__price"><span class="shop-slot__price__num">${it.lvl}</span></span>` : ""; },
  slotName(it) { const d = this.def(it.potId); return d ? this.name(d) : "Poción"; },
  slotDesc(it) { const d = this.def(it.potId); return d ? this.desc(d, it.lvl || 1) : ""; },
  // Al cargar el progreso: lo antiguo (pociones y objetos sueltos del sistema anterior) se descarta.
  migrate(up) { delete up.pot; delete up.gi; },
};
