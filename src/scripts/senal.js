// Versión en el navegador de Senal.astro, para textos que cambian (el nombre en el monitor).
export function senal(el, texto) {
  const sr = document.createElement('span');
  sr.className = 'sr-only'; sr.textContent = texto;
  const vis = document.createElement('span');
  vis.setAttribute('aria-hidden', 'true');
  texto.split(' ').forEach((p, w, todas) => {
    const palabra = document.createElement('span');
    palabra.className = 'palabra';
    for (const c of p) {
      const s = document.createElement('span');
      s.className = 'chispa'; s.textContent = c;
      s.style.setProperty('--d', `${Math.round(Math.random() * 550)}ms`);
      s.style.setProperty('--t', `${Math.round(750 + Math.random() * 450)}ms`);
      palabra.append(s);
    }
    vis.append(palabra);
    if (w < todas.length - 1) vis.append(' ');
  });
  const caja = document.createElement('span');
  caja.className = 'senal';
  caja.append(sr, vis);
  el.replaceChildren(caja);
}
