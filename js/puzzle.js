/* Motor del rompecabezas: corta la foto en piezas, maneja el arrastre
   (mouse y dedo) y encaja cada pieza cuando está cerca de su lugar. */
window.Rompecabezas = class {
  constructor({ nivel, imagen, zona, tablero, bandeja, colocadas, orden, alCambiar, alCompletar }) {
    Object.assign(this, { imagen, zona, tablero, bandeja, alCambiar, alCompletar });
    this.cols = nivel.columnas;
    this.filas = nivel.filas;
    this.total = this.cols * this.filas;
    this.colocadas = new Set(colocadas);
    this.orden = orden.length ? [...orden] : this.barajar([...Array(this.total).keys()]);
    this.elegida = null;
    this.arrastre = null;
    this.crearBordes();

    this.ctl = new AbortController();
    const o = { signal: this.ctl.signal };
    bandeja.addEventListener('pointerdown', (e) => this.presionar(e), o);
    addEventListener('pointermove', (e) => this.mover(e), o);
    addEventListener('pointerup', (e) => this.soltar(e), o);
    addEventListener('pointercancel', (e) => this.cancelar(e), o);
    addEventListener('blur', () => this.cancelar(), o);
    bandeja.addEventListener('contextmenu', (e) => e.preventDefault(), o);
    bandeja.addEventListener('dragstart', (e) => e.preventDefault(), o);
    bandeja.addEventListener('click', (e) => {
      // Teclado (Enter o espacio): detail es 0
      const b = e.target.closest('.pieza');
      if (b && e.detail === 0) this.elegir(+b.dataset.id);
    }, o);
    tablero.addEventListener('click', (e) => this.tocarTablero(e), o);

    this.obs = new ResizeObserver(() => this.acomodar());
    this.obs.observe(zona);
    this.acomodar();
    this.alCambiar(this);
  }

  barajar(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ── Forma de las piezas ── */

  // Cada borde interno tiene un sentido (hacia dónde sale la pestaña) y un centro.
  // La semilla es fija: el corte es el mismo al volver a entrar.
  crearBordes() {
    let s = this.total * 7919;
    const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const borde = () => ({ signo: azar() < 0.5 ? -1 : 1, centro: 0.44 + azar() * 0.12 });
    const malla = (f, c) => Array.from({ length: f }, () => Array.from({ length: c }, borde));
    this.horizontales = malla(this.filas - 1, this.cols);
    this.verticales = malla(this.filas, this.cols - 1);
  }

  // Puntos de un borde (curvas Bézier), de inicio a fin; u avanza y v sobresale
  puntosBorde(b, largo) {
    if (!b) return [[0, 0], [0, 0], [largo, 0], [largo, 0]];
    const k = this.pestana, m = b.centro * largo, p = (u, v) => [m + u * k * 1.15, v * k * b.signo];
    return [
      [0, 0], [0, 0], p(-0.5, 0), p(-0.42, 0),
      p(-0.26, 0), p(-0.18, 0.14), p(-0.28, 0.32),
      p(-0.5, 0.7), p(-0.34, 1), p(0, 1),
      p(0.34, 1), p(0.5, 0.7), p(0.28, 0.32),
      p(0.18, 0.14), p(0.26, 0), p(0.42, 0),
      p(0.5, 0), [largo, 0], [largo, 0],
    ];
  }

  // Contorno de la pieza con su esquina en (x, y)
  contorno(id, x, y) {
    const c = id % this.cols, f = (id - c) / this.cols, { ancho: w, alto: h } = this;
    const horiz = (b, dy) => this.puntosBorde(b, w).map(([u, v]) => [x + u, y + dy + v]);
    const vert = (b, dx) => this.puntosBorde(b, h).map(([u, v]) => [x + dx + v, y + u]);
    const lados = [
      horiz(f > 0 && this.horizontales[f - 1][c], 0),
      vert(c < this.cols - 1 && this.verticales[f][c], w),
      horiz(f < this.filas - 1 && this.horizontales[f][c], h).reverse(),
      vert(c > 0 && this.verticales[f][c - 1], 0).reverse(),
    ];
    const t = new Path2D();
    t.moveTo(x, y);
    for (const p of lados)
      for (let i = 1; i < p.length; i += 3)
        t.bezierCurveTo(...p[i], ...p[i + 1], ...p[i + 2]);
    t.closePath();
    return t;
  }

  /* ── Medidas y dibujo ── */

  acomodar() {
    const W = this.zona.clientWidth, H = this.zona.clientHeight;
    if (!W || !H || (W === this.zW && H === this.zH)) return;
    this.zW = W; this.zH = H;
    this.cancelar();
    this.lateral = W > H * 0.95;
    this.zona.classList.toggle('lateral', this.lateral);
    const prop = this.imagen.naturalWidth / this.imagen.naturalHeight;
    const barra = this.lateral ? 0 : Math.max(92, Math.min(176, H * 0.21));
    this.bandeja.style.height = this.lateral ? '' : barra + 'px';
    const libreW = this.lateral ? W * 0.55 : W;
    const libreH = H - (this.lateral ? 0 : barra + 12);
    // El tablero conserva siempre la proporción original de la foto
    const bw = Math.floor(Math.min(libreW, libreH * prop));
    const bh = Math.round(bw / prop);
    Object.assign(this, { bw, bh, ancho: bw / this.cols, alto: bh / this.filas });
    this.pestana = 0.27 * Math.min(this.ancho, this.alto);
    this.tablero.style.width = bw + 'px';
    this.tablero.style.height = bh + 'px';
    this.pw = this.ancho + 2 * this.pestana;
    this.ph = this.alto + 2 * this.pestana;
    this.escala = this.lateral ? 1 : Math.min(1, (barra - 22) / this.ph);

    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    const base = (this.base = document.createElement('canvas'));
    base.width = bw * this.dpr; base.height = bh * this.dpr;
    const g = base.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(this.imagen, 0, 0, base.width, base.height);
    this.pintar();
  }

  lienzo(id) {
    const c = document.createElement('canvas'), d = this.dpr, k = this.pestana;
    c.width = Math.ceil(this.pw * d); c.height = Math.ceil(this.ph * d);
    c.style.width = this.pw + 'px'; c.style.height = this.ph + 'px';
    const g = c.getContext('2d');
    g.scale(d, d);
    const forma = this.contorno(id, k, k);
    const col = id % this.cols, fila = (id - col) / this.cols;
    g.save();
    g.clip(forma);
    g.drawImage(this.base, k - col * this.ancho, k - fila * this.alto, this.bw, this.bh);
    g.restore();
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke(forma);
    g.lineWidth = 0.5; g.strokeStyle = 'rgba(50,15,30,.45)'; g.stroke(forma);
    return c;
  }

  pintar() {
    this.tablero.replaceChildren();
    const guia = document.createElement('canvas'), d = this.dpr;
    guia.className = 'guia';
    guia.width = this.bw * d; guia.height = this.bh * d;
    const g = guia.getContext('2d');
    g.scale(d, d);
    g.strokeStyle = 'rgba(74,20,40,.2)'; g.lineWidth = 1;
    for (let id = 0; id < this.total; id++) {
      const c = id % this.cols;
      g.stroke(this.contorno(id, c * this.ancho, ((id - c) / this.cols) * this.alto));
    }
    this.tablero.append(guia);
    this.colocadas.forEach((id) => this.fijar(id));
    this.pintarBandeja();
  }

  pintarBandeja() {
    const e = this.escala;
    this.bandeja.replaceChildren(...this.orden.map((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pieza';
      b.dataset.id = id;
      b.setAttribute('aria-label', 'Pieza suelta ' + (this.orden.indexOf(id) + 1));
      b.style.width = this.pw * e + 'px';
      b.style.height = this.ph * e + 'px';
      const c = this.lienzo(id);
      c.style.width = c.style.height = '100%';
      b.append(c);
      return b;
    }));
    if (this.elegida !== null) this.elegir(this.elegida, true);
  }

  fijar(id, animar) {
    const c = this.lienzo(id), col = id % this.cols, fila = (id - col) / this.cols;
    c.className = 'fija' + (animar ? ' encaja' : '');
    c.style.left = col * this.ancho - this.pestana + 'px';
    c.style.top = fila * this.alto - this.pestana + 'px';
    this.tablero.append(c);
  }

  /* ── Arrastrar ── */

  presionar(e) {
    const b = e.target.closest('.pieza');
    if (!b || this.arrastre || e.button || this.terminado) return;
    this.arrastre = { b, id: +b.dataset.id, pid: e.pointerId, x0: e.clientX, y0: e.clientY, tactil: e.pointerType !== 'mouse' };
  }

  mover(e) {
    const a = this.arrastre;
    if (!a || e.pointerId !== a.pid) return;
    if (!a.copia) {
      // Con el dedo, deslizar a lo largo de la bandeja la recorre (lo hace el navegador)
      if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 6) return;
      const r = a.b.getBoundingClientRect();
      a.dx = ((a.x0 - r.left) / r.width - 0.5) * this.pw;
      a.dy = ((a.y0 - r.top) / r.height - 0.5) * this.ph;
      a.copia = document.createElement('div');
      a.copia.className = 'copia';
      a.copia.append(this.lienzo(a.id));
      document.body.append(a.copia);
      a.b.classList.add('fuera');
      this.elegir(null);
    }
    // En táctil la pieza flota arriba del dedo para que no la tape
    a.cx = a.tactil ? e.clientX : e.clientX - a.dx;
    a.cy = a.tactil ? e.clientY - this.ph / 2 - 14 : e.clientY - a.dy;
    this.ubicar(a.copia, a.cx, a.cy);
  }

  ubicar(el, cx, cy, escala = 1) {
    el.style.transform = `translate(${cx - this.pw / 2}px,${cy - this.ph / 2}px) scale(${escala})`;
  }

  soltar(e) {
    const a = this.arrastre;
    if (!a || e.pointerId !== a.pid) return;
    if (!a.copia) {
      this.arrastre = null;
      this.elegir(this.elegida === a.id ? null : a.id);
      return;
    }
    const r = this.tablero.getBoundingClientRect(), col = a.id % this.cols, fila = (a.id - col) / this.cols;
    const x = r.left + (col + 0.5) * this.ancho, y = r.top + (fila + 0.5) * this.alto;
    if (Math.abs(a.cx - x) < this.ancho * 0.5 && Math.abs(a.cy - y) < this.alto * 0.5) {
      this.arrastre = null;
      a.copia.remove();
      this.colocar(a.id);
    } else this.cancelar();
  }

  // La pieza regresa a su lugar en la bandeja: nunca se pierde ni queda encimada
  cancelar(e) {
    const a = this.arrastre;
    if (!a || (e && e.pointerId !== a.pid)) return;
    this.arrastre = null;
    if (!a.copia) return;
    const fin = () => { a.copia.remove(); a.b.classList.remove('fuera'); };
    const r = a.b.getBoundingClientRect();
    if (!a.b.isConnected || !r.width) return fin();
    a.copia.classList.add('regresa');
    this.ubicar(a.copia, r.left + r.width / 2, r.top + r.height / 2, this.escala);
    setTimeout(fin, 260);
  }

  /* ── Alternativa sin arrastrar: tocar la pieza y luego su lugar ── */

  elegir(id, repintado) {
    this.elegida = id;
    this.bandeja.querySelectorAll('.pieza').forEach((b) => {
      const si = +b.dataset.id === id;
      b.classList.toggle('elegida', si);
      b.setAttribute('aria-pressed', si);
    });
    this.tablero.classList.toggle('espera', id !== null);
    if (!repintado) this.alCambiar(this);
  }

  tocarTablero(e) {
    if (this.elegida === null || this.terminado) return;
    const r = this.tablero.getBoundingClientRect();
    const col = Math.floor((e.clientX - r.left) / this.ancho), fila = Math.floor((e.clientY - r.top) / this.alto);
    const id = this.elegida;
    if (fila * this.cols + col === id) return this.colocar(id);
    const b = this.bandeja.querySelector('.elegida');
    b.classList.remove('no');
    void b.offsetWidth;
    b.classList.add('no');
  }

  /* ── Avance ── */

  colocar(id) {
    this.elegida = null;
    this.tablero.classList.remove('espera');
    this.colocadas.add(id);
    this.orden = this.orden.filter((x) => x !== id);
    this.bandeja.querySelector(`[data-id="${id}"]`)?.remove();
    this.fijar(id, true);
    try { navigator.vibrate?.(12); } catch (e) { /* no disponible */ }
    this.terminado = this.colocadas.size === this.total;
    this.alCambiar(this);
    if (this.terminado) this.alCompletar();
  }

  mezclar(desdeCero) {
    this.cancelar();
    if (desdeCero) {
      this.colocadas.clear();
      this.orden = [...Array(this.total).keys()];
    }
    this.elegida = null;
    this.tablero.classList.remove('espera');
    const antes = this.orden.join();
    do this.barajar(this.orden); while (this.orden.length > 1 && this.orden.join() === antes);
    this.pintar();
    this.bandeja.scrollTo(0, 0);
    this.alCambiar(this);
  }

  destruir() {
    this.cancelar();
    document.querySelectorAll('.copia').forEach((c) => c.remove());
    this.ctl.abort();
    this.obs.disconnect();
  }
};
