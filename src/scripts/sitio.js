import { monitor } from './monitor.js';
import { huella, desbloquea, quitaHuella } from './huella.js';
import { BOCETO } from '../datos/empresa';

const raiz = document.documentElement;
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];

const hero = $('#inicio');
const revela = () => { hero.classList.remove('lejos'); hero.classList.add('revelado'); };
const sinIntro = () => { raiz.classList.remove('con-intro'); revela(); };
if (raiz.classList.contains('con-intro')) import('./intro.js').then((m) => m.entrar()).catch(sinIntro);
else requestAnimationFrame(revela);
$('#volverCamara').addEventListener('click', (ev) => import('./intro.js').then((m) => m.volverCamara(ev)));

const encabezado = $('#encabezado'), abreMenu = $('.abre-menu');
new IntersectionObserver(([e]) => encabezado.classList.toggle('solido', !e.isIntersecting), { rootMargin: '-90px 0px 0px' }).observe(hero);
const menu = (abierto) => { encabezado.classList.toggle('abierto', abierto); abreMenu.setAttribute('aria-expanded', abierto); };
abreMenu.addEventListener('click', () => menu(!encabezado.classList.contains('abierto')));
addEventListener('keydown', (ev) => { if (ev.key === 'Escape') menu(false); });

const libera = (hash) => { if (hash.length > 1 && $('#resto').querySelector(hash)) { desbloquea(); quitaHuella(); } };
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href^="#"]');
  if (a) { menu(false); libera(a.hash); }
  if (ev.target.closest('a.idioma')) try { sessionStorage.setItem('scd-idioma', '1'); } catch {}
}, true);
addEventListener('hashchange', () => { if (raiz.classList.contains('bloqueado')) { libera(location.hash); $(location.hash || '#inicio')?.scrollIntoView(); } });

const enlaces = $$('#menu a[href^="#"]');
const marcaActual = (id) => enlaces.forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
const espia = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) marcaActual(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
['inicio', ...enlaces.map((a) => a.hash.slice(1))].forEach((id) => { const s = document.getElementById(id); if (s) espia.observe(s); });

const p2 = (x) => String(x).padStart(2, '0');
const hora = () => { const d = new Date(); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
let portadaVisible = true;
new IntersectionObserver(([e]) => { portadaVisible = e.isIntersecting; tic(); }).observe(hero);
function tic() {
  if (portadaVisible) $('#reloj').textContent = hora();
  if ($('#monitor').open) $('.m-hora').textContent = hora();
}
tic(); setInterval(tic, 1000);

const alVer = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); alVer.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('[data-revelar],[data-revelar-grupo]').forEach((x) => alVer.observe(x));
$$('[data-desde]').forEach((x) => { x.textContent = new Date().getFullYear() - x.dataset.desde; });

addEventListener('load', () => setTimeout(() => raiz.classList.add('suave'), 300));

if (matchMedia('(hover:hover) and (pointer:fine)').matches) import('./mosaico.js').then((m) => m.mosaico($('#muro'))).catch(() => {});
monitor(tic);
const abanico = $('#abanico');
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { abanico.classList.add('abierto'); io.disconnect(); } }, { threshold: 0.45 }).observe(abanico);
import('./carrusel.js').then((m) => m.carrusel($('#clientes'))).catch(() => {});
huella();

const contacto = $('#contacto');
const cerca = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  cerca.disconnect();
  import('./acceso.js').then((m) => m.acceso(contacto)).catch(() => contacto.classList.add('hecho'));
}, { rootMargin: '100% 0px' });
cerca.observe(contacto);

// Mapa por sucursal: cada tarjeta con mapa se puede elegir; "Ver mapa" muestra la elegida.
const mapa = $('#mapaSucursal'), verMapa = $('#verMapa');
let activa = $('.sucursal.activa'), marco = null;
const pon = (suc) => {
  if (!marco) {
    marco = document.createElement('iframe');
    marco.referrerPolicy = 'no-referrer-when-downgrade';
    marco.loading = 'lazy';
    mapa.replaceChildren(marco);
  }
  marco.src = suc.dataset.embed; marco.title = suc.dataset.titulo;
  mapa.classList.remove('cambia'); void mapa.offsetWidth; mapa.classList.add('cambia');
};
const abierto = () => verMapa.getAttribute('aria-expanded') === 'true';
verMapa.addEventListener('click', () => {
  const abre = !abierto();
  verMapa.setAttribute('aria-expanded', abre);
  $('.vm-accion', verMapa).textContent = abre ? verMapa.dataset.ocultar : verMapa.dataset.ver;
  mapa.hidden = !abre;
  if (abre) { pon(activa); mapa.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
});
$$('.sucursal.con-mapa').forEach((suc) => $('.s-sel', suc).addEventListener('click', () => {
  if (suc === activa) { if (!abierto()) verMapa.click(); return; }
  activa.classList.remove('activa'); $('.s-sel', activa).setAttribute('aria-pressed', 'false');
  activa = suc; suc.classList.add('activa'); $('.s-sel', suc).setAttribute('aria-pressed', 'true');
  $('.vm-nombre', verMapa).textContent = suc.dataset.nombre;
  if (abierto()) pon(suc); else verMapa.click();
}));

if (BOCETO) addEventListener('keydown', (ev) => {
  if (ev.key.toLowerCase() === 'r' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.repeat) location.reload();
});
