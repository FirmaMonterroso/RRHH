(function () {
  'use strict';
  const plano = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CORTA_MAX = 12;
  const PALOMA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const FLECHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  let pop = null, actual = null, activo = -1, vista = [], cuenta = 0;

  function asegurarPop() {
    if (pop) return pop;
    pop = document.createElement('div');
    pop.className = 'rh-combo-pop';
    pop.id = 'rhComboLista';
    pop.setAttribute('role', 'listbox');
    pop.hidden = true;
    pop.addEventListener('mousedown', ev => ev.preventDefault());
    pop.addEventListener('click', ev => {
      const op = ev.target.closest('[data-i]');
      if (op && actual) elegir(actual, vista[+op.dataset.i]);
    });
    document.body.appendChild(pop);
    return pop;
  }

  function opciones(c) {
    if (c.sug) return [...c.lista.options].filter(o => o.value).map(o => ({ v: o.value, t: o.value, sub: '', grupo: '', dis: false, q: plano(o.value) }));
    return [...c.sel.options].map(o => ({
      v: o.value,
      t: o.text,
      sub: o.dataset.sub || '',
      grupo: o.parentNode && o.parentNode.tagName === 'OPTGROUP' ? o.parentNode.label : '',
      dis: o.disabled,
      q: plano(o.text + ' ' + (o.dataset.clave || '') + ' ' + (o.dataset.sub || ''))
    })).filter(o => o.v !== '' || !c.vacio || c.corta);
  }

  function pintarEntrada(c) {
    if (c.sug) return;
    const o = c.sel.selectedOptions[0];
    const vacia = !o || o.value === '';
    if (c.corta) {
      const tx = o ? o.text.trim() : '', nada = !tx || /^[—–-]$/.test(tx);
      c.txt.textContent = nada ? 'Escoja una opción' : tx;
      c.inp.classList.toggle('vacia', vacia);
      c.inp.title = nada ? 'Toque para escoger una opción' : `${tx}. Toque para cambiar`;
      c.inp.disabled = c.sel.disabled;
      return;
    }
    c.vacio = !!(c.sel.options[0] && c.sel.options[0].value === '');
    const ph = c.sel.dataset.buscarPh || 'Escriba o escoja';
    const textoVacio = c.vacio ? c.sel.options[0].text.trim() : '';
    c.inp.placeholder = textoVacio && !/^[—–-]?$/.test(textoVacio) ? textoVacio : ph;
    c.inp.value = vacia ? '' : o.text;
    c.inp.title = vacia ? (c.sel.title || ph) : (o.dataset.sub ? `${o.text} · ${o.dataset.sub}` : o.text);
    c.inp.disabled = c.sel.disabled;
    c.btn.disabled = c.sel.disabled;
    c.escrito = false;
  }

  function colocar() {
    if (!actual || pop.hidden) return;
    const r = actual.caja.getBoundingClientRect();
    const vv = window.visualViewport;
    const alto = vv ? vv.height + vv.offsetTop : window.innerHeight;
    const abajo = alto - r.bottom - 8, arriba = r.top - 8;
    const haciaArriba = abajo < 200 && arriba > abajo;
    const max = Math.max(120, Math.min(372, haciaArriba ? arriba : abajo));
    const ancho = Math.min(window.innerWidth - 16, Math.max(r.width, 290));
    pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - ancho - 8)) + 'px';
    pop.style.width = ancho + 'px';
    pop.style.maxHeight = max + 'px';
    pop.classList.toggle('arriba', haciaArriba);
    if (haciaArriba) { pop.style.top = ''; pop.style.bottom = (window.innerHeight - r.top + 4) + 'px'; }
    else { pop.style.bottom = ''; pop.style.top = (r.bottom + 4) + 'px'; }
  }

  function filaCorta(o, sel) {
    const g = /^(.*\S)\s+\(([^()]+)\)$/.exec(o.t);
    return `<span class="rh-combo-v" aria-hidden="true">${o.v === sel ? PALOMA : ''}</span><span class="rh-combo-t"><span>${escH(g ? g[1] : o.t.trim() || '—')}</span>${g ? `<small>${escH(g[2])}</small>` : ''}</span>`;
  }

  function pintarLista(c, filtro) {
    const todas = opciones(c);
    const palabras = plano(filtro).split(/\s+/).filter(Boolean);
    vista = palabras.length ? todas.filter(o => palabras.every(p => o.q.includes(p))) : todas;
    const sel = c.sug ? c.inp.value.trim() : c.sel.value;
    let html = '', grupo = null;
    vista.forEach((o, i) => {
      if (o.grupo && o.grupo !== grupo) { grupo = o.grupo; html += `<div class="rh-combo-grupo" role="presentation">${escH(grupo)}</div>`; }
      html += `<div class="rh-combo-op${o.dis ? ' apagada' : ''}" role="option" id="rhComboOp${i}" data-i="${i}" aria-selected="${o.v === sel ? 'true' : 'false'}"${o.dis ? ' aria-disabled="true"' : ''}>${c.corta ? filaCorta(o, sel) : `<b>${escH(o.t)}</b>${o.sub ? `<small>${escH(o.sub)}</small>` : ''}`}</div>`;
    });
    if (c.corta) { if (!vista.length) html = '<div class="rh-combo-nada">Todavía no hay opciones en esta lista.</div>'; }
    else if (!vista.length && c.sug) html = `<div class="rh-combo-nada">«${escH(filtro.trim())}» no está en la lista. Puede dejarlo escrito así.</div>`;
    else if (!vista.length) html = `<div class="rh-combo-nada">Nada coincide con «${escH(filtro.trim())}». Pruebe con otra parte del nombre o con el código.</div>`;
    else {
      const [uno, varios] = ((c.sel && c.sel.dataset.buscarCuenta) || 'opción|opciones').split('|');
      const n = todas.length, tx = n === 1 ? uno : varios;
      html += `<div class="rh-combo-pie" role="presentation">${palabras.length && vista.length < n ? `${vista.length} de ${n} ${tx}` : `${n} ${tx} · escriba para filtrar`}</div>`;
    }
    pop.innerHTML = html;
    pop.classList.toggle('corta', !!c.corta);
    pop.setAttribute('aria-label', c.etiqueta || 'Opciones');
    const iSel = vista.findIndex(o => o.v === sel);
    marcar(c, c.corta ? Math.max(iSel, vista.length ? 0 : -1) : palabras.length ? vista.findIndex(o => !o.dis) : iSel);
  }

  function marcar(c, i) {
    activo = i;
    pop.querySelectorAll('.rh-combo-op.activo').forEach(x => x.classList.remove('activo'));
    const el = i >= 0 ? pop.querySelector(`#rhComboOp${i}`) : null;
    if (el) { el.classList.add('activo'); c.inp.setAttribute('aria-activedescendant', el.id); el.scrollIntoView({ block: 'nearest' }); }
    else c.inp.removeAttribute('aria-activedescendant');
  }

  function abrir(c, filtro) {
    asegurarPop();
    if (actual && actual !== c) cerrar(actual);
    actual = c;
    pintarLista(c, filtro || '');
    pop.hidden = false;
    c.caja.classList.add('abierto');
    c.inp.setAttribute('aria-expanded', 'true');
    colocar();
    requestAnimationFrame(() => pop.classList.add('visible'));
  }

  function cerrar(c) {
    if (!pop || actual !== c) return;
    pop.classList.remove('visible');
    pop.hidden = true;
    pop.innerHTML = '';
    c.caja.classList.remove('abierto');
    c.inp.setAttribute('aria-expanded', 'false');
    c.inp.removeAttribute('aria-activedescendant');
    actual = null; activo = -1; vista = [];
  }

  function elegir(c, o) {
    if (!o || o.dis) return;
    if (c.sug) {
      const otro = c.inp.value !== o.v;
      cerrar(c);
      if (!otro) return;
      c.inp.value = o.v;
      c.quieta = true;
      c.inp.dispatchEvent(new Event('input', { bubbles: true }));
      c.inp.dispatchEvent(new Event('change', { bubbles: true }));
      c.quieta = false;
      return;
    }
    const cambio = c.sel.value !== o.v;
    c.sel.value = o.v;
    cerrar(c);
    pintarEntrada(c);
    if (cambio) {
      c.sel.dispatchEvent(new Event('input', { bubbles: true }));
      c.sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function mover(c, paso) {
    if (!vista.length) return;
    let i = activo;
    for (let n = 0; n < vista.length; n++) {
      i = i < 0 ? (paso > 0 ? 0 : vista.length - 1) : (i + paso + vista.length) % vista.length;
      if (!vista[i].dis) break;
    }
    marcar(c, i);
  }

  function alSalir(c) {
    if (c.escrito) {
      const t = c.inp.value.trim();
      if (!t && c.vacio && c.sel.value !== '') { elegir(c, { v: '', t: '' }); return; }
      if (t) {
        const exacta = opciones(c).filter(o => !o.dis && plano(o.t) === plano(t));
        if (exacta.length === 1) { elegir(c, exacta[0]); return; }
      }
    }
    cerrar(c);
    pintarEntrada(c);
  }

  const valorSel = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  function seguir(c) {
    Object.defineProperty(c.sel, 'value', { configurable: true, get() { return valorSel.get.call(this); }, set(v) { valorSel.set.call(this, v); if (actual !== c) pintarEntrada(c); } });
    c.sel.focus = o => c.inp.focus(o);
    c.sel.addEventListener('change', () => { if (actual !== c) pintarEntrada(c); });
    new MutationObserver(() => { if (actual === c) pintarLista(c, c.escrito ? c.inp.value : ''); else pintarEntrada(c); })
      .observe(c.sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  }
  function ocultar(sel) {
    sel.classList.add('rh-combo-oculto');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
  }

  function acortar(sel) {
    if (sel.dataset.combo || !sel.isConnected) return;
    sel.dataset.combo = '1';
    if (!sel.id) sel.id = 'rhCombo' + (++cuenta);
    const caja = document.createElement('div');
    caja.className = 'rh-combo';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'm-entrada rh-combo-boton';
    b.id = sel.id + '_lista';
    b.setAttribute('role', 'combobox');
    b.setAttribute('aria-haspopup', 'listbox');
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'rhComboLista');
    b.innerHTML = `<span></span>${FLECHA}`;
    const lab = document.querySelector(`label[for="${CSS.escape(sel.id)}"]`);
    const etiqueta = sel.getAttribute('aria-label') || (lab ? lab.textContent.replace('*', '').trim() : '') || sel.title || '';
    if (lab) lab.htmlFor = b.id; else b.setAttribute('aria-label', etiqueta || 'Escoger de la lista');
    sel.parentNode.insertBefore(caja, sel);
    caja.append(b, sel);
    ocultar(sel);
    const c = { sel, inp: b, txt: b.firstChild, caja, etiqueta, corta: true, escrito: false, vacio: false };
    sel._combo = c;
    pintarEntrada(c);
    seguir(c);
    const letra = k => {
      const t = plano(k), de = i => vista.findIndex((o, n) => n > i && !o.dis && plano(o.t).startsWith(t));
      const n = de(activo) >= 0 ? de(activo) : de(-1);
      if (n >= 0) marcar(c, n);
    };
    b.addEventListener('click', () => { if (actual === c) { cerrar(c); return; } b.focus({ preventScroll: true }); abrir(c, ''); });
    b.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== b) cerrar(c); }, 0));
    b.addEventListener('keydown', ev => {
      const k = ev.key, abierta = actual === c, sola = k.length === 1 && k !== ' ' && !ev.ctrlKey && !ev.metaKey && !ev.altKey;
      if (k === 'ArrowDown' || k === 'ArrowUp') { ev.preventDefault(); if (abierta) mover(c, k === 'ArrowDown' ? 1 : -1); else abrir(c, ''); }
      else if (k === 'Enter' || k === ' ') { ev.preventDefault(); if (abierta) elegir(c, vista[activo]); else abrir(c, ''); }
      else if (k === 'Escape' && abierta) { ev.preventDefault(); ev.stopPropagation(); cerrar(c); }
      else if ((k === 'Home' || k === 'End') && abierta) { ev.preventDefault(); marcar(c, k === 'Home' ? 0 : vista.length - 1); }
      else if (sola) { ev.preventDefault(); if (!abierta) abrir(c, ''); letra(k); }
    });
  }

  function sugerir(inp) {
    const lista = document.getElementById(inp.getAttribute('list') || '');
    if (inp.dataset.combo || !lista) return;
    inp.dataset.combo = '1';
    inp.removeAttribute('list');
    inp.classList.add('rh-combo-sug');
    inp.setAttribute('role', 'combobox');
    inp.setAttribute('aria-autocomplete', 'list');
    inp.setAttribute('aria-expanded', 'false');
    inp.setAttribute('aria-controls', 'rhComboLista');
    const lab = inp.id && document.querySelector(`label[for="${CSS.escape(inp.id)}"]`);
    const c = { sug: true, inp, lista, caja: inp, etiqueta: lab ? lab.textContent.replace('*', '').trim() : '' };
    inp.addEventListener('click', () => { if (actual !== c && !inp.disabled && !inp.readOnly) { abrir(c, ''); inp.select(); } });
    inp.addEventListener('input', () => { if (!c.quieta) abrir(c, inp.value); });
    inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) cerrar(c); }, 0));
    inp.addEventListener('keydown', ev => {
      const k = ev.key, abierta = actual === c;
      if (k === 'ArrowDown' || k === 'ArrowUp') { ev.preventDefault(); if (abierta) mover(c, k === 'ArrowDown' ? 1 : -1); else abrir(c, ''); }
      else if (k === 'Enter' && abierta) { ev.preventDefault(); ev.stopPropagation(); if (activo >= 0) elegir(c, vista[activo]); else cerrar(c); }
      else if (k === 'Escape' && abierta) { ev.preventDefault(); ev.stopPropagation(); cerrar(c); }
      else if (k === 'Tab' && abierta) cerrar(c);
    });
  }

  function mejorar(sel) {
    if (sel.dataset.combo || !sel.isConnected) return;
    sel.dataset.combo = '1';
    if (!sel.id) sel.id = 'rhCombo' + (++cuenta);
    const caja = document.createElement('div');
    caja.className = 'rh-combo';
    if (sel.dataset.buscarClase) caja.className += ' ' + sel.dataset.buscarClase;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'm-entrada rh-combo-entrada';
    inp.id = sel.id + '_buscar';
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.setAttribute('autocapitalize', 'off');
    inp.setAttribute('role', 'combobox');
    inp.setAttribute('aria-autocomplete', 'list');
    inp.setAttribute('aria-expanded', 'false');
    inp.setAttribute('aria-controls', 'rhComboLista');
    const lab = sel.id && document.querySelector(`label[for="${CSS.escape(sel.id)}"]`);
    const etiqueta = sel.getAttribute('aria-label') || (lab ? lab.textContent.replace('*', '').trim() : '') || sel.title || '';
    if (lab) lab.htmlFor = inp.id; else if (etiqueta) inp.setAttribute('aria-label', etiqueta);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rh-combo-flecha';
    btn.tabIndex = -1;
    btn.title = etiqueta ? `Ver toda la lista de ${etiqueta.toLowerCase()}` : 'Ver toda la lista';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = FLECHA;
    sel.parentNode.insertBefore(caja, sel);
    caja.append(inp, btn, sel);
    ocultar(sel);
    const c = { sel, inp, btn, caja, etiqueta, escrito: false, vacio: false };
    sel._combo = c;
    pintarEntrada(c);
    seguir(c);

    inp.addEventListener('focus', () => { pintarEntrada(c); inp.select(); });
    inp.addEventListener('mousedown', () => { if (actual !== c && !inp.disabled) setTimeout(() => { abrir(c, ''); inp.select(); }, 0); });
    inp.addEventListener('input', () => { c.escrito = true; abrir(c, inp.value); });
    inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) alSalir(c); }, 0));
    inp.addEventListener('keydown', ev => {
      const k = ev.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        ev.preventDefault();
        if (actual !== c) { abrir(c, ''); return; }
        mover(c, k === 'ArrowDown' ? 1 : -1);
      } else if (k === 'Enter') {
        if (actual === c) { ev.preventDefault(); if (activo >= 0) elegir(c, vista[activo]); }
      } else if (k === 'Escape') {
        if (actual === c) { ev.preventDefault(); ev.stopPropagation(); cerrar(c); pintarEntrada(c); inp.select(); }
      } else if (k === 'Tab') {
        if (actual === c && c.escrito && activo >= 0) elegir(c, vista[activo]);
      } else if (k === 'Home' || k === 'End') {
        if (actual === c && !c.escrito) { ev.preventDefault(); marcar(c, k === 'Home' ? 0 : vista.length - 1); }
      }
    });
    btn.addEventListener('mousedown', ev => ev.preventDefault());
    btn.addEventListener('click', () => {
      if (actual === c) { cerrar(c); pintarEntrada(c); return; }
      inp.focus();
      abrir(c, '');
    });
  }

  const recuerdo = {};
  function caja(id, ph, n, umbral = 10) {
    if (n <= umbral) return '';
    const A = window.RRHHApp;
    return `<div class="rh-buscador">${A.svg('buscar')}<input class="m-entrada" id="${escH(id)}" type="search" data-filtrar placeholder="${escH(ph)}" aria-label="${escH(ph)}" autocomplete="off" value="${escH(recuerdo[id] || '')}"></div><p class="m-texto-suave rh-filtro-nada" hidden></p>`;
  }
  function filtrar(inp) {
    if (inp.id) recuerdo[inp.id] = inp.value;
    const zona = inp.closest('.rh-lista') || inp.closest('.m-tarjeta') || document;
    const items = zona.querySelectorAll('ul.rh-filas > li, ul.rh-planilla > li, table tbody > tr');
    const palabras = plano(inp.value).split(/\s+/).filter(Boolean);
    let vis = 0;
    items.forEach(li => {
      const ok = !palabras.length || palabras.every(w => plano(li.textContent + ' ' + (li.dataset.clave || '')).includes(w));
      li.hidden = !ok;
      if (ok) vis++;
    });
    const nada = zona.querySelector('.rh-filtro-nada');
    if (nada) { nada.hidden = vis > 0 || !palabras.length; nada.textContent = `Nada coincide con «${inp.value.trim()}». Pruebe con otra parte del nombre o con el código.`; }
  }
  function revisar(raiz) {
    if (!raiz || raiz.nodeType !== 1) return;
    const una = s => { if (s.multiple || s.size > 1) return; if (s.hasAttribute('data-buscar') || s.options.length > CORTA_MAX) mejorar(s); else acortar(s); };
    if (raiz.matches('select')) una(raiz);
    raiz.querySelectorAll('select').forEach(una);
    if (raiz.matches('input[list]')) sugerir(raiz);
    raiz.querySelectorAll('input[list]').forEach(sugerir);
    const fs = raiz.matches('input[data-filtrar]') ? [raiz] : raiz.querySelectorAll('input[data-filtrar]');
    fs.forEach(i => { if (i.value) filtrar(i); });
  }

  function iniciar() {
    revisar(document.body);
    new MutationObserver(lista => {
      for (const m of lista) m.addedNodes.forEach(revisar);
      if (actual && !actual.caja.isConnected) cerrar(actual);
    }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('input', ev => { const t = ev.target; if (t && t.matches && t.matches('input[data-filtrar]')) filtrar(t); });
    document.addEventListener('pointerdown', ev => { if (actual && (actual.corta || actual.sug) && !actual.caja.contains(ev.target) && !pop.contains(ev.target)) cerrar(actual); }, true);
    window.addEventListener('resize', colocar);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', colocar);
    document.addEventListener('scroll', ev => { if (actual && !(pop && pop.contains(ev.target))) colocar(); }, true);
  }

  function persona(lista, id, elegido, o = {}) {
    const A = window.RRHHApp;
    const ord = lista.slice().sort((a, b) => A.nombreDe(a).localeCompare(A.nombreDe(b), 'es'));
    const depto = e => A.catNombre('departamento_id', e.departamento_id) || 'Sin departamento';
    const grupos = o.agrupar === false ? [['', ord]] : [...ord.reduce((m, e) => m.set(depto(e), (m.get(depto(e)) || []).concat(e)), new Map())].sort((a, b) => a[0] === 'Sin departamento' ? 1 : b[0] === 'Sin departamento' ? -1 : a[0].localeCompare(b[0], 'es'));
    const una = e => {
      const puesto = A.catNombre('puesto_id', e.puesto_id) || '';
      const sub = [e.codigo, puesto, e.estado === 'baja' ? 'de baja' : ''].filter(Boolean).join(' · ');
      const clave = [e.codigo, e.dpi, puesto, e.telefono].filter(Boolean).join(' ');
      return `<option value="${escH(e.id)}" data-sub="${escH(sub)}" data-clave="${escH(clave + ' ' + depto(e))}"${e.id === elegido ? ' selected' : ''}>${escH(A.nombreDe(e))}</option>`;
    };
    const ops = grupos.length > 1 ? grupos.map(([g, l]) => `<optgroup label="${escH(g)}">${l.map(una).join('')}</optgroup>`).join('') : ord.map(una).join('');
    return `<select class="m-entrada" id="${escH(id)}" data-buscar data-buscar-cuenta="persona|personas" data-buscar-ph="Escriba nombre, código, DPI o puesto"${o.apagado ? ' disabled' : ''}><option value="">${escH(o.vacio || 'Escoja a la persona')}</option>${ops}</select>`;
  }

  window.RRHHBuscador = { mejorar, revisar, persona, plano, caja, filtrar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
