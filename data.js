// ============================================================
// CONFIGURACIÓN GENERAL DEL RECAP (EDICIÓN SIN MÚSICA)
// ============================================================
const RECAP_CONFIG = {
  year: '2026',
  editionLabel: 'Archivo privado',
  autoAdvance: true,           // Cambia a false si prefieres avanzar solo manualmente
  defaultSlideDuration: 15000, // Milisegundos por slide si no define duration

  // Clave opcional antes de entrar al recap (pon enabled: true para activarla)
  lock: {
    enabled: false,
    passcode: '2026',
    caseSensitive: false,
    rememberSession: true,
    kicker: 'Archivo privado',
    title: 'Antes de entrar.',
    subtitle: 'Ingresa la clave para abrir el recap.',
    placeholder: 'Clave secreta',
    hint: '',
    errorText: 'Clave incorrecta. Intenta de nuevo.',
    buttonLabel: 'Desbloquear'
  },

  // Aviso inicial antes de comenzar (si lock.enabled es true, sale después de desbloquear)
  notice: {
    enabled: true,
    showOncePerSession: true,
    kicker: 'Antes de comenzar',
    title: 'Un aviso.',
    text: 'Presta atención a los detalles. Si no entiendes algo, por favor investiga*.',
    buttonLabel: 'Entendido'
  },

  // Configuración del easter egg (✦ × 3 en la pantalla final)
  secretEasterEgg: {
    kicker: 'Archivo oculto · III',
    title: 'Cartas reservadas.',
    subtitle: 'Si fuiste elegido desbloquea tu carta, si tuviera que poner una palabra a cada uno serian: Ancla, Refugio y Vanguardia.',
    caseSensitive: false,        // true = distingue mayúsculas y minúsculas
    storyDuration: 7000,         // ms por foto en el visor tipo Stories
    videoFallbackDuration: 10000 // ms si el video no informa duración
  }
};

// ============================================================
// 3 CARTAS SECRETAS (antes de la clave solo se ven iniciales censuradas)
// ============================================================
const SECRET_CARDS = [
  {
    id: 'carta-1',
    badge: '01',
    maskedName: '#-#-R-C',                     // Se muestra antes de la clave
    realName: 'Jose Rodriguez',                              // Opcional: si lo llenas, se revela SOLO al desbloquear
    roleLocked: 'Archivo sellado',             // Texto neutro antes de la clave
    roleUnlocked: 'Capítulo I',                // Texto tras desbloquear
    lockedCover: '', // Imagen discreta/misterio ('' para difuminar cover)
    cover: 'assets/fotos/yo.jpg', // Foto real que se revela tras ingresar la clave
    blurIfNoLockedCover: true,                 // Si lockedCover está vacío, difumina cover para no delatarla
    position: 'top',
    accent: '#d4a373',
    passcode: '31338387',
    hint: '',
    slides: [
      {
        type: 'image',
        src: 'assets/fotos/gocho.jpg',
        position: 'top',
        date: '2026',
        title: 'Primer recuerdo.',
        caption: 'Motivacion para seguir adelante los 140 en peso muertos van por el dia que dijiste que podia con más.'
      },
      {
        type: 'image',
        src: 'assets/fotos/gocho2.jpg',
        position: 'center',
        date: '2026',
        title: 'Segundo recuerdo.',
        caption: 'No hay contexto pero era necesario.'
      },
      {
        type: 'dedication',
        kicker: 'Dedicatoria · 01',
        title: 'Para ti.',
        text: 'Y viene la parte más complicada para mi la cual es expresarme pero bueno es lo mejor que podría hacer ahora mismo.\n\nMi hermanazo si algo puedo destacar de este año de verdad fue verte cambiar para bien en tan poco tiempo tu visión sobre la vida, mayor dedicación a tus estudios y conseguir la mujer que deseabas desde orientación, la verdad que ser parte de ese proceso me genera una alegría gigante y no puedo estar más agradecido de que sigas en mi vida ya son más de 12 años desde que apareciste y miles de recuerdos que nos definen como la verdadera amistad duradera.\n\nNo tengo palabras para describir lo que significaste para mi este año la verdad que fuiste la única persona la cual me supo hablar cuando toque fondo cuando no sabia si estaba haciendo las cosas bien, me hiciste verle una solución a todo y a sacar motivación para seguir adelante, hay una frase que me dijiste que quedo marcada en mi mente y fue "Dios no escoge a los preparados, prepara los elegidos", esa frase hizo creer que Dios no me estaba haciendo pagar un mal sino que me estaba poniendo a prueba para ver si era capaz de seguir adelante con todo lo que tenia en la espalda, eso me dio motivos para seguir adelante, pensé "quien querría ver un hombre triste?" de a partir de ahí todo fue en subida.\n\nY con todo esto espero seguir viéndote crecer y cumplir tus metas, ya que no eres el único al que le importa mas los logros de los demás que los propios.',
        signature: '— Juan'
      }
    ]
  },
  {
    id: 'carta-2',
    badge: '02',
    maskedName: '#-M-#-U',
    realName: 'Yenny Nava',
    roleLocked: 'Archivo sellado',
    roleUnlocked: 'Capítulo II',
    lockedCover: '',
    cover: 'assets/fotos/yenny5.jpg',
    blurIfNoLockedCover: true,
    position: 'top',
    accent: '#a78bfa',
    passcode: '31727007',
    hint: '',
    slides: [
      {
        type: 'image',
        src: 'assets/fotos/yenny1.jpg',
        position: 'center',
        date: '2026',
        title: 'Otro momento.',
        caption: 'Una noche de juegos, hace falta otra no? pero con bebida esta vez.'
      },
      {
        type: 'image',
        src: 'assets/fotos/yenny6.jpg',
        position: 'center',
        date: '2026',
        title: 'Otro momento.',
        caption: 'El spot.'
      },
      {
        type: 'video',
        src: 'assets/videos/yennyvid.mp4',
        position: 'center',
        date: '2026',
        title: 'Otro momento.',
        caption: 'Flow violento.'
      },
      {
        type: 'image',
        src: 'assets/fotos/yenny3.jpg',
        position: 'top',
        date: '2026',
        title: 'Otro momento.',
        caption: 'Tus limites son mentales.'
      },
      {
        type: 'image',
        src: 'assets/fotos/yenny4.jpg',
        position: 'center',
        date: '2026',
        title: 'Otro momento.',
        caption: 'No me di ni cuenta de cuando la tomaste.'
      },
      {
        type: 'dedication',
        kicker: 'Dedicatoria · 02',
        title: 'Gracias por estar.',
        text: 'Bueno si estas entre estas tres cartas exclusivas significa que fuiste una de mis personas mas importantes en mi año.\n\nComo bien sabes no soy bueno expresándome ni mucho menos hablando sobre lo que realmente tengo en mente y pienso de las personas, pero quiero que sepas con este lo mucho que te aprecio y que sepas que fuiste la única persona capaz de hacerme hablar de mis problemas.\n\nA finales de este año me di cuenta de que estamos a punto de terminar la universidad y quizás dejemos de compartir momentos, siempre intento no pensar en eso y pasar todo el tiempo que pueda contigo, apreciando los pequeños detalles por tan insignificantes que sean, soy el tipo de persona que se fija en cualquier detalle, las personas las conozco no por lo que dicen sino por lo que demuestran y en ti veo una persona feliz, decidida y con buenas aspiraciones (un poco celosa también pero no le paremos bola).\n\nSe que aveces suelo parecer muy rudo contigo pero esta vez vengo con la personalidad con la que me presenta mi mamá a los demás social, amable y cariñoso, espero poder seguir en tu vida ayudándote en lo que pueda, escuchando tus problemas y que si algún día te sientes sola y necesitas un abrazo o un hombro en cual llorar que sepas siempre estaré para ti.\n\nY con esto te deseo una feliz navidad y feliz año nuevo.\n\nNos vemos proximamente.\n\nCon amor y cariño.',
        signature: '— Juan'
      }
    ]
  },
  {
    id: 'carta-3',
    badge: '03',
    maskedName: 'R-#-#-D',
    realName: 'Reyliecer Suarez',
    roleLocked: 'Archivo sellado',
    roleUnlocked: 'Capítulo III',
    lockedCover: '',
    cover: 'assets/fotos/gym2.jpg',
    blurIfNoLockedCover: true,
    position: 'top',
    accent: '#7dd3fc',
    passcode: '31652166',
    hint: '',
    slides: [
      {
        type: 'video',
        src: 'assets/videos/rey.mp4',
        position: 'center',
        date: '2026',
        title: 'Guardado aparte.',
        caption: 'Un saludo como si de dos niños se tratara.'
      },
      {
        type: 'dedication',
        kicker: 'Dedicatoria · 03',
        title: 'Hasta el próximo año.',
        text: 'Más que un amigo usted es mi hermano de otra madre, a veces no me creo como una casualidad como lo es tener 29 personas de diferencia en la cédula pudo llegar a ser esta amistad de tal magnitud que pareciera que nos conociéramos desde la infancia.\n\nSi tengo que destacar algo este año la verdad es cuando yo más pedía la compañía de alguien eras vos quien estaba ahí de primero, cuando yo faltaba el primero en preguntar por mi eras vos y eso de verdad son detalles que yo valoro mucho de las personas.\n\nAsi como fuiste el primero en muchas cosas también fuiste el primero en darse cuenta de que algo en mi cabeza no estaba bien pero por mi falta de comunicación fue que llegue al punto donde no podía mas y ahora siento que eso pudo haber sido evitado si hubiera dicho que no estaba bien pero ya pasado el momento siento que me hacia falta, me di cuenta de muchas cosas, quienes de verdad fueron capaces de ver lo que pasaba y no tratarlo como simple mariquera.\n\nEste próximo año espero que tengamos muchos más recuerdos, muchas fotos más ya que nos hicieron falta para este rewind pero lo que importa no es lo que se publique sino lo que disfrutamos en familia, ya ustedes no son mis amigos, ustedes ya son familia para mi.\n\nAsi que de verdad gracias por estar presente y hacer de mi año un buen año.\n\nPor un 2027 donde sigamos sin seguir cogiendo cotorra ni miedo.',
        signature: '— Juan'
      }
    ]
  }
];

// ============================================================
// SLIDES DEL RECAP (12 pantallas editoriales)
// ============================================================
const SLIDES = [
  // 01 / 12 · PORTADA
  {
    type: 'intro',
    kicker: 'Edición privada · Vol. I',
    title: '2026',
    subtitle: 'Un archivo sereno con los momentos, las fotos y las palabras que merecen quedarse.',
    buttonLabel: 'Abrir archivo',
    hint: 'Desliza, usa las flechas o toca los botones inferiores',
    accent: '#d4a373'
  },

  // 02 / 12 · ESTADÍSTICAS
  {
    type: 'stats',
    kicker: 'Resumen en números',
    title: 'Un año en movimiento.',
    subtitle: 'Algunas cifras que describen lo que pasó fuera de cámara.',
    duration: 15000,
    accent: '#c9a96e',
    stats: [
      { value: 365, label: 'Días guardados en este archivo' },
      { value: 12, label: 'Meses de aprendizajes' },
      { value: 3, label: 'Elegidos' },
      { value: 100, suffix: '%', label: 'Recuerdos sin filtro' }
    ]
  },

  // 03 / 12 · FOTO INDIVIDUAL
  {
    type: 'media',
    mediaType: 'image',
    src: 'assets/fotos/urbe.jpg',
    position: 'center', // Usa 'top' en retratos para no cortar la cabeza
    kicker: 'Capítulo I',
    date: 'FEBRERO · 2026',
    title: 'El comienzo.',
    caption: 'Una de las primeras fotos del año que todavía me gusta volver a ver.',
    story: 'Comenzando el año.\n\nCon ganas de seguir adelante.',
    dedication: '— Guardado para no olvidar ese día.',
    duration: 16000,
    accent: '#a78bfa'
  },

  // 04 / 12 · COLLAGE DE FOTOS
  {
    type: 'collage',
    kicker: 'Archivo visual · 2026',
    title: 'Pequeños momentos.',
    subtitle: 'Toca cualquier foto para ampliarla y leer su nota.',
    duration: 20000,
    accent: '#e07a5f',
    photos: [
      {
        src: 'assets/fotos/rio2.jpg',
        date: ' · 2026',
        label: 'Parchesito',
        story: 'Una caminata, conectando con la naturaleza.',
        dedication: '',
        position: 'center'
      },
      {
        src: 'assets/fotos/gym.jpg',
        date: ' · 2026',
        label: 'PR',
        story: 'Meditando el tiempo que hiciera falta antes de empezar.'
      },
      {
        src: 'assets/fotos/urbe2.jpg',
        date: ' · 2026',
        label: 'Los 3 de siempre',
        story: ''
      },
      {
        src: 'assets/fotos/yenny2.jpg',
        date: ' · 2026',
        label: 'Gymsis',
        story: ''
      },
      {
        src: 'assets/fotos/yo.jpg',
        date: ' · 2026',
        label: 'Mi pequeño problema',
        story: ''
      },
      {
        src: 'assets/fotos/boxeo.jpg',
        date: ' · 2026',
        label: 'Piel de gallina',
        story: ''
      },
      {
        src: 'assets/fotos/jhoseph.jpg',
        date: ' · 2026',
        label: 'Un duo galactico',
        story: ''
      },
      {
        src: 'assets/fotos/lentes.jpg',
        date: ' · 2026',
        label: 'Quizas?',
        story: ''
      },
      {
        src: 'assets/fotos/atardecer.jpg',
        date: ' · 2026',
        label: 'Luego de un largo día',
        story: ''
      },
      {
        src: 'assets/fotos/comida.jpg',
        date: ' · 2026',
        label: 'Buen trato o trato obligado?',
        story: ''
      },
      {
        src: 'assets/fotos/locura.jpg',
        date: ' · 2026',
        label: '·$·$·$·$·%&%/()=?0987654',
        story: ''
      },
      {
        src: 'assets/fotos/aaaa.jpg',
        date: ' · 2026',
        label: '- . / -.. . -... --- / ..- -. / .... . .-.. .- -.. ---',
        story: ''
      },
      {
        src: 'assets/fotos/salida.jpg',
        date: ' · 2026',
        label: 'Con la fam',
        story: ''
      },
      {
        src: 'assets/fotos/fam.jpg',
        date: ' · 2026',
        label: 'Tijerazo o mango bajito?',
        story: ''
      },
      {
        src: 'assets/fotos/rio3.jpg',
        date: ' · 2026',
        label: 'Flow',
        story: ''
      },
      {
        src: 'assets/fotos/cadabra.jpg',
        date: ' · 2026',
        label: 'Que se repita',
        story: ''
      },
      {
        src: 'assets/fotos/mihermano.jpg',
        date: ' · 2026',
        label: 'Mi hermanazo',
        story: ''
      },
      {
        src: 'assets/fotos/gymfam.jpg',
        date: ' · 2026',
        label: 'Gym fam',
        story: ''
      },
      {
        src: 'assets/fotos/yenny7.jpg',
        date: ' · 2026',
        label: 'No gano el barca pero bueno',
        story: ''
      },
    ]
  },

  // 05 / 12 · VIDEO
  {
    type: 'media',
    mediaType: 'video',
    src: 'assets/videos/pizza.mp4',
    poster: 'assets/fotos/pizza.jpg',
    kicker: 'En movimiento',
    date: ' · 2026',
    title: 'Toco inventar.',
    caption: 'Toca el botón sobre el video si quieres activar su audio original.',
    story: 'Todo paso porque no queriamos arepas y termiamos haciendo pizzas.',
    duration: 18000,
    accent: '#6ee7b7'
  },

  // 06 / 12 · COLLAGE DE VIDEOS
  {
    type: 'video-collage',
    kicker: 'En movimiento · Clips',
    title: 'Momentos en video.',
    subtitle: 'Toca cualquier clip para abrirlo y reproducirlo con audio.',
    duration: 20000,
    accent: '#5eead4',
    videos: [
      {
        src: 'assets/videos/casinolacuento.mp4',
        poster: '', // Opcional: ej. 'assets/fotos/clip-1.jpg'
        date: ' · 2026',
        label: 'Tuve miedo.',
        story: '',
        dedication: '',
        position: 'center'
      },
      {
        src: 'assets/videos/arepas.mp4',
        poster: '',
        date: ' · 2026',
        label: 'Unas arepas un tanto raras.',
        story: '',
        dedication: '',
        position: 'center'
      },
      {
        src: 'assets/videos/curda.mp4',
        poster: '',
        date: ' · 2026',
        label: 'Una botellita?.',
        story: '',
        dedication: '',
        position: 'center'
      },
      {
        src: 'assets/videos/recuperacion.mp4',
        poster: '',
        date: ' · 2026',
        label: 'La bebida me mando a terapias.',
        story: '',
        dedication: '',
        position: 'center'
      },
      {
        src: 'assets/videos/gymvid.mp4',
        poster: '',
        date: ' · 2026',
        label: 'Esa completo las 10 de 15.',
        story: '',
        dedication: '',
        position: 'center'
      },
      {
        src: 'assets/videos/subida.mp4',
        poster: '',
        date: ' · 2026',
        label: 'Parece una "U" al revés.',
        story: '',
        dedication: '',
        position: 'center'
      },
      {
        src: 'assets/videos/navidad.mp4',
        poster: '',
        date: ' · 2026',
        label: 'LLegamos vivos a navidad.',
        story: '',
        dedication: '',
        position: 'center'
      }
    ]
  },

  // 07 / 12 · LÍNEA DE TIEMPO DINÁMICA
  {
    type: 'timeline',
    kicker: 'Cronología',
    title: 'Mes a mes.',
    subtitle: 'Toca un mes o usa las flechas para explorar cada hito.',
    duration: 21000,
    accent: '#d4a373',
    items: [
      { month: 'ENE', date: 'Enero · 2026', tag: 'Inicio', title: 'Nuevo comienzo y un recuerdo que jamas olvidare.*', detail: 'Un año nuevo comenzó, una nueva mentalidad se va forjando, más metas y expectativas que cumplir.', image: '', position: 'center' },
      { month: 'MAR', date: 'Marzo · 2026', tag: 'Regreso', title: 'De regreso con los que me vieron crecer.*', detail: 'Un momento especial con esas personas que estuvieron conmigo desde que era un niño.', image: 'assets/fotos/rio.jpg', position: 'center' },
      { month: 'MAY', date: 'Mayo · 2026', tag: 'Recuerdo', title: 'Para las mujeres mas importantes en mi vida.*', detail: 'Un dia de las madres el cual recordaré por mucho tiempo.', image: 'assets/fotos/flores.jpg', position: 'center' },
      { month: 'JUL', date: 'Julio · 2026', tag: 'Mitad de año', title: 'El mejor momento del año.*', detail: 'Parecia que iba en racha, estaba teniendo el mejor momento del año, hasta que un momento ...', image: '', position: 'center' },
      { month: 'OCT', date: 'Octubre · 2026', tag: 'Momento', title: 'Punto de quiebre.', detail: 'El momento que mi mente no pudo seguir.', image: 'assets/fotos/quiebre.jpg', position: 'center' }, // Pon tu foto ej: 'assets/fotos/octubre.jpg' (usa 'top' si es retrato)
      { month: 'DIC', date: 'Diciembre · 2026', tag: 'Cierre', title: 'Una mente caotica que logró encontrar la paz.', detail: 'Luego de todo lo que pase, la unica manera de resolverlo fue volver a donde todo comenzo, solo bastaron 3 dias para encontrar esa tranquilidad que tanto me caracteriza .', image: '', position: 'center' }
    ]
  },

  // 08 / 12 · ANIMACIÓN PREVIA DE LOS PREMIOS DEL 2026
  {
    type: 'awards-intro',
    kicker: 'Edición especial · 2026',
    title: 'Premios del 2026.',
    subtitle: 'Cuatro categorías elegidas por cuatro personas. Esto fue lo que dijeron.',
    buttonLabel: 'Ver premios',
    duration: 4200,
    accent: '#eab308'
  },

  // 09 / 12 · PREMIOS DEL 2026
  {
    type: 'awards',
    kicker: 'Menciones especiales',
    title: 'Premios del 2026.',
    subtitle: 'Categorías elegidas desde afuera y la razón detrás de cada una.',
    duration: 16000,
    accent: '#eab308',
    awards: [
      {
        badge: '01',
        category: '', // Opcional: si quieres la inicial arriba, ej. 'De: M.'
        winner: '"N" Misterioso',
        reason: 'Por dejar la duda pero no la arrechera." - J.'
      },
      {
        badge: '02',
        category: '',
        winner: 'Mejor amigo',
        reason: 'Por estar siempre dispuesto a ayudarme y a escucharme cuando lo necesito." - Y.'
      },
      {
        badge: '03',
        category: '',
        winner: 'Más sabio',
        reason: '"Por portar la seriedad en los momentos que lo ameritan y enfrascarte en un tema de conversacion y terminas dando consejos de vida." - S.'
      },
      {
        badge: '04',
        category: '',
        winner: 'Más culón',
        reason: '"No hace falta explicación." - R.'
      }
    ]
  },

  // 10 / 12 · CONTRASTE
  {
    type: 'contrast',
    kicker: 'Lo que cambió',
    title: 'Del inicio al cierre.',
    duration: 15000,
    accent: '#7dd3fc',
    items: [
      { before: 'Correr para llegar rápido', after: 'Disfrutar cada pequeño momento' },
      { before: 'Estar ocupado', after: 'Tener tiempo para lo que realmente importa' },
      { before: 'Pensar en el futuro', after: 'Vivir el presente' },
      { before: 'Guardar fotos sin contexto', after: 'Armar este archivo con historia' }
    ]
  },

  // 11 / 12 · MENSAJE
  {
    type: 'message',
    kicker: 'Nota del año',
    title: 'Sin duda alguna la frase que más dije.',
    quote: 'El tiempo de Dios es perfecto.',
    signature: '— Juan',
    duration: 15000,
    accent: '#c4b5fd'
  },

  // 12 / 12 · CIERRE (✦ × 3 abre las 3 cartas secretas)
  {
    type: 'outro',
    kicker: 'Fin del archivo',
    title: 'Gracias por estar.',
    subtitle: 'El 2026 queda guardado aquí. Cuando quieras volver, solo dale replay.',
    replayLabel: 'Volver al inicio',
    accent: '#f0b8c9'
  }
];