// Genera contenido/2026-W50/plan.json (8 al 13 de diciembre de 2026). Ejecutar una vez.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';

const OUT = 'contenido/2026-W50/plan.json';
if (existsSync(OUT)) { console.error(`${OUT} ya existe; no se sobrescribe.`); process.exit(1); }

const H = {
  region: ['#RegiónDeCoquimbo', '#Coquimbo', '#LaSerena', '#NorteChico', '#IngenieríaCoquimbo', '#ColegioDeIngenieros', '#Ingeniería', '#Chile'],
  astro: ['#Astronomía', '#ValleDelElqui', '#Vicuña', '#CielosDeChile'],
  energia: ['#EnergíaRenovable', '#EnergíaEólica', '#Sostenibilidad'],
  mineria: ['#Minería', '#Cobre', '#IngenieríaEnMinas', '#Choapa'],
  agua: ['#RecursosHídricos', '#Limarí', '#Ovalle', '#IngenieríaHidráulica'],
  colegio: ['#ColegioDeIngenieros', '#IngenierosChile', '#Colégiate', '#LaSerena', '#Coquimbo', '#RegiónDeCoquimbo', '#Ingeniería'],
  joven: ['#RecienTitulados', '#IngenieroChileno', '#EmpleoIngeniería', '#DesarrolloProfesional'],
  sismo: ['#IngenieríaSísmica', '#IngenieríaCivil', '#Illapel', '#Construcción'],
};
const tags = (...k) => [...new Set(k.flatMap((x) => H[x]))].slice(0, 15);

const cierre = (cta = 'Colégiate en ingenieros.cl') => ({ plantilla: 'cierre', datos: { cta } });

const posts = [
  // ---------- MARTES 8 ----------
  {
    id: '2026-12-08-1830', fecha: '2026-12-08', hora: '18:30', pilar: 'region', formato: 'carrusel',
    tema: 'Coquimbo, capital de la astronomía',
    slides: [
      { plantilla: 'portada', datos: { etiqueta: 'Región de Coquimbo', titulo: 'Bajo el cielo más [[observado]] del planeta', bajada: 'La ingeniería detrás de los observatorios de nuestra región', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: 'Cerro Tololo', titulo: 'Uno de los primeros observatorios [[internacionales]] de Chile', texto: 'Está en la comuna de Vicuña y lleva más de medio siglo observando el cielo del hemisferio sur.' } },
      { plantilla: 'dato', datos: { etiqueta: 'La Silla', titulo: 'Telescopios de la [[ESO]] en plena región', texto: 'El Observatorio La Silla, en el límite sur de Atacama con Coquimbo, es uno de los grandes centros astronómicos de Europa en Chile.' } },
      { plantilla: 'dato', datos: { etiqueta: 'Cerro Pachón', titulo: 'Aquí está la cámara digital [[más grande]] de la astronomía', texto: 'El Observatorio Vera C. Rubin usa una cámara de 3.200 megapíxeles para fotografiar todo el cielo austral.' } },
      cierre('Síguenos para más ingeniería regional'),
    ],
    caption: '🔭 La Región de Coquimbo es una de las capitales mundiales de la astronomía.\n\nCielos limpios, secos y oscuros, más mucha ingeniería: estructuras de precisión, óptica, energía, caminos de alta montaña y sistemas de datos que procesan millones de imágenes.\n\nDesliza y conoce tres de los observatorios que tenemos en casa 👉\n\n¿Has visitado alguno? Cuéntanos en los comentarios.',
    hashtags: tags('astro', 'region'),
  },
  {
    id: '2026-12-08-2100', fecha: '2026-12-08', hora: '21:00', pilar: 'interaccion', formato: 'post',
    tema: 'Mito: colegiatura obligatoria',
    slides: [{ plantilla: 'mito', datos: { veredicto: 'MITO', afirmacion: 'En Chile es [[obligatorio]] estar colegiado para ejercer la ingeniería', explicacion: 'Desde 1981 la colegiatura es voluntaria. Colegiarse es una decisión de compromiso con la ética y la excelencia profesional.' } }],
    caption: '❌ ¿Mito o realidad? Para ejercer como ingeniero en Chile hay que estar colegiado.\n\nEs MITO: desde 1981 la afiliación a los colegios profesionales es voluntaria.\n\nEntonces, ¿por qué colegiarse? Por la red de colegas, las charlas y seminarios, los convenios y, sobre todo, por respaldar una ingeniería con ética y excelencia técnica.\n\n¿Lo sabías? Responde con un 🙋 si te sorprendió.',
    hashtags: tags('colegio', 'joven'),
  },

  // ---------- MIÉRCOLES 9 ----------
  {
    id: '2026-12-09-0900', fecha: '2026-12-09', hora: '09:00', pilar: 'educativo', formato: 'post',
    tema: 'Día de la Ingeniería Eléctrica',
    slides: [{ plantilla: 'cita', datos: { texto: 'Hoy celebramos a quienes llevan la [[energía]] a cada rincón de Chile', autor: '9 de diciembre', contexto: 'Día de la Ingeniería Eléctrica' } }],
    caption: '⚡ ¡Feliz Día de la Ingeniería Eléctrica!\n\nGeneración, transmisión, distribución, automatización y energías renovables: detrás de cada interruptor que encendemos hay ingenieras e ingenieros eléctricos.\n\nEtiqueta a un colega eléctrico y salúdalo hoy 👇',
    hashtags: tags('energia', 'colegio'),
  },
  {
    id: '2026-12-09-1300', fecha: '2026-12-09', hora: '13:00', pilar: 'beneficios', formato: 'post',
    tema: '50% menores de 30',
    slides: [{ plantilla: 'cifra', datos: { etiqueta: 'Menores de 30', cifra: '50%', titulo: 'de descuento en\ntu cuota social', detalle: 'Colégiate en ingenieros.cl', letraChica: 'Beneficio para socios menores de 30 años. Requisitos en ingenieros.cl/hazte-socio' } }],
    caption: '🎓 ¿Tienes menos de 30 años y eres ingeniero/a?\n\nColegiarte tiene un 50% de descuento en la cuota social.\n\nEmpieza tu carrera con red de contactos, charlas gratuitas y convenios en postgrados.\n\n👉 Postula en ingenieros.cl/hazte-socio\n📍 Consejo Zonal Coquimbo · Av. Balmaceda 417, of. 35, La Serena',
    hashtags: tags('colegio', 'joven'),
  },
  {
    id: '2026-12-09-1830', fecha: '2026-12-09', hora: '18:30', pilar: 'region', formato: 'carrusel',
    tema: 'Energía eólica en la región',
    slides: [
      { plantilla: 'portada', datos: { etiqueta: 'Región de Coquimbo', titulo: 'El viento también es [[ingeniería]]', bajada: 'Nuestra región es territorio de energía renovable', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: 'Costa de Choapa y Limarí', titulo: 'Parques eólicos como [[Canela]], Totoral y Monte Redondo', texto: 'La costa de la región tiene vientos constantes que se transforman en electricidad para el sistema nacional.' } },
      { plantilla: 'lista', datos: { numero: '3', titulo: 'especialidades', subtitulo: 'detrás de un parque eólico', items: [{ titulo: 'Ingeniería Eléctrica', texto: 'Conexión a la red y subestaciones.' }, { titulo: 'Ingeniería Civil', texto: 'Fundaciones y caminos para aerogeneradores.' }, { titulo: 'Ingeniería Mecánica', texto: 'Turbinas, mantención y confiabilidad.' }] } },
      cierre('Guarda este post'),
    ],
    caption: '🌬️ En la costa de la Región de Coquimbo el viento trabaja.\n\nParques eólicos como Canela, Totoral y Monte Redondo convierten la brisa del Pacífico en energía limpia, y detrás de cada uno hay equipos de ingeniería eléctrica, civil y mecánica.\n\nDesliza 👉 y guarda este post para compartirlo con quien estudia ingeniería.',
    hashtags: tags('energia', 'region'),
  },
  {
    id: '2026-12-09-2100', fecha: '2026-12-09', hora: '21:00', pilar: 'interaccion', formato: 'post',
    tema: '¿Qué especialidad estudiaste?',
    slides: [{ plantilla: 'pregunta', datos: { etiqueta: 'Preséntate', pregunta: '¿Qué [[especialidad]] de ingeniería estudiaste?', opciones: ['Civil / Obras civiles', 'Industrial', 'Eléctrica o Electrónica', 'Minas, Química u otra'] } }],
    caption: '👷 Queremos conocerte.\n\n¿Qué especialidad de ingeniería estudiaste? Responde con la letra (A, B, C o D) y dinos dónde trabajas o estudias en la región.\n\nAsí armamos contenido pensado para ti.',
    hashtags: tags('colegio', 'joven'),
  },

  // ---------- JUEVES 10 ----------
  {
    id: '2026-12-10-0900', fecha: '2026-12-10', hora: '09:00', pilar: 'comunidad', formato: 'carrusel',
    tema: 'Directiva del Zonal',
    slides: [
      { plantilla: 'portada', datos: { etiqueta: 'Consejo Zonal Coquimbo', titulo: 'Conoce a tu [[directiva]] regional', bajada: 'Las personas que representan a la ingeniería en la región', swipe: true } },
      { plantilla: 'lista', datos: { titulo: 'Directiva', subtitulo: 'Consejo Zonal Coquimbo', items: [{ titulo: 'Raúl Vergara Contreras', texto: 'Presidente' }, { titulo: 'Yerko Aguilera Carvajal', texto: 'Vicepresidente' }, { titulo: 'Jennifer Gómez Rojas', texto: 'Tesorera' }] } },
      { plantilla: 'lista', datos: { titulo: 'Directiva', subtitulo: 'Consejo Zonal Coquimbo', items: [{ titulo: 'Amadeo Monsalve Bustamante', texto: 'Secretario' }, { titulo: 'Jessica Garrido Miranda', texto: 'Consejera' }] } },
      cierre('Escríbenos: coquimbo@ingenieros.cl'),
    ],
    caption: '🤝 Conoce a la directiva del Consejo Zonal Coquimbo del Colegio de Ingenieros de Chile.\n\nRepresentan a la ingeniería de la región ante autoridades, universidades e industria, y organizan las charlas y encuentros técnicos del Zonal.\n\n📩 coquimbo@ingenieros.cl\n📍 Av. Balmaceda 417, of. 35, La Serena',
    hashtags: tags('colegio'),
  },
  {
    id: '2026-12-10-1300', fecha: '2026-12-10', hora: '13:00', pilar: 'educativo', formato: 'post',
    tema: 'Norma sísmica NCh433',
    slides: [{ plantilla: 'dato', datos: { titulo: 'Chile diseña sus edificios con una [[norma sísmica]] propia', texto: 'La NCh433 define cómo deben diseñarse los edificios para resistir terremotos. Es una de las razones por las que nuestras estructuras responden bien ante sismos.', nota: 'Ingeniería que protege vidas.' } }],
    caption: '🏢 ¿Sabías que Chile tiene su propia norma de diseño sísmico de edificios?\n\nLa NCh433 establece cómo calcular y diseñar las estructuras para que resistan los movimientos de un país como el nuestro.\n\nCada terremoto también deja lecciones que la ingeniería chilena incorpora para seguir mejorando.\n\n¿Quieres que expliquemos más normas técnicas? Escríbenos “sí” 👇',
    hashtags: tags('sismo', 'region'),
  },
  {
    id: '2026-12-10-1830', fecha: '2026-12-10', hora: '18:30', pilar: 'interaccion', formato: 'post',
    tema: 'Trivia terremoto Illapel',
    slides: [{ plantilla: 'pregunta', datos: { etiqueta: 'Trivia', pregunta: '¿En qué año fue el terremoto de [[Illapel]] de magnitud 8,3?', opciones: ['2010', '2015', '2019'] } }],
    caption: '🧠 Trivia regional.\n\n¿En qué año fue el terremoto de Illapel, de magnitud 8,3, que afectó a la Región de Coquimbo?\n\nResponde A, B o C en los comentarios. La respuesta está en el primer comentario, ¡pero no hagas trampa! 😉',
    primerComentario: '✅ Respuesta: B) 2015. Fue el 16 de septiembre de 2015, y la ingeniería sísmica chilena volvió a mostrar su valor.',
    hashtags: tags('sismo', 'region'),
  },
  {
    id: '2026-12-10-2100', fecha: '2026-12-10', hora: '21:00', pilar: 'carrera', formato: 'post',
    tema: 'Tips recién titulados',
    slides: [{ plantilla: 'lista', datos: { numero: '3', titulo: 'tips', subtitulo: 'si te acabas de titular', items: [{ titulo: 'Actualiza tu LinkedIn', texto: 'Proyectos, prácticas y habilidades.' }, { titulo: 'Construye tu red', texto: 'Charlas y seminarios abren puertas.' }, { titulo: 'Colégiate', texto: '50% de descuento si tienes menos de 30.' }] } }],
    caption: '🎓 ¿Te titulaste hace poco? Tres consejos para partir con todo:\n\n1️⃣ Actualiza tu LinkedIn con proyectos y prácticas.\n2️⃣ Ve a charlas y seminarios técnicos: ahí está tu próxima oportunidad.\n3️⃣ Colégiate: si tienes menos de 30, la cuota tiene 50% de descuento.\n\nEtiqueta a ese amigo o amiga que se tituló este año 🎉',
    hashtags: tags('joven', 'colegio'),
  },

  // ---------- VIERNES 11 ----------
  {
    id: '2026-12-11-0900', fecha: '2026-12-11', hora: '09:00', pilar: 'region', formato: 'post',
    tema: 'Embalse La Paloma',
    slides: [{ plantilla: 'dato', datos: { etiqueta: 'Valle del Limarí', titulo: 'La Paloma: uno de los [[embalses]] más grandes de Chile', texto: 'Está cerca de Monte Patria y es clave para el riego del Limarí. Es ingeniería hidráulica al servicio de la agricultura regional.' } }],
    caption: '💧 En una región donde el agua vale oro, la ingeniería hidráulica es protagonista.\n\nEl embalse La Paloma, en el Valle del Limarí, es uno de los más grandes de Chile y sostiene buena parte del riego agrícola de la provincia.\n\n¿Qué otra obra hidráulica de la región quieres que mostremos? 👇',
    hashtags: tags('agua', 'region'),
  },
  {
    id: '2026-12-11-1300', fecha: '2026-12-11', hora: '13:00', pilar: 'beneficios', formato: 'post',
    tema: '3 razones para colegiarte',
    slides: [{ plantilla: 'lista', datos: { numero: '3', titulo: 'razones', subtitulo: 'para colegiarte', items: [{ titulo: 'Red profesional', texto: 'Conecta CI y colegas de toda la región.' }, { titulo: 'Charlas gratuitas', texto: 'Seminarios y eventos técnicos para socios.' }, { titulo: 'Convenios', texto: 'Postgrados, automotoras, telefonía y más.' }] } }],
    caption: '📌 3 razones para colegiarte en el Colegio de Ingenieros:\n\n🤝 Red profesional con colegas de todo Chile y de la región.\n🎤 Charlas y eventos técnicos gratuitos.\n🏷️ Convenios en postgrados, automotoras, telefonía y más.\n\n👉 ingenieros.cl/hazte-socio\n📍 Consejo Zonal Coquimbo · Av. Balmaceda 417, of. 35, La Serena',
    hashtags: tags('colegio'),
  },
  {
    id: '2026-12-11-1830', fecha: '2026-12-11', hora: '18:30', pilar: 'region', formato: 'carrusel',
    tema: 'Minería en la región',
    slides: [
      { plantilla: 'portada', datos: { etiqueta: 'Región de Coquimbo', titulo: 'Tres faenas que mueven la [[economía]] regional', bajada: 'Minería e ingeniería de clase mundial', swipe: true } },
      { plantilla: 'dato', datos: { etiqueta: 'Salamanca · Choapa', titulo: 'Los Pelambres, uno de los grandes yacimientos de [[cobre]] de Chile', texto: 'Una operación de gran escala que exige ingeniería en minas, metalurgia, hidráulica y gestión ambiental.' } },
      { plantilla: 'dato', datos: { etiqueta: 'Andacollo', titulo: 'Una ciudad con siglos de [[tradición]] minera', texto: 'Andacollo pasó del oro histórico a la gran minería del cobre, y hoy es parte de la identidad minera de la región.' } },
      { plantilla: 'dato', datos: { etiqueta: 'La Serena', titulo: 'El Romeral: [[hierro]] a pasos de la ciudad', texto: 'Una mina de hierro cercana a La Serena, con décadas de operación y ligada a la industria del acero.' } },
      cierre('Comparte con un colega minero'),
    ],
    caption: '⛏️ La minería es parte de nuestra identidad regional.\n\nDesde el cobre de Los Pelambres en Salamanca, pasando por la tradición de Andacollo, hasta el hierro de El Romeral en La Serena, la ingeniería hace posible operar con seguridad, eficiencia y responsabilidad ambiental.\n\nDesliza 👉 y etiqueta a alguien que trabaje en minería.',
    hashtags: tags('mineria', 'region'),
  },
  {
    id: '2026-12-11-2100', fecha: '2026-12-11', hora: '21:00', pilar: 'interaccion', formato: 'post',
    tema: 'Realidad: ingenieros comerciales',
    slides: [{ plantilla: 'mito', datos: { veredicto: 'REALIDAD', afirmacion: 'Los ingenieros [[comerciales]] también pueden colegiarse', explicacion: 'El Colegio acepta títulos de Ingeniería Civil y de Ingeniería Comercial de universidades reconocidas.' } }],
    caption: '✅ ¿Mito o realidad? Los ingenieros comerciales también pueden ser parte del Colegio de Ingenieros.\n\n¡Es REALIDAD! El Colegio recibe a titulados de Ingeniería Civil y de Ingeniería Comercial de universidades reconocidas.\n\nRevisa si tu título califica en ingenieros.cl/titulos-reconocidos\n\nComparte con un ingeniero comercial 👇',
    hashtags: tags('colegio', 'joven'),
  },

  // ---------- SÁBADO 12 ----------
  {
    id: '2026-12-12-0900', fecha: '2026-12-12', hora: '09:00', pilar: 'comunidad', formato: 'post',
    tema: 'Dónde estamos',
    slides: [{ plantilla: 'dato', datos: { etiqueta: '¿Dónde estamos?', titulo: 'Tu Colegio de Ingenieros está en [[La Serena]]', texto: 'Av. Balmaceda 417, oficina 35\nTeléfono: +56 51 221 4625\ncoquimbo@ingenieros.cl' } }],
    caption: '📍 El Consejo Zonal Coquimbo del Colegio de Ingenieros te espera en La Serena.\n\nAv. Balmaceda 417, oficina 35\n☎️ +56 51 221 4625\n📩 coquimbo@ingenieros.cl\n\nEscríbenos si quieres colegiarte, proponer una charla o sumarte a nuestras actividades.\n\nGuarda este post para tenerlo a mano 📌',
    hashtags: tags('colegio'),
  },
  {
    id: '2026-12-12-1300', fecha: '2026-12-12', hora: '13:00', pilar: 'educativo', formato: 'post',
    tema: 'Fundación 1958',
    slides: [{ plantilla: 'cifra', datos: { etiqueta: 'Nuestra historia', cifra: '1958', titulo: 'año en que nació el\nColegio de Ingenieros', detalle: 'Ingeniería que construye país', letraChica: 'Más de 3.000 socios activos, 17 consejos zonales y 11 consejos de especialidades.' } }],
    caption: '🏛️ Desde 1958 el Colegio de Ingenieros de Chile promueve la excelencia técnica, el desarrollo sostenible y la ética profesional.\n\nHoy reúne a más de 3.000 socios activos en 17 consejos zonales y 11 consejos de especialidades, entre ellos el Consejo Zonal Coquimbo.\n\nIngeniería que construye país 🇨🇱',
    hashtags: tags('colegio'),
  },
  {
    id: '2026-12-12-1830', fecha: '2026-12-12', hora: '18:30', pilar: 'region', formato: 'carrusel',
    tema: 'Observatorio Rubin',
    slides: [
      { plantilla: 'portada', datos: { etiqueta: 'Cerro Pachón · Región de Coquimbo', titulo: 'La cámara que [[fotografía]] el universo', bajada: 'Observatorio Vera C. Rubin', swipe: true } },
      { plantilla: 'cifra', datos: { etiqueta: 'Megapíxeles', cifra: '3.200', titulo: 'tiene la cámara\ndel Observatorio Rubin', detalle: 'La cámara digital más grande construida para la astronomía' } },
      { plantilla: 'dato', datos: { etiqueta: 'El desafío', titulo: 'Una [[película]] del cielo austral', texto: 'Rubin fotografiará el cielo visible una y otra vez durante años para detectar asteroides, supernovas y cambios en el universo.' } },
      { plantilla: 'dato', datos: { etiqueta: 'Ingeniería', titulo: 'Detrás hay ingeniería de [[precisión]]', texto: 'Óptica, estructuras que se mueven con rapidez y precisión, refrigeración de la cámara y redes que transportan enormes volúmenes de datos.' } },
      cierre('Comparte este orgullo regional'),
    ],
    caption: '📸 En Cerro Pachón, en plena Región de Coquimbo, funciona la cámara digital más grande construida para la astronomía: 3.200 megapíxeles.\n\nEl Observatorio Vera C. Rubin fotografiará el cielo austral durante años, y detrás hay ingeniería óptica, mecánica, eléctrica e informática de primer nivel.\n\nDesliza 👉 y comparte este orgullo regional.',
    hashtags: tags('astro', 'region'),
  },
  {
    id: '2026-12-12-2100', fecha: '2026-12-12', hora: '21:00', pilar: 'interaccion', formato: 'post',
    tema: 'Obra favorita de la región',
    slides: [{ plantilla: 'pregunta', datos: { etiqueta: 'Tu opinión', pregunta: '¿Qué ingeniería de la región te da más [[orgullo]]?', opciones: ['Observatorios', 'Embalses y riego', 'Minería', 'Energía renovable'] } }],
    caption: '🏆 Queremos saber tu opinión.\n\n¿Qué ingeniería de la Región de Coquimbo te da más orgullo?\n\nA) Observatorios\nB) Embalses y riego\nC) Minería\nD) Energía renovable\n\nVota en los comentarios: la más votada tendrá un carrusel especial 👇',
    hashtags: tags('region'),
  },

  // ---------- DOMINGO 13 ----------
  {
    id: '2026-12-13-0900', fecha: '2026-12-13', hora: '09:00', pilar: 'carrera', formato: 'post',
    tema: 'Ética profesional',
    slides: [{ plantilla: 'cita', datos: { texto: 'La excelencia técnica sin [[ética]] no construye país', autor: 'Colegio de Ingenieros de Chile', contexto: 'Excelencia técnica, desarrollo sostenible y ética profesional' } }],
    caption: '⚖️ La ingeniería toma decisiones que afectan la seguridad, el medio ambiente y la vida de las personas.\n\nPor eso, en el Colegio de Ingenieros creemos que la excelencia técnica siempre debe ir de la mano con la ética profesional.\n\n¿Estás de acuerdo? Déjanos tu comentario 👇',
    hashtags: tags('colegio', 'joven'),
  },
  {
    id: '2026-12-13-1300', fecha: '2026-12-13', hora: '13:00', pilar: 'comunidad', formato: 'post',
    tema: 'Alianza ULS',
    slides: [{ plantilla: 'dato', datos: { etiqueta: 'Alianza', titulo: 'Colegio de Ingenieros y [[Universidad de La Serena]] trabajan juntos', texto: 'Avanzamos en una alianza estratégica para acercar la formación universitaria al mundo profesional de la región.' } }],
    caption: '🎓🤝 El Colegio de Ingenieros y la Universidad de La Serena avanzan en una alianza estratégica.\n\nEl objetivo es acercar a estudiantes y titulados al ejercicio profesional, con más vinculación, actividades técnicas y redes en la Región de Coquimbo.\n\n¿Estudias en la ULS? Etiqueta a tus compañeros 👇',
    hashtags: tags('colegio', 'joven'),
  },
  {
    id: '2026-12-13-1830', fecha: '2026-12-13', hora: '18:30', pilar: 'beneficios', formato: 'post',
    tema: 'Beneficios poco conocidos',
    slides: [{ plantilla: 'lista', datos: { numero: '3', titulo: 'beneficios', subtitulo: 'que quizás no conocías', items: [{ titulo: 'Correo @ingenieros.cl', texto: 'Para socios activos.' }, { titulo: 'Seguro de vida colectivo', texto: 'Beneficio por fallecimiento con cuotas al día.' }, { titulo: 'Newsletter semanal', texto: 'Novedades y actividades del Colegio.' }] } }],
    caption: '💡 Ser socio del Colegio de Ingenieros trae beneficios que pocos conocen:\n\n📧 Correo @ingenieros.cl para socios activos.\n🛡️ Beneficio por fallecimiento: seguro de vida colectivo para un beneficiario, con las cuotas al día.\n📰 Newsletter semanal con novedades y actividades.\n\n👉 ingenieros.cl/hazte-socio',
    hashtags: tags('colegio'),
  },
  {
    id: '2026-12-13-2100', fecha: '2026-12-13', hora: '21:00', pilar: 'interaccion', formato: 'post',
    tema: 'Caja de ideas',
    slides: [{ plantilla: 'pregunta', datos: { etiqueta: 'Tu idea', pregunta: '¿Qué tema de ingeniería quieres que [[expliquemos]]?', cta: 'Déjalo en los comentarios 👇' } }],
    caption: '💬 Cerramos la semana preguntándote a ti.\n\n¿Qué tema de ingeniería de la Región de Coquimbo quieres que expliquemos? Normas, obras, energía, agua, minería, carrera profesional... ¡lo que quieras!\n\nLos mejores temas serán parte de nuestro contenido de la próxima semana.',
    hashtags: tags('region'),
  },
];

// Historias: 1 imagen por día + repost manual del post del día.
const story = (fecha, pregunta, etiqueta, cta, sticker) => ({
  id: `${fecha}-1800-h1`, fecha, hora: '18:00', pilar: 'interaccion', formato: 'historia',
  slides: [{ plantilla: 'pregunta', datos: { etiqueta, pregunta, cta } }],
  caption: `Subir manualmente. Sticker: ${sticker.tipo}: ${sticker.texto}${sticker.opciones ? ` (${sticker.opciones.join(' / ')})` : ''}${sticker.url ? ` → ${sticker.url}` : ''}`,
  sticker, hashtags: [],
});
const stories = [
  story('2026-12-08', '¿Estás [[colegiado/a]]?', 'Encuesta', 'Vota aquí 👇', { tipo: 'encuesta', texto: '¿Estás colegiado/a?', opciones: ['Sí 🙌', 'Todavía no'] }),
  story('2026-12-09', '¿Qué fuente de [[energía]] crecerá más en la región?', 'Encuesta', 'Vota aquí 👇', { tipo: 'encuesta', texto: '¿Cuál crecerá más?', opciones: ['Solar ☀️', 'Eólica 🌬️'] }),
  story('2026-12-10', 'Pregúntale a la [[directiva]] del Zonal', 'Caja de preguntas', 'Escribe tu pregunta 👇', { tipo: 'pregunta', texto: '¿Qué le preguntarías al Colegio?' }),
  story('2026-12-11', '¿Cobre, hierro u oro? ¿Qué se extrae en [[El Romeral]]?', 'Quiz', 'Responde 👇', { tipo: 'quiz', texto: 'El Romeral extrae…', opciones: ['Cobre', 'Hierro ✅', 'Oro'] }),
  story('2026-12-12', '¿Ya tienes tu cuota con [[50%]] de descuento?', 'Menores de 30', 'Toca el link 👇', { tipo: 'link', texto: 'Colégiate', url: 'https://www.ingenieros.cl/hazte-socio/' }),
  story('2026-12-13', '¿Cuál fue tu post [[favorito]] de la semana?', 'Encuesta', 'Vota aquí 👇', { tipo: 'encuesta', texto: 'Favorito', opciones: ['Astronomía 🔭', 'Minería ⛏️'] }),
];

for (const p of [...posts, ...stories]) { p.estado = 'borrador'; p.primerComentario ??= null; }
mkdirSync('contenido/2026-W50', { recursive: true });
writeFileSync(OUT, JSON.stringify({ semana: '2026-W50', estado: 'borrador', horarios: ['09:00', '13:00', '18:30', '21:00'], posts: [...posts, ...stories] }, null, 2));
console.log(`OK: ${posts.length} posts + ${stories.length} historias -> ${OUT}`);
