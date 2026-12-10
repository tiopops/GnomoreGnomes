/* Gnomore Gnomes — número de versión e historial de cambios.
   Regla de oro: un archivo por mecánica. Este archivo SOLO sabe:
     - GG_VERSION: la versión actual (formato v.AABBCC: AA = fase, BB = bloque de
       contenido, CC = revisión dentro del bloque).
     - GG_CHANGELOG: lista de versiones, la más nueva primero.
     - La ventanita que se abre al pulsar el número del menú principal.
   MANTENIMIENTO: con cada mejora, contenido o corrección, subir GG_VERSION y
   añadir arriba una entrada (o ampliar la actual) con lo más relevante.
   REGLA: una sola entrada por día. Si ya hay una con la fecha de hoy, se le
   suben el número de versión y se le añaden los cambios nuevos (nunca dos
   entradas con la misma fecha).
   ORDEN: lo más reciente SIEMPRE arriba: las entradas de la más nueva a la más
   antigua y, dentro de una entrada, el último cambio el primero de la lista. */

const GG_VERSION = "v.001732";

const GG_CHANGELOG = [
  { v: "v.001732", date: "09/12/2026", title: "Campaña: el jefe Gnomogro", items: [
      "Jefe: el botín de la paliza incluye todos los recursos y materiales del campamento, cada uno con una cantidad al azar dentro de un rango que sube con los golpes (con 100, de 5 a 10 de cada uno)",
      "Gnomoteca: el aviso de una imagen de perfil nueva ya no dice «+undefined XP»",
      "Hada: las unidades que salen del obelisco al empezar la partida también la espantan si la tienen a la vista, como si acabaran de llegar andando",
      "Jefe: al morir el Gnomogro, tras ver el charco de sangre, la fase termina con la pantalla de victoria y los recursos conseguidos (el marcador de vida queda a 0)",
      "Campaña: con la reliquia AcariciaGnomos, cada golpe al gnomo carga +2 en vez de +1 (+1 más por cada puño extra)",
      "Jefe: el Gnomogro también golpea a nuestro obelisco cuando lo tiene al lado, quitándole 3 de vida por golpe",
      "Jefe: sale toda la plantilla del campamento (hasta 5, sin el tope de población) y solo 4 unidades al azar llevan hada",
      "Botones de compra (Desbloquear, Contratar, Mejorar…): reaccionan al pasar el ratón (se levantan y se aclaran) y se hunden al pulsar",
      "Globo de las unidades: vuelve la franja amarilla del borde inferior, ahora también bajo el pico",
      "Jefe: la isla del Gnomogro ya no se ve desaturada cuando se puede acceder a ella",
      "Jefe: la calavera de la interfaz es ahora la del juego (la de golpe mortal) en vez del icono Phosphor",
      "Jefe: diálogos de Nizak reescritos, y nuevo diálogo del remate final",
      "Jefe: empiezas con todo el campamento reclutado, todos con hada; si el portador cae, el hada queda libre por el mapa y hay que cazarla de nuevo; los reclutados después empiezan sin hada",
      "Jefe: «Pasar gnomo» también sirve para sacrificarlo contra el Gnomogro, quitándole vida igual a la carga del gnomo",
      "Jefe: el Gnomogro tiene 40 de vida (la partida normal, 30)",
      "Jefe: los tótems se reparten de forma irregular teniendo en cuenta la línea entre el nacimiento del Gnomogro y tu obelisco",
      "Campaña: pasar un gnomo lo carga exactamente +2",
      "Jefe: al morir el Gnomogro la cámara se acerca y hay 10 segundos para machacarlo a toques (con barra, sangre y sprite aplastado); deja un charco de sangre y da entre 5 y 10 de cada recurso según los toques (100 = máximo)",
      "Jefe: no se puede extraer desde el obelisco en este nivel",
      "Ingreso de consuelo: ahora también se activa con 0 puntos, sin unidades y sin nada que valga la pena vender en la mochila",
      "Malvender compra todo lo de la mochila, incluidos recursos, materiales y reliquias",
      "Cuenta de pruebas: acceso a todos los capítulos y recursos infinitos",
  ] },
  { v: "v.001731", date: "08/12/2026", title: "Campaña: Malvender, retirada y reclutar", items: [
      "Cuenta de pruebas: también entra al jefe del primer mundo (el Gnomogro) sin necesitar las hadas; el candado del mapa desaparece",
      "Globo de las unidades: el pico y el bocadillo son ahora una sola pieza (sin costura amarilla) y el pico sigue a la unidad",
      "Introducciones de los capítulos 3 y 4: nuevos textos de Nizak y de la unidad (los gritos del bosque, justo de donde surgieron los gnomos)",
      "Cuenta de pruebas: el perfil del desarrollador tiene toda la campaña desbloqueada (jefe incluido) y recursos, materiales, gemas y puntos infinitos en el modo campaña",
      "Malvender: ahora se puede vender TODO lo de la mochila: objetos y pociones, cartas del Oráculo, reliquias, materiales de campaña y recursos del nivel (estos de uno en uno, con su cantidad en la casilla), cada uno con su descripción del tendero",
      "Globo de las unidades: el pico ya no queda cortado por la línea amarilla del borde; se funde con el interior del texto",
      "Campamento en móvil (vertical): el óvalo grande del suelo vuelve a ser apaisado (más ancho que alto), aunque el marco de la interfaz recorte sus lados",
      "Campaña: la ventana de Retirarse (y otras confirmaciones pequeñas) ya no se ve alargada en vertical en escritorio; el texto usa todo el ancho del panel",
      "Móvil: el campamento ya no se apelotona: sprites, placas de nombre, avisos y recursos un poco más pequeños y mejor repartidos, y el círculo grande del suelo no se achata contra el marco de la escena (también en apaisado)",
      "Campaña: los capítulos 2, 3 y 4 empiezan con Nizak contando un trozo de la historia (los gritos del bosque) y una unidad comentándolo en un globo; tras la primera vez se puede saltar. Los textos se editan en debug/editar-dialogos-nizak.html",
      "Campamento: nuevo sprite de tumba. Quien muere sin poder extraerse (o se queda atrás al acabarse el tiempo) deja una tumba; al pulsarla, una ventana cuenta cómo murió, con epitafio gracioso entre unos 130 posibles según la causa (ahogado, monstruo, explosión, trampa, tambores, flecha, ogro...). Al reclutar, la nueva unidad ocupa primero el hueco de una tumba",
      "Campaña: el contador de turnos y de gnomos por rescatar ya no se sobrepone a la ficha de unidad ni a ningún otro panel; se queda por encima del tablero pero por debajo de todas las interfaces",
      "Campaña: las barras de estadísticas de las unidades pasan de 5 a 10 casillas (base + subidas de nivel + objeto + poción + hada); fuera de campaña y en el tutorial siguen siendo 5",
      "Campamento: el icono que marca que una unidad lleva objeto es ahora una caja (Package) amarilla",
      "Fogata: el óvalo verde del suelo queda siempre entero por debajo del horizonte y dentro de la escena; las estaciones y las unidades se reparten dentro de él sin solaparse",
      "Los menús del Obelisco (y del tótem propio) ya no quedan nunca bajo la niebla",
      "Campaña: una unidad revivida en el obelisco vuelve como nueva (nivel 1, sin experiencia ni objeto equipado); y el aviso de Reclutar habla de «unidades», no de «gnomos»",
      "Campaña: nuevo icono Malvender en el menú del Obelisco (solo en campaña): vende objetos y pociones de la mochila por puntos de gloria, con confirmación, POP del contador y sonido",
      "Campaña: Retirarse en Ajustes: te vas del capítulo con la mitad del botín (recursos, materiales y puntos) y con tu plantilla viva",
      "Campaña: si te quedas sin gnomos, sin puntos para revivir a nadie y sin nada que malvender, el obelisco te da un ingreso de consuelo de +1 punto por turno (en vez de perder la partida); sale en el desglose de Puntos de Gloria. Sustituye a la recluta de emergencia",
      "Campaña: cada capítulo empieza siempre con 1 punto de gloria; los puntos que extraes se quedan en el campamento como recurso",
      "Mochila: cuando algo entra en ella (objetos, pociones, recursos) hace un POP sutil, tanto en campaña como en partida rápida",
      "Campaña: el reclutar del obelisco ahora revive a los gnomos de tu escuadra del campamento (por su precio en puntos); la escuadra solo se forma en la fogata",
      "Fogata: puedes despedir a un gnomo; su objeto pasa a la reserva si cabe, y si no, se avisa de que se perderá",
    ] },
  { v: "v.001715", date: "07/12/2026", title: "Campamento: fabricar, gemas y reserva", items: [
      "Campamento: la fogata pasa al centro del terreno (más abajo) y las unidades reclutadas se colocan a su alrededor; el terreno verde queda recortado por el horizonte y ya no lo rebasa al crepitar el fuego",
      "Campamento móvil: las profesiones de los extremos quedan dentro del terreno (el óvalo se ensancha y se alejan del marco), el icono de la cabecera del panel ya no se corta y la tarjeta de mejorar una profesión es verde, como la flecha del campamento",
      "Iconos propios para 7 talismanes perpetuos (Estandarte de reclutas, Medalla de cazador, Red de seguridad, Saco sin fondo, Prórroga, Catalejo y Manos largas) y para los 3 objetos nuevos de la Forja",
      "Campamento: las unidades se reparten mejor (una puede quedar tras la fogata), ningún sprite ni placa se sale de la escena en móvil y el panel móvil llega hasta arriba del todo",
      "Los círculos de luz de la fogata ya no se desplazan al abrir los menús: siguen centrados bajo la fogata",
      "Menú principal: quitado el cartel «Gnomo» al pasar el ratón por el gnomo",
      "Forja con 3 objetos nuevos: Casco esnórquel (se salva de ahogarse), Botas de plomo (los empujones la mueven menos casillas) y Armadura de pinchos (quien la golpea recibe daño de vuelta)",
      "Durabilidad más clara: «puedes usarlo en X capítulos» (antes «le quedan X niveles»), y todas las referencias a niveles de juego pasan a capítulos",
      "Iconos de pociones, gemas y objetos en las tarjetas de las profesiones: ya no se ven deformados (el sesgo del marco los estiraba)",
      "Fundir gemas, construir o mejorar profesiones ya no cierra ni reconstruye la interfaz: el panel se queda abierto con su scroll y solo cambian los números",
      "Objeto equipado de la unidad rehecho: icono y nombre arriba, descripción a todo el ancho y botones debajo (antes el texto quedaba aplastado)",
      "Todos los pulsables del campamento y la leyenda reaccionan al pasar el ratón; quitada la aclaración del pie de la leyenda",
      "Sprites de las profesiones del escritorio más juntos, sin solaparse con las unidades",
      "Joyería: quitado el contador de estrella junto a cada gema (solo queda la cantidad de gemas)",
      "Iconos propios para las 5 gemas, los 8 objetos de unidad y las 6 pociones: se ven en la Joyería, la Forja, la Sastrería, la Alquimia, la reserva, el panel de cada unidad, los costes y la mochila del nivel",
      "Botones de golpear y pasar gnomo más pequeños (51) y talismanes perpetuos con nombre de talismán: Amuleto del reloj de arena y Talismán de provisiones",
      "Leyenda de recursos: botón «?» junto a los recursos del campamento (o tocar cualquier recurso) con una chuleta de dónde conseguir cada uno: del mapa, o de qué enemigos cae (jabatos, arañas, jefes, poblados enemigos y bichos sueltos) con su probabilidad y rareza. Se maneja con mando, teclado (Esc) y táctil",
      "Campamento en móvil rehecho: una sola pantalla sin scroll, escena de borde a borde, recursos en dos filas compactas (1,2k en vez de 1234), panel de profesión como hoja inferior casi a pantalla completa, costes ordenados dentro de las tarjetas sin salirse, y JUGAR siempre a mano. En horizontal la escena ocupa toda la pantalla y JUGAR flota sobre el cielo",
      "Campamento: unidades y puestos recolocados para que nunca se pisen entre sí, ni con 5 unidades, en PC y móvil (vertical y horizontal)",
      "Campamento: los dos círculos de luz de la fogata se centran en la zona baja del sprite (troncos y brasas) y siguen al zoom en móvil y PC",
      "Campamento: zoom dinámico. Con más unidades la escena se aleja y todos los sprites se hacen más pequeños para que no se apelotonen; con pocas se acerca. Las luces de la fogata se adaptan en móvil y PC",
      "Los niveles de las profesiones se muestran en números romanos (I a V)",
      "Campamento: costes recalculados. Las profesiones suben hasta nivel V con una curva suave (los dos primeros niveles salen baratos y el último es una meta); fabricar sale más caro cuanto mayor es el nivel del puesto",
      "La Fogata decide cuántas unidades caben en la plantilla (de 3 a 5) y lo barato que sale curarlas",
      "Joyería: se acabaron los talismanes de hada. Ahora funde gemas de 5 colores con recursos (más gemas por fundición cuanto mayor es su nivel) y los talismanes piden gemas de cada color más material. Solo los talismanes de la Joyería dan ventajas globales: los perpetuos (reloj de arena, prórroga, provisiones, catalejo, manos largas, colgante sin fondo, red de seguridad, estandarte y medalla de cazador) y los de ranura. Se ve cuántas gemas y talismanes tienes de cada color",
      "Forja y Sastrería fabrican objetos para la unidad que los lleva (garrote, coraza, capa, fajín, gorro, ropa acolchada talla Gnomo, saco de dormir) cuya potencia es ceil(0,6 x nivel) y duran tantos niveles jugados como el nivel del puesto",
      "Alquimia: la potencia de las pociones sube con su nivel (+nivel durante nivel turnos). Las pociones viajan en la mochila del nivel y se dan a una unidad como la BeVida; las que no bebes vuelven a la reserva al extraer",
      "Reserva de campamento: todo lo fabricado cae ahí (3 huecos más hasta 3 de la Bolsa de campamento de la Sastrería). Quitar un objeto a una unidad no lo pierde: vuelve a la reserva con los usos que le quedan. Si está llena, preguntas qué tirar",
      "Talismanes de ranura con nombre de talismán: pulsera de racha y colgante de paracaídas",
      "Objetos que afectan a toda la escuadra (con caducidad por niveles jugados): saco de dormir (cura a todos), piedra de afilar (+fuerza a todos) y ropa acolchada. Solo la Joyería tiene talismanes perpetuos",
      "Animaciones del campamento: al subir de nivel un puesto, el sprite rebota y sale un chorro de partículas; en reposo cada puesto respira, la sastrería se mece y salen chispas, destellos y burbujas",
  ] },
  { v: "v.001714", date: "06/12/2026", title: "Campaña: el Campamento", items: [
      "Los indicadores de la partida (gnomos estampados y turnos restantes) y cualquier icono sin texto ahora dicen qué son al pasar el ratón por encima",
      "Campamento: la luz de la hoguera ya no asoma por encima del horizonte, el botón JUGAR es el mismo que el del mapa y los textos hablan de niveles y usos en vez de fases",
      "Los botones amarillos de mejorar/conseguir llevan el texto oscuro",
      "El botón del campamento ahora se llama JUGAR",
      "Caras de los neutrales (rastreador, jabato lanudo, araña tejetrampas y rompeobeliscos) centradas en el círculo de información; cara del trazaflechas reajustada",
      "Los materiales que sueltan los neutrales (lana, seda, fibraespora, colmillos) ahora aparecen en la mochila con su cantidad y ocupan hueco",
      "Al pasar el ratón por la mira de un enemigo atacable aparece el cursor de ataque (y su halo) igual que sobre el sprite",
      "Puntos y recursos de todas las pestañas, costes y pantalla de resultados dicen qué son al pasar el ratón por encima",
      "Quitado el icono de botín del indicador de la partida (ya se ve en la mochila)",
      "Campamento: quitado el contador de talismanes y pociones junto al botón de salir a la batalla",
      "Todos los iconos y botones de las interfaces que no dicen lo que son ahora lo muestran al dejar el ratón encima (o al mantener pulsado en móvil). Fondo del campamento: bosque más denso, árboles de un solo color (tronco incluido) y el óvalo del suelo respira más despacio",
      "Fondo del campamento renovado: árboles más irregulares e inclinados con el tronco a la vista, la luna asomando entre ellos, suelo exterior oscuro con un óvalo verde que crece y mengua con el crepitar del fuego, y luciérnagas (se apagan en modo rendimiento)",
      "Guardado de la Campaña compacto: todo el progreso viaja a la nube en unos 11 números en vez de ~45 claves (los guardados antiguos se leen igual). Un objeto gastado ya no vuelve al inventario al quitarlo: se tira",
      "Música del campamento (Campfire Planning): entra con un fundido suave cuando tocas algo del campamento y se va al salir de la pestaña",
      "Armas en la Forja (Colmillo afilado, Hacha de piedra, Martillo rúnico: +1, +2, +3 de fuerza) y prendas de tela en la Sastrería (Capa de retal, Fajín de seda, Manto de fibraespora: movimiento, agilidad y percepción). Se equipan en el hueco de objeto de la unidad, duran tantas fases como el nivel del taller y se pierden si la unidad cae. Icono sobre la unidad en el campamento y detalle en su ficha durante la partida",
      "Fauna salvaje en Campaña: Jabato lanudo (resistente, empuja al atacar, suelta más colmillos y lana) y Araña tejetrampas (débil, su picadura envenena, suelta más seda). Van sueltos por el mapa, los jabatos cerca de arbustos y las arañas cerca de pinos, y no atacan hasta que les haces daño. Ya salen en la Gnomoteca",
      "Veneno: la unidad se tiñe de verde un turno y pierde 1 de vida al empezar tu siguiente turno. Nueva poción ANTÍDOTO (Alquimia) que, equipada, anula el primer veneno y desaparece",
      "Cada unidad tiene un hueco de OBJETO en su ficha: ves lo que lleva y su beneficio, puedes quitarlo y cambiarlo por otro",
      "Campamento: pulsar en el fondo cierra el panel abierto; la luna ya no tiene árboles delante ni detrás",
      "Escritorio: las barras de scroll de las pantallas grandes son invisibles",
      "Nueva profesión JOYERÍA: ahora los talismanes y sus ranuras (2, 3 o 4) se gestionan desde ella, ya no desde la Fogata",
      "Fogata: nueva sección RECLUTAR. Desbloquea unidades de las otras razas y contrátalas (caro). La plantilla admite como máximo 5 unidades",
      "Los puestos del campamento son ahora 4 y se colocan en curva",
      "Pasar un gnomo entre unidades con éxito en Campaña le carga +2 puntos (pegarle sigue dando +1)",
      "Iconos nuevos para Retal de lana, Seda de araña, Colmillo y Fibraespora (antes Hierba de seta); ya no sale la explicación de drops al tocar un recurso",
      "Los puestos del campamento se colocan en curva; Racha de estampador explicada con palabras claras",
      "Nuevo CAMPAMENTO: una fogata con tus unidades vivas alrededor y 3 profesiones en el suelo (Forja, Sastrería, Alquimia). Las pestañas de la campaña ahora son solo MAPA y CAMPAMENTO: todas las mejoras viven dentro de las profesiones",
      "Plantilla que persiste: las unidades que sacas con vida de una fase siguen contigo (con su nivel, experiencia, heridas y poción). Si caes o se acaba el tiempo, la plantilla se pierde",
      "Materiales nuevos (lana, seda, hierba, colmillo): los sueltan neutrales, campamentos y jefes con ratios de drop distintos según el enemigo",
      "Alquimia: pociones de Vigor, Cura, Furia, Reflejos y Ojo para tus unidades; el Saco de dormir cura a la plantilla",
      "Botones de cerrar de la campaña unificados: cuadrado rojo irregular con X blanca",
  ] },
  { v: "v.001705", date: "06/12/2026", title: "Campaña: Talismanes y ranuras", items: [
      "Tutoriales: el texto, el nombre, la misión y el botón de la viñeta se ven más grandes en móvil (vertical y horizontal); revisados los 6 tutoriales en español e inglés, en escritorio y móvil, sin textos cortados ni solapes",
      "Resultado de la fase: te dice cuál es tu próxima meta (lo siguiente que puedes comprar y lo que te falta) y, si rescatas un hada nueva, que se desbloquea su talismán",
      "Barra de partida: nuevo contador «botín en juego» (lo que perderías si caes) y, si tienes la Racha, su contador",
      "4 talismanes exclusivos de Hada (Alas de hada, Reserva estelar, Lluvia de estrellas, Arena del tiempo): cada uno se desbloquea al rescatar el hada de su nivel, así que rejugar para conseguir las hadas ahora da más",
      "Talismanes: Colmillo saqueador, Racha de estampador, Paracaídas de emergencia, Ganzúa oxidada y Ojo de duende. Suben hasta 3 niveles y, al nivel 3, cambian cómo funcionan (giro especial)",
      "Nueva pestaña TALISMANES en la campaña: empiezas con 2 ranuras y puedes comprar la 3ª y la 4ª. Lo equipado se ve en la ficha del capítulo",
      "Fase del GnomOgro: para abrirla hacen falta las 4 hadas (una por nivel anterior), y las descripciones lo dicen así",
      "LB/RB del mando cambian de pestaña también en la pantalla de la campaña",
  ] },
  { v: "v.001704", date: "30/11/2026", title: "Campaña: la fase del GnomOgro", items: [
      "Fase del GnomOgro: capturar un tótem neutral da 5 puntos al instante (vuelan al marcador)",
      "Candado en el mapa: cuando consigues el hada de todos los niveles anteriores (estrellas turquesas) el candado de la fase del GnomOgro rebota, se abre y desaparece con un fundido. Mientras no, al seleccionar la fase te dice qué niveles te faltan",
      "Fase del GnomOgro: Nizak cuenta su historia al empezar (el GnomOgro odia a las hadas y se las come), el gigante aparece y la cámara vuelve a tu base. Empiezas con 3 unidades con hada; si caen, las siguientes que recluten la heredan hasta volver a tener 3",
      "GnomOgro de la Campaña: lento pero agresivo, va a por las unidades con hada, machaca a quien tenga al lado y pisa los tótems neutrales. Se le vence pegándole, machacándole gnomos cargados o con las flechas de tus tótems capturados cuando lo tienen a 2 casillas o menos",
      "Tótems de 5 cargas repartidos por la fase, gnomos que van apareciendo poco a poco (como en partida rápida) y límite de turnos calculado para el combate. Al vencerlo: 10 de cada recurso (solo la primera vez) además de lo recogido por el escenario",
      "Textos de Nizak del jefe añadidos al editor de diálogos (escenario «Campaña: el GnomOgro (jefe)»), con la traducción al inglés",
  ] },
  { v: "v.001703", date: "28/11/2026", title: "Campaña: últimos turnos y móvil", items: [
      "Modo rendimiento: ya no apaga las animaciones de los personajes (respiración, salto, puñetazo, lanzamiento...). Esto arregla la estampada contra tótems y Obeliscos, donde la unidad cambiaba de pose pero no se elevaba",
      "Hada: quien la lleva gana +1 en TODAS sus estadísticas mientras la tenga (aguante, movimiento, fuerza, agilidad y percepción)",
      "Tutorial Primeros pasos: nueva parte sobre el Hada (qué es, el bonus que da, qué pasa si matan al portador y los niveles hasta +5) con una misión para cogerla; también con textos de mando y en inglés",
      "Hada (partida rápida y multijugador): cada nivel que sube (1 a 5) la hace más difícil de capturar: ve desde más lejos (de 6 a 12 casillas), da más saltos seguidos, más largos, y casi nunca se queda petrificada",
      "Campaña: al extraer con el hada, ella se va y la unidad deja de llevarla y pierde el bonus",
      "Hada: también aparece en el tutorial de la campaña y en el multijugador online (mismo comportamiento y mismo sitio para los dos jugadores). En partida rápida el rival se interesa por ella en cuanto la ve: se acerca a cogerla, y ella también huye de él",
      "Hada en partida normal: ahora hay una escondida en todos los mapas. Si matan al portador, quien la coja después gana un punto más en todo (+2, +3... hasta +5). La IA rival también puede cogerla",
      "Hada: arreglados sus sonidos, que dejaban de oírse dentro de una partida",
      "Hada: tampoco ve a las unidades escondidas en un arbusto",
      "Campaña: los neutrales ya no ven ni persiguen a las unidades escondidas en un arbusto",
      "Campaña: si se acaba el tiempo antes de extraer ya no se consigue nada (ni recursos, ni puntos, ni gnomos, ni progreso). La mejora Prórroga ahora conserva un 10% de los recursos por nivel",
      "Hada: ya no aparece ni huye por casillas pegadas al agua, para que nunca parezca flotar sobre un lago",
      "Campaña: cuando quedan 3 turnos o menos para la extracción, el cartel de aviso sale en rojo y la música se acelera un 50 % hasta que termina la partida",
      "Campaña (móvil): el marcador de turnos y gnomos estampados ya no se superpone a las ventanas (Ajustes y demás) y los contenedores de recursos del mapa son algo más anchos",
  ] },
  { v: "v.001702", date: "27/11/2026", title: "Campaña: mapa móvil", items: [
      "Campaña (móvil vertical): nuevo mapa a pantalla completa sin scroll de página: recursos en una sola fila, el mapa ocupa el resto con scroll propio (la isla elegida se centra sola) y la ficha del capítulo queda fija abajo con flechas para cambiar de capítulo y un botón JUGAR grande a la altura del pulgar",
      "Intro del capítulo 1 (móvil): en horizontal los subtítulos ocupan mucho menos; en vertical el vídeo se desplaza para seguir la batalla desde el principio y acaba con el gnomo final centrado",
      "Campaña: nueva mecánica, el Hada. Hay una escondida en cada fase (en sitios apartados, tras arbustos o junto a enemigos) que cambia de sitio cada vez. Es escurridiza: se queda quieta hasta que alguien se acerca y entonces sale corriendo. Si una unidad la atrapa brilla en dorado; si la matan, el hada se libera y huye. Extraer con ella rescata su retrato y, con las 3 estrellas, el nivel pasa a PERFECTO (estrellas turquesa y +2 de cada recurso extra)",
      "Campaña: cada nivel guarda tu mejor puntuación. Solo se cobra botín al conseguir más estrellas que antes; un nivel agotado o perfecto se puede rejugar pero no da nada más",
      "Hada: sonidos propios (campanillas, aleteo, huida y rescate), entrada en la Gnomoteca y retrato nuevo para el perfil",
  ] },
  { v: "v.001701", date: "26/11/2026", title: "Campaña: intro y móvil", items: [
      "Campaña: eliminadas las intros de los capítulos 2 en adelante (texto y animaciones); esos capítulos empiezan directamente. Solo se mantiene la intro en vídeo del capítulo 1",
      "Campaña (móvil vertical): los turnos y los gnomos restantes pasan a una fila compacta bajo la barra de Gloria, sin amontonarse sobre la interfaz",
      "Intro: niebla nueva, baja y suave en capas (sin el borde sesgado), y arbustos, setas y personajes bien asentados en el suelo en lugar de flotar",
  ] },
  { v: "v.001700", date: "24/11/2026", title: "Campaña: nuevo mapa", items: [
      "Campaña: cada golpe a un gnomo suma siempre 1 punto, sin importar la fuerza del personaje (el máximo por gnomo sigue siendo 5, ampliable con la mejora de carga)",
      "Campaña: nueva intro de guerra: los combates usan los sprites de salto, golpe al suelo y pegar, con más sangre, roca que hace temblar la pantalla y suelta fragmentos, bosque frondoso en la huida final y fundido a negro",
      "Campaña: el mapa ya no muestra al gnomo sobre la isla del capítulo; basta con la flecha de selección",
      "Campaña: arreglado el fallo que daba puntos gratis al entrar y salir de un nivel: los fondos de partida ya no se extraen, solo la gloria ganada por encima de ellos (también en el aviso de extracción y en la ventana de Gloria)",
      "Campaña: nuevo mapa con islas flotantes sobre un cielo oscuro, ruta de puntos que se ilumina al completar capítulos, gnomo marcando el capítulo actual y ficha del capítulo en una franja bajo el mapa (adaptada a móvil)",
  ] },
  { v: "v.001695", date: "23/11/2026", title: "Campaña: extracción en grupo", items: [
      "Campaña: la ventana de Puntos de Gloria con textos más claros (puntos por baja enemiga, por gnomo estampado y acumulados para la extracción)",
      "Campaña: nuevo diseño de la ventana de subida de nivel (retrato, marcas de estadística, confirmar aparte con botón/Enter/A) y de la pantalla de resultado del capítulo (estrellas grandes, filas, botín en casillas)",
      "Campaña: las mejoras piden algo más de recursos (+30%)",
      "Campaña: los gnomos que salen de las jaulas huyen al quedar libres, como en la partida normal",
      "Campaña: las habilidades especiales se recargan al empezar el turno en una casilla adyacente al Obelisco",
      "Campaña: la ventana de Puntos de Gloria explica las reglas de campaña (sin puntos por turno; puntos por bajas y por gnomos estampados; lo que sobra se lo lleva al extraer)",
      "Intro: locución en inglés (archivo aparte) con los subtítulos ajustados a su ritmo",
      "Intro: las rocas que caen del cielo ahora son las rocas propias de la intro (ya no las de recursos)",
      "Intro: nuevo final (el gnomo queda por delante del iris, pasa a su idle nervioso, mira a ambos lados y una roca lo aplasta) y el audio del vídeo baja de volumen cuando hay voz en off para que se oiga",
      "Campaña: el botón de extraer del obelisco tiene icono propio (adiós al provisional)",
      "Intro: el iris de cierre nace al empezar la persecución del gnomo y se cierra suavemente sobre él, sin el salto de cámara anterior",
      "Campaña: para extraer con el obelisco todas tus unidades vivas deben estar junto a él; si alguna está lejos, sale un aviso corto y parpadean las que faltan. El tutorial de campaña lo explica",
  ] },
  { v: "v.001694", date: "22/11/2026", title: "Campaña: mejoras y guardado", items: [
      "Campaña: experiencia de unidad. Cada unidad propia tiene una barra de XP de 3 niveles (+3 XP por baja de neutral, +2 por estampar un gnomo) y al subir de nivel eliges una estadística que no esté al máximo para +1",
      "Intro: la locución va en un archivo aparte según el idioma elegido (hoy español); el vídeo dura 41 s, sin parpadeos oscuros entre escenas y con los combatientes ya en pantalla desde el inicio",
      "Intro: nuevos subtítulos (La Guerra Eterna, el origen de Gnomore Gnomes)",
      "Gnomoteca: los enemigos de la campaña (Rastreador y Rompeobeliscos) tienen ficha propia con descripción y etiquetas; cualquier enemigo neutral nuevo sale solo",
      "Campaña: la plaga gnoma del turno 15 y los sacrificios ya no sueltan gnomos extra; solo hay los de las jaulas y el suelto de cada capítulo",
      "Campaña: \"Saco sin fondo\" ahora tiene 2 niveles: +1 y +2 de cada recurso recogido al extraer (antes un 15% que con pocos recursos no se entendía)",
      "Campaña: estrellas por capítulo (completar, estampar todos los gnomos, eliminar todos los campamentos en una misma partida; se guarda el mejor intento); contador de campamentos x/y; mapa y mejoras adaptados al móvil; botón COMPRAR alineado con los costes",
      "Campaña: población inicial 3 (mejorable hasta 8); cada mejora pide solo 1-2 tipos de recurso; los costes de las tarjetas ya no se recortan; en la intro el cielo cambia suavemente a azul cuando llegan los gnomos y sale el arcoíris",
      "Campaña: las pestañas MAPA y MEJORAS ya no se desplazan horizontalmente al cambiar; intro con unidades y gnomos a su escala real del juego",
      "Intro rehecha: las rocas ya no tapan la cámara, hay más sangre y los subtítulos son nuevos",
      "Campaña: los puntos que te sobran al extraer también se llevan contigo y las mejoras cuestan puntos además de recursos; los gnomos estampados de un capítulo ya no vuelven a aparecer al rejugarlo (la ficha muestra cuántos llevas estampados) y cuando se acaban el capítulo queda agotado",
      "Campaña: la dificultad crece capítulo a capítulo para que compense invertir en mejoras: menos turnos desde el capítulo 2 (18 → 21 → 25 → 28) y neutrales veteranos (+1 ataque en el 3; +1 ataque y +1 defensa en el 4), indicados en la ficha de cada capítulo",
      "Campaña: avisos de la zona corregidos: ya no sale \"Ya no quedan gnomos en la zona\" durante el vídeo inicial, y las jaulas abiertas dicen \"¡Jaula abierta!\" (los gnomos no se liberan, se estampan)",
      "Campaña: todo el progreso (capítulos, gnomos, recursos y mejoras) se guarda en tu cuenta y se sincroniza entre dispositivos; nuevo botón Abandonar campaña dentro de la pantalla de Campaña, con aviso de que se pierde todo el progreso",
      "Campaña: pestaña Mejoras rediseñada con 12 mejoras en 3 categorías (Combate, Ejército y Extracción, con los tonos apagados del menú principal), más aire, costes y niveles más grandes; nuevas: Botín de guerra, Margen de turnos, Catalejo, Manos largas, Saco sin fondo, Prórroga y Red de seguridad",
  ] },
  { v: "v.001691", date: "21/11/2026", title: "Campaña y ficha de unidad", items: [
      "Campaña: eliminadas las reliquias (pestaña, tienda y la mejora Maletín de reliquias); en campaña se juega sin reliquias",
      "Campaña: todas las interfaces (paneles, botones, pestañas, tarjetas, mapa, reliquias) con los cantos de pico e irregulares del resto del juego, sin esquinas redondeadas; botón JUGAR en amarillo",
      "Campaña: eliminadas las voces de narración de la intro en todos los idiomas (solo subtítulos)",
      "Campaña: la pestaña de reliquias ahora tiene casillas con cojín donde la reliquia elegida flota (hasta 3 con la mejora Maletín), iconos más grandes y un único color",
      "Campaña: la intro del capítulo 1 aparece al instante (antes de montar el nivel), en archivos aparte del vídeo según el idioma (el español va solo con subtítulos por ahora)",
      "Campaña: los Tomos de rama de habilidades ya no existen en la tienda de reliquias de campaña",
      "Campaña: límite de turnos por nivel (se calcula solo con el objetivo y la dificultad del capítulo); si se agotan sin reunir a todos los gnomos, conservas los gnomos pero solo la mitad de los recursos, y al caer ya no te llevas nada",
      "Campaña: menús rediseñados con colores por categoría, tarjetas compactas sin scroll, ficha de capítulo con gnomos, turnos y campamentos, y casillas de reliquias equipadas",
      "Campaña: estampar un gnomo contra tu obelisco usa el cursor de mazo y suena a punto ganado",
      "Campaña: intro en mayor calidad a pantalla completa, sin cartel, con subtítulos de Nizak más expresivos y un final que cierra sobre un gnomo huyendo entre los árboles",
      "Tutorial de Campaña: textos corregidos (revientas gnomos, Tinkle, 5 golpes por gnomo, extracción y reloj) y el Rompeobeliscos se recoloca si queda lejos",
      "Campaña: nueva introducción cinematográfica en HD (~30 s) del capítulo 1: bosque en 3D con planos de profundidad, razas matándose con una sonrisa, la llegada de los gnomos con sus arcoíris y chuches, y el título del juego; con música, efectos y subtítulos en tu idioma (mantén pulsado 3 s para saltarla)",
      "Campaña: el tutorial es ahora un tutorial al uso (escena de práctica con campamento, jaula, estampar, recursos, Rompeobeliscos y extracción) y va el último de la lista de tutoriales",
      "Campaña: menú condensado en pestañas (Mapa, Mejoras y Reliquias) para verlo todo sin desplazarse; las reliquias de rama (Tomos) están en la pestaña Reliquias",
      "Colores: el tutorial de Campaña ya no repite el color del de MushBoom y Reanudar partida deja de repetir el azul de Tutorial",
      "Campaña: la intro de La Guerra Eterna ahora es una escena sobre losetas reales con cámara en movimiento, duelos entre razas, rocas, sangre y la llegada de la plaga de gnomos",
      "Campaña: el tutorial ya no salta solo al entrar; vive únicamente en el menú de Tutoriales",
      "Campaña: nuevo tutorial (en el menú de tutoriales y con el botón CÓMO SE JUEGA) y botón del menú principal en verde",
      "Campaña: intro de Nizak dentro del nivel con la escena animada de La Guerra Eterna, antes de empezar a jugar",
      "Campaña: los gnomos se estampan contra el Obelisco (sacrificio, no pierde vida); puntos de partida: empiezas con 4 y una unidad, +3 por baja y los del gnomo (hasta +5), sin puntos por turno; población máxima 5",
      "Campaña: se extraen gnomos, madera, roca y metal (los puntos no); mejoras y reliquias propias de campaña, 1 equipada o hasta 3 con una mejora",
      "Campaña: nuevos neutrales Rastreador (guardan jaulas) y Rompeobeliscos (furtivos que atacan el Obelisco); avisos al empezar turno; los 5 capítulos transcurren en MushBoom",
      "Nuevo modo CAMPAÑA (primera versión jugable): mapa de capítulos con candados, intro narrada por Nizak, tienda de mejoras exclusivas y el capítulo 1 al 4 jugables",
      "Campaña: rescata gnomos de jaulas vigiladas por neutrales (soldados de WallForge) y llévalos al Obelisco, que solo sirve de zona de extracción; el icono de salida junto al Obelisco termina la partida con lo conseguido",
      "Campaña: puntos por derrotar neutrales y por entregar gnomos; las mejoras (Provisiones, Garrotes afilados, Cortezas duras) se compran en el mapa",
      "La ficha de información de una unidad ya no se cierra al soltar: se queda abierta hasta que pulses fuera de ella o en la X de la esquina",
      "Tutorial actualizado: ahora pide abrir la información de la unidad y cerrarla",
    ] },
  { v: "v.001683", date: "11/11/2026", title: "Selección de mapa", items: [
      "Selección de escenario: los mapas no elegidos se desaturan con fundido hasta el 25 % de su color; el elegido recupera todo su color",
    ] },
  { v: "v.001682", date: "10/11/2026", title: "Reliquias y artefactos", items: [
      "Cambio de nombres: lo que se conseguía en los cofres del mapa y se llevaba en la mochila (Botas TrotaMontes y compañía) pasa a llamarse ARTEFACTOS, y lo de la cuenta (cofre de nivel, vitrinas, Guantes PielResina...) pasa a llamarse RELIQUIAS; cambiado en menús, Gnomoteca, tutoriales y traducciones (la Reliquia Paranoica de WallForge se queda como está)",
    ] },
  { v: "v.001681", date: "09/11/2026", title: "Reliquias", items: [
      "Reliquias: la reliquia que flota sobre la vitrina tiene un aura dorada suave y pulsante con su misma forma",
      "Reliquias sincronizadas entre dispositivos: se unen los de la nube y los de cada dispositivo, y no se abre ningún cofre hasta poder leer la nube",
    ] },
  { v: "v.001678", date: "08/11/2026", title: "Reliquias", items: [
      "Reliquias: el cofre se dibuja por encima de toda la interfaz; cofre de nivel obligatorio en el menú principal (3 golpes) con una reliquia nueva cada vez; pestaña RELIQUIAS en Mi Cuenta con vitrinas (2ª vitrina en el nivel 20, 3ª en el 30) para equiparlos; efectos en todas las partidas, también online",
      "Nivel máximo 30 y curva de experiencia más suave (los cofres de niveles ya superados se dan con efecto retroactivo)",
    ] },
  { v: "v.001676", date: "03/11/2026", title: "Instalador de Windows", items: [
      "Imágenes de perfil nuevas: los logos de los 4 equipos, se desbloquean al ganar una partida contra ese equipo; el debug de retratos permite centrarlos y sus encuadres quedan ajustados",
      "MagoNífico: el Cambiazo también puede intercambiarse con una unidad aliada (descripciones actualizadas)",
      "Pantallas sin \"pop\": al entrar en cualquier pantalla (elegir raza, escenario, rivales, menús...) el telón espera a que sus imágenes estén cargadas y decodificadas antes de abrirse, y en segundo plano se adelantan los recursos de esas pantallas",
      "Imágenes de perfil: las especiales van en la última fila del selector; el Gnomo en llamas pide 5 pedradas a gnomos en llamas en una misma partida",
      "Imágenes de perfil especiales (Grulla, Gnomo en llamas, GnomOgro, Tendero Goblin y Oráculo): marco dorado de contorno; encuadres ajustados",
      "Imágenes de perfil nuevas: GnomOgro (mátalo), Gnomo en llamas (quítate de encima 5 con pedradas en una misma partida), Tendero Goblin (100 de gloria gastada en la tienda, acumulable entre partidas), Oráculo (las 4 cartas, acumulables entre partidas) y la Grulla (ahuyéntala 5 veces en una partida)",
      "Ajustes > Controles: teclado y mando se ordenan según el control que estés usando en ese momento; el actual aparece arriba.",
      "Resolución adaptativa: tiendas, rocas y demás elementos del escenario cambian de textura sin fundido (adiós parpadeos y rarezas).",
    "Resolución adaptativa: la mena ya no se ve un instante por encima de la niebla y se evitan parpadeos en el personaje que lleva un gnomo cogido, en la mena de metal y en los objetos tapados por la niebla (el cambio de calidad es directo en esos casos)",
    "Gnomos: cuando un personaje deja de andar, sea por lo que sea (acercarse a un cofre, un recurso, una tienda, un tótem, atacar, coger un gnomo...), los gnomos que lo ven dentro de su área de alerta huyen igual que tras un movimiento normal",
    "App de Windows: al cambiar entre pantalla completa, ventana y ventana con bordes se conserva la última resolución elegida",
    "Instalador de Windows: si el juego ya está instalado, ofrece Modificar / Reparar / Desinstalar (en vez de reinstalar sin preguntar); el desinstalador, también el de Aplicaciones de Windows, permite borrar además los datos del juego",
  ] },
  { v: "v.001664", date: "02/11/2026", title: "App de Windows", items: [
    "App de Windows: en pantalla completa la lista de resoluciones ya no queda vacía con una versión antigua de la app",
    "Aviso de descarga para Windows: al cerrarlo con la X solo se oculta mientras dure la pestaña; al cerrarla y volver a abrir el juego reaparece",
    "Menú principal: desaparece la barra de scroll vertical que asomaba a la derecha (tanto en el navegador como en la app de Windows)",
    "App de Windows: en pantalla completa la lista de resoluciones muestra las resoluciones REALES del monitor y al elegir una baja de verdad la resolución de Windows (menos píxeles = más rendimiento y una imagen más basta); se restaura sola al salir de pantalla completa o al cerrar el juego",
    "App de Windows: el instalador, si el juego ya está instalado, pregunta si quieres repararlo o desinstalarlo; su pantalla final usa el fondo del menú y el icono del juego tiene fondo transparente",
    "App de Windows: cambiar la resolución ahora funciona también con la ventana maximizada, en ventana sin bordes y estando en pantalla completa (pasa a ventana con ese tamaño)",
  ] },
  { v: "v.001658", date: "30/10/2026", title: "Gnomoteca", items: [
    "App de Windows: en Ajustes > Opciones gráficas se elige el modo de pantalla (completa, ventana sin bordes o ventana con bordes) y la resolución; F11 alterna pantalla completa y se recuerda entre sesiones",
    "App para Windows: launcher de escritorio (carpeta desktop/) que comprueba y descarga la última versión del juego antes de abrirlo y no deja jugar sin actualizar; el navegador de PC muestra un aviso discreto en el menú principal para descargar el instalador",
    "Imágenes de perfil: al elegir un retrato ya no se aleja y se vuelve a acercar el sprite; el rebote se aplica al recuadro y respeta el encuadre",
    "Partida Rápida: a igualdad de SK, el emparejamiento elige al rival con el nivel de cuenta más cercano al tuyo",
    "Imágenes de perfil: encuadre de las caras ajustado a mano para cada retrato",
    "Imágenes de perfil: caras encuadradas por retrato (editables con debug/editar-retratos.html), botón Cerrar con el estilo del juego y sin barra de scroll horizontal fugaz",
    "Imágenes de perfil: el selector se abre al hacer clic en la foto del perfil y la insignia de nivel ya no tapa el retrato",
    "Imágenes de perfil: clic en la foto del perfil para elegir el retrato de cualquier unidad, Nizak o el guardia de WallForge; se desbloquean aniquilando a esa unidad rival, completando todos los tutoriales (Nizak) y mareando a un guardia con un gnomo; las bloqueadas salen en gris con candado; se ve en el lobby online y en el resultado de la partida",
    "Gnomoteca > Logros: el dorado (iconos, barras, fichas, recuadro del logro) solo aparece cuando están TODOS los logros completados; mientras tanto la página es morada",
    "Gnomoteca: lo que aún no se ha descubierto ya no deja la descripción en blanco; muestra una pista de Nizak sobre cómo descubrirlo",
    "Gnomoteca > Equipos: un equipo solo se desbloquea al ganar una partida con él (antes bastaba con verlo o elegirlo)",
    "Gnomoteca: los sliders (barras de desplazamiento) de las páginas completas también son dorados, y cuando todas las páginas están al 100% el título GNOMOTECA se vuelve dorado",
    "Gnomoteca: cada página completa (todo descubierto o todos los logros) se muestra en dorado, con su pestaña, cabeceras, filas y recuadros; mientras no esté completa es morada como las demás, también Logros",
    "Gnomoteca: Nizak tiene su propia entrada en Unidades (se apunta al hacer un tutorial) y las cartas del Oráculo que faltaban, El Vigilante y La Maldición, se apuntan al ganarlas o sufrirlas",
    "Gnomoteca: los objetos de la Tienda Goblin y las cartas del Oráculo se apuntan al comprarlos o conseguirlos, no al verlos",
    "Ajustes > Controles: sin mando conectado, el teclado sale arriba; con mando conectado, el mando arriba y el teclado debajo",
    "Gnomoteca: más elementos de todos los escenarios: Seta trampa, Muro aplastante, Cofre de Reliquias, Páginas de la Reliquia, Agua, Lava, Gnomo en llamas, los objetos de la mochila y de la Tienda Goblin, las cartas del Oráculo y los recursos Madera, Piedra y Metal",
    "Gnomoteca: entradas nuevas para el Volcán, el Tambor de Guerra, el Bumper, la Grulla, el Huevo de Grulla, el Fragmento de roca, la Seta explosiva, el Arbusto y los Hierbajos; y un Obelisco por equipo, que se descubre al verlo con una unidad o al elegir ese equipo",
    "Gnomoteca > Logros: 5 logros nuevos, uno por cada tutorial completado (Primeros pasos, MushBoom, Rock'n Troll, HurryCrane y WallForge); «Alumno de Nizak» sigue premiando haberlos hecho todos",
    "Tutorial WallForge: la mano de coger la Reliquia aparece nada más abrirse el altar (antes había que reseleccionar la unidad) y, al cobrar, las páginas vuelan hasta el contador de Gloria (antes la Gloria de práctica estaba al tope y no se veía)",
    "Reforjados (Equipo Enmurallado): MagoNífico, TrazaFlechas y PortaMuros estrenan sus poses de machacar, impacto y golpear gnomos (tamaños ajustados de partida; afinables en los debugs, que las detectan solas)",
    "Gnomoteca > Logros: al elegir un logro, la página derecha muestra un recuadro pequeño con su icono y, a su derecha, cómo se consigue (explicación detallada en tono de Nizak, reescrita para los 30 logros)",
    "Reliquia: la que flota sobre el altar vacío ya se vuelve translúcida si tapa a una unidad o al puntero; y al abrirse el altar, la unidad seleccionada ve enseguida la mano para cogerla",
    "Destrucción del Obelisco: tras una sacudida se parte en trozos con grosor y esquirlas de sus propios colores que salen despedidos, rebotan por el suelo y se desvanecen",
    "Eliminación de un equipo: todos sus tótems pasan a neutrales también cuando quien cae es el jugador",
    "Tienda Goblin y Oráculo: al pasar el ratón se amplían y muestran su cartel (se había perdido ese estilo); ya no se levantan al hacer clic",
    "Reliquia Paranoica: al entregarla, las páginas salen volando del gnomo hasta el marcador de Gloria de arriba a la izquierda y el contador sube con cada una que llega",
    "Ambiente de Colinas Rock'n Troll: quitadas las manchas oscuras de humo que parecían sombras de nubes",
    "Tienda Goblin y Oráculo: al tocarlos se amplían un poco y muestran su nombre arriba, igual que un árbol",
    "Ajustes: la pestaña Mando pasa a llamarse Controles y añade los atajos de teclado (cámara, centrar vista, pegar, lanzar y habilidad) para cambiarlos a tu gusto, con las teclas en casillas irregulares de texto blanco centrado",
    "Tutorial de WallForge: la unidad de ejemplo pasa a ser TruenoEspora (mueve 3, llega a todas partes en una acción)",
    "Atajos de teclado: Q pega al gnomo, E lo lanza y R usa la habilidad especial; la barra espaciadora centra la vista en la unidad seleccionada (o en la base si no hay ninguna)",
    "Menú de tutoriales: el recuadro de Primeros pasos ahora es gris muy oscuro (antes solo el dibujo)",
    "Reliquia recogible: la mano ya no flota sobre su sprite; queda la de la loseta y el puntero de mano al pasar por la Reliquia, y pulsar el sprite la coge",
    "Menú de tutoriales: el icono de Primeros pasos en gris muy oscuro",
    "Gnomoteca: etiquetas y fichas con inclinación armoniosa por ambos lados y barras de progreso cuyo relleno ya no se sale de su contenedor; textos más grandes y legibles (también en móvil), fichas largas en bloque sin cortes, y la XP por descubrir (+10) visible en todas las entradas con una barra de progreso en cada categoría",
    "Gnomoteca: nueva pestaña dorada de Logros (30 coleccionables con icono, explicación y XP, y una barra con los que llevas respecto al total); descubrir entradas de la Gnomoteca también da experiencia; todas las descripciones con el tono de Nizak; la Gnomoteca ya no incluye Mecánicas; el tutorial de WallForge señala bien el guardia y la Reliquia",
    "Menú de tutoriales: Colinas Rock'n Troll en rojo y Fortaleza WallForge en naranja",
    "Gnomoteca: pulsar fuera del libro lo cierra; pasa a ser la última opción del menú principal, en morado como el libro, y al cambiar de pestaña o ficha el sprite rebota como de goma",
    "Gnomoteca: barra de scroll con el diseño irregular del juego, marcapáginas más ancho y sonido al pulsar pestañas, fichas y el botón de volver",
    "Gnomoteca: lo descubierto se guarda en tu cuenta (un solo documento, escrituras agrupadas) y te sigue a cualquier dispositivo",
    "Gnomoteca: nuevo libro del saber en el menú principal con unidades, recursos, edificios, objetos, equipos y escenarios; lo que aún no has visto sale como \"???\" con una sombra oscura y la descripción en blanco, y se desvela al verlo en partida",
    "Barra espaciadora: centra la vista en tu base principal",
    "Poblado HurryCrane: si lanzas un gnomo a la grulla y se marcha hacia un obelisco en la niebla, ahora se la ve despegar y alejarse volando hacia el siguiente jugador",
    "Reliquia Paranoica: el portador deja ondas en los pies, por detrás del sprite, más grandes que las del altar",
    "Fortaleza WallForge: los guardias de la Reliquia ya se vuelven semitransparentes cuando una unidad queda detrás, como las rocas y los árboles",
    "Recursos de escenario: el letrero de nombre también se mantiene (semitransparente) cuando una unidad queda detrás del recurso",
    "MushBoom: los rayos de luz nacen, derivan despacio, se esfuman del todo y reaparecen en otro sitio",
    "Fortaleza WallForge: nueva roca reforzada con placas de acero y remaches",
  ] },
  { v: "v.001618", date: "29/10/2026", title: "Páginas de la Reliquia", items: [
    "Botón de pasar turno: en \"¡Todos listos!\" el icono también gira al pasar el ratón y el botón vuelve a reaccionar al ratón y al pulsarlo mientras palpita",
    "Recursos de escenario: al pasar el puntero por un árbol, roca o mena aparece encima del sprite una pequeña etiqueta plana con su nombre (Árbol, Roca, Metal)",
    "Fortaleza WallForge: segunda variante de árbol (más alto y fino, con troncos retorcidos y rocas reforzadas); salen mezclados al azar",
    "Opciones gráficas reordenadas: modo rendimiento, sombras, efectos ambientales, vegetación, niebla, resolución adaptativa y mostrar FPS",
    "Efectos ambientales: cada escenario tiene su ambiente sutil (MushBoom: tono verdoso, rayos de luz y polen; Rock'n Troll: tono rojizo, ceniza, humo y brasas del volcán; HurryCrane: degradado amarillo/celeste que se desplaza con puntitos de viento; WallForge: tono de acero y pequeños destellos suaves sobre el suelo metálico, las menas, los árboles y las rocas). Se activan o desactivan en Opciones gráficas y el modo rendimiento los apaga solos",
    "Fortaleza WallForge: rocas, árboles y menas de metal propios, reforzados con placas de hierro y refuerzos de madera",
    "Fortaleza WallForge: ambiente de forja, con tono cálido y oscuro sobre el tablero, charcos de luz naranja bajo el altar y los obeliscos y brasas y humo planos (las brasas solo se ven donde hay visión y se apagan con el modo rendimiento); se adapta solo a cualquier tamaño de ventana",
    "Reliquia de WallForge: la IA ahora juega la Reliquia (rompe las cadenas del altar lanzando un gnomo, la coge, recoge páginas, la entrega en su obelisco y persigue al portador rival)",
    "Reliquia de WallForge: las páginas son más numerosas y crecen con el tamaño del mapa (el doble de ese número en total), repartidas con separación y nunca junto a un obelisco",
    "Reliquia de WallForge: lanzar un gnomo a una página lo deshace en ceniza; la página se consume (y sale otra) y el portador de la Reliquia gana 2 puntos si es de tu bando o pierde 2 si es rival",
    "Reliquia de WallForge: descripción del escenario y sus tres mecánicas en la selección de escenario",
    "Reliquia de WallForge: el icono de la mano amarilla se muestra siempre sobre la Reliquia libre; el icono de lanzar sale centrado sobre el sprite del objetivo; el soldado sentado es más grande",
    "Reliquia de WallForge: a los soldados ya no se les puede pegar (solo se marean lanzándoles un gnomo) y al volver la Reliquia al altar se desvanecen y regresan a su posición inicial",
    "Iconos de pegar y lanzar al gnomo recuperan su tamaño y posición anteriores, conservando la animación al pulsarlos",
  ] },
  { v: "v.001614", date: "28/10/2026", title: "Fortaleza WallForge", items: [
    "Reliquia de WallForge, nueva mecánica: al liberarla salen 15 páginas flotando por el mapa en casillas libres (al recoger una sale otra, hasta 30); el portador empieza con 0 puntos y cada página que pisa le suma +2; ya no suma puntos por turno. Al llegar junto a su obelisco cobra los puntos, se los resta a los rivales y las páginas se desvanecen",
    "Fortaleza WallForge: suelo propio por zonas (tierra junto al agua, empedrado como base y suelo metálico alrededor de la Reliquia), dos aguas nuevas y nuevo obelisco para el Equipo Reforjados",
    "Reliquia de WallForge: el indicador de puntos va en un cuadrado irregular como el resto de contadores y la Reliquia acumula como máximo 30 puntos",
    "Reliquia de WallForge: al entregarla, los rivales pierden la misma Gloria que gana quien la entrega (sin bajar de 0, con un \"-N\" junto a tu marcador)",
    "Reliquia de WallForge: lanzar un gnomo al soldado que lleva la Reliquia lo marea y la suelta; a los jugadores portadores no les afecta",
    "Reliquia de WallForge: si cae al suelo, el guardia más cercano la recoge y la lleva al altar mientras los otros dos le cubren; al llegar el altar se resella y el minijuego se reinicia",
    "Reliquia de WallForge: el tercer gnomo deja el altar vacío con la Reliquia flotando encima, más grande, lista para cogerla",
  ] },
  { v: "v.001612", date: "27/10/2026", title: "La Reliquia Paranoica de WallForge", items: [
    "Icono de pegar a una unidad: ahora también se muestra sobre el sprite del rival (salvo que estorbe a un círculo de movimiento); pulsarlo equivale a pulsar la mira del suelo",
    "TrazaFlechas: retrato del círculo de información recolocado y con el mismo encuadre que el resto de personajes",
    "Guardias de WallForge: se les puede lanzar un gnomo para aturdirlos (+5 al gnomo); animación idle de guardias y altar; la marcha de soldados suena sin fanfarria",
    "Equipo Reforjados: el círculo de selección de objetivo de la habilidad del MagoNífico (y de la flecha) ya no tiene borde negro y aparece por debajo del sprite del rival",
    "Reliquia de WallForge: más pequeña (2/3), con sombra, resolución adaptativa, reacción al ratón y niebla como el resto del escenario; solo se ve (junto a sus guardias) dentro del campo de visión; para abrirla hay que estrellar 3 gnomos contra ella (rompen una cadena, la otra y la desencadenan); emite ondas naranjas en perspectiva que se aceleran con cada golpe y cesan al cogerla; marcha de soldados al moverse los guardias; quien lleve la Reliquia, y lo que ve, es visible para todos",
    "Guardias de WallForge: nuevo sprite de guardia mareado, con estrellitas girando sobre su cabeza mientras dura el aturdimiento",
    "Fortaleza WallForge jugable (en pruebas, solo partida local) con su banda sonora y la mecánica La Reliquia Paranoica: tres guardias inmortales custodian el altar sellado; lanza un gnomo con 10 puntos para romper las cadenas, llévate la Reliquia hasta tu obelisco y sé el blanco de todos los guardias",
    "Fortaleza WallForge: nueva ilustración de la isla (con los estandartes naranjas de Reforjados) en la selección de escenario",
    "Poblado HurryCrane: nueva ilustración de la isla en la selección de escenario",
  ] },
  { v: "v.001605", date: "26/10/2026", title: "Muro Aplastante en área", items: [
    "Colores de escenario: Colinas Rock'n Troll en rojo y Fortaleza WallForge en naranja (el de Reforjados)",
    "El Equipo Forjamuros pasa a llamarse Equipo Reforjados",
    "Nuevo escenario Fortaleza WallForge en el selector de escenarios (aún bloqueado, con el botón en \"Próximamente\")",
    "Equipo Reforjados: nueva Flecha Rastreadora de la TrazaFlechas: la flecha es idéntica a la de su sprite (contorno negro irregular), sale con estela de rayas y chispas, se queda clavada en el rival vibrando de vez en cuando y deja dos ondas naranjas concéntricas en bucle bajo sus pies en lugar de la retícula",
    "Equipo Reforjados: TrazaFlechas un poco menos grande en el tablero",
    "Equipo Reforjados: nuevos efectos del Cambiazo: ondas expansivas bajo los pies (detrás de los sprites) y chispas caóticas que nacen transparentes; los intercambiados llevan dos ondas azules concéntricas en bucle hasta que vuelven a su sitio",
    "Equipo Reforjados: los efectos del Cambiazo (círculo mágico, runas, chispas y aro bajo los intercambiados), el humo del Muro Aplastante y las esquirlas de las habilidades ya no llevan borde negro",
    "Equipo Reforjados: el Muro Aplastante del PortaMuros ahora es en área: clava su nuevo escudo en el suelo y la onda aplasta a todos los rivales de las 8 casillas que lo rodean (1 de daño, sueltan el gnomo que lleven y quedan inactivos una ronda, tirados en el suelo hasta que se inflan de nuevo); el suelo salta en ondas y las piedras rebotan",
  ] },
  { v: "v.001599", date: "25/10/2026", title: "Tutoriales y rendimiento", items: [
    "El Equipo Enmurallado pasa a llamarse Equipo Forjamuros",
    "Móvil: atrás con el botón/gesto de Android y deslizando desde el borde izquierdo hacia el centro (cierra ventanas, vuelve en los menús, cancela la selección o abre la pausa; en el menú principal pide pulsar otra vez para salir)",
    "Móvil en horizontal: la partida empieza algo más alejada con el Obelisco entero a la vista y las tarjetas de unidad de la selección de equipo ya no quedan cortadas",
    "Equipo Enmurallado: nuevo sprite del obelisco",
    "Tutoriales: la cámara encuadra cada paso con un único movimiento (zoom y desplazamiento a la vez), deja el plano centrado en la zona libre y ya no se corrige a saltos al ir descubriendo unidades lejanas",
    "Tutoriales: el check de tutorial completado va dentro de un cuadrado irregular, y el indicador de gloria (30/30) no se anima durante el tutorial, así que ya no mueve la ventana de Nizak en móvil",
    "Calibración aplicada: recortes de cara (Enmurallado), botones de acción y posiciones del gnomo (idle, machaca y pegar) para todos los personajes",
    "Equipo Enmurallado: TrazaFlechas y PortaMuros algo menos grandes en el tablero",
    "Selección de equipo: la TrazaFlechas se dibuja por delante de MagoNífico y PortaMuros cuando no está seleccionada",
    "Equipo Enmurallado: el rival aplastado por el Muro Aplastante suelta el gnomo que llevara cogido",
    "Equipo Enmurallado: TrazaFlechas y PortaMuros mucho más grandes en el tablero; Flecha Rastreadora y Cambiazo dejan elegir objetivo pulsando la casilla de cada rival válido; si el Cambiazo deja a un rival en el agua sin Anfibio, se ahoga",
    "Nuevo equipo: Equipo Enmurallado (su logo es el trofeo de la muralla en la selección de equipo) (color naranja) con MagoNífico, TrazaFlechas y PortaMuros — Flecha Rastreadora (marca al rival y ves lo que ve), Cambiazo (intercambia sitio con un rival y al final del turno vuelven) y Muro Aplastante (1 de daño y deja inactivo al rival una ronda), con efectos y sonidos propios; también los usa la IA y se sincronizan en multijugador",
    "Tutorial Poblado HurryCrane: diálogos actualizados con tus textos nuevos y el inglés revisado",
    "Tutorial Colinas Rock'n Troll: diálogos actualizados con tus textos nuevos; el inglés de MushBoom y Rock'n Troll revisado para que coincida con el español (y las variantes con mando ajustadas)",
    "Tutoriales: la selección de tutoriales marca con un check verde en la esquina los que ya has completado (saltarlos no cuenta); se pueden repetir siempre que quieras",
    "Tutoriales: la cámara ya no se mueve entre diálogos sin necesidad — solo se desplaza cuando lo que hay que mirar queda tapado o fuera de pantalla, y entonces lo mínimo; ya no reacciona a que la viñeta cambie de tamaño ni a los marcadores que aparecen y desaparecen",
    "Tutorial Bosque MushBoom: diálogos actualizados con tus textos nuevos (y las variantes con mando ajustadas)",
    "Tutoriales MushBoom, Rock'n Troll y HurryCrane: se aplican las mejoras de «Primeros pasos» — la flecha de la guía se apaga en cuanto estampas o lanzas al gnomo, y las réplicas, el botón «Saltar tutorial» y las correcciones generales ya valen para los cuatro",
    "Tutorial HurryCrane: corregido que la misión «Lánzale a Tinkle contra el huevo» no se pudiera completar (sin un rebote el huevo no se cargaba); ahora hay un bumper delante del huevo",
    "Tutorial HurryCrane: textos con mando (cruceta y botón de confirmar) para los pasos de coger y lanzar gnomos",
    "Inglés: los nombres inventados de unidades y reliquias ahora tienen traducción con su juego de palabras (BarkGolem, ForestStrider, ThunderSpore, GnomeLauncher, BrainRummager, RockFist, StickyFingers, ShootingWing, NestBot, MountainTrotter Boots, GnomePetter, Pheromgnomes, Lucky Gnoin y el equipo CloudSailers); el español no cambia",
    "SurcaBosques: sprites con un poco menos de saturación (82 %) para que encaje mejor con el resto del equipo",
    "Corregido: una unidad podía quedarse para siempre con el sprite de «pegar al gnomo» estando en reposo (al cambiar la resolución adaptativa tras un golpe, la imagen de reposo no se restauraba bien)",
    "Los botones de habilidad propia, golpear gnomo y lanzar gnomo ahora reaccionan al clic: se hunden al pulsar, rebotan con una pequeña animación y suenan al seleccionarlos (también con el mando)",
    "Tutorial: al lanzar el gnomo (pase o sacrificio) la flecha que señalaba el icono de lanzar desaparece en cuanto sale volando, en vez de quedarse activa",
    "Tutoriales: el rótulo «Saltar tutorial» ahora queda pegado a la viñeta de Nizak (antes se quedaba lejos, anclado al retrato)",
    "Corregido: en el tutorial, al conquistar el tótem, el primer clic movía a la otra unidad (la del cofre seguía seleccionada); ahora el portador del gnomo entra ya seleccionado. Y el puntero del mazo de conquista ya es rojo de verdad",
    "Nuevo cartel central en el turno del rival: «TURNO DEL RIVAL» (con varios rivales, «TURNO DEL RIVAL 1», «2»... cada uno de su color: rojo, naranja y morado); en multijugador muestra el nombre del jugador que está en su turno, también cuando empieza él",
    "Tutorial «Primeros pasos»: el charco de agua del sacrificio ahora aparece a la altura de tus unidades, a su lado y bien a la vista, en vez de detrás de los iconos del Obelisco, para ver mejor la muerte del gnomo",
    "Corregido: en el tutorial «Primeros pasos» se saltaba el diálogo de elegir a TruenoEspora al abrir Reclutar (venía preseleccionado y la misión se daba por hecha); ahora espera a que lo pulses",
    "Corregido: en el tutorial «Primeros pasos», si pulsabas fuera mientras esperabas a continuar, se cancelaba la colocación del recluta y no aparecía ninguna casilla — ahora el tutorial no la cancela y, si ocurriera, te guía de nuevo por Reclutar",
    "Conquistar un tótem: el puntero pasa de la bandera roja a un mazo rojo (mismo grosor de trazo que el resto de punteros), también con el cursor del mando",
    "Tutorial «Primeros pasos»: diálogos actualizados con corrección ortográfica y de inglés, y los textos de las variantes con mando de los tres tutoriales vuelven a coincidir con los diálogos",
    "Tutoriales: las réplicas de Nizak tras completar una misión ya NO se quitan solas — esperan a que pulses (clic, Enter, Espacio, flecha derecha o A del mando); las misiones que piden una acción siguen igual",
    "Tutoriales: se quita el botón «Releer»; el editor de diálogos de Nizak (debug) trae solo los textos nuevos del juego sin pisar tus ediciones",
    "Opciones gráficas: los interruptores (Vegetación, Sombras, Niebla, Resolución adaptativa) se refrescan al abrir el panel con su estado real — la Vegetación aparecía marcada estando desactivada",
    "Tutorial «Primeros pasos»: Nizak dice ahora que su tío Klink se esparció «por el césped»",
    "Tutoriales: las réplicas de Nizak ya se pueden leer con calma — un clic o tecla primero completa la frase y luego pasa",
    "Corregido: en el tutorial «Primeros pasos» no se podía talar el pino — la zona reservada del centro bloqueaba la casilla desde la que se golpea (ahora el tutorial la ignora)",
    "Coger un gnomo: además del icono de la mano sobre su base, el puntero de mano aparece también al pasar el ratón por su sprite, y se puede pulsar el sprite para cogerlo",
    "Una unidad solo puede cargar UN gnomo: ya no se le puede pasar otro si ya lleva uno (ni a mano ni por la IA rival), y el intento no gasta acción",
    "El Altar (MushBoom), el Volcán (Rock'n Troll) y el Huevo (HurryCrane) aparecen SIEMPRE en el centro exacto del mapa: el centro nunca lleva agua (ni con río) y tienda, oráculo, poblados, bumpers, arbustos y recursos respetan esa zona",
    "Corregido: las unidades y gnomos junto a la niebla (niebla de calidad baja) volvían a moverse sin deslizarse ni dar saltitos de loseta en loseta; el fundido al 66 % pisaba su animación de movimiento",
    "Tutoriales más ágiles y directos: Nizak escribe más rápido, «mantener pulsada la cara» dura la mitad y todos los textos son más cortos, con la acción primero y el humor intacto (español e inglés)",
    "Resolución adaptativa: corregido el parpadeo real de los bumpers (desaparecían unos fotogramas al cambiar de calidad con zoom rápido): el fundido espera a que la textura nueva esté lista para pintar",
    "Resolución adaptativa: los bumpers (y cualquier sprite con brillo/saturación propios) ya no parpadean al cambiar de calidad con zoom rápido — el fundido conserva su filtro",
    "Resolución adaptativa: la subida a calidad normal espera a que termine el zoom, eliminando el tirón a mitad de un acercamiento rápido",
    "Setas del escenario: ahora usan la misma animación idle que el resto de elementos (respiran), cada una desfasada para que no latan a la vez",
  ] },
  { v: "v.001569", date: "24/10/2026", title: "APK y rendimiento", items: [
    "Niebla de calidad baja: los objetos que quedan sobre la niebla (junto a casillas sin revelar o disipándose) se ven al 66 % de opacidad, con un fundido suave al aparecer y desaparecer",
    "Niebla de alta calidad: ahora TODOS los objetos del mapa junto al borde se hunden en la niebla, en todos los niveles (huevo, objetos y trampas del suelo, bumpers, tótems de visión, manchas de sangre, unidades y gnomos, además de los que ya lo hacían). La niebla de un objeto ya no tapa a los objetos que tiene delante, y se quita el congelado de animaciones de los objetos del borde",
    "Niebla: con «Niebla de alta calidad» desactivada, la niebla se disipa con un simple fundido (como antes), sin crecer ni subir. Con ella activada, las setas sueltas y los tambores junto al borde también quedan hundidos en la niebla (antes la seta se veía por encima)",
    "Configuración: la opción «Animación de niebla» pasa a llamarse «Niebla de alta calidad». Activada: niebla en dos capas (la base de los objetos junto al borde se hunde en la niebla, sombras cubiertas, y en escritorio las nubes del borde respiran). Desactivada: niebla en un único lienzo por debajo de los objetos, la más ligera. Ahora también aparece en móvil (por defecto activada en escritorio y desactivada en móvil)",
    "Niebla: la sombra proyectada de los objetos del borde ahora queda cubierta por la niebla (antes se veía por encima como un rectángulo gris), y se eliminan los bordes rectos y líneas horizontales que dejaba la niebla sobre la base de los objetos (ahora se difuminan por los lados y por abajo)",
    "Rendimiento: apagada la respiración (movimiento lento) de las nubes del borde de la niebla en escritorio; era lo que más fotogramas costaba y apenas se notaba",
    "Niebla: la niebla que queda DETRÁS de un objeto ya no lo tapa, y la de delante sube por su base con un degradado suave, sin recortes con la silueta del sprite ni contornos sueltos",
    "Niebla: al revelar una zona, los objetos del mapa aparecen al instante (antes la zona salía vacía y los objetos 'saltaban' un segundo después)",
    "Niebla: las bases de los objetos junto a la niebla se hunden en ella sin recortes ni bordes sueltos (antes se veían siluetas y contornos oscuros traspasando la niebla)",
    "Niebla: ya no tapa la interfaz de los objetos (indicador de población del obelisco, barras de vida, insignias, avisos y marcadores): la niebla va por debajo de todo eso, y solo la base de los objetos con nubes delante sigue quedando enterrada",
    "Mantenimiento: eliminado el código y el CSS de la niebla antigua (nubes del DOM, animaciones y desenfoque, pasada de niebla profunda del suelo, restos en la resolución adaptativa y funciones sin uso); sin cambios visibles ni de comportamiento",
    "Niebla rehecha: ahora se dibuja en UN solo lienzo en vez de decenas de nubes del DOM con animaciones CSS, z-index por nube y desenfoque. Menos consumo, sin parpadeos al revelar ni al hacer zoom, y la cámara, el suelo y la niebla se actualizan en el mismo fotograma. Los árboles, rocas y estructuras ya revelados junto a la niebla asoman por encima de ella (la base queda enterrada en la nube). Las nubes se disipan sin blur, y la respiración de las nubes de frontera se mantiene en escritorio y se apaga en móvil",
    "APK: el botón de descargar del menú principal solo aparece cuando hay una actualización disponible (antes se veía siempre)",
    "Hierbajos (vegetación): parpadeo al alejar/acercar la cámara — ya no llevan sombra difusa por sprite (decenas de capas que se re-rasterizaban en cada paso del zoom), se decodifican de forma síncrona (no quedan en blanco al reaparecer) y cambian de calidad de golpe y a la vez, sin fantasmas de fundido escalonados",
    "Mando: para salir del test hay que mantener START pulsado 3 segundos seguidos; junto al mando aparece un indicador circular con la cuenta atrás (se reinicia si sueltas el botón)",
    "Mando: el icono de acción (pico, hacha, mano, bandera, puño...) ahora es más grande y se dibuja sobre el propio sprite (árbol, roca, gnomo, tótem...) en vez de sobre la loseta, y se ignoran los cursores genéricos para que nunca salga una flecha por error",
    "Móvil: las sombras gigantes que no correspondían a los sprites estaban causadas por sprites que nacían ocultos (su sombra se quedaba sin ancho y se dibujaba a tamaño natural); ahora la sombra se oculta hasta ajustarse y se corrige sola en cuanto el sprite tiene tamaño",
    "Niebla: al revelarse, árboles, rocas, unidades y demás ya no aparecen de golpe sobre su nube opaca (ni sin fundido en móvil): se desvanecen hacia dentro cuando la nube ya se ha aclarado",
    "Mando: la leyenda muestra X = Mochila también sin unidad seleccionada y con el menú de la base abierto (y Acciones sin selección)",
    "Mando: la cruceta perdona mucho más las diagonales: ventana de 170 ms para pulsar los dos botones (arriba+derecha...) y, si el segundo llega tarde (hasta 260 ms), se deshace el movimiento recto y se hace la diagonal; un toque corto sigue moviendo; al soltar un solo botón de una diagonal no se hace el movimiento sobrante",
    "Mando: X abre directamente la Mochila (y sale en la leyenda como \"Mochila\"); el menú de Acciones pasa a L3 y \"Mi base\" (R3) pulsado otra vez centra la cámara en la unidad seleccionada (sustituye a \"Centrar cámara\"). Si tenías botones personalizados, X/L3/R3 toman los nuevos valores",
    "Errores gráficos al alejar la cámara (rectángulos de suelo sin pintar y trozos de niebla viejos): cuando la cámara queda quieta tras un zoom se renueva el lienzo del suelo/niebla profunda reasignándolo y repintándolo en el mismo fotograma",
    "APK: el texto de la pantalla de actualización disponible queda centrado (título, textos, versión y botones)",
    "Niebla: menos parpadeos al alejar/acercar la cámara: las nubes animadas se pausan mientras hay zoom y se reanudan en el mismo punto, las nubes fuera de pantalla ya no reinician su animación al reaparecer, y la capa de la cámara solo se renueva cuando ya está totalmente quieta",
    "Resolución adaptativa: los sprites (árboles, rocas, arbustos, edificios...) bajan de calidad ~0,35 s después de alejar la cámara; antes tardaban ~3 s porque el suavizado del zoom reiniciaba la cuenta en cada fotograma. Ahora se decide por el destino del zoom",
    "Mando: navegación por losetas rediseñada (como en los juegos de estrategia por casillas): elige la loseta vecina de ángulo REAL más cercano (las diagonales de stick y cruceta ya funcionan), desliza por los bordes del mapa en vez de quedarse parado, imán suave hacia losetas con unidad/recurso/edificio/objetivo y el stick va más rápido cuanto más se inclina",
    "Mando: el cursor amarillo del tablero va sobre las losetas pero por debajo de cualquier sprite; y sobre la casilla elegida aparece el icono de acción (pico, hacha, mano, bandera, calavera...) por encima de todos los sprites, igual que con el ratón",
    "Resolución adaptativa: el fundido entre calidades ya no duplica la sombra difusa del sprite (el halo oscuro del \"bum\" en arbustos, árboles y obelisco se reduce a menos de la mitad)",
    "Mando: atajo a la base principal (R3 por defecto, aparece en la leyenda como \"Mi base\"): lleva el cursor y selecciona el Obelisco para abrir su menú. En Habilidades, Armería, Reclutar y tiendas, resaltar con la cruceta ya selecciona (se ve la descripción) y A compra/mejora/recluta; LB/RB recorren los elementos y la leyenda indica la acción",
    "Mando: en Reclutar y en las tiendas, LB/RB cambian la unidad u objeto elegido, la cruceta izquierda/derecha también lo elige y A recluta/compra directamente; en Ajustes, derecha desde \"Buscar mando\" ya llega a \"Test\" (antes saltaba a \"Ayudas del mando\")",
    "APK: arreglada la actualización desde dentro del juego (\"No se pudo actualizar\"): el plugin exigía el checksum SHA-256 del paquete y no se le enviaba; ahora se calcula al generar la release y se pasa al descargar",
    "Resolución adaptativa: al acercar la cámara los sprites suben a calidad completa casi al instante y con un fundido más corto, eliminando el parpadeo con sombra oscura difusa (\"bum\") alrededor de arbustos, árboles y obeliscos",
    "Historial de versiones: lo más reciente siempre arriba (entradas y cambios de cada día, del último al primero)",
    "Resolución adaptativa: el sprite ya no da un pequeño salto al cambiar de calidad (se mantiene su proporción exacta y el fundido se alinea al milímetro con la animación de reposo)",
    "Fundido de resolución adaptativa: la sombra de los sprites ya no salta al cambiar de calidad",
    "Fundido de resolución adaptativa: las animaciones de reposo (respiración, balanceo) ya no hacen saltar el sprite al cambiar de calidad",
    "Historial de cambios unificado por día",
    "Armería: la marca de nivel comprado es ahora un cuadrado irregular",
    "APK: pantalla de aviso al abrir la app con «Existe una nueva actualización», la versión y el botón ACTUALIZAR; si falla, muestra el motivo",
    "Niebla animada: sin parpadeos al revelar una zona nueva",
    "Al revelar una zona, las nubes ya están preparadas desde la pantalla de carga y las texturas medias de los sprites también (menos tirones)",
    "Niebla: siempre en baja resolución, con cualquier zoom",
    "Resolución adaptativa: fundido cruzado al cambiar de calidad al alejar o acercar la cámara (solo en los sprites visibles)",
    "Resolución adaptativa en todos los sprites: nuevas versiones reducidas de las unidades al golpear, cofres, grulla y raíces, y los cambios de pose también respetan la calidad",
    "Actualización de la APK: el aviso de arranque correcto se envía al principio de la carga (antes la app volvía a la versión antigua si tardaba en cargar)"
  ] },
  { v: "v.001536", date: "23/10/2026", title: "Grulla y huevo · Fin de partida · Punteros · Sacrificios · Rendimiento móvil · Tutorial · Niebla inicial", items: [
    "La zona alrededor de tu Obelisco empieza ya despejada: la niebla inicial no se disipa, nunca llega a verse",
    "Primeros pasos: nueva misión de sacrificio (lanzar el gnomo al agua) con +Gloria instantánea, con su charco de práctica",
    "El suelo en canvas no pasa de 2x de resolución en teléfonos",
    "La capa de la cámara se vuelve a rasterizar tras cualquier cambio de zoom notable (menos losetas a medias al alejar)",
    "Cámara muy alejada: se quitan las sombras con desenfoque de unidades, tienda y huevo",
    "Con la animación de niebla desactivada (siempre en móvil), la niebla se disipa con un simple fundido",
    "Sacrificio en el volcán: el gnomo patalea en la lava y, al hundirse, asoma una mano con el pulgar arriba que también se hunde",
    "Estampar un gnomo contra un tótem usa una bandera roja como puntero",
    "Partículas según el resultado (confeti, brasas o polvo)",
    "Nueva pantalla de victoria, derrota y empate: más compacta, con el turno en que acabó la partida y barras comparativas",
    "Entrar en la Tienda Goblin o la casa de la adivina usa la mano amarilla que señala",
    "Abrir un cofre usa la mano amarilla de coger en vez del hacha",
    "El rebote del huevo lanzado por los rivales respeta su propia niebla (lo que ven sus unidades, aldeas y obelisco), no la del jugador",
    "El icono para lanzarle un gnomo a la grulla sale sobre ella (no en la base del obelisco) y se puede pulsar la propia grulla"
  ] },
  { v: "v.001528", date: "22/10/2026", title: "Carga · Recursos · Sonido · Móvil · Sacrificios", items: [
    "Al pulsar sobre el cuerpo del bumper con la calavera, se hace el sacrificio en vez de lanzar el gnomo a la casilla de arriba",
    "Al apuntar un lanzamiento, el puntero sobre un bumper donde se puede sacrificar al gnomo es la calavera",
    "Nuevo sacrificio: lanzar un gnomo al agujero de un bumper del pinball. Se lo traga de golpe y la máquina escupe sangre a presión y humo negro, dejando charcos de sangre alrededor (da Gloria como el resto de sacrificios; ya no rebota)",
    "Interfaz móvil: la niebla nunca está animada y la opción desaparece de los ajustes gráficos (en escritorio sigue igual)",
    "Con el juego en segundo plano (ventana tapada o app minimizada) no suena ningún efecto ni música hasta volver; antes los efectos podían reactivar el audio solos",
    "Con la cámara muy ampliada o alejada, las ventanas (ajustes, mochila, cuenta…) ya no se quedan oscuras: el tablero se oculta detrás mientras están abiertas",
    "Mi cuenta: la X de cerrar ya no se recorta (igual que en Ajustes)",
    "El hacha de recolectar es un poco más grande, para igualar al pico",
    "Puntero de recolectar: hacha amarilla para los árboles y pico amarillo para la piedra y la mena de metal (mismo tamaño)",
    "Pico de recolectar con trazo más fino, igual de delgado que el resto de punteros",
    "Al poder recolectar un recurso, el puntero es un pico amarillo (antes un hacha)",
    "Fundidos más suaves y largos entre menús, y la pantalla de carga se desvanece despacio",
    "La pantalla de carga espera a que todo el nivel (terreno, unidades, recursos, interfaz) esté cargado y listo antes de mostrarse, sin sprites que aparezcan tarde ni parpadeos",
    "Mi cuenta, Ajustes y demás ventanas en el móvil: la X de cerrar ya no se corta por arriba y los paneles caben en pantallas pequeñas o apaisadas",
    "APK: las imágenes se reducen al compilar (de unos 88 MB a unos 25 MB), para que las actualizaciones pesen mucho menos y el móvil use menos memoria"
  ] },
  { v: "v.001515", date: "21/10/2026", title: "Actualización de la APK · Tutoriales · Sacrificios de gnomos · Sacrificios · Sonido · Móvil · Equipo · Recursos · Combate", items: [
    "Al pasar el puntero sobre un enemigo (que se puede atacar) el puntero es un puño rojo",
    "Al poder recolectar un recurso, el puntero es un hacha amarilla",
    "El recuadro de virtudes/debilidades y de unidades mide siempre exactamente lo mismo, sea cual sea el equipo o la unidad elegida",
    "Nuevo diseño de virtudes y debilidades: dos tarjetas con cinta de título, iconos y una viñeta por frase",
    "APK: la comprobación de versión se hace siempre al abrir la app (también con datos móviles), prueba varias vías de lectura y el aviso de advertencia ya no se queda fijo",
    "Equipo: el recuadro de virtudes y debilidades y el de la ficha de unidad miden siempre lo mismo y no recortan el texto en el móvil",
    "El pitido de «¡Todos listos!» y la música se silencian al perder el foco la ventana (segundo plano) y vuelven al regresar",
    "Al lanzar un gnomo contra una seta ya no se voltea boca abajo en el aire",
    "Los gnomos cargados valen más al sacrificarlos: +4 con 5 a 9 puntos y +5 con 10 o más",
    "Al poder coger un gnomo, el puntero es la mano amarilla",
    "Seta explosiva: el gnomo se carboniza en el sitio y se hunde en el suelo dejando un círculo de ceniza",
    "Las casillas de sacrificio vuelven a mostrar el círculo habitual; la calavera aparece solo en el puntero",
    "El botón Lanzar está siempre disponible cuando una unidad lleva un gnomo, aunque no haya más aliados",
    "Las casillas de sacrificio muestran la calavera y el puntero cambia a una calavera al apuntar",
    "Cuando un gnomo muere así, aparece otro enseguida en una zona aleatoria del escenario",
    "Una piedra de Rock'n Troll o un cohete KataPum! contra un gnomo suelto también lo sacrifica",
    "Se pueden lanzar gnomos al volcán, a charcos de lava, al agua, a setas explosivas y a cepos",
    "Nueva forma de ganar Gloria al instante: sacrificar gnomos. Cada sacrificio da +3 de Gloria",
    "Con Ajustes o la confirmación abiertos, la viñeta, el puntero y el contador del tutorial se esconden",
    "Ya se puede abandonar un tutorial desde Ajustes: la confirmación de salir ya no queda tapada por Nizak ni bloqueada",
    "Recuadro de información de escenario con el mismo tamaño en los tres niveles",
    "El historial de versiones muestra, dentro de la APK, el paquete instalado y el resultado de la última comprobación",
    "La comprobación de versión al abrir la app reintenta si GitHub tarda en responder"
  ] },
  { v: "v.001501", date: "20/10/2026", title: "Móvil y APK", items: [
    "Menú principal nuevo: botones con cinta de color, logo más grande en móvil y sin scroll en escritorio",
    "Interfaz del móvil revisada en vertical y horizontal: ventanas, selección de equipo, perfil, amigos y ajustes",
    "Zoom con pellizco y doble toque corregidos en el tablero",
    "La música se pausa al salir de la app y el modo rendimiento se activa solo en móviles",
    "Iconos incluidos en la app, sin necesidad de conexión",
    "Reanudar partida retirado: abandonar cuenta como rendirse",
    "HurryCrane Village pasa a llamarse Poblado HurryCrane, con colores de recursos más integrados"
  ] },
  { v: "v.001500", date: "19/10/2026", title: "Progreso y partidas online", items: [
    "Nivel y experiencia de cuenta, y misiones diarias con racha",
    "Partida Rápida online: emparejamiento por nivel de habilidad, elección de equipo y ruleta de escenario",
    "Multijugador y Mi cuenta rediseñados",
    "Pantalla de actualización de la APK al abrir la app",
    "Tutorial más ligero"
  ] },
  { v: "v.001400", date: "18/10/2026", title: "App Android y rendimiento", items: [
    "APK de Android con actualización automática",
    "Suelo y niebla profunda dibujados en canvas, y modo rendimiento",
    "Ventanas de reclutar, armería y habilidades con tamaño fijo; tamaños de unidades ajustados",
    "La grulla se queda 2 turnos en cada obelisco; aterrizaje y plumas nuevos"
  ] },
  { v: "v.001300", date: "15/10/2026", title: "Pinball de HurryCrane", items: [
    "Bumpers repartidos por el mapa con turbo, luces y teledirigido; combos y ruleta de jackpot",
    "Huevo estilo pinball con guía de trayectoria, rebotes y premio tipo tragaperras",
    "La IA aprovecha bumpers y combos; tutorial del nivel y música propia"
  ] },
  { v: "v.001200", date: "13/10/2026", title: "Equipo SurcaNubes", items: [
    "Nuevo equipo SurcaNubes: ManosLargas, AlaFugaz y NidoBot con sus habilidades",
    "Nuevo nivel con el Huevo de Grulla",
    "La IA rival usa las habilidades de todos los equipos"
  ] },
  { v: "v.001100", date: "11/10/2026", title: "Oráculo y mando", items: [
    "Casa del Oráculo: cartas, beneficios y maldición",
    "Soporte de mando con teclado en pantalla; tutoriales adaptados al mando",
    "Tienda goblin con vendedor animado y moneda",
    "Partidas de 50 rondas con desempate por puntos y gloria máxima de 30",
    "Estadísticas de jugador y cambio de nombre cada 7 días"
  ] },
  { v: "v.001000", date: "08/10/2026", title: "Multijugador y tutoriales", items: [
    "Multijugador 1 contra 1 con invitaciones de amigos y sala",
    "Tutoriales de MushBoom y Rock'n Troll con su propio submenú",
    "Efectos de goma al pegar, lanzar y ahogarse"
  ] },
  { v: "v.000900", date: "05/10/2026", title: "Colinas Rock'n Troll", items: [
    "Volcán con erupción, gnomos en llamas, lava y piedras",
    "Tambores de guerra con lluvia de rocas",
    "Reliquias nuevas y pantalla final con el emblema del equipo ganador"
  ] },
  { v: "v.000800", date: "Septiembre 2026", title: "Base del juego", items: [
    "Mapa, niebla de guerra, obeliscos, tótems, combate y tutorial de Nizak",
    "Equipos de MushBoom y cuentas de jugador"
  ] },
];

const VersionInfo = {
  _overlay: null,

  init() {
    const btn = document.getElementById("btn-version");
    if (!btn) return;
    btn.textContent = GG_VERSION;
    btn.addEventListener("click", () => this.open());
  },

  _build() {
    const overlay = document.createElement("div");
    overlay.className = "settings-overlay version-overlay";
    overlay.addEventListener("click", () => this.close());
    const panel = document.createElement("div");
    panel.className = "p5-banner version-panel";
    panel.addEventListener("click", (e) => e.stopPropagation());
    const close = document.createElement("button");
    close.type = "button";
    close.className = "backpack-close-btn";
    close.setAttribute("aria-label", "Cerrar");
    close.innerHTML = '<i class="ph ph-x backpack-close-btn__icon"></i>';
    close.addEventListener("click", (e) => { e.stopPropagation(); this.close(); });
    panel.appendChild(close);
    const title = document.createElement("div");
    title.className = "p5-banner__label settings-panel__title version-panel__title";
    title.textContent = "HISTORIAL DE VERSIONES";
    panel.appendChild(title);
    const list = document.createElement("div");
    list.className = "version-list";
    list.innerHTML = GG_CHANGELOG.map((e, i) =>
      '<section class="version-entry' + (i === 0 ? " version-entry--current" : "") + '">' +
        '<div class="version-entry__head"><span class="version-entry__tag">' + e.v + "</span>" +
        '<span class="version-entry__title">' + e.title + "</span>" +
        '<span class="version-entry__date">' + e.date + "</span></div>" +
        "<ul>" + e.items.map((t) => "<li>" + t + "</li>").join("") + "</ul></section>"
    ).join("");
    panel.appendChild(list);
    // Dentro de la APK: versión del paquete instalado y resultado de la última comprobación.
    if (typeof AppUpdate !== "undefined" && AppUpdate.isNative()) {
      const dbg = document.createElement("div");
      dbg.className = "version-build";
      let st = AppUpdate.status || "";
      if (!st) { try { st = (localStorage.getItem("gg_update_status") || "").split("|").slice(1).join("|"); } catch (e) {} }
      dbg.textContent = "Paquete " + (AppUpdate.localVersion || "?") + " · " + (st || "sin comprobar");
      panel.appendChild(dbg);
    }
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    this._overlay = overlay;
  },

  open() {
    if (!this._overlay) this._build();
    if (typeof SFX !== "undefined" && SFX.click) SFX.click();
    this._overlay.querySelector(".version-list").scrollTop = 0;
    requestAnimationFrame(() => this._overlay.classList.add("settings-overlay--visible"));
  },

  close() {
    if (this._overlay) this._overlay.classList.remove("settings-overlay--visible");
  },
};

document.addEventListener("DOMContentLoaded", () => VersionInfo.init());
