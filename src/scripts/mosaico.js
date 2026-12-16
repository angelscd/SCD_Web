import gsap from 'gsap';

// Cada cámara del muro reacciona a la velocidad con la que el puntero llega a ella:
// despacio apenas se mueve; rápido salta, se estira y se inclina, y vuelve oscilando a su sitio.
const TOPE = 2600;   // px/s a partir de los cuales el golpe es máximo
const EMPUJE = 26;   // px de desplazamiento máximo
const GIRO = 7;      // grados de inclinación máxima
const ESTIRA = 0.12; // estiramiento máximo en el eje del movimiento

export function mosaico(muro) {
  const quieta = matchMedia('(prefers-reduced-motion: reduce)');
  let px = 0, py = 0, pt = 0, vx = 0, vy = 0;

  addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const dt = ev.timeStamp - pt;
    if (dt > 0 && dt < 120) {
      // Media suavizada para que un solo evento brusco no dispare el golpe
      vx = vx * 0.4 + ((ev.clientX - px) / dt) * 1000 * 0.6;
      vy = vy * 0.4 + ((ev.clientY - py) / dt) * 1000 * 0.6;
    } else { vx = vy = 0; }
    px = ev.clientX; py = ev.clientY; pt = ev.timeStamp;
  }, { passive: true });

  for (const feed of muro.querySelectorAll('.feed')) {
    feed.addEventListener('pointerenter', (ev) => {
      if (ev.pointerType !== 'mouse' || quieta.matches) return;
      const rapidez = Math.hypot(vx, vy);
      if (rapidez < 40) return;
      const f = Math.min(1, rapidez / TOPE), nx = vx / rapidez, ny = vy / rapidez;
      const e = ESTIRA * f;

      gsap.killTweensOf(feed);
      feed.style.zIndex = 3;
      gsap.timeline({ onComplete: () => { feed.style.zIndex = ''; } })
        .to(feed, {
          x: nx * EMPUJE * f, y: ny * EMPUJE * f, rotation: nx * GIRO * f,
          scaleX: 1 + Math.abs(nx) * e - Math.abs(ny) * e * 0.4,
          scaleY: 1 + Math.abs(ny) * e - Math.abs(nx) * e * 0.4,
          duration: 0.1 + 0.06 * f, ease: 'power2.out',
        })
        .to(feed, {
          x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1,
          duration: 0.8 + 0.7 * f, ease: `elastic.out(1, ${(0.55 - 0.25 * f).toFixed(2)})`,
        });
    });
    // Antes de abrir el monitor, la cámara vuelve a su sitio para que la transición parta del lugar correcto
    feed.addEventListener('pointerdown', () => {
      gsap.killTweensOf(feed);
      gsap.set(feed, { clearProps: 'transform,zIndex' });
    });
  }
}
