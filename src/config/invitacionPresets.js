// Coordenadas calibradas al píxel sobre el arte 1080 x 1920 px
export const INVITACION_LAYOUT = {
  width: 1080,
  height: 1920,
  zones: {
    devocion: {
      x: 160,
      y: 896,
      w: 760,
      h: 48,
      baselineY: 932,
      label: 'ZONA 1A: "Con especial devoción para:" (arriba de la cinta)',
    },
    cintaNombre: {
      x: 120,
      y: 956,
      w: 840,
      h: 78,
      centerY: 997,
      label: 'ZONA 1B: NOMBRE EN CINTA MORADA (956 - 1034px)',
    },
    mensaje: {
      x: 105,
      y: 1068,
      w: 870,
      h: 232,
      label: 'ZONA 2: MENSAJE DE INVITACIÓN (1068 - 1300px)',
    },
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

// Mensajes cortos exclusivos para acompañar la FOTOGRAFÍA por WhatsApp (no repiten el texto de la tarjeta)
export const PLANTILLAS_WHATSAPP = [
  (ctx) =>
    '✨ Aquí te enviamos la invitación oficial de nuestra cuadrilla *' +
    ctx.cuadrilla +
    '* (Festividad ' +
    ctx.anio +
    ').\n\n📅 Visita nuestra página web para ver el programa completo y crear tu propia invitación:\n' +
    ctx.webUrl,

  (ctx) =>
    '🎺💜 Con mucho cariño te compartimos la invitación de nuestra cuadrilla *' +
    ctx.cuadrilla +
    '*.\n\n🌐 Entra a nuestra página para revisar el Programa ' +
    ctx.anio +
    ' (del 05 al 09 de enero) y compartir tu tarjeta:\n' +
    ctx.webUrl,

  (ctx) =>
    '👑✨ Te hacemos llegar la invitación oficial de nuestra cuadrilla *' +
    ctx.cuadrilla +
    '*.\n\n📲 Visítanos en nuestra página web para ver todo el programa de baile y actividades:\n' +
    ctx.webUrl,

  (ctx) =>
    '🕊️💛 Aquí tienes la invitación de nuestra cuadrilla *' +
    ctx.cuadrilla +
    '* para nuestra Festividad ' +
    ctx.anio +
    '.\n\n🔗 Ingresa a nuestra web para conocer el programa día por día y crear tu invitación:\n' +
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
