// Coordenadas calibradas al píxel sobre el arte 1080 x 1920 px
export const INVITACION_LAYOUT = {
  width: 1080,
  height: 1920,
  zones: {
    // Arriba de la cinta morada (entre "FESTIVIDAD 2027" y el borde dorado superior de la cinta)
    devocion: {
      x: 160,
      y: 896,
      w: 760,
      h: 48,
      baselineY: 932,
      label: 'ZONA 1A: "Con especial devoción para:" (arriba de la cinta)',
    },
    // Interior exacto de la cinta morada (solo el nombre, centrado y grande)
    cintaNombre: {
      x: 120,
      y: 956,
      w: 840,
      h: 78,
      centerY: 997,
      label: 'ZONA 1B: NOMBRE EN CINTA MORADA (956 - 1034px)',
    },
    // Espacio libre debajo de la cinta y arriba del separador dorado
    mensaje: {
      x: 105,
      y: 1068,
      w: 870,
      h: 232,
      label: 'ZONA 2: MENSAJE DE INVITACIÓN (1068 - 1300px)',
    },
    // Espacio libre debajo del separador dorado y arriba de las fechas del diseño
    pasaje: {
      x: 105,
      y: 1380,
      w: 870,
      h: 174,
      label: 'ZONA 3: MENSAJE BÍBLICO / FE (1380 - 1554px)',
    },
  },
};

export const MENSAJES_INVITACION = [
  'Te invitamos de corazón a acompañarnos en nuestra festividad para celebrar juntos nuestra fe, danza y devoción al Niño Jesús "Rey Burguitos".',
  'Con inmensa alegría te abrimos las puertas de nuestra tradición huanuqueña. Acompáñanos con tu familia en cada misa, adoración y pasacalle.',
  'El compás del cotón y la campanilla anuncia nuestra gran fiesta. Ven a compartir cinco días de tradición, hermandad y veneración al Niño Jesús.',
  'La fe se vive mejor en familia y entre amigos. Será un honor contar con tu presencia en cada jornada de nuestra festividad patronal.',
  'Cada paso de baile es una oración de gratitud. Te esperamos con mucho cariño para rendir homenaje juntos al Niño Jesús "Rey Burguitos".',
  'La tradición de los Negritos de Huánuco nos reúne una vez más. Ven a disfrutar la elegancia de nuestra danza y el abrazo de nuestra cofradía.',
  'Te extendemos esta invitación especial para compartir nuestra devoción, alegría y las bendiciones de nuestra gran fiesta tradicional.',
  'Ven a sentir el orgullo de nuestra cultura y la bendición del Rey Burguitos. ¡Tu presencia hará aún más especial nuestra festividad!',
];

export const PASAJES_FE = [
  {
    ref: 'Salmos 150:4',
    texto: 'Alabemos al Señor con danza, música y un corazón agradecido en cada paso.',
  },
  {
    ref: 'Lucas 2:10-14',
    texto: 'La llegada del Niño Jesús ilumina los hogares con paz y regala alegría a todo el pueblo.',
  },
  {
    ref: 'Salmos 100:2',
    texto: 'Sirvamos a Dios con gozo sincero y acerquémonos a su altar con cantos de gratitud.',
  },
  {
    ref: 'Mateo 18:20',
    texto: 'Donde nos reunimos con devoción en su nombre, la presencia del Señor nos bendice.',
  },
  {
    ref: 'Filipenses 4:4',
    texto: 'Mantengamos siempre vivo el gozo en el Señor, compartiendo esperanza y hermandad.',
  },
  {
    ref: 'Colosenses 3:17',
    texto: 'Que cada danza, oración y encuentro familiar sea ofrecido con amor a Dios.',
  },
  {
    ref: 'Salmos 149:3',
    texto: 'Celebremos su santo nombre con bailes tradicionales y melodías nacidas del alma.',
  },
  {
    ref: 'Salmos 133:1',
    texto: 'Qué bendición tan grande es compartir unidos como hermanos en armonía y fe.',
  },
];

export const PLANTILLAS_WHATSAPP = [
  (ctx) =>
    '✨ *INVITACIÓN OFICIAL ' + ctx.anio + '* ✨\n' +
    '*' + ctx.cuadrilla + '*\n\n' +
    'Con especial devoción para *' + ctx.invitado + '*:\n' +
    ctx.mensaje + '\n\n' +
    '📖 _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\n\n' +
    '🗓️ *Del 05 al 09 de enero de ' + ctx.anio + '*\n' +
    '📍 ' + ctx.local + '\n\n' +
    '🌐 Mira el Programa Oficial y crea tu propia invitación aquí:\n' +
    ctx.webUrl,

  (ctx) =>
    '🎺👑 *¡VIVE LA FESTIVIDAD ' + ctx.anio + ' CON NOSOTROS!* 👑🎺\n\n' +
    'Para *' + ctx.invitado + '*, ' + ctx.mensaje + '\n\n' +
    '🙏 _"' + ctx.pasajeTexto + '"_ — ' + ctx.pasajeRef + '\n\n' +
    '📅 *Del 05 al 09 de enero ' + ctx.anio + '* | ' + ctx.cuadrilla + '\n' +
    '📲 Ingresa al portal oficial para ver horarios y crear tu tarjeta:\n' +
    ctx.webUrl,

  (ctx) =>
    '💜💛 *' + ctx.cuadrilla + '* 💛💜\n' +
    'Con especial devoción para *' + ctx.invitado + '*:\n\n' +
    ctx.mensaje + '\n\n' +
    '✨ _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\n\n' +
    '📍 Punto de encuentro: ' + ctx.local + '\n' +
    '🔗 Entra a nuestra web y arma tu invitación para compartir en tus Estados:\n' +
    ctx.webUrl,

  (ctx) =>
    '🕊️ *EN HONOR AL NIÑO JESÚS "REY BURGUITOS"* 🕊️\n\n' +
    'Estimado(a) *' + ctx.invitado + '*:\n' +
    ctx.mensaje + '\n\n' +
    '🌟 _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\n\n' +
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
