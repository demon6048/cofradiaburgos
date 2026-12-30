export const DEFAULT_CUADRILLA_CONFIG = {
  id: 'senor-de-burgos',
  nombre: 'Asociación Folklórica Señor de Burgos',
  nombreNino: 'Niño Jesús "Rey Burguitos"',
  subtitulo: 'Cofradía de Negritos de Huánuco',
  ciudad: 'Huánuco - Perú',
  localInstitucional: 'Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
  bandaOficial: 'Banda Show Ritmo y Alegría "SON PERÚ"',
  anioFestividad: '2027',
  fechaInicioBaile: '2027-01-05T16:00:00',
  lema: 'Fe, tradición y elegancia en honor al Niño Jesús "Rey Burguitos"',
  whatsapp: '51900000000',
  adminPin: '@burgos2027@',

  creador: {
    nombre: 'J. Vizcarra',
    whatsapp: '51989631010',
    telefonoVisible: '+51 989 631 010',
    cta: '¿Quieres una web así para tu cuadrilla? Contáctanos aquí',
  },

  media: {
    logoUrl: '/images/logo-cuadrilla.png',
    // Versión Web (Computadora)
    pageBgDesktopUrl: 'https://i.imgur.com/s7kHJWr.png',
    capaFrenteDesktopUrl: 'https://i.imgur.com/J8lblxj.png',
    // Versión Celular (Móvil)
    pageBgMobileUrl: 'https://i.imgur.com/zjDAPys.png',
    capaFrenteMobileUrl: 'https://i.imgur.com/n1x3onb.png',
    // Ajustes generales de capas y efectos
    pageBgOpacity: 0.94,
    capaFrenteOpacity: 0.98,
    capaFrenteActiva: true,
    capaFrenteModo: 'bajo-header',
    particulasDoradas: true,
    // 3 Modelos de Tarjeta de Invitación (1080 x 1920 px)
    invitacionBg1Nombre: 'Modelo 1 • Imperial',
    invitacionBg1Url: 'https://i.imgur.com/zjDAPys.png',
    invitacionBg2Nombre: 'Modelo 2 • Gala Dorada',
    invitacionBg2Url: 'https://i.imgur.com/1fUPaz9.png',
    invitacionBg3Nombre: 'Modelo 3 • Devoción 2027',
    invitacionBg3Url: 'https://i.imgur.com/s7kHJWr.png',
    invitacionMostrarEscudo: false,
    invitacionMostrarCajas: false,
    invitacionWebUrl: 'https://cofradiaburgos.vercel.app',
    // Compatibilidad
    heroBgUrl: 'https://i.imgur.com/s7kHJWr.png',
    invitacionBgUrl: 'https://i.imgur.com/zjDAPys.png',
    programaPdfUrl: '',
    // Música de Adoración y Textos de la Entrada Apoteósica
    musicaUrl: '/audio/adoracion.mp3',
    musicaTitulo: 'Adoración al Niño Jesús "Rey Burguitos"',
    introFrase1: 'Suenan las cadenas y el repique de la campanilla...',
    introFrase2: 'Con profunda fe, hoy adoramos a nuestro...',
    introFrase3: 'Niño Jesús "Rey Burguitos"',
    introDuracionSeg: 9,
  },

  theme: {
    primary: '#3b0764',
    primaryDark: '#160424',
    gold: '#e5b94c',
    accent: '#00bfa5',
    magenta: '#d81b60',
  },

  navItems: [
    { id: 'inicio', label: 'INICIO' },
    { id: 'programa', label: 'PROGRAMA 2027' },
    { id: 'historia', label: 'HISTORIA' },
    { id: 'mayordomia', label: 'MAYORDOMÍA' },
    { id: 'cuadrilla', label: 'LA CUADRILLA' },
    { id: 'actividades', label: 'ACTIVIDADES' },
    { id: 'catalogo', label: 'CATÁLOGO' },
    { id: 'invitacion', label: 'CREAR INVITACIÓN' },
  ],

  historia: {
    resena:
      'La Asociación Folklórica Señor de Burgos nace de la profunda devoción al Niño Jesús "Rey Burguitos" en la ciudad de Huánuco. Cada mes de enero, del 05 al 09, nuestros bailantes, socios y familias mayordomas recorren templos, plazas y hogares llevando la elegancia de nuestros bordados, la alegría de la danza tradicional y la hermandad huanuqueña.',
    hitos: [
      {
        anio: 'Devoción',
        titulo: 'Veneración al Rey Burguitos',
        detalle:
          'Fe transmitida de generación en generación con misas en La Merced, Catedral de Huánuco, El Patrocinio, C.S. Aparicio Pomares y Capilla Virgen de Chapi.',
      },
      {
        anio: 'Identidad',
        titulo: 'Morado Imperial, Dorado y Turquesa',
        detalle:
          'Nuestra vestimenta y escudo simbolizan solemnidad, realeza y devoción al compás de la campanilla y el cotón.',
      },
      {
        anio: '2027',
        titulo: 'Festividad del 05 al 09 de Enero',
        detalle:
          'Cinco jornadas de fe, tradición, música junto a la Banda Show Ritmo y Alegría "SON PERÚ" y confraternidad familiar.',
      },
    ],
  },

  programaDias: [
    {
      id: 'dia-05',
      dia: 'Víspera',
      fecha: '05 de Enero 2027',
      banda: 'Roger Núñez y familia Núñez Espinoza',
      mayordomosResumen: [
        { cargo: 'Mayordomos de Víspera', nombre: 'Elizabeth Gonzales, hijos y nietos' },
        { cargo: 'Banda de Músicos', nombre: 'Roger Núñez y familia Núñez Espinoza' },
        { cargo: 'Castillo de Fuegos Artificiales', nombre: 'Yuliana Milagros Ramos Alvares y Kevin Morales Rojas' },
      ],
      actividades: [
        {
          hora: '04:00 PM',
          titulo: 'Ingreso y retreta de la Banda Show Ritmo y Alegría "SON PERÚ" – Concentración de bailantes y socios',
          lugar: 'Local Institucional Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
        },
        {
          hora: '06:45 PM',
          titulo: 'Misa de víspera ofrecida por su Mayordoma Elizabeth Gonzales y familia',
          lugar: 'Parroquia La Merced',
        },
        {
          hora: '08:00 PM',
          titulo: 'Veneración al "Rey Burguitos"',
          lugar: 'Frontis de la Parroquia La Merced',
        },
        {
          hora: '09:00 PM',
          titulo: 'Recorrido por las principales calles de nuestra ciudad',
          lugar: 'Centro de Huánuco',
        },
        {
          hora: '10:00 PM',
          titulo: 'Recepción de víspera por la mayordoma Elizabeth Gonzales y familia',
          lugar: 'Esquina del Jr. Hermilio Valdizán y pasaje (por confirmar)',
        },
        {
          hora: '11:00 PM',
          titulo: 'Quema de castillo de fuegos artificiales (Yuliana Milagros Ramos Alvares y Kevin Morales Rojas) y entrega de trucay a los mayordomos 2028',
          lugar: 'Local de recepción de víspera',
        },
      ],
    },
    {
      id: 'dia-06',
      dia: 'Primer Día',
      fecha: '06 de Enero 2027',
      banda: 'Gaby Daga Torres y familia (Corporación Daga Hnos)',
      mayordomosResumen: [
        { cargo: 'Recepción', nombre: 'Hermanitos Maricielo Valeria y Noath Chávez Rodríguez' },
        { cargo: 'Misa', nombre: 'Gummy Rosales y Rocío Velásquez' },
        { cargo: 'Desayuno', nombre: 'Ignacio Celadita Cisneros – Ana Rosa Daga Torres (Multiservicios Yordan Vidrios y Aluminios)' },
        { cargo: 'Almuerzo', nombre: 'Gaby Daga Torres y familia (Corporación Daga Hnos)' },
        { cargo: 'Locreada', nombre: 'Marco A. Sipión Gómez – Madeleine Barrueta Tarazona y Salma Sipión Barrueta' },
        { cargo: 'Banda de Músicos', nombre: 'Gaby Daga Torres y familia (Corporación Daga Hnos)' },
      ],
      actividades: [
        {
          hora: '07:00 AM',
          titulo: 'Concentración, recibimiento y ágape ofrecido por los Hermanitos Maricielo Valeria y Noath Chávez Rodríguez',
          lugar: 'Local Institucional Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
        },
        {
          hora: '08:30 AM',
          titulo: 'Misa ofrecida por los mayordomos Gummy Rosales y Rocío Velásquez',
          lugar: 'Catedral de Huánuco',
        },
        {
          hora: '10:00 AM',
          titulo: 'Veneración al "Rey Burguitos" y baile tradicional',
          lugar: 'Frontis de la Catedral de Huánuco',
        },
        {
          hora: '10:30 AM',
          titulo: 'Desayuno ofrecido por Ignacio Celadita Cisneros – Ana Rosa Daga Torres',
          lugar: 'Av. Heraclio Tapia León cuadra 5 Lt. 8 (espalda del estadio)',
        },
        {
          hora: '12:00 M',
          titulo: 'Recorrido por las principales calles de la ciudad de Huánuco – Pillco Marca',
          lugar: 'Huánuco – Pillco Marca',
        },
        {
          hora: '01:00 PM',
          titulo: 'Almuerzo ofrecido por Gaby Daga Torres y familia (Corporación Daga Hnos)',
          lugar: 'Av. Pillco Marca N° 377 (costado del Poder Judicial), Cayhuayna Baja',
        },
        {
          hora: '04:30 PM',
          titulo: 'Presentación oficial de la cuadrilla',
          lugar: 'Plaza de Armas de Huánuco',
        },
        {
          hora: '06:00 PM',
          titulo: 'Visita al Consultorio Odontológico SIBA DENT',
          lugar: 'Av. Pillco Marca Mz. F Lt. 09 (costado del Poder Judicial), Cayhuayna Baja',
        },
        {
          hora: '09:00 PM',
          titulo: 'Gran Locreada ofrecida por Marco A. Sipión Gómez – Madeleine Barrueta Tarazona y Salma Sipión Barrueta, y entrega de trucay a los mayordomos 2028',
          lugar: 'Recepción Oficial',
        },
      ],
    },
    {
      id: 'dia-07',
      dia: 'Segundo Día',
      fecha: '07 de Enero 2027',
      banda: 'David Faustino – Diana Reymundo y Fam. Faustino Reymundo (Centro de Matizados Corazón de Jesús)',
      mayordomosResumen: [
        { cargo: 'Misa', nombre: 'Romita Valentín y Familia' },
        { cargo: 'Desayuno', nombre: 'Mark Brandon Abal – Delia Narciso Gómez y Norma Anastacio Valentín' },
        { cargo: 'Almuerzo', nombre: 'Victoria Palomino y Roxana Reyes' },
        { cargo: 'Locreada', nombre: 'Carla Reyes y Gabriel Reyes' },
        { cargo: 'Banda de Músicos', nombre: 'David Faustino – Diana Reymundo y Fam. Faustino Reymundo (Centro de Matizados Corazón de Jesús)' },
      ],
      actividades: [
        {
          hora: '07:00 AM',
          titulo: 'Concentración, recibimiento y ágape a los bailantes y socios',
          lugar: 'Local Institucional Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
        },
        {
          hora: '07:45 AM',
          titulo: 'Misa ofrecida por sus mayordomos Romita Valentín y familia',
          lugar: 'Parroquia El Patrocinio',
        },
        {
          hora: '09:00 AM',
          titulo: 'Veneración al "Rey Burguitos"',
          lugar: 'Frontis de la Parroquia El Patrocinio',
        },
        {
          hora: '10:00 AM',
          titulo: 'Desayuno ofrecido por Mark Brandon Abal – Delia Narciso Gómez y Norma Anastacio Valentín',
          lugar: 'Av. Circunvalación N° 613 (altura del Puente Las Moras)',
        },
        {
          hora: '12:30 PM',
          titulo: 'Almuerzo ofrecido por Victoria Palomino y Roxana Reyes',
          lugar: 'Jr. San Cristóbal N° 190, Llicua Baja (espalda de la Backus)',
        },
        {
          hora: '04:00 PM',
          titulo: 'Visita a la familia Faustino Reymundo (Centro de Matizados Corazón de Jesús)',
          lugar: 'Jr. Túpac Amaru N° 649 – Paradero 9',
        },
        {
          hora: '06:30 PM',
          titulo: 'Visita a la familia Reyes Palomino',
          lugar: 'Jr. San Cristóbal N° 190, Llicua Baja (espalda de la Backus)',
        },
        {
          hora: '09:00 PM',
          titulo: 'Gran Locreada ofrecida por Carla Reyes y Gabriel Reyes, y entrega de trucay a los mayordomos 2028',
          lugar: 'Recepción Oficial',
        },
      ],
    },
    {
      id: 'dia-08',
      dia: 'Tercer Día',
      fecha: '08 de Enero 2027',
      banda: 'Paul Inocencio – Luz Allpas y Fam. Inocencio Allpas',
      mayordomosResumen: [
        { cargo: 'Misa', nombre: 'Personal de Obstetricia del C.S. Aparicio Pomares' },
        { cargo: 'Desayuno', nombre: 'Personal de Obstetricia del C.S. Aparicio Pomares' },
        { cargo: 'Almuerzo', nombre: 'Próspero Trinidad Orneta – Elena Y. Bendezú Zevallos y J. David Arratea Gallardo' },
        { cargo: 'Locreada y Castillo', nombre: 'Richard Tenorio y Fam. Tenorio Villavicencio' },
        { cargo: 'Banda de Músicos', nombre: 'Paul Inocencio – Luz Allpas y Fam. Inocencio Allpas' },
      ],
      actividades: [
        {
          hora: '07:00 AM',
          titulo: 'Concentración, recibimiento y ágape a los bailantes y socios',
          lugar: 'Local Institucional Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
        },
        {
          hora: '07:45 AM',
          titulo: 'Misa ofrecida por sus mayordomos Personal de Obstetricia',
          lugar: 'Auditorio del C.S. Aparicio Pomares',
        },
        {
          hora: '09:00 AM',
          titulo: 'Veneración al "Rey Burguitos" y niñitos de los diferentes servicios',
          lugar: 'C.S. Aparicio Pomares',
        },
        {
          hora: '09:30 AM',
          titulo: 'Desayuno ofrecido por el Personal de Obstetricia del C.S. Aparicio Pomares',
          lugar: 'Prolongación Junín 1ª cuadra',
        },
        {
          hora: '11:00 AM',
          titulo: 'Visita a la Fam. Agui Justo conmemorando un año más de vida de Gustavo Agui Justo',
          lugar: 'Jr. José Santos Chocano Mz. D Lt. 5, San Luis (altura paradero 2 ½ – Cóndor)',
        },
        {
          hora: '01:30 PM',
          titulo: 'Almuerzo ofrecido por Próspero Trinidad Orneta – Elena Y. Bendezú Zevallos y J. David Arratea Gallardo',
          lugar: 'Calle Las Chozas Mz. B Lt. 11, Llicua Baja (altura del Grifo Arias)',
        },
        {
          hora: '05:30 PM',
          titulo: 'Visita al mayordomo Richard Tenorio – Fam. Tenorio Villavicencio, Fam. Rojas Villavicencio y Chávez Villavicencio',
          lugar: 'Jr. Los Portales Mz. D Lt. 27 (altura del Colegio de Enfermeros)',
        },
        {
          hora: '09:00 PM',
          titulo: 'Gran Locreada ofrecida por Richard Tenorio y Fam. Tenorio Villavicencio, y quema de castillo de fuegos artificiales',
          lugar: 'Recepción Oficial',
        },
      ],
    },
    {
      id: 'dia-09',
      dia: 'Cuarto Día',
      fecha: '09 de Enero 2027',
      banda: 'Abel Morales – Tatiana García y Alexandra Morales García (Inversiones Athabel y Transportes Alessa)',
      mayordomosResumen: [
        { cargo: 'Misa', nombre: 'Fam. Viviano Ramírez' },
        { cargo: 'Desayuno', nombre: 'Fam. Viviano Ramírez' },
        { cargo: 'Almuerzo', nombre: 'Juan Chávez – Elva Rodríguez y Fam. Chávez Rodríguez' },
        { cargo: 'Locreada y Castillo', nombre: 'Abel Morales – Tatiana García y Alexandra Morales García (Inversiones Athabel y Transportes Alessa)' },
        { cargo: 'Banda de Músicos', nombre: 'Abel Morales – Tatiana García y Alexandra Morales García (Inversiones Athabel y Transportes Alessa)' },
      ],
      actividades: [
        {
          hora: '07:00 AM',
          titulo: 'Concentración y ágape de bailantes y socios',
          lugar: 'Local Institucional Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
        },
        {
          hora: '07:45 AM',
          titulo: 'Misa ofrecida por sus devotos Fam. Viviano Ramírez',
          lugar: 'Capilla Virgen de Chapi',
        },
        {
          hora: '09:00 AM',
          titulo: 'Veneración al "Rey Burguitos"',
          lugar: 'Frontis de la Capilla Virgen de Chapi',
        },
        {
          hora: '10:00 AM',
          titulo: 'Desayuno ofrecido por sus mayordomos Fam. Viviano Ramírez',
          lugar: 'Jr. Los Mangos Mz. D Lt. 19 – Cayhuayna Baja (altura edificios de Pillco Marca)',
        },
        {
          hora: '12:30 PM',
          titulo: 'Visita y almuerzo ofrecido por Juan Chávez – Elva Rodríguez y Familia Chávez Rodríguez',
          lugar: 'Pj. Álamos A-21, Cayhuayna Baja (altura Colegio Juan Velasco Alvarado)',
        },
        {
          hora: '04:00 PM',
          titulo: 'Visita de agradecimiento a la familia Faustino Ortega',
          lugar: 'Jr. Aparicio Pomares N° 130 – Paucarbamba',
        },
        {
          hora: '05:00 PM',
          titulo: 'Visita a la devota Mitzi Nicol Paredes Cantalicio y familia Cantalicio Mora',
          lugar: 'Jr. Daniel Alcides Carrión N° 150',
        },
        {
          hora: '07:00 PM',
          titulo: 'Gran Locreada ofrecida por Abel Morales – Tatiana García y Alexandra Morales García',
          lugar: 'Jr. Los Olivos N° 147-B, Cayhuayna Baja (altura semáforo Colegio Juan Velasco Alvarado)',
        },
        {
          hora: '09:00 PM',
          titulo: 'Gran Despedida de la Festividad 2027',
          lugar: 'Jr. Los Olivos N° 147-B, Cayhuayna Baja (altura semáforo Colegio Juan Velasco Alvarado)',
        },
        {
          hora: '10:00 PM',
          titulo: 'Quema de castillo de fuegos artificiales (Inversiones Athabel – Transportes Alessa) y fiesta de confraternidad amenizada por la Orquesta Max Rumba',
          lugar: 'Jr. Los Olivos N° 147-B, Cayhuayna Baja',
        },
      ],
    },
  ],

  mayordomia: [
    // Día 05
    { id: 101, dia: '05 de Enero (Víspera)', cargo: 'Mayordomos de Víspera', nombre: 'Elizabeth Gonzales, hijos y nietos', detalle: 'Misa de víspera en Parroquia La Merced y recepción oficial.' },
    { id: 102, dia: '05 de Enero (Víspera)', cargo: 'Banda de Músicos', nombre: 'Roger Núñez y familia Núñez Espinoza', detalle: 'Acompañamiento de la Banda Show Ritmo y Alegría "SON PERÚ".' },
    { id: 103, dia: '05 de Enero (Víspera)', cargo: 'Castillo de Fuegos Artificiales', nombre: 'Yuliana Milagros Ramos Alvares y Kevin Morales Rojas', detalle: 'Quema de castillo a las 11:00 PM y entrega de trucay 2028.' },

    // Día 06
    { id: 201, dia: '06 de Enero (Primer Día)', cargo: 'Recepción', nombre: 'Hermanitos Maricielo Valeria y Noath Chávez Rodríguez', detalle: 'Recibimiento y ágape en el Local Institucional Jr. Huallayco N° 866.' },
    { id: 202, dia: '06 de Enero (Primer Día)', cargo: 'Misa', nombre: 'Gummy Rosales y Rocío Velásquez', detalle: 'Misa solemne en la Catedral de Huánuco.' },
    { id: 203, dia: '06 de Enero (Primer Día)', cargo: 'Desayuno', nombre: 'Ignacio Celadita Cisneros – Ana Rosa Daga Torres', detalle: 'Multiservicios Yordan Vidrios y Aluminios (Av. Heraclio Tapia León cdra. 5 Lt. 8).' },
    { id: 204, dia: '06 de Enero (Primer Día)', cargo: 'Almuerzo y Banda de Músicos', nombre: 'Gaby Daga Torres y familia', detalle: 'Corporación Daga Hnos (Av. Pillco Marca N° 377, Cayhuayna Baja).' },
    { id: 205, dia: '06 de Enero (Primer Día)', cargo: 'Locreada', nombre: 'Marco A. Sipión Gómez – Madeleine Barrueta Tarazona y Salma Sipión Barrueta', detalle: 'Gran Locreada de cierre del Primer Día y entrega de trucay 2028.' },

    // Día 07
    { id: 301, dia: '07 de Enero (Segundo Día)', cargo: 'Misa', nombre: 'Romita Valentín y Familia', detalle: 'Misa de honor en la Parroquia El Patrocinio.' },
    { id: 302, dia: '07 de Enero (Segundo Día)', cargo: 'Desayuno', nombre: 'Mark Brandon Abal – Delia Narciso Gómez y Norma Anastacio Valentín', detalle: 'Av. Circunvalación N° 613 (altura del Puente Las Moras).' },
    { id: 303, dia: '07 de Enero (Segundo Día)', cargo: 'Almuerzo', nombre: 'Victoria Palomino y Roxana Reyes', detalle: 'Jr. San Cristóbal N° 190, Llicua Baja (espalda de la Backus).' },
    { id: 304, dia: '07 de Enero (Segundo Día)', cargo: 'Locreada', nombre: 'Carla Reyes y Gabriel Reyes', detalle: 'Gran Locreada del Segundo Día y entrega de trucay 2028.' },
    { id: 305, dia: '07 de Enero (Segundo Día)', cargo: 'Banda de Músicos', nombre: 'David Faustino – Diana Reymundo y Fam. Faustino Reymundo', detalle: 'Centro de Matizados Corazón de Jesús (Jr. Túpac Amaru N° 649).' },

    // Día 08
    { id: 401, dia: '08 de Enero (Tercer Día)', cargo: 'Misa y Desayuno', nombre: 'Personal de Obstetricia del C.S. Aparicio Pomares', detalle: 'Auditorio del C.S. Aparicio Pomares y Prolongación Junín 1ª cuadra.' },
    { id: 402, dia: '08 de Enero (Tercer Día)', cargo: 'Almuerzo', nombre: 'Próspero Trinidad Orneta – Elena Y. Bendezú Zevallos y J. David Arratea Gallardo', detalle: 'Calle Las Chozas Mz. B Lt. 11, Llicua Baja (altura Grifo Arias).' },
    { id: 403, dia: '08 de Enero (Tercer Día)', cargo: 'Locreada y Castillo', nombre: 'Richard Tenorio y Fam. Tenorio Villavicencio', detalle: 'Visita en Jr. Los Portales Mz. D Lt. 27, Gran Locreada y quema de castillo.' },
    { id: 404, dia: '08 de Enero (Tercer Día)', cargo: 'Banda de Músicos', nombre: 'Paul Inocencio – Luz Allpas y Fam. Inocencio Allpas', detalle: 'Acompañamiento musical del Tercer Día.' },

    // Día 09
    { id: 501, dia: '09 de Enero (Cuarto Día)', cargo: 'Misa y Desayuno', nombre: 'Fam. Viviano Ramírez', detalle: 'Capilla Virgen de Chapi y Jr. Los Mangos Mz. D Lt. 19, Cayhuayna Baja.' },
    { id: 502, dia: '09 de Enero (Cuarto Día)', cargo: 'Almuerzo', nombre: 'Juan Chávez – Elva Rodríguez y Fam. Chávez Rodríguez', detalle: 'Pj. Álamos A-21, Cayhuayna Baja (altura Colegio Juan Velasco Alvarado).' },
    { id: 503, dia: '09 de Enero (Cuarto Día)', cargo: 'Locreada, Banda y Castillo', nombre: 'Abel Morales – Tatiana García y Alexandra Morales García', detalle: 'Inversiones Athabel y Transportes Alessa • Gran Despedida y Orquesta Max Rumba en Jr. Los Olivos N° 147-B.' },
  ],

  danzantes: [
    { id: 1, nombre: 'Por asignar (Editar en Panel)', rol: 'Caporal', cuadrilla: 'Fila A (Derecha)', estado: 'Confirmado' },
    { id: 2, nombre: 'Por asignar (Editar en Panel)', rol: 'Caporal', cuadrilla: 'Fila B (Izquierda)', estado: 'Confirmado' },
    { id: 3, nombre: 'Por asignar (Editar en Panel)', rol: 'Guiador', cuadrilla: 'Fila A (Derecha)', estado: 'Confirmado' },
    { id: 4, nombre: 'Por asignar (Editar en Panel)', rol: 'Guiador', cuadrilla: 'Fila B (Izquierda)', estado: 'Confirmado' },
    { id: 5, nombre: 'Por asignar (Editar en Panel)', rol: 'Corochano', cuadrilla: 'Personaje Principal', estado: 'Confirmado' },
    { id: 6, nombre: 'Por asignar (Editar en Panel)', rol: 'Corochano', cuadrilla: 'Personaje Principal', estado: 'Confirmado' },
    { id: 7, nombre: 'Por asignar (Editar en Panel)', rol: 'Turco', cuadrilla: 'Personaje Principal', estado: 'Confirmado' },
    { id: 8, nombre: 'Por asignar (Editar en Panel)', rol: 'Dama', cuadrilla: 'Personaje Principal', estado: 'Confirmado' },
    { id: 9, nombre: 'Por asignar (Editar en Panel)', rol: 'Abanderado', cuadrilla: 'Personaje Principal', estado: 'Confirmado' },
    { id: 10, nombre: 'Por asignar (Editar en Panel)', rol: 'Pampa', cuadrilla: 'Fila A (Derecha)', estado: 'Confirmado' },
    { id: 11, nombre: 'Por asignar (Editar en Panel)', rol: 'Pampa', cuadrilla: 'Fila B (Izquierda)', estado: 'Confirmado' },
  ],

  actividades: [
    {
      id: 1,
      titulo: 'Ingreso y Retreta de Víspera – Banda Show "SON PERÚ"',
      fecha: '05 de Enero 2027 • 04:00 PM',
      lugar: 'Local Institucional Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
      estado: 'Programado',
    },
    {
      id: 2,
      titulo: 'Presentación Oficial en la Plaza de Armas',
      fecha: '06 de Enero 2027 • 04:30 PM',
      lugar: 'Plaza de Armas de Huánuco',
      estado: 'Día Central',
    },
    {
      id: 3,
      titulo: 'Gran Despedida y Fiesta con Orquesta Max Rumba',
      fecha: '09 de Enero 2027 • 09:00 PM',
      lugar: 'Jr. Los Olivos N° 147-B, Cayhuayna Baja',
      estado: 'Clausura 2027',
    },
  ],

  galeria: [],

  galeriaConfig: {
    activo: true,
    titulo: 'Galería Fotográfica Oficial',
    ubicacion: 'abajo', // 'arriba' | 'abajo'
    intervaloSeg: 5,
    efecto: 'desvanecer', // 'desvanecer' | 'deslizar' | 'zoom' | 'voltear' | 'ninguno'
    opacidadMarco: 0.78,
    opacidadFoto: 1,
    fondoDifuminado: true,
    autoPlay: true,
    ajuste: 'contain', // 'contain' | 'cover'
    altura: 'media', // 'compacta' | 'media' | 'grande'
    mostrarMiniaturas: true,
    mostrarControles: true,
    bordeDorado: true,
  },

  catalogo: [
    { id: 1, nombre: 'Polo Oficial de Ensayo 2027', precio: 'S/ 45.00', categoria: 'Indumentaria', descripcion: 'Algodón pima morado imperial con estampado dorado del escudo Señor de Burgos.' },
    { id: 2, nombre: 'Gorra Bordada Señor de Burgos', precio: 'S/ 35.00', categoria: 'Accesorios', descripcion: 'Bordado 3D en hilo dorado y detalles turquesa.' },
    { id: 3, nombre: 'Llavero Escudo Rey Burguitos', precio: 'S/ 15.00', categoria: 'Recuerdos', descripcion: 'Acabado metálico dorado de colección 2027.' },
  ],
};
