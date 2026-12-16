// Genera contenido/2026-W51/plan.json (lunes 14 al domingo 20 de diciembre de 2026).
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';

const OUT = 'contenido/2026-W51/plan.json';
if (existsSync(OUT)) { console.error(`${OUT} ya existe; no se sobrescribe.`); process.exit(1); }

const H = {
  region: ['#RegiónDeCoquimbo', '#Coquimbo', '#LaSerena', '#NorteChico', '#IngenieríaCoquimbo', '#ColegioDeIngenieros', '#Ingeniería', '#Chile'],
  astro: ['#Astronomía', '#ValleDelElqui', '#Vicuña', '#Astroturismo'],
  energia: ['#EnergíaSolar', '#EnergíaRenovable', '#Sostenibilidad'],
  agua: ['#RecursosHídricos', '#Desalación', '#IngenieríaHidráulica', '#Elqui'],
  colegio: ['#ColegioDeIngenieros', '#IngenierosChile', '#Colégiate', '#LaSerena', '#Coquimbo', '#RegiónDeCoquimbo', '#Ingeniería'],
  joven: ['#RecienTitulados', '#IngenieroChileno', '#EmpleoIngeniería', '#DesarrolloProfesional'],
  sismo: ['#IngenieríaSísmica', '#IngenieríaCivil', '#Tsunami', '#Construcción'],
  civil: ['#IngenieríaCivil', '#Estructuras', '#BIM', '#Construcción'],
};
const tags = (...k) => [...new Set(k.flatMap((x) => H[x]))].slice(0, 15);
const cierre = (cta = 'Colégiate en ingenieros.cl', titulo) => ({ plantilla: 'cierre', datos: { cta, ...(titulo ? { titulo } : {}) } });
const P = (fecha, hora, pilar, formato, tema, slides, caption, hashtags, extra = {}) =>
  ({ id: `${fecha}-${hora.replace(':', '')}`, fecha, hora, pilar, formato, tema, slides, caption, hashtags, ...extra });

const posts = [
  // ---------- LUNES 14 ----------
  P('2026-12-14', '09:00', 'educativo', 'post', 'Factor de seguridad',
    [{ plantilla: 'dato', datos: { titulo: 'Toda estructura se diseña con un [[factor de seguridad]]', texto: 'Es el margen entre lo que una estructura resiste y lo que realmente se le exige. Es la forma en que la ingeniería se prepara para lo imprevisto.', nota: 'Diseñar con margen es diseñar con responsabilidad.' } }],
    '🏗️ ¿Por qué un puente no se cae cuando pasa un camión más pesado de lo normal?\n\nPorque se diseña con un factor de seguridad: un margen entre la carga que la estructura puede resistir y la que se espera que soporte.\n\nEs uno de los conceptos más básicos y más importantes de la ingeniería.\n\n¿Te lo enseñaron así en la U? Cuéntanos 👇',
    tags('civil', 'region')),
  P('2026-12-14', '13:00', 'beneficios', 'post', 'Charlas gratuitas',
    [{ plantilla: 'lista', datos: { numero: '3', titulo: 'formas', subtitulo: 'de seguir aprendiendo como socio', items: [{ titulo: 'Charlas gratuitas', texto: 'Eventos técnicos para socios.' }, { titulo: 'Archivo en YouTube', texto: 'Revive las charlas pasadas.' }, { titulo: 'Conecta CI', texto: 'Red profesional del Colegio.' }] } }],
    '📚 La ingeniería no se detiene después del título.\n\nComo socio del Colegio de Ingenieros tienes:\n🎤 Charlas y eventos técnicos gratuitos.\n▶️ Archivo de charlas pasadas en el YouTube del Colegio.\n🤝 Conecta CI, la red profesional del Colegio.\n\n👉 ingenieros.cl/hazte-socio',
    tags('colegio')),
  P('2026-12-14', '18:30', 'region', 'carrusel', 'Gemini Sur',
    [
      { plantilla: 'portada', datos: { etiqueta: 'Cerro Pachón · Región de Coquimbo', titulo: 'Un telescopio con un [[gemelo]] en Hawái', bajada: 'Así funciona Gemini Sur', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: 'Gemini Sur', titulo: 'Un espejo principal de más de [[8 metros]]', texto: 'Gemini Sur está en Cerro Pachón, junto al Observatorio Rubin, y observa el cielo del hemisferio sur.' } },
      { plantilla: 'dato', datos: { etiqueta: 'Su gemelo', titulo: 'Gemini Norte está en [[Mauna Kea]], Hawái', texto: 'Juntos, los dos telescopios pueden observar casi todo el cielo, desde ambos hemisferios.' } },
      { plantilla: 'dato', datos: { etiqueta: 'Ingeniería', titulo: 'Óptica que [[corrige]] la atmósfera', texto: 'Telescopios así requieren estructuras muy estables, control térmico y sistemas que compensan la turbulencia del aire.' } },
      cierre('Síguenos para más ingeniería regional', '¿Sabías que estaba en nuestra región?'),
    ],
    '🔭 En Cerro Pachón, Región de Coquimbo, hay un telescopio que tiene un gemelo al otro lado del planeta.\n\nGemini Sur y Gemini Norte (en Mauna Kea, Hawái) trabajan juntos para observar el cielo de ambos hemisferios, con ingeniería óptica, mecánica y de control de primer nivel.\n\nDesliza 👉 y guarda este post.',
    tags('astro', 'region')),
  P('2026-12-14', '21:00', 'interaccion', 'post', '¿Dónde estudiaste?',
    [{ plantilla: 'pregunta', datos: { etiqueta: 'Preséntate', pregunta: '¿Dónde estudiaste [[ingeniería]]?', opciones: ['Universidad de La Serena', 'Universidad Católica del Norte', 'Otra universidad de la región', 'Fuera de la región'] } }],
    '🎓 Hoy queremos saber de dónde vienes.\n\n¿Dónde estudiaste ingeniería? Responde A, B, C o D y cuéntanos tu carrera.\n\nSi aún estás estudiando, ¡también cuenta! 👇',
    tags('joven', 'colegio')),

  // ---------- MARTES 15 ----------
  P('2026-12-15', '09:00', 'region', 'post', 'Faro Monumental',
    [{ plantilla: 'dato', datos: { etiqueta: 'La Serena', titulo: 'El Faro Monumental: un ícono de la [[ciudad]]', texto: 'Construido a mediados del siglo XX, en el marco del Plan Serena, se transformó en el símbolo de la costa serenense.' } }],
    '🗼 Si piensas en La Serena, seguro piensas en el Faro Monumental.\n\nFue construido a mediados del siglo XX como parte del Plan Serena, que transformó la ciudad con obras urbanas y arquitectura.\n\nUna obra que hoy es identidad regional.\n\n¿Cuál es tu foto favorita del Faro? Etiquétanos 📸',
    tags('region')),
  P('2026-12-15', '13:00', 'carrera', 'post', 'CV de ingeniero',
    [{ plantilla: 'lista', datos: { numero: '3', titulo: 'claves', subtitulo: 'para tu CV de ingeniero/a', items: [{ titulo: 'Resultados, no tareas', texto: 'Cuantifica: plazos, ahorros, metros, toneladas.' }, { titulo: 'Proyectos reales', texto: 'Prácticas, memoria y trabajos aplicados.' }, { titulo: 'Una página clara', texto: 'Lo más relevante arriba y sin adornos.' }] } }],
    '📄 Tu CV es tu primer proyecto de ingeniería: tiene que ser claro, medible y eficiente.\n\n1️⃣ Muestra resultados, no solo tareas.\n2️⃣ Destaca proyectos reales: práctica, memoria, trabajos aplicados.\n3️⃣ Una página, ordenada y sin adornos.\n\nGuarda este post para tu próxima postulación 📌',
    tags('joven')),
  P('2026-12-15', '18:30', 'educativo', 'carrusel', 'Cómo funciona una desaladora',
    [
      { plantilla: 'portada', datos: { etiqueta: 'Agua para el norte', titulo: '¿Cómo se convierte el agua de mar en agua [[potable]]?', bajada: 'La ingeniería de la desalación', swipe: true } },
      { plantilla: 'lista', datos: { numero: '3', titulo: 'etapas', subtitulo: 'de una planta desaladora', items: [{ titulo: 'Captación y filtrado', texto: 'Se toma agua de mar y se retiran sólidos.' }, { titulo: 'Osmosis inversa', texto: 'Membranas separan la sal del agua a alta presión.' }, { titulo: 'Tratamiento final', texto: 'Se ajusta el agua para el consumo.' }] } },
      { plantilla: 'dato', datos: { etiqueta: 'El desafío', titulo: 'Energía y [[medio ambiente]]', texto: 'Desalar requiere mucha energía y un manejo responsable de la salmuera que vuelve al mar. Ahí la ingeniería es clave.' } },
      cierre('Comparte con quien estudia ingeniería'),
    ],
    '💧 En el norte de Chile, el mar también puede ser una fuente de agua.\n\nLas plantas desaladoras captan agua de mar, la filtran y, con osmosis inversa, separan la sal usando membranas a alta presión.\n\nEl gran desafío: hacerlo con eficiencia energética y cuidando el ecosistema marino.\n\nDesliza 👉 y comparte con alguien que estudie ingeniería.',
    tags('agua', 'region')),
  P('2026-12-15', '21:00', 'interaccion', 'post', 'Mito: solo minería',
    [{ plantilla: 'mito', datos: { veredicto: 'MITO', afirmacion: 'En la Región de Coquimbo los ingenieros solo trabajan en [[minería]]', explicacion: 'También hay ingeniería en astronomía, energía, agua y riego, puertos, construcción, agroindustria y servicios públicos.' } }],
    '❌ ¿Mito o realidad? En la Región de Coquimbo, la ingeniería es solo minería.\n\n¡MITO! La minería es muy importante, pero la región también necesita ingeniería en observatorios, energía renovable, agua y riego, construcción, puertos, agroindustria y servicios públicos.\n\n¿En qué área trabajas tú? Cuéntanos 👇',
    tags('region', 'joven')),

  // ---------- MIÉRCOLES 16 ----------
  P('2026-12-16', '09:00', 'comunidad', 'post', 'Minería en Ruta III',
    [{ plantilla: 'dato', datos: { etiqueta: 'Así fue', titulo: 'Seminario [[Minería en Ruta III]]', texto: 'En septiembre de 2025 reunimos a la industria, el turismo y la agricultura para conversar sobre sostenibilidad en la región.' } }],
    '⛏️🌱 Recordamos el seminario Minería en Ruta III.\n\nEn septiembre de 2025, el Consejo Zonal Coquimbo participó en este encuentro que reunió a la industria, el turismo y la agricultura en torno a la sostenibilidad regional.\n\n¿Qué tema te gustaría ver en la próxima edición? 👇',
    tags('colegio')),
  P('2026-12-16', '13:00', 'beneficios', 'post', 'Convenios en educación',
    [{ plantilla: 'dato', datos: { etiqueta: 'Beneficio socios', titulo: 'Descuentos en [[postgrados]] y educación', texto: 'Los socios acceden a convenios en educación y postgrado, además de descuentos en automotoras, telefonía y librerías.', nota: 'Detalle de convenios en ingenieros.cl' } }],
    '🎓 ¿Estás pensando en un magíster o diplomado?\n\nComo socio del Colegio de Ingenieros accedes a convenios en educación y postgrado, más descuentos en automotoras, telefonía, librerías y más.\n\n👉 Revisa los convenios vigentes en ingenieros.cl\n📍 Consejo Zonal Coquimbo · Av. Balmaceda 417, of. 35, La Serena',
    tags('colegio', 'joven')),
  P('2026-12-16', '18:30', 'region', 'carrusel', 'Tsunami 2015 e ingeniería costera',
    [
      { plantilla: 'portada', datos: { etiqueta: 'Coquimbo · 2015', titulo: 'Lo que el tsunami nos [[enseñó]]', bajada: 'Ingeniería para vivir junto al mar', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: '16 de septiembre de 2015', titulo: 'El terremoto de Illapel generó un [[tsunami]]', texto: 'El borde costero de Coquimbo fue uno de los sectores más afectados por las olas.' } },
      { plantilla: 'lista', datos: { numero: '3', titulo: 'frentes', subtitulo: 'de la ingeniería costera', items: [{ titulo: 'Vías de evacuación', texto: 'Rutas claras hacia zonas seguras.' }, { titulo: 'Obras de borde costero', texto: 'Diseño que considera el riesgo de tsunami.' }, { titulo: 'Alerta temprana', texto: 'Monitoreo y comunicación oportuna.' }] } },
      cierre('¿Conoces tu vía de evacuación?', 'Prepararse también es ingeniería'),
    ],
    '🌊 El 16 de septiembre de 2015, el terremoto de Illapel generó un tsunami que golpeó el borde costero de Coquimbo.\n\nDesde entonces, la ingeniería costera, la planificación de vías de evacuación y los sistemas de alerta son parte clave de vivir junto al mar.\n\n¿Conoces tu vía de evacuación? Desliza 👉 y comparte.',
    tags('sismo', 'region')),
  P('2026-12-16', '21:00', 'interaccion', 'post', 'Trivia Rubin',
    [{ plantilla: 'pregunta', datos: { etiqueta: 'Trivia', pregunta: '¿En qué cerro de la región está el Observatorio [[Vera C. Rubin]]?', opciones: ['Cerro Tololo', 'Cerro Pachón', 'Cerro La Silla'] } }],
    '🧠 Trivia de astronomía regional.\n\n¿En qué cerro de la Región de Coquimbo está el Observatorio Vera C. Rubin?\n\nResponde A, B o C. La respuesta está en el primer comentario 😉',
    tags('astro', 'region'), { primerComentario: '✅ Respuesta: B) Cerro Pachón, donde también está el telescopio Gemini Sur.' }),

  // ---------- JUEVES 17 ----------
  P('2026-12-17', '09:00', 'educativo', 'post', 'Magnitud vs intensidad',
    [{ plantilla: 'dato', datos: { titulo: '[[Magnitud]] e intensidad no son lo mismo', texto: 'La magnitud mide la energía liberada por un sismo. La intensidad (escala de Mercalli) mide cómo se sintió y sus efectos en cada lugar.', nota: 'Un mismo sismo: una magnitud, muchas intensidades.' } }],
    '🌎 ¿Magnitud o intensidad? No son lo mismo.\n\n📈 Magnitud: la energía que libera el sismo. Es un solo valor.\n🏠 Intensidad (Mercalli): cómo se sintió y qué efectos tuvo en cada lugar. Cambia según la distancia y el suelo.\n\nGuárdalo para el próximo temblor 📌',
    tags('sismo', 'region')),
  P('2026-12-17', '13:00', 'comunidad', 'post', '17 consejos zonales',
    [{ plantilla: 'cifra', datos: { etiqueta: 'Somos red', cifra: '17', titulo: 'consejos zonales a lo\nlargo de Chile', detalle: 'Uno de ellos es Coquimbo', letraChica: 'El Colegio también tiene 11 consejos de especialidades y más de 15 comisiones.' } }],
    '🇨🇱 El Colegio de Ingenieros de Chile está presente a lo largo del país con 17 consejos zonales.\n\nEl Consejo Zonal Coquimbo representa a la ingeniería de nuestra región y se conecta con 11 consejos de especialidades y más de 15 comisiones a nivel nacional.\n\nSer parte del Colegio es ser parte de una red nacional 🤝',
    tags('colegio')),
  P('2026-12-17', '18:30', 'region', 'carrusel', 'Energía solar en la región',
    [
      { plantilla: 'portada', datos: { etiqueta: 'Región de Coquimbo', titulo: 'El [[sol]] del norte también genera energía', bajada: 'Ingeniería fotovoltaica en nuestra región', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: 'Recurso', titulo: 'Cielos despejados y alta [[radiación]] solar', texto: 'Las mismas condiciones que atraen a los observatorios hacen del norte de Chile un lugar privilegiado para la energía solar.' } },
      { plantilla: 'lista', datos: { numero: '3', titulo: 'desafíos', subtitulo: 'de una planta solar', items: [{ titulo: 'Polvo y limpieza', texto: 'La suciedad reduce la generación.' }, { titulo: 'Almacenamiento', texto: 'Guardar energía para la noche.' }, { titulo: 'Transmisión', texto: 'Llevar la energía a donde se usa.' }] } },
      cierre('Guarda y comparte'),
    ],
    '☀️ Los cielos limpios del norte no solo sirven para mirar estrellas: también generan electricidad.\n\nLa alta radiación solar convierte a la zona en un lugar ideal para plantas fotovoltaicas, con desafíos de ingeniería como la limpieza de paneles, el almacenamiento y la transmisión.\n\nDesliza 👉 y guarda este post.',
    tags('energia', 'region')),
  P('2026-12-17', '21:00', 'carrera', 'post', 'Habilidades blandas',
    [{ plantilla: 'lista', datos: { numero: '3', titulo: 'habilidades', subtitulo: 'que marcan la diferencia', items: [{ titulo: 'Comunicar con claridad', texto: 'Explicar lo técnico a no técnicos.' }, { titulo: 'Trabajo en equipo', texto: 'Proyectos con muchas disciplinas.' }, { titulo: 'Criterio ético', texto: 'Decidir bien cuando nadie mira.' }] } }],
    '🧩 El cálculo te abre la puerta; las habilidades blandas te hacen crecer.\n\n1️⃣ Comunicar con claridad, también a quienes no son ingenieros.\n2️⃣ Trabajar en equipos multidisciplinarios.\n3️⃣ Tener criterio ético en cada decisión.\n\n¿Cuál agregarías tú? 👇',
    tags('joven')),

  // ---------- VIERNES 18 ----------
  P('2026-12-18', '09:00', 'region', 'post', 'Embalse Puclaro',
    [{ plantilla: 'dato', datos: { etiqueta: 'Valle del Elqui', titulo: 'Puclaro: el embalse que [[regula]] el río Elqui', texto: 'Ubicado cerca de Vicuña, almacena agua para el riego del valle y es parte del paisaje del Elqui.' } }],
    '💧 Camino a Vicuña aparece un espejo de agua entre los cerros: el embalse Puclaro.\n\nRegula las aguas del río Elqui y asegura riego para la agricultura del valle. Es ingeniería hidráulica que sostiene la economía local.\n\n¿Lo has visitado? Cuéntanos 👇',
    tags('agua', 'region')),
  P('2026-12-18', '13:00', 'beneficios', 'post', 'Menores de 30',
    [{ plantilla: 'dato', datos: { etiqueta: 'Menores de 30', titulo: 'Colegiarte cuesta [[la mitad]] si tienes menos de 30', texto: 'Los socios menores de 30 años tienen 50% de descuento en la cuota social. Un buen momento para empezar tu red profesional.', nota: 'Postula en ingenieros.cl/hazte-socio' } }],
    '🎓 ¿Menos de 30 años y ya titulado/a en ingeniería?\n\nTu cuota social en el Colegio de Ingenieros tiene un 50% de descuento.\n\nEmpieza a construir tu red profesional, accede a charlas gratuitas y convenios.\n\n👉 ingenieros.cl/hazte-socio\n\nEtiqueta a un compañero de generación 👇',
    tags('colegio', 'joven')),
  P('2026-12-18', '18:30', 'educativo', 'carrusel', 'Qué es BIM',
    [
      { plantilla: 'portada', datos: { etiqueta: 'Construcción digital', titulo: '¿Qué es [[BIM]] y por qué importa?', bajada: 'Building Information Modeling en 3 slides', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: 'Definición', titulo: 'Un modelo digital con [[información]] del proyecto', texto: 'BIM integra el diseño 3D con datos de materiales, costos, plazos y mantención, para todo el ciclo de vida de una obra.' } },
      { plantilla: 'lista', datos: { numero: '3', titulo: 'ventajas', subtitulo: 'de trabajar con BIM', items: [{ titulo: 'Menos errores', texto: 'Detecta interferencias antes de construir.' }, { titulo: 'Mejor coordinación', texto: 'Todas las especialidades en un modelo.' }, { titulo: 'Control de costos', texto: 'Cubicaciones y plazos más precisos.' }] } },
      { plantilla: 'dato', datos: { etiqueta: 'En Chile', titulo: 'Planbim impulsa BIM en el [[sector público]]', texto: 'Es una iniciativa de Corfo para incorporar BIM en proyectos de edificación e infraestructura pública.' } },
      cierre('Guarda este post'),
    ],
    '🏢💻 BIM (Building Information Modeling) está cambiando la forma de diseñar y construir.\n\nEs un modelo digital que integra geometría 3D con información de materiales, costos, plazos y mantención. En Chile, Planbim (Corfo) impulsa su uso en proyectos públicos.\n\nDesliza 👉 ¿Ya trabajas con BIM? Cuéntanos con qué software.',
    tags('civil')),
  P('2026-12-18', '21:00', 'interaccion', 'post', 'Realidad: Chile sísmico',
    [{ plantilla: 'mito', datos: { veredicto: 'REALIDAD', afirmacion: 'Chile es uno de los países más [[sísmicos]] del mundo', explicacion: 'Por eso la ingeniería sísmica chilena es reconocida a nivel internacional.' } }],
    '✅ ¿Mito o realidad? Chile es uno de los países más sísmicos del planeta.\n\n¡REALIDAD! Estamos sobre el encuentro de las placas de Nazca y Sudamericana. Por eso nuestra ingeniería sísmica y nuestras normas de diseño son referentes a nivel mundial.\n\n¿Recuerdas dónde estabas en el último gran sismo? 👇',
    tags('sismo', 'region')),

  // ---------- SÁBADO 19 ----------
  P('2026-12-19', '09:00', 'comunidad', 'post', 'Día Nacional de la Ingeniería',
    [{ plantilla: 'dato', datos: { etiqueta: 'Así fue', titulo: 'Una jornada técnica para el [[Día Nacional]] de la Ingeniería', texto: 'En julio de 2025 el Zonal Coquimbo conmemoró la fecha con una jornada centrada en la minería regional.' } }],
    '🛠️ Recordamos la jornada técnica con la que el Consejo Zonal Coquimbo conmemoró el Día Nacional de la Ingeniería, en julio de 2025.\n\nUn espacio para conversar sobre los desafíos de la minería regional, con colegas de la industria y la academia.\n\n¿Quieres participar en la próxima? Síguenos para enterarte primero 🔔',
    tags('colegio')),
  P('2026-12-19', '13:00', 'carrera', 'post', 'Postgrado',
    [{ plantilla: 'cita', datos: { texto: 'Especializarte también es [[construir]] tu carrera', autor: 'Colegio de Ingenieros', contexto: 'Socios acceden a convenios en educación y postgrado' } }],
    '🎓 Diplomado, magíster o certificación: especializarte abre nuevas puertas en ingeniería.\n\nAntes de elegir, piensa en el área donde quieres crecer y en la demanda de la región.\n\nY recuerda: como socio del Colegio accedes a convenios en educación y postgrado.\n\n¿Qué te gustaría estudiar? 👇',
    tags('joven', 'colegio')),
  P('2026-12-19', '18:30', 'region', 'carrusel', 'Astroturismo',
    [
      { plantilla: 'portada', datos: { etiqueta: 'Valle del Elqui y más', titulo: 'Observatorios [[abiertos]] al público', bajada: 'Astroturismo en la Región de Coquimbo', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: 'Vicuña', titulo: 'Observatorio [[Mamalluca]]', texto: 'Uno de los observatorios turísticos más conocidos del Valle del Elqui.' } },
      { plantilla: 'dato', datos: { etiqueta: 'Andacollo', titulo: 'Observatorio [[Collowara]]', texto: 'Un observatorio turístico en Andacollo, ciudad de tradición minera.' } },
      { plantilla: 'dato', datos: { etiqueta: 'Detrás de todo', titulo: 'Cielos protegidos por [[norma]]', texto: 'Chile regula la contaminación lumínica para proteger la calidad del cielo nocturno del norte.' } },
      cierre('Etiqueta a quien llevarías', '¿Ya tienes panorama para el verano?'),
    ],
    '✨ Panorama de verano: mirar el cielo desde la Región de Coquimbo.\n\nObservatorios turísticos como Mamalluca en Vicuña o Collowara en Andacollo acercan la astronomía a todos. Y detrás hay ingeniería: desde los telescopios hasta las normas que protegen el cielo de la contaminación lumínica.\n\nDesliza 👉 y etiqueta a quien llevarías.',
    tags('astro', 'region')),
  P('2026-12-19', '21:00', 'interaccion', 'post', 'Logro 2026',
    [{ plantilla: 'pregunta', datos: { etiqueta: 'Cierre de año', pregunta: '¿Cuál fue tu mayor [[logro]] profesional de 2026?', cta: 'Compártelo en los comentarios 👇' } }],
    '🏆 Se acaba el 2026 y queremos celebrar contigo.\n\n¿Cuál fue tu mayor logro profesional este año? Un proyecto, un título, un nuevo trabajo, una certificación...\n\nCuéntanos en los comentarios. ¡Las mejores respuestas las compartiremos en historias! 👇',
    tags('colegio', 'joven')),

  // ---------- DOMINGO 20 ----------
  P('2026-12-20', '09:00', 'educativo', 'post', 'Qué es la ingeniería',
    [{ plantilla: 'cita', datos: { texto: 'Ingeniería es usar la ciencia para resolver [[problemas reales]] de las personas', autor: 'Ingeniería que construye país', contexto: 'Colegio de Ingenieros de Chile · Consejo Zonal Coquimbo' } }],
    '💡 ¿Qué es la ingeniería?\n\nEs aplicar la ciencia y la técnica para resolver problemas reales: llevar agua, energía, conectividad, vivienda y seguridad a las personas.\n\nEn la Región de Coquimbo lo vemos todos los días: en observatorios, embalses, minas y parques eólicos.\n\n¿Cómo la definirías tú? 👇',
    tags('region')),
  P('2026-12-20', '13:00', 'region', 'post', 'Cruz del Tercer Milenio',
    [{ plantilla: 'dato', datos: { etiqueta: 'Coquimbo', titulo: 'La Cruz del Tercer Milenio domina la [[bahía]]', texto: 'Ubicada en el cerro El Vigía, es uno de los íconos de Coquimbo y cuenta con miradores en su interior.' } }],
    '✝️🏙️ Desde casi cualquier punto de la bahía se ve la Cruz del Tercer Milenio.\n\nUbicada en el cerro El Vigía, es uno de los íconos de Coquimbo y una estructura que combina diseño, cálculo estructural y turismo.\n\n¿Has subido a sus miradores? 👇',
    tags('region')),
  P('2026-12-20', '18:30', 'beneficios', 'carrusel', 'Cómo colegiarte paso a paso',
    [
      { plantilla: 'portada', datos: { etiqueta: 'Guía rápida', titulo: 'Cómo [[colegiarte]] paso a paso', bajada: 'Toma menos tiempo del que crees', swipe: true } },
      { plantilla: 'lista', datos: { numero: '1', titulo: 'revisa', subtitulo: 'que tu título califique', items: [{ titulo: 'Ingeniería Civil', texto: 'De universidad o academia reconocida.' }, { titulo: 'Ingeniería Comercial', texto: 'También puede colegiarse.' }, { titulo: 'Títulos reconocidos', texto: 'Lista en ingenieros.cl.' }] } },
      { plantilla: 'lista', datos: { numero: '2', titulo: 'prepara', subtitulo: 'tus documentos', items: [{ titulo: 'Certificado de título', texto: 'Copia legible.' }, { titulo: 'Cédula de identidad', texto: 'Por ambos lados.' }, { titulo: 'Si tu carrera no está', texto: 'Malla, plan de estudios y CV.' }] } },
      { plantilla: 'dato', datos: { etiqueta: 'Paso 3', titulo: 'Postula en el [[formulario]] online', texto: 'ingenieros.cl/formulario-postulacion-socio\nSi tienes menos de 30 años, tu cuota tiene 50% de descuento.' } },
      cierre('Escríbenos: coquimbo@ingenieros.cl', '¿Dudas? Te ayudamos'),
    ],
    '📝 ¿Quieres colegiarte y no sabes por dónde empezar? Te lo explicamos en 3 pasos:\n\n1️⃣ Revisa que tu título califique (Ingeniería Civil o Comercial).\n2️⃣ Prepara tu certificado de título y tu cédula.\n3️⃣ Postula en ingenieros.cl/formulario-postulacion-socio\n\n¿Dudas? Escríbenos a coquimbo@ingenieros.cl o visítanos en Av. Balmaceda 417, of. 35, La Serena.',
    tags('colegio', 'joven')),
  P('2026-12-20', '21:00', 'comunidad', 'post', 'Participa en el Zonal',
    [{ plantilla: 'lista', datos: { numero: '3', titulo: 'formas', subtitulo: 'de participar en tu Zonal', items: [{ titulo: 'Síguenos y comparte', texto: 'Así la ingeniería regional llega a más.' }, { titulo: 'Propón una charla', texto: 'coquimbo@ingenieros.cl' }, { titulo: 'Colégiate', texto: 'Suma tu voz a la ingeniería regional.' }] } }],
    '🤝 El Consejo Zonal Coquimbo lo construimos entre todos.\n\n1️⃣ Síguenos y comparte nuestras publicaciones.\n2️⃣ Propón una charla o un tema técnico: coquimbo@ingenieros.cl\n3️⃣ Colégiate y suma tu voz a la ingeniería de la región.\n\n¡Gracias por acompañarnos esta semana! 🙌',
    tags('colegio')),
];

// Historias: 1 por día, pensadas para funcionar también sin sticker.
const story = (fecha, etiqueta, pregunta, cta, sticker) => ({
  id: `${fecha}-1800-h1`, fecha, hora: '18:00', pilar: 'interaccion', formato: 'historia',
  tema: `HISTORIA ${sticker.tipo} - ${sticker.texto}`,
  slides: [{ plantilla: 'pregunta', datos: { etiqueta, pregunta, cta } }],
  caption: `Sticker sugerido (${sticker.tipo}): ${sticker.texto}${sticker.opciones ? ` (${sticker.opciones.join(' / ')})` : ''}${sticker.url ? ` → ${sticker.url}` : ''}`,
  sticker, hashtags: [],
});
const stories = [
  story('2026-12-14', 'Encuesta', '¿Sabías que Gemini Sur tiene un [[gemelo]] en Hawái?', 'Mira el post de hoy 👀', { tipo: 'encuesta', texto: '¿Lo sabías?', opciones: ['Sí', 'No 🤯'] }),
  story('2026-12-15', 'Quiz', '¿Qué tecnología separa la [[sal]] del agua de mar?', 'Respuesta en el post de hoy 💧', { tipo: 'quiz', texto: 'Desalación', opciones: ['Osmosis inversa ✅', 'Destilación solar', 'Imanes'] }),
  story('2026-12-16', 'Pregunta', '¿Conoces tu vía de [[evacuación]] ante tsunami?', 'Revisa el post de hoy 🌊', { tipo: 'encuesta', texto: '¿La conoces?', opciones: ['Sí', 'Tengo que revisarla'] }),
  story('2026-12-17', 'Caja de preguntas', '¿Qué [[charla técnica]] te gustaría en 2027?', 'Escríbenos 👇', { tipo: 'pregunta', texto: 'Tema de charla 2027' }),
  story('2026-12-18', 'Encuesta', '¿Trabajas con [[BIM]]?', 'Vota 👇', { tipo: 'encuesta', texto: '¿Usas BIM?', opciones: ['Sí', 'Quiero aprender'] }),
  story('2026-12-19', 'Menores de 30', '¿Sabías que tu cuota tiene [[50%]] de descuento?', 'Toca el link 👇', { tipo: 'link', texto: 'Colégiate', url: 'https://www.ingenieros.cl/hazte-socio/' }),
  story('2026-12-20', 'Encuesta', '¿Te sirvió el contenido de esta [[semana]]?', 'Vota 👇', { tipo: 'encuesta', texto: '¿Te sirvió?', opciones: ['¡Sí! 🙌', 'Quiero más de…'] }),
];

for (const p of [...posts, ...stories]) { p.estado = 'borrador'; p.primerComentario ??= null; }
mkdirSync('contenido/2026-W51', { recursive: true });
writeFileSync(OUT, JSON.stringify({ semana: '2026-W51', estado: 'borrador', horarios: ['09:00', '13:00', '18:30', '21:00'], posts: [...posts, ...stories] }, null, 2));
console.log(`OK: ${posts.length} posts + ${stories.length} historias -> ${OUT}`);
