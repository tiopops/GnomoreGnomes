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
const CAMP_STATIONS = {
  fogata: { icon: "ph-campfire", max: 3, build: null, up: [null, { madera: 12, roca: 6 }, { madera: 24, roca: 14, metal: 4 }] },
  forja: { icon: "ph-hammer", max: 3, build: { roca: 8, metal: 2 }, up: [null, { roca: 16, metal: 5, colmillo: 4 }, { roca: 28, metal: 10, colmillo: 10 }] },
  sastreria: { icon: "ph-scissors", max: 3, build: { madera: 10, lana: 6 }, up: [null, { madera: 18, lana: 12, seda: 2 }, { madera: 30, lana: 24, seda: 6 }] },
  joyeria: { icon: "ph-diamond", max: 3, build: { roca: 10, metal: 4, colmillo: 3 }, up: [null, { roca: 18, metal: 8, colmillo: 6, seda: 2 }, { roca: 30, metal: 14, colmillo: 12, seda: 5 }] },
  alquimia: { icon: "ph-flask", max: 3, build: { madera: 8, roca: 6, hierba: 6 }, up: [null, { madera: 14, roca: 12, hierba: 12, seda: 2 }, { madera: 24, roca: 20, hierba: 20, seda: 5 }] },
};
// Qué mejoras (ids de CAMPAIGN_UPGRADES) vive en cada profesión.
const CAMP_ITEMS = {
  fogata: ["turnos", "prorroga", "prov", "vision"],
  forja: ["arma", "armadura", "cazador"],
  sastreria: ["saco", "carga", "pop", "botin", "recolector"],
  alquimia: ["seguro"],
  joyeria: [],
};
// Material de la profesión que piden sus mejoras a partir del nivel 2 (hace que el botín importe).
const CAMP_ITEM_MAT = { joyeria: "colmillo", forja: "colmillo", sastreria: "lana", alquimia: "hierba" };
// Mejora nueva: el saco de dormir (las demás ya existían).
if (typeof CAMPAIGN_UPGRADES !== "undefined" && !CAMPAIGN_UPGRADES.some((u) => u.id === "saco")) {
  CAMPAIGN_UPGRADES.push({ id: "saco", cat: "ejercito", icon: "ph-bed", max: 3, cost: [{ madera: 6, lana: 4, p: 2 }, { madera: 10, lana: 8, seda: 1, p: 4 }, { madera: 16, lana: 14, seda: 3, p: 6 }] });
}
(function addItemMats() {
  if (typeof CAMPAIGN_UPGRADES === "undefined") return;
  Object.keys(CAMP_ITEM_MAT).forEach((st) => CAMP_ITEMS[st].forEach((id) => {
    const u = CAMPAIGN_UPGRADES.find((x) => x.id === id);
    if (u && id !== "saco") u.cost.forEach((c, i) => { if (i > 0 && !c[CAMP_ITEM_MAT[st]]) c[CAMP_ITEM_MAT[st]] = 3 * i; });
  }));
})();
const campReq = (n, max) => (max <= 3 ? n : Math.ceil(n * 3 / max)); // profesión necesaria para el nivel n de una mejora

// Botín: cada enemigo suelta cada material con su probabilidad. [prob, mín, máx]
const CAMP_DROPS = [
  { id: "neutral", icon: "ph-skull", t: { madera: [.35, 1, 2], lana: [.4, 1, 2], hierba: [.3, 1, 2], colmillo: [.12, 1, 1], seda: [.04, 1, 1] } },
  { id: "jabato", icon: "ph-paw-print", t: { madera: [.3, 1, 2], lana: [.7, 1, 3], hierba: [.3, 1, 2], colmillo: [.6, 1, 2], seda: [.04, 1, 1] } },
  { id: "arana", icon: "ph-bug", t: { madera: [.3, 1, 2], lana: [.2, 1, 1], hierba: [.3, 1, 2], colmillo: [.1, 1, 1], seda: [.65, 1, 2] } },
  { id: "camp", icon: "ph-tent", t: { roca: [.5, 1, 3], lana: [.6, 2, 3], hierba: [.45, 1, 3], colmillo: [.3, 1, 2], seda: [.1, 1, 1] } },
  { id: "boss", icon: "ph-crown", t: { metal: [.8, 2, 4], colmillo: [.9, 2, 4], seda: [.65, 1, 3], lana: [.7, 3, 5], hierba: [.5, 2, 4] } },
];
// Pociones: duran unos turnos desde el primer turno de la fase. stat = estadística de UnitXP; heal = cura al empezar.
const CAMP_POTIONS = [
  { id: "vigor", icon: "ph-sneaker", stat: "movimiento", turns: 3, req: 1, cost: { hierba: 2, madera: 1 } },
  { id: "cura", icon: "ph-first-aid-kit", heal: 5, turns: 0, req: 1, cost: { hierba: 3 } },
  { id: "furia", icon: "ph-fire", stat: "fuerza", turns: 3, req: 2, cost: { hierba: 3, colmillo: 1 } },
  { id: "reflejos", icon: "ph-wind", stat: "agilidad", turns: 3, req: 2, cost: { hierba: 3, lana: 1 } },
  { id: "ojo", icon: "ph-eye", stat: "percepcion", turns: 4, req: 3, cost: { hierba: 4, seda: 1 } },
  { id: "antidoto", icon: "ph-shield-plus", antidote: true, turns: 0, req: 2, cost: { hierba: 3, seda: 1 } },
];
// Armas (Forja) y prendas de tela (Sastrería): ocupan el hueco de objeto de la unidad (código 11-13 y 21-23), duran tantas fases como nivel tenga el taller.
const CAMP_GEAR = [
  { id: "arma1", code: 11, st: "forja", tier: 1, icon: "ph-knife", stats: { fuerza: 1 }, cost: { metal: 2, colmillo: 2 } },
  { id: "arma2", code: 12, st: "forja", tier: 2, icon: "ph-axe", stats: { fuerza: 2 }, cost: { metal: 5, colmillo: 5, roca: 6 } },
  { id: "arma3", code: 13, st: "forja", tier: 3, icon: "ph-hammer", stats: { fuerza: 3 }, cost: { metal: 9, colmillo: 9, roca: 12, seda: 2 } },
  { id: "ropa1", code: 21, st: "sastreria", tier: 1, icon: "ph-scarf", stats: { movimiento: 1 }, cost: { lana: 4, madera: 3 } },
  { id: "ropa2", code: 22, st: "sastreria", tier: 2, icon: "ph-t-shirt", stats: { movimiento: 1, agilidad: 1 }, cost: { lana: 8, seda: 3 } },
  { id: "ropa3", code: 23, st: "sastreria", tier: 3, icon: "ph-crown-simple", stats: { movimiento: 1, agilidad: 1, percepcion: 1 }, cost: { lana: 14, seda: 7, hierba: 6 } },
];
const CAMP_ROSTER_MAX = 5; // máximo de unidades en la plantilla
// Razas y unidades que se pueden desbloquear y contratar desde la Fogata.
const CAMP_HIRE_RACES = ["mushboom_forest", "colinas_rockntroll", "equipo_enmurallado", "equipo_surcanubes"];

(function registerCampStrings() {
  const es = {
    cmp_tab_camp: "CAMPAMENTO", cc_back: "Volver", cc_go: "SALIR A LA BATALLA", cc_close: "Cerrar", cc_sum_t: "{a}/{b} talismanes", cc_sum_p: "{a}/{b} pociones", cc_sum_h: "{n} herida(s)",
    cc_fogata: "Fogata", cc_forja: "Forja", cc_sastreria: "Sastrería", cc_alquimia: "Alquimia",
    cc_fogata_d: "El corazón del campamento: tiempo, provisiones y nuevos reclutas.", cc_forja_d: "Armas y armaduras: mejoras para siempre.", cc_sastreria_d: "Sacos de dormir, mochilas y estandartes.", cc_alquimia_d: "Pociones que duran unos turnos al empezar la fase.",
    cc_unbuilt: "Sin construir", cc_build: "Construir", cc_build_t: "Construir {n}", cc_build_d: "Se levanta en un momento y siempre estará en tu campamento.", cc_build_p: "Construye este puesto con recursos para empezar a usarlo.",
    cc_up_t: "Mejorar {n} a nivel {l}", cc_up_f: "Mejoras más potentes y más tiempo.", cc_up_o: "Desbloquea el siguiente nivel de todo lo de este puesto.", cc_up: "Mejorar", cc_get: "Conseguir", cc_max: "MÁX.",
    cc_need: "Sube {n} a nivel {l}", cc_next: "Siguiente",
    cc_h_tal: "TALISMANES", cc_h_ext: "EXTRACCIÓN", cc_h_com: "COMBATE", cc_h_army: "EJÉRCITO Y CARGA", cc_h_kit: "BOTIQUÍN", cc_h_pot: "POCIONES · las llevas a la fase", cc_h_fairy: "TALISMÁN DE HADA",
    cc_slots: "Equipas hasta {n} talismanes. Sube la joyería para llevar más.", cc_free: "Libre", cc_slot_lock: "Joyería nivel {n}", cc_remove: "quitar",
    cc_pot_hint: "Fabrica pociones y dáselas a tus unidades. Se beben solas al empezar la fase.", cc_have: "Tienes", cc_craft: "Fabricar", cc_pot_lock: "Alquimia nivel {n}",
    cc_unit: "Unidad", cc_lv: "Nv {n}", cc_hp: "Vida {a}/{b}", cc_heal_h: "Se cura junto a la fogata. Una madera por punto de vida.", cc_full: "En plena forma.", cc_heal: "Curar",
    cc_unit_pot: "POCIÓN PARA LA FASE", cc_unit_nopot: "Construye la Alquimia para fabricar pociones.", cc_unit_nostock: "No tienes pociones. Fabrícalas en la Alquimia.", cc_unit_pick: "Elige una poción: se bebe sola al empezar la fase.",
    cc_rest: "Con el saco de dormir, la unidad recupera un {p}% de vida al terminar cada fase.", cc_norest: "Con un saco de dormir (Sastrería) las unidades recuperan vida solas después de cada fase.",
    cc_recruit: "Recluta", cc_recruit_d: "Aún no tienes plantilla: saldrás con un recluta. Los que extraigas con vida se quedan aquí.",
    cc_stats: "ESTADÍSTICAS", cc_xp: "EXPERIENCIA",
    cc_drop_boss: "Jefe", cc_drop_neutral: "Neutral del escenario", cc_drop_camp: "Campamento enemigo", cc_per: "por baja", cc_common: "Común", cc_unc: "Poco común", cc_rare: "Raro", cc_map_src: "Se recoge de las fuentes del mapa y se extrae al terminar la fase.",
    cc_res_madera: "Madera", cc_res_roca: "Roca", cc_res_metal: "Metal", cc_res_lana: "Retal de lana", cc_res_seda: "Seda de araña", cc_res_hierba: "Fibraespora", cc_res_colmillo: "Colmillo", cc_res_pts: "Puntos",
    cc_pot_vigor: "Poción de vigor", cc_pot_vigor_d: "+1 de movimiento durante 3 turnos.", cc_pot_cura: "Poción de curación", cc_pot_cura_d: "Cura 5 de vida al entrar en la fase.", cc_pot_furia: "Poción de furia", cc_pot_furia_d: "+1 de fuerza durante 3 turnos.",
    cc_pot_reflejos: "Poción de reflejos", cc_pot_reflejos_d: "+1 de agilidad durante 3 turnos.", cc_pot_antidoto: "Antídoto", cc_pot_antidoto_d: "Anula el primer veneno que reciba y desaparece.", cc_pot_ojo: "Elixir de visión", cc_pot_ojo_d: "+1 de percepción durante 4 turnos.",
    cc_stat_aguante: "Aguante", cc_stat_movimiento: "Movimiento", cc_stat_fuerza: "Fuerza", cc_stat_agilidad: "Agilidad", cc_stat_percepcion: "Percepción",
    cmp_up_saco: "Saco de dormir", cmp_up_saco_d: "Tras cada fase tus unidades descansan y recuperan un 25% de su vida por nivel.",
    cmp_up_carga: "Mochila reforzada", cmp_up_pop: "Estandarte", cmp_up_seguro: "Botiquín de campaña",
    cc_joyeria: "Joyería", cc_joyeria_d: "Joyas y runas: los talismanes que llevas a la batalla.", cc_up_j: "Más ranuras de talismán y joyas más potentes.", cc_h_hire: "RECLUTAR", cc_hire_d: "Desbloquea unidades de otras razas y contrátalas. Como máximo, 5 en tu plantilla. Fichar gnomos de lujo sale caro.", cc_hire: "Contratar", cc_unlock: "Desbloquear", cc_race_mushboom_forest: "Bosque de Setas", cc_race_colinas_rockntroll: "Colinas Rock'n'Troll", cc_race_equipo_enmurallado: "Equipo Enmurallado", cc_race_equipo_surcanubes: "Equipo Surcanubes",
    cc_item_toss: "Tirar", cc_unit_item: "OBJETO", cc_item_drop: "Quitar", cc_item_none: "Sin objeto equipado", cc_item_swap: "Cambiar por:", cc_item_empty: "Pociones, armaduras y más: lo que equipes se usa en la siguiente fase.",
    cc_gear_arma1: "Colmillo afilado", cc_gear_arma2: "Hacha de piedra", cc_gear_arma3: "Martillo rúnico", cc_gear_ropa1: "Capa de retal", cc_gear_ropa2: "Fajín de seda", cc_gear_ropa3: "Manto de fibraespora", cc_h_wgear: "ARMAS · +fuerza", cc_h_cgear: "PRENDAS DE TELA", cc_dur: "Dura {n} fase(s)", cc_dur_left: "Quedan {n} fase(s)", cc_craft_g: "Fabricar", cc_have_g: "Tienes {n}",
    cc_loot_mats: "Materiales", cc_roster_lost: "Tu plantilla se ha perdido con la caída.", cc_roster_kept: "Tu plantilla descansa en el campamento.",
  };
  const en = {
    cmp_tab_camp: "CAMP", cc_back: "Back", cc_go: "GO TO BATTLE", cc_close: "Close", cc_sum_t: "{a}/{b} talismans", cc_sum_p: "{a}/{b} potions", cc_sum_h: "{n} wounded",
    cc_fogata: "Campfire", cc_forja: "Forge", cc_sastreria: "Tailor", cc_alquimia: "Alchemy",
    cc_fogata_d: "The heart of the camp: talismans, time and supplies.", cc_forja_d: "Weapons and armor: upgrades forever.", cc_sastreria_d: "Sleeping bags, backpacks and banners.", cc_alquimia_d: "Potions that last a few turns when a level starts.",
    cc_unbuilt: "Not built", cc_build: "Build", cc_build_t: "Build {n}", cc_build_d: "It goes up in a moment and will always be in your camp.", cc_build_p: "Build this station with resources to start using it.",
    cc_up_t: "Upgrade {n} to level {l}", cc_up_f: "More talisman slots and stronger upgrades.", cc_up_o: "Unlocks the next level of everything in this station.", cc_up: "Upgrade", cc_get: "Get", cc_max: "MAX",
    cc_need: "Raise {n} to level {l}", cc_next: "Next",
    cc_h_tal: "TALISMANS", cc_h_ext: "EXTRACTION", cc_h_com: "COMBAT", cc_h_army: "ARMY AND CARRY", cc_h_kit: "FIRST AID", cc_h_pot: "POTIONS · you take them into the level", cc_h_fairy: "FAIRY TALISMAN",
    cc_slots: "You equip up to {n} talismans. Upgrade the jewelry to carry more.", cc_free: "Free", cc_slot_lock: "Jewelry level {n}", cc_remove: "remove",
    cc_pot_hint: "Brew potions and hand them to your units. They drink them on their own when the level starts.", cc_have: "You have", cc_craft: "Brew", cc_pot_lock: "Alchemy level {n}",
    cc_unit: "Unit", cc_lv: "Lv {n}", cc_hp: "Health {a}/{b}", cc_heal_h: "Heals by the campfire. One wood per health point.", cc_full: "In top shape.", cc_heal: "Heal",
    cc_unit_pot: "POTION FOR THE LEVEL", cc_unit_nopot: "Build the Alchemy station to brew potions.", cc_unit_nostock: "You have no potions. Brew them at the Alchemy station.", cc_unit_pick: "Pick a potion: it is drunk on its own when the level starts.",
    cc_rest: "With the sleeping bag, the unit recovers {p}% of its health after every level.", cc_norest: "With a sleeping bag (Tailor) units recover health on their own after every level.",
    cc_recruit: "Recruit", cc_recruit_d: "You have no roster yet: you will go in with a recruit. Units you extract alive stay here.",
    cc_stats: "STATS", cc_xp: "EXPERIENCE",
    cc_drop_boss: "Boss", cc_drop_neutral: "Scenery neutral", cc_drop_camp: "Enemy camp", cc_per: "per kill", cc_common: "Common", cc_unc: "Uncommon", cc_rare: "Rare", cc_map_src: "Collected from map sources and extracted when the level ends.",
    cc_res_madera: "Wood", cc_res_roca: "Rock", cc_res_metal: "Metal", cc_res_lana: "Wool scrap", cc_res_seda: "Spider silk", cc_res_hierba: "Sporefiber", cc_res_colmillo: "Fang", cc_res_pts: "Points",
    cc_pot_vigor: "Vigor potion", cc_pot_vigor_d: "+1 movement for 3 turns.", cc_pot_cura: "Healing potion", cc_pot_cura_d: "Heals 5 health when the level starts.", cc_pot_furia: "Fury potion", cc_pot_furia_d: "+1 strength for 3 turns.",
    cc_pot_reflejos: "Reflex potion", cc_pot_reflejos_d: "+1 agility for 3 turns.", cc_pot_antidoto: "Antidote", cc_pot_antidoto_d: "Cancels the first poison it suffers, then it is gone.", cc_pot_ojo: "Sight elixir", cc_pot_ojo_d: "+1 perception for 4 turns.",
    cc_stat_aguante: "Toughness", cc_stat_movimiento: "Movement", cc_stat_fuerza: "Strength", cc_stat_agilidad: "Agility", cc_stat_percepcion: "Perception",
    cmp_up_saco: "Sleeping bag", cmp_up_saco_d: "After every level your units rest and recover 25% of their health per level.",
    cmp_up_carga: "Reinforced backpack", cmp_up_pop: "Banner", cmp_up_seguro: "Field first aid kit",
    cc_gear_arma1: "Sharpened fang", cc_gear_arma2: "Stone axe", cc_gear_arma3: "Runic hammer", cc_gear_ropa1: "Scrap cape", cc_gear_ropa2: "Silk sash", cc_gear_ropa3: "Sporefiber mantle", cc_h_wgear: "WEAPONS · +strength", cc_h_cgear: "CLOTH GEAR", cc_dur: "Lasts {n} level(s)", cc_dur_left: "{n} level(s) left", cc_craft_g: "Craft", cc_have_g: "You have {n}",
    cc_item_toss: "Discard", cc_unit_item: "ITEM", cc_item_drop: "Remove", cc_item_none: "No item equipped", cc_item_swap: "Swap for:", cc_item_empty: "Potions, armor and more: whatever you equip is used in the next level.",
    cc_joyeria: "Jewelry", cc_joyeria_d: "Jewels and runes: the talismans you take into battle.", cc_up_j: "More talisman slots and stronger jewels.", cc_h_hire: "RECRUIT", cc_hire_d: "Unlock units from other races and hire them. 5 in your roster at most. Luxury gnomes are not cheap.", cc_hire: "Hire", cc_unlock: "Unlock", cc_race_mushboom_forest: "Mushboom Forest", cc_race_colinas_rockntroll: "Rock'n'Troll Hills", cc_race_equipo_enmurallado: "Walled Team", cc_race_equipo_surcanubes: "Skyclouds Team",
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
  lv(st) {
    const u = this._up();
    let l = Math.max(st === "fogata" ? 1 : 0, u["st_" + st] || 0);
    CAMP_ITEMS[st].forEach((id) => { const d = this.itemDef(id), il = u[id] || 0; if (d && il) l = Math.max(l, campReq(il, d.max)); });
    return Math.min(3, l);
  },
  slots() { return 1 + Math.max(1, this.lv("joyeria")); }, // la Joyería decide cuántos talismanes llevas: 2, 3 o 4

  // ---------- Pociones (1 dígito por poción) ----------
  potCount(id) { const i = CAMP_POTIONS.findIndex((p) => p.id === id); return Math.floor((this._up().pot || 0) / Math.pow(10, i)) % 10; },
  _setPot(id, n) {
    const i = CAMP_POTIONS.findIndex((p) => p.id === id), cur = this.potCount(id), u = this._up();
    u.pot = (u.pot || 0) + (Math.max(0, Math.min(9, n)) - cur) * Math.pow(10, i);
    if (!u.pot) delete u.pot;
  },
  potTotal() { return CAMP_POTIONS.reduce((a, p) => a + this.potCount(p.id), 0); },

  // ---------- Plantilla que persiste ----------
  gearDef(code) { return CAMP_GEAR.find((g) => g.code === code) || null; },
  potOf(r) { return r && r.pot >= 1 && r.pot <= CAMP_POTIONS.length ? CAMP_POTIONS[r.pot - 1] : null; },
  gearOf(r) { return r ? this.gearDef(r.pot) : null; },
  gearCount(id) { const i = CAMP_GEAR.findIndex((g) => g.id === id); return Math.floor((this._up().gi || 0) / Math.pow(10, i)) % 10; },
  _setGear(id, n) { const i = CAMP_GEAR.findIndex((g) => g.id === id), cur = this.gearCount(id), u = this._up(); u.gi = (u.gi || 0) + (Math.max(0, Math.min(9, n)) - cur) * Math.pow(10, i); if (!u.gi) delete u.gi; },
  craftGear(id) { const g = CAMP_GEAR.find((x) => x.id === id); if (!g || this.lv(g.st) < 1 || this.gearCount(id) >= 9 || !this._paid(g.cost)) return; this._setGear(id, this.gearCount(id) + 1); this._done("buy"); },
  // Devuelve al inventario lo que lleva la unidad (poción u objeto de tela/arma).
  _giveBack(r) { const p = this.potOf(r), g = this.gearOf(r); if (p) this._setPot(p.id, this.potCount(p.id) + 1); else if (g && r.dur >= Math.max(1, this.lv(g.st))) this._setGear(g.id, this.gearCount(g.id) + 1); }, // un objeto ya gastado no vuelve al inventario: se tira
  setGear(i, id) {
    const list = this.campUnits(), r = list[i], g = CAMP_GEAR.find((x) => x.id === id); if (!r || !g) return;
    const same = r.pot === g.code; this._giveBack(r);
    if (same) { this._commit(i, { pot: 0, dur: 0 }); this._done("back"); return; }
    if (this.gearCount(id) <= 0) return;
    this._setGear(id, this.gearCount(id) - 1); this._commit(i, { pot: g.code, dur: Math.max(1, this.lv(g.st)) }); this._done("click");
  },
  // Fila "objeto equipado" para la ficha de unidad durante la partida (js/unitinfo.js).
  itemRow(u) {
    if (!u || u.team !== "player" || !Campaign.active) return "";
    const t = (k, v) => this.t(k, v); let ic = "", n = "", d = "";
    const g = this.gearDef(u.gearCode);
    if (g) { ic = g.icon; n = t("cc_gear_" + g.id); d = Object.keys(g.stats).map((k) => `+${g.stats[k]} ${t("cc_stat_" + k)}`).join(" · ") + " · " + t("cc_dur_left", { n: u.gearDur || 1 }); }
    else if (u.antidote) { ic = "ph-shield-plus"; n = t("cc_pot_antidoto"); d = t("cc_pot_antidoto_d"); }
    else if (u.potStat && this.potBonus(u, u.potStat)) { const p = CAMP_POTIONS.find((x) => x.stat === u.potStat); if (p) { ic = p.icon; n = t("cc_pot_" + p.id); d = t("cc_pot_" + p.id + "_d"); } }
    return n ? `<div class="cc-item cc-item--game"><span class="cc-item__ic"><i class="ph-fill ${ic}"></i></span><div class="cc-item__tx"><b>${n}</b><small>${d}</small></div></div>` : "";
  },
  gearBonus(unit, stat) { return (unit && unit.gearStats && unit.gearStats[stat]) || 0; },
  _types() { return Object.keys(UNIT_TYPES).filter((k) => UNIT_TYPES[k].raceId === "mushboom_forest"); },
  _allTypes() { return Object.keys(UNIT_TYPES).filter((k) => CAMP_HIRE_RACES.includes(UNIT_TYPES[k].raceId)); },
  _basic() { const ts = this._types(); ts.sort((a, b) => Units.recruitPriceFor(a) - Units.recruitPriceFor(b)); return ts[0]; },
  _maxHp(typeId, xh) { return UNIT_TYPES[typeId].aguante + Campaign.upLevel("armadura") + (xh || 0); },
  // r<i> = 1 | tipo(1) | herido(2) | xp(2) | 5 stats (1 cada una) | vida extra por nivel(1) | poción(1)
  _enc(u) {
    const d = [this._allTypes().indexOf(u.t), Math.min(99, u.hurt), Math.min(99, u.xp)];
    return Number("1" + String(d[0]).padStart(2, "0") + String(d[1]).padStart(2, "0") + String(d[2]).padStart(2, "0") + u.st.map((n) => Math.min(9, n)).join("") + String(Math.min(9, u.xh)) + String(Math.min(99, u.pot || 0)).padStart(2, "0") + String(Math.min(9, u.dur || 0)));
  },
  _dec(n) {
    const s = String(n), L = s.length, all = this._allTypes();
    let ti, o = 0;
    if (L === 13) { ti = +s[1]; o = -1; } else if (L === 14 || L === 16) ti = +s.slice(1, 3); else return null;
    const t = all[ti]; if (!t) return null;
    const hurt = +s.slice(3 + o, 5 + o), xp = +s.slice(5 + o, 7 + o), st = s.slice(7 + o, 12 + o).split("").map(Number), xh = +s[12 + o];
    return { t, hurt, xp, st, xh, pot: L === 16 ? +s.slice(13, 15) : +s[13 + o], dur: L === 16 ? +s[15] : 0 };
  },
  roster() {
    const out = [], u = this._up();
    for (let i = 0; i < CAMP_ROSTER_MAX; i++) { const r = u["r" + i] ? this._dec(u["r" + i]) : null; if (r) out.push(r); }
    return out;
  },
  _saveRoster(list) {
    const u = this._up();
    for (let i = 0; i < CAMP_ROSTER_MAX; i++) delete u["r" + i];
    list.slice(0, CAMP_ROSTER_MAX).forEach((r, i) => { u["r" + i] = this._enc(r); });
  },
  // Lo que se enseña en el campamento: la plantilla, o un recluta virtual si aún no hay nadie.
  campUnits() {
    const r = this.roster();
    return r.length ? r : [{ t: this._basic(), hurt: 0, xp: 0, st: [0, 0, 0, 0, 0], xh: 0, pot: 0, virtual: true }];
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
      got[k] = kind === "fallen" ? Math.floor(n * saveR) : kind === "timeout" ? Math.floor(n * 0.1 * lvP) : n;
    });
    if (kind === "boss" && !r.depleted) { const b = this.roll("boss"); Object.keys(b).forEach((k) => { if (CAMPAIGN_MATS.includes(k)) got[k] = (got[k] || 0) + b[k]; else if (CAMPAIGN_RES.includes(k)) got[k] = (got[k] || 0); }); }
    if (r.depleted) CAMPAIGN_MATS.forEach((k) => { got[k] = 0; });
    CAMPAIGN_MATS.forEach((k) => this.addMat(k, got[k] || 0));
    return got;
  },
  // Plantilla: quien sale con vida de una extracción se queda; si caes o se acaba el tiempo, lo que llevabas se pierde.
  // Después de cada fase el saco de dormir cura un % a los que descansan en el campamento.
  settleRoster(kind) {
    const r = Campaign.run; if (!r || r.boss || r.tutorial) return;
    if (kind === "fallen" || kind === "timeout") { this._saveRoster([]); r.rosterLost = true; return; }
    const out = [];
    const brought = r.brought || 0;
    const stay = (r.stay || []);
    const rest = 25 * (Campaign.upLevel("saco") || 0);
    Units.list.filter((u) => u.team === "player" && u.hp > 0 && !u.gnome).forEach((u) => {
      const xs = u.xpStats || {}, max = this._maxHp(u.typeId, u.xpHp);
      let hurt = Math.max(0, max - u.hp);
      if (rest) hurt = Math.max(0, hurt - Math.ceil(max * rest / 100));
      out.push({ t: u.typeId, hurt, xp: u.xp || 0, st: ["aguante", "movimiento", "fuerza", "agilidad", "percepcion"].map((k) => xs[k] || 0), xh: u.xpHp || 0, pot: u.gearCode && u.gearDur > 1 ? u.gearCode : 0, dur: u.gearCode && u.gearDur > 1 ? u.gearDur - 1 : 0 }); // la tela/arma pierde una fase de uso
    });
    stay.forEach((x) => out.push(x));
    this._saveRoster(out);
  },
  // Al empezar una fase: la plantilla sale con vida y experiencia; lo que no cabe en la población se queda en el campamento.
  spawnRoster(ob) {
    const list = this.roster(), adj = Obelisks._adjacentFreeTiles(ob);
    const r = Campaign.run;
    const n = Math.min(list.length, Math.max(1, Campaign.popLimit()), adj.length);
    r.stay = list.slice(n);
    const round = (typeof Turns !== "undefined" && Turns.roundNumber) || 1;
    for (let i = 0; i < n; i++) {
      const sp = adj.splice(Math.floor(Math.random() * adj.length), 1)[0], d = list[i];
      const u = Units.spawnUnit({ typeId: d.t, row: sp.row, col: sp.col, team: "player" });
      if (!u) continue;
      if (u.xpStats) {
        ["aguante", "movimiento", "fuerza", "agilidad", "percepcion"].forEach((k, j) => { u.xpStats[k] = d.st[j]; });
        u.xp = d.xp; u.lvl = this.unitLvl(d); u.xpHp = d.xh;
        if (typeof UnitXP !== "undefined" && UnitXP._paint) UnitXP._paint(u);
      }
      u.maxHp += d.xh; u.hp = Math.max(1, u.maxHp - d.hurt);
      if (Units.updateHpBar) Units.updateHpBar(u);
      this._drink(u, d.pot, round, d.dur);
      if (typeof Fog !== "undefined" && Fog.revealForUnit) Fog.revealForUnit(u);
    }
    r.brought = n;
    return n;
  },
  _drink(u, potIdx, round, dur) {
    const gd = this.gearDef(potIdx);
    if (gd) { u.gearStats = gd.stats; u.gearCode = gd.code; u.gearDur = dur || 1; return; }
    const p = CAMP_POTIONS[potIdx - 1]; if (!p) return;
    if (p.heal) { u.hp = Math.min(u.maxHp, u.hp + p.heal); if (Units.updateHpBar) Units.updateHpBar(u); }
    if (p.antidote) u.antidote = true;
    if (p.stat) { u.potStat = p.stat; u.potUntil = round + p.turns - 1; }
  },
  // Bono de poción para UnitXP.bonus: +1 mientras dure.
  potBonus(unit, stat) {
    if (!unit || unit.potStat !== stat) return 0;
    const round = (typeof Turns !== "undefined" && Turns.roundNumber) || 1;
    return round <= unit.potUntil ? 1 : 0;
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
  craft(id) { const p = CAMP_POTIONS.find((x) => x.id === id), have = this.potCount(id); if (!p || have >= 9 || !this._paid(p.cost)) return; this._setPot(id, have + 1); this._done("buy"); },
  heal(i) { const list = this.campUnits(), r = list[i]; if (!r || !r.hurt || !this._paid({ madera: r.hurt })) return; this._commit(i, { hurt: 0 }); this._done("passSuccess"); },
  // Cambia campos de una unidad de la plantilla (el recluta virtual se convierte en real al tocarlo).
  _commit(i, patch) { const list = this.campUnits(); Object.assign(list[i], patch); delete list[i].virtual; this._saveRoster(list); },
  setPot(i, potId) {
    const list = this.campUnits(), r = list[i]; if (!r) return;
    const idx = CAMP_POTIONS.findIndex((p) => p.id === potId) + 1;
    const same = r.pot === idx; this._giveBack(r); // devuelve lo que llevaba
    if (same) { this._commit(i, { pot: 0, dur: 0 }); this._done("back"); return; }
    if (this.potCount(potId) <= 0) return;
    this._setPot(potId, this.potCount(potId) - 1);
    this._commit(i, { pot: idx, dur: 0 }); this._done("click");
  },
  // Antes de salir a una fase: las pociones ya están asignadas (y descontadas), así que no hay nada más que hacer.

  // ---------- Interfaz ----------
  _resIcon(k, big) {
    if (CAMPAIGN_RES_ICON[k]) return `<img src="${CAMPAIGN_RES_ICON[k]}" alt="">`;
    const d = CAMPAIGN_MAT_ICON[k]; if (d && d.img) return `<img src="${d.img}" alt="">`; return d ? `<i class="ph-fill ${d.i}" style="color:${d.c};${big ? "font-size:1.4rem" : ""}"></i>` : "";
  },
  resName(k) { return this.t("cc_res_" + k); },
  // Cabecera de recursos de la pestaña (los 7 materiales, tocar uno enseña dónde conseguirlo).
  chipsHtml() {
    return CAMPAIGN_RES.concat(CAMPAIGN_MATS).map((k) => `<button type="button" class="camp-chip cc-chip" data-cc-res="${k}" aria-label="${this.resName(k)}">${this._resIcon(k)}<b>${CAMPAIGN_MATS.includes(k) ? this.mat(k) : (Campaign.s.res[k] || 0)}</b></button>`).join("");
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
    const list = this.campUnits(), hurt = list.filter((r) => r.hurt > 0).length, pots = list.filter((r) => r.pot).length;
    const eq = typeof CampaignGear !== "undefined" ? CampaignGear.equippedList().length : 0;
    return `<div class="cc" id="cc"><div class="cc-hold"><div class="cc-scene" id="cc-scene"><svg class="cc-bg" id="cc-bg" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><div class="cc-ff" id="cc-ff" aria-hidden="true"></div><div class="cc-world" id="cc-world"></div>
      <aside class="cc-panel" id="cc-panel" aria-label="${this.t("cmp_tab_camp")}"></aside></div></div>
      <div class="cc-bar"><div class="cc-sum" id="cc-sum">${this._sumHtml(eq, pots, hurt, list.length)}</div>
      <button type="button" class="p5-banner p5-banner--action cc-go" id="cc-go"><span class="p5-banner__label"><i class="ph-fill ph-sword"></i> ${this.t("cc_go")}</span></button></div></div>`;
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
    root.querySelector("#cc-go").addEventListener("click", () => { Campaign._click(); if (typeof Music !== "undefined" && Music.setCamp) Music.setCamp(false); const n = Campaign.sel || 1; if (Campaign.unlocked(n)) { Campaign.play(n); } else { Campaign.tab = "map"; Campaign.render(); } });
    if (!this._docClick) { this._docClick = (e) => { if (!e.target.closest(".cc-drop") && !e.target.closest("[data-cc-res]")) this._dropInfo(null); }; document.addEventListener("click", this._docClick); }
    if (this.sel) { this._panelOpen(true); }
    if (!this._seen) { // al abrir la pestaña: sube hasta los recursos para que se vea todo el campamento a la vez
      this._seen = true;
      requestAnimationFrame(() => { if (!sc.isConnected) return; if (window.matchMedia("(max-height: 520px)").matches) sc.scrollIntoView({ block: "center" }); else { const top = root.querySelector(".camp-tabs"); if (top) top.scrollIntoView({ block: "start" }); } });
    }
  },
  refresh() { Campaign.render(); },
  // Imágenes que se precargan al abrir la campaña: nada aparece de golpe al entrar al campamento.
  preloadList() { return Object.values(CAMP_IMG).concat(Object.values(CAMPAIGN_MAT_ICON).map((d) => d.img), this._allTypes().map((k) => UNIT_TYPES[k].spriteUrl)); },
  _flash(st) { requestAnimationFrame(() => { const e = document.querySelector(`[data-cc-st="${st}"]`); if (e) { e.classList.add("cc-st--flash"); setTimeout(() => e.classList.remove("cc-st--flash"), 700); } }); },

  _layout() {
    const sc = this._sc; if (!sc) return;
    const w = sc.clientWidth, h = sc.clientHeight;
    const lay = w / h < 1 ? "port" : h <= 340 ? "short" : "land";
    this._lay = lay; sc.dataset.lay = lay;
    sc.style.fontSize = Math.max(14, Math.min(17, Math.min(w, h * 1.7) / 62)) + "px";
  },
  _HZ: { land: .3, port: .26, short: .3 },
  _POS: {
    land: { fogata: [50, 56, 8.5], units: [[27, 66, 9], [73, 66, 9], [38, 77, 9], [62, 77, 9], [14, 60, 9], [86, 60, 9]], forja: [11, 86, 9], joyeria: [37, 97, 9], sastreria: [63, 97, 9], alquimia: [89, 86, 9] },
    port: { fogata: [50, 45, 22], units: [[22, 56, 21], [78, 56, 21], [50, 71, 21], [20, 74, 14], [80, 74, 14], [50, 60, 14]], forja: [14, 86, 21], joyeria: [38, 98, 21], sastreria: [62, 98, 21], alquimia: [86, 86, 21] },
    short: { fogata: [50, 50, 6], units: [[22, 52, 7], [78, 52, 7], [34, 82, 7], [66, 82, 7], [8, 62, 7], [92, 62, 7]], forja: [11, 90, 7], joyeria: [37, 100, 7], sastreria: [63, 100, 7], alquimia: [89, 90, 7] },
  },
  _bgDraw() {
    const sc = this._sc, bg = sc.querySelector("#cc-bg"), W = sc.clientWidth || 1000, H = sc.clientHeight || 600;
    const vw = Math.max(1, 900 * W / H), hz = this._HZ[this._lay] * 900;
    bg.setAttribute("viewBox", `0 0 ${vw.toFixed(1)} 900`);
    let seed = 11; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const sky = ["#2a1f3d", "#33254a", "#42305a", "#5a3f6b"].map((c, i) => `<rect x="0" y="${i * 90}" width="${vw + 10}" height="100" fill="${c}"/>`).join("");
    const shade = (hex, k) => "#" + hex.slice(1).match(/../g).map((h) => Math.max(0, Math.min(255, Math.round(parseInt(h, 16) * k))).toString(16).padStart(2, "0")).join("");
    const g = 360; // línea del suelo (coordenadas locales del grupo)
    const pine = (x, by, s, c) => {
      const tiers = 2 + Math.floor(rnd() * 3), w = (55 + rnd() * 55) * s, h = (150 + rnd() * 170) * s, lean = (rnd() - .5) * 18, d = h / tiers;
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
    const moonTrees = () => { let o = ""; [[-46, .62], [52, .5]].forEach(([dx, s]) => { const x = mx + dx, c = "#2c2140", base = g - 26 * s, h = 300 * s, tiers = 3, d = h / tiers, w = 70 * s; let p = ""; for (let t = 0; t < tiers; t++) { const yy = base - h + t * d, ww = w * (.45 + .55 * (t + 1) / tiers) * (.85 + r2() * .3), wl = ww * (.8 + r2() * .4), wr = ww * (.8 + r2() * .4); p += `<polygon points="${x},${yy - d * .35} ${x - wl * .55},${yy + d * .6} ${x - wl},${yy + d * 1.1} ${x + wr},${yy + d * 1.1} ${x + wr * .5},${yy + d * .62}" fill="${c}"/>`; } o += `<g transform="rotate(${((r2() - .5) * 14).toFixed(1)} ${x} ${g})"><rect x="${x - 8 * s}" y="${base - 18 * s}" width="${16 * s}" height="${g - base + 22 * s}" fill="${c}"/>${p}</g>`; }); return o; };
    const trees = `<circle cx="${mx}" cy="235" r="40" fill="#f3e6b8"/>` + row("#33264a", 360, 372, .45, .75, 22, 60) + row("#2c2140", 366, 376, .5, .85, 28, 80) + moonTrees() + row("#241a36", 378, 392, .7, 1.1, 40, 110) + row("#1b1429", 396, 414, .9, 1.3, 70, 190);
    // Suelo: fuera, el tono del árbol más oscuro; dentro, el óvalo verde de los puestos, que crece y mengua con el crepitar del fuego
    const gh = 900 - hz, oval = `<ellipse class="cc-glow" cx="${(vw / 2).toFixed(1)}" cy="${(g + gh * .5).toFixed(1)}" rx="${(vw * .455).toFixed(1)}" ry="${(gh * .47).toFixed(1)}" fill="#2e3b2a"/>`;
    bg.innerHTML = sky + `<g transform="translate(0 ${(hz - 360).toFixed(1)})">` + trees + `<rect x="0" y="${g}" width="${vw + 10}" height="900" fill="#1b1429"/>` + oval + `</g>`;
    const ff = sc.querySelector("#cc-ff");
    if (ff && !ff.firstChild) for (let i = 0; i < 14; i++) { const e = document.createElement("i"); e.style.cssText = `left:${(5 + Math.random() * 90).toFixed(1)}%;top:${(35 + Math.random() * 50).toFixed(1)}%;animation-delay:${(-Math.random() * 6).toFixed(2)}s;animation-duration:${(4 + Math.random() * 4).toFixed(2)}s`; ff.appendChild(e); }
  },
  _draw() {
    const sc = this._sc; if (!sc) return;
    this._bgDraw();
    const world = sc.querySelector("#cc-world"), P = this._POS[this._lay], t = (k, v) => this.t(k, v);
    const panelW = this.sel && this._lay !== "port" ? Math.min(440, sc.clientWidth * .52) : 0; // con el panel abierto el mundo se estrecha: los sprites se encogen con él
    const WW = sc.clientWidth - panelW, WH = sc.clientHeight, U = this._lay === "port" ? Math.min(WW, WH * .6) : Math.min(WW, WH * (this._lay === "short" ? 3.1 : 1.9));
    world.innerHTML = "";
    const mk = (cls, [x, y, wd], html) => { const b = document.createElement("div"); b.className = "cc-sprite " + cls; b.style.cssText = `left:${x}%;top:${y}%;width:${(wd * U / 100).toFixed(1)}px`; b.innerHTML = html; world.appendChild(b); return b; };
    const can = (st) => this.canAny(st);
    CAMP_ORDER.slice(1).forEach((st) => {
      const lv = this.lv(st);
      mk("", P[st], `<button type="button" class="cc-st${lv ? "" : " cc-st--empty"}${can(st) ? " cc-st--can" : ""}${this.sel === st ? " cc-st--sel" : ""}" data-cc-st="${st}" aria-label="${t("cc_" + st)}"><div class="cc-wrap"><div class="cc-imgw"><img src="${CAMP_IMG[st]}" alt="">${lv ? "" : `<div class="cc-hint"><i class="ph-fill ph-hammer"></i> ${t("cc_build")}</div>`}<span class="cc-badge"><i class="ph-fill ph-arrow-fat-up"></i></span></div><div class="cc-tag"><span>${t("cc_" + st)} ${lv ? `<b>${"I".repeat(lv)}</b>` : ""}</span></div></div></button>`);
    });
    const f = mk("", P.fogata, `<button type="button" class="cc-st${can("fogata") ? " cc-st--can" : ""}${this.sel === "fogata" ? " cc-st--sel" : ""}" data-cc-st="fogata" aria-label="${t("cc_fogata")}"><div class="cc-wrap"><div class="cc-imgw" id="cc-fire"><div class="cc-light" style="width:${this._lay === "port" ? 230 : 310}%"><div class="cc-light__in"><i class="cc-l1"></i><i class="cc-l2"></i></div></div><img src="${CAMP_IMG.fogata}" alt=""><span class="cc-badge"><i class="ph-fill ph-arrow-fat-up"></i></span></div><div class="cc-tag"><span>${t("cc_fogata")} <b>${"I".repeat(this.lv("fogata"))}</b></span></div></div></button>`);
    f.querySelector("#cc-fire").insertAdjacentHTML("beforeend", [0, 1, 2, 3].map((i) => `<i class="cc-ember" style="left:${30 + i * 13}%;top:45%;--dx:${(i - 1.5) * 14}px;animation-delay:${i * .65}s"></i>`).join(""));
    this.campUnits().forEach((r, i) => {
      if (!P.units[i]) return;
      const type = UNIT_TYPES[r.t], max = this.unitMax(r), hp = this.unitHp(r), pc = Math.round(hp / max * 100), cls = pc <= 35 ? "low" : pc <= 70 ? "mid" : "";
      const sc2 = (typeof SPRITE_SCALES !== "undefined" && SPRITE_SCALES[r.t]) || 1;
      mk("", [P.units[i][0], P.units[i][1], P.units[i][2] * sc2], `<button type="button" class="cc-unit${r.hurt ? " cc-unit--hurt" : ""}${this.sel === "u" + i ? " cc-unit--sel" : ""}" data-cc-u="${i}" aria-label="${type.name}"><div class="cc-wrap"><div class="cc-ubody"><img src="${type.spriteUrl}" alt="">${r.pot ? `<span class="cc-pot"><i class="ph-fill ${(this.potOf(r) || this.gearOf(r) || { icon: "ph-backpack" }).icon}"></i></span>` : ""}</div><div class="cc-tag cc-tag--unit"><b class="cc-lvb">${t("cc_lv", { n: this.unitLvl(r) + 1 })}</b><span class="cc-nm">${type.name}</span><div class="cc-hp ${cls}"><i style="width:${pc}%"></i></div><span class="cc-hpn">${hp}/${max}</span></div></div></button>`);
    });
    world.querySelectorAll("[data-cc-st]").forEach((b) => b.addEventListener("click", () => { Campaign._click(); this.open(b.dataset.ccSt); }));
    world.querySelectorAll("[data-cc-u]").forEach((b) => b.addEventListener("click", () => { Campaign._click(); this.open("u" + b.dataset.ccU); }));
  },
  canAny(st) {
    const lv = this.lv(st), d = CAMP_STATIONS[st];
    if (lv === 0) return !!d.build && Campaign.canPay(d.build);
    if (lv < d.max && Campaign.canPay(d.up[lv])) return true;
    const it = CAMP_ITEMS[st].some((id) => { const u = this.itemDef(id), l = Campaign.upLevel(id); return u && l < u.max && campReq(l + 1, u.max) <= lv && Campaign.canPay(u.cost[l]); });
    return it || (st === "alquimia" && CAMP_POTIONS.some((p) => lv >= p.req && Campaign.canPay(p.cost)));
  },

  // ---------- Panel ----------
  _bgClose(e) { if (this.sel && !e.target.closest(".cc-sprite, .cc-panel")) { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); this.close(); } },
  open(id) { if (typeof Music !== "undefined" && Music.setCamp) Music.setCamp(true); this.sel = id; this._draw(); this._panelOpen(); },
  close() { this.sel = null; if (this._sc) { this._sc.classList.remove("cc-open"); this._sc.querySelector("#cc-panel").classList.remove("cc-panel--on"); } this._draw(); },
  _panelOpen(instant) { this._panel(); const sc = this._sc; sc.classList.add("cc-open"); const p = sc.querySelector("#cc-panel"); if (instant) { p.style.transition = "none"; p.classList.add("cc-panel--on"); void p.offsetWidth; p.style.transition = ""; } else requestAnimationFrame(() => p.classList.add("cc-panel--on")); },
  _head(icon, img, title, sub) {
    return `<div class="cc-ph"><div class="cc-ph__ic">${img ? `<img src="${img}" alt="">` : `<i class="ph-fill ${icon}"></i>`}</div><div class="cc-ph__tt"><h3>${title}</h3>${sub}</div><button type="button" class="backpack-close-btn cc-x" id="cc-x" aria-label="${this.t("cc_close")}"><i class="ph ph-x backpack-close-btn__icon"></i></button></div>`;
  },
  _sw() { return `<div class="cc-sw">${CAMP_ORDER.map((k) => `<button type="button" data-cc-sw="${k}" class="${this.sel === k ? "on" : ""}${this.lv(k) ? "" : " dim"}" aria-label="${this.t("cc_" + k)}"><i class="ph-fill ${CAMP_STATIONS[k].icon}"></i><span>${this.t("cc_" + k)}</span></button>`).join("")}</div>`; },
  _pips(l, m) { return `<span class="camp-pips">${Array.from({ length: m }, (_, i) => `<i class="camp-pip${i < l ? " camp-pip--on" : ""}"></i>`).join("")}</span>`; },
  _card({ icon, acc, n, d, nx, foot, lock, on, img }) {
    return `<div class="camp-card camp-card--rel cc-card${on ? " camp-card--on" : ""}${lock ? " cc-card--lock" : ""}" style="--acc:${acc || "#ffcf3f"}"><div class="camp-card__head"><span class="camp-card__badge"><i class="ph-fill ${icon} camp-card__icon"></i></span><div class="camp-card__txt"><b>${n}</b><span>${d}</span>${nx ? `<span class="gear-next"><b>${this.t("cc_next")}:</b> ${nx}</span>` : ""}</div></div>${foot ? `<div class="camp-card__foot">${foot}</div>` : ""}</div>`;
  },
  _btn(label, attrs, dis, cls) { return `<button type="button" class="camp-up__buy ${cls || ""}" ${attrs} ${dis ? "disabled" : ""}>${label}</button>`; },
  _panel() {
    const p = this._sc.querySelector("#cc-panel"), keep = p.querySelector("#cc-body"); const sc0 = keep ? keep.scrollTop : this._scroll;
    const id = this.sel; if (!id) return;
    p.innerHTML = id[0] === "u" && /^u\d$/.test(id) ? this._unitHtml(+id.slice(1)) : this._stHtml(id);
    this._bindPanel(p);
    const b = p.querySelector("#cc-body"); if (b) { b.scrollTop = sc0; b.addEventListener("scroll", () => { this._scroll = b.scrollTop; }, { passive: true }); }
  },
  _stHtml(st) {
    const t = (k, v) => this.t(k, v), d = CAMP_STATIONS[st], lv = this.lv(st);
    let body = "";
    if (lv === 0) {
      body = `<p class="cc-note">${t("cc_" + st + "_d")} ${t("cc_build_p")}</p>` + this._card({ icon: d.icon, acc: "#e08a3c", n: t("cc_build_t", { n: t("cc_" + st) }), d: t("cc_build_d"), foot: `<span class="camp-costs">${Campaign._costHtml(d.build)}</span>${this._btn(`<i class="ph-fill ph-hammer"></i> ${t("cc_build")}`, `data-cc-build="${st}"`, !Campaign.canPay(d.build))}` });
    } else {
      if (lv < d.max) body += this._card({ icon: "ph-arrow-fat-up", acc: "#e08a3c", n: t("cc_up_t", { n: t("cc_" + st), l: lv + 1 }), d: st === "fogata" ? t("cc_up_f") : st === "joyeria" ? t("cc_up_j") : t("cc_up_o"), foot: `<span class="camp-costs">${Campaign._costHtml(d.up[lv])}</span>${this._btn(`<i class="ph-fill ph-arrow-fat-up"></i> ${t("cc_up")}`, `data-cc-up="${st}"`, !Campaign.canPay(d.up[lv]))}` });
      if (st === "fogata") body += this._recruitHtml();
      if (st === "joyeria") body += this._talHtml();
      if (st === "alquimia") body += this._potHtml(lv);
      if (st === "forja" || st === "sastreria") body += this._gearShopHtml(st, lv);
      const H = { fogata: ["ph-hourglass-high", "cc_h_ext"], forja: ["ph-sword", "cc_h_com"], sastreria: ["ph-backpack", "cc_h_army"], alquimia: ["ph-first-aid-kit", "cc_h_kit"], joyeria: ["ph-diamond", "cc_h_tal"] }[st];
      if (CAMP_ITEMS[st].length) body += `<h4 class="cc-h"><i class="ph-fill ${H[0]}"></i> ${t(H[1])}</h4>`;
      body += CAMP_ITEMS[st].map((id) => {
        const u = this.itemDef(id); if (!u) return "";
        const l = Campaign.upLevel(id), max = l >= u.max, rq = campReq(l + 1, u.max), gated = !max && rq > lv;
        const foot = `<span>${this._pips(l, u.max)}</span>` + (max ? `<span class="cc-maxed">${t("cc_max")}</span>` : gated ? `<span class="cc-lockline"><i class="ph-fill ph-lock-simple"></i> ${t("cc_need", { n: t("cc_" + st), l: rq })}</span>` : `<span class="camp-costs">${Campaign._costHtml(u.cost[l])}</span>${this._btn(l ? t("cc_up") : t("cc_get"), `data-cc-item="${id}"`, !Campaign.canPay(u.cost[l]))}`);
        return this._card({ icon: u.icon, acc: gated ? "#6a5f80" : "#8fb4ff", n: t("cmp_up_" + id), d: t("cmp_up_" + id + "_d"), lock: gated, on: max, foot });
      }).join("");
    }
    return this._head(d.icon, CAMP_IMG[st], t("cc_" + st), lv ? this._pips(lv, d.max) : `<p class="cc-sub">${t("cc_unbuilt")}</p>`) + this._sw() + `<div class="cc-body" id="cc-body">${body}</div>`;
  },
  // ---------- Reclutar (Fogata): desbloquear unidades de otras razas y contratarlas ----------
  _unl() { return this._up().unl || 0; },
  _isUnl(t) { const i = this._allTypes().indexOf(t); return UNIT_TYPES[t].raceId === "mushboom_forest" || (Math.floor(this._unl() / Math.pow(2, i)) % 2) === 1; },
  _unlCost(t) { const p = Units.recruitPriceFor(t); return { roca: p * 4, metal: p * 2, colmillo: p + 1, seda: Math.ceil(p / 2) }; },
  _hireCost(t) { const p = Units.recruitPriceFor(t); return { madera: p * 6, metal: p * 2, colmillo: p, lana: p * 2 }; },
  unlock(t) { if (this._isUnl(t) || !this._paid(this._unlCost(t))) return; const i = this._allTypes().indexOf(t); this._up().unl = this._unl() + Math.pow(2, i); this._done("buy"); },
  hire(t) {
    if (!this._isUnl(t) || this.campUnits().length >= CAMP_ROSTER_MAX || !this._paid(this._hireCost(t))) return;
    const list = this.campUnits(); list.forEach((r) => delete r.virtual); list.push({ t, hurt: 0, xp: 0, st: [0, 0, 0, 0, 0], xh: 0, pot: 0 });
    this._saveRoster(list); this._done("passSuccess");
  },
  _recruitHtml() {
    const t = (k, v) => this.t(k, v), n = this.campUnits().length, full = n >= CAMP_ROSTER_MAX;
    let h = `<h4 class="cc-h"><i class="ph-fill ph-users-three"></i> ${t("cc_h_hire")} · ${n}/${CAMP_ROSTER_MAX}</h4><p class="cc-note">${t("cc_hire_d")}</p>`;
    return h + this._allTypes().map((ty) => {
      const u = UNIT_TYPES[ty], unl = this._isUnl(ty), c = unl ? this._hireCost(ty) : this._unlCost(ty);
      const foot = `<span class="camp-costs">${Campaign._costHtml(c)}</span>` + (unl ? this._btn(`<i class="ph-fill ph-user-plus"></i> ${t("cc_hire")}`, `data-cc-hire="${ty}"`, full || !Campaign.canPay(c)) : this._btn(`<i class="ph-fill ph-lock-key-open"></i> ${t("cc_unlock")}`, `data-cc-unl="${ty}"`, !Campaign.canPay(c)));
      return this._card({ icon: "ph-user", img: u.spriteUrl, acc: unl ? "#6fdc6f" : "#6a5f80", n: u.name, d: t("cc_race_" + u.raceId), foot, lock: !unl });
    }).join("");
  },
  _gearShopHtml(st, lv) {
    const t = (k, v) => this.t(k, v);
    return `<h4 class="cc-h"><i class="ph-fill ${st === "forja" ? "ph-sword" : "ph-scarf"}"></i> ${t(st === "forja" ? "cc_h_wgear" : "cc_h_cgear")}</h4><p class="cc-note">${t("cc_dur", { n: lv })}</p>` + CAMP_GEAR.filter((g) => g.st === st).map((g) => {
      const full = this.gearCount(g.id) >= 9;
      return this._card({ icon: g.icon, acc: "#c58bff", n: t("cc_gear_" + g.id), d: `${Object.keys(g.stats).map((k) => `+${g.stats[k]} ${t("cc_stat_" + k)}`).join(" · ")}<br><small>${t("cc_have_g", { n: this.gearCount(g.id) })}</small>`, foot: `<span class="camp-costs">${Campaign._costHtml(g.cost)}</span>${this._btn(`<i class="ph-fill ph-hammer"></i> ${t("cc_craft_g")}`, `data-cc-craftg="${g.id}"`, full || !Campaign.canPay(g.cost))}` });
    }).join("");
  },
  _talHtml() {
    if (typeof CampaignGear === "undefined") return "";
    const t = (k, v) => this.t(k, v); CampaignGear.sanitize();
    const eq = CampaignGear.equippedList(), m = CampaignGear.slots();
    let h = `<h4 class="cc-h"><i class="ph-fill ph-medal"></i> ${t("cc_h_tal")} · ${eq.length}/${m}</h4><div class="cc-slots">${Array.from({ length: 4 }, (_, i) => {
      if (i < eq.length) return `<button type="button" class="cc-slot cc-slot--full" data-gear-eq="${eq[i].id}" style="--acc:${eq[i].acc}"><i class="ph-fill ${eq[i].icon}"></i><span>${t("cmp_g_" + eq[i].id + "_n").split(" ")[0]}</span><small>${t("cc_remove")}</small></button>`;
      if (i < m) return `<div class="cc-slot cc-slot--free"><i class="ph ph-plus"></i><span>${t("cc_free")}</span></div>`;
      return `<div class="cc-slot cc-slot--lock"><i class="ph-fill ph-lock-simple"></i><span>${t("cc_slot_lock", { n: i })}</span></div>`;
    }).join("")}</div><p class="cc-note">${t("cc_slots", { n: m })}</p>`;
    h += GEAR_DEFS.filter((d) => !d.fairy).map((d) => this._gearCard(d)).join("");
    h += `<h4 class="cc-h"><i class="ph-fill ph-butterfly"></i> ${t("cc_h_fairy")}</h4>` + GEAR_DEFS.filter((d) => d.fairy).map((d) => this._gearCard(d)).join("");
    return h;
  },
  _gearCard(d) {
    const G = CampaignGear, t = (k, v) => this.t(k, v), lv = G.level(d.id), avail = G.available(d), max = lv >= d.max, on = G.equipped(d.id);
    if (!avail) return this._card({ icon: "ph-lock-simple", acc: "#6a5f80", n: t("cmp_g_" + d.id + "_n"), d: t("cmp_g_locked", { n: d.fairy }), lock: true });
    const twist = d.twist && t("cmp_g_" + d.id + "_t") ? `<span class="gear-twist${lv >= d.twist ? " gear-twist--on" : ""}"><i class="ph-fill ph-${lv >= d.twist ? "check-circle" : "lock-simple"}"></i> <b>${t("cmp_g_twist")} ${d.twist}:</b> ${t("cmp_g_" + d.id + "_t")}</span>` : "";
    const foot = `<span>${this._pips(lv, d.max)}</span>` + (max ? "" : `<span class="camp-costs">${Campaign._costHtml(d.cost[lv])}</span>`) +
      `<span class="cc-btns">${lv > 0 ? this._btn(on ? t("cmp_g_unequip") : G.freeSlots() > 0 ? t("cmp_g_equip") : t("cmp_g_full"), `data-gear-eq="${d.id}"`, !on && G.freeSlots() <= 0, on ? "camp-up__buy--on" : "") : ""}${max ? "" : this._btn(lv ? t("cmp_g_up") : t("cmp_g_get"), `data-gear-buy="${d.id}"`, !Campaign.canPay(d.cost[lv]))}</span>`;
    return this._card({ icon: d.icon, acc: d.acc, n: t("cmp_g_" + d.id + "_n"), d: G._desc(d, lv || 1) + twist, nx: !max && lv > 0 ? G._desc(d, lv + 1) : "", on, foot });
  },
  _potHtml(lv) {
    const t = (k, v) => this.t(k, v);
    return `<h4 class="cc-h"><i class="ph-fill ph-flask"></i> ${t("cc_h_pot")}</h4><p class="cc-note">${t("cc_pot_hint")}</p>` + CAMP_POTIONS.map((p) => {
      const lock = lv < p.req;
      return this._card({ icon: p.icon, acc: "#c58bff", n: t("cc_pot_" + p.id), d: t("cc_pot_" + p.id + "_d"), lock,
        foot: lock ? `<span class="cc-lockline"><i class="ph-fill ph-lock-simple"></i> ${t("cc_pot_lock", { n: p.req })}</span>` : `<span class="cc-have">${t("cc_have")} <b>${this.potCount(p.id)}</b></span><span class="camp-costs">${Campaign._costHtml(p.cost)}</span>${this._btn(`<i class="ph-fill ph-flask"></i> ${t("cc_craft")}`, `data-cc-craft="${p.id}"`, !Campaign.canPay(p.cost) || this.potCount(p.id) >= 9)}` });
    }).join("");
  },
  _unitHtml(i) {
    const t = (k, v) => this.t(k, v), r = this.campUnits()[i]; if (!r) return "";
    const type = UNIT_TYPES[r.t], max = this.unitMax(r), hp = this.unitHp(r), pc = hp / max * 100, cls = pc <= 35 ? "low" : pc <= 70 ? "mid" : "";
    const lvl = this.unitLvl(r), L = typeof UNITXP_LEVELS !== "undefined" ? UNITXP_LEVELS : [4, 10, 18];
    const stock = CAMP_POTIONS.filter((p) => this.potCount(p.id) > 0);
    const al = Campaign.upLevel("saco"), alq = this.lv("alquimia");
    const stats = ["aguante", "movimiento", "fuerza", "agilidad", "percepcion"].map((k, j) => `<span class="cc-stat"><b>${(type[k] || 0) + r.st[j]}</b>${t("cc_stat_" + k)}</span>`).join("");
    const heal = this._card({ icon: "ph-heart", acc: "#e0566b", n: t("cc_hp", { a: hp, b: max }), d: `<div class="cc-hp ${cls}"><i style="width:${pc}%"></i></div>${r.hurt ? t("cc_heal_h") : t("cc_full")}`,
      foot: r.hurt ? `<span class="camp-costs">${Campaign._costHtml({ madera: r.hurt })}</span>${this._btn(`<i class="ph-fill ph-heart"></i> ${t("cc_heal")}`, `data-cc-heal="${i}"`, !Campaign.canPay({ madera: r.hurt }))}` : "" });
    const xp = `<div class="cc-xp"><span>${t("cc_xp")}</span><div class="cc-xp__bar">${L.map((hi, k) => { const lo = k ? L[k - 1] : 0; return `<i><s style="width:${Math.max(0, Math.min(1, (r.xp - lo) / (hi - lo))) * 100}%"></s></i>`; }).join("")}</div></div>`;
    const eqp = this.potOf(r), eqg = this.gearOf(r);
    const gstat = (g) => Object.keys(g.stats).map((k) => `+${g.stats[k]} ${t("cc_stat_" + k)}`).join(" · ");
    const cur = eqp ? `<div class="cc-item"><span class="cc-item__ic"><i class="ph-fill ${eqp.icon}"></i></span><div class="cc-item__tx"><b>${t("cc_pot_" + eqp.id)}</b><small>${t("cc_pot_" + eqp.id + "_d")}</small></div><button type="button" class="camp-up__buy" data-cc-pot="${eqp.id}"><i class="ph-fill ph-x-circle"></i> ${t("cc_item_drop")}</button></div>`
      : eqg ? `<div class="cc-item"><span class="cc-item__ic"><i class="ph-fill ${eqg.icon}"></i></span><div class="cc-item__tx"><b>${t("cc_gear_" + eqg.id)}</b><small>${gstat(eqg)} · ${t("cc_dur_left", { n: r.dur || 1 })}</small></div><button type="button" class="camp-up__buy" data-cc-gear="${eqg.id}"><i class="ph-fill ph-x-circle"></i> ${t((r.dur || 1) >= Math.max(1, this.lv(eqg.st)) ? "cc_item_drop" : "cc_item_toss")}</button></div>`
      : `<div class="cc-item cc-item--empty"><span class="cc-item__ic"><i class="ph ph-plus"></i></span><div class="cc-item__tx"><b>${t("cc_item_none")}</b></div></div>`;
    const picks = stock.filter((p) => !eqp || p.id !== eqp.id).map((p) => `<button type="button" class="cc-pk" data-cc-pot="${p.id}"><i class="ph-fill ${p.icon}"></i><span>${t("cc_pot_" + p.id)} ×${this.potCount(p.id)}</span></button>`)
      .concat(CAMP_GEAR.filter((g) => this.gearCount(g.id) > 0 && (!eqg || g.id !== eqg.id)).map((g) => `<button type="button" class="cc-pk" data-cc-gear="${g.id}"><i class="ph-fill ${g.icon}"></i><span>${t("cc_gear_" + g.id)} ×${this.gearCount(g.id)}</span></button>`));
    const pick = picks.length ? `<p class="cc-note">${eqp || eqg ? t("cc_item_swap") : t("cc_unit_pick")}</p><div class="cc-picks">${picks.join("")}</div>` : (eqp || eqg ? "" : `<p class="cc-note">${t("cc_item_empty")}</p>`);
    const pot = cur + pick;
    const body = (r.virtual ? `<p class="cc-note">${t("cc_recruit_d")}</p>` : "") + `<div class="cc-stats">${stats}</div>${xp}${heal}<h4 class="cc-h"><i class="ph-fill ph-backpack"></i> ${t("cc_unit_item")}</h4>${pot}<p class="cc-note">${al ? t("cc_rest", { p: 25 * al }) : t("cc_norest")}</p>`;
    return this._head("", type.spriteUrl, type.name, `<p class="cc-sub">${t("cc_unit")} · <b class="cc-lvb cc-lvb--in">${t("cc_lv", { n: lvl + 1 })}</b> · ${hp}/${max}</p>`) + this._sw() + `<div class="cc-body" id="cc-body">${body}</div>`;
  },
  _bindPanel(p) {
    const on = (sel, fn) => p.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
    on("#cc-x", () => { if (typeof SFX !== "undefined" && SFX.back) SFX.back(); this.close(); });
    on("[data-cc-sw]", (b) => { Campaign._click(); this.open(b.dataset.ccSw); });
    on("[data-cc-build]", (b) => this.build(b.dataset.ccBuild));
    on("[data-cc-up]", (b) => this.upgrade(b.dataset.ccUp));
    on("[data-cc-item]", (b) => this.buyItem(b.dataset.ccItem));
    on("[data-cc-craft]", (b) => this.craft(b.dataset.ccCraft));
    on("[data-cc-craftg]", (b) => this.craftGear(b.dataset.ccCraftg));
    on("[data-cc-gear]", (b) => this.setGear(+this.sel.slice(1), b.dataset.ccGear));
    on("[data-cc-hire]", (b) => this.hire(b.dataset.ccHire));
    on("[data-cc-unl]", (b) => this.unlock(b.dataset.ccUnl));
    on("[data-cc-heal]", (b) => this.heal(+b.dataset.ccHeal));
    on("[data-cc-pot]", (b) => this.setPot(+this.sel.slice(1), b.dataset.ccPot));
    if (typeof CampaignGear !== "undefined") {
      on("[data-gear-buy]", (b) => CampaignGear.buyLevel(b.dataset.gearBuy));
      on("[data-gear-eq]", (b) => CampaignGear.toggle(b.dataset.gearEq));
    }
  },
};
