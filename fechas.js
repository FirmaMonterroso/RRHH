(() => {
  if (window.MonterrosoMes) return;
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const p2 = n => String(n).padStart(2, '0'), isoD = (y, m, d) => y + '-' + p2(m) + '-' + p2(d);
  const hoyD = () => { const d = new Date(); return isoD(d.getFullYear(), d.getMonth() + 1, d.getDate()); }, hoyM = () => hoyD().slice(0, 7);
  const okM = v => /^\d{4}-\d{2}$/.test(v || ''), okD = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '');
  const masM = (m, n) => { let [y, k] = m.split('-').map(Number); k += n; y += Math.floor((k - 1) / 12); k = ((k - 1) % 12 + 12) % 12 + 1; return y + '-' + p2(k); };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const largoM = m => cap(MESES[Number(m.slice(5, 7)) - 1]) + ' ' + m.slice(0, 4);
  const largoD = v => DIAS[(new Date(v + 'T12:00:00').getDay() + 6) % 7] + ' ' + Number(v.slice(8)) + ' de ' + MESES[Number(v.slice(5, 7)) - 1] + ' de ' + v.slice(0, 4);
  const verD = v => (okD(v) ? v.slice(8) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4) : '');
  const diasMes = (y, m) => new Date(y, m, 0).getDate();
  const masD = (v, n) => { const d = new Date(v + 'T12:00:00'); d.setDate(d.getDate() + n); return isoD(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
  const leerD = t => { t = String(t || '').trim(); if (!t) return ''; if (okD(t)) t = t.slice(8) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4); const m = t.match(/^(\d{1,2})[\/\-. ](\d{1,2})(?:[\/\-. ](\d{2,4}))?$/) || t.match(/^(\d{2})(\d{2})(\d{4}|\d{2})?$/); if (!m) return null; let y = m[3] ? Number(m[3]) : new Date().getFullYear(); if (y < 100) y += 2000; const mm = Number(m[2]), d = Number(m[1]); if (mm < 1 || mm > 12 || d < 1 || d > diasMes(y, mm)) return null; return isoD(y, mm, d); };
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const IZQ = 'm15 6-6 6 6 6', DER = 'm9 6 6 6-6 6', ABA = 'm6 9 6 6 6-6', CAL = 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z';
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'), lee = i => desc.get.call(i);
  const leerI = (t, i) => { const x = String(t || '').trim().replace(/\s+/g, '').replace(/[\/\-.]+$/, ''); if (!i || !x) return leerD(t);
    const v = lee(i), mn = i.min || '', mx = i.max || '', h = hoyD(), ref = okD(v) ? v : mn && h < mn ? mn : mx && h > mx ? mx : h;
    let m = x.match(/^(\d{1,2})$/); if (m) { const y = Number(ref.slice(0, 4)), mm = Number(ref.slice(5, 7)), d = Number(m[1]); return d >= 1 && d <= diasMes(y, mm) ? isoD(y, mm, d) : null; }
    m = x.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.]?$/) || x.match(/^(\d{2})(\d{2})$/); if (!m) return leerD(t);
    const d = Number(m[1]), mm = Number(m[2]); if (mm < 1 || mm > 12) return null; const y0 = Number(ref.slice(0, 4)), t0 = new Date(ref + 'T12:00:00').getTime();
    const c = [y0 - 1, y0, y0 + 1].filter(y => d >= 1 && d <= diasMes(y, mm)).map(y => isoD(y, mm, d)); if (!c.length) return null;
    const dentro = c.filter(z => (!mn || z >= mn) && (!mx || z <= mx)), l = dentro.length ? dentro : c;
    return l.sort((a, b) => Math.abs(new Date(a + 'T12:00:00') - t0) - Math.abs(new Date(b + 'T12:00:00') - t0))[0]; };
  const fechaSola = i => { const mn = i.min || '', mx = i.max || '', h = hoyD(); return mn && h < mn ? mn : mx && h > mx ? mx : h; };
  const fNueva = (c, i) => ![...c.querySelectorAll('input, textarea')].some(x => { if (x === i || x.disabled || x.classList.contains('rh-fsel-t') || x.closest('.rh-buscar-local')) return false; const ty = (x.getAttribute('type') || '').toLowerCase(); if (ty === 'hidden') return /(^|[_-])id$/i.test(x.name || '') && !!x.value; if (/^(checkbox|radio|button|submit|reset|file|search|range|color|image)$/.test(ty)) return false; return String(x.value || '').trim() !== ''; });
  const etq = i => { const l = i.closest('label'), s = l && l.querySelector(':scope > span'), f = !s && i.id ? document.querySelector('label[for="' + CSS.escape(i.id) + '"]') : null; return (s ? s.textContent : f ? f.textContent : i.getAttribute('aria-label') || (tipo(i) === 'date' ? 'Fecha' : 'Mes')).replace(/\s*\*\s*$/, '').trim(); };
  const quieto = i => i.disabled || i.readOnly;
  const tipo = i => (i.getAttribute('type') || '').toLowerCase();
  const VIVOS = new Set();
  let ab = null;
  function cerrar(foco) { if (!ab) return; const { pop, fondo, b, fo } = ab; if (fo) fo.setAttribute('aria-expanded', 'false'); pop.classList.add('rh-fch-sale'); pop.style.pointerEvents = 'none'; setTimeout(() => pop.remove(), 170); if (fondo) { fondo.classList.add('rh-fondo-sale'); setTimeout(() => fondo.remove(), 170); } b.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', ab.fuera, true); removeEventListener('keydown', ab.tecla, true); removeEventListener('resize', ab.tam); ab = null; if (foco) (fo || b).focus(); }
  function poner(i, v) { desc.set.call(i, v); pintar(i); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }
  const parM = i => { if (!/^hasta/i.test(etq(i))) return null; let p = i.parentElement; for (let n = 0; p && n < 4; n++, p = p.parentElement) { const o = [...p.querySelectorAll('input[type=month]')].find(x => x !== i && /^desde/i.test(etq(x))); if (o) return o; } return null; };
  const limM = i => { const d = parM(i), dv = d && lee(d); let mn = i.min || '2000-01'; if (okM(dv) && dv > mn) mn = dv; return { mn, mx: i.max || (Number(hoyM().slice(0, 4)) + 2) + '-12' }; };
  const ruletaMes = (sp, vieja, d) => { if (!sp || !sp.animate || !d || vieja == null || !sp.isConnected || !sp.offsetParent) return; const nt = sp.textContent; if (!nt || nt === vieja) return; const E = 'cubic-bezier(0.23, 1, 0.32, 1)'; if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { try { sp.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 200, easing: E }); } catch (x) { } return; } const n = document.createElement('span'), v = document.createElement('span'); n.className = 'rh-rul-n'; v.className = 'rh-rul-v'; v.setAttribute('aria-hidden', 'true'); n.textContent = nt; v.textContent = vieja; sp.textContent = ''; sp.append(n, v); const o = { duration: 380, easing: 'linear' }, x0 = d > 0 ? 36 : -36; let a = null; try { a = n.animate([{ transform: `translateX(${x0}%)`, opacity: 0 }, { transform: `translateX(${x0}%)`, opacity: 0, offset: 0.32, easing: E }, { transform: 'translateX(0%)', opacity: 1 }], o); v.animate([{ transform: 'translateX(0%)', opacity: 1, easing: E }, { transform: `translateX(${-x0}%)`, opacity: 0, offset: 0.4 }, { transform: `translateX(${-x0}%)`, opacity: 0 }], o); } catch (x) { } const fin = () => { if (sp._rul !== a) return; sp._rul = null; if (n.parentNode === sp) sp.textContent = n.textContent; }; sp._rul = a; if (a) a.onfinish = fin; setTimeout(() => { if (sp._rul === a) fin(); }, 600); };
  function pintar(i) {
    const w = i._mf; if (!w) return; const v = lee(i), q = quieto(i);
    if (w.classList.contains('rh-mesel')) {
      const b = w.querySelector('.rh-mesel-b'), { mn, mx } = limM(i), [a, s] = w.querySelectorAll('.rh-mesel-f'); if (!b || !a || !s) return;
      { const sp = b.querySelector('span'), nt = okM(v) ? largoM(v) : 'Escoger mes', vj = sp._v; if (sp._t !== nt) { const vt = sp._t; sp.textContent = nt; sp._t = nt; if (vj && okM(v) && vj !== v) ruletaMes(sp, vt, v > vj ? 1 : -1); } sp._v = okM(v) ? v : ''; } b.classList.toggle('vacio', !okM(v)); b.disabled = q; b.title = (okM(v) ? largoM(v) + '. ' : '') + 'Toca para escoger otro mes';
      a.disabled = q || !okM(v) || masM(v, -1) < mn; s.disabled = q || !okM(v) || masM(v, 1) > mx;
      a.title = okM(v) ? 'Pasa a ' + largoM(masM(v, -1)) : 'Primero escoge un mes'; s.title = okM(v) ? 'Pasa a ' + largoM(masM(v, 1)) : 'Primero escoge un mes';
    } else {
      const t = w.querySelector('.rh-fsel-t'), cb = w.querySelector('.rh-fsel-b'); if (!t || !cb) return; if (document.activeElement !== t) { t.value = verD(v); t.classList.remove('mal'); }
      t.disabled = i.disabled; t.readOnly = i.readOnly; cb.disabled = q; t.title = okD(v) ? cap(largoD(v)) : 'Escribe la fecha como 28/11/2026 o escógela en el calendario';
      w.querySelectorAll('.rh-fsel-f').forEach(f => { const n = okD(v) ? masD(v, Number(f.dataset.d)) : ''; f.disabled = q || !n || (i.min && n < i.min) || (i.max && n > i.max); f.title = n ? 'Pasa al ' + largoD(n) : 'Primero escribe o escoge una fecha'; });
      { const hb = w.querySelector('.rh-fsel-hoy'); if (hb) { const h = (d0 => d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0'))(new Date()), fuera = (i.min && h < i.min) || (i.max && h > i.max); hb.disabled = !!(q || fuera); hb.setAttribute('aria-pressed', String(v === h)); hb.title = fuera ? 'Hoy queda fuera de las fechas permitidas' : 'Pone la fecha de hoy: ' + largoD(h); } }
    }
    w.classList.remove('mal');
  }
  const fl = (k, d, l, x) => `<button type="button" class="m-icono-btn rh-pm-flecha" data-mf-${k}="${d}" aria-label="${l}" title="${l}"${x ? ' disabled' : ''}>${svg(d < 0 ? IZQ : DER)}</button>`;
  function panelM(i, st) {
    const { pop } = ab, v = lee(i), { mn, mx } = limM(i), h = hoyM(), yh = Number(h.slice(0, 4)), ymn = Number(mn.slice(0, 4)), ymx = Number(mx.slice(0, 4));
    let cab, cel;
    if (st.anios) { cab = `${fl('paso', -1, 'Años anteriores', st.ini <= ymn)}<span class="rh-pm-titulo">${st.ini} – ${st.ini + 11}</span>${fl('paso', 1, 'Años siguientes', st.ini + 11 >= ymx)}`;
      cel = Array.from({ length: 12 }, (_, k) => st.ini + k).map(a => (a < ymn || a > ymx ? '<span></span>' : `<button type="button" class="rh-pm-celda${okM(v) && a === Number(v.slice(0, 4)) ? ' es-elegido' : ''}${a === yh ? ' es-hoy' : ''}" data-mf-anio="${a}" title="${a}">${a}</button>`)).join('');
    } else { cab = `${fl('paso', -1, 'Año anterior', st.anio <= ymn)}<button type="button" class="rh-pm-titulo rh-pm-anio" data-mf-anios title="Escoger el año">${st.anio}${svg(ABA)}</button>${fl('paso', 1, 'Año siguiente', st.anio >= ymx)}`;
      cel = CORTOS.map((n, k) => { const m = st.anio + '-' + p2(k + 1); return `<button type="button" class="rh-pm-celda${m === v ? ' es-elegido' : ''}${m === h ? ' es-hoy' : ''}${m > h ? ' es-futuro' : ''}" data-mf-val="${m}" aria-label="${largoM(m)}${m === h ? ' (mes en curso)' : ''}" title="${largoM(m)}"${m === v ? ' aria-current="true"' : ''}${m < mn || m > mx ? ' disabled' : ''}>${n}</button>`; }).join(''); }
    const pie = (h >= mn && h <= mx ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-mf-val="${h}" title="Pone ${largoM(h)}"${h === v ? ' disabled' : ''}>Mes en curso <small>${CORTOS[Number(h.slice(5)) - 1]}</small></button>` : '') + (i.required ? '' : `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-mf-quitar title="Deja el campo sin mes"${okM(v) ? '' : ' disabled'}>Quitar</button>`);
    pop.innerHTML = `<div class="rh-pm-cab">${cab}</div><div class="rh-pm-rejilla">${cel}</div>${pie ? `<div class="rh-pm-pie">${pie}</div>` : ''}`;
    pop.querySelectorAll('[data-mf-paso]').forEach(x => x.addEventListener('click', () => { const d = Number(x.dataset.mfPaso); if (st.anios) st.ini += d * 12; else st.anio += d; panelM(i, st); const f = pop.querySelector(`[data-mf-paso="${d}"]`); (f && !f.disabled ? f : pop.querySelector('.rh-pm-celda')).focus(); }));
    const ta = pop.querySelector('[data-mf-anios]'); if (ta) ta.addEventListener('click', () => { st.anios = true; st.ini = Math.max(ymn, Math.min(st.anio - 5, ymx - 11)); panelM(i, st)(); });
    pop.querySelectorAll('[data-mf-anio]').forEach(x => x.addEventListener('click', () => { st.anio = Number(x.dataset.mfAnio); st.anios = false; panelM(i, st)(); }));
    return enlazarPie(i, pop);
  }
  function panelD(i, st) {
    const { pop } = ab, v = lee(i), h = hoyD(), mn = i.min || '', mx = i.max || '';
    let cab, cuerpo;
    if (st.meses) { cab = `${fl('paso', -1, 'Año anterior')}<span class="rh-pm-titulo">${st.y}</span>${fl('paso', 1, 'Año siguiente')}`;
      const r = okD(v) ? v : h; cuerpo = `<div class="rh-pm-rejilla">${CORTOS.map((n, k) => `<button type="button" class="rh-pm-celda${st.y === Number(r.slice(0, 4)) && k + 1 === Number(r.slice(5, 7)) ? ' es-elegido' : ''}" data-mf-mes="${k + 1}" title="${cap(MESES[k])} de ${st.y}">${n}</button>`).join('')}</div>`;
    } else { const pri = (new Date(st.y, st.m - 1, 1).getDay() + 6) % 7, n = diasMes(st.y, st.m); let c = ''; for (let k = 0; k < pri; k++) c += '<span></span>';
      for (let d = 1; d <= n; d++) { const x = isoD(st.y, st.m, d); c += `<button type="button" class="rh-fs-dia${x === v ? ' es-elegido' : ''}${x === h ? ' es-hoy' : ''}" data-mf-val="${x}" aria-label="${largoD(x)}" title="${cap(largoD(x))}"${x === v ? ' aria-current="true"' : ''}${(mn && x < mn) || (mx && x > mx) ? ' disabled' : ''}>${d}</button>`; }
      cab = `${fl('paso', -1, 'Mes anterior')}<button type="button" class="rh-pm-titulo rh-pm-anio" data-mf-meses title="Escoger el mes y el año">${cap(MESES[st.m - 1])} ${st.y}${svg(ABA)}</button>${fl('paso', 1, 'Mes siguiente')}`;
      cuerpo = `<div class="rh-fs-sem" aria-hidden="true"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="rh-fs-dias">${c}</div>`; }
    const hd = !(mn && h < mn) && !(mx && h > mx);
    const pie = (hd ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-mf-val="${h}" title="Pone la fecha de hoy"${h === v ? ' disabled' : ''}>Hoy <small>${Number(h.slice(8))} ${CORTOS[Number(h.slice(5, 7)) - 1]}</small></button>` : '') + (i.required ? '' : `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-mf-quitar title="Deja el campo sin fecha"${okD(v) ? '' : ' disabled'}>Quitar</button>`);
    pop.innerHTML = `<div class="rh-pm-cab">${cab}</div>${cuerpo}${pie ? `<div class="rh-pm-pie">${pie}</div>` : ''}`;
    pop.querySelectorAll('[data-mf-paso]').forEach(x => x.addEventListener('click', () => { const d = Number(x.dataset.mfPaso); if (st.meses) st.y += d; else { st.m += d; if (st.m < 1) { st.m = 12; st.y--; } if (st.m > 12) { st.m = 1; st.y++; } } panelD(i, st); pop.querySelector(`[data-mf-paso="${d}"]`).focus(); }));
    const tm = pop.querySelector('[data-mf-meses]'); if (tm) tm.addEventListener('click', () => { st.meses = true; panelD(i, st)(); });
    pop.querySelectorAll('[data-mf-mes]').forEach(x => x.addEventListener('click', () => { st.m = Number(x.dataset.mfMes); st.meses = false; panelD(i, st)(); }));
    return enlazarPie(i, pop);
  }
  function enlazarPie(i, pop) {
    pop.querySelectorAll('[data-mf-val]').forEach(x => x.addEventListener('click', () => { cerrar(true); poner(i, x.dataset.mfVal); }));
    const q = pop.querySelector('[data-mf-quitar]'); if (q) q.addEventListener('click', () => { cerrar(true); poner(i, ''); });
    return () => (pop.querySelector('.es-elegido:not([disabled])') || pop.querySelector('.es-hoy:not([disabled])') || pop.querySelector('.rh-fs-dia:not([disabled]), .rh-pm-celda:not([disabled])') || pop.querySelector('button:not([disabled])')).focus();
  }
  function abrir(i) {
    const w = i._mf, b = w.querySelector('.rh-mesel-b, .rh-fsel-b'); if (ab && ab.b === b) { cerrar(true); return; } cerrar();
    const esD = tipo(i) === 'date', hoja = innerWidth < 600, pop = document.createElement('div');
    pop.className = 'rh-pop-mes rh-mesel-pop' + (hoja ? ' es-hoja' : ''); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Escoger ' + etq(i).toLowerCase());
    let fondo = null; if (hoja) { fondo = document.createElement('div'); fondo.className = 'rh-mesel-fondo'; document.body.appendChild(fondo); }
    document.body.appendChild(pop);
    if (!hoja) { const r = (i._ancla || (esD ? w : b)).getBoundingClientRect(), an = Math.min(320, innerWidth - 16), alto = esD ? 390 : 330, abajo = r.bottom + 8 + alto < innerHeight || r.top < alto + 16;
      pop.style.width = an + 'px'; pop.style.left = Math.round(Math.min(Math.max(8, esD ? r.right - an : r.left + r.width / 2 - an / 2), innerWidth - an - 8)) + 'px';
      pop.style.top = Math.round(abajo ? r.bottom + 8 : Math.max(8, r.top - 8 - alto)) + 'px'; pop.style.transformOrigin = (abajo ? 'top ' : 'bottom ') + (esD ? 'right' : 'center'); }
    const v = lee(i), fuera = e => { if (!pop.contains(e.target) && !w.contains(e.target) && !(i._ancla && i._ancla.contains(e.target))) cerrar(); };
    const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(true); return; } if (!pop.contains(document.activeElement)) return; const c = [...pop.querySelectorAll('.rh-fs-dia, .rh-pm-celda')], k = c.indexOf(document.activeElement); if (k < 0) return; const p = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: pop.querySelector('.rh-fs-dia') ? -7 : -3, ArrowDown: pop.querySelector('.rh-fs-dia') ? 7 : 3 }[e.key]; if (p) { e.preventDefault(); let n = k + p; while (c[n] && c[n].disabled) n += p; if (c[n]) c[n].focus(); } };
    ab = { pop, fondo, b, fuera, tecla, tam: () => cerrar(), fo: i._ancla && i._ancla.isConnected ? i._ancla : null }; if (ab.fo) ab.fo.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', fuera, true); addEventListener('keydown', tecla, true); addEventListener('resize', ab.tam);
    b.setAttribute('aria-expanded', 'true');
    if (esD) { const r = okD(v) ? v : hoyD(); panelD(i, { y: Number(r.slice(0, 4)), m: Number(r.slice(5, 7)), meses: false })(); }
    else panelM(i, { anio: Number((okM(v) ? v : hoyM()).slice(0, 4)), anios: false, ini: 0 })();
  }
  function mejorar(i) {
    if (i._mf || i.dataset.mesel === 'no') return;
    const esD = tipo(i) === 'date', w = document.createElement('span');
    if (esD) { w.className = 'rh-fsel' + (i.classList.contains('rh-celda-input') || i.closest('td') ? ' es-chico' : '');
      w.innerHTML = `<button type="button" class="rh-mesel-f rh-fsel-f" data-d="-1" aria-label="Día anterior">${svg(IZQ)}</button><input type="text" class="rh-fsel-t" inputmode="numeric" autocomplete="off" placeholder="dd/mm/aaaa"><button type="button" class="rh-fsel-b" aria-haspopup="dialog" aria-expanded="false" title="Abre el calendario">${svg(ABA)}</button>${i.hasAttribute('data-hoy') ? '<button type="button" class="rh-fsel-hoy" aria-label="Poner la fecha de hoy">Hoy</button>' : ''}<button type="button" class="rh-mesel-f rh-fsel-f" data-d="1" aria-label="Día siguiente">${svg(DER)}</button>`;
    } else { w.className = 'rh-mesel' + (i.dataset.mesel === 'grande' || i.closest('[data-mesel-grande], .dv-barra') ? ' es-grande' : '');
      w.innerHTML = `<button type="button" class="rh-mesel-f" data-d="-1" aria-label="Mes anterior">${svg(IZQ)}</button><button type="button" class="rh-mesel-b" aria-haspopup="dialog" aria-expanded="false"><span></span>${svg(ABA)}</button><button type="button" class="rh-mesel-f" data-d="1" aria-label="Mes siguiente">${svg(DER)}</button>`; }
    while (i.nextElementSibling && i.nextElementSibling.matches('.rh-mesel:not(.rh-msl), .rh-fsel') && !i.nextElementSibling._de) i.nextElementSibling.remove();
    w._de = i; i._mf = w; i.after(w); i.classList.add('rh-mesel-i'); i.tabIndex = -1; i.setAttribute('aria-hidden', 'true'); VIVOS.add(i);
    Object.defineProperty(i, 'value', { configurable: true, get() { return lee(this); }, set(x) { desc.set.call(this, x); pintar(this); } });
    const foco = esD ? w.querySelector('.rh-fsel-t') : w.querySelector('.rh-mesel-b');
    if (esD) { const t = foco; t.setAttribute('aria-label', etq(i)); w.querySelector('.rh-fsel-b').setAttribute('aria-label', 'Calendario de ' + etq(i).toLowerCase());
      const tomar = () => { const r = leerI(t.value, i); if (r === null) { t.classList.add('mal'); w.classList.add('mal'); t.title = 'Esa fecha no existe. Escríbela como 28/11/2026, o solo el día (28) o día y mes (28/11)'; return false; } if (r && ((i.min && r < i.min) || (i.max && r > i.max))) { t.value = verD(r); t.classList.add('mal'); w.classList.add('mal'); t.title = 'El ' + verD(r) + ' queda fuera: ' + (i.min && i.max ? 'va del ' + verD(i.min) + ' al ' + verD(i.max) : i.min ? 'desde el ' + verD(i.min) : 'hasta el ' + verD(i.max)); return false; } t.classList.remove('mal'); w.classList.remove('mal'); if (r !== lee(i)) poner(i, r); else t.value = verD(r); return true; };
      t.addEventListener('change', tomar); t.addEventListener('blur', () => { if (!t.classList.contains('mal')) t.value = verD(lee(i)); });
      t.addEventListener('input', e => { if (t.classList.contains('mal')) { t.classList.remove('mal'); w.classList.remove('mal'); } if (!e.inputType || !e.inputType.startsWith('insert') || t.selectionStart !== t.value.length) return; let x = t.value; if (/\/\/$/.test(x)) { x = x.slice(0, -1); t.value = x; return; } if (/^\d{3,8}$/.test(x)) t.value = x.slice(0, 2) + '/' + x.slice(2, 4) + (x.length > 4 ? '/' + x.slice(4) : ''); else if (/^\d{2}$/.test(x) || /^\d{1,2}\/\d{2}$/.test(x)) t.value = x + '/'; });
      if (!lee(i) && !i.defaultValue && !i.hasAttribute('value') && i.required && !quieto(i) && !i.hasAttribute('data-sin-fecha')) { const cj = i.closest('form, .rh-hoja, [role=dialog]'); if (cj && fNueva(cj, i)) setTimeout(() => { if (!i.isConnected || lee(i) || i.defaultValue || quieto(i) || !fNueva(cj, i)) return; desc.set.call(i, fechaSola(i)); pintar(i); }, 160); }
      t.addEventListener('keydown', e => { if (e.key === 'Enter' && !tomar()) { e.preventDefault(); e.stopPropagation(); } else if (e.key === 'ArrowDown' && e.altKey) { e.preventDefault(); abrir(i); } });
      w.querySelector('.rh-fsel-b').addEventListener('click', e => { e.preventDefault(); abrir(i); });
      w.querySelectorAll('.rh-fsel-f').forEach(f => f.addEventListener('click', e => { e.preventDefault(); const v = lee(i); if (!okD(v)) return; const n = masD(v, Number(f.dataset.d)); if ((i.min && n < i.min) || (i.max && n > i.max)) return; poner(i, n); }));
      { const hb = w.querySelector('.rh-fsel-hoy'); if (hb) hb.addEventListener('click', e => { e.preventDefault(); const h = (d0 => d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0'))(new Date()); if ((i.min && h < i.min) || (i.max && h > i.max)) return; poner(i, h); }); }
    } else { foco.setAttribute('aria-label', etq(i));
      w.querySelectorAll('.rh-mesel-f').forEach(f => f.addEventListener('click', e => { e.preventDefault(); const v = lee(i); if (okM(v)) poner(i, masM(v, Number(f.dataset.d))); }));
      foco.addEventListener('click', e => { e.preventDefault(); abrir(i); });
      foco.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const f = w.querySelectorAll('.rh-mesel-f')[e.key === 'ArrowLeft' ? 0 : 1]; if (!f.disabled) f.click(); } });
      const d = parM(i); if (d) d.addEventListener('change', () => { const v = lee(i), dv = lee(d); if (okM(v) && okM(dv) && v < dv) poner(i, dv); else pintar(i); }); }
    i.addEventListener('focus', () => foco.focus());
    i.addEventListener('invalid', () => { w.classList.add('mal'); });
    const l = i.closest('label'); if (l) l.addEventListener('click', e => { if (e.target === l || e.target === l.querySelector(':scope > span')) { e.preventDefault(); foco.focus(); } });
    new MutationObserver(() => pintar(i)).observe(i, { attributes: true, attributeFilter: ['disabled', 'readonly', 'min', 'max', 'required', 'value'] });
    pintar(i);
  }
  function todos(r) { (r || document).querySelectorAll('input[type=month], input[type=date]').forEach(mejorar); VIVOS.forEach(i => { if (!i.isConnected) { VIVOS.delete(i); return; } const o = getComputedStyle(i).display === 'none'; if (i._mf.hidden !== o) i._mf.hidden = o; }); }
  const arrancar = () => { let pend = 0; new MutationObserver(() => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; todos(); }); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'type'] }); todos(); };
  if (document.body) arrancar(); else addEventListener('DOMContentLoaded', arrancar);
  window.MonterrosoMes = { mejorar, todos, largo: largoM, leerFecha: leerD, cerrar, ruleta: ruletaMes, abrir };
})();
