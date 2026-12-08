/* Gnomore Gnomes — Tumbas del campamento (solo Campaña).
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - Las CAUSAS de muerte de una unidad propia (ahogado, monstruo, explosión...) con su icono Phosphor, su nombre, varias frases de "cómo murió" y los epitafios.
     - Fabricar y (des)codificar una tumba: { t: tipo, c: causa, e: epitafio, h: "cómo", lv: nivel, ch: capítulo }.
     - Elegir al azar el epitafio y el "cómo murió" que tengan sentido con la causa, en el idioma activo.
   No pinta nada ni conoce el campamento: quien lo necesite (CampaignCamp) le pregunta. Para añadir una causa o un epitafio basta con tocar CAMPAIGN_TOMB_CAUSES
   (cada texto es un par [español, inglés]; los nuevos van AL FINAL de su lista para no cambiar los epitafios de las tumbas ya guardadas). Los textos admiten {n} (nombre de la unidad). */

const CAMPAIGN_TOMB_CAUSES = {
  ahogado: {
    name: ["Ahogado", "Drowned"], icon: "ph-drop",
    how: [
      ["{n} acabó en el agua. Nadie le explicó que los gnomos no flotan, y nadie se molestó en comprobarlo antes.", "{n} ended up in the water. Nobody told him gnomes don't float, and nobody bothered to check first."],
      ["Un empujón, un chapuzón y un silencio muy largo. {n} fue de los que no vuelven a la superficie.", "A shove, a splash and a very long silence. {n} was one of those who don't come back up."],
      ["{n} descubrió que el agua moja. Y luego descubrió el resto de sus propiedades.", "{n} found out water is wet. Then he found out the rest of its properties."],
    ],
    epi: [
      ["Todos le dijimos que el agua estaba muy fría. Él dijo que no importaba. Y tenía razón.", "We all told him the water was freezing. He said it didn't matter. He was right."],
      ["Murió como vivió: sin saber nadar.", "He died as he lived: unable to swim."],
      ["Aquí yace {n}. Debajo del lago, más bien. Esto es solo por cortesía.", "Here lies {n}. Under the lake, really. This is just a courtesy."],
      ["Pidió una ducha. Se le fue un poco de las manos.", "He asked for a shower. It got a little out of hand."],
      ["Siempre dijo que lo suyo era el mar. Era un charco.", "He always said the sea was his thing. It was a puddle."],
      ["No sabía nadar, pero hay que reconocer que lo intentó con muchas ganas.", "He couldn't swim, but you have to admit he tried really hard."],
      ["Se tiró de cabeza a la vida. Y al estanque. Sobre todo al estanque.", "He dived headfirst into life. And the pond. Mostly the pond."],
      ["Dejó escrito: «no me hagáis tumba, tirad mis cosas al agua». Vaya, ya estaba.", "He left a note: «no tomb for me, just throw my stuff in the water». Well, he was already there."],
      ["La última burbuja fue la que más se oyó.", "The last bubble was the loudest."],
      ["Humedad relativa: total.", "Relative humidity: total."],
      ["Se fue a pique. Con elegancia, eso sí. Casi ninguna.", "He sank. Gracefully, we'd like to say. We can't."],
      ["Siempre decía que estaba «en su salsa». La salsa era agua con ramitas.", "He always said he was «in his element». The element was twig soup."],
      ["Prometió que volvería a flote. Es de los pocos que incumplió.", "He swore he'd be back on top. He broke that promise like a champ."],
      ["Aquí flotó {n}. Un rato muy corto.", "Here floated {n}. For a very short while."],
    ],
  },
  monstruo: {
    name: ["Devorado por un monstruo", "Eaten by a monster"], icon: "ph-paw-print",
    how: [
      ["Algo salvaje del bosque se enfadó con {n}. {n} intentó razonar. No funcionó.", "Something wild from the forest got angry at {n}. {n} tried to reason with it. Didn't work."],
      ["{n} se acercó a ver qué era. Era una mala idea con dientes.", "{n} went to see what it was. It was a bad idea with teeth."],
      ["Un bicho del bosque tenía hambre y {n} tenía pinta de ser tamaño bocado.", "A forest critter was hungry and {n} looked bite-sized."],
    ],
    epi: [
      ["Dijo «tranquilos, es simpático». Lo era. Con sus dientes.", "He said «relax, it's friendly». It was. With its teeth."],
      ["Todos le dijimos que no acariciara al bicho. Fue su último gesto cariñoso.", "We all told him not to pet the critter. It was his last affectionate gesture."],
      ["Aquí yace {n}, que confundió «mascota» con «cena».", "Here lies {n}, who mistook «pet» for «dinner»."],
      ["Fue el primero en entrar en la cueva y el último en salir. De dentro, quiero decir.", "He was the first into the cave and the last one out. Of the inside, I mean."],
      ["Quería hacerse amigo del monstruo. El monstruo quería hacérselo con salsa.", "He wanted to befriend the monster. The monster wanted to befriend him with gravy."],
      ["Se lo comió el bosque. El bosque dice que no estaba muy bueno.", "The forest ate him. The forest says he wasn't very good."],
      ["No era el más fuerte del grupo. De hecho, ya no es del grupo.", "He wasn't the strongest of the group. In fact, he's no longer in the group."],
      ["Lo peor no fueron los mordiscos. Fue que no pidió perdón.", "The worst part wasn't the bites. It was that it never said sorry."],
      ["Le gustaban los animales. A ellos también les gustaba él.", "He liked animals. They liked him too."],
      ["Se encaró con una fiera y le dijo: «te vas a enterar». La fiera se enteró de que sabía bien.", "He squared up to a beast and said: «you'll regret this». The beast regretted nothing. He tasted great."],
      ["Fue dentro de un monstruo donde mejor se sintió: calentito y de una pieza. Bueno, no tanto.", "He was happiest inside a monster: warm and in one piece. Well, not quite."],
      ["Siempre dijo que no le asustaban las fieras. Estaban de acuerdo: no gritó nada.", "He always said beasts didn't scare him. They agreed: he didn't even scream."],
      ["Aquí descansa {n}. Dentro de algo, pero descansa.", "Here rests {n}. Inside something, but resting."],
      ["La cadena alimenticia le debe una. Se la cobró entera.", "The food chain owed him one. It collected in full."],
    ],
  },
  rival: {
    name: ["Caído en combate", "Fell in battle"], icon: "ph-sword",
    how: [
      ["Una unidad rival acabó con {n} en pleno combate. Sin rencores, dicen. Salvo por parte de {n}.", "A rival unit finished {n} off mid-fight. No hard feelings, they say. Except {n}'s."],
      ["{n} cayó a manos del enemigo. Cuestión de poco más de un golpe.", "{n} fell to the enemy. It took barely more than one hit."],
      ["Un duelo, un descuido y un «uy». Así acabó {n}.", "A duel, a slip and an «oops». That's how {n} ended."],
    ],
    epi: [
      ["Todos le dijimos que ese corte de 20 cm no tenía buena pinta...", "We all told him that 20 cm cut didn't look good..."],
      ["Murió con las botas puestas. Las botas eran lo único que ya valía algo.", "He died with his boots on. The boots were the only thing still worth anything."],
      ["Dijo «pegadme, no tengo miedo». Cumplieron su deseo.", "He said «hit me, I'm not afraid». They granted his wish."],
      ["Era un buen gnomo. Un poco lento esquivando. Y esquivando. Y esquivando.", "A fine gnome. A little slow at dodging. And dodging. And dodging."],
      ["Cayó de pie. Luego, ya no.", "He landed on his feet. Then he didn't."],
      ["Aquí yace {n}, que pensó que el otro era más débil. No fue la última vez que se equivocó, pero sí la última.", "Here lies {n}, who thought the other guy was weaker. His last mistake, and not the smallest."],
      ["Hizo todo lo posible. Que, por lo visto, no era suficiente.", "He did everything he could. Which, apparently, wasn't enough."],
      ["Murió luchando. Mal, pero luchando.", "He died fighting. Badly, but fighting."],
      ["No hay enemigo pequeño. {n} lo descubrió con la barriga.", "There's no small enemy. {n} found that out with his belly."],
      ["Su última frase: «a ver si me acierta». Acertó.", "His last words: «bet you can't hit me». It could."],
      ["Perdió el duelo, el casco y la dignidad, por ese orden.", "He lost the duel, the helmet and his dignity, in that order."],
      ["Se rindió demasiado tarde. Se rindió, por cierto, muy tarde.", "He surrendered too late. Very, very late."],
      ["Sus enemigos lo respetaron. Un poco. Antes de pisarlo.", "His enemies respected him. A little. Before stepping on him."],
    ],
  },
  espinas: {
    name: ["Empalado por espinas", "Spiked to death"], icon: "ph-asterisk-simple",
    how: [
      ["{n} pegó con ganas a algo lleno de pinchos. Los pinchos también pegaron con ganas.", "{n} hit something covered in spikes with gusto. The spikes hit back with gusto."],
      ["Golpe sin guantes sobre una armadura de espinas. Dolió. Duró poco.", "A bare-handed hit on spiked armour. It hurt. It didn't last."],
      ["{n} cayó víctima de su propia agresividad, devuelta con intereses y con puntas.", "{n} fell victim to his own aggression, returned with interest and with points."],
    ],
    epi: [
      ["Se lo advirtieron: «cuidado con los pinchos». Él lo tomó como una invitación.", "They warned him: «watch the spikes». He took it as an invitation."],
      ["Quien a espinas mata, a espinas muere. Más o menos.", "Who lives by the spike dies by the spike. Roughly."],
      ["Aquí yace {n}. Pinchó, pero sobre todo lo pincharon.", "Here lies {n}. He poked, but mostly got poked."],
      ["Era de los que dan abrazos. Fue su error.", "He was a hugger. That was his mistake."],
      ["Se llevó el golpe más de punta de su vida. En todos los sentidos.", "He took the sharpest hit of his life. In every sense."],
      ["Murió de puro «pues yo le doy igualmente».", "He died of pure «I'll hit it anyway»."],
      ["Lo que no le mató, le dejó agujeros.", "What didn't kill him left holes."],
      ["No aprendió la lección. La lección tampoco aprendió su nombre.", "He never learned his lesson. The lesson never learned his name."],
      ["Fue un gnomo con mucho corazón. Ahora también con mucha ventilación.", "He was a gnome with a lot of heart. Now also with a lot of ventilation."],
      ["Un colador con pies. Descanse en agujeros.", "A colander with feet. Rest in holes."],
      ["Le advirtieron del erizo. No hizo caso. El erizo, tampoco.", "They warned him about the hedgehog. He ignored it. So did the hedgehog."],
      ["Probó que el que se pica, ajos come. Él se picó con otra cosa.", "Proof that who gets pricked, learns. He just got pricked."],
    ],
  },
  explosion: {
    name: ["Volado por los aires", "Blown sky-high"], icon: "ph-bomb",
    how: [
      ["Algo explotó cerca de {n}. Cerca, para ser exactos, de lo que quedaba de {n}.", "Something exploded near {n}. Near what was left of {n}, to be exact."],
      ["Un estallido gordo, mucho humo y ningún superviviente en el sitio donde estaba {n}.", "A big bang, lots of smoke and no survivors where {n} used to stand."],
      ["{n} estaba justo donde cayó el cohete. Se le podría llamar puntería, pero del otro bando.", "{n} was right where the rocket landed. You could call it good aim, just not his."],
    ],
    epi: [
      ["Todos le dijimos que no tocara eso. Ahora lo tocamos con una pala.", "We all told him not to touch that. Now we touch him with a shovel."],
      ["Se fue por todo lo alto. Y por todo lo ancho. Y por todo el bosque.", "He went out with a bang. And a splat. And all over the forest."],
      ["Aquí yace {n}. Y {n}, y un poco más allá.", "Here lies {n}. And {n}, and a bit over there."],
      ["Dijo «yo me encargo de apagarlo». Hasta ahí llegó.", "He said «I'll put it out». That was as far as he got."],
      ["Acabó volando. Es lo que siempre quiso, aunque con menos piezas.", "He ended up flying. Always his dream, though with fewer pieces."],
      ["Murió en el acto. Y en el siguiente. Y en el de después, por las dudas.", "He died on the spot. And the next. And the one after, just in case."],
      ["Su último deseo fue «a ver qué hace este botón». Ya lo vio.", "His last wish was «let's see what this button does». Now he knows."],
      ["No dejó herederos, ni apenas herencia, ni apenas gnomo.", "He left no heirs, little inheritance and hardly any gnome."],
      ["Fue un gran tipo. Un gran tipo repartido en un radio de tres casillas.", "He was a great guy. A great guy spread over a three-tile radius."],
      ["Lo recordaremos siempre. Sobre todo cuando barramos.", "We'll always remember him. Especially when we sweep."],
      ["Estuvo en el lugar equivocado en el momento equivocado, y en el cielo un instante después.", "Wrong place, wrong time, and in the sky a moment later."],
      ["Su sentido del humor era explosivo. Su final, también.", "His humor was explosive. So was his ending."],
      ["Se fue sin hacer ruido. Sí, el ruido lo hizo otro.", "He left without a sound. The sound was somebody else's."],
    ],
  },
  trampa: {
    name: ["Víctima de una trampa", "Trap victim"], icon: "ph-warning",
    how: [
      ["{n} pisó donde no debía. Era evidente que había algo; lo que no era evidente era el qué.", "{n} stepped where he shouldn't. It was obvious something was there; what wasn't obvious was what."],
      ["Una trampa, un clic y {n} fuera de la partida.", "A trap, a click and {n} was out of the game."],
      ["{n} cayó en una trampa que a todas luces era una trampa. Con orgullo.", "{n} fell into a trap that was clearly a trap. Proudly."],
    ],
    epi: [
      ["Dijo «esto está muy bien puesto». Y lo estaba. Para ellos.", "He said «this is very well placed». It was. For them."],
      ["Un cartel ponía «no pisar». Él no sabía leer. Ni pensar.", "A sign said «do not step». He couldn't read. Or think."],
      ["Aquí yace {n}, que pisó donde ponía «aquí no».", "Here lies {n}, who stepped where it said «not here»."],
      ["Qué suerte tuvo: no sufrió. Qué mala suerte tuvo: no tuvo tiempo de quejarse.", "How lucky: he didn't suffer. How unlucky: no time to complain."],
      ["Murió por curioso. Y por torpe. Pero sobre todo por curioso.", "He died from curiosity. And clumsiness. But mostly curiosity."],
      ["Nunca le gustó mirar por dónde iba. Ahora tampoco por dónde va.", "He never liked watching where he was going. Now he's not watching where he went."],
      ["Otro que pensaba que el suelo era de fiar.", "Another who thought the ground could be trusted."],
      ["Cayó en la trampa que él mismo había visto ayer. Ya no la ve.", "He fell for the trap he himself spotted yesterday. He no longer sees it."],
      ["Dijo «ya me conozco este camino». El camino se conocía mejor a él.", "He said «I know this path». The path knew him better."],
      ["Fue un cazador. Cazado, al final, pero cazador.", "He was a hunter. Hunted in the end, but a hunter."],
      ["La trampa funcionó. Con él, a la perfección.", "The trap worked. On him, perfectly."],
      ["Quiso ser listo. Fue listo… para la trampa.", "He tried to be smart. Smart enough for the trap, anyway."],
    ],
  },
  tambores: {
    name: ["Aplastado por tambores", "Crushed by drums"], icon: "ph-music-note",
    how: [
      ["Una lluvia de tambores cayó del cielo. {n} no se esperaba la percusión.", "A rain of drums fell from the sky. {n} wasn't expecting the percussion."],
      ["Los tambores atronaron y {n} se quedó en medio. Muy mal sitio para escuchar música.", "The drums thundered and {n} was stuck in the middle. Terrible seat for a concert."],
      ["{n} fue aplastado por un ritmo pegadizo. Muy pegadizo.", "{n} was flattened by a catchy beat. Very catchy."],
    ],
    epi: [
      ["Murió con el ritmo en la sangre. Y en el suelo.", "He died with rhythm in his blood. And on the floor."],
      ["No tenía oído musical. Ahora tampoco tiene cabeza.", "He had no ear for music. Now he has no head either."],
      ["Aquí yace {n}, víctima de un solo de batería.", "Here lies {n}, victim of a drum solo."],
      ["Todos le dijimos que se apartara del compás. No tenía compás.", "We all told him to get out of the beat. He had no beat."],
      ["Pidió silencio. Se lo dieron. Para siempre.", "He asked for silence. They gave it to him. Forever."],
      ["Se quedó sin bis.", "No encore for him."],
      ["Fin de la actuación. Fin del público.", "End of the show. End of the audience."],
      ["Era un ritmo de otro mundo. A {n} le tocó en este.", "It was an otherworldly rhythm. {n} got it in this one."],
      ["Murió como vivió: a golpe de bombo.", "He died as he lived: with a bass drum hit."],
      ["Tenía madera de músico. Y el tambor, también.", "He had the wood of a musician. So did the drum."],
      ["Dicen que la música amansa a las fieras. A él lo amansó del todo.", "They say music soothes the savage beast. It soothed him completely."],
      ["Fue el mejor instrumento: el último en sonar.", "He was the best instrument: the last to ring."],
    ],
  },
  ogro: {
    name: ["Aplastado por el GnomOgro", "Crushed by the GnomOgre"], icon: "ph-hand-fist",
    how: [
      ["El GnomOgro apareció, miró a {n} y {n} dejó de existir. Fue casi educado.", "The GnomOgre appeared, looked at {n} and {n} ceased to exist. It was almost polite."],
      ["{n} se interpuso entre el GnomOgro y su desayuno. Pasó a ser el desayuno.", "{n} stood between the GnomOgre and his breakfast. Became the breakfast."],
      ["Un puñetazo enorme. Una unidad menos. Un gran silencio.", "One huge punch. One unit less. A great silence."],
    ],
    epi: [
      ["Aquí yace {n}. Era muy valiente. Ahora es muy plano.", "Here lies {n}. He was very brave. Now he's very flat."],
      ["Le dijo al ogro «ven si tienes valor». El ogro fue.", "He told the ogre «come if you dare». The ogre came."],
      ["Todos le dijimos que se escondiera. Se escondía mal y llevaba un cartel.", "We all told him to hide. He hid badly and wore a sign."],
      ["No era gran cosa. Ahora es menos cosa.", "He wasn't much. Now he's even less."],
      ["Lo peor no fue el golpe. Fue el eco.", "The worst wasn't the blow. It was the echo."],
      ["Su última palabra fue «cu...». No sabemos más.", "His last word was «du...». We never found out more."],
      ["Se despide un gnomo de pocas luces y menos estatura frente al ogro.", "Farewell to a gnome of few lights and even less height next to the ogre."],
      ["Murió aplastado. Y con la certeza de que, comparado con el ogro, nadie es grande.", "He died flattened. And certain that, next to the ogre, no one is big."],
      ["El ogro no sintió nada. Eso es lo peor.", "The ogre felt nothing. That's the worst part."],
      ["Fue un auténtico peso pesado. El ogro lo comprobó.", "He was a true heavyweight. The ogre checked."],
      ["Dio la cara. El ogro, la mano.", "He showed his face. The ogre showed his fist."],
    ],
  },
  flecha: {
    name: ["Flechado", "Shot dead"], icon: "ph-crosshair",
    how: [
      ["Una flecha desde lejos. {n} ni se enteró de quién había sido ni de dónde.", "An arrow from afar. {n} never found out who or from where."],
      ["Un tótem apuntó, soltó y {n} se convirtió en alfiletero.", "A totem aimed, loosed and {n} became a pincushion."],
      ["Flechazo certero. Ni siquiera hubo tiempo para decir «auch».", "A direct hit. Not even time for an «ouch»."],
    ],
    epi: [
      ["Se lo tomó muy a pecho. La flecha, también.", "He took it to heart. So did the arrow."],
      ["Cupido existe. Pero no tenía muy buena puntería. Esta vez sí.", "Cupid is real. He wasn't a great shot. This time he was."],
      ["Aquí yace {n}, que murió sin saber de dónde le vino.", "Here lies {n}, who died not knowing where it came from."],
      ["Todos le dijimos que se agachara. Se agachó para atarse la bota.", "We all told him to duck. He ducked to tie his boot."],
      ["El que a hierro mata, a flecha muere.", "He who lives by iron dies by arrow."],
      ["Le dio de lleno. Y de pleno. Y de en medio.", "Right on target. Right in the middle. Right through."],
      ["Murió con un palito de más. Quedaría bien en una brocheta.", "He died with an extra stick. Would look great on a skewer."],
      ["Dijo «no hay peligro». Y la flecha dijo «hola».", "He said «there's no danger». And the arrow said «hello»."],
      ["Quiso ser el centro de atención. Y de la diana.", "He wanted to be the center of attention. And of the target."],
      ["Tenía un blanco perfecto: él.", "He made a perfect target: himself."],
      ["De todos los gnomos del bosque, la flecha lo eligió a él. Qué honor.", "Of all the gnomes in the forest, the arrow chose him. What an honor."],
    ],
  },
  reliquia: {
    name: ["Castigado por la reliquia", "Punished by the relic"], icon: "ph-lightning",
    how: [
      ["Los guardianes de la reliquia no apreciaron la visita de {n}.", "The relic's guardians didn't appreciate {n}'s visit."],
      ["{n} se acercó a la reliquia con las manos largas. Se las dejaron cortas.", "{n} approached the relic with sticky fingers. They left him with short ones."],
      ["Una descarga antigua y {n} pasó a ser historia antigua.", "An ancient zap and {n} became ancient history."],
    ],
    epi: [
      ["Quiso llevarse un recuerdo. Se llevó otro.", "He wanted a souvenir. He got a different one."],
      ["Aquí yace {n}, que no tocó nada. Se lo dijeron mil veces, pero lo tocó.", "Here lies {n}, who touched nothing. They told him a thousand times, but he touched it."],
      ["Todos le dijimos que se estuviera quieto. No sabía quedarse quieto. Ahora sí.", "We all told him to keep still. He didn't know how. He does now."],
      ["Los antiguos protegían bien sus cosas. {n} protegía mal las suyas.", "The ancients protected their things well. {n} protected his poorly."],
      ["Entró buscando tesoro. Encontró el tesoro de saber qué duele.", "He went in looking for treasure. Found the treasure of knowing what hurts."],
      ["Valía más como reliquia que como gnomo.", "He was worth more as a relic than as a gnome."],
      ["Murió como los grandes: tocando lo que no debía.", "He died like the greats: touching what he shouldn't."],
      ["Maldición cumplida. Reliquia a salvo. Gnomo, a otro sitio.", "Curse fulfilled. Relic safe. Gnome, elsewhere."],
      ["Dijo «no creo en las maldiciones». Las maldiciones creen en él.", "He said «I don't believe in curses». Curses believe in him."],
      ["Ahora es parte del patrimonio. Una parte pequeña y chamuscada.", "Now he's part of the heritage. A small, singed part."],
    ],
  },
  abandonado: {
    name: ["Abandonado", "Left behind"], icon: "ph-hourglass-medium",
    how: [
      ["Se acabó el tiempo y {n} se quedó lejos del obelisco. Alguien le dijo que se diera prisa. Alguien lo dijo muy bajito.", "Time ran out and {n} was far from the obelisk. Someone told him to hurry. Someone said it very quietly."],
      ["{n} no llegó a la extracción. El bosque dice que está encantado de haberlo conservado.", "{n} never made the extraction. The forest says it's delighted to keep him."],
      ["Nos fuimos sin {n}. Se estaba tomando su tiempo. El tiempo no se estaba tomando el suyo.", "We left without {n}. He was taking his time. Time wasn't taking his."],
    ],
    epi: [
      ["Siempre llegaba tarde. Esta vez, ya para siempre.", "He was always late. This time, forever."],
      ["Se despidió con un «voy ahora mismo». Fue la última vez que lo vimos ir.", "He said goodbye with «coming right now». It was the last we saw of him going."],
      ["Aquí yace {n}, que se paró a oler una flor. La flor era un cebo.", "Here lies {n}, who stopped to smell a flower. The flower was bait."],
      ["Dijo que lo esperáramos. Fuimos educados.", "He said to wait for him. We were polite."],
      ["Todos le dijimos que volviera al obelisco. Fingió que no nos oía y luego no nos oía de verdad.", "We all told him to come back to the obelisk. He pretended not to hear and then really couldn't."],
      ["Su puntualidad era una leyenda. Lo era porque no existía.", "His punctuality was legendary. Legends are fictional."],
      ["Se perdió. Quedan pocos que sepan encontrarlo y menos aún con ganas.", "He got lost. Few know how to find him, fewer care to."],
      ["Fue el último en irse y el único en no volver.", "He was the last to leave and the only one not to return."],
      ["Un día más en el bosque, dijo. Un día menos, sobraba decir.", "Just one more day in the forest, he said. One day too many, we'd add."],
      ["Se quedó a admirar el paisaje. El paisaje lo admiró a él con hambre.", "He stayed to admire the scenery. The scenery admired him hungrily."],
      ["Quien llega tarde pierde su sitio. Él perdió el sitio, y todo lo demás.", "Who arrives late loses his place. He lost his place, and everything else."],
    ],
  },
  otro: {
    name: ["Causa desconocida", "Unknown cause"], icon: "ph-skull",
    how: [
      ["No sabemos muy bien qué le pasó a {n}. Lo cierto es que ya no está, y eso es lo que importa.", "We're not sure what happened to {n}. What's certain is he's gone, and that's what matters."],
      ["{n} murió por motivos que nadie vio, pero que todos lamentamos poco.", "{n} died for reasons nobody saw, but we regret just a little."],
      ["Algo se llevó a {n}. Probablemente la mala suerte.", "Something took {n}. Probably bad luck."],
    ],
    epi: [
      ["Se fue sin hacer ruido. Eso sí, con mucho olor.", "He left without a sound. With a lot of smell, though."],
      ["Aquí yace {n}. Y nadie sabe por qué, pero tampoco parece importar.", "Here lies {n}. Nobody knows why, but nobody seems to mind."],
      ["Murió como vivió: de pura casualidad.", "He died as he lived: by pure chance."],
      ["Fue un gnomo. Eso ya es mucho decir y poco que elogiar.", "He was a gnome. That's saying a lot and praising little."],
      ["Descanse en paz. O en un punto próximo.", "Rest in peace. Or somewhere nearby."],
      ["Un día estaba. Otro día ya no. Así es la vida y así es el bosque.", "One day he was here. The next he wasn't. That's life, and that's the forest."],
      ["Nadie sabe qué le pasó, pero todos asienten con gravedad.", "Nobody knows what happened, but everyone nods gravely."],
      ["No tenía enemigos. Tampoco tenía mucho que ofrecer.", "He had no enemies. He had little to offer, either."],
      ["Aquí no pasó nada, y aun así falta alguien.", "Nothing happened here, and yet someone's missing."],
      ["Los cuentos dicen que murió luchando. Los cuentos mienten con descaro.", "Stories say he died fighting. Stories lie shamelessly."],
    ],
  },
};

const CampaignTombs = {
  CAUSES: CAMPAIGN_TOMB_CAUSES,
  ids: Object.keys(CAMPAIGN_TOMB_CAUSES),

  _l() { return typeof I18N !== "undefined" && I18N.currentLang === "en" ? 1 : 0; },
  causeOf(c) { return typeof c === "number" ? (this.ids[c] || "otro") : (CAMPAIGN_TOMB_CAUSES[c] ? c : "otro"); },
  name(tomb) { return CAMPAIGN_TOMB_CAUSES[this.causeOf(tomb.c)].name[this._l()]; },
  icon(tomb) { return CAMPAIGN_TOMB_CAUSES[this.causeOf(tomb.c)].icon; },

  // Una tumba nueva: epitafio y "cómo murió" al azar (se guardan, para que al volver a abrirla sea el mismo).
  make(typeId, cause, lvl, chapter) {
    const id = this.causeOf(cause), C = CAMPAIGN_TOMB_CAUSES[id];
    return { t: typeId, c: this.ids.indexOf(id), e: Math.floor(Math.random() * C.epi.length), h: Math.floor(Math.random() * C.how.length), lv: Math.min(9, lvl || 0), ch: Math.min(9, chapter || 1) };
  },
  // Otro epitafio distinto del actual (para pruebas).
  reroll(tomb) { const C = CAMPAIGN_TOMB_CAUSES[this.causeOf(tomb.c)]; if (C.epi.length > 1) { let e; do { e = Math.floor(Math.random() * C.epi.length); } while (e === tomb.e); tomb.e = e; } return tomb; },

  _fill(s, name) { return String(s).replace(/\{n\}/g, name); },
  epitaph(tomb, name) { const C = CAMPAIGN_TOMB_CAUSES[this.causeOf(tomb.c)]; return this._fill(C.epi[tomb.e % C.epi.length][this._l()], name); },
  how(tomb, name) { const C = CAMPAIGN_TOMB_CAUSES[this.causeOf(tomb.c)]; return this._fill(C.how[tomb.h % C.how.length][this._l()], name); },

  // Código numérico compacto para guardarla junto al resto de la plantilla: 3 | tipo(2) | causa(2) | epitafio(2) | cómo(1) | nivel(1) | capítulo(1)
  enc(tomb, typeIndex) { return Number("3" + String(typeIndex).padStart(2, "0") + String(tomb.c).padStart(2, "0") + String(Math.min(99, tomb.e)).padStart(2, "0") + String(tomb.h) + String(tomb.lv) + String(tomb.ch)); },
  dec(n, typeAt) {
    const s = String(n); if (s.length !== 10 || s[0] !== "3") return null;
    const t = typeAt(Number(s.slice(1, 3))); if (!t) return null;
    return { t, c: Number(s.slice(3, 5)), e: Number(s.slice(5, 7)), h: Number(s[7]), lv: Number(s[8]), ch: Number(s[9]) };
  },
};

(function registerTombStrings() {
  const es = { cc_tomb_here: "Aquí yace", cc_tomb_epi: "Epitafio", cc_tomb_how: "CÓMO MURIÓ", cc_tomb_lvl: "Nivel", cc_tomb_ch: "Capítulo" };
  const en = { cc_tomb_here: "Here lies", cc_tomb_epi: "Epitaph", cc_tomb_how: "HOW HE DIED", cc_tomb_lvl: "Level", cc_tomb_ch: "Chapter" };
  if (typeof STRINGS !== "undefined") { Object.assign(STRINGS.es, es); Object.assign(STRINGS.en, en); }
})();
