/* ============ EDITÁ SOLO ESTE ARCHIVO ============ */

// WhatsApp del encargado: recibe los pedidos y las consultas. Código de país, sin "+" ni espacios.
const WHATSAPP_NUMERO = "5493764889461";

const CONFIG = {
  nombre: "Wiñay Waina",
  ubicacion: "Posadas, Misiones",
  bajada: "Naturaleza que transforma tu espacio.",
  // Carrusel del encabezado: ids de las plantas a mostrar, en orden. Si lo dejás vacío [] pasan todas las que tienen foto.
  heroPlantas: ["orquidea-cattleya", "cala-de-color", "aglaonema-rosa", "begonia-rex"],
  whatsapp: WHATSAPP_NUMERO,   // se cambia arriba, en WHATSAPP_NUMERO
  pie: "Consultá disponibilidad por WhatsApp.",

  /* Listas de precios por grupo y tamaño (chica / mediana / grande).
     Cada precio se escribe UNA sola vez acá; las plantas solo dicen a qué grupo pertenecen.
     Poné null en un tamaño para mostrar "Consultar". Si un grupo no tiene un tamaño, no lo pongas. */
  precios: {
    aglaonema: { chica: 18000, grande: 20000 },
  }
};

/* id: identificador único y fijo, en minúsculas, sin acentos ni espacios (usá guiones). Ej: "aglaonema-rosa".
       Es el link de la planta (vivero.com/#aglaonema-rosa): una vez publicado, NO lo cambies o los links compartidos se rompen.
   alias: (opcional) otro nombre con que se la conoce, ej. alias: "Corazón de Jesús". Se ve en la tarjeta y el detalle,
       pero no en el pedido de WhatsApp (ahí van el nombre y el tamaño). No lo pongas entre paréntesis en "nombre".
   cientifico: nombre científico (opcional). Si no lo sabés, dejalo vacío "".
   categoria: el tipo de planta: "Con flor", "Follaje", "Helechos", "Orquídeas"... (en WhatsApp el pedido se agrupa por esto).
   lugar: dónde se puede tener → ["interior"], ["exterior"] o ["interior", "exterior"]. Se filtra aparte del tipo.
   foto: ruta o dato de imagen; si queda vacía se muestra una hoja.
   precio: puede ser
       - el nombre de un grupo de CONFIG.precios       → precio: "aglaonema"
       - precios propios por tamaño (planta sin grupo) → precio: { chica: 5000, grande: 12000 }
       - un número, si se vende en un solo tamaño      → precio: 12000
       - null para mostrar "Consultar precio".
   tamanos: (opcional) qué tamaños tiene ESTA planta, si no tiene todos los del grupo. Ej: tamanos: ["chica", "mediana"]
   luz / riego: texto corto que se muestra con ícono (ej. "Indirecta", "Moderado"). Si lo dejás vacío no aparece. */
const PLANTAS = [
  { id: "lirio-rojo",          nombre: "Lirio Rojo", alias: "Azucena",        cientifico: "Lilium",               categoria: "Con flor",  lugar: ["interior", "exterior"],  luz: "Mucha luz",   riego: "Moderado",  precio: null, foto: "img/lirio-1.webp",
    desc: "Una planta compacta muy llamativa por sus grandes y espectaculares flores de color rojo brillante. Es ideal para decorar mesas, patios o balcones, le encanta la luz y solo necesita un riego moderado para mantener su tierra húmeda." },
  { id: "aglaonema-creta",     nombre: "Aglaonema Creta/Roja",          cientifico: "Aglaonema commutatum", categoria: "Follaje",   lugar: ["interior"],  luz: "Indirecta",   riego: "Moderado",  precio: "aglaonema", foto: "img/aglaonema-1.webp",
    desc: "Planta de interior súper resistente y de bajo mantenimiento. Destaca por sus llamativas hojas verdes con bordes de un intenso color rojo encendido. Es perfecta para dar un toque exótico a espacios con luz indirecta y purificar el aire." },
  { id: "aglaonema-rosa",      nombre: "Aglaonema Rosa",                cientifico: "Aglaonema commutatum", categoria: "Follaje",   lugar: ["interior"],  luz: "Poca luz",    riego: "Moderado",  precio: "aglaonema", foto: "img/aglaonema-2.webp",
    desc: "Planta de interior hermosa, compacta y muy fácil de cuidar. Es famosa por sus vistosas hojas rosadas salpicadas de verde oliva. Se adapta excelente a lugares con poca luz, siendo ideal para decorar y limpiar el ambiente de tu hogar." },
  { id: "croton",              nombre: "Crotón",                        cientifico: "Codiaeum variegatum",  categoria: "Follaje",   lugar: ["interior", "exterior"],  luz: "Indirecta",   riego: "Moderado",  precio: null, foto: "img/croton.webp",
    desc: "Una planta de interior súper vistosa, famosa por sus grandes hojas llenas de colores brillantes como amarillo, naranja, rojo y verde. Es perfecta para darle vida y un toque tropical a cualquier espacio, necesita mucha luz indirecta para mantener sus colores vivos y un riego moderado." },
  { id: "anturio-rojo",        nombre: "Anturio",         cientifico: "Anthurium andraeanum", categoria: "Follaje",   lugar: ["interior"],  luz: "Indirecta",   riego: "Moderado",  precio: { chica: 16000, grande: 20000 }, foto: "img/anturio-1.webp",
    desc: "Una planta de interior elegante y muy duradera, famosa por sus llamativas hojas con forma de corazón y sus vistosas flores de color rojo intenso. Es perfecta para decorar cualquier espacio, necesita buena luz indirecta y riegos moderados sin encharcar la tierra." },
  { id: "helecho-serrucho",    nombre: "Helecho Serrucho",              cientifico: "Nephrolepis exaltata", categoria: "Helechos",  lugar: ["interior", "exterior"],  luz: "Indirecta",   riego: "Frecuente", precio: { chica: 15000, grande: 17000 }, foto: "img/helecho-1.webp",
    desc: "Planta colgante muy popular por sus hojas verdes, densas y frondosas. Crece rápido, es ideal para macetas suspendidas en interior." },
  { id: "helecho-musgo",       nombre: "Helecho Musgo",                 cientifico: "Selaginella martensii", categoria: "Helechos", lugar: ["interior"],             luz: "Semisombra",  riego: "Frecuente", precio: null, foto: "img/selaginela-1.webp",
    desc: "Una planta delicada y muy frondosa, de follaje verde brillante y textura plumosa, ideal para terrarios o baños luminosos. Es estrictamente de interior: necesita humedad alta y la tierra siempre húmeda, porque el aire seco le quema las puntas. Prefiere semisombra y un ambiente templado y estable, lejos del sol directo, de las corrientes de aire frías y de la calefacción." },
  { id: "begonia-de-la-paz",   nombre: "Begonia de la Paz",             cientifico: "Begonia elatior",      categoria: "Con flor",  lugar: ["interior", "exterior"],  luz: "Mucha luz",   riego: "Moderado",  precio: 17000, foto: "img/begonia-1.webp",
    desc: "Una planta espectacular por sus abundantes flores que parecen pequeñas rosas en hermosos tonos rosados y rojizos. Su follaje verde oscuro resalta muchísimo la floración, siendo ideal para decorar interiores bien iluminados o balcones protegidos con riego moderado." },
  { id: "begonia-rex",         nombre: "Begonia Rex",                   cientifico: "Begonia rex-cultorum", categoria: "Follaje",   lugar: ["interior"],  luz: "Indirecta",   riego: "Moderado",  precio: { chica: 8000, grande: 12000 }, foto: "img/begonia-2.webp",
    desc: "Una begonia que se luce por sus hojas y no por sus flores: grandes, con forma de corazón y textura rugosa, en tonos rosa plateado con el centro verde oscuro y los bordes rojizos. Es ideal para interiores luminosos sin sol directo; prefiere la tierra apenas húmeda y que no se le moje el follaje al regar." },
  { id: "caladio",             nombre: "Caladio", alias: "Corazón de Jesús",  cientifico: "Caladium bicolor",     categoria: "Follaje",   lugar: ["interior", "exterior"],  luz: "Indirecta",   riego: "Frecuente", precio: null, foto: "img/caladio-1.webp",
    desc: "Una planta de interior fascinante y súper colorida, famosa por sus grandes hojas delgadas con forma de corazón. Destaca por su increíble combinación de verde claro con nervaduras rojas y salpicaduras rosadas. Le encantan los lugares bien iluminados sin sol directo y necesita que mantengas su tierra húmeda." },
  { id: "fitonia-rosa",        nombre: "Fitonia Rosa",                  cientifico: "Fittonia albivenis",   categoria: "Follaje",   lugar: ["interior"],  luz: "Indirecta",   riego: "Frecuente", precio: 8000, foto: "img/fitonia-1.webp",
    desc: "Una planta compacta y muy decorativa, de hojas rosadas recorridas por una fina red de nervaduras verde oscuro. Nativa de las selvas sudamericanas, necesita un lugar muy luminoso pero siempre con luz indirecta: el sol directo quema sus hojas y, si le falta claridad, pierde el rosa y se vuelve verde. Le gusta la tierra siempre húmeda y bien drenada, y agradece que pulverices sus hojas con agua en los días secos." },
  { id: "zamioculca",          nombre: "Zamioculca",                    cientifico: "Zamioculcas zamiifolia", categoria: "Follaje", lugar: ["interior"],             luz: "Poca luz",    riego: "Escaso",    precio: 15000, foto: "img/zamioculca-1.webp",
    desc: "Una de las plantas de interior más resistentes, de hojas verdes brillantes y cerosas. Se adapta a casi todo: crece mejor con buena luz indirecta, pero sobrevive en pasillos, oficinas o lugares con poca luz o luz artificial. Su único enemigo es el exceso de agua: hay que regar solo cuando la tierra esté completamente seca. No tolera el frío ni el sol directo, por eso es estrictamente de interior." },
  { id: "geranio",             nombre: "Geranio",                       cientifico: "Pelargonium × hortorum", categoria: "Con flor",  lugar: ["interior", "exterior"], luz: "Sol directo", riego: "Moderado",  precio: null, foto: "img/geranio.webp",
    desc: "Una planta clásica y muy resistente, famosa por sus llamativas y abundantes flores de color rojo oscuro. Es ideal para decorar balcones, terrazas o ventanas muy iluminadas. Necesita bastante sol directo para florecer al máximo y aguanta muy bien la falta de agua, por lo que requiere riegos moderados." },
  { id: "gloxinia",            nombre: "Gloxinia",                      cientifico: "Sinningia speciosa",   categoria: "Con flor",  lugar: ["interior"],             luz: "Mucha luz",   riego: "Por abajo", precio: 15000, foto: "img/gloxinia-1.webp",
    desc: "Una planta de interior muy vistosa, con grandes flores dobles y aterciopeladas de color fucsia intenso, rodeadas de hojas anchas y suaves al tacto. Necesita mucha luz pero sin sol directo, en un ambiente templado y lejos de las corrientes de aire. Importante: no mojes sus hojas ni sus flores; hay que regar por abajo, dejando la maceta 15 a 20 minutos sobre un plato con agua y retirando luego el exceso." },
  { id: "cala-de-color",       nombre: "Cala de Color",                 cientifico: "Zantedeschia híbrida", categoria: "Con flor",  lugar: ["interior", "exterior"], luz: "Mucha luz",   riego: "Abundante", precio: null, foto: "img/cala-rosa-1.webp",
    desc: "Elegantes flores en forma de copa de un fucsia encendido, sobre hojas largas de verde brillante. Va muy bien en patios, terrazas y balcones protegidos, con sol suave de mañana y resguardada del sol fuerte del mediodía; en interior, ubicala junto a una ventana muy luminosa y ventilada, o las flores nuevas saldrán pálidas. Riego abundante mientras florece, sin encharcar, y mucho menor cuando termina la floración y entra en descanso." },
  { id: "orquidea-cattleya",   nombre: "Orquídea Cattleya",             cientifico: "Cattleya",             categoria: "Orquídeas", lugar: ["interior", "exterior"], luz: "Indirecta",   riego: "Espaciado", precio: 35000, foto: "img/orquidea-1.webp",
    desc: "Considerada la reina de las orquídeas por sus flores grandes, majestuosas y muy perfumadas. Sus pétalos combinan tonos rosa y lila con un centro amarillo y fucsia muy llamativo. Es una planta exótica ideal para interiores iluminados sin sol directo y requiere riegos espaciados." },
  { id: "orquidea-de-cana",    nombre: "Orquídea de caña lila/violeta", cientifico: "Dendrobium nobile",    categoria: "Orquídeas", lugar: ["interior", "exterior"], luz: "Mucha luz",   riego: "Moderado",  precio: 25000, foto: "img/orquidea-2.webp",
    desc: "Llamativa orquídea caracterizada por sus tallos en forma de cañas de donde brotan directamente racimos compactos de flores. Esta variedad destaca por sus intensos tonos púrpuras y violetas con centros amarillos y blancos. Es una planta muy rústica, fácil de cultivar en interiores muy luminosos y requiere riegos moderados." },
];
