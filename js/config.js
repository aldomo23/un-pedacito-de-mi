/* ─────────────────────────────────────────────────────────────
   TODO LO QUE PUEDES PERSONALIZAR ESTÁ EN ESTE ARCHIVO
   Cambia solo lo que está entre comillas.
   ───────────────────────────────────────────────────────────── */
window.CONFIG = {
  titulo: 'Un pedacito de mí',
  intro:
    'Aunque estemos lejos, siempre hay formas de estar cerca. Les preparé algo para que se diviertan un ratito y descubran tres pedacitos de mí. ❤️',

  // columnas × filas = número de piezas
  // sorpresa.tipo puede ser: 'video', 'audio', 'imagen' o 'enlace'
  niveles: [
    {
      nombre: 'Entre girasoles',
      dificultad: 'Fácil',
      columnas: 3,
      filas: 4,
      foto: 'assets/fotos/1-girasoles.jpg',
      miniatura: 'assets/fotos/1-girasoles-mini.jpg',
      encuadre: '30% 42%', // qué parte de la foto se ve en la tarjeta
      descripcion: 'Aldo de espaldas frente a un cuadro de girasoles',
      mensaje: '¡Ya tienen el primer pedacito! Me los imagino armándolo juntos y me da mucha alegría.',
      sorpresa: {
        tipo: 'enlace',
        archivo: 'https://www.instagram.com/reel/DhWRla7yCuW/',
        texto: 'Su primera sorpresa:',
        boton: 'Ver el video en Instagram',
      },
    },
    {
      nombre: 'Modo fiesta',
      dificultad: 'Intermedio',
      columnas: 4,
      filas: 6,
      foto: 'assets/fotos/2-fiesta.jpg',
      miniatura: 'assets/fotos/2-fiesta-mini.jpg',
      encuadre: '50% 32%',
      descripcion: 'Aldo en un parque con lentes oscuros, camisa blanca y corbata',
      mensaje: '¡Van dos! Cada pieza que ponen nos acerca un poquito más.',
      sorpresa: {
        tipo: 'imagen',
        archivo: 'assets/sorpresa/2-postal.jpg',
        texto: 'Su segunda sorpresa, una postal:',
        descripcion: 'Aldo frente a la pirámide del Louvre. Dice: Felicitaciones navideñas desde París',
      },
    },
    {
      nombre: 'Navidad bien acompañado',
      dificultad: 'Difícil',
      columnas: 4,
      filas: 9,
      foto: 'assets/fotos/3-navidad.jpg',
      miniatura: 'assets/fotos/3-navidad-mini.jpg',
      encuadre: '50% 34%',
      descripcion: 'Aldo sonriendo entre Santa Claus y San Nicolás',
      mensaje: '¡Lo armaron completo! Gracias por la paciencia y por estar siempre, aunque sea de lejos.',
      sorpresa: {
        tipo: 'video',
        archivo: 'assets/sorpresa/3-video.mp4',
        portada: 'assets/sorpresa/3-video.jpg',
        texto: 'Su tercera sorpresa, un video para ustedes:',
      },
    },
  ],

  final: {
    titulo: '¡Lo lograron!',
    mensaje:
      'Ya pudieron armar tres pedacitos de mí. Aunque esté lejos, siempre estoy un poquito más cerca de ustedes. Los quiero mucho. ❤️',

    // SORPRESA: copia tu archivo en assets/sorpresa/ y escribe aquí su ruta.
    //   Video:        tipo: 'video',  archivo: 'assets/sorpresa/video.mp4'
    //   Nota de voz:  tipo: 'audio',  archivo: 'assets/sorpresa/nota.mp3'
    // Mientras "archivo" esté vacío, no se muestra nada en la pantalla final.
    sorpresa: {
      tipo: 'video',
      archivo: '',
      texto: 'Y una cosita más, de mi parte:',
    },
  },
};
