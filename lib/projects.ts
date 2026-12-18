export type Project = {
  name: string;
  href: string;
  /** Una frase. Es el único texto largo de la tarjeta: mantenerlo breve. */
  tagline: string;
  /** La misma frase en español. */
  taglineEs: string;
  /**
   * Captura real del juego, 16:10 (1280x800, WebP, calidad 80), en public/images/projects/.
   * Se hacen en local desde el repo de cada juego: la tarjeta tiene que parecerse al juego.
   */
  screenshot: string;
  /**
   * Vídeo del juego en bucle, sin sonido, sin extensión: en public/videos/projects/ van
   * `<nombre>.webm` (VP9) y `<nombre>.mp4` (H.264, para Safari), 960x600, 5 a 7 s.
   * Se graba jugando en local, igual que las capturas.
   */
  video?: string;
  /** Se puede jugar en el móvil (en el ordenador se juegan todos). Sale en la ficha con un tick o una X. */
  mobile?: boolean;
  /** Hex. Color dominante de la captura: se pinta detrás mientras la imagen carga. */
  tint: string;
};

/**
 * El proyecto estrella: va solo, arriba del todo de la página de juegos, a lo ancho
 * de las dos columnas y con una estrella. No es un juego, así que no entra en la
 * lista numerada ni en la que gira en la home. Su captura es más ancha (2:1): las
 * pantallas reales de la app, que en escritorio solo se ve dentro de un móvil.
 */
export const FEATURED: Project = {
  name: "Madrid Passport",
  href: "https://www.madridpassport.com/",
  tagline: "A map guide to Madrid's 21 districts and 128 neighbourhoods: tick off the 445 places you visit, confirm them with GPS, earn stamps and badges and level up from Tourist to Gato. Free, nothing to download.",
  taglineEs: "Un mapa guía de Madrid por sus 21 distritos y 128 barrios: marca los 445 lugares que visites, confírmalos con GPS, gana sellos e insignias y sube de nivel de Turista a Gato. Gratis y sin descargas.",
  screenshot: "/images/projects/madrid-passport.webp",
  tint: "#FEF3EA",
};

/** Juegos, en el orden de la página (y de su numeración). */
export const PROJECTS: Project[] = [
  {
    name: "Ha habido un asesinato",
    href: "https://ha-habido-un-asesinato.vercel.app/",
    tagline: "A murder mystery for the table, one phone each: everyone gets a secret envelope with a character, a weapon and a room, and one of you is the killer. Roll the mansion die to spy on a card, trade in secret, make everyone declare at once, point the finger or cut the lights, and from the second round a prosecutor accuses and the table votes someone out.",
    taglineEs: "Un misterio de asesinato para jugar en la mesa, un móvil cada uno: todos reciben un sobre secreto con personaje, arma y lugar, y uno de vosotros es el asesino. Tira el dado de la mansión para espiar una carta, cambiar cartas en secreto, hacer que todos declaren a la vez, señalar al culpable o apagar las luces, y desde la segunda ronda el fiscal acusa y la mesa vota a quién expulsar.",
    screenshot: "/images/projects/ha-habido-un-asesinato.webp",
    video: "/videos/projects/ha-habido-un-asesinato",
    mobile: true,
    tint: "#EDE3D0",
  },
  {
    name: "El Caballero",
    href: "https://el-caballero.vercel.app/",
    tagline: "A board game played on several phones laid in a circle on a table, which together make one board: the horse jumps from screen to screen. Draw tiles from the bag, give them out, roll the die and hope it does not land on your bombs. The last one with lives wins.",
    taglineEs: "Un juego de mesa que se juega con varios móviles en círculo sobre la mesa, que juntos forman un solo tablero: el caballo salta de pantalla en pantalla. Saca fichas de la bolsa, repártelas, tira el dado y reza para que no caiga en tus bombas. Gana el último que quede con vidas.",
    screenshot: "/images/projects/el-caballero.webp",
    video: "/videos/projects/el-caballero",
    mobile: true,
    tint: "#FAF2E2",
  },
  {
    name: "Drift Flip",
    href: "https://drift-flip.vercel.app/",
    tagline: "A voxel car that drifts, grinds and flips like a skateboard. Pick a spot on a voxel globe: a city that is one big skatepark, or nine circuits around the world, from Tokyo Bay at night to Everest, raced over three laps against four rivals with wallrides, slipstream and shortcuts.",
    taglineEs: "Un coche voxel que derrapa, grindea y hace trucos como un monopatín. Elige sitio en un globo de vóxeles: una ciudad que es un skatepark gigante o nueve circuitos por el mundo, de la bahía de Tokio de noche al Everest, a tres vueltas contra cuatro rivales con wallrides, rebufo y atajos.",
    screenshot: "/images/projects/drift-flip.webp",
    video: "/videos/projects/drift-flip",
    tint: "#2B2250",
  },
  {
    name: "Imperium",
    href: "https://imperium-lake.vercel.app/",
    tagline: "A real-time strategy battle in pixel art: recruit from your barracks, take gold villages, fortified towns and horse archer camps, lead a hero with up to 50 troops and destroy the rival fortress across the river. Six civilisations, eleven maps.",
    taglineEs: "Una batalla de estrategia en tiempo real en pixel art: recluta en tu cuartel, conquista pueblos con oro, pueblos fortificados y campamentos de jinetes arqueros, guía a un héroe con hasta 50 tropas y destruye la fortaleza rival al otro lado del río. Seis civilizaciones y once mapas.",
    screenshot: "/images/projects/imperium.webp",
    video: "/videos/projects/imperium",
    tint: "#6FA04E",
  },
  {
    name: "Call of Farm Duty",
    href: "https://call-of-farm-duty-game.vercel.app/",
    tagline: "A voxel farm in retro DS style where you harvest the wheat with a sniper rifle: shoot from the watchtowers, chain kill streaks, stop alien thieves and grow the farm plot by plot.",
    taglineEs: "Una granja voxel con estética retro de DS donde la cosecha se hace con un rifle de francotirador: dispara desde las torres, encadena rachas, frena a los alienígenas ladrones y haz crecer la granja parcela a parcela.",
    screenshot: "/images/projects/call-of-farm-duty.webp",
    video: "/videos/projects/call-of-farm-duty",
    tint: "#73A8C1",
  },
  {
    name: "Tank-less",
    href: "https://tanquesweb.vercel.app/",
    tagline: "A voxel tank duel in retro DS style: you are invisible while you move and give yourself away when you stop to fire. A campaign of eight boss worlds, survival and two player duels.",
    taglineEs: "Un duelo de tanques voxel con estética retro de DS: mientras te mueves eres invisible y al pararte a disparar te delatas. Campaña de ocho mundos con jefe, supervivencia y duelo a dos.",
    screenshot: "/images/projects/tanques.webp",
    video: "/videos/projects/tanques",
    mobile: true,
    tint: "#3A3868",
  },
  {
    name: "Magic Poker",
    href: "https://magic-poker-kappa.vercel.app/",
    tagline: "A pixel art card duel: lay poker cards face to face against twelve bosses, each with its own deck and seals that bend the rules, on the way to the Castle.",
    taglineEs: "Un duelo de cartas en pixel art: enfrenta cartas de póker contra doce jefes, cada uno con su mazo y sellos que cambian las reglas, camino del Castillo.",
    screenshot: "/images/projects/magic-poker.webp",
    video: "/videos/projects/magic-poker",
    mobile: true,
    tint: "#272622",
  },
  {
    name: "Chaotic Golf",
    href: "https://chaoticgolfweb.vercel.app/",
    tagline: "The card game on a digital table: golf played with cards, bunkers, portals and CHECK, against bots or with friends on one phone, plus a daily challenge and a level creator.",
    taglineEs: "El juego de cartas en una mesa digital: golf con cartas, búnkeres, portales y JAQUE, contra bots o con amigos en el mismo móvil, con reto diario y creador de niveles.",
    screenshot: "/images/projects/chaotic-golf.webp",
    video: "/videos/projects/chaotic-golf",
    mobile: true,
    tint: "#3E6B45",
  },
  {
    name: "ASCII Forest",
    href: "https://asciiforest-game.vercel.app/",
    tagline: "A forest drawn in text on a green phosphor screen: plant seeds and watch trees, a river, frogs, bees and deer grow on their own, until a wildfire needs putting out.",
    taglineEs: "Un bosque dibujado con texto en una pantalla de fósforo verde: planta semillas y mira cómo crecen solos árboles, un río, ranas, abejas y ciervos, hasta que un incendio obliga a apagarlo.",
    screenshot: "/images/projects/ascii-forest.webp",
    video: "/videos/projects/ascii-forest",
    tint: "#0D140B",
  },
  {
    name: "Coinfliip",
    href: "https://neobrutalist-flip.vercel.app/",
    tagline: "Every head doubles your score and tails wipes it: bank your streak in time, hunt the 1 in 50,000 edge and climb the global leaderboard, solo or in rooms with friends.",
    taglineEs: "Cada cara duplica tu puntuación y cada cruz la borra: guarda la racha a tiempo, busca el canto (1 entre 50.000) y escala en la clasificación mundial, en solitario o en salas con amigos.",
    screenshot: "/images/projects/coinfliip.webp",
    video: "/videos/projects/coinfliip",
    mobile: true,
    tint: "#D9E894",
  },
];
