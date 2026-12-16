import { senal } from './senal.js';

const suave = 'cubic-bezier(.65,0,.35,1)';
const quieta = matchMedia('(prefers-reduced-motion: reduce)');

function ruido() {
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const g = c.getContext('2d'), img = g.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  return `url(${c.toDataURL()})`;
}

export function monitor(tic) {
  const muro = document.getElementById('muro'), dlg = document.getElementById('monitor');
  const feeds = [...muro.querySelectorAll('.feed')];
  // m-mini es la misma imagen del muro (mismo encuadre y filtro): es la que viaja entre el cuadro y la pantalla completa.
  // m-foto es la foto grande: entra y sale ya a pantalla completa, tapada por un golpe de estática.
  const foto = dlg.querySelector('.m-foto'), mini = dlg.querySelector('.m-mini'), capaRuido = dlg.querySelector('.m-ruido');
  const pantalla = dlg.querySelector('.m-pantalla'), blanco = dlg.querySelector('.m-blanco'), punto = dlg.querySelector('.m-punto');
  const nombre = document.getElementById('monitorNombre'), texto = document.getElementById('monitorTexto'), cam = document.getElementById('monitorCam');
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  let actual = 0, ocupado = false, grandeLista = Promise.resolve();

  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { muro.classList.add('enciende'); io.disconnect(); } }, { threshold: .18 }).observe(muro);

  function pon(i) {
    actual = (i + feeds.length) % feeds.length;
    const f = feeds[actual], im = f.querySelector('img'), chica = im.currentSrc || im.src, grande = f.dataset.foto;
    mini.src = chica;
    foto.src = chica;
    const carga = new Image(); carga.src = grande;
    grandeLista = carga.decode().then(() => { if (feeds[actual] === f) foto.src = grande; }).catch(() => {});
    senal(nombre, f.querySelector('.f-nombre').textContent);
    texto.textContent = f.dataset.texto; cam.textContent = f.dataset.cam;
    tic();
  }
  function cuadros(f) {
    const r = f.getBoundingClientRect(), W = dlg.clientWidth, H = dlg.clientHeight;
    if (quieta.matches || r.bottom < 0 || r.top > H) return { marco: [{ opacity: 0 }, { opacity: 1 }], mini: null };
    const zoom = new DOMMatrix(getComputedStyle(f.querySelector('img')).transform).a || 1;
    return {
      marco: [{ clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px)` }, { clipPath: 'inset(0px 0px 0px 0px)' }],
      mini: [
        { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, filter: 'saturate(.55) brightness(.72)', transform: `scale(${zoom})` },
        { left: '0px', top: '0px', width: `${W}px`, height: `${H}px`, filter: 'saturate(1) brightness(1)', transform: 'scale(1)' },
      ],
    };
  }

  // Estática de TV: 'abre' se disipa mientras la imagen crece, 'blip' tapa el cambio a la foto grande, 'cierra' apaga el monitor
  const RUIDO = {
    abre: [[.95, 0], [.75, .2], [.4, .55], [0, 1]],
    blip: [[0, 0], [.6, .35], [0, 1]],
    cierra: [[0, 0], [.7, .18], [.45, .55], [.65, .9], [.5, 1]],
  };
  function estatica(tipo, ms) {
    if (quieta.matches) return;
    capaRuido.style.backgroundImage ||= ruido();
    capaRuido.animate(RUIDO[tipo].map(([opacity, offset]) => ({ opacity, offset })), { duration: ms, easing: 'linear' });
    capaRuido.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6%,4%)' }, { transform: 'translate(5%,-3%)' }, { transform: 'translate(-3%,-5%)' }, { transform: 'translate(4%,5%)' }, { transform: 'translate(0,0)' }], { duration: ms, easing: `steps(${Math.round(ms / 45)})` });
  }

  async function abre(i) {
    if (dlg.open || ocupado) return;
    ocupado = true;
    pon(i); dlg.classList.remove('dentro');
    const k = cuadros(feeds[actual]);
    foto.style.opacity = k.mini ? '0' : '';
    dlg.showModal(); tic();
    const o = { duration: k.mini ? 850 : 300, easing: suave, fill: 'both' };
    estatica('abre', 900);
    const a = [dlg.animate(k.marco, o)]; if (k.mini) a.push(mini.animate(k.mini, o));
    await Promise.all(a.map((x) => x.finished));
    if (k.mini) {
      await Promise.race([grandeLista, espera(700)]);
      estatica('blip', 340);
      await foto.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }).finished;
      foto.style.opacity = '';
      foto.getAnimations().forEach((x) => x.cancel());
    }
    a.forEach((x) => x.cancel());
    dlg.classList.add('dentro');
    ocupado = false;
  }
  // Apagado de tele vieja: parpadeo con estática, la imagen se aplasta en una línea blanca,
  // la línea se encoge en un punto de luz que titila y se apaga; después la cámara del muro se vuelve a encender.
  const tubo = 'cubic-bezier(.7,0,.84,0)';
  async function cierra() {
    if (ocupado || !dlg.open) return;
    ocupado = true; dlg.classList.remove('dentro');
    const f = feeds[actual], usadas = [];
    const anima = (el, k, o) => { const x = el.animate(k, { fill: 'forwards', ...o }); usadas.push(x); return x.finished; };
    if (quieta.matches) {
      await anima(dlg, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
    } else {
      estatica('blip', 280);
      await anima(pantalla, [
        { filter: 'brightness(1)' }, { filter: 'brightness(1.8) contrast(1.2)' }, { filter: 'brightness(.45)' },
        { filter: 'brightness(1.5)' }, { filter: 'brightness(.8)' }, { filter: 'brightness(1.3)' },
      ], { duration: 280, easing: 'steps(6, jump-none)' });
      anima(blanco, [{ opacity: 0 }, { opacity: .95 }], { duration: 300, easing: 'ease-in' });
      await anima(pantalla, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.02,.004)' }], { duration: 300, easing: tubo });
      anima(punto, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 60 });
      await anima(pantalla, [{ transform: 'scale(1.02,.004)' }, { transform: 'scale(0,.004)' }], { duration: 230, easing: tubo });
      await anima(punto, [
        { opacity: 1, transform: 'scale(1)' }, { opacity: .35, transform: 'scale(.85)', offset: .2 }, { opacity: 1, transform: 'scale(.9)', offset: .38 },
        { opacity: .5, transform: 'scale(.6)', offset: .6 }, { opacity: 0, transform: 'scale(.15)' },
      ], { duration: 520, easing: 'ease-in' });
      await anima(dlg, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
    }
    dlg.close();
    usadas.forEach((x) => x.cancel());
    ocupado = false; f.focus({ preventScroll: true });
    if (!quieta.matches) {
      // Reencendido con parpadeo seco (cada cuadro salta sin transición)
      const seco = 'steps(1, end)';
      f.querySelector('.pantalla').animate([
        { opacity: 0, filter: 'brightness(2)', easing: seco }, { opacity: .8, offset: .12, easing: seco }, { opacity: .1, offset: .24, easing: seco },
        { opacity: .9, filter: 'brightness(1.6)', offset: .4, easing: seco }, { opacity: .35, offset: .55 }, { opacity: 1, filter: 'brightness(1)' },
      ], { duration: 650 });
    }
  }
  feeds.forEach((f) => f.addEventListener('pointerenter', () => { new Image().src = f.dataset.foto; }, { once: true }));
  function cambia(paso) {
    if (ocupado) return;
    pon(actual + paso);
    if (!quieta.matches) {
      capaRuido.style.backgroundImage ||= ruido();
      capaRuido.animate([{ opacity: .5, transform: 'translate(0,0)' }, { opacity: .35, transform: 'translate(-6%,4%)' }, { opacity: .2, transform: 'translate(4%,-5%)' }, { opacity: 0, transform: 'translate(0,0)' }], { duration: 420, easing: 'steps(6)' });
    }
  }

  feeds.forEach((f, i) => f.addEventListener('click', () => abre(i)));
  dlg.addEventListener('cancel', (ev) => { ev.preventDefault(); cierra(); });
  dlg.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-monitor]');
    if (!b) return;
    if (b.dataset.monitor === 'cerrar') cierra(); else cambia(+b.dataset.monitor);
  });
  dlg.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowRight') cambia(1); else if (ev.key === 'ArrowLeft') cambia(-1); });
}
