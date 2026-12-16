import gsap from 'gsap';

export function acceso(sec) {
  const $ = (s) => sec.querySelector(s);
  const zona = $('.zona-credencial'), cred = $('.credencial'), lector = $('.lector'), letrero = $('.l-texto'), texto = $('.contacto-texto');

  function termina() {
    sec.classList.add('hecho');
    const cara = $('.dorso');
    cara.addEventListener('pointermove', (ev) => {
      const r = cara.getBoundingClientRect();
      cara.style.setProperty('--mx', `${ev.clientX - r.left}px`);
      cara.style.setProperty('--my', `${ev.clientY - r.top}px`);
    }, { passive: true });
    gsap.set([cred, lector, letrero, texto], { clearProps: 'all' });
  }
  function corre() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { termina(); return; }
    gsap.timeline({ onComplete: termina })
      .set(cred, { x: () => innerWidth * .6, y: 130, rotation: 18, rotationY: -180, scale: .36, autoAlpha: 1 })
      .fromTo(texto, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'power3.out' }, 0)
      .fromTo(lector, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.out' }, .1)
      .to(cred, { x: 30, y: -14, rotation: -6, duration: 1.1, ease: 'power3.out' }, '-=.15')
      .add(() => sec.classList.add('concedido'))
      .to(cred, { x: () => Math.min(168, innerWidth * .27), y: 6, rotation: 7, duration: .7, ease: 'power2.inOut' }, '+=.12')
      .to([lector, letrero], { autoAlpha: 0, duration: .45 }, '+=.3')
      .to(cred, { x: 0, y: 0, rotation: 0, rotationY: 0, scale: 1, duration: 1.3, ease: 'power3.inOut' }, '<.05');
  }

  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); corre(); } }, { rootMargin: `0px 0px ${innerWidth < 860 ? -42 : -62}% 0px` }).observe(zona);
}
