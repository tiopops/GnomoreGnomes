/* Gnomore Gnomes — EL CAMPAMENTO de campaña (pestaña CAMPAMENTO).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Las 4 profesiones (Fogata, Forja, Sastrería, Alquimia): se construyen y suben de nivel con recursos.
       TODAS las mejoras de campaña viven dentro de una profesión (ya no hay pestaña "Mejoras"): el nivel N de una
       mejora pide su profesión en nivel N (las de 4-5 niveles se reparten entre 1-3).
     - Los materiales de botín (lana, seda, hierba, colmillo) y sus ratios de drop por tipo de enemigo.
     - La plantilla que persiste entre fases: las unidades que extraes viven en el campamento con su vida y su experiencia.
     - Las pociones (duran unos turnos al empezar la fase) y el saco de dormir (descanso tras cada fase).
     - La escena (fogata en el centro, unidades alrededor, profesiones en el suelo) y su panel lateral / hoja inferior.
   Guardado: SIN campos nuevos en la base de datos. Todo vive dentro del mapa `up` de Campaign.s (máx. 40 claves, solo números):
     st_<puesto> = nivel, m_<material> = cantidad, pot = pociones empaquetadas (1 dígito por poción), r0..r5 = plantilla.
   js/campaign.js, js/unitxp.js y el motor solo llaman a los ganchos de aquí, protegidos con `typeof CampaignCamp`. */

const CAMP_IMG = {
  fogata: "assets/campana/campamento/fogata.webp", forja: "assets/campana/campamento/forja.webp", joyeria: "assets/campana/campamento/joyeria.webp",
  sastreria: "assets/campana/campamento/sastreria.webp", alquimia: "assets/campana/campamento/alquimia.webp",
};
const CAMP_ORDER = ["fogata", "forja", "joyeria", "sastreria", "alquimia"];
const CAMP_MAXLV = 5;
// Subir un puesto cuesta (base de cada puesto) x un factor que crece con el nivel: dos primeros niveles baratos para enganchar, los últimos son una meta.
const CAMP_UPG = { 2: 1, 3: 2.2, 4: 3.8, 5: 6 };
const campUp = (base) => [null].concat([2, 3, 4, 5].map((n) => { const o = {}; Object.keys(base).forEach((k) => { o[k] = Math.max(1, Math.ceil(base[k] * CAMP_UPG[n])); }); return o; }));
const CAMP_STATIONS = {
  fogata: { icon: "ph-campfire", max: CAMP_MAXLV, build: null, up: campUp({ madera: 10, roca: 6 }) },
  forja: { icon: "ph-hammer", max: CAMP_MAXLV, build: { roca: 8, metal: 2 }, up: campUp({ roca: 12, metal: 4, colmillo: 3 }) },
  sastreria: { icon: "ph-scissors", max: CAMP_MAXLV, build: { madera: 10, lana: 6 }, up: campUp({ madera: 12, lana: 10, seda: 1 }) },
  joyeria: { icon: "ph-diamond", max: CAMP_MAXLV, build: { roca: 10, metal: 4, colmillo: 3 }, up: campUp({ roca: 12, metal: 5, colmillo: 4, seda: 1 }) },
  alquimia: { icon: "ph-flask", max: CAMP_MAXLV, build: { madera: 8, roca: 6, hierba: 6 }, up: campUp({ madera: 10, roca: 8, hierba: 10, seda: 1 }) },
};
// Mejoras globales (ids de CAMPAIGN_UPGRADES): SOLO viven en la Joyería, como talismanes perpetuos. El resto de puestos fabrica objetos (js/campaign-craft.js).
const CAMP_ITEMS = { fogata: [], forja: [], sastreria: ["bolsa"], alquimia: [], joyeria: ["turnos", "prorroga", "prov", "vision", "recolector", "botin", "seguro", "pop", "cazador"] };
// Joyería: el nivel N de un talismán pide Joyería de nivel N (los de más de 5 niveles se reparten).
const campReq = (n, max) => (max <= CAMP_MAXLV ? n : Math.ceil(n * CAMP_MAXLV / max));

// Botín: cada enemigo suelta cada material con su probabilidad. [prob, mín, máx]
const CAMP_DROPS = [
  { id: "neutral", icon: "ph-skull", t: { madera: [.35, 1, 2], lana: [.4, 1, 2], hierba: [.3, 1, 2], colmillo: [.12, 1, 1], seda: [.04, 1, 1] } },
  { id: "jabato", icon: "ph-paw-print", t: { madera: [.3, 1, 2], lana: [.7, 1, 3], hierba: [.3, 1, 2], colmillo: [.6, 1, 2], seda: [.04, 1, 1] } },
  { id: "arana", icon: "ph-bug", t: { madera: [.3, 1, 2], lana: [.2, 1, 1], hierba: [.3, 1, 2], colmillo: [.1, 1, 1], seda: [.65, 1, 2] } },
  { id: "camp", icon: "ph-tent", t: { roca: [.5, 1, 3], lana: [.6, 2, 3], hierba: [.45, 1, 3], colmillo: [.3, 1, 2], seda: [.1, 1, 1] } },
  { id: "boss", icon: "ph-crown", t: { metal: [.8, 2, 4], colmillo: [.9, 2, 4], seda: [.65, 1, 3], lana: [.7, 3, 5], hierba: [.5, 2, 4] } },
];
const CAMP_TOMB_IMG = "assets/campana/campamento/tumba.png";
const CAMP_ROSTER_MAX = 5; // máximo de unidades en la plantilla
// Razas y unidades que se pueden desbloquear y contratar desde la Fogata.
const CAMP_START_UNITS = ["hombre_arbol", "surcabosques"]; // las que tienes desde el primer nivel; el resto se desbloquea pagando
const CAMP_RACE_WORLD = { mushboom_forest: 1, colinas_rockntroll: 2, equipo_surcanubes: 3, equipo_enmurallado: 4 }; // mundo de la campaña donde se abre cada raza
const CAMP_HIRE_RACES = ["mushboom_forest", "colinas_rockntroll", "equipo_enmurallado", "equipo_surcanubes"];

(function registerCampStrings() {
  const es = {
    cmp_tab_camp: "CAMPAMENTO", cc_back: "Volver", cc_go: "JUGAR", cc_close: "Cerrar", cc_sum_t: "{a}/{b} talismanes", cc_sum_p: "{a}/{b} pociones", cc_sum_h: "{n} herida(s)",
    cc_fogata: "Fogata", cc_forja: "Forja", cc_sastreria: "Sastrería", cc_alquimia: "Alquimia",
    cc_fogata_d: "El corazón del campamento: la plantilla, las curas y los nuevos reclutas.", cc_forja_d: "Garrotes y corazas: objetos para tus unidades.", cc_sastreria_d: "Capas, fajines, sacos de dormir y ropa acolchada.", cc_alquimia_d: "Pociones: las llevas en la mochila y las bebes cuando quieras.",
    cc_unbuilt: "Sin construir", cc_build: "Construir", cc_build_t: "Construir {n}", cc_build_d: "Se levanta en un momento y siempre estará en tu campamento.", cc_build_p: "Construye este puesto con recursos para empezar a usarlo.",
    cc_up_t: "Mejorar {n} a nivel {l}", cc_up_fogata: "Niveles impares: +1 de población y de plantilla. Niveles pares: curas un 25 % más baratas.", cc_up_forja: "Sus objetos salen más potentes y duran más capítulos.", cc_up_sastreria: "Sus prendas salen más potentes y duran más capítulos.", cc_up_alquimia: "Sus pociones salen más potentes y duran más turnos.", cc_up_joyeria: "Más gemas por fundición, más ranuras y talismanes de nivel más alto.", cc_h_forja: "ARMAS Y ARMADURAS", cc_h_sastreria: "PRENDAS", cc_h_alquimia: "POCIONES", cc_h_bag: "BOLSA DE CAMPAMENTO", cc_up: "Mejorar", cc_get: "Conseguir", cc_max: "MÁX.",
    cc_need: "Sube {n} a nivel {l}", cc_next: "Siguiente",
    
    cc_slots: "Equipas hasta {n} talismanes. Sube la joyería para llevar más.", cc_free: "Libre", cc_slot_lock: "Joyería nivel {n}", cc_remove: "quitar",
    
    cc_unit: "Unidad", cc_lv: "Nv {n}", cc_hp: "Vida {a}/{b}", cc_heal_h: "Se cura junto a la fogata. Una madera por punto de vida.", cc_full: "En plena forma.", cc_heal: "Curar",
    cc_unit_pick: "Elige algo de la reserva.",
    
    cc_recruit: "Recluta", cc_recruit_d: "Aún no tienes plantilla: saldrás con un recluta. Los que extraigas con vida se quedan aquí.",
    cc_stats: "ESTADÍSTICAS", cc_xp: "EXPERIENCIA",
    cc_drop_boss: "Jefe", cc_drop_neutral: "Bichos sueltos", cc_drop_camp: "Poblado enemigo", cc_per: "por baja", cc_common: "Común", cc_unc: "Poco común", cc_rare: "Raro", cc_map_src: "Se recoge de las fuentes del mapa y se extrae al terminar el nivel.",
    cc_res_madera: "Madera", cc_res_roca: "Roca", cc_res_metal: "Metal", cc_res_lana: "Retal de lana", cc_res_seda: "Seda de araña", cc_res_hierba: "Fibraespora", cc_res_colmillo: "Colmillo", cc_res_pts: "Puntos",
    
    
    cc_stat_aguante: "Aguante", cc_stat_movimiento: "Movimiento", cc_stat_fuerza: "Fuerza", cc_stat_agilidad: "Agilidad", cc_stat_percepcion: "Percepción",
    
    
    cc_joyeria: "Joyería", cc_joyeria_d: "Gemas y talismanes: lo único que da ventajas para siempre.", cc_up_j: "Más ranuras de talismán y joyas más potentes.", cc_h_hire: "RECLUTAR", cc_hire_d: "Desbloquea unidades de otras razas y contrátalas. Como máximo, 5 en tu plantilla.", cc_world_gate: "Se abre al superar el primer nivel del mundo {w}.", cc_world_soon: "Mundo {w}: aún por descubrir.", cc_hire: "Contratar", cc_unlock: "Desbloquear", cc_race_mushboom_forest: "Bosque de Setas", cc_race_colinas_rockntroll: "Colinas Rock'n'Troll", cc_race_equipo_enmurallado: "Equipo Enmurallado", cc_race_equipo_surcanubes: "Equipo Surcanubes",
    cc_dismiss: "Despedir", cc_dis_t: "¿Despedir a {n}?", cc_dis_ok: "Se va con lo puesto y sin rencores (los suyos, al menos). No vuelve.", cc_dis_res: "Su objeto ({o}) pasa a la reserva.", cc_dis_lost: "La reserva está llena: su objeto ({o}) se perderá para siempre. ¿Seguro?", cc_dis_go: "Despedir", cc_dis_no: "Cancelar",
    cc_unit_item: "OBJETO", cc_item_none: "Sin objeto equipado", cc_item_swap: "Cambiar por:", cc_item_empty: "Fabrica algo en la Forja, la Sastrería o la Alquimia y equípalo desde aquí.",
    
    cc_loot_mats: "Materiales", cc_roster_lost: "Tu plantilla se ha perdido con la caída.", cc_roster_kept: "Tu plantilla descansa en el campamento.",
  };
  const en = {
    cmp_tab_camp: "CAMP", cc_back: "Back", cc_go: "PLAY", cc_close: "Close", cc_sum_t: "{a}/{b} talismans", cc_sum_p: "{a}/{b} potions", cc_sum_h: "{n} wounded",
    cc_fogata: "Campfire", cc_forja: "Forge", cc_sastreria: "Tailor", cc_alquimia: "Alchemy",
    cc_fogata_d: "The heart of the camp: the roster, healing and new recruits.", cc_forja_d: "Clubs and cuirasses: items for your units.", cc_sastreria_d: "Capes, sashes, sleeping bags and padded clothes.", cc_alquimia_d: "Potions: carried in the backpack and drunk whenever you want.",
    cc_unbuilt: "Not built", cc_build: "Build", cc_build_t: "Build {n}", cc_build_d: "It goes up in a moment and will always be in your camp.", cc_build_p: "Build this station with resources to start using it.",
    cc_up_t: "Upgrade {n} to level {l}", cc_up_fogata: "Odd levels: +1 population and roster room. Even levels: healing 25% cheaper.", cc_up_forja: "Its items come out stronger and last more chapters.", cc_up_sastreria: "Its garments come out stronger and last more chapters.", cc_up_alquimia: "Its potions come out stronger and last more turns.", cc_up_joyeria: "More gems per smelt, more slots and higher-level talismans.", cc_h_forja: "WEAPONS AND ARMOR", cc_h_sastreria: "GARMENTS", cc_h_alquimia: "POTIONS", cc_h_bag: "CAMP BAG", cc_up: "Upgrade", cc_get: "Get", cc_max: "MAX",
    cc_need: "Raise {n} to level {l}", cc_next: "Next",
    
    cc_slots: "You equip up to {n} talismans. Upgrade the jewelry to carry more.", cc_free: "Free", cc_slot_lock: "Jewelry level {n}", cc_remove: "remove",
    
    cc_unit: "Unit", cc_lv: "Lv {n}", cc_hp: "Health {a}/{b}", cc_heal_h: "Heals by the campfire. One wood per health point.", cc_full: "In top shape.", cc_heal: "Heal",
    cc_unit_pick: "Pick something from the reserve.",
    
    cc_recruit: "Recruit", cc_recruit_d: "You have no roster yet: you will go in with a recruit. Units you extract alive stay here.",
    cc_stats: "STATS", cc_xp: "EXPERIENCE",
    cc_drop_boss: "Boss", cc_drop_neutral: "Loose critters", cc_drop_camp: "Enemy village", cc_per: "per kill", cc_common: "Common", cc_unc: "Uncommon", cc_rare: "Rare", cc_map_src: "Collected from map sources and extracted when the level ends.",
    cc_res_madera: "Wood", cc_res_roca: "Rock", cc_res_metal: "Metal", cc_res_lana: "Wool scrap", cc_res_seda: "Spider silk", cc_res_hierba: "Sporefiber", cc_res_colmillo: "Fang", cc_res_pts: "Points",
    
    
    cc_stat_aguante: "Toughness", cc_stat_movimiento: "Movement", cc_stat_fuerza: "Strength", cc_stat_agilidad: "Agility", cc_stat_percepcion: "Perception",
    
    
    
    cc_dismiss: "Dismiss", cc_dis_t: "Dismiss {n}?", cc_dis_ok: "They leave with the clothes on their back and no hard feelings (theirs, at least). They won't be back.", cc_dis_res: "Their item ({o}) goes to the reserve.", cc_dis_lost: "The reserve is full: their item ({o}) will be lost forever. Are you sure?", cc_dis_go: "Dismiss", cc_dis_no: "Cancel",
    cc_unit_item: "ITEM", cc_item_none: "No item equipped", cc_item_swap: "Swap for:", cc_item_empty: "Craft something at the Forge, Tailor or Alchemy and equip it from here.",
    cc_world_gate: "Unlocks after beating the first level of world {w}.", cc_world_soon: "World {w}: yet to be discovered.", cc_joyeria: "Jewelry", cc_joyeria_d: "Gems and talismans: the only thing that gives perks forever.", cc_up_j: "More talisman slots and stronger jewels.", cc_h_hire: "RECRUIT", cc_hire_d: "Unlock units from other races and hire them. 5 in your roster at most.", cc_hire: "Hire", cc_unlock: "Unlock", cc_race_mushboom_forest: "Mushboom Forest", cc_race_colinas_rockntroll: "Rock'n'Troll Hills", cc_race_equipo_enmurallado: "Walled Team", cc_race_equipo_surcanubes: "Skyclouds Team",
    cc_loot_mats: "Materials", cc_roster_lost: "Your roster was lost with the fall.", cc_roster_kept: "Your roster rests at the camp.",
  };
  Object.assign(STRINGS.es, es);
  Object.assign(STRINGS.en, en);
})();

const CampaignCamp = {
  sel: null,           // puesto o unidad abierta en el panel ("fogata", "forja"... o "u0".."u5")
  _scroll: 0,
  t(k, v) { return I18N.t(k, v); },
  _up() { return (Campaign.s && Campaign.s.up) || {}; },

  // ---------- Estado ----------
  mat(k) { return this._up()["m_" + k] || 0; },
  addMat(k, n) { if (!n) return; const u = this._up(); u["m_" + k] = Math.max(0, (u["m_" + k] || 0) + n); if (!u["m_" + k]) delete u["m_" + k]; },
  itemDef(id) { return CAMPAIGN_UPGRADES.find((u) => u.id === id); },
  itemSt(id) { return CAMP_ORDER.find((st) => CAMP_ITEMS[st].includes(id)); },
  // Nivel de una profesión: el comprado, y como mínimo el que ya exigen las mejoras que tuvieras de antes.
  roman(n) { return ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n] || String(n); },
  lv(st) { return Math.min(CAMP_MAXLV, Math.max(st === "fogata" ? 1 : 0, this._up()["st_" + st] || 0)); },
  slots() { return Math.min(4, 1 + Math.max(1, this.lv("joyeria"))); }, // la Joyería decide cuántos talismanes de ranura llevas (2 a 4)
  rosterMax() { return Math.min(CAMP_ROSTER_MAX, CAMPAIGN_BASE_POP + Campaign.fogataPop()); }, // la Fogata decide cuántos caben en la plantilla
  healCost(hurt) { return Math.max(1, Math.ceil(hurt * [1, .7, .7, .45, .45][this.lv("fogata") - 1])); }, // y lo barato que sale curarlos

  // ---------- Objetos de la plantilla (los fabrica js/campaign-craft.js) ----------
  // Fila "objeto equipado" para la ficha de unidad durante la partida (js/unitinfo.js).
  itemRow(u) {
    if (!u || u.team !== "player" || !Campaign.active) return "";
    const t = (k, v) => this.t(k, v), C = CampaignCraft, row = (ic, n, d) => `<div class="cc-item cc-item--game"><span class="cc-item__ic${ic.startsWith("<") ? " cc-item__ic--img" : ""}">${ic.startsWith("<") ? ic : `<i class="ph-fill ${ic}"></i>`}</span><div class="cc-item__tx"><b>${n}</b><small>${d}</small></div></div>`;
    let h = "";
    const g = u.gearCode && C.byCode(u.gearCode);
    if (g) h += row(C.ic(g), C.name(g), C.desc(g, u.gearLv || 1) + " · " + C.durTxt(u.gearDur || 1, true));
    if (u.antidote > 0) { const d = C.def("antidoto"); h += row(C.ic(d), C.name(d), C.desc(d, u.antidote)); }
    const round = (typeof Turns !== "undefined" && Turns.roundNumber) || 1;
    (u.pots || []).filter((p) => round <= p.until).forEach((p) => { const d = C.def({ fuerza: "furia", movimiento: "vigor", agilidad: "reflejos", percepcion: "ojo" }[p.stat]); if (d) h += row(C.ic(d), C.name(d), C.desc(d, p.mag)); });
    return h;
  },
  gearBonus(unit, stat) { return CampaignCraft.gearBonus(unit, stat); },
  potBonus(unit, stat) { return CampaignCraft.potBonus(unit, stat); },
  _types() { return Object.keys(UNIT_TYPES).filter((k) => UNIT_TYPES[k].raceId === "mushboom_forest"); },
  _allTypes() { return Object.keys(UNIT_TYPES).filter((k) => CAMP_HIRE_RACES.includes(UNIT_TYPES[k].raceId)); },
  _basic() { const ts = this._types(); ts.sort((a, b) => Units.recruitPriceFor(a) - Units.recruitPriceFor(b)); return ts[0]; },
  _maxHp(typeId, xh) { return UNIT_TYPES[typeId].aguante + Campaign.upLevel("armadura") + (xh || 0); },
  // r<i> = 2 | tipo(2) | herido(2) | xp(2) | 5 stats (1 cada una) | vida extra por nivel(1)  (el objeto de cada unidad vive en ui0/ui1, ver CampaignCraft)
  // Formatos antiguos (empiezan por 1 y llevan la poción dentro): se leen sin objeto.
  _enc(u) {
    return Number("2" + String(this._allTypes().indexOf(u.t)).padStart(2, "0") + String(Math.min(99, u.hurt)).padStart(2, "0") + String(Math.min(99, u.xp)).padStart(2, "0") + u.st.map((n) => Math.min(9, n)).join("") + String(Math.min(9, u.xh)));
  },
  _dec(n) {
    const s = String(n), L = s.length, all = this._allTypes();
    let ti, o = 0;
    if (s[0] === "2" && L === 13) ti = +s.slice(1, 3);
    else if (L === 13) { ti = +s[1]; o = -1; } else if (L === 14 || L === 16) ti = +s.slice(1, 3); else return null;
    const t = all[ti]; if (!t) return null;
    const hurt = +s.slice(3 + o, 5 + o), xp = +s.slice(5 + o, 7 + o), st = s.slice(7 + o, 12 + o).split("").map(Number), xh = +s[12 + o];
    return { t, hurt, xp, st, xh, item: null };
  },
  roster() {
    const out = [], u = this._up(), its = CampaignCraft.unpackUnitItems();
    for (let i = 0; i < CAMP_ROSTER_MAX; i++) { const r = u["r" + i] ? this._dec(u["r" + i]) : null; if (r) { r.item = its[out.length] || null; out.push(r); } }
    return out;
  },
  _saveRoster(list) {
    const u = this._up(), grew = list.length - this.roster().length; // quien se recluta ocupa antes el sitio de una tumba (la más antigua primero)
    if (grew > 0) { const tb = this.tombs(); if (tb.length) this._saveTombs(tb.slice(Math.min(grew, tb.length))); }
    for (let i = 0; i < CAMP_ROSTER_MAX; i++) delete u["r" + i];
    const l = list.slice(0, CAMP_ROSTER_MAX);
    l.forEach((r, i) => { u["r" + i] = this._enc(r); });
    CampaignCraft.packUnitItems(l);
    this._trimTombs();
  },
  // ---------- Tumbas (js/campaign-tombs.js) ----------
  // Quien muere sin poder extraerse (o se queda atrás al acabarse el tiempo) deja una tumba en el campamento. Ocupa un hueco de la plantilla
  // hasta que alguien se recluta: la tumba más antigua es la primera en desaparecer. Se guardan como tb0..tb4 dentro de `up`.
  tombs() {
    const u = this._up(), all = this._allTypes(), out = [];
    for (let i = 0; i < CAMP_ROSTER_MAX; i++) { const n = u["tb" + i]; if (!n) continue; const t = CampaignTombs.dec(n, (ix) => all[ix]); if (t) out.push(t); }
    return out;
  },
  _saveTombs(list) {
    const u = this._up(), all = this._allTypes();
    for (let i = 0; i < CAMP_ROSTER_MAX; i++) delete u["tb" + i];
    list.slice(-CAMP_ROSTER_MAX).forEach((t, i) => { u["tb" + i] = CampaignTombs.enc(t, all.indexOf(t.t)); });
  },
  _trimTombs() {
    const l = this.tombs(), keep = Math.max(0, this.rosterMax() - Math.max(1, this.roster().length));
    if (l.length > keep) this._saveTombs(l.slice(l.length - keep));
  },
  addTombs(list) { if (list && list.length) { this._saveTombs(this.tombs().concat(list)); this._trimTombs(); } },
  // Las tumbas que caben a la vista (tras las unidades de la plantilla).
  campTombs() { return this.tombs().slice(0, Math.max(0, this.rosterMax() - this.campUnits().length)); },
  // Lo que se enseña en el campamento: la plantilla, o un recluta virtual si aún no hay nadie.
  campUnits() {
    const r = this.roster();
    return r.length ? r : [{ t: this._basic(), hurt: 0, xp: 0, st: [0, 0, 0, 0, 0], xh: 0, item: null, virtual: true }];
  },
  unitMax(r) { return this._maxHp(r.t, r.xh); },
  unitHp(r) { return Math.max(1, this.unitMax(r) - r.hurt); },
  unitLvl(r) { return (typeof UNITXP_LEVELS !== "undefined" ? UNITXP_LEVELS : [4, 10, 18]).filter((x) => r.xp >= x).length; },

  // ---------- Botín ----------
  roll(id, n) {
    const d = CAMP_DROPS.find((x) => x.id === id), g = {};
    for (let i = 0; i < (n || 1); i++) Object.keys(d.t).forEach((k) => { const [p, a, b] = d.t[k]; if (Math.random() < p) g[k] = (g[k] || 0) + a + Math.floor(Math.random() * (b - a + 1)); });
    return g;
  },
  _rarity(p) { return p >= .4 ? ["c", "cc_common"] : p >= .15 ? ["u", "cc_unc"] : ["r", "cc_rare"]; },

  // ---------- Ganchos de la partida ----------
  // Una baja de enemigo neutral: tira los dados del botín. Los materiales nuevos se apilan en run.mats (se extraen con el resto).
  onKill(unit) {
    const r = Campaign.run; if (!r || r.over || r.tutorial || r.boss) return;
    const camp = Campaign._camps.some((c) => c.guards.includes(unit.id));
    const g = this.roll(camp ? "camp" : unit.typeId === "jabato_lanudo" ? "jabato" : unit.typeId === "arana_tejetrampas" ? "arana" : "neutral");
    r.mats = r.mats || {};
    Object.keys(g).forEach((k) => {
      if (CAMPAIGN_RES.includes(k)) { // los 3 básicos se suman a lo recogido (mochila)
        if (typeof Resources === "undefined" || !Resources.counts) { delete g[k]; return; }
        if (!(Resources.counts[k] || 0) && typeof Backpack !== "undefined" && Backpack.hasFreeSlot && !Backpack.hasFreeSlot()) { delete g[k]; return; } // la mochila no tiene hueco para un tipo nuevo
        Resources.counts[k] = (Resources.counts[k] || 0) + g[k]; if (typeof Backpack !== "undefined" && Backpack.refreshResourceBadges) Backpack.refreshResourceBadges();
      } else {
        if (!(r.mats[k] || 0) && typeof Backpack !== "undefined" && Backpack.hasFreeSlot && !Backpack.hasFreeSlot()) { delete g[k]; return; } // sin hueco para un material nuevo
        r.mats[k] = (r.mats[k] || 0) + g[k];
      }
      if (g[k]) this._pop(unit && unit.el, k, g[k]);
    });
    if (typeof Backpack !== "undefined" && Backpack.refreshResourceBadges) Backpack.refreshResourceBadges();
    if (Object.keys(g).length && typeof SFX !== "undefined" && SFX.itemEaten) SFX.itemEaten();
    Campaign._refreshHud();
  },
  _pop(el, k, n) {
    try {
      let x = window.innerWidth / 2, y = window.innerHeight * 0.4;
      const r = el && el.isConnected && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && r.width) { x = r.left + r.width / 2 + (Math.random() - .5) * 40; y = r.top; }
      const e = document.createElement("div"); e.className = "gear-pop";
      e.style.left = x + "px"; e.style.top = y + "px";
      e.innerHTML = `${this._resIcon(k, true)}<b>+${n}</b>`;
      document.body.appendChild(e);
      requestAnimationFrame(() => e.classList.add("gear-pop--go"));
      setTimeout(() => e.remove(), 1100);
    } catch (err) {}
  },
  // Al terminar: materiales que te llevas (misma regla que los recursos) y plantilla.
  finish(kind, r, saveR, lvP) {
    const got = {};
    const mats = r.mats || {};
    CAMPAIGN_MATS.forEach((k) => {
      const n = mats[k] || 0;
      got[k] = kind === "retreat" ? Math.floor(n * CAMPAIGN_RETREAT_KEEP) : kind === "fallen" ? Math.floor(n * saveR) : kind === "timeout" ? Math.floor(n * 0.1 * lvP) : n;
    });
    if (kind === "boss" && !r.depleted) { const b = r.bossLoot || CampaignBoss.rollReward(r.bossTaps || 0); CAMPAIGN_MATS.forEach((k) => { got[k] = (got[k] || 0) + (b[k] || 0); }); } // botín de la paliza (ver CampaignBoss.rollReward)
    if (r.depleted) CAMPAIGN_MATS.forEach((k) => { got[k] = 0; });
    CAMPAIGN_MATS.forEach((k) => this.addMat(k, got[k] || 0));
    return got;
  },
  // Plantilla: quien sale con vida de una extracción se queda; si caes o se acaba el tiempo, lo que llevabas se pierde.
  // Después de cada fase el saco de dormir cura un % a los que descansan en el campamento.
  settleRoster(kind) {
    const r = Campaign.run; if (!r || r.boss || r.tutorial) return;
    const tomb = (d, ix, cause) => CampaignTombs.make(d.t, cause, this.unitLvl(d), r.n);
    const deaths = r.deaths || {};
    if (kind === "fallen" || kind === "timeout") {
      // Todo lo que llevabas se pierde: cada unidad deja su tumba (con la causa real si murió, o «abandonado» si se quedó atrás).
      const lost = (r.squad || []).map((d, ix) => tomb(d, ix, deaths[ix] ? deaths[ix].cause : "abandonado"));
      this._saveRoster([]); this.addTombs(lost); r.rosterLost = true; return;
    }
    const out = [];
    const brought = r.brought || 0;
    const stay = (r.squad ? r.squad.filter((d) => !d.spawned).map((d) => ({ t: d.t, hurt: d.hurt, xp: d.xp, st: d.st, xh: d.xh, item: d.item || null })) : (r.stay || []));
    if (typeof CampaignCraft !== "undefined") CampaignCraft.returnPotions(); // las pociones que no bebiste vuelven a la reserva
    Units.list.filter((u) => u.team === "player" && u.hp > 0 && !u.gnome).forEach((u) => {
      const xs = u.xpStats || {}, max = this._maxHp(u.typeId, u.xpHp) + (u.gearHp || 0);
      const sleep = u.sleepPct || 0; // el saco de dormir cura a toda la escuadra
      let hurt = Math.max(0, max - u.hp);
      if (sleep) hurt = Math.max(0, hurt - Math.ceil(max * sleep / 100));
      const d = u.gearCode && CampaignCraft.byCode(u.gearCode);
      let item = u._potKept || null; // una poción que no cupo en la mochila sigue con su dueño
      if (d && (u.gearDur || 1) > 1) item = { c: d.code, l: u.gearLv || 1, u: (u.gearDur || 1) - 1 }; // un nivel jugado = un uso
      out.push({ t: u.typeId, hurt, xp: u.xp || 0, st: ["aguante", "movimiento", "fuerza", "agilidad", "percepcion"].map((k) => xs[k] || 0), xh: u.xpHp || 0, item });
    });
    stay.forEach((x) => out.push(x));
    this._saveRoster(out);
    // Quien cayó y no se revivió en el obelisco: tumba.
    this.addTombs((r.squad || []).map((d, ix) => (deaths[ix] && d.spawned ? tomb(d, ix, deaths[ix].cause) : null)).filter(Boolean));
  },
  // Al empezar una fase: la plantilla sale con vida y experiencia; lo que no cabe en la población se queda en el campamento.
  spawnRoster(ob, all) { // all: sale TODA la plantilla (fase del jefe), sin el tope de población
    const list = this.roster(), adj = Obelisks._adjacentFreeTiles(ob);
    const r = Campaign.run;
    const n = Math.min(list.length, all ? CAMP_ROSTER_MAX : Math.max(1, Campaign.popLimit()), adj.length);
    // La plantilla del capítulo: quien sale ya desplegado y quien se queda en el campamento (se puede reclutar en el obelisco). Más abajo
    // `spawned` marca a quien ya estuvo en el tablero (si cae, solo se recupera pagando en el obelisco).
    r.squad = list.map((d) => Object.assign({}, d, { spawned: false }));
    const spawned = []; CampaignCraft._squad = [];
    for (let i = 0; i < n; i++) {
      const sp = adj.splice(Math.floor(Math.random() * adj.length), 1)[0];
      const u = this._spawnOne(r.squad[i], i, sp.row, sp.col, false);
      if (u) spawned.push(u);
    }
    CampaignCraft.applySquad(spawned);
    r.brought = n;
    return n;
  },
  // Pone en el tablero a una unidad de la plantilla (la vida y la experiencia que traía; si es una revivida, con la vida llena y sin objeto).
  _spawnOne(d, ix, row, col, revive) {
    // Revivir en el obelisco: vuelve como una unidad nueva (nivel 1, sin experiencia ni objeto equipado).
    if (revive) { d.st = [0, 0, 0, 0, 0]; d.xp = 0; d.xh = 0; d.hurt = 0; d.item = null; }
    const u = Units.spawnUnit({ typeId: d.t, row, col, team: "player" });
    if (!u) return null;
    u.rosterIx = ix; d.spawned = true;
    if (revive && Campaign.run && Campaign.run.deaths) delete Campaign.run.deaths[ix]; // revivida en el obelisco: ya no deja tumba
    if (u.xpStats) {
      ["aguante", "movimiento", "fuerza", "agilidad", "percepcion"].forEach((k, j) => { u.xpStats[k] = d.st[j]; });
      u.xp = d.xp; u.lvl = this.unitLvl(d); u.xpHp = d.xh;
      if (typeof UnitXP !== "undefined" && UnitXP._paint) UnitXP._paint(u);
    }
    u.maxHp += d.xh; u.hp = revive ? u.maxHp : Math.max(1, u.maxHp - d.hurt);
    if (d.item && !revive) { const res = CampaignCraft.applyToUnit(u, d.item); if (res === "kept") u._potKept = d.item; }
    d.item = null;
    if (Units.updateHpBar) Units.updateHpBar(u);
    if (typeof Fog !== "undefined" && Fog.revealForUnit) Fog.revealForUnit(u);
    return u;
  },
  // Obelisco (reclutar en partida): solo se ofrecen las unidades de TU plantilla que no están en el tablero (revivirlas cuesta su precio normal).
  recruitOptions() {
    const r = Campaign.run; if (!r || !r.squad) return null;
    const alive = Units.list.filter((u) => u.team === "player" && !u.gnome && u.hp > 0), live = new Set(alive.map((u) => u.rosterIx));
    const opts = [];
    r.squad.forEach((d, i) => { if (!live.has(i)) opts.push({ id: "r" + i, typeId: d.t, price: Units.recruitPriceFor(d.t), entry: i, revive: d.spawned }); });
    return opts;
  },
  // Coloca la unidad elegida en el obelisco (devuelve la unidad).
  spawnOption(opt, row, col) {
    const r = Campaign.run; if (!r || !r.squad || !opt) return null;
    const ix = opt.entry, d = r.squad[ix];
    if (!d) return null;
    const u = this._spawnOne(d, ix, row, col, !!d.spawned);
    CampaignCraft._squad = []; return u;
  },
  // El jugador sale: asigna las pociones que llevan las unidades de la plantilla (las gasta del stock al asignarlas).

  // ---------- Compras ----------
  _paid(cost) { if (!Campaign.canPay(cost)) { if (typeof SFX !== "undefined" && SFX.dropFail) SFX.dropFail(); return false; } Campaign.pay(cost); return true; },
  _done(sfx) { if (typeof SFX !== "undefined" && SFX[sfx]) SFX[sfx](); Campaign.persist(); this.refresh(); },
  build(st) { const d = CAMP_STATIONS[st]; if (!d.build || this.lv(st) > 0 || !this._paid(d.build)) return; this._up()["st_" + st] = 1; this._done("buy"); this._flash(st); },
  upgrade(st) { const d = CAMP_STATIONS[st], l = this.lv(st); if (l >= d.max || !this._paid(d.up[l])) return; this._up()["st_" + st] = l + 1; this._done("buy"); this._flash(st); },
  buyItem(id) {
    const d = this.itemDef(id), l = Campaign.upLevel(id), st = this.itemSt(id);
    if (!d || l >= d.max || campReq(l + 1, d.max) > this.lv(st) || !this._paid(d.cost[l])) return;
    this._up()[id] = l + 1; this._done("buy");
  },
  heal(i) { const list = this.campUnits(), r = list[i]; if (!r || !r.hurt || !this._paid({ madera: this.healCost(r.hurt) })) return; this._commit(i, { hurt: 0 }); this._done("passSuccess"); },
  // Cambia campos de una unidad de la plantilla (el recluta virtual se convierte en real al tocarlo).
  _commit(i, patch) { const list = this.campUnits(); Object.assign(list[i], patch); delete list[i].virtual; this._saveRoster(list); },

  // ---------- Interfaz ----------
  _resIcon(k, big) {
    if (CAMPAIGN_RES_ICON[k]) return `<img src="${CAMPAIGN_RES_ICON[k]}" alt="">`;
    const d = CAMPAIGN_MAT_ICON[k]; if (d && d.img) return `<img src="${d.img}" alt="">`; return d ? `<i class="ph-fill ${d.i}" style="color:${d.c};${big ? "font-size:1.4rem" : ""}"></i>` : "";
  },
  resName(k) { return this.t("cc_res_" + k); },
  // Cifras compactas para los chips (1234 → 1,2k) para que nunca se salgan de su hueco.
  fmt(n) { n = Math.max(0, Math.floor(+n || 0)); return n < 1000 ? String(n) : n < 10000 ? (n / 1000).toFixed(1).replace(/\.0$/, "").replace(".", ",") + "k" : n < 1e6 ? Math.floor(n / 1000) + "k" : Math.floor(n / 1e6) + "M"; },
  // Cabecera de recursos de la pestaña (los 7 materiales, tocar uno enseña dónde conseguirlo).
  chipsHtml() {
    return CAMPAIGN_RES.concat(CAMPAIGN_MATS).map((k) => `<button type="button" class="camp-chip cc-chip" data-cc-res="${k}" aria-label="${this.resName(k)}">${this._resIcon(k)}<b>${this.fmt(CAMPAIGN_MATS.includes(k) ? this.mat(k) : (Campaign.s.res[k] || 0))}</b></button>`).join("") + (typeof CampaignLegend !== "undefined" ? `<button type="button" class="camp-chip cc-chip cc-chip--q" data-cc-legend aria-label="${this.t("lg_open")}"><b>?</b></button>` : "");
  },
  _dropInfo(k, chip) {
    document.querySelectorAll(".cc-drop").forEach((e) => e.remove());
    if (!k || !chip) return;
    const t = (a, b) => this.t(a, b);
    const rows = CAMP_DROPS.filter((d) => d.t[k]).map((d) => { const [p, a, b] = d.t[k], [c, lb] = this._rarity(p); return `<div class="cc-drop__row"><span><i class="ph-fill ${d.icon.replace("ph-", "ph-")}"></i> ${t("cc_drop_" + d.id)}<small>${a === b ? a : a + "–" + b} ${t("cc_per")} · ${t(lb)}</small></span><span class="cc-pc cc-pc--${c}">${Math.round(p * 100)}%</span></div>`; }).join("");
    const el = document.createElement("div"); el.className = "cc-drop"; el.dataset.for = k;
    el.innerHTML = `<h4>${this._resIcon(k, true)} ${this.resName(k)}</h4>${rows || `<div class="cc-drop__row"><span>${t("cc_map_src")}</span></div>`}`;
    document.body.appendChild(el);
    const cr = chip.getBoundingClientRect();
    el.style.top = Math.min(window.innerHeight - el.offsetHeight - 8, cr.bottom + 8) + "px";
    el.style.left = Math.max(8, Math.min(cr.left, window.innerWidth - el.offsetWidth - 8)) + "px";
  },

  paneHtml() {
    const list = this.campUnits(), hurt = list.filter((r) => r.hurt > 0).length, pots = list.filter((r) => r.item).length;
    const eq = typeof CampaignGear !== "undefined" ? CampaignGear.equippedList().length : 0;
    return `<div class="cc" id="cc"><div class="cc-hold"><div class="cc-scene" id="cc-scene"><svg class="cc-bg" id="cc-bg" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><div class="cc-ff" id="cc-ff" aria-hidden="true"></div><div class="cc-world" id="cc-world"></div>
      <aside class="cc-panel" id="cc-panel" aria-label="${this.t("cmp_tab_camp")}"></aside></div></div>
      <div class="cc-bar"><div class="cc-sum" id="cc-sum">${this._sumHtml(eq, pots, hurt, list.length)}</div>
      <button type="button" class="p5-banner p5-banner--action camp-play cc-go" id="cc-go"><span class="p5-banner__label">${this.t("cc_go")}</span></button></div></div>`;
  },
  _sumHtml(eq, pots, hurt, n) {
    return `${hurt ? `<span class="cc-sum__bad"><i class="ph-fill ph-heart"></i> ${this.t("cc_sum_h", { n: hurt })}</span>` : ""}`;
  },

  // Montaje: se llama tras pintar paneHtml dentro de #camp-root.
  bind(root) {
    const sc = root.querySelector("#cc-scene"); if (!sc) return;
    this._root = root; this._sc = sc; sc.addEventListener("click", (e) => this._bgClose(e));
    if (this._ro) this._ro.disconnect();
    this._ro = new ResizeObserver(() => { this._layout(); this._draw(); if (this.sel) this._panel(); });
    this._ro.observe(sc);
    this._layout(); this._draw();
    if (!this._idleT) this._idleT = setInterval(() => this._idleFx(), 650);
    root.querySelector("#cc-go").addEventListener("click", () => { Campaign._click(); if (typeof Music !== "undefined" && Music.setCamp) Music.setCamp(false); const n = Campaign.sel || 1; if (Campaign.unlocked(n)) { Campaign.play(n); } else { Campaign.tab = "map"; Campaign.render(); } });
    root.querySelectorAll("[data-cc-res]").forEach((b) => b.addEventListener("click", () => { if (typeof CampaignLegend !== "undefined") CampaignLegend.open(b.dataset.ccRes); }));
    root.querySelectorAll("[data-cc-legend]").forEach((b) => b.addEventListener("click", () => { if (typeof CampaignLegend !== "undefined") CampaignLegend.open(); }));
    if (!this._docClick) { this._docClick = (e) => { if (!e.target.closest(".cc-drop") && !e.target.closest("[data-cc-res]")) this._dropInfo(null); }; document.addEventListener("click", this._docClick); }
    if (this.sel) { this._panelOpen(true); }
    if (!this._seen) { // al abrir la pestaña: sube hasta los recursos para que se vea todo el campamento a la vez
      this._seen = true;
      requestAnimationFrame(() => { if (!sc.isConnected) return; if (window.matchMedia("(max-height: 520px)").matches) sc.scrollIntoView({ block: "center" }); else { const top = root.querySelector(".camp-tabs"); if (top) top.scrollIntoView({ block: "start" }); } });
    }
  },
  // Actualiza en el sitio (sin reconstruir la pantalla): números de los chips, escena y panel abierto con su scroll.
  refresh() {
    const sc = this._sc, root = this._root;
    if (!sc || !sc.isConnected || !root || Campaign.tab !== "camp") { Campaign.render(); return; }
    const keys = CAMPAIGN_RES.concat(CAMPAIGN_MATS);
    keys.forEach((k) => { const b = root.querySelector(`.camp-top [data-cc-res="${k}"] b`); if (b) b.textContent = this.fmt(CAMPAIGN_MATS.includes(k) ? this.mat(k) : (Campaign.s.res[k] || 0)); });
    const top = root.querySelectorAll(".camp-top > .camp-chip:not(.cc-chip)");
    if (top[0]) { const b = top[0].querySelector("b"); if (b) b.textContent = this.fmt(Campaign.s.gnomes); }
    if (top[1]) { const b = top[1].querySelector("b"); if (b) b.textContent = this.fmt(Campaign.s.pts || 0); }
    this._draw();
    if (this.sel) this._panel();
    const list = this.campUnits(), sum = root.querySelector("#cc-sum");
    if (sum) sum.innerHTML = this._sumHtml(typeof CampaignGear !== "undefined" ? CampaignGear.equippedList().length : 0, list.filter((r) => r.item).length, list.filter((r) => r.hurt > 0).length, list.length);
  },
  // Imágenes que se precargan al abrir la campaña: nada aparece de golpe al entrar al campamento.
  preloadList() { return (typeof CampaignCraft !== "undefined" ? CampaignCraft.preloadList() : []).concat(Object.values(CAMP_IMG).concat([CAMP_TOMB_IMG], Object.values(CAMPAIGN_MAT_ICON).map((d) => d.img), this._allTypes().map((k) => UNIT_TYPES[k].spriteUrl))); },
  // Subir de nivel un puesto: el sprite rebota (se agacha, salta y asienta), el número romano da un saltito y sale un chorro de partículas planas hacia arriba.
  _flash(st) {
    // dos fotogramas: el ResizeObserver de bind() repinta el mundo en el primero y dejaría el rebote en un elemento ya tirado
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const e = document.querySelector(`[data-cc-st="${st}"]`); if (!e) return;
      const w = e.querySelector(".cc-imgw"), b = e.querySelector(".cc-tag b");
      if (w) { w.classList.remove("cc-hop"); void w.offsetWidth; w.classList.add("cc-hop"); setTimeout(() => w.classList.remove("cc-hop"), 900); }
      if (b) { b.classList.remove("cc-pop"); void b.offsetWidth; b.classList.add("cc-pop"); }
      this._burst(st);
    }));
  },
  _motionOk() { return !document.body.classList.contains("perf-mode") && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); },
  _fxLayer() { const sc = this._sc; if (!sc) return null; let f = sc.querySelector("#cc-fx"); if (!f) { f = document.createElement("div"); f.id = "cc-fx"; f.className = "cc-fx"; sc.appendChild(f); } return f; },
  _puff(el, css, frames, opt) {
    const f = this._fxLayer(); if (!f) return; const p = document.createElement("i"); p.style.cssText = css; f.appendChild(p);
    try { p.animate(frames, Object.assign({ fill: "backwards" }, opt)).onfinish = () => p.remove(); } catch (e) { p.remove(); }
  },
  _burst(st) {
    if (!this._motionOk() || !this._sc) return;
    const e = this._sc.querySelector(`[data-cc-st="${st}"] .cc-imgw`); if (!e) return;
    const r = e.getBoundingClientRect(), s = this._sc.getBoundingClientRect(), COL = ["#ffcf3f", "#ffe27a", "#ffffff", "#e08a3c"];
    const cx = r.left + r.width / 2 - s.left, by = r.bottom - s.top - r.height * .18, w = r.width;
    for (let i = 0; i < 16; i++) {
      const big = i % 4 === 0, sz = big ? 9 : 5 + Math.random() * 3, dx = (Math.random() - .5) * w * .7, dy = -(r.height * .55 + Math.random() * r.height * .55), rot = 45 + (Math.random() - .5) * 200;
      this._puff(null, `left:${(cx + (Math.random() - .5) * w * .55).toFixed(1)}px;top:${by.toFixed(1)}px;width:${sz}px;height:${sz}px;background:${COL[i % 4]};${big ? "clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)" : ""}`,
        [{ transform: "translate(0,0) rotate(45deg) scale(1)", opacity: 1 }, { transform: `translate(${dx * .7}px,${dy * .85}px) rotate(${rot}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px,${dy + 14}px) rotate(${rot + 40}deg) scale(.2)`, opacity: 0 }],
        { duration: 700 + Math.random() * 450, delay: Math.random() * 120, easing: "cubic-bezier(.2,.7,.4,1)" });
    }
  },
  // Reposo vivo: chispas en la forja, destellos en las gemas, burbujas en la alquimia.
  _idleFx() {
    if (!this._sc || !this._sc.isConnected || document.hidden || !this._motionOk()) return;
    const st = ["forja", "joyeria", "alquimia"][Math.floor(Math.random() * 3)];
    const e = this._sc.querySelector(`[data-cc-st="${st}"] .cc-imgw`); if (!e || e.closest(".cc-st--empty")) return;
    const r = e.getBoundingClientRect(), s = this._sc.getBoundingClientRect(), R = Math.random, ox = r.left - s.left, oy = r.top - s.top;
    if (st === "forja") this._puff(null, `left:${ox + r.width * (.42 + R() * .2)}px;top:${oy + r.height * .42}px;width:4px;height:4px;background:#ffb03b`, [{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${(R() - .5) * 26}px,${-26 - R() * 16}px)`, opacity: 0 }], { duration: 700, easing: "ease-out" });
    else if (st === "joyeria") this._puff(null, `left:${ox + r.width * (.3 + R() * .4)}px;top:${oy + r.height * (.3 + R() * .4)}px;width:11px;height:11px;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)`, [{ transform: "scale(0) rotate(0)", opacity: 0 }, { transform: "scale(1) rotate(45deg)", opacity: 1, offset: .5 }, { transform: "scale(0) rotate(90deg)", opacity: 0 }], { duration: 900, easing: "ease-in-out" });
    else this._puff(null, `left:${ox + r.width * (.45 + R() * .12)}px;top:${oy + r.height * .3}px;width:7px;height:7px;border-radius:50%;background:#b9f06b`, [{ transform: "translate(0,0) scale(.6)", opacity: 0 }, { transform: `translate(${(R() - .5) * 8}px,-12px) scale(1)`, opacity: .9, offset: .3 }, { transform: `translate(${(R() - .5) * 14}px,-34px) scale(.7)`, opacity: 0 }], { duration: 1500, easing: "ease-out" });
  },

  _layout() {
    const sc = this._sc; if (!sc) return;
    const w = sc.clientWidth, h = sc.clientHeight;
    const lay = w / h < 1 ? "port" : h <= 340 ? "short" : "land";
    this._lay = lay; sc.dataset.lay = lay;
    sc.style.fontSize = Math.max(14, Math.min(17, Math.min(w, h * 1.7) / 62)) + "px";
  },
  _HZ: { land: .3, port: .17, short: .3 }, // en vertical el cielo es bajo: el suelo (y los sprites) ocupan casi toda la escena
  _POS: {
    land: { fogata: [50, 71, 8.5], units: [[23, 55, 9], [77, 55, 9], [37, 47, 9], [63, 47, 9], [50, 41, 9], [12, 63, 9]], forja: [17, 83, 9], joyeria: [38, 93, 9], sastreria: [62, 93, 9], alquimia: [83, 83, 9] },
    // vertical: dos arcos alrededor de la hoguera (3 detrás, 2 delante) y los puestos en V (los de los extremos más altos, los del centro más bajos)
    port: { fogata: [50, 57, 23], units: [[50, 33, 21], [24, 42, 23], [76, 42, 23], [21, 66, 27], [79, 66, 27], [50, 50, 14]], forja: [13, 87, 22], joyeria: [38, 96, 22], sastreria: [63, 96, 22], alquimia: [87, 87, 22] },
    short: { fogata: [50, 69, 6], units: [[23, 56, 7], [77, 56, 7], [37, 48, 7], [63, 48, 7], [50, 42, 7], [12, 64, 7]], forja: [17, 83, 7], joyeria: [38, 93, 7], sastreria: [62, 93, 7], alquimia: [83, 83, 7] },
  },
  _bgDraw() {
    const sc = this._sc, bg = sc.querySelector("#cc-bg"), W = sc.clientWidth || 1000, H = sc.clientHeight || 600;
    const vw = Math.max(1, 900 * W / H), hz = this._HZ[this._lay] * 900;
    bg.setAttribute("viewBox", `0 0 ${vw.toFixed(1)} 900`);
    let seed = 11; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const sky = ["#2a1f3d", "#33254a", "#42305a", "#5a3f6b"].map((c, i) => `<rect x="0" y="${i * 90}" width="${vw + 10}" height="100" fill="${c}"/>`).join("");
    const shade = (hex, k) => "#" + hex.slice(1).match(/../g).map((h) => Math.max(0, Math.min(255, Math.round(parseInt(h, 16) * k))).toString(16).padStart(2, "0")).join("");
    const g = 360; // línea del suelo (coordenadas locales del grupo)
    const ks = this._lay === "port" ? .55 : 1; // en vertical el cielo es bajo: árboles y luna más pequeños
    const pine = (x, by, s, c) => {
      const tiers = 2 + Math.floor(rnd() * 3), w = (55 + rnd() * 55) * s, h = (150 + rnd() * 170) * s * ks, lean = (rnd() - .5) * 18, d = h / tiers;
      const base = g - 26 * s + (by - 390) * .12; // las copas suben para que el tronco asome sobre el suelo
      let pts = "";
      for (let t = 0; t < tiers; t++) {
        const yy = base - h + t * d, ww = w * (0.45 + 0.55 * (t + 1) / tiers) * (.9 + rnd() * .25);
        const wl = ww * (.75 + rnd() * .5), wr = ww * (.75 + rnd() * .5), ox = (rnd() - .5) * w * .18, mid = yy + d * (.5 + rnd() * .25);
        pts += `<polygon points="${x + ox},${yy - d * .35} ${x + ox - wl * .55},${mid} ${x - wl},${yy + d * 1.1} ${x + (wr - wl) * .1},${yy + d * .95} ${x + wr},${yy + d * 1.1} ${x + ox + wr * .5},${mid + d * .1}" fill="${c}"/>`;
      }
      const tw = 16 * s, th = g - base + 22 * s + 2;
      return `<g transform="rotate(${lean.toFixed(1)} ${x} ${g})" fill="${c}"><rect x="${x - tw / 2}" y="${base - 18 * s}" width="${tw}" height="${th}"/>${pts}</g>`;
    };
    const mx = vw - 250; // la luna: ningún árbol del sorteo se le acerca; solo dos lejanos le rozan los bordes
    const row = (base, byMin, byMax, smin, smax, gMin, gMax) => { let out = "", x = -60 + rnd() * 40; while (x < vw + 100) { const s = smin + rnd() * (smax - smin); const tr = pine(x, byMin + rnd() * (byMax - byMin), s, shade(base, .86 + rnd() * .3)); if (Math.abs(x - mx) > 95) out += tr; x += gMin + rnd() * (gMax - gMin); } return out; };
    let seed2 = 77; const r2 = () => { seed2 = (seed2 + 0x6D2B79F5) | 0; let t = Math.imul(seed2 ^ (seed2 >>> 15), 1 | seed2); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const moonTrees = () => { let o = ""; [[-46, .62], [52, .5]].forEach(([dx, s]) => { const x = mx + dx, c = "#2c2140", base = g - 26 * s, h = 300 * s * ks, tiers = 3, d = h / tiers, w = 70 * s; let p = ""; for (let t = 0; t < tiers; t++) { const yy = base - h + t * d, ww = w * (.45 + .55 * (t + 1) / tiers) * (.85 + r2() * .3), wl = ww * (.8 + r2() * .4), wr = ww * (.8 + r2() * .4); p += `<polygon points="${x},${yy - d * .35} ${x - wl * .55},${yy + d * .6} ${x - wl},${yy + d * 1.1} ${x + wr},${yy + d * 1.1} ${x + wr * .5},${yy + d * .62}" fill="${c}"/>`; } o += `<g transform="rotate(${((r2() - .5) * 14).toFixed(1)} ${x} ${g})"><rect x="${x - 8 * s}" y="${base - 18 * s}" width="${16 * s}" height="${g - base + 22 * s}" fill="${c}"/>${p}</g>`; }); return o; };
    const trees = `<circle cx="${mx}" cy="${this._lay === "port" ? 275 : 235}" r="${this._lay === "port" ? 30 : 40}" fill="#f3e6b8"/>` + row("#33264a", 360, 372, .45, .75, 22, 60) + row("#2c2140", 366, 376, .5, .85, 28, 80) + moonTrees() + row("#241a36", 378, 392, .7, 1.1, 40, 110) + row("#1b1429", 396, 414, .9, 1.3, 70, 190);
    // Suelo: fuera, el tono del árbol más oscuro; dentro, el óvalo verde de los puestos, que crece y mengua con el crepitar del fuego
    const gh = 900 - hz, oval = `<ellipse class="cc-glow" cx="${(vw / 2).toFixed(1)}" cy="${(g + gh * (this._lay === "port" ? .52 : .5)).toFixed(1)}" rx="${(this._lay === "port" ? vw * .62 : vw * .47).toFixed(1)}" ry="${(gh * (this._lay === "port" ? .5 : .46)).toFixed(1)}" fill="#2e3b2a"/>`; // en vertical (móvil) el óvalo es siempre apaisado (más ancho que alto) aunque los lados queden recortados por el marco
    bg.innerHTML = sky + `<g transform="translate(0 ${(hz - 360).toFixed(1)})"><clipPath id="cc-gclip"><rect x="0" y="${g}" width="${vw + 10}" height="900"/></clipPath>` + trees + `<rect x="0" y="${g}" width="${vw + 10}" height="900" fill="#1b1429"/><g clip-path="url(#cc-gclip)">` + oval + `</g></g>`;
    const ff = sc.querySelector("#cc-ff");
    if (ff && !ff.firstChild) for (let i = 0; i < 14; i++) { const e = document.createElement("i"); e.style.cssText = `left:${(5 + Math.random() * 90).toFixed(1)}%;top:${(35 + Math.random() * 50).toFixed(1)}%;animation-delay:${(-Math.random() * 6).toFixed(2)}s;animation-duration:${(4 + Math.random() * 4).toFixed(2)}s`; ff.appendChild(e); }
  },
  _draw() {
    const sc = this._sc; if (!sc) return;
    // Zoom del campamento según cuántas unidades hay: con muchas la cámara se aleja (todos los sprites se hacen más pequeños y se separan, sin
    // apelotonarse); con pocas se acerca. Zs = tamaño de los sprites; Z = acercamiento de las posiciones (solo al acercar, anclado abajo y al
    // centro para que los puestos del suelo no se salgan). Si cambia, el mundo se desliza hasta el nuevo zoom.
    const ZT = { land: [1.12, 1.09, 1.06, 1.03, 1], port: [1, 1, 1, 1, 1], short: [1.1, 1.02, .92, .82, .72] }[this._lay] || [1, 1, 1, 1, 1], nU = Math.max(1, Math.min(5, this.campUnits().length + this.campTombs().length));
    const Zs = ZT[nU - 1] * (this._lay === "port" ? Math.max(.86, Math.min(1, sc.clientHeight / 640)) : 1), prevZ = this._Zs; this._Zs = Zs; // en móviles bajitos todo se encoge un poco más para no apelotonarse this._Z = Math.max(1, Zs);
    const Z = this._Z = 1, zp = ([x, y, w]) => [50 + (x - 50) * Z, 100 + (y - 100) * Z, w * Zs];
    sc.style.setProperty("--zt", Math.max(.86, Math.min(1, Zs)).toFixed(3)); // las placas de nombre encogen menos para seguir leyéndose
    this._bgDraw();
    const world = sc.querySelector("#cc-world"), P = this._POS[this._lay], t = (k, v) => this.t(k, v);
    const panelW = this.sel && this._lay !== "port" ? Math.min(440, sc.clientWidth * .52) : 0; // con el panel abierto el mundo se estrecha: los sprites se encogen con él
    const WW = sc.clientWidth - panelW, WH = sc.clientHeight, U = this._lay === "port" ? Math.min(WW, WH * .6) : Math.min(WW, WH * (this._lay === "short" ? 3.1 : 1.9));
    world.innerHTML = "";
    const mk = (cls, pos, html) => { const [x, y, wd] = zp(pos); const b = document.createElement("div"); b.className = "cc-sprite " + cls; b.style.cssText = `left:${x}%;top:${y}%;width:${(wd * U / 100).toFixed(1)}px;z-index:${Math.round(y * 10)}`; b.innerHTML = html; world.appendChild(b); return b; };
    const can = (st) => this.canAny(st);
    CAMP_ORDER.slice(1).forEach((st) => {
      const lv = this.lv(st);
      mk("", P[st], `<button type="button" class="cc-st${lv ? "" : " cc-st--empty"}${can(st) ? " cc-st--can" : ""}${this.sel === st ? " cc-st--sel" : ""}" data-cc-st="${st}" aria-label="${t("cc_" + st)}"><div class="cc-wrap"><div class="cc-imgw"><img src="${CAMP_IMG[st]}" alt="">${lv ? "" : `<div class="cc-hint"><i class="ph-fill ph-hammer"></i> ${t("cc_build")}</div>`}<span class="cc-badge"><i class="ph-fill ph-arrow-fat-up"></i></span></div><div class="cc-tag"><span>${t("cc_" + st)} ${lv ? `<b>${this.roman(lv)}</b>` : ""}</span></div></div></button>`);
    });
    const f = mk("", P.fogata, `<button type="button" class="cc-st${can("fogata") ? " cc-st--can" : ""}${this.sel === "fogata" ? " cc-st--sel" : ""}" data-cc-st="fogata" aria-label="${t("cc_fogata")}"><div class="cc-wrap"><div class="cc-imgw" id="cc-fire"><img src="${CAMP_IMG.fogata}" alt=""><span class="cc-badge"><i class="ph-fill ph-arrow-fat-up"></i></span></div><div class="cc-tag"><span>${t("cc_fogata")} <b>${this.roman(this.lv("fogata"))}</b></span></div></div></button>`);
    { // luz de la hoguera: dos óvalos planos recortados por el horizonte (nunca asoman por encima del suelo)
      const fz = zp(P.fogata), fw = fz[2] * U / 100;
      // centro de la zona baja del sprite (troncos y brasas): se mide sobre la imagen real, así sigue al zoom y a cualquier layout
      const wr = world.getBoundingClientRect(), ir = f.querySelector("#cc-fire img").getBoundingClientRect(), k = wr.width ? world.clientWidth / wr.width : 1;
      const cx = fz[0] / 100 * world.clientWidth, cy = (ir.top + ir.height * .81 - wr.top) * k; // x: la columna de la fogata; en % para que siga al mundo cuando el panel lo estrecha
      const lw = fw * (this._lay === "port" ? 2.3 : 3.1), hzPx = this._HZ[this._lay] * sc.clientHeight;
      world.insertAdjacentHTML("afterbegin", `<div class="cc-lights" style="clip-path:inset(${hzPx.toFixed(1)}px 0 0 0)"><i class="cc-l1" style="left:${fz[0].toFixed(2)}%;top:${(cy / world.clientHeight * 100).toFixed(2)}%;width:${lw.toFixed(1)}px;height:${(lw * .38).toFixed(1)}px"></i><i class="cc-l2" style="left:${fz[0].toFixed(2)}%;top:${(cy / world.clientHeight * 100).toFixed(2)}%;width:${(lw * .62).toFixed(1)}px;height:${(lw * .38 * .62).toFixed(1)}px"></i></div>`);
    }
    { // si la imagen de la fogata aún no había cargado, la luz se recoloca (en %) en cuanto lo hace
      const im = f.querySelector("#cc-fire img"), fix = () => {
        const wr = world.getBoundingClientRect(), ir = im.getBoundingClientRect(), k = wr.width ? world.clientWidth / wr.width : 1, l1 = world.querySelector(".cc-l1"), l2 = world.querySelector(".cc-l2");
        if (!l1 || !l2 || !ir.height) return; const top = (((ir.top + ir.height * .81 - wr.top) * k) / world.clientHeight * 100).toFixed(2) + "%"; l1.style.top = top; l2.style.top = top;
      };
      if (!im.complete) im.addEventListener("load", fix, { once: true }); else requestAnimationFrame(fix);
    }
    f.querySelector("#cc-fire").insertAdjacentHTML("beforeend", [0, 1, 2, 3].map((i) => `<i class="cc-ember" style="left:${30 + i * 13}%;top:45%;--dx:${(i - 1.5) * 14}px;animation-delay:${i * .65}s"></i>`).join(""));
    this.campUnits().forEach((r, i) => {
      if (!P.units[i]) return;
      const type = UNIT_TYPES[r.t], max = this.unitMax(r), hp = this.unitHp(r), pc = Math.round(hp / max * 100), cls = pc <= 35 ? "low" : pc <= 70 ? "mid" : "";
      const sc2 = (typeof SPRITE_SCALES !== "undefined" && SPRITE_SCALES[r.t]) || 1;
      const lvb = `<b class="cc-lvb">${t("cc_lv", { n: this.unitLvl(r) + 1 })}</b>`; // en vertical el nivel va pegado a la esquina del sprite; en horizontal, en la placa
      mk("", [P.units[i][0], P.units[i][1], P.units[i][2] * sc2], `<button type="button" class="cc-unit${r.hurt ? " cc-unit--hurt" : ""}${this.sel === "u" + i ? " cc-unit--sel" : ""}" data-cc-u="${i}" aria-label="${type.name}"><div class="cc-wrap"><div class="cc-ubody"><img src="${type.spriteUrl}" alt="">${this._lay === "port" ? lvb : ""}${r.item && CampaignCraft.byCode(r.item.c) ? `<span class="cc-pot"><i class="ph-fill ph-package"></i></span>` : ""}</div><div class="cc-tag cc-tag--unit">${this._lay === "port" ? "" : lvb}<span class="cc-nm">${type.name}</span><div class="cc-hp ${cls}"><i style="width:${pc}%"></i></div><span class="cc-hpn">${hp}/${max}</span></div></div></button>`);
    });
    this.campTombs().forEach((tb, j) => { // las tumbas ocupan los huecos que quedan tras las unidades
      const slot = P.units[this.campUnits().length + j]; if (!slot) return;
      const type = UNIT_TYPES[tb.t]; if (!type) return;
      mk("", slot, `<button type="button" class="cc-st cc-tomb${this.sel === "t" + j ? " cc-st--sel" : ""}" data-cc-t="${j}" aria-label="${type.name}"><div class="cc-wrap"><div class="cc-imgw"><img src="${CAMP_TOMB_IMG}" alt=""></div><div class="cc-tag"><i class="ph-fill ph-skull"></i><span class="cc-nm">${type.name}</span></div></div></button>`);
    });
    { // ningún sprite (ni su placa de nombre, ni el cartel «Construir») se sale de la escena: se desplaza lo justo hacia dentro
      const wr0 = world.getBoundingClientRect(), k0 = wr0.width ? world.clientWidth / wr0.width : 1, pad = 14; // margen frente al marco inclinado de la escena
      world.querySelectorAll(":scope > .cc-sprite").forEach((e) => {
        const r = e.getBoundingClientRect(); let l = r.left, rt = r.right;
        e.querySelectorAll(".cc-tag, .cc-hint, .cc-lvb, .cc-imgw, .cc-ubody").forEach((c) => { const q = c.getBoundingClientRect(); if (q.width) { l = Math.min(l, q.left); rt = Math.max(rt, q.right); } });
        const ax = (r.left + r.width / 2), hl = (ax - l) * k0, hr = (rt - ax) * k0, X = parseFloat(e.style.left) / 100 * WW;
        let dx = 0; if (X - hl < pad) dx = pad - (X - hl); else if (X + hr > WW - pad) dx = (WW - pad) - (X + hr);
        if (Math.abs(dx) > .5) e.style.marginLeft = dx.toFixed(1) + "px";
      });
    }
    if (prevZ && Math.abs(prevZ - Zs) > .001 && this._motionOk()) { // el mundo ya está en el zoom nuevo: se parte del antiguo y se desliza
      world.style.transition = "none"; world.style.transformOrigin = "50% 100%"; world.style.transform = `scale(${(prevZ / Zs).toFixed(4)})`;
      requestAnimationFrame(() => requestAnimationFrame(() => { world.style.transition = "transform .45s cubic-bezier(.3,.7,.4,1)"; world.style.transform = "none"; }));
    }
    world.querySelectorAll("[data-cc-st]").forEach((b) => b.addEventListener("click", () => { Campaign._click(); this.open(b.dataset.ccSt); }));
    world.querySelectorAll("[data-cc-u]").forEach((b) => b.addEventListener("click", () => { Campaign._click(); this.open("u" + b.dataset.ccU); }));
    world.querySelectorAll("[data-cc-t]").forEach((b) => b.addEventListener("click", () => { Campaign._click(); this.open("t" + b.dataset.ccT); }));
  },
  canAny(st) {
    const lv = this.lv(st), d = CAMP_STATIONS[st];
    if (lv === 0) return !!d.build && Campaign.canPay(d.build);
    if (lv < d.max && Campaign.canPay(d.up[lv])) return true;
    const it = CAMP_ITEMS[st].some((id) => { const u = this.itemDef(id), l = Campaign.upLevel(id); return u && l < u.max && campReq(l + 1, u.max) <= lv && Campaign.canPay(u.cost[l]); });
    if (it) return true;
    if (st === "joyeria") return CampaignCraft.GEMS.some((g) => Campaign.canPay(g.cost) && CampaignCraft.gem(g.id) < 99);
    return !CampaignCraft.reserveFull() && CampaignCraft.DEFS.some((d) => d.st === st && Campaign.canPay(CampaignCraft.cost(d, lv)));
  },

  // ---------- Panel ----------
  _bgClose(e) { if (this.sel && e.target.isConnected && !e.target.closest(".cc-sprite, .cc-panel")) { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); this.close(); } },
  open(id) { if (typeof Music !== "undefined" && Music.setCamp) Music.setCamp(true); this.sel = id; this._draw(); this._panelOpen(); },
  close() { this.sel = null; if (this._sc) { this._sc.classList.remove("cc-open"); this._sc.querySelector("#cc-panel").classList.remove("cc-panel--on"); } this._draw(); },
  _panelOpen(instant) { this._panel(); const sc = this._sc; sc.classList.add("cc-open"); const p = sc.querySelector("#cc-panel"); if (instant) { p.style.transition = "none"; p.classList.add("cc-panel--on"); void p.offsetWidth; p.style.transition = ""; } else requestAnimationFrame(() => p.classList.add("cc-panel--on")); },
  _head(icon, img, title, sub) {
    return `<div class="cc-ph"><div class="cc-ph__ic">${img ? `<img src="${img}" alt="">` : `<i class="ph-fill ${icon}"></i>`}</div><div class="cc-ph__tt"><h3>${title}</h3>${sub}</div><button type="button" class="backpack-close-btn cc-x" id="cc-x" aria-label="${this.t("cc_close")}"><i class="ph ph-x backpack-close-btn__icon"></i></button></div>`;
  },
  _sw() { return `<div class="cc-sw">${CAMP_ORDER.map((k) => `<button type="button" data-cc-sw="${k}" class="${this.sel === k ? "on" : ""}${this.lv(k) ? "" : " dim"}" aria-label="${this.t("cc_" + k)}"><i class="ph-fill ${CAMP_STATIONS[k].icon}"></i><span>${this.t("cc_" + k)}</span></button>`).join("")}</div>`; },
  _pips(l, m) { return `<span class="camp-pips">${Array.from({ length: m }, (_, i) => `<i class="camp-pip${i < l ? " camp-pip--on" : ""}"></i>`).join("")}</span>`; },
  // Los números de las descripciones (los que cambian con el nivel) salen en amarillo.
  _nums(h) { return String(h == null ? "" : h).split(/(<[^>]*>)/).map((p) => (p.startsWith("<") ? p : p.replace(/\d+(?:[.,]\d+)?(?:\s?%)?/g, (m) => `<b class="cc-num">${m}</b>`))).join(""); },
  _card({ icon, ic, acc, n, d, nx, foot, lock, on, img }) {
    d = this._nums(d); nx = nx ? this._nums(nx) : nx;
    return `<div class="camp-card camp-card--rel cc-card${on ? " camp-card--on" : ""}${lock ? " cc-card--lock" : ""}" style="--acc:${acc || "#ffcf3f"}"><div class="camp-card__head"><span class="camp-card__badge${ic ? " camp-card__badge--img" : ""}">${ic || `<i class="ph-fill ${icon} camp-card__icon"></i>`}</span><div class="camp-card__txt"><b>${n}</b><span>${d}</span>${nx ? `<span class="gear-next"><b>${this.t("cc_next")}:</b> ${nx}</span>` : ""}</div></div>${foot ? `<div class="camp-card__foot">${foot}</div>` : ""}</div>`;
  },
  _btn(label, attrs, dis, cls) { return `<button type="button" class="camp-up__buy ${cls || ""}" ${attrs} ${dis ? "disabled" : ""}>${label}</button>`; },
  _panel() {
    const p = this._sc.querySelector("#cc-panel"), keep = p.querySelector("#cc-body"); const sc0 = keep ? keep.scrollTop : this._scroll;
    const id = this.sel; if (!id) return;
    p.innerHTML = /^u\d$/.test(id) ? this._unitHtml(+id.slice(1)) : /^t\d$/.test(id) ? this._tombHtml(+id.slice(1)) : this._stHtml(id);
    this._bindPanel(p);
    const b = p.querySelector("#cc-body"); if (b) { b.scrollTop = sc0; b.addEventListener("scroll", () => { this._scroll = b.scrollTop; }, { passive: true }); }
  },
  // Ventana de una tumba: epitafio, cómo murió (con el icono de la causa) y nivel/capítulo.
  _tombHtml(j) {
    const t = (k, v) => this.t(k, v), tb = this.campTombs()[j];
    if (!tb) { this.sel = null; return ""; }
    const nm = UNIT_TYPES[tb.t].name;
    const body = `<div class="camp-card camp-card--rel cc-card cc-epi" style="--acc:#ffcf3f"><div class="camp-card__head"><span class="camp-card__badge"><i class="ph-fill ph-quotes camp-card__icon"></i></span><div class="camp-card__txt"><b>«${CampaignTombs.epitaph(tb, nm)}»</b><span>— ${t("cc_tomb_epi")}</span></div></div></div>`
      + `<h4 class="cc-h"><i class="ph-fill ph-skull"></i> ${t("cc_tomb_how")}</h4>`
      + `<div class="camp-card camp-card--rel cc-card" style="--acc:#e0566b"><div class="camp-card__head"><span class="camp-card__badge"><i class="ph-fill ${CampaignTombs.icon(tb)} camp-card__icon"></i></span><div class="camp-card__txt"><b>${CampaignTombs.name(tb)}</b><span>${CampaignTombs.how(tb, nm)}</span></div></div></div>`
      + `<div class="cc-stats"><span class="cc-stat"><b>${tb.lv + 1}</b>${t("cc_tomb_lvl")}</span><span class="cc-stat"><b>${tb.ch}</b>${t("cc_tomb_ch")}</span></div>`;
    return this._head("", CAMP_TOMB_IMG, nm, `<p class="cc-sub"><i class="ph-fill ph-skull"></i> ${t("cc_tomb_here")} · <b class="cc-lvb cc-lvb--in">${t("cc_lv", { n: tb.lv + 1 })}</b></p>`) + `<div class="cc-body" id="cc-body">${body}</div>`;
  },
  _stHtml(st) {
    const t = (k, v) => this.t(k, v), d = CAMP_STATIONS[st], lv = this.lv(st);
    let body = "";
    if (lv === 0) {
      body = `<p class="cc-note">${t("cc_" + st + "_d")} ${t("cc_build_p")}</p>` + this._card({ icon: d.icon, acc: "#e08a3c", n: t("cc_build_t", { n: t("cc_" + st) }), d: t("cc_build_d"), foot: `<span class="camp-costs">${Campaign._costHtml(d.build)}</span>${this._btn(`<i class="ph-fill ph-hammer"></i> ${t("cc_build")}`, `data-cc-build="${st}"`, !Campaign.canPay(d.build))}` });
    } else {
      if (lv < d.max) body += this._card({ icon: "ph-arrow-fat-up", acc: "#6fdc6f", n: t("cc_up_t", { n: t("cc_" + st), l: this.roman(lv + 1) }), d: t("cc_up_" + st), foot: `<span class="camp-costs">${Campaign._costHtml(d.up[lv])}</span>${this._btn(`<i class="ph-fill ph-arrow-fat-up"></i> ${t("cc_up")}`, `data-cc-up="${st}"`, !Campaign.canPay(d.up[lv]))}` });
      if (st === "fogata") body += this._recruitHtml();
      if (st === "joyeria") body += this._gemHtml(lv);
      if (st === "alquimia" || st === "forja" || st === "sastreria") body += this._craftHtml(st, lv);
      if (st === "joyeria") body += this._talHtml();
      const H = { sastreria: ["ph-handbag", "cc_h_bag"], joyeria: ["ph-infinity", "cr_h_perp"] }[st];
      if (CAMP_ITEMS[st].length) body += `<h4 class="cc-h"><i class="ph-fill ${H[0]}"></i> ${t(H[1])}</h4>` + (st === "joyeria" ? `<p class="cc-note">${t("cr_h_perp_d")}</p>` : "");
      body += CAMP_ITEMS[st].map((id) => {
        const u = this.itemDef(id); if (!u) return "";
        const l = Campaign.upLevel(id), max = l >= u.max, rq = campReq(l + 1, u.max), gated = !max && rq > lv;
        const foot = `<span>${this._pips(l, u.max)}</span>` + (max ? `<span class="cc-maxed">${t("cc_max")}</span>` : gated ? `<span class="cc-lockline"><i class="ph-fill ph-lock-simple"></i> ${t("cc_need", { n: t("cc_" + st), l: this.roman(rq) })}</span>` : `<span class="camp-costs">${Campaign._costHtml(u.cost[l])}</span>${this._btn(l ? t("cc_up") : t("cc_get"), `data-cc-item="${id}"`, !Campaign.canPay(u.cost[l]))}`);
        return this._card({ icon: u.icon, ic: u.img ? CampaignCraft.ic(u) : "", acc: gated ? "#6a5f80" : "#8fb4ff", n: t("cmp_up_" + id), d: t("cmp_up_" + id + "_d"), lock: gated, on: max, foot });
      }).join("");
    }
    return this._head(d.icon, CAMP_IMG[st], t("cc_" + st), lv ? `<p class="cc-sub"><b class="cc-lvb cc-lvb--in">${this.roman(lv)}</b></p>` + this._pips(lv, d.max) : `<p class="cc-sub">${t("cc_unbuilt")}</p>`) + this._sw() + `<div class="cc-body" id="cc-body">${body}</div>`;
  },
  // ---------- Reclutar (Fogata): desbloquear unidades de otras razas y contratarlas ----------
  _unl() { return this._up().unl || 0; },
  _world(t) { return CAMP_RACE_WORLD[UNIT_TYPES[t].raceId] || 1; },
  _open(t) { return Campaign.worldOpen(this._world(t)); }, // ¿ya se pueden comprar las unidades de su mundo?
  _isUnl(t) { const i = this._allTypes().indexOf(t); return CAMP_START_UNITS.includes(t) || (Campaign.tester() && this._open(t)) || (Math.floor(this._unl() / Math.pow(2, i)) % 2) === 1; },
  _unlCost(t) { const p = Units.recruitPriceFor(t); if (this._world(t) === 1) return { roca: p * 4, metal: p * 2 }; return { roca: p * 4, metal: p * 2, colmillo: p + 1, seda: Math.ceil(p / 2) }; },
  _hireCost(t) { const p = Units.recruitPriceFor(t); return { madera: p * 6, metal: p * 2, colmillo: p, lana: p * 2 }; },
  unlock(t) { if (this._isUnl(t) || !this._open(t) || !this._paid(this._unlCost(t))) return; const i = this._allTypes().indexOf(t); this._up().unl = this._unl() + Math.pow(2, i); this._done("buy"); },
  // Despedir: la unidad se va y su objeto pasa a la reserva; si no cabe, se avisa de que se perderá.
  askDismiss(i) {
    const list = this.campUnits(), r = list[i]; if (!r || r.virtual) return;
    const t = (k, v) => this.t(k, v), C = CampaignCraft, d = r.item && C.byCode(r.item.c), fits = !d || C.reserve().length < C.reserveMax();
    document.querySelectorAll(".cc-modal").forEach((e) => e.remove());
    const msg = !d ? t("cc_dis_ok") : fits ? t("cc_dis_ok") + " " + t("cc_dis_res", { o: C.name(d) }) : t("cc_dis_lost", { o: C.name(d) });
    const m = document.createElement("div"); m.className = "cc-modal";
    m.innerHTML = `<div class="cc-modal__box"><h4 class="cc-h"><i class="ph-fill ${fits ? "ph-sign-out" : "ph-warning"}"></i> ${t("cc_dis_t", { n: UNIT_TYPES[r.t].name })}</h4><p class="cc-note">${msg}</p>`
      + (d ? `<div class="cc-modal__new">${C.ic(d)}<span>${C.name(d)} · ${t("cr_lvl", { n: r.item.l })}</span></div>` : "")
      + `<div class="cc-modal__btns"><button type="button" class="camp-up__buy" data-go="1"><i class="ph-fill ph-sign-out"></i> ${t("cc_dis_go")}</button><button type="button" class="camp-up__buy" data-go="0"><i class="ph-fill ph-x"></i> ${t("cc_dis_no")}</button></div></div>`;
    document.body.appendChild(m);
    const fin = (go) => { m.remove(); if (typeof SFX !== "undefined" && SFX.click) SFX.click(); if (go) this.dismiss(i); };
    m.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); fin(b.dataset.go === "1"); }));
    m.addEventListener("click", (ev) => { if (ev.target === m) fin(false); });
  },
  dismiss(i) {
    const list = this.campUnits(), r = list[i]; if (!r || r.virtual) return;
    const C = CampaignCraft;
    if (r.item) { const res = C.reserve(); if (res.length < C.reserveMax()) { res.push(r.item); C._saveReserve(res); } }
    list.splice(i, 1); this._saveRoster(list);
    this.sel = null; if (this._sc) { this._sc.classList.remove("cc-open"); const p = this._sc.querySelector("#cc-panel"); if (p) p.classList.remove("cc-panel--on"); }
    this._done("dropFail");
  },
  hire(t) {
    if (!this._isUnl(t) || this.campUnits().length >= this.rosterMax() || !this._paid(this._hireCost(t))) return;
    const list = this.campUnits(); list.forEach((r) => delete r.virtual); list.push({ t, hurt: 0, xp: 0, st: [0, 0, 0, 0, 0], xh: 0, item: null });
    this._saveRoster(list); this._done("passSuccess");
  },
  _recruitHtml() {
    const t = (k, v) => this.t(k, v), n = this.campUnits().length, full = n >= this.rosterMax();
    let h = `<h4 class="cc-h"><i class="ph-fill ph-users-three"></i> ${t("cc_h_hire")} · ${n}/${this.rosterMax()}</h4><p class="cc-note">${t("cc_hire_d")}</p>`;
    return h + this._allTypes().map((ty) => {
      const u = UNIT_TYPES[ty], unl = this._isUnl(ty), c = unl ? this._hireCost(ty) : this._unlCost(ty);
      if (!unl && !this._open(ty)) { // su mundo aún no se ha abierto: se ve, pero no se compra
        const w = this._world(ty), has = CAMPAIGN_WORLDS.some((x) => x.id === w);
        return this._card({ icon: "ph-user", img: u.spriteUrl, acc: "#6a5f80", n: u.name, d: t("cc_race_" + u.raceId), foot: `<span class="cc-lockline"><i class="ph-fill ph-lock-simple"></i> ${t(has ? "cc_world_gate" : "cc_world_soon", { w })}</span>`, lock: true });
      }
      const foot = `<span class="camp-costs">${Campaign._costHtml(c)}</span>` + (unl ? this._btn(`<i class="ph-fill ph-user-plus"></i> ${t("cc_hire")}`, `data-cc-hire="${ty}"`, full || !Campaign.canPay(c)) : this._btn(`<i class="ph-fill ph-lock-key-open"></i> ${t("cc_unlock")}`, `data-cc-unl="${ty}"`, !Campaign.canPay(c)));
      return this._card({ icon: "ph-user", img: u.spriteUrl, acc: unl ? "#6fdc6f" : "#6a5f80", n: u.name, d: t("cc_race_" + u.raceId), foot, lock: !unl });
    }).join("");
  },
  _rowFor(e, extra) {
    const C = CampaignCraft, d = C.byCode(e.c), t = (k, v) => this.t(k, v);
    return `<div class="cc-item cc-item--eq"><div class="cc-item__hd"><span class="cc-item__ic${d.img ? " cc-item__ic--img" : ""}">${C.ic(d)}</span><div class="cc-item__nm"><b>${C.name(d)}</b><small class="cc-lvt">${t("cr_lvl", { n: e.l })}</small></div></div><p class="cc-item__ds">${C.desc(d, e.l)}${d.kind === "gear" ? `<span class="cc-item__du">${C.durTxt(e.u, true)}</span>` : ""}</p>${extra ? `<div class="cc-item__ac">${extra}</div>` : ""}</div>`;
  },
  // Reserva: lo fabricado espera aquí hasta que se equipa a una unidad.
  _reserveHtml() {
    const C = CampaignCraft, t = (k, v) => this.t(k, v), list = C.reserve(), m = C.reserveMax();
    return `<h4 class="cc-h"><i class="ph-fill ph-package"></i> ${t("cr_reserve")} · ${list.length}/${m}</h4>` + (list.length ? list.map((e, i) => this._rowFor(e, this._btn(`<i class="ph-fill ph-trash"></i> ${t("cr_toss")}`, `data-cr-toss="${i}"`, false))).join("") : `<p class="cc-note">${t("cr_reserve_empty")}</p>`);
  },
  _craftHtml(st, lv) {
    const C = CampaignCraft, t = (k, v) => this.t(k, v);
    const full = C.reserveFull();
    return this._reserveHtml() + `<h4 class="cc-h"><i class="ph-fill ${st === "alquimia" ? "ph-flask" : st === "forja" ? "ph-sword" : "ph-scarf"}"></i> ${t("cc_h_" + st)} · ${t("cr_lvl", { n: lv })}</h4>` + C.DEFS.filter((d) => d.st === st).map((d) => {
      const cost = C.cost(d, lv);
      return this._card({ icon: d.icon, ic: d.img ? C.ic(d) : "", acc: d.kind === "pot" ? "#c58bff" : "#e08a3c", n: C.name(d), d: C.desc(d, lv) + (d.kind === "gear" ? `<br><small>${C.durTxt(C.uses(lv))}</small>` : ""),
        foot: `<span class="camp-costs">${Campaign._costHtml(cost)}</span>${this._btn(`<i class="ph-fill ph-hammer"></i> ${t("cr_craft")}`, `data-cr-craft="${d.id}"`, !Campaign.canPay(cost))}` });
    }).join("");
  },
  // Joyería: gemas de colores (se funden con recursos) y cuántos talismanes tienes de cada color.
  _gemHtml(lv) {
    const C = CampaignCraft, t = (k, v) => this.t(k, v), y = C.gemYield(lv);
    return `<h4 class="cc-h"><i class="ph-fill ph-diamond"></i> ${t("cr_gems")}</h4><p class="cc-note">${t("cr_gems_d")} ${t("cr_gem_yield", { n: y })}</p>`
      + `<div class="cc-gems">${C.GEMS.map((g) => `<span class="cc-gem" style="--gc:${g.c}" data-tip="${t("cr_gem_" + g.id)}">${C.ic(g, "cr-ic--sm")}<b>${C.gem(g.id)}</b></span>`).join("")}</div>`
      + C.GEMS.map((g) => this._card({ icon: "ph-diamond", ic: C.ic(g), acc: g.c, n: t("cr_gem_" + g.id), d: t("cr_have", { n: C.gem(g.id) }), foot: `<span class="camp-costs">${Campaign._costHtml(g.cost)}</span>${this._btn(`<i class="ph-fill ph-fire"></i> ${t("cr_melt")} ×${y}`, `data-cr-melt="${g.id}"`, !Campaign.canPay(g.cost) || C.gem(g.id) >= 99)}` })).join("");
  },
  _talHtml() {
    if (typeof CampaignGear === "undefined") return "";
    const t = (k, v) => this.t(k, v); CampaignGear.sanitize();
    const eq = CampaignGear.equippedList(), m = CampaignGear.slots();
    let h = `<h4 class="cc-h"><i class="ph-fill ph-medal"></i> ${t("cr_h_slot")} · ${eq.length}/${m}</h4><div class="cc-slots">${Array.from({ length: 4 }, (_, i) => {
      if (i < eq.length) return `<button type="button" class="cc-slot cc-slot--full" data-gear-eq="${eq[i].id}" style="--acc:${eq[i].acc}"><i class="ph-fill ${eq[i].icon}"></i><span>${t("cmp_g_" + eq[i].id + "_n").split(" ")[0]}</span><small>${t("cc_remove")}</small></button>`;
      if (i < m) return `<div class="cc-slot cc-slot--free"><i class="ph ph-plus"></i><span>${t("cc_free")}</span></div>`;
      return `<div class="cc-slot cc-slot--lock"><i class="ph-fill ph-lock-simple"></i><span>${t("cc_slot_lock", { n: this.roman(i) })}</span></div>`;
    }).join("")}</div><p class="cc-note">${t("cr_h_slot_d")} ${t("cc_slots", { n: m })}</p>`;
    h += GEAR_DEFS.map((d) => this._gearCard(d)).join("");
    return h;
  },
  _gearCard(d) {
    const G = CampaignGear, t = (k, v) => this.t(k, v), lv = G.level(d.id), jl = this.lv("joyeria"), max = lv >= d.max, on = G.equipped(d.id), gated = !max && lv + 1 > jl;
    const twist = d.twist && t("cmp_g_" + d.id + "_t") ? `<span class="gear-twist${lv >= d.twist ? " gear-twist--on" : ""}"><i class="ph-fill ph-${lv >= d.twist ? "check-circle" : "lock-simple"}"></i> <b>${t("cmp_g_twist")} ${d.twist}:</b> ${t("cmp_g_" + d.id + "_t")}</span>` : "";
    const buy = max ? "" : gated ? `<span class="cc-lockline"><i class="ph-fill ph-lock-simple"></i> ${t("cc_need", { n: t("cc_joyeria"), l: this.roman(lv + 1) })}</span>` : `<span class="camp-costs">${Campaign._costHtml(d.cost[lv])}</span>`;
    const foot = `<span>${this._pips(lv, d.max)}</span>` + buy +
      `<span class="cc-btns">${lv > 0 ? this._btn(on ? t("cmp_g_unequip") : G.freeSlots() > 0 ? t("cmp_g_equip") : t("cmp_g_full"), `data-gear-eq="${d.id}"`, !on && G.freeSlots() <= 0, on ? "camp-up__buy--on" : "") : ""}${max || gated ? "" : this._btn(lv ? t("cmp_g_up") : t("cmp_g_get"), `data-gear-buy="${d.id}"`, !Campaign.canPay(d.cost[lv]))}</span>`;
    return this._card({ icon: d.icon, acc: d.acc, n: t("cmp_g_" + d.id + "_n"), d: G._desc(d, lv || 1) + twist, nx: !max && lv > 0 ? G._desc(d, lv + 1) : "", on, lock: gated && lv === 0, foot });
  },
  _unitHtml(i) {
    const t = (k, v) => this.t(k, v), r = this.campUnits()[i]; if (!r) return "";
    const type = UNIT_TYPES[r.t], max = this.unitMax(r), hp = this.unitHp(r), pc = hp / max * 100, cls = pc <= 35 ? "low" : pc <= 70 ? "mid" : "";
    const lvl = this.unitLvl(r), L = typeof UNITXP_LEVELS !== "undefined" ? UNITXP_LEVELS : [4, 10, 18];
    const stats = ["aguante", "movimiento", "fuerza", "agilidad", "percepcion"].map((k, j) => `<span class="cc-stat"><b>${(type[k] || 0) + r.st[j]}</b>${t("cc_stat_" + k)}</span>`).join("");
    const heal = this._card({ icon: "ph-heart", acc: "#e0566b", n: t("cc_hp", { a: hp, b: max }), d: `<div class="cc-hp ${cls}"><i style="width:${pc}%"></i></div>${r.hurt ? t("cc_heal_h") : t("cc_full")}`,
      foot: r.hurt ? `<span class="camp-costs">${Campaign._costHtml({ madera: this.healCost(r.hurt) })}</span>${this._btn(`<i class="ph-fill ph-heart"></i> ${t("cc_heal")}`, `data-cc-heal="${i}"`, !Campaign.canPay({ madera: this.healCost(r.hurt) }))}` : "" });
    const xp = `<div class="cc-xp"><span>${t("cc_xp")}</span><div class="cc-xp__bar">${L.map((hi, k) => { const lo = k ? L[k - 1] : 0; return `<i><s style="width:${Math.max(0, Math.min(1, (r.xp - lo) / (hi - lo))) * 100}%"></s></i>`; }).join("")}</div></div>`;
    const C = CampaignCraft, res = C.reserve();
    const cur = r.item ? this._rowFor(r.item, this._btn(`<i class="ph-fill ph-package"></i> ${t("cr_unequip")}`, "data-cr-unequip=\"1\"", false))
      : `<div class="cc-item cc-item--empty"><span class="cc-item__ic"><i class="ph ph-plus"></i></span><div class="cc-item__tx"><b>${t("cc_item_none")}</b></div></div>`;
    const picks = res.map((e, k) => { const d = C.byCode(e.c); return `<button type="button" class="cc-pk" data-cr-equip="${k}">${C.ic(d)}<span>${C.name(d)} · ${t("cr_lvl", { n: e.l })}</span></button>`; });
    const pick = picks.length ? `<p class="cc-note">${r.item ? t("cc_item_swap") : t("cc_unit_pick")}</p><div class="cc-picks">${picks.join("")}</div>` : (r.item ? "" : `<p class="cc-note">${t("cc_item_empty")}</p>`);
    const pot = cur + pick;
    const body = (r.virtual ? `<p class="cc-note">${t("cc_recruit_d")}</p>` : "") + `<div class="cc-stats">${stats}</div>${xp}${heal}<h4 class="cc-h"><i class="ph-fill ph-backpack"></i> ${t("cc_unit_item")}</h4>${pot}` + (r.virtual ? "" : `<div class="cc-dismiss">${this._btn(`<i class="ph-fill ph-sign-out"></i> ${t("cc_dismiss")}`, `data-cc-dismiss="${i}"`, false)}</div>`);
    return this._head("", type.spriteUrl, type.name, `<p class="cc-sub">${t("cc_unit")} · <b class="cc-lvb cc-lvb--in">${t("cc_lv", { n: lvl + 1 })}</b> · ${hp}/${max}</p>`) + this._sw() + `<div class="cc-body" id="cc-body">${body}</div>`;
  },
  _bindPanel(p) {
    const on = (sel, fn) => p.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
    on("#cc-x", () => { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); this.close(); });
    on("[data-cc-sw]", (b) => { Campaign._click(); this.open(b.dataset.ccSw); });
    on("[data-cc-build]", (b) => this.build(b.dataset.ccBuild));
    on("[data-cc-up]", (b) => this.upgrade(b.dataset.ccUp));
    on("[data-cc-item]", (b) => this.buyItem(b.dataset.ccItem));
    on("[data-cr-craft]", (b) => CampaignCraft.craft(b.dataset.crCraft));
    on("[data-cr-melt]", (b) => CampaignCraft.melt(b.dataset.crMelt));
    on("[data-cr-toss]", (b) => CampaignCraft.discard(+b.dataset.crToss));
    on("[data-cr-equip]", (b) => CampaignCraft.equip(+this.sel.slice(1), +b.dataset.crEquip));
    on("[data-cr-unequip]", () => CampaignCraft.unequip(+this.sel.slice(1)));
    on("[data-cc-hire]", (b) => this.hire(b.dataset.ccHire));
    on("[data-cc-dismiss]", (b) => this.askDismiss(+b.dataset.ccDismiss));
    on("[data-cc-unl]", (b) => this.unlock(b.dataset.ccUnl));
    on("[data-cc-heal]", (b) => this.heal(+b.dataset.ccHeal));
    if (typeof CampaignGear !== "undefined") {
      on("[data-gear-buy]", (b) => CampaignGear.buyLevel(b.dataset.gearBuy));
      on("[data-gear-eq]", (b) => CampaignGear.toggle(b.dataset.gearEq));
    }
  },
};
