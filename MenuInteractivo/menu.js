/*
 * Dibuja un menú a partir de MENU, que cada archivo Menu*.html define:
 *   { color, titulo, intro, listas: [{ nombre, tarjetas: [{ id, titulo, resumen, detalle | enlace }] }] }
 * Una tarjeta con `detalle` abre una ventana; con `enlace` lleva a otro menú.
 */
const MENUS = [
  ['index.html', 'Inicio'],
  ['MenuUso.html', 'Uso'],
  ['MenuFlujos.html', 'Flujos'],
  ['MenuApi.html', 'API'],
  ['MenuDatos.html', 'Datos'],
  ['MenuOperacion.html', 'Operación'],
  ['MenuBugs.html', 'Bugs corregidos'],
  ['MenuRoadmap.html', 'Roadmap'],
];

const el = (tag, props = {}, ...hijos) => {
  const nodo = Object.assign(document.createElement(tag), props);
  nodo.append(...hijos);
  return nodo;
};
const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const sinHtml = (html = '') => new DOMParser().parseFromString(html, 'text/html').body.textContent;

document.title = `${MENU.titulo} | Padz`;
document.documentElement.style.setProperty('--tablero', MENU.color);

const actual = location.pathname.split('/').pop() || 'index.html';
const nav = el('nav', { ariaLabel: 'Menús' }, ...MENUS.map(([href, texto]) => {
  const a = el('a', { href, textContent: texto });
  if (href === actual) a.setAttribute('aria-current', 'page');
  return a;
}));
const marca = el('a', { className: 'marca', href: 'index.html' });
marca.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 20C30 14.5 34.5 10 40 10H65C81.6 10 95 23.4 95 40S81.6 70 65 70H45V85C45 90.5 40.5 95 35 95S25 90.5 25 85V25C25 22.2 27.2 20 30 20Z" fill="#f97316"/><path d="M45 25H65C73.3 25 80 31.7 80 40S73.3 55 65 55H45Z" fill="#0b0b0c"/></svg>Padz';
const filtro = el('input', { type: 'search', placeholder: 'Filtrar tarjetas', ariaLabel: 'Filtrar tarjetas' });

const ventana = el('dialog');
const tituloVentana = el('h2', { id: 'titulo-ventana' });
const cuerpo = el('div', { className: 'cuerpo' });
const cerrar = el('button', { type: 'button', textContent: 'Cerrar', onclick: () => ventana.close() });
ventana.setAttribute('aria-labelledby', 'titulo-ventana');
ventana.append(el('div', { className: 'cabeza' }, tituloVentana, cerrar), cuerpo);
ventana.addEventListener('click', (e) => { if (e.target === ventana) ventana.close(); });
ventana.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

const porId = new Map();
const abrir = (t) => {
  tituloVentana.textContent = t.titulo;
  cuerpo.innerHTML = t.detalle;
  cuerpo.querySelectorAll('table').forEach((tabla) => {
    const caja = el('div', { className: 'tabla' });
    tabla.replaceWith(caja);
    caja.append(tabla);
  });
  if (!ventana.open) ventana.showModal();
  ventana.scrollTop = 0;
  history.replaceState(null, '', `#${t.id}`);
};

const listas = el('div', { className: 'listas' }, ...MENU.listas.map((l) => {
  const seccion = el('section', { className: 'lista' }, el('h2', { textContent: l.nombre }));
  for (const t of l.tarjetas) {
    const nodo = t.enlace
      ? el('a', { className: 'tarjeta', href: t.enlace })
      : el('button', { className: 'tarjeta', type: 'button', onclick: () => abrir(t) });
    nodo.append(el('b', { textContent: t.titulo }), el('span', { textContent: t.resumen }));
    nodo.dataset.texto = normalizar(`${l.nombre} ${t.titulo} ${t.resumen} ${sinHtml(t.detalle)}`);
    if (t.id) porId.set(t.id, t);
    seccion.append(nodo);
  }
  return seccion;
}));
const vacio = el('p', { className: 'vacio', hidden: true, textContent: 'Ninguna tarjeta coincide. Prueba con otra palabra o borra el filtro.' });

filtro.addEventListener('input', () => {
  const palabras = normalizar(filtro.value).split(/\s+/).filter(Boolean);
  let visibles = 0;
  for (const seccion of listas.children) {
    let enLista = 0;
    for (const t of seccion.querySelectorAll('.tarjeta')) {
      t.hidden = !palabras.every((p) => t.dataset.texto.includes(p));
      if (!t.hidden) enLista++;
    }
    seccion.hidden = enLista === 0;
    visibles += enLista;
  }
  vacio.hidden = visibles > 0;
});

document.body.append(
  el('header', { className: 'barra' }, marca, nav, filtro),
  el('main', {}, el('div', { className: 'titulo' }, el('h1', { textContent: MENU.titulo }), el('p', { textContent: MENU.intro })), listas, vacio),
  ventana,
);

const abrirDesdeUrl = () => {
  const t = porId.get(decodeURIComponent(location.hash.slice(1)));
  if (t) abrir(t);
};
addEventListener('hashchange', abrirDesdeUrl);
abrirDesdeUrl();
