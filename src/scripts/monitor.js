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
  const foto = dlg.querySelector('.m-foto'), capaRuido = dlg.querySelector('.m-ruido');
  const nombre = document.getElementById('monitorNombre'), texto = document.getElementById('monitorTexto'), cam = document.getElementById('monitorCam');
  let actual = 0, cerrando = false;

  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { muro.classList.add('enciende'); io.disconnect(); } }, { threshold: .18 }).observe(muro);

  function pon(i) {
    actual = (i + feeds.length) % feeds.length;
    const f = feeds[actual], grande = f.dataset.foto;
    foto.src = f.querySelector('img').currentSrc || f.querySelector('img').src;
    const carga = new Image(); carga.src = grande;
    carga.decode().then(() => { if (feeds[actual] === f) foto.src = grande; }).catch(() => {});
    nombre.textContent = f.querySelector('.f-nombre').textContent;
    texto.textContent = f.dataset.texto; cam.textContent = f.dataset.cam;
    tic();
  }
  function cuadros(f) {
    const r = f.getBoundingClientRect(), W = dlg.clientWidth, H = dlg.clientHeight;
    if (quieta.matches || r.bottom < 0 || r.top > H) return { marco: [{ opacity: 0 }, { opacity: 1 }], img: null };
    const s = Math.max(r.width / W, r.height / H);
    return {
      marco: [{ clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px)` }, { clipPath: 'inset(0px 0px 0px 0px)' }],
      img: [{ transform: `translate(${r.left + r.width / 2 - W / 2}px,${r.top + r.height / 2 - H / 2}px) scale(${s})` }, { transform: 'none' }],
    };
  }
  function mueve(alReves) {
    const k = cuadros(feeds[actual]), o = { duration: k.img ? 850 : 300, easing: suave, fill: 'both', direction: alReves ? 'reverse' : 'normal' };
    const a = [dlg.animate(k.marco, o)]; if (k.img) a.push(foto.animate(k.img, o));
    return Promise.all(a.map((x) => x.finished)).then(() => a);
  }
  async function abre(i) {
    if (dlg.open) return;
    pon(i); dlg.classList.remove('dentro'); dlg.showModal(); tic();
    const a = await mueve(false); a.forEach((x) => x.cancel());
    dlg.classList.add('dentro');
  }
  async function cierra() {
    if (cerrando || !dlg.open) return;
    cerrando = true; dlg.classList.remove('dentro');
    const a = await mueve(true); dlg.close(); a.forEach((x) => x.cancel());
    cerrando = false; feeds[actual].focus({ preventScroll: true });
  }
  function cambia(paso) {
    if (cerrando) return;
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
