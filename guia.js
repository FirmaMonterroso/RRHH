(() => {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    birrete: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>', pausa: '<path d="M8 5v14M16 5v14"/>', atras: '<path d="M19 5 9 12l10 7z"/><path d="M5 5v14"/>', adelante: '<path d="m5 5 10 7-10 7z"/><path d="M19 5v14"/>',
    cerrar: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', otra: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    archivo: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>', carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    copiar: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>', imprimir: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    ir: '<path d="M7 17 17 7M8 7h9v9"/>', alerta: '<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17h.01"/>', lupa: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  };

  const dg = g => g ? ` data-g="${g}"` : '';
  const btn = (t, g, p) => `<span class="gv-btn ${p ? 'p' : ''}"${dg(g)}>${t}</span>`;
  const chip = (t, k, g) => `<span class="gv-chip ${k || ''}"${dg(g)}>${t}</span>`;
  const chips = (l, g) => `<div class="gv-chips"${dg(g)}>${l.join('')}</div>`;
  const cif = (et, v, sub, g) => `<div class="gv-cif"${dg(g)}><small>${et}</small><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const cifs = (l, g) => `<div class="gv-cifs"${dg(g)}>${l.join('')}</div>`;
  const fila = (cols, g) => `<div class="gv-fila"${dg(g)}>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  const tabla = (cab, filas, g) => `<div class="gv-tabla"${dg(g)}>${fila(cab.map(c => `<b>${c}</b>`))}${filas.join('')}</div>`;
  const d = t => `<span class="d">${t}</span>`;
  const cajita = (on, g) => `<span class="gv-casilla ${on ? 'on' : ''}"${dg(g)}>${on ? svg(IC.check) : ''}</span>`;
  const hoja = (titulo, cuerpo, pie) => `<div class="gv-hoja-t">${titulo}</div><div class="gv-hoja-c">${cuerpo}</div><div class="gv-hoja-p">${pie || ''}</div>`;
  const campo = (et, v, g) => `<div class="gv-campo"${dg(g)}><small>${et}</small><span>${v}</span></div>`;
  const botones = (l, g) => `<div class="gv-botones"${dg(g)}>${l.join('')}</div>`;
  const ok = (t, g) => `<div class="gv-ok"${dg(g)}>${svg(IC.check)} ${t}</div>`;
  const ojo = (t, g) => `<div class="gv-aviso"${dg(g)}>${svg(IC.alerta)} <span>${t}</span></div>`;
  const suave = (t, g) => `<p class="gv-suave"${dg(g)}>${t}</p>`;
  const h4 = (t, g) => `<b class="gv-h4"${dg(g)}>${t}</b>`;
  const barra = (izq, der, g) => `<div class="gv-barra-t"${dg(g)}><span>${izq}</span>${der || ''}</div>`;
  const arch = (on, t, sub, der, g) => `<div class="gv-arch"${dg(g)}>${cajita(on)}<span>${t}${sub ? `<small>${sub}</small>` : ''}</span>${der || '<span></span>'}</div>`;
  const busca = (t, g) => `<div class="gv-busca"${dg(g)}>${svg(IC.lupa)}<span>${t}</span></div>`;
  const pestanas = (l, on, g) => `<div class="gv-pestd"${dg(g)}>${l.map(([t, gg], i) => `<span class="${i === on ? 'on' : ''}"${dg(gg)}>${t}</span>`).join('')}</div>`;
  const pasosN = (l, on, hechos, g) => `<div class="gv-pasos gv-pasosn" style="grid-template-columns:repeat(${l.length},1fr)"${dg(g)}>${l.map((t, i) => `<div class="gv-paso ${i < (hechos || 0) ? 'hecho' : ''} ${i === on ? 'activo' : ''}" data-g="paso${i + 1}"><span>${i < (hechos || 0) ? svg(IC.check) : i + 1}</span><b>${t}</b></div>`).join('')}</div>`;
  const P = { esc, svg, IC, btn, chip, chips, cif, cifs, fila, tabla, d, cajita, hoja, campo, botones, ok, ojo, suave, h4, barra, arch, busca, pestanas, pasosN };

  const escenaBase = pan => e => `<div class="gv-app"><aside class="gv-menu"><i class="gv-logo"></i>${Array.from({ length: 9 }, (_, i) => `<i class="${i === (pan.menu || 0) ? 'on' : ''}"></i>`).join('')}</aside>
    <div class="gv-main"><div class="gv-top"><span>${e.empresa || pan.empresa || (pan.firma ? 'Firma Monterroso' : 'Panificadora La Espiga, S. A.')}</span>${e.mes || pan.mes ? `<span>${e.mes || pan.mes}</span>` : ''}<b>${pan.titulo}</b></div>
      ${pan.herm ? pestanas(pan.herm[0].map(t => [t]), e.herm == null ? pan.herm[1] : e.herm, 'herm') : ''}${e.arriba || ''}<section class="gv-tarjeta">${e.et ? `<small>${e.et}</small>` : ''}${e.h3 ? `<h3>${e.h3}</h3>` : ''}${e.area || ''}</section></div>
    ${e.hoja ? `<div class="gv-velo"><div class="gv-hoja ${e.hojaAncha ? 'ancha' : ''}">${e.hoja}</div></div>` : ''}</div>`;

  const REG = {};
  const registrar = (id, fn) => { REG[id] = { fn, g: null }; };
  const guia = id => { const r = REG[id]; if (!r) return null; if (!r.g) r.g = r.fn(P); return r.g; };
  const script = src => new Promise((ok_, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok_; s.onerror = () => mal(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); });
  let css = null;
  const cargarCss = () => css || (css = new Promise(ok_ => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'guia.css'; l.onload = ok_; l.onerror = ok_; document.head.appendChild(l); }));
  const ARCHIVO = {};
  async function cargar(id) {
    await cargarCss();
    if (!REG[id]) await script('guias/' + (ARCHIVO[id] || id) + '.js?v=' + (window.RRHH_GUIAS_V || '1'));
    const g = guia(id); if (!g) throw new Error('Esta pantalla todavía no tiene video');
    return g;
  }

  const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const textoPaso = p => p.t.replace(/<[^>]+>/g, '');
  let abierto = null;

  async function abrir(id, op) {
    op = op || {};
    const g = await cargar(id);
    const previo = g.desde ? window[g.desde] : null;
    const CAPS = g.caps || (previo && previo.caps) || [];
    const escena = g.escena || (previo && previo.escena) || escenaBase(g.pantalla || {});
    const PASOS = g.pasos || [];
    if (abierto) abierto.cerrar();
    const de = document.activeElement, idx0 = Math.max(0, CAPS.findIndex(c => c.k === (op.cap || g.cap)));
    const f = document.createElement('div');
    f.className = 'gv-fondo';
    f.innerHTML = `<div class="gv-caja" role="dialog" aria-modal="true" aria-labelledby="gvTitulo">
      <header class="gv-cab"><span class="gv-birrete">${svg(IC.birrete)}</span><div><b id="gvTitulo">${esc(g.titulo)}</b><small data-gv-cap></small></div>
        <div class="gv-pest" role="tablist" aria-label="Ver como"><button type="button" role="tab" id="gvTabV" aria-controls="gvPanV" data-gv-tab="video">Video</button><button type="button" role="tab" id="gvTabP" aria-controls="gvPanP" data-gv-tab="pasos">Pasos · ${PASOS.length}</button></div>
        <button type="button" class="gv-x" data-gv-cerrar aria-label="Cerrar">${svg(IC.cerrar)}</button></header>
      <div class="gv-cuerpo" id="gvPanV" role="tabpanel" aria-labelledby="gvTabV"><div class="gv-video">
        <div class="gv-marco"><div class="gv-escena"><div data-gv-pantalla></div><span class="gv-anillo" hidden></span><span class="gv-cursor">${svg('<path d="M4 3l7 17 2.5-7.5L21 10z" fill="currentColor" stroke="var(--card)" stroke-width="1.4"/>')}<i></i></span><div class="gv-fin" hidden><button type="button" data-gv-otra>${svg(IC.otra)}<span>Volver a ver</span></button><button type="button" class="gv-fin-pasos" data-gv-verpasos>${svg(IC.lista)}<span>Ver los pasos</span></button></div></div></div>
        <p class="gv-sub" aria-live="polite" data-gv-sub></p>
        <div class="gv-ctrl"><button type="button" data-gv-ant aria-label="Capítulo anterior">${svg(IC.atras)}</button><button type="button" class="gv-play" data-gv-play aria-label="Pausa">${svg(IC.pausa)}</button><button type="button" data-gv-sig aria-label="Capítulo siguiente">${svg(IC.adelante)}</button>
          <div class="gv-linea" role="group" aria-label="Capítulos">${CAPS.map((c, i) => `<button type="button" style="flex:${c.tomas.length}" data-gv-ir="${i}" aria-label="${esc(c.t)}"><i></i></button>`).join('')}</div><small data-gv-n></small><span class="gv-vel" role="group" aria-label="Velocidad">${[1, 1.5, 2].map(v => `<button type="button" data-gv-vel="${v}" aria-pressed="false">${String(v).replace('.', ',')}×</button>`).join('')}</span></div>
      </div><nav class="gv-caps" aria-label="Capítulos">${CAPS.map((c, i) => `<button type="button" data-gv-ir="${i}"><span>${i + 1}</span>${esc(c.t.replace(/^\d+ · /, ''))}</button>`).join('')}</nav></div>
      <div class="gv-pasosv" id="gvPanP" role="tabpanel" aria-labelledby="gvTabP" hidden>
        <p class="gv-pasos-intro">${esc(g.para || 'Lo mismo del video, en pasos cortos.')} Cada «Ir a…» te lleva a esa parte de la pantalla.</p>
        <ol class="gv-lista">${PASOS.map((p, i) => `<li><span class="gv-n">${i + 1}</span><div><p>${p.t}</p>${p.ir ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm gv-irpaso" data-gv-irpaso="${i}">${svg(IC.ir)}${esc(p.irTxt || 'Ir a ' + (g.pantalla && g.pantalla.titulo || 'la pantalla'))}</button>` : ''}</div></li>`).join('')}</ol>
        <div class="gv-pasos-pie"><button type="button" class="m-btn m-btn-secundario m-btn-sm" data-gv-copiar>${svg(IC.copiar)}<span>Copiar los pasos</span></button><button type="button" class="m-btn m-btn-secundario m-btn-sm" data-gv-imprimir>${svg(IC.imprimir)}<span>Imprimir</span></button><button type="button" class="m-btn m-btn-primario m-btn-sm" data-gv-tab="video">${svg(IC.play)}<span>Ver el video</span></button></div>
      </div></div>`;
    document.body.appendChild(f);
    const $ = s => f.querySelector(s), pant = $('[data-gv-pantalla]'), marco = $('.gv-marco'), esc_ = $('.gv-escena'), cursor = $('.gv-cursor'), anillo = $('.gv-anillo'), sub = $('[data-gv-sub]');
    let escala = 1, token = 0, pausado = false, estado = null, cap = idx0, toma = 0, vel = 1, pest = 'video';
    try { vel = Number(localStorage.getItem('monterroso.video.vel')) || 1; } catch (x) {  }
    const ponerVel = v => { vel = v; cursor.style.transitionDuration = Math.round(420 / v) + 'ms'; f.querySelectorAll('[data-gv-vel]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.gvVel) === v))); try { localStorage.setItem('monterroso.video.vel', String(v)); } catch (x) {  } };
    const ajustar = () => { if (!marco.clientWidth) return; escala = marco.clientWidth / 960; esc_.style.transform = `scale(${escala})`; marco.style.height = 540 * escala + 'px'; };
    const ro = new ResizeObserver(ajustar); ro.observe(marco); ajustar(); ponerVel(vel);
    f.querySelectorAll('[data-gv-vel]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); ponerVel(Number(b.dataset.gvVel)); }));
    const pintar = () => { pant.innerHTML = escena(estado); };
    const donde = gg => { const el = pant.querySelector(`[data-g="${gg}"]`); if (!el) return null; const a = el.getBoundingClientRect(), b = esc_.getBoundingClientRect(); return { el, x: (a.left - b.left) / escala, y: (a.top - b.top) / escala, w: a.width / escala, h: a.height / escala }; };
    const cancelado = {};
    const esperar = (ms, mi, alAvanzar) => new Promise((ok_, mal) => { let hecho = 0, ult = performance.now();
      const tic = ahora => { if (mi !== token) return mal(cancelado); if (!pausado) hecho += (ahora - ult) * vel; ult = ahora; if (alAvanzar) alAvanzar(Math.min(1, hecho / ms)); if (hecho >= ms) ok_(); else requestAnimationFrame(tic); }; requestAnimationFrame(tic); });
    const progreso = (c, i, fr) => { f.querySelectorAll('.gv-linea [data-gv-ir]').forEach((b, k) => { b.querySelector('i').style.width = (k < c ? 100 : k > c ? 0 : ((i + fr) / CAPS[c].tomas.length) * 100) + '%'; }); };
    const marcarCap = c => { $('[data-gv-cap]').textContent = CAPS[c].t; $('[data-gv-n]').textContent = `${c + 1} de ${CAPS.length}`; f.querySelectorAll('.gv-caps [data-gv-ir]').forEach((b, k) => b.setAttribute('aria-current', k === c ? 'step' : 'false')); };
    const estadoHasta = (c, i) => { const e = Object.assign({}, CAPS[c].e0); CAPS[c].tomas.slice(0, i).forEach(s => Object.assign(e, s.e || {}, s.luego || {})); return e; };
    const moverA = p => { cursor.style.transform = `translate(${p.x + Math.min(p.w * 0.6, p.w - 6)}px, ${p.y + p.h * 0.55}px)`; };
    async function hacerToma(c, i, mi) {
      const s = CAPS[c].tomas[i], dur = s.ms ? s.ms * 0.75 : Math.max(2600, s.t.length * 40), av = fr => progreso(c, i, fr);
      Object.assign(estado, s.e || {}); pintar(); sub.textContent = s.t; anillo.hidden = true;
      let usado = 0;
      const pasa = async ms => { await esperar(ms, mi, fr => av((usado + fr * ms) / dur)); usado += ms; };
      if (s.en) { const p = donde(s.en);
        if (p) { await pasa(120); moverA(p); await pasa(quieto() ? 120 : 460);
          Object.assign(anillo.style, { left: p.x - 5 + 'px', top: p.y - 5 + 'px', width: p.w + 10 + 'px', height: p.h + 10 + 'px' }); anillo.hidden = false;
          if (s.clic) { await pasa(220); cursor.classList.remove('clic'); void cursor.offsetWidth; cursor.classList.add('clic'); p.el.classList.add('gv-pulsado'); await pasa(260); } } }
      if (s.luego) { Object.assign(estado, s.luego); pintar(); anillo.hidden = true; }
      if (dur > usado) await pasa(dur - usado);
    }
    async function correr(c, i) {
      if (!CAPS.length) return;
      const mi = ++token; $('.gv-fin').hidden = true; pausado = false; pintarPlay();
      try {
        for (let k = c; k < CAPS.length; k++) { cap = k; marcarCap(k); estado = estadoHasta(k, k === c ? i : 0); pintar();
          for (let j = k === c ? i : 0; j < CAPS[k].tomas.length; j++) { toma = j; await hacerToma(k, j, mi); } }
        anillo.hidden = true; $('.gv-fin').hidden = false; sub.textContent = 'Fin del video. Puedes volver a ver cualquier capítulo o leer los pasos.'; pausado = true; pintarPlay();
      } catch (x) { if (x !== cancelado) throw x; }
    }
    const pintarPlay = () => { const b = $('[data-gv-play]'); b.innerHTML = svg(pausado ? IC.play : IC.pausa); b.setAttribute('aria-label', pausado ? 'Seguir' : 'Pausa'); f.classList.toggle('gv-pausado', pausado && pest === 'video' && $('.gv-fin').hidden); };
    const alternar = () => { if (!$('.gv-fin').hidden) { correr(0, 0); return; } pausado = !pausado; pintarPlay(); };
    const verPest = k => { pest = k; $('#gvPanV').hidden = k !== 'video'; $('#gvPanP').hidden = k !== 'pasos';
      f.querySelectorAll('[role="tab"]').forEach(b => { const on = b.dataset.gvTab === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      if (k === 'pasos') { pausado = true; pintarPlay(); } else { ajustar(); if (!corrio) { corrio = true; correr(idx0, 0); } else if ($('.gv-fin').hidden) { pausado = false; pintarPlay(); } } };
    let corrio = false;
    const cerrar = () => { token++; ro.disconnect(); document.removeEventListener('keydown', teclas, true); f.remove(); abierto = null; if (de && de.focus && document.contains(de)) de.focus({ preventScroll: true }); };
    const teclas = ev => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); cerrar(); return; }
      if (pest !== 'video') return;
      if (ev.key === ' ' && !/^(BUTTON|INPUT)$/.test(ev.target.tagName)) { ev.preventDefault(); alternar(); }
      else if (ev.key === 'ArrowRight' && ev.target.getAttribute('role') !== 'tab') { ev.preventDefault(); correr(Math.min(CAPS.length - 1, cap + 1), 0); }
      else if (ev.key === 'ArrowLeft' && ev.target.getAttribute('role') !== 'tab') { ev.preventDefault(); correr(Math.max(0, cap - (toma > 0 ? 0 : 1)), 0); }
    };
    document.addEventListener('keydown', teclas, true);
    $('[data-gv-cerrar]').addEventListener('click', cerrar);
    f.addEventListener('click', ev => { if (ev.target === f) cerrar(); });
    $('[data-gv-play]').addEventListener('click', alternar);
    $('[data-gv-otra]').addEventListener('click', ev => { ev.stopPropagation(); correr(0, 0); });
    $('[data-gv-verpasos]').addEventListener('click', ev => { ev.stopPropagation(); verPest('pasos'); });
    $('[data-gv-ant]').addEventListener('click', () => correr(Math.max(0, cap - (toma > 0 ? 0 : 1)), 0));
    $('[data-gv-sig]').addEventListener('click', () => correr(Math.min(CAPS.length - 1, cap + 1), 0));
    f.querySelectorAll('[data-gv-ir]').forEach(b => b.addEventListener('click', () => correr(Number(b.dataset.gvIr), 0)));
    f.querySelectorAll('[data-gv-tab]').forEach(b => b.addEventListener('click', () => verPest(b.dataset.gvTab)));
    f.querySelector('.gv-pest').addEventListener('keydown', ev => { if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); const k = pest === 'video' ? 'pasos' : 'video'; verPest(k); f.querySelector(`.gv-pest [data-gv-tab="${k}"]`).focus(); } });
    marco.addEventListener('click', () => alternar());
    f.querySelectorAll('[data-gv-irpaso]').forEach(b => b.addEventListener('click', () => { const p = PASOS[Number(b.dataset.gvIrpaso)]; cerrar(); if (typeof api.alIr === 'function') api.alIr(p.ir); }));
    const textoTodo = () => `${g.titulo}\n\n${PASOS.map((p, i) => `${i + 1}. ${textoPaso(p)}`).join('\n')}`;
    $('[data-gv-copiar]').addEventListener('click', async ev => { const b = ev.currentTarget, sp = b.querySelector('span');
      try { await navigator.clipboard.writeText(textoTodo()); sp.textContent = 'Copiados'; }
      catch (x) { const t = document.createElement('textarea'); t.value = textoTodo(); f.appendChild(t); t.select(); try { document.execCommand('copy'); sp.textContent = 'Copiados'; } catch (y) { sp.textContent = 'No se pudo copiar'; } t.remove(); }
      setTimeout(() => { sp.textContent = 'Copiar los pasos'; }, 1800); });
    $('[data-gv-imprimir]').addEventListener('click', () => imprimir(g, PASOS));
    abierto = { cerrar };
    verPest(op.pestana === 'pasos' ? 'pasos' : 'video');
    (op.pestana === 'pasos' ? f.querySelector('#gvTabP') : $('[data-gv-cerrar]')).focus();
    return abierto;
  }

  function imprimir(g, PASOS) {
    const h = document.createElement('div');
    h.className = 'gv-imprimir';
    h.innerHTML = `<h1>${esc(g.titulo)}</h1>${g.para ? `<p>${esc(g.para)}</p>` : ''}<ol>${PASOS.map(p => `<li>${p.t}</li>`).join('')}</ol><p class="gv-imp-pie">Monterroso RRHH · ${esc(g.pantalla && g.pantalla.titulo || '')}</p>`;
    document.body.appendChild(h); document.documentElement.classList.add('gv-imprimiendo');
    const fin = () => { document.documentElement.classList.remove('gv-imprimiendo'); h.remove(); window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    window.print(); setTimeout(fin, 60000);
  }

  async function revisar(id) {
    const g = await cargar(id), previo = g.desde ? window[g.desde] : null;
    const CAPS = g.caps || (previo && previo.caps) || [], escena = g.escena || (previo && previo.escena) || escenaBase(g.pantalla || {});
    const faltan = [], caja = document.createElement('div');
    CAPS.forEach((c, ci) => { const e = Object.assign({}, c.e0); c.tomas.forEach((s, i) => { Object.assign(e, s.e || {}); caja.innerHTML = escena(e); if (s.en && !caja.querySelector(`[data-g="${s.en}"]`)) faltan.push(`${c.k} · toma ${i + 1} · ${s.en}`); Object.assign(e, s.luego || {}); }); });
    return { id, capitulos: CAPS.length, tomas: CAPS.reduce((a, c) => a + c.tomas.length, 0), pasos: (g.pasos || []).length, faltan };
  }

  const api = { abrir, registrar, cargar, revisar, piezas: P, escenaBase, alIr: null, hay: id => !!REG[id] };
  window.Guia = api;
})();
