import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-1-' + new Date().toISOString().replace(/[:.]/g, '-')
);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function writeFileSafe(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  ensureDir(path.dirname(fullPath));

  if (fs.existsSync(fullPath)) {
    const backupPath = path.join(BACKUP_DIR, relPath);
    ensureDir(path.dirname(backupPath));
    fs.copyFileSync(fullPath, backupPath);
  }

  fs.writeFileSync(fullPath, content.trimStart(), 'utf8');
  console.log('✔ Actualizado:', relPath);
}

const files = {
  'src/styles/theme.css': `
:root {
  --color-primary: #3b0764;
  --color-primary-dark: #160424;
  --color-gold: #e5b94c;
  --color-accent: #00bfa5;
  --color-magenta: #d81b60;
}

body {
  font-family: 'Montserrat', system-ui, sans-serif;
  background-color: var(--color-primary-dark);
  color: #f8f5ff;
  overflow-x: hidden;
}

.font-festiva {
  font-family: 'Cinzel', Georgia, serif;
}

/* Barra inferior multicolor con barrido de brillo dorado */
.borde-arcoiris-dorado {
  position: relative;
  height: 3px;
  overflow: hidden;
  background: linear-gradient(
    90deg,
    var(--color-gold) 0%,
    var(--color-accent) 22%,
    #2563eb 42%,
    var(--color-gold) 65%,
    var(--color-magenta) 86%,
    var(--color-gold) 100%
  );
}

.borde-arcoiris-dorado::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 35%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.85), transparent);
  animation: shimmerSweep 4.5s ease-in-out infinite;
}

@keyframes shimmerSweep {
  0% { transform: translateX(-140%); }
  100% { transform: translateX(420%); }
}

/* Filigrana dorada superior de cabecera */
.filigrana-dorada {
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(229, 185, 76, 0.35) 20%,
    rgba(255, 232, 163, 0.9) 50%,
    rgba(229, 185, 76, 0.35) 80%,
    transparent 100%
  );
}

/* Efectos elegantes para pestañas de la cabecera */
.nav-item-royal {
  position: relative;
  transition: color 0.25s ease, transform 0.25s ease, text-shadow 0.25s ease;
}

.nav-item-royal::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -2px;
  width: 0;
  height: 2px;
  transform: translateX(-50%);
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
  transition: width 0.3s ease;
}

.nav-item-royal:hover::before {
  width: 85%;
}

.nav-activo-glow {
  color: var(--color-gold);
  text-shadow:
    0 0 12px rgba(229, 185, 76, 0.85),
    0 0 26px rgba(229, 185, 76, 0.45);
}

.nav-spotlight {
  background: radial-gradient(circle at center, rgba(229, 185, 76, 0.24) 0%, transparent 72%);
}

.nav-diamante {
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
}

.escudo-aura {
  filter: drop-shadow(0 0 10px rgba(229, 185, 76, 0.55));
  transition: transform 0.35s ease, filter 0.35s ease;
}

.escudo-aura:hover {
  transform: scale(1.07);
  filter: drop-shadow(0 0 18px rgba(229, 185, 76, 0.9));
}

.glass-morado {
  background: linear-gradient(145deg, rgba(46, 9, 78, 0.8), rgba(20, 4, 34, 0.9));
  border: 1px solid rgba(229, 185, 76, 0.28);
  backdrop-filter: blur(12px);
}

.btn-dorado {
  background: linear-gradient(135deg, #f3d078 0%, #c9922c 100%);
  color: #1c052b;
  font-weight: 700;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-dorado:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(229, 185, 76, 0.38);
}

@keyframes floatSlow {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

.animate-float-slow {
  animation: floatSlow 4s ease-in-out infinite;
}
`,

  'src/config/cuadrillaConfig.js': `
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
  adminPin: '2027',

  media: {
    logoUrl: '/images/logo-cuadrilla.png',
    heroBgUrl: '/images/hero-cuadrilla.png',
    pageBgUrl: '/images/hero-cuadrilla.png',
    pageBgOpacity: 0.22,
    invitacionBgUrl: '/images/hero-cuadrilla.png',
    programaPdfUrl: '',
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

  catalogo: [
    { id: 1, nombre: 'Polo Oficial de Ensayo 2027', precio: 'S/ 45.00', categoria: 'Indumentaria', descripcion: 'Algodón pima morado imperial con estampado dorado del escudo Señor de Burgos.' },
    { id: 2, nombre: 'Gorra Bordada Señor de Burgos', precio: 'S/ 35.00', categoria: 'Accesorios', descripcion: 'Bordado 3D en hilo dorado y detalles turquesa.' },
    { id: 3, nombre: 'Llavero Escudo Rey Burguitos', precio: 'S/ 15.00', categoria: 'Recuerdos', descripcion: 'Acabado metálico dorado de colección 2027.' },
  ],
};
`,

  'src/services/storageService.js': `
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';

// v2: carga directa del Programa 2027 y Mayordomía Oficial AFNJ-SB
const STORAGE_KEY = 'cuadrilla_burgos_data_v2';

export function loadCuadrillaData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUADRILLA_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CUADRILLA_CONFIG,
      ...parsed,
      media: { ...DEFAULT_CUADRILLA_CONFIG.media, ...(parsed.media || {}) },
      theme: { ...DEFAULT_CUADRILLA_CONFIG.theme, ...(parsed.theme || {}) },
    };
  } catch (err) {
    console.warn('No se pudo leer almacenamiento local, usando base:', err);
    return DEFAULT_CUADRILLA_CONFIG;
  }
}

export function saveCuadrillaData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true, mode: 'local' };
  } catch (err) {
    console.error('Error guardando datos:', err);
    return { ok: false, error: 'Imagen muy pesada para almacenamiento local. Usa una URL o una imagen más ligera.' };
  }
}

export function resetCuadrillaData() {
  localStorage.removeItem(STORAGE_KEY);
  return DEFAULT_CUADRILLA_CONFIG;
}
`,

  'src/ui/Navbar.jsx': `
import React, { useEffect, useState } from 'react';
import { Menu, X, ShieldCheck, Sparkles } from 'lucide-react';

export default function Navbar({ data, activeTab, onChangeTab }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = data.navItems.map((item) =>
    item.id === 'programa'
      ? { ...item, label: 'PROGRAMA ' + data.anioFestividad }
      : item
  );

  const handleSelect = (id) => {
    onChangeTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Cinta institucional superior (se oculta suavemente al bajar) */}
      <div
        className={
          'overflow-hidden transition-all duration-300 bg-[#11021d] border-b border-yellow-500/20 ' +
          (scrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100')
        }
      >
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-center sm:justify-between text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-purple-200/85">
          <span className="flex items-center gap-1.5 text-yellow-300/95 font-semibold">
            <Sparkles className="w-3 h-3 text-teal-300" />
            {data.nombreNino || 'Niño Jesús'} • 05 al 09 de Enero {data.anioFestividad}
          </span>
          <span className="hidden sm:inline text-purple-300/80">
            {data.localInstitucional || data.ciudad}
          </span>
        </div>
      </div>

      {/* Filigrana superior */}
      <div className="filigrana-dorada w-full" />

      {/* Barra principal con cristal morado imperial */}
      <div
        className={
          'w-full transition-all duration-300 backdrop-blur-xl ' +
          (scrolled
            ? 'shadow-[0_14px_38px_rgba(0,0,0,0.65)]'
            : 'shadow-[0_8px_28px_rgba(0,0,0,0.45)]')
        }
        style={{
          background: scrolled
            ? 'linear-gradient(180deg, rgba(18, 3, 32, 0.96) 0%, rgba(40, 6, 68, 0.94) 100%)'
            : 'linear-gradient(180deg, rgba(24, 4, 40, 0.92) 0%, rgba(52, 9, 88, 0.88) 100%)',
        }}
      >
        <div
          className={
            'max-w-7xl mx-auto px-4 flex items-center justify-between gap-3 transition-all duration-300 ' +
            (scrolled ? 'h-16' : 'h-16 md:h-20')
          }
        >
          {/* Escudo con aura dorada */}
          <button
            onClick={() => handleSelect('inicio')}
            className="flex items-center gap-2.5 text-left shrink-0 group"
          >
            <img
              src={data.media.logoUrl}
              alt="Escudo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className={
                'object-contain escudo-aura transition-all duration-300 ' +
                (scrolled ? 'h-10 w-10' : 'h-12 w-12 md:h-14 md:w-14')
              }
            />
            <div className="lg:hidden leading-tight">
              <div className="font-festiva text-xs font-bold text-yellow-300 line-clamp-1">
                {data.nombre}
              </div>
              <div className="text-[10px] text-purple-200/80">{data.ciudad}</div>
            </div>
          </button>

          {/* Menú Escritorio con halo y diamante dorado */}
          <nav className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 flex-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={
                    'nav-item-royal px-2 py-2.5 font-festiva text-xs xl:text-[13px] font-bold tracking-[0.14em] uppercase ' +
                    (isActive
                      ? 'nav-activo-glow nav-spotlight rounded-lg scale-105'
                      : 'text-slate-100/90 hover:text-yellow-200')
                  }
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-1 right-1 -bottom-0.5 flex flex-col items-center pointer-events-none">
                      <span className="w-full h-[2px] nav-diamante" />
                      <span className="w-2 h-2 rotate-45 bg-yellow-300 -mt-[5px] shadow-[0_0_12px_#facc15] border border-amber-100" />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Panel Admin + Menú móvil */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleSelect('admin')}
              title="Panel de Control"
              className={
                'px-2.5 py-2 rounded-lg border transition-all flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ' +
                (activeTab === 'admin'
                  ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300 shadow-[0_0_15px_rgba(229,185,76,0.35)]'
                  : 'border-yellow-500/30 bg-purple-950/60 text-purple-100 hover:border-yellow-400/70 hover:text-yellow-300')
              }
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xl:inline">Panel</span>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-yellow-500/40 text-yellow-300 bg-purple-950/60"
              aria-label="Abrir menú"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Línea inferior arcoíris dorado con brillo animado */}
      <div className="borde-arcoiris-dorado w-full" />

      {/* Menú lateral desplegable en móvil */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-black/75 backdrop-blur-sm">
          <div className="w-72 max-w-[82vw] h-full bg-[#1a052c]/95 border-r border-yellow-500/35 p-5 flex flex-col gap-2 overflow-y-auto">
            <p className="text-[11px] uppercase tracking-widest text-teal-300 mb-2">
              Navegación Principal
            </p>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={
                    'text-left px-4 py-3 rounded-lg font-festiva text-sm font-bold tracking-wider transition-all ' +
                    (isActive
                      ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/50 shadow-[0_0_14px_rgba(229,185,76,0.2)]'
                      : 'text-purple-100 hover:bg-purple-900/50')
                  }
                >
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => handleSelect('admin')}
              className="mt-4 px-4 py-3 rounded-lg border border-teal-400/40 text-teal-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Panel de Control
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
`,

  'src/modules/ProgramaView.jsx': `
import React, { useState } from 'react';
import { Calendar, Clock, MapPin, FileText, ExternalLink, Crown, Music } from 'lucide-react';

export default function ProgramaView({ data }) {
  const [selectedDay, setSelectedDay] = useState(0);
  const dias = data.programaDias || [];
  const current = dias[selectedDay] || dias[0];

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
            05 al 09 de Enero • {data.nombreNino || 'Niño Jesús'}
          </p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            Programa General {data.anioFestividad}
          </h2>
          {data.bandaOficial && (
            <p className="text-xs sm:text-sm text-purple-200/85 mt-2 flex items-center gap-2">
              <Music className="w-4 h-4 text-yellow-400 shrink-0" />
              Ameniza: <span className="text-yellow-200 font-semibold">{data.bandaOficial}</span>
            </p>
          )}
        </div>

        {data.media.programaPdfUrl ? (
          <a
            href={data.media.programaPdfUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-dorado px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider inline-flex items-center gap-2 self-start"
          >
            <FileText className="w-4 h-4" />
            Abrir Programa PDF
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <div className="text-xs text-purple-200/80 border border-yellow-500/30 rounded-xl px-4 py-2.5 bg-purple-950/70">
            Local Institucional: <b className="text-yellow-300">{data.localInstitucional}</b>
          </div>
        )}
      </div>

      {/* Selector de los 5 días (05 al 09 de enero) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-7">
        {dias.map((d, idx) => (
          <button
            key={d.id || idx}
            onClick={() => setSelectedDay(idx)}
            className={
              'px-3 py-3 rounded-xl text-left transition border ' +
              (selectedDay === idx
                ? 'btn-dorado border-yellow-200 shadow-[0_0_20px_rgba(229,185,76,0.35)]'
                : 'glass-morado text-purple-100 hover:border-yellow-400/60')
            }
          >
            <div className="text-[10px] uppercase tracking-widest opacity-80">
              {d.fecha}
            </div>
            <div className="font-festiva text-sm font-bold mt-0.5">{d.dia}</div>
          </button>
        ))}
      </div>

      {current && (
        <div className="space-y-6">
          {/* Cuadro de Mayordomos del Día */}
          {current.mayordomosResumen && current.mayordomosResumen.length > 0 && (
            <div className="glass-morado rounded-2xl p-6">
              <div className="flex items-center gap-2 text-yellow-300 font-festiva text-lg font-bold mb-4">
                <Crown className="w-5 h-5" />
                Mayordomos y Padrinos — {current.dia} ({current.fecha})
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {current.mayordomosResumen.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-purple-950/70 border border-yellow-500/25"
                  >
                    <span className="text-[10px] uppercase tracking-widest text-teal-300 font-bold block">
                      {m.cargo}
                    </span>
                    <p className="text-sm font-semibold text-white mt-1 leading-snug">
                      {m.nombre}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cronograma de actividades por hora */}
          <div className="glass-morado rounded-2xl p-6 md:p-8 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-yellow-500/25 pb-4">
              <div className="flex items-center gap-2 text-yellow-300 font-festiva text-xl font-bold">
                <Calendar className="w-5 h-5" />
                Cronograma — {current.dia} ({current.fecha})
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/40 text-teal-200">
                {(current.actividades || []).length} actividades
              </span>
            </div>

            <div className="space-y-3">
              {(current.actividades || []).map((act, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-start gap-3 p-4 rounded-xl bg-purple-950/65 border border-purple-500/25 hover:border-yellow-400/45 transition"
                >
                  <span className="px-3 py-1.5 rounded-lg bg-yellow-400/15 border border-yellow-400/45 text-yellow-300 text-xs font-bold flex items-center gap-1.5 shrink-0 w-fit">
                    <Clock className="w-3.5 h-3.5" />
                    {act.hora}
                  </span>
                  <div className="flex-1">
                    <h4 className="font-semibold text-white leading-snug">{act.titulo}</h4>
                    <p className="text-xs text-purple-200/80 flex items-start gap-1.5 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-teal-300 shrink-0 mt-0.5" />
                      <span>{act.lugar}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {data.media.programaPdfUrl && (
        <div className="mt-8 glass-morado rounded-2xl p-4">
          <p className="text-xs uppercase tracking-widest text-yellow-300 mb-3">
            Vista previa del documento PDF oficial
          </p>
          <iframe
            src={data.media.programaPdfUrl}
            title="Programa PDF"
            className="w-full h-[540px] rounded-xl bg-white"
          />
        </div>
      )}
    </section>
  );
}
`,

  'src/modules/MayordomiaView.jsx': `
import React, { useState } from 'react';
import { Crown, Music, Flame, Heart } from 'lucide-react';

export default function MayordomiaView({ data }) {
  const lista = data.mayordomia || [];
  const diasUnicos = ['Todos', ...Array.from(new Set(lista.map((m) => m.dia || 'General')))];
  const [diaFiltro, setDiaFiltro] = useState('Todos');

  const filtrados =
    diaFiltro === 'Todos' ? lista : lista.filter((m) => (m.dia || 'General') === diaFiltro);

  const getIcon = (cargo = '') => {
    const lower = cargo.toLowerCase();
    if (lower.includes('banda')) return Music;
    if (lower.includes('castillo')) return Flame;
    if (lower.includes('misa') || lower.includes('recepción')) return Heart;
    return Crown;
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
        Agradecimiento y Devoción {data.anioFestividad}
      </p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-3">
        Mayordomía Oficial {data.anioFestividad}
      </h2>
      <p className="text-sm text-purple-200/80 max-w-2xl mb-7">
        Nuestro profundo reconocimiento a las familias devotas, instituciones y padrinos que hacen posible cada jornada de fe en honor al {data.nombreNino || 'Niño Jesús'}.
      </p>

      {/* Filtro por jornada */}
      <div className="flex flex-wrap gap-2 mb-8">
        {diasUnicos.map((dia) => (
          <button
            key={dia}
            onClick={() => setDiaFiltro(dia)}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-bold transition ' +
              (diaFiltro === dia
                ? 'btn-dorado'
                : 'glass-morado text-purple-100 hover:border-yellow-400/60')
            }
          >
            {dia}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtrados.map((m) => {
          const Icon = getIcon(m.cargo);
          return (
            <div
              key={m.id}
              className="glass-morado rounded-2xl p-6 flex flex-col justify-between hover:border-yellow-400/65 transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-purple-950/90 border border-yellow-500/30 text-yellow-300 font-bold">
                    {m.dia || 'Festividad ' + data.anioFestividad}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-yellow-400/15 border border-yellow-400/45 text-yellow-300 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <p className="text-xs uppercase tracking-widest text-teal-300 font-bold">
                  {m.cargo}
                </p>
                <h3 className="font-festiva text-lg font-bold text-white mt-1.5 leading-snug">
                  {m.nombre}
                </h3>
              </div>

              {m.detalle && (
                <p className="text-xs text-purple-200/80 mt-4 pt-3 border-t border-yellow-500/20 leading-relaxed">
                  {m.detalle}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
`,

  'src/modules/CuadrillaView.jsx': `
import React, { useState } from 'react';
import { Users, Search, Award } from 'lucide-react';

const ROLES = ['Todos', 'Caporal', 'Guiador', 'Pampa', 'Corochano', 'Turco', 'Dama', 'Abanderado'];

export default function CuadrillaView({ data }) {
  const [rolFiltro, setRolFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const danzantes = data.danzantes || [];
  const filtrados = danzantes.filter((d) => {
    const matchRol = rolFiltro === 'Todos' || d.rol === rolFiltro;
    const matchTexto =
      d.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (d.cuadrilla || '').toLowerCase().includes(busqueda.toLowerCase());
    return matchRol && matchTexto;
  });

  const countByRol = (rol) =>
    rol === 'Todos' ? danzantes.length : danzantes.filter((d) => d.rol === rol).length;

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
            Formación Oficial {data.anioFestividad}
          </p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            La Cuadrilla
          </h2>
          <p className="text-xs text-purple-200/80 mt-1">
            Total registrados: <b className="text-yellow-300">{danzantes.length}</b> integrantes (editable desde el Panel de Control).
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-purple-300 absolute left-3 top-3" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar danzante o fila..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-purple-950/85 border border-yellow-500/30 text-sm text-white placeholder-purple-300/60 focus:outline-none focus:border-yellow-400"
          />
        </div>
      </div>

      {/* Filtros con contador por personaje */}
      <div className="flex flex-wrap gap-2 mb-8">
        {ROLES.map((rol) => (
          <button
            key={rol}
            onClick={() => setRolFiltro(rol)}
            className={
              'px-3.5 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ' +
              (rolFiltro === rol
                ? 'btn-dorado'
                : 'glass-morado text-purple-200 hover:border-yellow-400/60')
            }
          >
            <span>{rol}</span>
            <span className="opacity-75 text-[10px]">({countByRol(rol)})</span>
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((d) => (
          <div
            key={d.id}
            className="glass-morado rounded-2xl p-5 flex items-center gap-4 hover:border-yellow-400/60 transition"
          >
            {d.fotoUrl ? (
              <img
                src={d.fotoUrl}
                alt={d.nombre}
                className="w-14 h-14 rounded-xl object-cover border border-yellow-400/50 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-400/25 to-purple-700/45 border border-yellow-400/40 flex items-center justify-center text-yellow-300 shrink-0">
                {d.rol === 'Caporal' ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Users className="w-6 h-6" />
                )}
              </div>
            )}

            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-bold">
                {d.rol}
              </span>
              <h3 className="font-festiva text-base font-bold text-white mt-1 truncate">
                {d.nombre}
              </h3>
              <p className="text-xs text-purple-200/75 truncate">
                {d.cuadrilla} • {d.estado}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filtrados.length === 0 && (
        <div className="glass-morado rounded-2xl p-8 text-center text-purple-200/80">
          No hay danzantes que coincidan con el filtro actual. Puedes agregarlos desde el Panel de Control.
        </div>
      )}
    </section>
  );
}
`,

  'src/canvas/InvitacionCanvas.jsx': `
import React, { useEffect, useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';

export default function InvitacionCanvas({ data }) {
  const canvasRef = useRef(null);
  const [invitado, setInvitado] = useState('Familia y Amigos Devotos');
  const [mensaje, setMensaje] = useState(
    'Tenemos el grato honor de invitarle a compartir nuestra fe y tradición en honor al Niño Jesús "Rey Burguitos".'
  );
  const [fechaTexto, setFechaTexto] = useState(
    '05 al 09 de Enero ' + data.anioFestividad + ' • ' + data.ciudad
  );
  const [usarFondoImagen, setUsarFondoImagen] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const loadImg = (src) =>
      new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    Promise.all([
      loadImg(data.media.logoUrl),
      usarFondoImagen ? loadImg(data.media.invitacionBgUrl || data.media.heroBgUrl) : Promise.resolve(null),
    ]).then(([logoImg, bgImg]) => {
      // Fondo base degradado
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, data.theme.primaryDark || '#160424');
      grad.addColorStop(0.5, data.theme.primary || '#3b0764');
      grad.addColorStop(1, data.theme.primaryDark || '#160424');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Fondo editable con imagen si está activo
      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const nw = bgImg.width * scale;
        const nh = bgImg.height * scale;
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.drawImage(bgImg, (W - nw) / 2, (H - nh) / 2, nw, nh);
        ctx.restore();

        const darkOverlay = ctx.createLinearGradient(0, 0, 0, H);
        darkOverlay.addColorStop(0, 'rgba(22, 4, 36, 0.72)');
        darkOverlay.addColorStop(0.5, 'rgba(40, 6, 68, 0.55)');
        darkOverlay.addColorStop(1, 'rgba(22, 4, 36, 0.88)');
        ctx.fillStyle = darkOverlay;
        ctx.fillRect(0, 0, W, H);
      }

      // Marco dorado doble
      ctx.strokeStyle = data.theme.gold || '#e5b94c';
      ctx.lineWidth = 8;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.lineWidth = 2;
      ctx.strokeRect(52, 52, W - 104, H - 104);

      if (logoImg) {
        const size = 250;
        ctx.drawImage(logoImg, (W - size) / 2, 90, size, size);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = data.theme.accent || '#00bfa5';
      ctx.font = 'bold 25px Montserrat, sans-serif';
      ctx.fillText('INVITACIÓN OFICIAL • FESTIVIDAD ' + data.anioFestividad, W / 2, 405);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 40px Cinzel, Georgia, serif';
      ctx.fillText(data.nombre.toUpperCase(), W / 2, 470, W - 150);

      ctx.fillStyle = '#f3e8ff';
      ctx.font = '24px Montserrat, sans-serif';
      ctx.fillText('Con especial cariño para:', W / 2, 565);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 46px Cinzel, Georgia, serif';
      ctx.fillText(invitado || 'Invitado Especial', W / 2, 635, W - 150);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.fillRect(W / 2 - 150, 672, 300, 3);

      ctx.fillStyle = '#ede9fe';
      ctx.font = '27px Montserrat, sans-serif';
      const words = (mensaje || '').split(' ');
      let line = '';
      let y = 742;
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        if (ctx.measureText(testLine).width > W - 190 && i > 0) {
          ctx.fillText(line.trim(), W / 2, y);
          line = words[i] + ' ';
          y += 40;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), W / 2, y);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 28px Cinzel, Georgia, serif';
      ctx.fillText(fechaTexto, W / 2, H - 152, W - 150);

      ctx.fillStyle = '#d8b4fe';
      ctx.font = '21px Montserrat, sans-serif';
      ctx.fillText(data.localInstitucional || data.ciudad, W / 2, H - 98, W - 150);
    });
  }, [data, invitado, mensaje, fechaTexto, usarFondoImagen]);

  const descargar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'invitacion-' + data.id + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
        Módulo de Invitaciones
      </p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Crear Invitación Personalizada
      </h2>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 glass-morado rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Nombre del Invitado o Familia
            </label>
            <input
              type="text"
              value={invitado}
              onChange={(e) => setInvitado(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Mensaje de Invitación
            </label>
            <textarea
              rows={4}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Fecha y Lugar
            </label>
            <input
              type="text"
              value={fechaTexto}
              onChange={(e) => setFechaTexto(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-purple-100 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={usarFondoImagen}
              onChange={(e) => setUsarFondoImagen(e.target.checked)}
              className="accent-yellow-400 w-4 h-4"
            />
            Usar imagen de fondo editable del Panel de Control
          </label>

          <button
            onClick={descargar}
            className="btn-dorado w-full py-3 rounded-xl text-sm uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar Tarjeta PNG
          </button>
        </div>

        <div className="lg:col-span-7 flex justify-center">
          <div className="glass-morado p-4 rounded-2xl max-w-md w-full">
            <canvas
              ref={canvasRef}
              width={900}
              height={1125}
              className="w-full h-auto rounded-xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
`,

  'src/modules/AdminPanelView.jsx': `
import React, { useState } from 'react';
import {
  Lock,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Palette,
  Image as ImageIcon,
  Users,
  Crown,
  Calendar,
  Upload,
  Sliders,
} from 'lucide-react';

function compressImageFile(file, maxWidth = 1280, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminPanelView({ data, onSave, onReset }) {
  const [pinInput, setPinInput] = useState('');
  const [auth, setAuth] = useState(false);
  const [tab, setTab] = useState('fondos');
  const [form, setForm] = useState(data);
  const [statusMsg, setStatusMsg] = useState('');

  const [nuevoDanzante, setNuevoDanzante] = useState({
    nombre: '',
    rol: 'Pampa',
    cuadrilla: 'Fila A (Derecha)',
    estado: 'Confirmado',
  });

  const [nuevoMayordomo, setNuevoMayordomo] = useState({
    dia: '06 de Enero (Primer Día)',
    cargo: 'Devoto / Padrino',
    nombre: '',
    detalle: '',
  });

  const [diaProgramaIdx, setDiaProgramaIdx] = useState(0);
  const [nuevaAct, setNuevaAct] = useState({ hora: '', titulo: '', lugar: '' });

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (pinInput === (data.adminPin || '2027')) {
      setAuth(true);
      setForm(data);
    } else {
      notify('PIN incorrecto. (PIN inicial: 2027)');
    }
  };

  const handleGuardar = () => {
    const res = onSave(form);
    if (res && res.ok === false) {
      notify('⚠ ' + res.error);
    } else {
      notify('✔ Cambios guardados correctamente en el portal.');
    }
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, field === 'logoUrl' ? 600 : 1280, 0.78);
      setForm((prev) => ({
        ...prev,
        media: { ...prev.media, [field]: dataUrl },
      }));
      notify('Imagen cargada. Presiona "Guardar Cambios" para aplicarla.');
    } catch {
      notify('No se pudo procesar la imagen seleccionada.');
    }
  };

  const agregarDanzante = () => {
    if (!nuevoDanzante.nombre.trim()) return;
    setForm({
      ...form,
      danzantes: [...form.danzantes, { id: Date.now(), ...nuevoDanzante }],
    });
    setNuevoDanzante({ nombre: '', rol: 'Pampa', cuadrilla: 'Fila A (Derecha)', estado: 'Confirmado' });
  };

  const actualizarDanzante = (id, key, val) => {
    setForm({
      ...form,
      danzantes: form.danzantes.map((d) => (d.id === id ? { ...d, [key]: val } : d)),
    });
  };

  const eliminarDanzante = (id) => {
    setForm({
      ...form,
      danzantes: form.danzantes.filter((d) => d.id !== id),
    });
  };

  const agregarMayordomo = () => {
    if (!nuevoMayordomo.nombre.trim()) return;
    setForm({
      ...form,
      mayordomia: [...(form.mayordomia || []), { id: Date.now(), ...nuevoMayordomo }],
    });
    setNuevoMayordomo({ ...nuevoMayordomo, nombre: '', detalle: '' });
  };

  const eliminarMayordomo = (id) => {
    setForm({
      ...form,
      mayordomia: (form.mayordomia || []).filter((m) => m.id !== id),
    });
  };

  const agregarActividadDia = () => {
    if (!nuevaAct.hora.trim() || !nuevaAct.titulo.trim()) return;
    const dias = [...(form.programaDias || [])];
    const target = { ...dias[diaProgramaIdx] };
    target.actividades = [...(target.actividades || []), { ...nuevaAct }];
    dias[diaProgramaIdx] = target;
    setForm({ ...form, programaDias: dias });
    setNuevaAct({ hora: '', titulo: '', lugar: '' });
  };

  const eliminarActividadDia = (actIdx) => {
    const dias = [...(form.programaDias || [])];
    const target = { ...dias[diaProgramaIdx] };
    target.actividades = (target.actividades || []).filter((_, i) => i !== actIdx);
    dias[diaProgramaIdx] = target;
    setForm({ ...form, programaDias: dias });
  };

  if (!auth) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <form onSubmit={handleLogin} className="glass-morado rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-yellow-400/15 border border-yellow-400/50 text-yellow-300 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-festiva text-2xl font-bold text-yellow-300">Panel de Control</h2>
          <p className="text-xs text-purple-200/80 mt-1 mb-6">
            Acceso reservado para la administración de la cuadrilla (PIN inicial: 2027)
          </p>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Ingresa el PIN de acceso"
            className="w-full px-4 py-3 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-center text-white tracking-widest mb-4 focus:outline-none focus:border-yellow-400"
          />
          {statusMsg && <p className="text-xs text-rose-300 mb-3">{statusMsg}</p>}
          <button type="submit" className="btn-dorado w-full py-3 rounded-xl text-sm uppercase">
            Ingresar al Panel
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Modo Administrador</p>
          <h2 className="font-festiva text-3xl font-bold text-yellow-300">
            Panel de Control — {form.nombre}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleGuardar}
            className="btn-dorado px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Guardar Cambios
          </button>
          <button
            onClick={() => {
              const def = onReset();
              setForm(def);
              notify('Portal restaurado a la base oficial 2027.');
            }}
            className="px-4 py-2.5 rounded-xl border border-rose-400/50 text-rose-200 text-xs uppercase flex items-center gap-1.5 hover:bg-rose-500/15"
          >
            <RotateCcw className="w-4 h-4" />
            Restaurar
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-teal-500/20 border border-teal-400/50 text-teal-200 text-sm font-medium">
          {statusMsg}
        </div>
      )}

      {/* Pestañas internas del Panel */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'fondos', label: 'Identidad y Fondos', icon: ImageIcon },
          { id: 'cuadrilla', label: 'La Cuadrilla (' + form.danzantes.length + ')', icon: Users },
          { id: 'mayordomia', label: 'Mayordomía (' + (form.mayordomia || []).length + ')', icon: Crown },
          { id: 'programa', label: 'Programa 2027', icon: Calendar },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={
                'px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition ' +
                (tab === t.id
                  ? 'btn-dorado'
                  : 'glass-morado text-purple-100 hover:border-yellow-400/60')
              }
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: IDENTIDAD, FONDOS DE PANTALLA Y COLORES */}
      {tab === 'fondos' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-morado rounded-2xl p-6 space-y-4">
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Fondos de Pantalla e Imágenes Editables
              </h3>

              {[
                { key: 'pageBgUrl', label: 'Foto de Fondo de Pantalla General (todo el portal)' },
                { key: 'heroBgUrl', label: 'Foto de Portada Principal (Inicio / Hero)' },
                { key: 'logoUrl', label: 'Escudo / Logo de la Cuadrilla' },
                { key: 'invitacionBgUrl', label: 'Fondo Editable para Invitaciones' },
              ].map((imgField) => (
                <div
                  key={imgField.key}
                  className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-2"
                >
                  <label className="text-xs font-semibold text-yellow-200 block">
                    {imgField.label}
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={form.media[imgField.key]}
                      alt={imgField.label}
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0.2';
                      }}
                      className="w-14 h-14 rounded-lg object-cover border border-yellow-400/40 bg-purple-900 shrink-0"
                    />
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={form.media[imgField.key] || ''}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            media: { ...form.media, [imgField.key]: e.target.value },
                          })
                        }
                        placeholder="Pega una URL o sube desde tu PC"
                        className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 text-[11px] font-semibold cursor-pointer hover:bg-teal-500/30">
                        <Upload className="w-3.5 h-3.5" />
                        Subir foto desde PC
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(imgField.key, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ))}

              {/* Intensidad de la foto de fondo general */}
              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25">
                <div className="flex items-center justify-between text-xs text-purple-200 mb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-yellow-200">
                    <Sliders className="w-3.5 h-3.5" />
                    Visibilidad del Fondo de Pantalla General
                  </span>
                  <span className="font-mono text-teal-300">
                    {Math.round((form.media.pageBgOpacity ?? 0.22) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="0.6"
                  step="0.02"
                  value={form.media.pageBgOpacity ?? 0.22}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, pageBgOpacity: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full accent-yellow-400"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="glass-morado rounded-2xl p-6 space-y-3.5">
                <h3 className="font-festiva text-lg font-bold text-yellow-300">
                  Datos Institucionales
                </h3>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">Nombre de la Cuadrilla</label>
                  <input
                    type="text"
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">Local Institucional</label>
                  <input
                    type="text"
                    value={form.localInstitucional || ''}
                    onChange={(e) => setForm({ ...form, localInstitucional: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-purple-200 block mb-1">Año Festividad</label>
                    <input
                      type="text"
                      value={form.anioFestividad}
                      onChange={(e) => setForm({ ...form, anioFestividad: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-200 block mb-1">WhatsApp (+51...)</label>
                    <input
                      type="text"
                      value={form.whatsapp}
                      onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">
                    Enlace del Programa en PDF (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.media.programaPdfUrl || ''}
                    placeholder="https://..."
                    onChange={(e) =>
                      setForm({
                        ...form,
                        media: { ...form.media, programaPdfUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
              </div>

              <div className="glass-morado rounded-2xl p-6 space-y-4">
                <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Paleta de Colores (Editable por Cuadrilla)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'primary', label: 'Principal' },
                    { key: 'primaryDark', label: 'Fondo Oscuro' },
                    { key: 'gold', label: 'Dorado' },
                    { key: 'accent', label: 'Acento' },
                  ].map((c) => (
                    <div
                      key={c.key}
                      className="p-3 rounded-xl bg-purple-950/75 border border-purple-500/25"
                    >
                      <label className="text-xs text-purple-200 block mb-1.5">{c.label}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={form.theme[c.key]}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              theme: { ...form.theme, [c.key]: e.target.value },
                            })
                          }
                          className="h-8 w-11 rounded cursor-pointer bg-transparent"
                        />
                        <span className="text-xs font-mono text-yellow-200">
                          {form.theme[c.key]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GESTIÓN DE DANZANTES (LA CUADRILLA) */}
      {tab === 'cuadrilla' && (
        <div className="glass-morado rounded-2xl p-6 space-y-5">
          <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Integrantes de La Cuadrilla ({form.danzantes.length})
          </h3>

          <div className="grid sm:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Nombre completo del danzante"
              value={nuevoDanzante.nombre}
              onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, nombre: e.target.value })}
              className="sm:col-span-5 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <select
              value={nuevoDanzante.rol}
              onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, rol: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            >
              {['Caporal', 'Guiador', 'Pampa', 'Corochano', 'Turco', 'Dama', 'Abanderado'].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Fila / Grupo"
              value={nuevoDanzante.cuadrilla}
              onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, cuadrilla: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <button
              onClick={agregarDanzante}
              className="sm:col-span-2 btn-dorado px-4 py-2 rounded-lg text-xs uppercase flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Agregar
            </button>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {form.danzantes.map((d) => (
              <div
                key={d.id}
                className="grid sm:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-purple-950/75 border border-purple-500/25"
              >
                <input
                  type="text"
                  value={d.nombre}
                  onChange={(e) => actualizarDanzante(d.id, 'nombre', e.target.value)}
                  className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-sm text-white"
                />
                <select
                  value={d.rol}
                  onChange={(e) => actualizarDanzante(d.id, 'rol', e.target.value)}
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-xs text-teal-200"
                >
                  {['Caporal', 'Guiador', 'Pampa', 'Corochano', 'Turco', 'Dama', 'Abanderado'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={d.cuadrilla}
                  onChange={(e) => actualizarDanzante(d.id, 'cuadrilla', e.target.value)}
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-xs text-purple-100"
                />
                <button
                  onClick={() => eliminarDanzante(d.id)}
                  className="sm:col-span-1 p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg justify-self-end"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: GESTIÓN DE MAYORDOMÍA */}
      {tab === 'mayordomia' && (
        <div className="glass-morado rounded-2xl p-6 space-y-5">
          <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
            <Crown className="w-5 h-5" />
            Mayordomía 2027 ({(form.mayordomia || []).length})
          </h3>

          <div className="grid sm:grid-cols-12 gap-3">
            <select
              value={nuevoMayordomo.dia}
              onChange={(e) => setNuevoMayordomo({ ...nuevoMayordomo, dia: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs"
            >
              {[
                '05 de Enero (Víspera)',
                '06 de Enero (Primer Día)',
                '07 de Enero (Segundo Día)',
                '08 de Enero (Tercer Día)',
                '09 de Enero (Cuarto Día)',
              ].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Cargo (Misa, Desayuno, Banda...)"
              value={nuevoMayordomo.cargo}
              onChange={(e) => setNuevoMayordomo({ ...nuevoMayordomo, cargo: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <input
              type="text"
              placeholder="Familia o Devoto"
              value={nuevoMayordomo.nombre}
              onChange={(e) => setNuevoMayordomo({ ...nuevoMayordomo, nombre: e.target.value })}
              className="sm:col-span-4 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <button
              onClick={agregarMayordomo}
              className="sm:col-span-2 btn-dorado px-4 py-2 rounded-lg text-xs uppercase flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Sumar
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-3 max-h-[450px] overflow-y-auto pr-1">
            {(form.mayordomia || []).map((m) => (
              <div
                key={m.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-purple-950/75 border border-purple-500/25"
              >
                <div>
                  <span className="text-[10px] uppercase text-yellow-300 font-bold">
                    {m.dia} • {m.cargo}
                  </span>
                  <p className="text-sm font-semibold text-white mt-0.5">{m.nombre}</p>
                  {m.detalle && <p className="text-xs text-purple-200/70 mt-0.5">{m.detalle}</p>}
                </div>
                <button
                  onClick={() => eliminarMayordomo(m.id)}
                  className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: GESTIÓN DE PROGRAMA POR DÍA */}
      {tab === 'programa' && (
        <div className="glass-morado rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Editar Horarios del Programa 2027
            </h3>

            <div className="flex flex-wrap gap-2">
              {(form.programaDias || []).map((d, idx) => (
                <button
                  key={d.id || idx}
                  onClick={() => setDiaProgramaIdx(idx)}
                  className={
                    'px-3 py-1.5 rounded-lg text-xs font-bold ' +
                    (diaProgramaIdx === idx
                      ? 'btn-dorado'
                      : 'bg-purple-950/80 border border-yellow-500/25 text-purple-200')
                  }
                >
                  {d.dia} ({d.fecha.slice(0, 6)})
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Hora (ej. 05:00 PM)"
              value={nuevaAct.hora}
              onChange={(e) => setNuevaAct({ ...nuevaAct, hora: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <input
              type="text"
              placeholder="Actividad o visita"
              value={nuevaAct.titulo}
              onChange={(e) => setNuevaAct({ ...nuevaAct, titulo: e.target.value })}
              className="sm:col-span-5 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <input
              type="text"
              placeholder="Dirección / Lugar"
              value={nuevaAct.lugar}
              onChange={(e) => setNuevaAct({ ...nuevaAct, lugar: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <button
              onClick={agregarActividadDia}
              className="sm:col-span-2 btn-dorado px-4 py-2 rounded-lg text-xs uppercase flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Añadir
            </button>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {(form.programaDias?.[diaProgramaIdx]?.actividades || []).map((a, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-purple-950/75 border border-purple-500/25"
              >
                <div>
                  <span className="text-xs font-bold text-yellow-300">{a.hora}</span>
                  <p className="text-sm font-semibold text-white">{a.titulo}</p>
                  <p className="text-xs text-purple-200/75">{a.lugar}</p>
                </div>
                <button
                  onClick={() => eliminarActividadDia(idx)}
                  className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
`,

  'src/App.jsx': `
import React, { useEffect, useState } from 'react';
import { loadCuadrillaData, saveCuadrillaData, resetCuadrillaData } from './services/storageService';
import Preloader from './ui/Preloader';
import Navbar from './ui/Navbar';
import Footer from './ui/Footer';
import InicioView from './modules/InicioView';
import ProgramaView from './modules/ProgramaView';
import HistoriaView from './modules/HistoriaView';
import MayordomiaView from './modules/MayordomiaView';
import CuadrillaView from './modules/CuadrillaView';
import ActividadesView from './modules/ActividadesView';
import CatalogoView from './modules/CatalogoView';
import AdminPanelView from './modules/AdminPanelView';
import InvitacionCanvas from './canvas/InvitacionCanvas';

export default function App() {
  const [data, setData] = useState(() => loadCuadrillaData());
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inicio');

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', data.theme.primary);
    root.style.setProperty('--color-primary-dark', data.theme.primaryDark);
    root.style.setProperty('--color-gold', data.theme.gold);
    root.style.setProperty('--color-accent', data.theme.accent);
    if (data.theme.magenta) {
      root.style.setProperty('--color-magenta', data.theme.magenta);
    }
    document.title = data.nombre + ' | Negritos de Huánuco';
  }, [data]);

  const handleSave = (nextData) => {
    setData(nextData);
    return saveCuadrillaData(nextData);
  };

  const handleReset = () => {
    const base = resetCuadrillaData();
    setData(base);
    return base;
  };

  const renderView = () => {
    switch (activeTab) {
      case 'inicio':
        return <InicioView data={data} onNavigate={setActiveTab} />;
      case 'programa':
        return <ProgramaView data={data} />;
      case 'historia':
        return <HistoriaView data={data} />;
      case 'mayordomia':
        return <MayordomiaView data={data} />;
      case 'cuadrilla':
        return <CuadrillaView data={data} />;
      case 'actividades':
        return <ActividadesView data={data} />;
      case 'catalogo':
        return <CatalogoView data={data} />;
      case 'invitacion':
        return <InvitacionCanvas data={data} />;
      case 'admin':
        return <AdminPanelView data={data} onSave={handleSave} onReset={handleReset} />;
      default:
        return <InicioView data={data} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Fondo de pantalla global editable desde el Panel de Control */}
      {data.media.pageBgUrl && (
        <div
          className="fixed inset-0 -z-10 bg-cover bg-center bg-fixed pointer-events-none transition-opacity duration-500"
          style={{
            backgroundImage: 'url(' + data.media.pageBgUrl + ')',
            opacity: data.media.pageBgOpacity ?? 0.22,
          }}
        />
      )}
      <div
        className="fixed inset-0 -z-20 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at top, var(--color-primary) 0%, var(--color-primary-dark) 68%)',
        }}
      />

      {loading && <Preloader data={data} onFinish={() => setLoading(false)} />}

      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="flex-1">{renderView()}</main>

      <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
    </div>
  );
}
`,
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\n✅ Parche 1 aplicado con éxito (Programa 2027, Mayordomía, Cuadrilla, Cabecera Real y Fondos Editables).');
console.log('👉 Recarga http://localhost:5173 o ejecuta: npm run dev');