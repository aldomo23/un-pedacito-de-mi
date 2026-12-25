/* Pantallas y navegación: inicio, juego, celebración y final. */
(() => {
  const $ = (s) => document.querySelector(s);
  const niveles = CONFIG.niveles;
  const piezas = (n) => n.columnas * n.filas;
  const ir = (h) => { location.hash = h; };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const icono = (id) => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
  let juego = null, actual = 0, espera = 0, turno = 0;

  /* ── Inicio ── */

  function pintarInicio() {
    const hechos = Progreso.completados(), total = niveles.length;
    $('#avance-texto').textContent =
      hechos === 0 ? 'Tres pedacitos por armar'
      : hechos === total ? 'Los tres pedacitos están armados'
      : `${hechos} de ${total} pedacitos armados`;
    $('#avance').innerHTML = niveles.map((_, i) => `<i class="${i < hechos ? 'si' : ''}"></i>`).join('');
    $('#reiniciar').hidden = !niveles.some((_, i) => Progreso.nivel(i).completado || Progreso.nivel(i).colocadas.length);

    const lista = $('#cadena');
    lista.replaceChildren(...niveles.map((n, i) => {
      const p = Progreso.nivel(i), abierto = Progreso.desbloqueado(i);
      const estado = !abierto ? ['Bloqueado', 'i-candado']
        : p.colocadas.length ? [`${p.colocadas.length} de ${piezas(n)} piezas`, 'i-pieza']
        : p.completado ? ['Completado', 'i-listo'] : ['Disponible', 'i-pieza'];
      const li = document.createElement('li');
      li.className = `eslabon c${i + 1}${p.completado ? ' unido' : ''}${abierto ? '' : ' cerrado'}`;
      li.innerHTML = `<span class="fondo"></span><span class="perno"></span>
        <button type="button" class="tarjeta" ${abierto ? '' : 'aria-disabled="true"'}>
          <span class="mini"><img alt=""></span>
          <span class="datos"><strong></strong><span>${n.dificultad}, ${piezas(n)} piezas</span>
          <span class="estado">${icono(estado[1])}${estado[0]}</span></span>
        </button>`;
      li.querySelector('strong').textContent = n.nombre;
      const img = li.querySelector('img');
      img.src = n.miniatura;
      img.style.objectPosition = n.encuadre;
      li.querySelector('button').onclick = () => {
        if (!abierto) return aviso(`Primero armen «${niveles[i - 1].nombre}»`);
        ir(p.completado && !p.colocadas.length ? `celebra-${i + 1}` : `nivel-${i + 1}`);
      };
      return li;
    }));

    const listo = Progreso.todo(), li = document.createElement('li');
    li.className = 'eslabon c4' + (listo ? '' : ' cerrado');
    li.innerHTML = `<span class="fondo"></span>
      <button type="button" class="tarjeta" ${listo ? '' : 'aria-disabled="true"'}>
        <span class="datos"><strong>El mensaje final</strong>
        <span class="estado">${listo ? icono('i-corazon') + 'Ábranla, es para ustedes' : icono('i-candado') + 'Se abre al armar los tres'}</span></span>
      </button>`;
    li.querySelector('button').onclick = () => (listo ? ir('final') : aviso('Se abre cuando armen los tres rompecabezas'));
    lista.append(li);
  }

  let relojAviso;
  function aviso(texto) {
    const a = $('#aviso');
    a.textContent = texto;
    a.classList.add('ver');
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => a.classList.remove('ver'), 2600);
  }

  /* ── Juego ── */

  const cargar = (src) => new Promise((si, no) => {
    const im = new Image();
    im.onload = () => si(im);
    im.onerror = no;
    im.src = src;
  });

  async function abrirJuego(i) {
    const n = niveles[i], mio = ++turno;
    actual = i;
    $('#j-nombre').textContent = n.nombre;
    $('#j-piezas').textContent = `${piezas(n)} piezas`;
    $('#tablero').className = '';
    $('#tablero').replaceChildren();
    $('#bandeja').replaceChildren();
    $('#revelada').className = '';
    $('#revelada').src = n.foto;
    $('#cuenta').textContent = '';
    $('#pista').textContent = 'Preparando las piezas…';
    document.body.classList.remove('festejo');
    let img;
    try { img = await cargar(n.foto); } catch (e) {
      if (mio === turno) $('#pista').textContent = 'La foto no cargó. Revisen su conexión y vuelvan a entrar.';
      return;
    }
    if (mio !== turno) return;
    const p = Progreso.nivel(i);
    juego = new Rompecabezas({
      nivel: n, imagen: img, zona: $('#zona'), tablero: $('#tablero'), bandeja: $('#bandeja'),
      colocadas: p.colocadas, orden: p.bandeja,
      alCambiar(r) {
        const c = r.colocadas.size;
        $('#cuenta').textContent = `${c} de ${r.total}`;
        $('#barra').style.transform = `scaleX(${c / r.total})`;
        $('#pista').textContent = r.terminado ? '¡Listo!'
          : r.elegida !== null ? 'Ahora toquen el lugar donde va'
          : c === 0 ? (r.lateral ? 'Arrastren cada pieza a su lugar' : 'Deslicen para ver más piezas y arrástrenlas hacia arriba')
          : r.total - c === 1 ? '¡Solo falta una!' : `Faltan ${r.total - c} piezas`;
        if (!r.terminado) Progreso.guardarAvance(i, r.colocadas, r.orden);
      },
      alCompletar() {
        Progreso.completar(i);
        document.querySelectorAll('dialog[open]').forEach((d) => d.close());
        document.body.classList.add('festejo');
        $('#tablero').classList.add('completo');
        $('#revelada').classList.add('ver');
        const caja = $('#revelada').style, t = $('#tablero');
        Object.assign(caja, { left: t.offsetLeft + 'px', top: t.offsetTop + 'px', width: t.offsetWidth + 'px', height: t.offsetHeight + 'px' });
        confeti();
        espera = setTimeout(() => location.replace(`#celebra-${i + 1}`), quieto.matches ? 900 : 2300);
      },
    });
  }

  function cerrarJuego() {
    turno++;
    clearTimeout(espera);
    juego?.destruir();
    juego = null;
    document.body.classList.remove('festejo');
  }

  /* ── Video o nota de voz ── */

  function ponerSorpresa(caja, s) {
    caja.replaceChildren();
    caja.hidden = !(s && s.archivo);
    if (caja.hidden) return;
    const etiqueta = { audio: 'audio', imagen: 'img', enlace: 'a' }[s.tipo] || 'video';
    const t = document.createElement('p'), m = document.createElement(etiqueta);
    t.textContent = s.texto || '';
    if (etiqueta === 'a') {
      m.className = 'principal';
      m.href = s.archivo;
      m.target = '_blank';
      m.rel = 'noopener';
      m.textContent = s.boton || 'Ver la sorpresa';
    } else {
      m.onerror = () => { t.textContent = 'La sorpresa no cargó. Revisen su conexión y vuelvan a entrar.'; };
      if (etiqueta === 'img') m.alt = s.descripcion || '';
      else {
        m.controls = true;
        m.preload = 'metadata';
        m.playsInline = true;
        if (s.portada) m.poster = s.portada;
      }
      m.src = s.archivo;
    }
    caja.append(t, m);
  }

  /* ── Celebración ── */

  function pintarCelebracion(i) {
    const n = niveles[i], ultimo = i === niveles.length - 1;
    actual = i;
    $('#c-foto').src = n.foto;
    $('#c-foto').alt = n.descripcion;
    $('#c-nombre').textContent = n.nombre;
    $('#c-mensaje').textContent = n.mensaje;
    ponerSorpresa($('#c-sorpresa'), n.sorpresa);
    $('#celebra').classList.toggle('con-sorpresa', !$('#c-sorpresa').hidden);
    const s = $('#c-seguir');
    s.textContent = Progreso.todo() ? 'Ver el mensaje final' : ultimo ? 'Ver lo que falta' : `Armar «${niveles[i + 1].nombre}»`;
    s.onclick = () => ir(Progreso.todo() ? 'final' : ultimo ? 'inicio' : `nivel-${i + 2}`);
  }

  /* ── Final ── */

  function pintarFinal() {
    const f = CONFIG.final, s = f.sorpresa;
    $('#f-titulo').textContent = f.titulo;
    $('#f-mensaje').textContent = f.mensaje;
    $('#f-fotos').replaceChildren(...niveles.map((n) => {
      const im = new Image();
      im.src = n.foto;
      im.alt = n.descripcion;
      return im;
    }));
    ponerSorpresa($('#f-sorpresa'), s);
    confeti();
  }

  /* ── Confeti: piecitas de rompecabezas ── */

  function confeti() {
    if (quieto.matches) return;
    const c = $('#confeti'), g = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight, colores = ['#f3c94f', '#a9c48c', '#e0929c', '#8c1c3a', '#ffffff'];
    c.width = W * d; c.height = H * d;
    const forma = new Path2D('M-6-6H-2A2.6 2.6 0 1 1 2-6H6V-2A2.6 2.6 0 1 1 6 2V6H-6Z');
    const ps = Array.from({ length: 90 }, (_, i) => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.5, y: H * 0.45, vx: (Math.random() - 0.5) * W * 1.1,
      vy: -H * (0.5 + Math.random() * 0.75), a: Math.random() * 6, va: (Math.random() - 0.5) * 9,
      e: 0.7 + Math.random() * 0.8, c: colores[i % colores.length],
    }));
    const inicio = performance.now(), yo = (confeti.id = (confeti.id || 0) + 1);
    let antes = inicio;
    requestAnimationFrame(function cuadro(t) {
      if (yo !== confeti.id) return;
      const dt = Math.min(0.04, Math.max(0, t - antes) / 1000), vida = (t - inicio) / 3200;
      antes = t;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      if (vida >= 1) return;
      for (const p of ps) {
        p.vy += H * 1.15 * dt; p.vx *= 1 - 0.8 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        const s = p.e * d, co = Math.cos(p.a) * s, se = Math.sin(p.a) * s;
        g.setTransform(co, se, -se, co, p.x * d, p.y * d);
        g.globalAlpha = Math.min(1, (1 - vida) * 3);
        g.fillStyle = p.c;
        g.fill(forma);
      }
      g.globalAlpha = 1;
      requestAnimationFrame(cuadro);
    });
  }

  /* ── Navegación ── */

  function mostrar(id) {
    document.querySelectorAll('.pantalla').forEach((p) => { p.hidden = p.id !== id; });
    document.body.dataset.pantalla = id;
    scrollTo(0, 0);
  }

  function navegar() {
    confeti.id = (confeti.id || 0) + 1; // detiene el confeti anterior
    $('#confeti').width = 0;
    cerrarJuego();
    document.querySelectorAll('video, audio').forEach((m) => m.pause());
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    $('#aviso').classList.remove('ver');
    const [, vista, num] = location.hash.match(/^#(nivel|celebra)-(\d+)$/) || [];
    const i = num - 1, existe = !!niveles[i];
    if (vista === 'nivel' && existe && Progreso.desbloqueado(i)) { mostrar('juego'); abrirJuego(i); }
    else if (vista === 'celebra' && existe && Progreso.nivel(i).completado) { mostrar('celebra'); pintarCelebracion(i); }
    else if (location.hash === '#final' && Progreso.todo()) { mostrar('final'); pintarFinal(); }
    else { mostrar('inicio'); pintarInicio(); }
  }

  $('#titulo').textContent = CONFIG.titulo;
  $('#intro').textContent = CONFIG.intro;
  document.querySelectorAll('[data-inicio]').forEach((b) => { b.onclick = () => ir('inicio'); });
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); });
  });
  $('#ver-foto').onclick = () => {
    $('#ref-foto').src = niveles[actual].foto;
    $('#ref-foto').alt = niveles[actual].descripcion;
    $('#referencia').showModal();
  };
  $('#mezclar').onclick = () => {
    if (!juego || juego.terminado) return;
    if (juego.colocadas.size) $('#d-mezclar').showModal();
    else { juego.mezclar(); aviso('Piezas mezcladas'); }
  };
  $('#solo-sueltas').onclick = () => { juego?.mezclar(); $('#d-mezclar').close(); };
  $('#desde-cero').onclick = () => { juego?.mezclar(true); $('#d-mezclar').close(); };
  $('#c-repetir').onclick = () => ir(`nivel-${actual + 1}`);
  $('#reiniciar').onclick = $('#f-reiniciar').onclick = () => $('#d-reiniciar').showModal();
  $('#si-reiniciar').onclick = () => {
    Progreso.reiniciar();
    $('#d-reiniciar').close();
    if (/^#?(inicio)?$/.test(location.hash)) navegar(); else ir('inicio');
  };
  addEventListener('hashchange', navegar);
  navegar();
})();
