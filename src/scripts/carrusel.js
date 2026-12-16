// Cintas de logos infinitas: avanzan solas, frenan con suavidad al pasar el ratón
// y se pueden arrastrar y lanzar con el dedo o el ratón.
const VELOCIDAD = 36;   // px/s en crucero
const SUAVE = 0.3;      // s para alcanzar la velocidad objetivo
const PLANEO = 0.9;     // s para que un lanzamiento vuelva a crucero
const UMBRAL = 6;       // px antes de considerar que es un arrastre
const LANZA_MAX = 2600; // px/s

export function carrusel(raiz) {
  const quieta = matchMedia('(prefers-reduced-motion: reduce)');
  const cintas = [...raiz.querySelectorAll('.cinta')].map((el) => ({
    el, pista: el.querySelector('.cinta-pista'), dir: Number(el.dataset.dir) || 1,
    x: 0, v: 0, periodo: 0, encima: false, planeo: false, arrastre: null,
  }));
  let raf = 0, ultimo = 0, visible = false;

  function mide(c) {
    const primera = c.pista.children[0];
    c.periodo = primera.getBoundingClientRect().width;
    if (!c.periodo) return;
    // Copias suficientes para cubrir el ancho visible más una vuelta completa
    const necesarias = Math.min(8, Math.ceil((c.el.clientWidth + c.periodo * 1.5) / c.periodo));
    while (c.pista.children.length < necesarias) {
      const copia = primera.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelectorAll('img').forEach((i) => { i.alt = ''; });
      c.pista.append(copia);
    }
    c.x = ((c.x % c.periodo) + c.periodo) % c.periodo;
    pinta(c);
  }
  const pinta = (c) => { c.pista.style.transform = `translate3d(${(-c.x).toFixed(2)}px,0,0)`; };

  function cuadro(ahora) {
    raf = 0;
    const dt = ultimo ? Math.min(0.1, (ahora - ultimo) / 1000) : 0;
    ultimo = ahora;
    for (const c of cintas) {
      if (!c.periodo || c.arrastre?.activo) continue;
      const meta = quieta.matches || c.encima ? 0 : VELOCIDAD * c.dir;
      const tau = c.planeo && !c.encima ? PLANEO : SUAVE;
      c.v += (meta - c.v) * (1 - Math.exp(-dt / tau));
      if (c.planeo && Math.abs(c.v - meta) < 2) c.planeo = false;
      c.x = (((c.x + c.v * dt) % c.periodo) + c.periodo) % c.periodo;
      pinta(c);
    }
    if (visible) raf = requestAnimationFrame(cuadro);
  }
  const despierta = () => { if (!raf && visible) { ultimo = 0; raf = requestAnimationFrame(cuadro); } };

  for (const c of cintas) {
    const { el } = c;
    el.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') c.encima = true; });
    el.addEventListener('pointerleave', () => { c.encima = false; });
    el.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      c.arrastre = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, base: c.x, activo: false, muestras: [] };
    });
    el.addEventListener('pointermove', (ev) => {
      const a = c.arrastre;
      if (!a || ev.pointerId !== a.id) return;
      const dx = ev.clientX - a.x0, dy = ev.clientY - a.y0;
      if (!a.activo) {
        if (Math.abs(dx) < UMBRAL) return;
        if (Math.abs(dy) > Math.abs(dx)) { c.arrastre = null; return; }
        a.activo = true; a.base = c.x + dx; c.v = 0; c.planeo = false;
        try { el.setPointerCapture(ev.pointerId); } catch {}
        el.classList.add('arrastra');
      }
      c.x = (((a.base - dx) % c.periodo) + c.periodo) % c.periodo;
      pinta(c);
      a.muestras.push([ev.timeStamp, ev.clientX]);
      while (a.muestras.length > 2 && ev.timeStamp - a.muestras[0][0] > 100) a.muestras.shift();
    });
    const suelta = (ev, cancelado) => {
      const a = c.arrastre;
      if (!a || ev.pointerId !== a.id) return;
      c.arrastre = null;
      if (!a.activo) return;
      el.classList.remove('arrastra');
      try { el.releasePointerCapture(ev.pointerId); } catch {}
      const m = a.muestras;
      if (!cancelado && m.length > 1) {
        const [t0, x0] = m[0], [t1, x1] = m[m.length - 1];
        if (t1 > t0 && ev.timeStamp - t1 < 80) c.v = Math.max(-LANZA_MAX, Math.min(LANZA_MAX, (-(x1 - x0) / (t1 - t0)) * 1000));
      }
      c.planeo = Math.abs(c.v) > 30;
      despierta();
    };
    el.addEventListener('pointerup', (ev) => suelta(ev, false));
    el.addEventListener('pointercancel', (ev) => suelta(ev, true));
    el.addEventListener('lostpointercapture', (ev) => suelta(ev, true));
  }

  // Remide al cambiar de tamaño (y cuando la sección deja de estar oculta tras la huella)
  let pendiente = 0;
  const ro = new ResizeObserver(() => {
    if (!pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; cintas.forEach(mide); });
  });
  cintas.forEach((c) => ro.observe(c.el));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; despierta(); }).observe(raiz);
  quieta.addEventListener?.('change', despierta);
}
