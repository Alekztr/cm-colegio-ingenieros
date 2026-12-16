// Propuesta de 20 publicaciones para que la directiva del Colegio las apruebe o rechace.
// Uso: node scripts/plan-escuela.mjs  ->  propuestas/escuela/plan.json
// Queda FUERA de contenido/ a propósito: no entra al sync de carpetas ni a la programación en Socialync.
import { writeFileSync, mkdirSync } from 'node:fs';

const H = ['#ColegioDeIngenieros', '#IngenierosChile', '#Ingeniería', '#RegiónDeCoquimbo', '#LaSerena', '#Coquimbo'];
const tags = (...x) => [...H, ...x];
const s = (plantilla, tema, datos) => ({ plantilla, ...(tema ? { tema } : {}), datos });

const posts = [
  // ---------------- POSTS DE UNA IMAGEN ----------------
  {
    n: 1, formato: 'post', pilar: 'comunidad', tema: 'Minería en Ruta III',
    objetivo: 'Mostrar que el Zonal participa en las conversaciones importantes de la región.',
    slides: [s('split', 'azul', { etiqueta: 'Así fue · 2025', marca: '2025', titulo: 'Minería en [[Ruta III]]', texto: 'Un encuentro sobre **sostenibilidad** entre la minería, el turismo y la agricultura de la región.', nota: 'El Consejo Zonal Coquimbo fue parte de la conversación.' })],
    caption: '⛏️🌱 Recordamos el seminario Minería en Ruta III.\n\nEn septiembre de 2025, el Consejo Zonal Coquimbo participó en este encuentro que reunió a la industria, el turismo y la agricultura en torno a la sostenibilidad regional.\n\n¿Qué tema te gustaría ver en una próxima edición? Cuéntanos 👇',
    hashtags: tags('#Minería', '#Sostenibilidad'),
  },
  {
    n: 2, formato: 'post', pilar: 'comunidad', tema: 'Un Colegio presente en todo Chile',
    objetivo: 'Mostrar el tamaño de la red nacional a la que se suma quien se colegia.',
    slides: [s('grilla', 'blanco', { etiqueta: 'Somos red', titulo: 'Un Colegio presente en [[todo Chile]]', cifras: [{ n: '17', t: 'consejos zonales.\nUno de ellos es Coquimbo.' }, { n: '11', t: 'consejos de especialidades' }, { n: '+15', t: 'comisiones de trabajo' }], nota: 'Fuente: ingenieros.cl' })],
    caption: '🇨🇱 El Colegio de Ingenieros de Chile está presente a lo largo del país con 17 consejos zonales.\n\nEl Consejo Zonal Coquimbo representa a la ingeniería de nuestra región y trabaja junto a 11 consejos de especialidades y más de 15 comisiones.\n\nSer parte del Colegio es ser parte de una red nacional 🤝 Síguenos para conocerla.',
    hashtags: tags('#RedProfesional'),
  },
  {
    n: 3, formato: 'post', pilar: 'carrera', tema: 'Habilidades blandas',
    objetivo: 'Dar valor a ingenieros jóvenes y generar comentarios.',
    slides: [s('check', 'crema', { etiqueta: 'Carrera', titulo: '3 habilidades que te hacen [[crecer]]', items: [{ titulo: 'Comunicar con claridad', texto: 'Explicar lo técnico a quienes no son ingenieros.' }, { titulo: 'Trabajar en equipo', texto: 'Los proyectos reúnen a muchas disciplinas.' }, { titulo: 'Tener criterio ético', texto: 'Decidir bien, también cuando nadie mira.' }], nota: '¿Cuál agregarías tú?' })],
    caption: '🧩 El cálculo te abre la puerta; las habilidades blandas te hacen crecer.\n\n1️⃣ Comunicar con claridad, también a quienes no son ingenieros.\n2️⃣ Trabajar en equipos multidisciplinarios.\n3️⃣ Tener criterio ético en cada decisión.\n\n¿Cuál agregarías tú? Etiqueta a un colega 👇',
    hashtags: tags('#JóvenesIngenieros', '#Empleabilidad'),
  },
  {
    n: 4, formato: 'post', pilar: 'region', tema: 'Embalse Puclaro',
    objetivo: 'Orgullo regional: obras de ingeniería que la gente conoce.',
    slides: [s('dato', 'celeste', { etiqueta: 'Valle del Elqui', titulo: 'Puclaro, el embalse que [[regula]] el río Elqui', texto: 'Está cerca de Vicuña y guarda agua para el riego de la agricultura del valle.', nota: 'Ingeniería hidráulica que sostiene la economía local.' })],
    caption: '💧 Camino a Vicuña aparece un espejo de agua entre los cerros: el embalse Puclaro.\n\nRegula las aguas del río Elqui y asegura riego para la agricultura del valle. Es ingeniería hidráulica que sostiene la economía local.\n\n¿Lo has visitado? Cuéntanos 👇',
    hashtags: tags('#ValleDelElqui', '#Agua', '#Vicuña'),
  },
  {
    n: 5, formato: 'post', pilar: 'beneficios', tema: '50% para menores de 30',
    objetivo: 'Convertir: invitar a ingenieros jóvenes a colegiarse.',
    slides: [s('cifra', null, { etiqueta: 'Menores de 30', cifra: '50%', titulo: 'de descuento en tu\ncuota social', detalle: 'Colegiarte cuesta la mitad', letraChica: 'Requisitos y postulación en ingenieros.cl/hazte-socio' })],
    caption: '🎓 ¿Tienes menos de 30 años y ya te titulaste de ingeniero/a?\n\nTu cuota social en el Colegio de Ingenieros tiene un 50% de descuento. Empieza a construir tu red profesional y accede a charlas gratuitas y convenios.\n\n👉 ingenieros.cl/hazte-socio\nEtiqueta a un compañero de generación 👇',
    hashtags: tags('#Colégiate', '#JóvenesIngenieros'),
  },
  {
    n: 6, formato: 'post', pilar: 'interaccion', tema: 'Realidad: Chile sísmico',
    objetivo: 'Interacción rápida con un dato que todos reconocen.',
    slides: [s('mito', 'blanco', { veredicto: 'REALIDAD', afirmacion: 'Chile es uno de los países más [[sísmicos]] del mundo', explicacion: 'Por eso la ingeniería sísmica chilena es reconocida a nivel internacional.' })],
    caption: '✅ ¿Mito o realidad? Chile es uno de los países más sísmicos del planeta.\n\n¡REALIDAD! Estamos sobre el encuentro de las placas de Nazca y Sudamericana. Por eso nuestra ingeniería sísmica y nuestras normas de diseño son referentes en el mundo.\n\n¿Recuerdas dónde estabas en el último gran sismo? 👇',
    hashtags: tags('#IngenieríaSísmica', '#MitoORealidad'),
  },
  {
    n: 7, formato: 'post', pilar: 'interaccion', tema: 'Trivia: Observatorio Rubin',
    objetivo: 'Generar comentarios con una trivia regional.',
    slides: [s('pregunta', 'degradado', { etiqueta: 'Trivia', pregunta: '¿En qué cerro de la región está el Observatorio [[Vera C. Rubin]]?', opciones: ['Cerro Tololo', 'Cerro Pachón', 'Cerro La Silla'] })],
    caption: '🧠 Trivia de astronomía regional.\n\n¿En qué cerro de la Región de Coquimbo está el Observatorio Vera C. Rubin?\n\nResponde A, B o C. La respuesta va en el primer comentario 😉',
    primerComentario: 'Respuesta: B, Cerro Pachón 🔭',
    hashtags: tags('#Astronomía', '#Trivia'),
  },
  {
    n: 8, formato: 'post', pilar: 'educativo', tema: '¿Qué es la ingeniería?',
    objetivo: 'Pieza de marca, fácil de compartir.',
    slides: [s('cita', 'rojo', { texto: 'Ingeniería es usar la ciencia para resolver [[problemas reales]] de las personas', autor: 'Ingeniería que construye país', contexto: 'Colegio de Ingenieros de Chile · Consejo Zonal Coquimbo' })],
    caption: '💡 ¿Qué es la ingeniería?\n\nEs aplicar la ciencia y la técnica para resolver problemas reales: llevar agua, energía, conectividad, vivienda y seguridad a las personas.\n\nEn la Región de Coquimbo la vemos todos los días, en observatorios, embalses, minas y parques eólicos.\n\n¿Cómo la definirías tú? 👇',
    hashtags: tags('#IngenieríaQueConstruyePaís'),
  },

  // ---------------- CARRUSELES ----------------
  {
    n: 9, formato: 'carrusel', pilar: 'region', tema: 'Lo que el tsunami de 2015 nos enseñó',
    objetivo: 'Contenido útil y regional que se guarda y se comparte.',
    slides: [
      s('portada', 'eventos', { etiqueta: 'Coquimbo · 2015', titulo: 'Lo que el tsunami nos [[enseñó]]', bajada: 'Ingeniería para vivir junto al mar', swipe: true }),
      s('dato', null, { etiqueta: '16 de septiembre de 2015', icono: '!', titulo: 'El terremoto de Illapel generó un [[tsunami]]', texto: 'El borde costero de Coquimbo fue uno de los sectores más afectados por las olas.' }),
      s('pasos', 'blanco', { etiqueta: 'Ingeniería costera', titulo: '3 frentes para [[prepararnos]]', pasos: [{ titulo: 'Vías de evacuación', texto: 'Rutas claras y señalizadas hacia zonas seguras.' }, { titulo: 'Obras de borde costero', texto: 'Diseño que considera el riesgo de tsunami.' }, { titulo: 'Alerta temprana', texto: 'Monitoreo y comunicación oportuna.' }] }),
      s('cierre', 'marino', { titulo: 'Prepararse también es ingeniería', cta: '¿Conoces tu vía de evacuación?' }),
    ],
    caption: '🌊 El 16 de septiembre de 2015, el terremoto de Illapel generó un tsunami que golpeó el borde costero de Coquimbo.\n\nDesde entonces, la ingeniería costera, las vías de evacuación y los sistemas de alerta son clave para vivir junto al mar.\n\n¿Conoces tu vía de evacuación? Desliza 👉 y comparte.',
    hashtags: tags('#Tsunami', '#IngenieríaCostera'),
  },
  {
    n: 10, formato: 'carrusel', pilar: 'region', tema: 'Energía solar en la región',
    objetivo: 'Mostrar la ingeniería energética del norte.',
    slides: [
      s('portada', 'crema', { etiqueta: 'Región de Coquimbo', titulo: 'El [[sol]] del norte también genera energía', bajada: 'Ingeniería fotovoltaica en nuestra región', swipe: true }),
      s('split', 'rojo', { etiqueta: 'El recurso', marca: 'SOL', titulo: 'Cielos limpios, alta [[radiación]]', texto: 'Las mismas condiciones que atraen a los **observatorios** hacen del norte un lugar privilegiado para la energía solar.' }),
      s('lista', null, { numero: '3', titulo: 'desafíos', subtitulo: 'de una planta solar', items: [{ titulo: 'Polvo y limpieza', texto: 'La suciedad reduce la generación.' }, { titulo: 'Almacenamiento', texto: 'Guardar energía para la noche.' }, { titulo: 'Transmisión', texto: 'Llevar la energía a donde se usa.' }] }),
      s('cierre', 'eventos', { cta: 'Guarda y comparte' }),
    ],
    caption: '☀️ Los cielos limpios del norte no solo sirven para mirar estrellas: también generan electricidad.\n\nLa alta radiación solar hace de la zona un lugar ideal para plantas fotovoltaicas, con desafíos de ingeniería como la limpieza de paneles, el almacenamiento y la transmisión.\n\nDesliza 👉 y guarda este post.',
    hashtags: tags('#EnergíaSolar', '#EnergíasRenovables'),
  },
  {
    n: 11, formato: 'carrusel', pilar: 'educativo', tema: '¿Qué es BIM?',
    objetivo: 'Explicar una herramienta actual de la profesión.',
    slides: [
      s('portada', 'azul', { etiqueta: 'Construcción digital', titulo: '¿Qué es [[BIM]] y por qué importa?', bajada: 'Building Information Modeling', swipe: true }),
      s('dato', 'celeste', { etiqueta: 'Definición', titulo: 'Un modelo digital con [[información]]', texto: 'BIM une el diseño 3D con datos de materiales, costos, plazos y mantención durante toda la vida de una obra.' }),
      s('check', 'blanco', { etiqueta: 'Ventajas', titulo: 'Por qué usar [[BIM]]', items: [{ titulo: 'Menos errores', texto: 'Detecta interferencias antes de construir.' }, { titulo: 'Mejor coordinación', texto: 'Todas las especialidades en un modelo.' }, { titulo: 'Control de costos', texto: 'Cubicaciones y plazos más precisos.' }] }),
      s('split', 'degradado', { etiqueta: 'En Chile', marca: 'BIM', titulo: '[[Planbim]] en el sector público', texto: 'Es una iniciativa de **Corfo** para incorporar BIM en proyectos de edificación e infraestructura pública.' }),
      s('cierre', null, { cta: 'Guarda este post' }),
    ],
    caption: '🏢💻 BIM (Building Information Modeling) está cambiando la forma de diseñar y construir.\n\nEs un modelo digital que integra geometría 3D con información de materiales, costos, plazos y mantención. En Chile, Planbim (Corfo) impulsa su uso en proyectos públicos.\n\nDesliza 👉 ¿Ya trabajas con BIM? Cuéntanos con qué software.',
    hashtags: tags('#BIM', '#Construcción'),
  },
  {
    n: 12, formato: 'carrusel', pilar: 'region', tema: 'Astroturismo en la región',
    objetivo: 'Panorama de verano con ingeniería detrás; muy compartible.',
    slides: [
      s('portada', 'degradado', { etiqueta: 'Valle del Elqui y más', titulo: 'Observatorios [[abiertos]] al público', bajada: 'Astroturismo en la Región de Coquimbo', swipe: true }),
      s('pasos', 'marino', { etiqueta: 'Para visitar', titulo: 'Dos observatorios [[turísticos]]', pasos: [{ titulo: 'Mamalluca, en Vicuña', texto: 'Uno de los observatorios turísticos más conocidos del Valle del Elqui.' }, { titulo: 'Collowara, en Andacollo', texto: 'Un observatorio turístico en una ciudad de tradición minera.' }] }),
      s('split', 'eventos', { etiqueta: 'Detrás de todo', marca: '★', titulo: 'Cielos protegidos por [[norma]]', texto: 'Chile regula la **contaminación lumínica** para cuidar la calidad del cielo nocturno del norte.' }),
      s('cierre', 'celeste', { titulo: '¿Ya tienes panorama para el verano?', cta: 'Etiqueta a quien llevarías' }),
    ],
    caption: '✨ Panorama de verano: mirar el cielo desde la Región de Coquimbo.\n\nObservatorios turísticos como Mamalluca, en Vicuña, o Collowara, en Andacollo, acercan la astronomía a todos. Y detrás hay ingeniería: desde los telescopios hasta las normas que protegen el cielo de la contaminación lumínica.\n\nDesliza 👉 y etiqueta a quien llevarías.',
    hashtags: tags('#Astroturismo', '#ValleDelElqui', '#Astronomía'),
  },
  {
    n: 13, formato: 'carrusel', pilar: 'beneficios', tema: 'Cómo colegiarte paso a paso',
    objetivo: 'Quitar dudas y llevar a la postulación.',
    slides: [
      s('portada', 'rojo', { etiqueta: 'Guía rápida', titulo: 'Cómo [[colegiarte]] paso a paso', bajada: 'Toma menos tiempo del que crees', swipe: true }),
      s('pasos', 'blanco', { etiqueta: 'En 3 pasos', titulo: 'Tu camino al [[Colegio]]', pasos: [{ titulo: 'Revisa tu título', texto: 'Ingeniería Civil o Comercial, de una universidad o academia reconocida.' }, { titulo: 'Prepara tus documentos', texto: 'Certificado de título y cédula de identidad.' }, { titulo: 'Postula en línea', texto: 'ingenieros.cl/formulario-postulacion-socio' }] }),
      s('check', 'crema', { etiqueta: 'Paso 2', titulo: 'Lo que necesitas [[tener a mano]]', items: [{ titulo: 'Certificado de título', texto: 'Copia legible.' }, { titulo: 'Cédula de identidad', texto: 'Por ambos lados.' }, { titulo: 'Si tu carrera no está en la lista', texto: 'Suma malla, plan de estudios y CV.' }] }),
      s('dato', 'eventos', { etiqueta: 'Paso 3', icono: '3', titulo: 'Postula en el [[formulario]] online', texto: 'ingenieros.cl/formulario-postulacion-socio\nSi tienes menos de 30 años, tu cuota tiene 50% de descuento.' }),
      s('cierre', 'marino', { titulo: '¿Dudas? Te ayudamos', cta: 'coquimbo@ingenieros.cl' }),
    ],
    caption: '📝 ¿Quieres colegiarte y no sabes por dónde empezar? Te lo explicamos en 3 pasos:\n\n1️⃣ Revisa que tu título califique (Ingeniería Civil o Comercial).\n2️⃣ Prepara tu certificado de título y tu cédula.\n3️⃣ Postula en ingenieros.cl/formulario-postulacion-socio\n\n¿Dudas? Escríbenos a coquimbo@ingenieros.cl o visítanos en Av. Balmaceda 417, of. 35, La Serena.',
    hashtags: tags('#Colégiate'),
  },
  {
    n: 14, formato: 'carrusel', pilar: 'educativo', tema: 'Magnitud vs. intensidad',
    objetivo: 'Explicar un concepto que se confunde en cada temblor.',
    slides: [
      s('portada', 'marino', { etiqueta: 'Sismos', titulo: '¿Magnitud o [[intensidad]]?', bajada: 'No son lo mismo. Te lo explicamos.', swipe: true }),
      s('versus', 'blanco', { etiqueta: 'La diferencia', titulo: 'Dos formas de medir un [[sismo]]', izq: { etiqueta: 'Magnitud', titulo: 'La energía', texto: 'Mide la energía que libera el sismo. Es un solo valor.' }, der: { etiqueta: 'Intensidad', titulo: 'Los efectos', texto: 'Mide cómo se sintió en cada lugar (escala de Mercalli).' }, nota: 'Cambia según la distancia y el tipo de suelo.' }),
      s('dato', null, { etiqueta: 'Para recordar', icono: '1', titulo: 'Un sismo: [[una magnitud]], muchas intensidades', texto: 'El mismo temblor se siente distinto en La Serena, Ovalle o Illapel.' }),
      s('cierre', null, { cta: 'Guárdalo para el próximo temblor' }),
    ],
    caption: '🌎 ¿Magnitud o intensidad? No son lo mismo.\n\n📈 Magnitud: la energía que libera el sismo. Es un solo valor.\n🏠 Intensidad (Mercalli): cómo se sintió y qué efectos tuvo en cada lugar. Cambia según la distancia y el suelo.\n\nDesliza 👉 y guárdalo para el próximo temblor 📌',
    hashtags: tags('#Sismos', '#IngenieríaSísmica'),
  },

  // ---------------- HISTORIAS ----------------
  {
    n: 15, formato: 'historia', pilar: 'interaccion', tema: 'Encuesta: vía de evacuación',
    objetivo: 'Acompañar el carrusel del tsunami y sumar respuestas.',
    slides: [s('sticker', 'eventos', { etiqueta: 'Encuesta', titulo: '¿Conoces tu vía de [[evacuación]] ante tsunami?', tipo: 'encuesta', opciones: ['Sí, la conozco', 'Tengo que revisarla'], cta: 'Revisa el post de hoy 🌊' })],
    caption: 'Sticker de encuesta: «¿La conoces?» → Sí, la conozco / Tengo que revisarla.',
    hashtags: [],
  },
  {
    n: 16, formato: 'historia', pilar: 'comunidad', tema: 'Caja de preguntas: charlas 2027',
    objetivo: 'Saber qué charlas quiere la comunidad.',
    slides: [s('sticker', 'rojo', { etiqueta: 'Tu opinión', titulo: '¿Qué [[charla técnica]] te gustaría en 2027?', tipo: 'pregunta', cajaTitulo: 'Tema de charla 2027', cta: 'Las ideas llegan directo al Zonal' })],
    caption: 'Sticker de pregunta: «Tema de charla 2027».',
    hashtags: [],
  },
  {
    n: 17, formato: 'historia', pilar: 'interaccion', tema: 'Encuesta: ¿usas BIM?',
    objetivo: 'Acompañar el carrusel de BIM.',
    slides: [s('sticker', 'celeste', { etiqueta: 'Encuesta', titulo: '¿Trabajas con [[BIM]]?', tipo: 'encuesta', opciones: ['Sí, a diario', 'Quiero aprender'], cta: 'Vota y mira el post de hoy' })],
    caption: 'Sticker de encuesta: «¿Usas BIM?» → Sí, a diario / Quiero aprender.',
    hashtags: [],
  },
  {
    n: 18, formato: 'historia', pilar: 'beneficios', tema: 'Link: colégiate',
    objetivo: 'Llevar tráfico directo a la página de postulación.',
    slides: [s('sticker', 'crema', { etiqueta: 'Menores de 30', titulo: 'Tu cuota tiene [[50%]] de descuento', texto: 'Si tienes menos de 30 años, colegiarte cuesta la mitad.', tipo: 'link', link: 'ingenieros.cl/hazte-socio', cta: 'Toca el link 👆' })],
    caption: 'Sticker de link: «Colégiate» → https://www.ingenieros.cl/hazte-socio/',
    hashtags: [],
  },
  {
    n: 19, formato: 'historia', pilar: 'interaccion', tema: 'Quiz: Observatorio Rubin',
    objetivo: 'Interacción rápida con tema regional.',
    slides: [s('sticker', 'degradado', { etiqueta: 'Quiz', titulo: '¿En qué cerro está el Observatorio [[Rubin]]?', tipo: 'quiz', opciones: ['Cerro Tololo', 'Cerro Pachón', 'Cerro La Silla'], cta: 'Vota y descubre la respuesta' })],
    caption: 'Sticker de quiz: «¿En qué cerro está el Rubin?» → Tololo / Pachón (correcta) / La Silla.',
    hashtags: [],
  },
  {
    n: 20, formato: 'historia', pilar: 'comunidad', tema: 'Caja de preguntas: tu logro 2026',
    objetivo: 'Cerrar el año con la comunidad y reunir historias para compartir.',
    slides: [s('sticker', 'blanco', { etiqueta: 'Cierre de año', titulo: '¿Cuál fue tu mayor [[logro]] profesional de 2026?', tipo: 'pregunta', cajaTitulo: 'Mi logro de 2026', cta: 'Compartiremos algunas respuestas' })],
    caption: 'Sticker de pregunta: «Mi logro de 2026». Las mejores respuestas se comparten en historias.',
    hashtags: [],
  },
];

const plan = {
  semana: 'Propuesta para la directiva',
  estado: 'propuesta',
  posts: posts.map((p) => ({
    id: String(p.n).padStart(2, '0'),
    fecha: '2026-12-14', hora: 'por definir',
    estado: 'propuesta', primerComentario: null, ...p,
  })),
};
mkdirSync('propuestas/escuela', { recursive: true });
writeFileSync('propuestas/escuela/plan.json', JSON.stringify(plan, null, 2));
console.log(`propuestas/escuela/plan.json: ${plan.posts.length} publicaciones`);
