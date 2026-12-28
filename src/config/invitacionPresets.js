// Medidas fijas oficiales para Estado de WhatsApp (1080 x 1920 px - 9:16)
export const INVITACION_LAYOUT = {
  width: 1080,
  height: 1920,
  zones: {
    safeTop: { y: 0, h: 140, label: 'MARGEN SUPERIOR WHATSAPP (0 - 140px)' },
    arte: { x: 120, y: 140, w: 840, h: 520, label: 'ZONA 1: ARTE / NIÑO JESÚS / ESCUDO (140 - 660px)' },
    titulo: { x: 90, y: 685, w: 900, h: 170, label: 'ZONA 2: TÍTULO INSTITUCIONAL (685 - 855px)' },
    invitado: { x: 100, y: 885, w: 880, h: 170, label: 'ZONA 3: NOMBRE DEL INVITADO (885 - 1055px)' },
    mensaje: { x: 100, y: 1085, w: 880, h: 240, label: 'ZONA 4: MENSAJE DE INVITACIÓN (1085 - 1325px)' },
    pasaje: { x: 110, y: 1355, w: 860, h: 190, label: 'ZONA 5: PASAJE DE FE (1355 - 1545px)' },
    pie: { x: 90, y: 1575, w: 900, h: 190, label: 'ZONA 6: FECHAS, LOCAL Y LINK WEB (1575 - 1765px)' },
    safeBottom: { y: 1765, h: 155, label: 'MARGEN INFERIOR WHATSAPP (1765 - 1920px)' },
  },
};

export const MENSAJES_INVITACION = [
  'Te invitamos de corazón a acompañarnos del 05 al 09 de enero de 2027 para celebrar juntos nuestra fe, danza y devoción al Niño Jesús "Rey Burguitos".',
  'Con inmensa alegría te abrimos las puertas de nuestra tradición huanuqueña. Acompáñanos del 05 al 09 de enero de 2027 en cada adoración y pasacalle.',
  'El compás del cotón y la campanilla anuncia nuestra gran fiesta. Ven con tu familia del 05 al 09 de enero de 2027 a venerar al Niño Jesús "Rey Burguitos".',
  'La fe se vive mejor en familia y entre amigos. Te esperamos del 05 al 09 de enero de 2027 para compartir cinco días de tradición y hermandad.',
  'Será un honor contar con tu presencia del 05 al 09 de enero de 2027. Acompaña a nuestra cuadrilla en misas, adoraciones y nuestra gran despedida.',
  'La tradición de los Negritos de Huánuco nos reúne una vez más. Ven del 05 al 09 de enero de 2027 a rendir homenaje con todo el corazón.',
  'Cada paso de baile es una oración de gratitud. Te invitamos a celebrar junto a nosotros del 05 al 09 de enero de 2027 nuestra Festividad Patronal.',
  'Ven a sentir la elegancia de nuestra danza y la bendición del Rey Burguitos. ¡Te esperamos del 05 al 09 de enero de 2027 en Huánuco!',
];

// Reflexiones originales inspiradas en pasajes bíblicos sobre fe, danza, alegría y hermandad
export const PASAJES_FE = [
  {
    ref: 'Inspirado en Salmos 150:4',
    texto: 'Alabemos al Señor con danza, música y un corazón agradecido en cada paso de nuestra vida.',
  },
  {
    ref: 'Inspirado en Lucas 2:10-14',
    texto: 'La llegada del Niño Jesús ilumina los hogares con paz y regala una alegría inmensa a todo el pueblo.',
  },
  {
    ref: 'Inspirado en Salmos 100:2',
    texto: 'Sirvamos a Dios con gozo sincero y acerquémonos a su altar entre cantos de fe y gratitud.',
  },
  {
    ref: 'Inspirado en Mateo 18:20',
    texto: 'Donde nos reunimos con devoción en su nombre, la presencia del Señor nos acompaña y bendice.',
  },
  {
    ref: 'Inspirado en Filipenses 4:4',
    texto: 'Mantengamos siempre vivo el gozo en el Señor, compartiendo esperanza y hermandad con todos.',
  },
  {
    ref: 'Inspirado en Colosenses 3:17',
    texto: 'Que cada danza, oración y encuentro familiar sea ofrecido con amor y agradecimiento a Dios.',
  },
  {
    ref: 'Inspirado en Salmos 149:3',
    texto: 'Celebremos su santo nombre con bailes tradicionales y melodías nacidas desde el alma.',
  },
  {
    ref: 'Inspirado en Salmos 133:1',
    texto: 'Qué bendición tan grande es compartir unidos como hermanos en armonía, fe y tradición.',
  },
];

export const PLANTILLAS_WHATSAPP = [
  (ctx) =>
    '✨ *INVITACIÓN OFICIAL ' + ctx.anio + '* ✨\n' +
    '*' + ctx.cuadrilla + '*\n\n' +
    'Estimado(a) *' + ctx.invitado + '*:\n' +
    ctx.mensaje + '\n\n' +
    '📖 _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\n\n' +
    '🗓️ *Fechas:* ' + ctx.fecha + '\n' +
    '📍 *Local:* ' + ctx.local + '\n\n' +
    '🌐 Mira el Programa Oficial y crea tu propia invitación aquí:\n' +
    ctx.webUrl,

  (ctx) =>
    '🎺👑 *¡VIVE LA FESTIVIDAD ' + ctx.anio + ' CON NOSOTROS!* 👑🎺\n\n' +
    'Hola *' + ctx.invitado + '*, ' + ctx.mensaje + '\n\n' +
    '🙏 _"' + ctx.pasajeTexto + '"_ — ' + ctx.pasajeRef + '\n\n' +
    '📅 *Del 05 al 09 de enero ' + ctx.anio + '* | ' + ctx.cuadrilla + '\n' +
    '📲 Ingresa al portal oficial para ver horarios y personalizar tu tarjeta:\n' +
    ctx.webUrl,

  (ctx) =>
    '💜💛 *' + ctx.cuadrilla + '* 💛💜\n' +
    'Con mucho cariño para *' + ctx.invitado + '*:\n\n' +
    ctx.mensaje + '\n\n' +
    '✨ _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\n\n' +
    '📍 Punto de encuentro: ' + ctx.local + '\n' +
    '🔗 Entra a nuestra web, revisa los recorridos y arma tu invitación para tus Estados:\n' +
    ctx.webUrl,

  (ctx) =>
    '🕊️ *EN HONOR AL NIÑO JESÚS "REY BURGUITOS"* 🕊️\n\n' +
    'Para *' + ctx.invitado + '*:\n' +
    ctx.mensaje + '\n\n' +
    '🌟 _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\n\n' +
    '📆 *' + ctx.fecha + '*\n' +
    '👉 Crea y comparte tu invitación oficial desde nuestro portal:\n' +
    ctx.webUrl,
];

export function pickRandomIndex(length, excludeIdx = -1) {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === excludeIdx) {
    next = (next + 1) % length;
  }
  return next;
}
