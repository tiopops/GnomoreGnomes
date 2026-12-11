/* Gnomore Gnomes — Textos de Nizak en todos los tutoriales.
   Regla de oro: un archivo por mecánica. Este archivo SOLO guarda los diálogos
   (español e inglés) y el ánimo de Nizak de cada paso de cada tutorial.
   Cómo se usa: js/tutorial.js (Tutorial._steps) sustituye el texto de cada paso
   por el de aquí (mismo orden). Se edita desde debug/editar-dialogos-nizak.html,
   que genera este mismo archivo ya listo para sustituirlo.
   Por paso: say (diálogo), mission (nombre de la misión), ok (réplica al
   completarla), button (texto del botón), mood (normal | grunon | aplaude) y
   en: { say, mission, ok, button, unit } con la traducción al inglés.
   unit = réplica de una unidad propia (globo sobre su cabeza) en las historias y el jefe de campaña.
   intro1 = los 4 subtítulos del vídeo de introducción del capítulo 1 (solo say). */
const TUTORIAL_TEXTS = {
 "basic": [
  {
   "say": "Soy Nizak, tu pelota oficial. Te enseño lo básico en un momento… ya que vas a aplastarme, al menos hazlo con elegancia.",
   "button": "Vale, viejales",
   "mood": "grunon",
   "en": {
    "say": "I'm Nizak, your official ball. I'll teach you the basics in a minute… since you're going to squash me anyway, at least do it with style.",
    "button": "Fine, old-timer"
   }
  },
  {
   "say": "Esa roca mugrienta de tres metros es tu Obelisco: hogar, fábrica de reclutas y retrete. Púlsalo sin miedo. No muerde (nosotros sí).",
   "mission": "Pulsa tu Obelisco",
   "ok": "Has tocado una piedra. Han dado diplomas por menos…",
   "mood": "normal",
   "en": {
    "say": "That filthy ten-foot rock is your Obelisk: home, recruit factory and toilet. Tap it without fear. It doesn't bite (we do).",
    "mission": "Tap your Obelisk",
    "ok": "You touched a rock. People have been handed diplomas for less…"
   }
  },
  {
   "say": "Ahora elige el icono de Reclutar, el primero de la izquierda.",
   "mission": "Pulsa el icono de Reclutar",
   "ok": "Ya estás en la sala de entrenamiento. Íbamos a traer a los mejores guerreros, pero el presupuesto no dio para más.",
   "mood": "normal",
   "en": {
    "say": "Now pick the Recruit icon, the first one on the left.",
    "mission": "Tap the Recruit icon",
    "ok": "Welcome to the training room. We were going to bring in the best warriors, but the budget didn't stretch any further."
   }
  },
  {
   "say": "Elige a TruenoEspora, el de la seta en la cabeza. Sus servicios se pagan con puntos de Gloria: ese numerito amarillo de arriba.",
   "mission": "Elige a TruenoEspora",
   "ok": "Qué sonrisa. Eso es que ya sabe a lo que ha venido.",
   "mood": "normal",
   "en": {
    "say": "Pick ThunderSpore, the one with the mushroom on his head. His services are paid for with Glory points: that little yellow number at the top.",
    "mission": "Pick ThunderSpore",
    "ok": "What a smile. He clearly knows what he's here for."
   }
  },
  {
   "say": "Pulsa RECLUTAR, necesitamos soldados para lo que vamos a hacer.",
   "mission": "Pulsa RECLUTAR",
   "ok": "Otro pobre diablo que firma sin leer la letra pequeña…",
   "mood": "grunon",
   "en": {
    "say": "Tap RECRUIT: we need soldiers for what we're about to do.",
    "mission": "Tap RECRUIT",
    "ok": "Another poor devil signing without reading the fine print…"
   }
  },
  {
   "say": "Las casillas marcadas son los sitios libres junto al Obelisco donde puedes desplegar las unidades. Elige una.",
   "mission": "Elige una casilla para colocarlo",
   "ok": "¡Un compañero leal! Veremos cuánto le dura la lealtad cuando empiece a salpicar la sangre.",
   "mood": "normal",
   "en": {
    "say": "The highlighted tiles are the free spots next to the Obelisk where you can deploy your units. Pick one.",
    "mission": "Pick a tile to place it",
    "ok": "A loyal companion! Let's see how long that loyalty lasts once the blood starts splashing."
   }
  },
  {
   "say": "Pulsa su cara (abajo a la izquierda) para ver sus estadísticas. Se queda abierta hasta que pulses fuera o en la X. Con los enemigos funciona igual.",
   "mission": "Abre su información y ciérrala",
   "ok": "Su vida, su fuerza, su habilidad… información de oro, y gratis.",
   "mood": "normal",
   "en": {
    "say": "Tap its face (bottom left) to see its stats. It stays open until you tap outside or the X. It works the same on enemies.",
    "mission": "Open its info and close it",
    "ok": "Its health, its strength, its ability… pure gold information, and free."
   }
  },
  {
   "say": "Recluta otra unidad igual: necesitaremos a alguien a quien lanzarle las cosas. Sí, hay gente que nos llama «cosas».",
   "mission": "Recluta una segunda unidad",
   "ok": "Dos pardillos son mejor que uno. Así los remordimientos se reparten.",
   "mood": "grunon",
   "en": {
    "say": "Recruit another one just like it: we'll need someone to throw things at. Yes, some people call us “things”.",
    "mission": "Recruit a second unit",
    "ok": "Two fools are better than one. That way the guilt gets shared."
   }
  },
  {
   "say": "Para dar órdenes a una unidad hay que seleccionarla: pulsa a uno de tus aliados. Con cariño, no le saques un ojo.",
   "mission": "Selecciona una unidad",
   "ok": "¡Eso es! Qué sensación de poder. No te acostumbres.",
   "mood": "normal",
   "en": {
    "say": "To give orders to a unit you have to select it first: tap one of your allies. Gently, don't poke an eye out.",
    "mission": "Select a unit",
    "ok": "That's it! What a feeling of power. Don't get used to it."
   }
  },
  {
   "say": "Pulsa el círculo que parpadea para que se mueva hasta allí. Cada movimiento gasta una acción.",
   "mission": "Mueve la unidad hasta la zona marcada",
   "ok": "¡Camina! Un milagro de la ingeniería orgánica. ¡Y sin tropezarse! Bueno, casi.",
   "mood": "grunon",
   "en": {
    "say": "Tap the blinking circle to make it move there. Each move costs an action.",
    "mission": "Move the unit to the marked area",
    "ok": "It walks! A miracle of organic engineering. And without tripping! Well, almost."
   }
  },
  {
   "say": "Ese arbusto es un escondite perfecto para hacer emboscadas o acercarte a los gnomos sin que te vean. Entra en él.",
   "mission": "Escóndete en el arbusto",
   "ok": "Invisible. Como mi cuenta bancaria.",
   "mood": "normal",
   "en": {
    "say": "That bush is a perfect hideout for ambushes or for sneaking up on gnomes unseen. Step into it.",
    "mission": "Hide in the bush",
    "ok": "Invisible. Like my bank account."
   }
  },
  {
   "say": "Ese gnomo tembloroso es Tinkle, mi primo: el «balón». Pulsa la manita y tu unidad irá a por él.",
   "mission": "Coge a Tinkle",
   "ok": "Tinkle, perdóname. Eras tú o yo.",
   "mood": "grunon",
   "en": {
    "say": "That trembling gnome is Tinkle, my cousin: the “ball”. Tap the little hand and your unit will go get him.",
    "mission": "Grab Tinkle",
    "ok": "Tinkle, forgive me. It was you or me."
   }
  },
  {
   "say": "¡Golpéalo! Cada golpe suma puntos al gnomo, y esos puntos aumentarán el daño de tu «estampada». Puedes consultar los puntos acumulados de un gnomo pulsando sobre él.",
   "mission": "Golpea al gnomo (icono del puño)",
   "ok": "¡Puntos! Tinkle encaja bien los golpes. El tío Klink encajaba mejor los nudillos… hasta que terminó esparcido por el césped.",
   "mood": "grunon",
   "en": {
    "say": "Hit him! Each hit adds points to the gnome, and those points will increase the damage of your “slam”. You can check a gnome's accumulated points by tapping on it.",
    "mission": "Hit the gnome (fist icon)",
    "ok": "Points! Tinkle takes a beating well. Uncle Klink took knuckles even better… until he ended up scattered across the grass."
   }
  },
  {
   "say": "Pásale el balón a tu aliado: pulsa lanzar y elígelo. También aumenta los puntos del gnomo.",
   "mission": "Lánzale el gnomo a otra unidad",
   "ok": "¡Buen pase! Tinkle, ¿todo bien? Te veo mareado.",
   "mood": "normal",
   "en": {
    "say": "Pass the ball to your ally: tap throw and pick them. That adds to the gnome's points too.",
    "mission": "Throw the gnome to another unit",
    "ok": "Nice pass! Tinkle, are you okay? You look dizzy."
   }
  },
  {
   "say": "Quien carga con el gnomo no puede atacar: usa a la unidad con las manos libres para atacar a ese enemigo.",
   "mission": "Ataca al enemigo",
   "ok": "Ahora le duele algo, y mañana seguro que también.",
   "mood": "normal",
   "en": {
    "say": "Whoever carries the gnome can't attack: use the unit with free hands to attack that enemy.",
    "mission": "Attack the enemy",
    "ok": "Now something hurts, and tomorrow it surely will too."
   }
  },
  {
   "say": "Pinos, rocas y menas también pueden recogerse y sueltan recursos. Tala ese pino.",
   "mission": "Tala el pino (2 golpes)",
   "ok": "¡Madera! Úsala en la Armería de tu Obelisco para mejorar el equipo de tus unidades.",
   "mood": "normal",
   "en": {
    "say": "Pines, rocks and ore can be gathered too, and they drop resources. Chop that pine.",
    "mission": "Chop down the pine (2 hits)",
    "ok": "Wood! Spend it at your Obelisk's Armory to upgrade your units' gear."
   }
  },
  {
   "say": "Ahora abre el cofre: guarda artefactos con ventajas que se desgastan si mueren tus unidades.",
   "mission": "Abre el cofre de artefactos",
   "ok": "Botas TrotaMontes: más Movimiento. Cuida su durabilidad, no conservo el ticket de compra.",
   "mood": "normal",
   "en": {
    "say": "Now open the chest: it holds artifacts with perks that wear down when your units die.",
    "mission": "Open the artifact chest",
    "ok": "MountainTrotter Boots: more Movement. Mind their durability, I didn't keep the receipt."
   }
  },
  {
   "say": "Ahora vamos a conquistar un tótem: pulsa sobre él para reventar al gnomo cargado de puntos. Los tótems dan puntos de Gloria cada turno.",
   "mission": "Haz una “estampada” con el gnomo contra el tótem",
   "ok": "¡Tótem conquistado! ¿Alguien puede llamar a emergencias? Tinkle no tiene buena cara… espera, ¡Tinkle ya no tiene cara! Si empiezas el turno junto a un tótem conquistado, recargarás las habilidades de tus unidades.",
   "mood": "grunon",
   "en": {
    "say": "Now let's conquer a totem: tap it to slam the gnome loaded with points into it. Totems give Glory points every turn.",
    "mission": "Slam the gnome into the totem",
    "ok": "Totem conquered! Can somebody call an ambulance? Tinkle doesn't look well… wait, Tinkle doesn't have a face anymore! If you start your turn next to a conquered totem, your units' abilities will recharge."
   }
  },
  {
   "say": "Último truco: el SACRIFICIO. Lanza al gnomo al agua (verás una calavera en las zonas de sacrificio) y ganarás Gloria al instante.",
   "mission": "Sacrifica al gnomo en el agua",
   "ok": "No es lo más bonito que puedes hacer con un gnomo, pero recibes Gloria al instante. Tinkle dio su vida por la causa, aunque nadie le preguntó si quería unirse a ella.",
   "mood": "aplaude",
   "en": {
    "say": "Last trick: SACRIFICE. Throw the gnome into the water (you'll see a skull on the sacrifice zones) and you'll gain Glory instantly.",
    "mission": "Sacrifice the gnome in the water",
    "ok": "Not the prettiest thing you can do with a gnome, but you get Glory instantly. Tinkle gave his life for the cause, though nobody asked him if he wanted to join it."
   }
  },
  {
   "say": "Ahora, lo bueno: el HADA. Hay una escondida en cada mapa, quieta como una estatua hasta que alguien se acerca… y entonces sale por patas y no hay quien la pille. Quien la lleva gana +1 a TODAS sus estadísticas mientras la tenga y, en la campaña, además suma +1 a la carga del gnomo cada vez que le pega o lo lanza. Mírala, ahí arriba.",
   "button": "Quiero una",
   "mood": "normal",
   "en": {
    "say": "Now, the good part: the FAIRY. There's one hidden on every map, still as a statue until someone gets close… and then she bolts and nobody can catch her. Whoever carries her gets +1 to ALL their stats while they have her and, in the campaign, also adds +1 to the gnome's charge every time they hit or throw it. Look at her, up there.",
    "button": "I want one"
   }
  },
  {
   "say": "Hoy te la he dejado dócil, no te acostumbres. Pulsa la manita y que tu unidad la coja. Si matan a quien la lleva, se suelta, y el siguiente que la pille gana +2, luego +3… hasta +5; pero cada vez corre más y ve desde más lejos. En la campaña, además, si sales por el Obelisco con ella, la rescatas.",
   "mission": "Coge el hada",
   "ok": "Mira ese brillo dorado: acabas de convertir a tu unidad en un poco menos patética.",
   "mood": "aplaude",
   "en": {
    "say": "I've left her docile today, don't get used to it. Tap the little hand and have your unit grab her. If whoever carries her is killed she's released, and the next one to catch her gets +2, then +3… up to +5; but each time she runs more and sees from farther. In the campaign, if you leave through the Obelisk with her, you rescue her.",
    "mission": "Catch the fairy",
    "ok": "Look at that golden glow: you've just made your unit a little less pathetic."
   }
  },
  {
   "say": "Tu Obelisco guarda más trucos: las habilidades y mejoras para la partida se compran con Gloria. Abre Habilidades, échale un vistazo y ciérrala.",
   "mission": "Abre Habilidades y ciérrala",
   "ok": "Demasiado árbol de habilidades para tan poco bosque… no me hagas caso, es un chiste malo de gnomos.",
   "mood": "normal",
   "en": {
    "say": "Your Obelisk holds more tricks: skills and upgrades for the match, bought with Glory. Open Skills, take a look and close it.",
    "mission": "Open Skills and close it",
    "ok": "Too much skill tree for so little forest… ignore me, it's a bad gnome joke."
   }
  },
  {
   "say": "Y la Armería: aquí gastas madera, roca y metal en mejorar las armas y armaduras de todas tus unidades. Ábrela y ciérrala.",
   "mission": "Abre la Armería y ciérrala",
   "ok": "Ya sabes dónde gastar los restos de la deforestación.",
   "mood": "normal",
   "en": {
    "say": "And the Armory: here you spend wood, rock and metal to upgrade the weapons and armor of all your units. Open it and close it.",
    "mission": "Open the Armory and close it",
    "ok": "Now you know where to spend the leftovers of the deforestation."
   }
  },
  {
   "say": "Cuando no te queden acciones, pulsa PASAR TURNO. Cuando termine su turno el rival, volverás a jugar tú.",
   "mission": "Pulsa PASAR TURNO",
   "ok": "El rival no ha hecho nada. Era de esperar: esto es un tutorial.",
   "mood": "grunon",
   "en": {
    "say": "When you have no actions left, tap END TURN. When the rival finishes their turn, it's your turn again.",
    "mission": "Tap END TURN",
    "ok": "The rival did nothing. To be expected: this is a tutorial."
   }
  },
  {
   "say": "¡Lo has conseguido! Ya sabes reclutar, mover, esconderte, lanzar, estampar, talar y conquistar. Oficialmente, tienes todo lo necesario para ser un asesino de gnomos licenciado… espero no volver a verte.",
   "button": "TERMINAR TUTORIAL",
   "mood": "aplaude",
   "en": {
    "say": "You did it! You now know how to recruit, move, hide, throw, slam, chop and conquer. Officially, you have everything you need to be a licensed gnome killer… I hope I never see you again.",
    "button": "FINISH TUTORIAL"
   }
  }
 ],
 "mush": [
  {
   "say": "Bosque MushBoom, antes llamado «El Bosque de la Paz y la Armonía». Cambió de nombre cuando alguien descubrió que las setas explotan. Ese alguien perdió una pierna...",
   "button": "Qué simpática historia",
   "mood": "grunon",
   "en": {
    "say": "MushBoom Forest, formerly known as “The Forest of Peace and Harmony”. It was renamed when someone discovered that the mushrooms explode. That someone lost a leg...",
    "button": "What a lovely story"
   }
  },
  {
   "say": "En el menú de Hoy: setas explosivas, el Altar de Sacrificios y el GnomOgro. Empecemos por las setas.",
   "button": "¿Y de postre?",
   "mood": "normal",
   "en": {
    "say": "On today's menu: explosive mushrooms, the Sacrifice Altar and the GnomOgre. Let's start with the mushrooms.",
    "button": "What about dessert?"
   }
  },
  {
   "say": "Coge la seta explosiva con la manita (no gasta acción). Cuando la cojas empezará una cuenta atrás.",
   "mission": "Coge la seta explosiva",
   "ok": "Fíjate en el número: son los turnos que restan hasta que estalle. Sí, la cogiste tú. Yo no me hago responsable y el seguro médico tampoco.",
   "mood": "normal",
   "en": {
    "say": "Grab the explosive mushroom with the little hand (it costs no action). Once you pick it up, a countdown starts.",
    "mission": "Pick up the explosive mushroom",
    "ok": "Mind the number: it's how many turns are left until it blows. Yes, you picked it up. I take no responsibility, and neither does the health insurance."
   }
  },
  {
   "say": "El número baja con cada turno; cuando llegue a cero, explota. ¿No me crees? Pulsa PASAR TURNO y míralo.",
   "mission": "Pasa turno y mira la cuenta atrás",
   "ok": "Un turno menos. Ya deberías pensar cómo librarte de ella o pedir hora en el traumatólogo.",
   "mood": "grunon",
   "en": {
    "say": "The number drops every turn; when it hits zero, it explodes. Don't believe me? Tap END TURN and watch.",
    "mission": "End turn and watch the countdown",
    "ok": "One turn less. You should start thinking about how to get rid of it, or book an appointment with the orthopedist."
   }
  },
  {
   "say": "Ofrécela al altar: acaba junto a él o pulsa su diana. La seta se desactiva y llena su barra de sacrificio.",
   "mission": "Ofrece la seta al altar",
   "ok": "Puntos para el altar y cero heridos. El trato más justo que encontrarás en este bosque.",
   "mood": "aplaude",
   "en": {
    "say": "Offer it to the altar: end your move next to it or tap its target. The mushroom is defused and fills the altar's sacrifice bar.",
    "mission": "Offer the mushroom to the altar",
    "ok": "Points for the altar and zero casualties. The fairest deal you'll find in this forest."
   }
  },
  {
   "say": "El altar también acepta gnomos como sacrificio, y se llena con todos sus puntos. Tinkle, ven… será rápido. Para ti. Cógelo.",
   "mission": "Coge a Tinkle",
   "ok": "Tinkle, no te resistas, déjate llevar.",
   "mood": "grunon",
   "en": {
    "say": "The altar also accepts gnomes as a sacrifice, and fills up with all their points. Tinkle, come here… it'll be quick. For you, anyway. Grab him.",
    "mission": "Grab Tinkle",
    "ok": "Tinkle, don't resist, just let it happen."
   }
  },
  {
   "say": "Tinkle ya trae acumulados puntos de sobra. Selecciona a tu unidad y pulsa sobre el altar.",
   "mission": "Estampa a Tinkle contra el altar",
   "ok": "¡Altar de sacrificios lleno! Se oye un crujido. Corre. Bueno, corre tú, Tinkle ha perdido la capacidad de correr.",
   "mood": "normal",
   "en": {
    "say": "Tinkle already carries more than enough points. Select your unit and tap the altar.",
    "mission": "Smash Tinkle against the altar",
    "ok": "Sacrifice altar full! I hear a crack. Run. Well, you run: Tinkle has lost the ability to."
   }
  },
  {
   "say": "Este chicarrón es el GnomOgro: avanza solo hacia el Obelisco rival cada turno y mata de un golpe a quien tenga a su lado. Pulsa PASAR TURNO y míralo.",
   "mission": "Pasa turno y mira al GnomOgro",
   "ok": "Un paso más cerca de la victoria. Da gusto verlo, mientras no vaya a por ti, claro.",
   "mood": "grunon",
   "en": {
    "say": "This big fellow is the GnomOgre: it walks toward the rival Obelisk by itself every turn and kills anyone next to it in one hit. Tap END TURN and watch.",
    "mission": "End turn and watch the GnomOgre",
    "ok": "One step closer to victory. Lovely to watch, as long as it isn't coming for you, of course."
   }
  },
  {
   "say": "Resumen: coge setas, pero no te las quedes demasiado tiempo. Llena el altar de sacrificios con setas o gnomos y deja que el GnomOgro haga el trabajo sucio. ¡Suerte, la vas a necesitar!",
   "button": "TERMINAR TUTORIAL",
   "mood": "aplaude",
   "en": {
    "say": "Recap: grab mushrooms, but don't hold on to them for too long. Fill the sacrifice altar with mushrooms or gnomes and let the GnomOgre do the dirty work. Good luck, you'll need it!",
    "button": "FINISH TUTORIAL"
   }
  }
 ],
 "rock": [
  {
   "say": "Colinas Rock'n Troll. Unos trols dieron aquí un concierto tan ruidoso que las colinas aún tiemblan del recuerdo de aquel día.",
   "button": "Qué ambientazo",
   "mood": "grunon",
   "en": {
    "say": "Rock'n Troll Hills. Some trolls gave a concert here so loud that the hills still tremble at the memory of that day.",
    "button": "What an atmosphere"
   }
  },
  {
   "say": "En la lección de hoy: Tambores de Guerra, Fragmentos de piedra y el Volcán. Primero, los tambores.",
   "button": "A por ellos",
   "mood": "normal",
   "en": {
    "say": "In today's lesson: War Drums, Stone Fragments and the Volcano. Drums first.",
    "button": "Let's go"
   }
  },
  {
   "say": "Es sencillo, quien tenga más unidades pegadas a un tambor rellena el medidor de ruido al acabar el turno. Acerca tu unidad y verás.",
   "mission": "Acerca tu unidad al tambor",
   "ok": "Bien pegadito. Si empatas a unidades con el rival nadie puntuará. Así que asegúrate de invitar a tus amigos.",
   "mood": "normal",
   "en": {
    "say": "It's simple: whoever has the most units next to a drum fills their noise meter at the end of the turn. Move your unit closer and you'll see.",
    "mission": "Bring your unit next to the drum",
    "ok": "Nice and close. If you tie with the rival on units, nobody scores. So make sure you invite your friends."
   }
  },
  {
   "say": "Puedes golpear a un gnomo cerca del tambor para sumar puntos de ruido extra. Al final lo importante es hacer más ruido que los demás. Coge a Tinkle.",
   "mission": "Coge a Tinkle",
   "ok": "Tinkle, hoy interpretas a unas baquetas. Mejor no dar más explicaciones.",
   "mood": "grunon",
   "en": {
    "say": "You can hit a gnome next to the drum to add extra noise points. In the end, what matters is making more noise than everyone else. Grab Tinkle.",
    "mission": "Grab Tinkle",
    "ok": "Tinkle, today you play the drumsticks. Better not to explain any further."
   }
  },
  {
   "say": "Golpéalo con el puño sin alejarte del tambor.",
   "mission": "Golpea a Tinkle junto al tambor",
   "ok": "¡Rum-pum-pum! Qué talento desaprovechado. ¡Rock'n Troll!",
   "mood": "aplaude",
   "en": {
    "say": "Hit him with the fist without leaving the drum.",
    "mission": "Hit Tinkle next to the drum",
    "ok": "Rum-pum-pum! Such wasted talent. Rock'n Troll!"
   }
  },
  {
   "say": "El medidor de ruido está casi lleno: al acabar el turno se completa y llueven rocas del cielo. Pulsa PASAR TURNO.",
   "mission": "Pasa turno y mira la lluvia de rocas",
   "ok": "¡Lluvia de rocas para tus enemigos! Y los tambores cambiarán de sitio: tendrás que volver a buscarlos por el mapa.",
   "mood": "normal",
   "en": {
    "say": "The noise meter is almost full: when your turn ends it fills up and rocks rain down from the sky. Tap END TURN.",
    "mission": "End turn and watch the rock rain",
    "ok": "Rocks raining down on your enemies! And the drums will move to another spot, so you'll have to look for them around the map again."
   }
  },
  {
   "say": "Las rocas sueltan Fragmentos. Pasa por encima de uno para recogerlo: cualquiera puede cogerlos, date prisa, ¡son gratis!",
   "mission": "Recoge un fragmento",
   "ok": "Una piedra en la mochila. Mejor en la mochila que dentro del zapato.",
   "mood": "normal",
   "en": {
    "say": "Rocks drop Fragments. Walk over one to pick it up: anyone can take them, so hurry, they're free!",
    "mission": "Pick up a fragment",
    "ok": "A stone in the backpack. Better in the backpack than in your shoe."
   }
  },
  {
   "say": "Puedes lanzar fragmentos al volcán para que entre en erupción. Abre la mochila, elige una piedra y apunta al volcán.",
   "mission": "Lanza el fragmento al volcán",
   "ok": "El volcán se enciende. Cuanto más lo alteres, antes entrará en erupción.",
   "mood": "grunon",
   "en": {
    "say": "You can throw fragments at the volcano to make it erupt. Open the backpack, pick a stone and aim at the volcano.",
    "mission": "Throw the fragment at the volcano",
    "ok": "The volcano lights up. The more you upset it, the sooner it will erupt."
   }
  },
  {
   "say": "Como era de esperar, el volcán también acepta gnomos como combustible. Estampa a Tinkle contra él y prepárate para unos fuegos artificiales.",
   "mission": "Estampa a Tinkle contra el volcán",
   "ok": "¡Erupción! Mira cómo corre ese gnomo envuelto en llamas. La vida de un gnomo es más dura de lo que crees.",
   "mood": "normal",
   "en": {
    "say": "As expected, the volcano also takes gnomes as fuel. Slam Tinkle into it and get ready for some fireworks.",
    "mission": "Smash Tinkle against the volcano",
    "ok": "Eruption! Look at that gnome running, wrapped in flames. A gnome's life is tougher than you think."
   }
  },
  {
   "say": "Puedes quitarte a los gnomos de encima tirándoles piedras. Ahora pulsa PASAR TURNO: verás cómo el gnomo en llamas explota y deja lava a su alrededor. Puedes apagar esos charcos lanzando piedras sobre ellos.",
   "mission": "Pasa turno y mira la explosión",
   "ok": "Lava por todas partes. Hogar, dulce hogar… de los trols.",
   "mood": "grunon",
   "en": {
    "say": "You can get rid of gnomes clinging to you by throwing stones at them. Now tap END TURN: you'll see the burning gnome explode and leave lava around it. You can put out those puddles by throwing stones on them.",
    "mission": "End turn and watch the explosion",
    "ok": "Lava everywhere. Home sweet home… for trolls."
   }
  },
  {
   "say": "Resumen del día: golpea a los gnomos junto a los tambores, recoge fragmentos de piedra y haz entrar el volcán en erupción antes que el rival. ¡Suerte! La cosa está calentita.",
   "button": "TERMINAR TUTORIAL",
   "mood": "aplaude",
   "en": {
    "say": "Daily recap: hit gnomes next to the drums, collect stone fragments and make the volcano erupt before the rival does. Good luck! Things are heating up.",
    "button": "FINISH TUTORIAL"
   }
  }
 ],
 "crane": [
  {
   "say": "Bienvenido al poblado HurryCrane: un pueblo en las nubes que lleva años esperando a que eclosione un huevo de grulla gigante.",
   "button": "Qué emoción",
   "mood": "grunon",
   "en": {
    "say": "Welcome to HurryCrane Village: a town in the clouds that has spent years waiting for a giant crane egg to hatch.",
    "button": "How exciting"
   }
  },
  {
   "say": "Aquí se juega al pinball: el huevo es la bola y los gnomos no iban a ser menos. Cada rebote calienta el huevo. Mantén pulsado el huevo para ver cuantos puntos lleva acumulados.",
   "button": "A jugar",
   "mood": "normal",
   "en": {
    "say": "This is pinball: the egg is the ball, and the gnomes had to join in too. Each bounce heats the egg up. Hold the egg to see how many points it has stored.",
    "button": "Let's play"
   }
  },
  {
   "say": "Para hacer rebotar el huevo necesitaremos un gnomo. Coge a Tinkle.",
   "mission": "Coge a Tinkle",
   "ok": "Tinkle, hoy vuelas. No preguntes dónde aterrizas.",
   "mood": "normal",
   "en": {
    "say": "To bounce the egg we'll need a gnome. Grab Tinkle.",
    "mission": "Pick up Tinkle",
    "ok": "Tinkle, you fly today. Don't ask where you land."
   }
  },
  {
   "say": "Pulsa lanzar y apunta al huevo: el gnomo lo empujará en esa dirección.",
   "mission": "Lánzale a Tinkle contra el huevo",
   "ok": "¡Zas! Tinkle se levanta y se va corriendo. Todo un profesional.",
   "mood": "normal",
   "en": {
    "say": "Tap throw and aim at the egg: the gnome pushes it that way.",
    "mission": "Throw Tinkle at the egg",
    "ok": "Zap! Tinkle gets up and runs off. A true professional."
   }
  },
  {
   "say": "Los bumpers hacen rebotar el huevo y se activan al ser golpeados. No puedes hacerlo rebotar contra el mismo bumper en el mismo turno. Lanza otro gnomo y mira la carambola.",
   "mission": "Lanza otro gnomo y provoca una carambola",
   "ok": "¡Carambola! Cada golpe calienta mas el huevo, no te pases, no queremos una tortilla.",
   "mood": "grunon",
   "en": {
    "say": "Bumpers make the egg bounce and light up when they're hit. You can't bounce it off the same bumper twice in the same turn. Throw another gnome and watch the carom.",
    "mission": "Throw another gnome and cause a carom",
    "ok": "Carom! Every hit heats the egg up more. Don't overdo it, we don't want an omelette."
   }
  },
  {
   "say": "Obeliscos y tótems también lo hacen rebotar, pero pierden vida según lo caliente que esté el huevo. Y cada turno sin rebotar, hace que se enfríe.",
   "button": "Entendido",
   "mood": "normal",
   "en": {
    "say": "Obelisks and totems bounce it too, but they lose health depending on how hot the egg is. And every turn without a bounce cools it down.",
    "button": "Got it"
   }
  },
  {
   "say": "Con la carga al máximo el huevo EXPLOTA y cada equipo recibe tantos puntos de Gloria como rebotes haya acumulado. Lanza el último gnomo.",
   "mission": "Haz estallar el huevo",
   "ok": "¡BOOM! Plumas, luces, trozos de cáscara… y mira quién viene a poner orden.",
   "mood": "grunon",
   "en": {
    "say": "At full charge the egg EXPLODES and each team receives as much Glory as bounces it has racked up. Throw the last gnome.",
    "mission": "Make the egg explode",
    "ok": "BOOM! Feathers, lights, eggshell chunks… and look who's coming to restore order."
   }
  },
  {
   "say": "La grulla se posa en el obelisco del jugador que más puntos de Gloria recibió y lo bloquea unos turnos: durante ese tiempo no puede reclutar ni mejorar.",
   "button": "Vaya con la grulla",
   "mood": "normal",
   "en": {
    "say": "The crane lands on the obelisk of the player who received the most Glory and blocks it for a few turns: during that time it can't recruit or upgrade.",
    "button": "Wow, the crane"
   }
  },
  {
   "say": "¿Obelisco bloqueado? Lánzale un gnomo a la grulla: se asustará y volará al siguiente obelisco. Al final lanzar un gnomo es la solución para todo en este juego.",
   "mission": "Espanta a la grulla con un gnomo",
   "ok": "¡Plumas por todas partes! Se posa dos turnos en cada obelisco, salvo que le lances un Gnomo, tenlo en cuenta.",
   "mood": "grunon",
   "en": {
    "say": "Obelisk blocked? Throw a gnome at the crane: it will get scared and fly to the next obelisk. In the end, throwing a gnome is the answer to everything in this game.",
    "mission": "Scare the crane away with a gnome",
    "ok": "Feathers everywhere! She perches for two turns on each obelisk, unless you throw a gnome at her. Keep that in mind."
   }
  },
  {
   "say": "Resumen: cada rebote carga el huevo, al máximo explota y la grulla equilibra la partida. ¡Suerte!",
   "button": "TERMINAR TUTORIAL",
   "mood": "aplaude",
   "en": {
    "say": "Recap: every bounce charges the egg, at full charge it explodes and the crane keeps the match balanced. Good luck!",
    "button": "FINISH TUTORIAL"
   }
  }
 ],
 "wall": [
  {
   "say": "Fortaleza WallForge. Una isla blindada de arriba abajo, habitada por gente tan obsesionada con proteger su gran Reliquia que hasta las paredes llevan armadura. Lo gracioso es que nadie sabe qué es.",
   "button": "Qué paranoia",
   "mood": "grunon",
   "en": {
    "say": "WallForge Fortress. An island armored from top to bottom, home to people so obsessed with protecting their great Relic that even the walls wear armor. The funny part is that nobody knows what it is.",
    "button": "How paranoid"
   }
  },
  {
   "say": "En el centro duerme la Reliquia, sellada con cadenas y vigilada por tres guardias paranoicos. A los guardias no se les pega: se les lanza un gnomo, y ya. Para variar, coge a Tinkle.",
   "mission": "Coge a Tinkle",
   "ok": "Tinkle, hoy te toca ser munición. Otra vez.",
   "mood": "normal",
   "en": {
    "say": "At the centre sleeps the Relic, sealed with chains and watched by three paranoid guards. You don't hit the guards: you throw a gnome at them, and that's it. For a change, grab Tinkle.",
    "mission": "Pick up Tinkle",
    "ok": "Tinkle, today you're ammunition. Again."
   }
  },
  {
   "say": "Pulsa lanzar y apunta a un guardia. El gnomo lo deja mareado un buen rato y, de paso, se lleva puntos encima. Mareado, el guardia es una estatua blindada. Muy decorativa.",
   "mission": "Lánzale a Tinkle contra un guardia",
   "ok": "Mareado y sin dignidad. El guardia, digo. Tinkle hace tiempo que no tiene.",
   "mood": "normal",
   "en": {
    "say": "Press throw and aim at a guard. The gnome leaves it dizzy for a good while and picks up some points along the way. Dizzy, the guard is an armored statue. Very decorative.",
    "mission": "Throw Tinkle at a guard",
    "ok": "Dizzy and undignified. The guard, I mean. Tinkle lost his dignity ages ago."
   }
  },
  {
   "say": "Ahora la cámara sellada. Cada gnomo que le estampes rompe una cadena, y cuando no queden, suelta la Reliquia. Te presto los gnomos necesarios: Tinkle tiene muchos primos.",
   "mission": "Rompe las cadenas de la cámara",
   "ok": "Libre. Y por el estruendo, ya lo sabe toda la isla.",
   "mood": "grunon",
   "en": {
    "say": "Now the sealed chamber. Every gnome you smash into it breaks a chain, and when none are left, it releases the Relic. I'll lend you as many gnomes as needed: Tinkle has plenty of cousins.",
    "mission": "Break the chamber's chains",
    "ok": "Free. And judging by the racket, the whole island knows."
   }
  },
  {
   "say": "Ahí flota. Acércate y cógela: ahora eres el portador, y eso trae responsabilidades. Y enemigos. Muchos enemigos.",
   "mission": "Coge la Reliquia",
   "ok": "Es tuya. Mientras la lleves, claro.",
   "mood": "normal",
   "en": {
    "say": "There it floats. Walk over and grab it: you're the carrier now, and that comes with responsibilities. And enemies. Lots of enemies.",
    "mission": "Take the Relic",
    "ok": "It's yours. For as long as you carry it, of course."
   }
  },
  {
   "say": "Quien lleva la Reliquia deja ondas en los pies, y todos lo ven: a él y todo lo que él ve. Esconderse no vale. Los guardias van a por el portador, sea del equipo que sea, y si cae, la Reliquia queda en el suelo para quien la quiera. Los puntos se ganan pisando páginas: pisa esa de ahí.",
   "mission": "Pisa una página",
   "ok": "Puntos. Pocos, pero tuyos.",
   "mood": "grunon",
   "en": {
    "say": "Whoever carries the Relic leaves ripples at their feet, and everyone can see them, and everything they see. Hiding doesn't work. The guards go after the carrier, whatever their team, and if the carrier falls, the Relic lies on the ground for whoever wants it. Points come from stepping on pages: step on that one.",
    "mission": "Step on a page",
    "ok": "Points. Few, but yours."
   }
  },
  {
   "say": "Y si te sobra un gnomo: lánzalo contra una página y se convierte en ceniza, con página y todo. Suma puntos al portador de tu equipo y se los resta al del rival. Humor negro con propósito, mi especialidad.",
   "mission": "Convierte a Tinkle en ceniza",
   "ok": "Ceniza al viento. Tinkle siempre quiso volar.",
   "mood": "normal",
   "en": {
    "say": "And if you have a spare gnome: throw it at a page and it turns to ash, page and all. It adds points to your team's carrier and takes them from the rival's. Black humour with a purpose, my specialty.",
    "mission": "Turn Tinkle to ash",
    "ok": "Ash on the wind. Tinkle always wanted to fly."
   }
  },
  {
   "say": "Para cobrar, llévala junto a tu obelisco: se te abonan todos los puntos y tu rival pierde los mismos. La Reliquia vuelve a su cámara, que se resella, y vuelta a empezar.",
   "mission": "Entrega la Reliquia en tu obelisco",
   "ok": "¡Cobrado! Y el rival, un poco más pobre.",
   "mood": "grunon",
   "en": {
    "say": "To cash in, bring it next to your obelisk: all your points are credited and your rival loses the same. The Relic returns to its chamber, which reseals, and it all starts over.",
    "mission": "Deliver the Relic to your obelisk",
    "ok": "Cashed in! And the rival, a little poorer."
   }
  },
  {
   "say": "Y eso es todo de la Fortaleza WallForge. Resumen: marea guardias con gnomos, rompe las cadenas, coge la Reliquia, pisa páginas, sacrifica gnomos para sumar o restar, y cobra junto a tu obelisco. ¡Suerte, la vas a necesitar!",
   "button": "TERMINAR TUTORIAL",
   "mood": "aplaude",
   "en": {
    "say": "And that's all for WallForge Fortress. Recap: stun guards with gnomes, break the chains, take the Relic, step on pages, sacrifice gnomes to add or subtract, and cash in next to your obelisk. Good luck, you'll need it!",
    "button": "FINISH TUTORIAL"
   }
  }
 ],
 "campaign": [
  {
   "say": "Modo Campaña. Aquí no se conquista nada: se EXTRAE. Entras en el bosque, revientas gnomos, rapiñas recursos y sales por patas antes de que alguien se ofenda. Lo que traigas, es tuyo; lo que dejes, es de los lobos.",
   "button": "Qué optimista",
   "mood": "grunon",
   "en": {
    "say": "Campaign mode. You don't conquer anything here: you EXTRACT. You walk into the forest, burst gnomes, grab resources and bolt before anyone takes offence. What you bring back is yours; what you leave behind belongs to the wolves.",
    "button": "How optimistic"
   }
  },
  {
   "say": "Esos lobos con lanza son Rastreadores. Se dedican a meter gnomos en jaulas —cada uno se entretiene como quiere— y la jaula no se abre mientras quede un guardia en pie. Ahí tienes un campamento de práctica.",
   "button": "Entendido",
   "mood": "normal",
   "en": {
    "say": "Those spear-wielding wolves are Trackers. They spend their days locking gnomes in cages — everyone has to keep busy somehow — and a cage won't open while a guard is still standing. There's a practice camp for you.",
    "button": "Got it"
   }
  },
  {
   "say": "Para abrir la jaula hay que ablandar a su guardia. Selecciona a tu unidad y pulsa al Rastreador: aguanta dos golpes y no guarda rencor. Cada baja te da 3 puntos.",
   "mission": "Derrota al Rastreador",
   "ok": "Un lobo menos y 3 puntos más. Las cuentas salen.",
   "mood": "normal",
   "en": {
    "say": "To open the cage you have to soften up its guard. Select your unit and tap the Tracker: it takes two hits and holds no grudges. Every kill gives you 3 points.",
    "mission": "Defeat the Tracker",
    "ok": "One wolf less and 3 points more. The numbers add up."
   }
  },
  {
   "say": "¡Jaula abierta! El gnomo liberado es un gnomo de toda la vida: huye, chilla y tiene opiniones sobre cómo lo agarras. Cógelo antes de que se le ocurra algo.",
   "mission": "Coge a Tinkle",
   "ok": "El famoso Tinkle. Que no se te escape: a veces correr detrás de los gnomos es más cansado de lo que parece.",
   "mood": "normal",
   "en": {
    "say": "Cage open! The freed gnome is a gnome like any other: it flees, screams and has opinions about how you grab it. Pick it up before it gets ideas.",
    "mission": "Grab Tinkle",
    "ok": "The famous Tinkle. Don't let it get away: chasing gnomes is sometimes more tiring than it looks."
   }
  },
  {
   "say": "Como en las partidas normales, pegar al gnomo le carga puntos. Eso sí: en la campaña cada gnomo puede acumular 5 golpes. Con uno nos vale.",
   "mission": "Golpea a Tinkle",
   "ok": "Un puñado de puntos al bolsillo. Tinkle ya no se sienta bien.",
   "mood": "grunon",
   "en": {
    "say": "Just like in normal matches, hitting the gnome charges it with points. In campaign, though, each gnome can pile up 5 hits. One will do.",
    "mission": "Hit Tinkle",
    "ok": "A handful of points in the pocket. Tinkle can't sit comfortably anymore."
   }
  },
  {
   "say": "Y ahora lo importante: aquí no hay obelisco enemigo, así que el gnomo se ESTAMPA contra el tuyo. Tranquilo, tu obelisco no pierde vida: es un sacrificio. Cada gnomo estampado cuenta para el objetivo del capítulo y se queda contigo.",
   "mission": "Estampa a Tinkle contra tu obelisco",
   "ok": "Estampado y contabilizado. Tinkle ya no tiene queja.",
   "mood": "normal",
   "en": {
    "say": "Now the important part: there's no enemy obelisk, so the gnome gets SLAMMED into yours. Relax, your obelisk takes no damage: it's a sacrifice. Every slammed gnome counts toward the chapter goal and stays with you.",
    "mission": "Slam Tinkle into your obelisk",
    "ok": "Slammed and counted. Tinkle has no complaints left."
   }
  },
  {
   "say": "Las cuentas: empiezas con 1 punto y una unidad, tu población máxima es 5 y no ganas puntos por turno. Los puntos salen de las bajas (+3) y de golpear gnomos. Y lo que extraigas —los gnomos, los puntos que te sobren, madera, roca y metal— lo inviertes luego en mejoras desde el menú de campaña.",
   "button": "Anotado",
   "mood": "normal",
   "en": {
    "say": "The numbers: you start with 1 point and one unit, your population cap is 5 and you gain no points per turn. Points come from kills (+3) and from hitting gnomes. And whatever you extract — the gnomes, any points you have left, wood, rock and metal — you invest later in upgrades from the campaign menu.",
    "button": "Noted"
   }
  },
  {
   "say": "Hablando de extraer: los pinos, las rocas y las menas también se golpean y sueltan recursos. Con ellos compras mejoras en el menú de campaña. Selecciona a tu unidad y tala ese pino.",
   "mission": "Tala el pino (2 golpes)",
   "ok": "Madera. Con esto se compra mucho en el mapa de la campaña.",
   "mood": "normal",
   "en": {
    "say": "Speaking of extracting: pines, rocks and ore can also be hit and drop resources. You spend them on upgrades in the campaign menu. Select your unit and chop that pine.",
    "mission": "Chop the pine (2 hits)",
    "ok": "Wood. That buys a lot on the campaign map."
   }
  },
  {
   "say": "Ojo: de vez en cuando aparecen Rompeobeliscos, goblins furtivos con un garrote y mucho tiempo libre. Tienen 1 de vida y 1 de daño, pero se acercan despacio a tu obelisco para mellarlo, o a ti para estorbarte. Este viene de práctica: acaba con él.",
   "mission": "Detén al Rompeobeliscos",
   "ok": "Has eliminado a esa pequeña alimaña... valía menos que el garrote que llevaba en la mano.",
   "mood": "grunon",
   "en": {
    "say": "Watch out: every now and then Obelisk Breakers show up, sneaky goblins with a club and plenty of free time. They have 1 health and 1 damage, but they creep toward your obelisk to chip it, or toward you to be a nuisance. This one is for practice: finish it off.",
    "mission": "Stop the Obelisk Breaker",
    "ok": "You've eliminated that little vermin... it was worth less than the club in its hand."
   }
  },
  {
   "say": "Cuando tengas lo que quieras, o cuando la cosa se ponga fea, reúne a todas tus unidades junto al obelisco, selecciónalo y pulsa el icono de salida. Si aceptas, te llevas los gnomos y los recursos. Si caes antes, te quedas sin nada. Y vigila el reloj: si se acaban los turnos sin reunir a todos los gnomos, solo conservas la mitad de los recursos.",
   "mission": "Extrae con el obelisco",
   "ok": "Fuera por la puerta grande. O por la de atrás, que es más rápida.",
   "mood": "normal",
   "en": {
    "say": "When you have what you want, or when things get ugly, gather all your units next to the obelisk, select it and tap the exit icon. If you accept, you take the gnomes and the resources with you. If you fall first, you walk away with nothing. And watch the clock: if the turns run out before you gather every gnome, you only keep half the resources.",
    "mission": "Extract from the obelisk",
    "ok": "Out through the front door. Or the back one, which is faster."
   }
  },
  {
   "say": "Ya fuera del nivel, en el menú de campaña: lo que has extraído se invierte en mejoras. ¡Más gnomos traídos, más capítulos abiertos!",
   "button": "Vale",
   "mood": "normal",
   "en": {
    "say": "Back out in the campaign menu: whatever you extracted gets invested in upgrades. More gnomes brought home, more chapters unlocked!",
    "button": "Okay"
   }
  },
  {
   "say": "Y eso es la Campaña. Resumen: derrota guardias, abre jaulas, coge gnomos, golpéalos y estámpalos contra tu obelisco, recoge recursos, vigila a los Rompeobeliscos y extrae a tiempo. ¡Suerte, la vas a necesitar!",
   "button": "TERMINAR TUTORIAL",
   "mood": "aplaude",
   "en": {
    "say": "And that's the Campaign. Recap: defeat guards, open cages, grab gnomes, hit them and slam them into your obelisk, collect resources, watch out for Obelisk Breakers and extract in time. Good luck, you'll need it!",
    "button": "FINISH TUTORIAL"
   }
  }
 ],
 "boss": [
  {
   "say": "Mira quién ha venido: el coleccionista de hadas. Cuatro niveles, cuatro hadas en el bolsillo y ni una pizca de vergüenza. Siéntate, que esto te lo cuento una sola vez, y con todo mi cariño. Que viene a ser poco.",
   "button": "Soy todo oídos",
   "mood": "grunon",
   "en": {
    "say": "Look who's here: the fairy collector. Four levels, four fairies in your pocket and not a shred of shame. Sit down, because I'll only tell you this once, and with all my affection. Which amounts to very little.",
    "button": "I'm all ears"
   }
  },
  {
   "say": "¿Notas cómo tiembla el suelo? No es un terremoto: es el GnomOgro de buen humor. Mal despertar, peor dieta y un concepto muy personal de la propiedad privada: si está en pie, la pisa. Este claro era un sitio precioso. Hoy es un solar con vistas.",
   "button": "¿Quién?",
   "mood": "normal",
   "en": {
    "say": "Feel the ground shaking? That's no earthquake: that's the GnomOgre in a good mood. Bad temper, worse diet and a very personal take on private property: if it's standing, he stomps it. This clearing used to be lovely. Today it's a building plot with a view.",
    "button": "Who?"
   }
  },
  {
   "say": "Cuenta la leyenda —me la acabo de inventar, pero suena bien— que de pequeño le cayó un hada en la sopa. Desde entonces las odia, las busca y se las come. Con alas, con polvo de hada y sin dar las gracias.",
   "button": "No me gusta adónde va esto",
   "mood": "grunon",
   "en": {
    "say": "Legend has it —I just made it up, but it sounds good— that as a kid a fairy fell into his soup. Ever since, he hates them, hunts them and eats them. Wings, fairy dust and no thank-yous included.",
    "button": "I don't like where this is going"
   }
  },
  {
   "say": "Ahora lo bueno: sale toda tu plantilla y cuatro de vosotros, elegidos al azar, llevan un hada pegada al lomo. Para él sois una bandeja de canapés con patas, y quien lleva hada es el entrante: él va a por tu obelisco, pero si pasas cerca con un hada se desvía a por ti. Si pierdes a un portador, su hada se queda suelta y asustada por el mapa: o la cazas otra vez, o te las apañas sin ella. Quien se quede sin hada, o los refuerzos que reclutes después, irán sin ella: aquí las alas escasean.",
   "button": "Qué alegría",
   "mood": "normal",
   "en": {
    "say": "Now the good part: your whole squad shows up and four of you, picked at random, carry a fairy glued to their back. To him you're a tray of canapés on legs, and whoever carries a fairy is the appetizer: he's marching on your obelisk, but if you pass near with a fairy he'll veer off after you. If you lose a carrier, its fairy is left loose and terrified somewhere on the map: either you hunt it down again or you make do without. Anyone left without one, and reinforcements you recruit later, go fairy-less: wings are scarce around here.",
    "button": "Lovely"
   }
  },
  {
   "say": "¿Cómo se gana? Le pegas, le lanzas gnomos cargados (cada pase suma +2, ni uno más ni uno menos) y, si se los lanzas a la cabeza, le quitan tanta vida como carga lleven: sí, es un sacrificio, y no, el gnomo no estaba de acuerdo. O capturas tótems: los neutrales aguantan 5 cargas y los tuyos le disparan flechas si lo tienen a 2 casillas. Ojo: el bruto pisa los tótems neutrales y los deja hechos puré.",
   "button": "Vale, vale",
   "mood": "normal",
   "en": {
    "say": "How do you win? You punch him, you throw charged gnomes (each pass adds +2, no more, no less) and if you throw them at his head they take off as much health as they're carrying: yes, it's a sacrifice, and no, the gnome didn't agree to it. Or you capture totems: neutral ones hold 5 charges and yours shoot arrows at him when he's 2 tiles away. Careful: the brute stomps neutral totems into paste.",
    "button": "Okay, okay"
   }
  },
  {
   "say": "Los gnomos irán saliendo poco a poco. Aquí no hay extracción por el obelisco: o cae él, o caéis vosotros. Y cuando por fin esté de rodillas, ya te diré yo qué hacer. Suerte… la vas a necesitar. Y yo, un sitio muy lejos de aquí.",
   "button": "¡A por él!",
   "mood": "aplaude",
   "en": {
    "say": "Gnomes will show up little by little. There's no extraction at the obelisk here: either he falls, or you do. And when he's finally on his knees, I'll tell you what to do. Good luck… you'll need it. And I need somewhere very far from here.",
    "button": "Let's get him!"
   }
  }
 ],
 "story2": [
  {
   "say": "Los gnomos tienen que salir de algún sitio, y yo apuesto por uno húmedo y con mala gente. Empecemos por el bosque.",
   "unit": "¿Mala gente? Hablas de nosotros, ¿verdad?",
   "button": "Continuar",
   "mood": "normal",
   "en": {
    "say": "Gnomes have to come from somewhere, and I'm betting on somewhere damp with bad company. Let's start with the forest.",
    "unit": "Bad company? You mean us, right?",
    "button": "Continue"
   }
  }
 ],
 "story3": [
  {
   "say": "Por la noche se oyen gritos desde lo más profundo del bosque, justo del sitio del que surgieron los gnomos.",
   "unit": "Justo del sitio del que no tengo ningún interés en investigar...",
   "button": "Continuar",
   "mood": "grunon",
   "en": {
    "say": "At night there are screams from deep in the forest, right from the place the gnomes came from.",
    "unit": "Right from the place I have zero interest in investigating...",
    "button": "Continue"
   }
  }
 ],
 "story4": [
  {
   "say": "Los gritos ya suenan más fuertes. Lo que sea que esté dando esos berridos tiene unas cuerdas vocales de gama alta.",
   "unit": "Si en cinco minutos no he regresado al obelisco, llamar a los guardabosques.",
   "button": "Continuar",
   "mood": "grunon",
   "en": {
    "say": "The screams are getting louder. Whatever is bellowing like that has top-of-the-line vocal cords.",
    "unit": "If I'm not back at the obelisk in five minutes, call the park rangers.",
    "button": "Continue"
   }
  }
 ],
 "bossend": [
  {
   "say": "¡El GnomOgro está en las últimas! Ahora es el momento de machacarlo: pulsa sobre él sin parar durante diez segundos y cóbrate hasta el último recurso. Él habría hecho lo mismo contigo, y con menos cortesía.",
   "button": "¡A machacar!",
   "mood": "aplaude",
   "en": {
    "say": "The GnomOgre is on his last legs! Now's the time to pound him: tap on him non-stop for ten seconds and collect every last resource. He'd have done the same to you, with far less courtesy.",
    "button": "Let's pound him!"
   }
  }
 ],
 "story6": [
  {
   "say": "Buenas noticias: el GnomOgro NO era el origen de los gnomos. Malas noticias: además de mal aliento, tenía un trozo de mapa entre los dientes. Sí, entre los dientes.",
   "unit": "Prefiero no preguntar cómo lo has sacado.",
   "button": "Continuar",
   "mood": "grunon",
   "en": {
    "say": "Good news: the GnomOgre was NOT where the gnomes came from. Bad news: besides bad breath, he had a piece of a map stuck in his teeth. Yes, in his teeth.",
    "unit": "I'd rather not ask how you got it out.",
    "button": "Continue"
   }
  },
  {
   "say": "El mapa señala unas colinas abandonadas: las Colinas Rock'n Troll. Los trolls se fueron hace tiempo, pero dejaron los tambores. Y las malas pulgas.",
   "unit": "Abandonadas, dice. Qué bien suena eso de «sin testigos».",
   "button": "Continuar",
   "mood": "normal",
   "en": {
    "say": "The map points to some abandoned hills: the Rock'n Troll Hills. The trolls left long ago, but they kept the drums. And the bad attitude.",
    "unit": "Abandoned, it says. «No witnesses» has such a nice ring to it.",
    "button": "Continue"
   }
  }
 ],
 "story7": [
  {
   "say": "Aquí cada piedra parece un instrumento roto. El mapa dice que el origen de los gnomos está en el interior de una montaña. Y esta zona tiene montañas de sobra.",
   "unit": "¿Podemos mirar primero en las que no tienen pinta de tener dientes?",
   "button": "Continuar",
   "mood": "normal",
   "en": {
    "say": "Every rock here looks like a broken instrument. The map says the origin of the gnomes lies inside a mountain. And this area has mountains to spare.",
    "unit": "Can we check the ones that don't look like they have teeth first?",
    "button": "Continue"
   }
  }
 ],
 "story8": [
  {
   "say": "Ahí delante hay una montaña que ESCUPE FUEGO. No sé qué es. Nadie lo sabe. Parece una montaña con hipo, pero con mucho peor carácter.",
   "unit": "Si eso es el origen, yo me quedo en el campamento.",
   "button": "Continuar",
   "mood": "grunon",
   "en": {
    "say": "There's a mountain up ahead that SPITS FIRE. I don't know what it is. Nobody does. It looks like a mountain with hiccups, but with a much worse temper.",
    "unit": "If that's the origin, I'll be staying at camp.",
    "button": "Continue"
   }
  }
 ],
 "story9": [
  {
   "say": "El mapa termina justo en esa montaña que escupe fuego. Los gnomos salen de ahí o huyen de ahí; todavía no sé cuál de las dos es peor. Tocará acercarse.",
   "unit": "Dime que «acercarse» es una forma de hablar.",
   "button": "Continuar",
   "mood": "grunon",
   "en": {
    "say": "The map ends right at that fire-spitting mountain. The gnomes either come from there or run from there; I still can't tell which is worse. We'll have to get closer.",
    "unit": "Tell me «get closer» is a figure of speech.",
    "button": "Continue"
   }
  }
 ],
 "intro1": [
  {
   "say": "El reino de Gnomoria lleva felizmente en guerra más de tres siglos... Una felicidad que solo sus habitantes entienden, pero felicidad al fin y al cabo.",
   "en": {
    "say": "The kingdom of Gnomoria has been happily at war for more than three centuries... A happiness only its inhabitants understand, but happiness all the same."
   }
  },
  {
   "say": "La llamaron: La Guerra Eterna, una tradición que pasó de padres a hijos. Para aquellos que pudieron llegar a tener descendencia, claro.",
   "en": {
    "say": "They called it The Eternal War, a tradition passed down from parents to children. For those who managed to have children, of course."
   }
  },
  {
   "say": "¡Hasta que llegaron ELLOS! Los gnomos, y mancharon todo con sus arcoíris, sus chuches sin gluten y su empeño en acabar... ¡CON NUESTRA GUERRA!",
   "en": {
    "say": "Until THEY came! The gnomes, who stained everything with their rainbows, gluten-free candy and their determination to end... OUR WAR!"
   }
  },
  {
   "say": "Así se fundó Gnomore Gnomes. Ahora nuestra guerra puede esperar, pero las ganas de exterminar a los gnomos, no.",
   "en": {
    "say": "Thus Gnomore Gnomes was founded. Our war can wait now, but our hunger to exterminate the gnomes cannot."
   }
  }
 ]
};
