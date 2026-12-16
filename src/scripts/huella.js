const raiz = document.documentElement;
const seccion = document.getElementById('huella');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let puesta = false;

export function desbloquea() {
  if (!raiz.classList.contains('bloqueado')) return;
  raiz.classList.remove('bloqueado');
  puesta = true;
  seccion.classList.add('dibuja', 'escanea', 'concedido');
}

// Una vez dentro, la huella sobra: se quita sin mover lo que se está viendo.
export function quitaHuella() {
  if (!raiz.classList.contains('con-huella')) return;
  const ancla = document.getElementById('compania');
  const antes = ancla.getBoundingClientRect().top;
  raiz.classList.remove('con-huella');
  const despues = ancla.getBoundingClientRect().top;
  if (despues !== antes) scrollTo({ top: scrollY + despues - antes, behavior: 'instant' });
}
const alTerminarScroll = (fn) => {
  let t = setTimeout(listo, 1600);
  function listo() { clearTimeout(t); removeEventListener('scrollend', listo); fn(); }
  addEventListener('scrollend', listo);
};

export function huella() {
  if (!raiz.classList.contains('con-huella')) return;
  const boton = seccion.querySelector('.lectura'), yema = seccion.querySelector('.huella');
  const sigue = () => document.getElementById('compania').scrollIntoView({ behavior: 'smooth' });

  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { seccion.classList.add('dibuja'); io.disconnect(); } }, { threshold: .4 }).observe(seccion);

  boton.addEventListener('click', async () => {
    if (puesta) { sigue(); return; }
    if (seccion.classList.contains('escanea')) return;
    seccion.classList.add('dibuja', 'escanea');
    await espera(2350);
    seccion.classList.add('concedido');
    await espera(850);
    desbloquea(); sigue(); alTerminarScroll(quitaHuella);
  });

  let ultimo = 0, y0 = 0;
  const insiste = () => {
    if (!raiz.classList.contains('bloqueado') || seccion.classList.contains('escanea')) return;
    if (innerHeight + scrollY < raiz.scrollHeight - 4 || Date.now() - ultimo < 1100) return;
    ultimo = Date.now();
    yema.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 700, easing: 'ease-in-out' });
  };
  addEventListener('wheel', (ev) => { if (ev.deltaY > 0) insiste(); }, { passive: true });
  addEventListener('touchstart', (ev) => { y0 = ev.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', (ev) => { if (y0 - ev.touches[0].clientY > 24) insiste(); }, { passive: true });
  addEventListener('keydown', (ev) => { if (['ArrowDown', 'PageDown', 'End'].includes(ev.key)) insiste(); });
}
