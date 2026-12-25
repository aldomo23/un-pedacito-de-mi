/* Progreso guardado en este navegador (localStorage).
   Si el navegador no lo permite, se juega igual, sin guardar. */
window.Progreso = (() => {
  const CLAVE = 'un-pedacito-de-mi:v1';
  const total = CONFIG.niveles.length;
  const vacio = () => ({
    niveles: Array.from({ length: total }, () => ({ completado: false, colocadas: [], bandeja: [] })),
  });

  function leer() {
    const base = vacio();
    try {
      const d = JSON.parse(localStorage.getItem(CLAVE));
      base.niveles.forEach((n, i) => {
        const g = d && d.niveles && d.niveles[i];
        if (!g) return;
        n.completado = g.completado === true;
        // Solo se acepta un avance que cuadre exactamente con las piezas del nivel
        const num = CONFIG.niveles[i].columnas * CONFIG.niveles[i].filas;
        const todas = [].concat(g.colocadas, g.bandeja);
        const validas = new Set(todas.filter((x) => Number.isInteger(x) && x >= 0 && x < num));
        if (todas.length === num && validas.size === num && g.bandeja.length) {
          n.colocadas = g.colocadas;
          n.bandeja = g.bandeja;
        }
      });
    } catch (e) { /* sin datos o dañados: se empieza de cero */ }
    return base;
  }

  let estado = leer();
  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* modo privado */ }
  };

  return {
    nivel: (i) => estado.niveles[i],
    guardarAvance(i, colocadas, bandeja) {
      Object.assign(estado.niveles[i], { colocadas: [...colocadas], bandeja: [...bandeja] });
      guardar();
    },
    completar(i) {
      estado.niveles[i] = { completado: true, colocadas: [], bandeja: [] };
      guardar();
    },
    desbloqueado: (i) => i === 0 || estado.niveles[i].completado || estado.niveles[i - 1].completado,
    completados: () => estado.niveles.filter((n) => n.completado).length,
    todo: () => estado.niveles.every((n) => n.completado),
    reiniciar() { estado = vacio(); guardar(); },
  };
})();
