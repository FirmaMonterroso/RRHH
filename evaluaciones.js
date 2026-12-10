(() => {
  const A = window.RRHHApp;
  const { S, D, svg, esc, hoyISO, fecha, fechaLarga, iniciales, nombreDe, catNombre, aviso, falla, ventana, confirmar, encabezado, btn, luego, ir, sinTildes, puedeTrabajar, puedeAdministrar, esJefe } = A;
  const E = { eid: null, ciclos: [], evals: [], ciclo: null, filtro: 'todas', q: '' };
  const TI = () => window.RRHHTiempo, AS = () => window.RRHHAsistente, PO = () => window.RRHHPortal;
  const ve = () => puedeTrabajar() || esJefe();
  const ahora = () => new Date().toISOString();
  const eidURL = () => encodeURIComponent(S.eid);
  const corto = e => (e.primer_nombre || nombreDe(e).split(' ')[0] || '').trim();
  const GENERALES = [
    { id: 'calidad', t: 'Calidad del trabajo', d: 'Hace su trabajo bien, completo y sin errores.' },
    { id: 'responsabilidad', t: 'Responsabilidad', d: 'Cumple lo que se le pide a tiempo y cuida lo que se le confía.' },
    { id: 'puntualidad', t: 'Puntualidad y asistencia', d: 'Llega a tiempo y no falta sin motivo.' },
    { id: 'equipo', t: 'Trabajo en equipo', d: 'Colabora con sus compañeros y comparte lo que sabe.' },
    { id: 'servicio', t: 'Actitud y servicio', d: 'Trata bien a clientes y compañeros y tiene buena disposición.' }
  ];
  const ESCALA = [[1, 'Muy por debajo'], [2, 'Por debajo'], [3, 'Cumple'], [4, 'Supera'], [5, 'Sobresaliente']];
  const TIPOS = [['anual', 'Anual'], ['semestral', 'Semestral'], ['trimestral', 'Trimestral'], ['prueba', 'Fin del período de prueba'], ['otra', 'Otra']];
  const r1 = n => Math.round(n * 10) / 10;
  const pctTxt = n => r1(n).toLocaleString('es-GT', { maximumFractionDigits: 1 }) + ' %';
  const empDe = id => S.empleados.find(e => e.id === id);
  const cicloDe = id => E.ciclos.find(c => c.id === id);

  function categoria(n) { return n >= 90 ? ['Sobresaliente', 'aprobado'] : n >= 75 ? ['Supera lo esperado', 'aprobado'] : n >= 60 ? ['Cumple', 'en-proceso'] : n >= 40 ? ['Necesita mejorar', 'pendiente'] : ['Insuficiente', 'error']; }
  function nota(ev, ci) {
    const comps = ev.competencias || [];
    const ns = comps.map(c => Number(((ev.jefe || {}).notas || {})[c.id]) || 0).filter(Boolean);
    if (!ns.length || ns.length < comps.length) return null;
    const comp = ns.reduce((a, x) => a + x, 0) / ns.length / 5 * 100;
    const metas = (ev.metas || []).filter(m => m.t && Number(m.peso) > 0);
    const w = metas.length ? (Number((ci || cicloDe(ev.ciclo_id) || {}).peso_metas) || 0) / 100 : 0;
    const pesos = metas.reduce((a, m) => a + Number(m.peso), 0);
    const met = metas.length ? metas.reduce((a, m) => a + Number(m.peso) * Math.min(100, Number(m.avance) || 0), 0) / pesos : 0;
    return { comp: r1(comp), metas: metas.length ? r1(met) : null, final: r1(comp * (1 - w) + met * w), w };
  }
  function estadoDe(ev) {
    if (ev.cerrada) return ['Cerrada', 'aprobado'];
    if (ev.jefe && ev.jefe.notas) return ['Calificada, falta cerrar', 'en-proceso'];
    if (ev.auto && ev.auto.notas) return ['Autoevaluada', 'pendiente'];
    return ['Pendiente', 'rh-sin'];
  }
  const tieneJefe = dep => !!TI() && TI().X.jefes.includes(dep);
  function puedeCalificar(ev) {
    if (ev.cerrada) return false;
    const ci = cicloDe(ev.ciclo_id); if (!ci || ci.estado !== 'abierto') return false;
    if (esJefe()) return true;
    return puedeAdministrar() || (puedeTrabajar() && !tieneJefe(ev.departamento_id));
  }
  const puedeCerrar = ev => puedeTrabajar() && !ev.cerrada && ev.jefe && ev.jefe.notas && (cicloDe(ev.ciclo_id) || {}).estado === 'abierto';

  function competenciasDe(e) {
    const p = (S.cat.puestos || []).find(x => x.id === e.puesto_id);
    return p && Array.isArray(p.competencias) && p.competencias.length ? p.competencias.map(c => ({ ...c })) : GENERALES.map(c => ({ ...c }));
  }

  function abrirCiclo() {
    const y = Number(hoyISO().slice(0, 4));
    const gente = S.empleados.filter(e => e.estado !== 'baja').sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    const marcadas = new Set(gente.map(e => e.id));
    const deps = (S.cat.departamentos || []).filter(d => gente.some(e => e.departamento_id === d.id));
    let q = '';
    const lista = () => gente.filter(e => !q || sinTildes(nombreDe(e)).includes(sinTildes(q))).map(e => `<label class="rh-ev-persona"><input type="checkbox" data-pers="${esc(e.id)}" ${marcadas.has(e.id) ? 'checked' : ''}><span><b>${esc(nombreDe(e))}</b><small>${esc(catNombre('puesto_id', e.puesto_id) || 'Sin puesto')} · ${esc(catNombre('departamento_id', e.departamento_id) || 'Sin departamento')}</small></span></label>`).join('') || '<p class="m-texto-suave">Nadie con esa búsqueda.</p>';
    const v = ventana({
      titulo: 'Abrir ciclo de evaluación', sub: 'Escoja el período y a quién incluye. Cada persona recibe las competencias de su puesto.', ancho: 760,
      cuerpo: `<div class="rh-form">
          <div class="m-campo rh-ancho"><label for="evNombre">Nombre</label><input class="m-entrada" id="evNombre" value="Evaluación anual ${y}"></div>
          <div class="m-campo"><label for="evTipo">Tipo</label><select class="m-entrada" id="evTipo">${TIPOS.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
          <div class="m-campo"><label for="evLimite">Fecha límite</label><input class="m-entrada" type="date" id="evLimite" value="${y}-12-15"><span class="m-ayuda">Para la autoevaluación y la calificación</span></div>
          <div class="m-campo"><label for="evDesde">Período evaluado: desde</label><input class="m-entrada" type="date" id="evDesde" value="${y}-01-01"></div>
          <div class="m-campo"><label for="evHasta">Hasta</label><input class="m-entrada" type="date" id="evHasta" value="${y}-12-31"></div>
          <div class="m-campo"><label for="evPeso">Peso de las metas</label><select class="m-entrada" id="evPeso">${[0, 20, 30, 40, 50].map(n => `<option value="${n}" ${n === 40 ? 'selected' : ''}>${n ? n + ' % metas y ' + (100 - n) + ' % competencias' : 'Sin metas: solo competencias'}</option>`).join('')}</select><span class="m-ayuda">Si una persona no tiene metas, cuenta solo competencias</span></div>
          <div class="m-campo"><span class="rh-etiqueta-campo">Autoevaluación</span><label class="rh-check"><input type="checkbox" id="evAuto" checked><span>El empleado se autoevalúa en su portal</span></label></div>
        </div>
        <div class="rh-ev-gente"><div class="rh-ev-gente-cab"><b>Personas</b> <span class="m-texto-suave" id="evCuenta"></span></div>
          <div class="rh-chips"><button type="button" class="m-chip-accion" data-evtodas="1" title="Marcar a todo el personal activo">Todas</button><button type="button" class="m-chip-accion" data-evtodas="0" title="Desmarcar a todos">Ninguna</button>${deps.map(d => `<button type="button" class="m-chip-accion" data-evdep="${esc(d.id)}" title="Marcar solo a ${esc(d.nombre)}">Solo ${esc(d.nombre)}</button>`).join('')}</div>
          ${gente.length > 12 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="evBuscar" type="search" placeholder="Buscar por nombre" aria-label="Buscar personas"></div>` : ''}
          <div class="rh-ev-personas" id="evPersonas">${lista()}</div></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Abrir ciclo', clase: 'm-btn-primario', titulo: 'Crea la evaluación de cada persona marcada', accion: async vv => {
        const val = id => vv.cuerpo.querySelector('#' + id).value.trim();
        if (!val('evNombre')) { aviso('Escriba el nombre del ciclo.', 'aviso'); return false; }
        if (!marcadas.size) { aviso('Marque por lo menos a una persona.', 'aviso'); return false; }
        if (val('evDesde') > val('evHasta')) { aviso('El período empieza después de que termina.', 'aviso'); return false; }
        try {
          const ci = await D.guardar('eval_ciclos', { empresa_id: S.eid, nombre: val('evNombre'), tipo: val('evTipo'), desde: val('evDesde'), hasta: val('evHasta'), limite: val('evLimite'), peso_metas: Number(val('evPeso')), auto: vv.cuerpo.querySelector('#evAuto').checked, empleados: [...marcadas], estado: 'abierto' });
          for (const id of marcadas) { const e = empDe(id); await D.guardar('evaluaciones', { id: `${ci.id}|${id}`, empresa_id: S.eid, ciclo_id: ci.id, empleado_id: id, competencias: competenciasDe(e), metas: [], cerrada: false }); }
          E.ciclo = ci.id;
          aviso(`Ciclo abierto con ${marcadas.size} ${marcadas.size === 1 ? 'persona' : 'personas'}.${vv.cuerpo.querySelector('#evAuto').checked ? ' Les sale para autoevaluarse en su portal.' : ''}`, 'exito');
        } catch (err) { falla(err); return false; }
      } }]
    });
    const repintar = () => { v.cuerpo.querySelector('#evPersonas').innerHTML = lista(); v.cuerpo.querySelector('#evCuenta').textContent = `${marcadas.size} de ${gente.length} marcadas`; enl(); };
    const enl = () => v.cuerpo.querySelectorAll('[data-pers]').forEach(c => { c.onchange = () => { c.checked ? marcadas.add(c.dataset.pers) : marcadas.delete(c.dataset.pers); v.cuerpo.querySelector('#evCuenta').textContent = `${marcadas.size} de ${gente.length} marcadas`; }; });
    v.cuerpo.querySelectorAll('[data-evtodas]').forEach(b => { b.onclick = () => { marcadas.clear(); if (b.dataset.evtodas === '1') gente.forEach(e => marcadas.add(e.id)); repintar(); }; });
    v.cuerpo.querySelectorAll('[data-evdep]').forEach(b => { b.onclick = () => { marcadas.clear(); gente.filter(e => e.departamento_id === b.dataset.evdep).forEach(e => marcadas.add(e.id)); repintar(); }; });
    const bq = v.cuerpo.querySelector('#evBuscar'); if (bq) bq.oninput = () => { q = bq.value; repintar(); };
    const tipo = v.cuerpo.querySelector('#evTipo');
    tipo.onchange = () => { const n = v.cuerpo.querySelector('#evNombre'); const t = TIPOS.find(x => x[0] === tipo.value)[1]; n.value = tipo.value === 'prueba' ? 'Fin del período de prueba' : tipo.value === 'otra' ? 'Evaluación' : `Evaluación ${t.toLowerCase()} ${y}`; };
    repintar();
  }

  function editarCompetencias() {
    const puestos = (S.cat.puestos || []).filter(p => p.activo !== false).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    if (!puestos.length) { aviso('Primero agregue los puestos en Catálogos.', 'aviso'); return; }
    let pid = puestos[0].id, filas = [];
    const cargarP = () => { const p = puestos.find(x => x.id === pid); filas = (p.competencias && p.competencias.length ? p.competencias : GENERALES).map(c => ({ ...c })); };
    const html = () => filas.map((c, i) => `<div class="rh-ev-comp-fila"><input class="m-entrada" data-ct="${i}" value="${esc(c.t)}" aria-label="Competencia ${i + 1}" placeholder="Competencia"><input class="m-entrada" data-cd="${i}" value="${esc(c.d || '')}" aria-label="Qué se espera" placeholder="Qué se espera"><button type="button" class="m-icono-btn" data-cq="${i}" title="Quitar esta competencia" aria-label="Quitar">${svg('basura')}</button></div>`).join('');
    cargarP();
    const v = ventana({
      titulo: 'Competencias por puesto', sub: 'Lo que se califica de 1 a 5 en cada puesto. Los ciclos nuevos las toman de aquí; si un puesto no tiene, lleva las 5 generales.', ancho: 760,
      cuerpo: `<div class="m-campo"><label for="cpPuesto">Puesto</label><select class="m-entrada" id="cpPuesto" data-buscar data-buscar-cuenta="puesto|puestos">${puestos.map(p => `<option value="${esc(p.id)}">${esc(p.nombre)}${p.competencias && p.competencias.length ? '' : ' · generales'}</option>`).join('')}</select></div>
        <div class="rh-ev-comp" id="cpFilas">${html()}</div>
        <div class="rh-botones"><button type="button" class="m-chip-accion" id="cpMas" title="Agregar otra competencia">${svg('mas')}Agregar</button><button type="button" class="m-chip-accion" id="cpGen" title="Volver a las 5 competencias generales">Usar las generales</button></div>
        <p class="m-ayuda">De 4 a 6 competencias funciona bien. Las evaluaciones ya abiertas no cambian.</p>`,
      botones: [{ txt: 'Cerrar' }, { txt: 'Guardar este puesto', clase: 'm-btn-primario', titulo: 'Guarda las competencias del puesto escogido', accion: async () => {
        const lim = filas.map(c => ({ ...c, t: c.t.trim(), d: (c.d || '').trim() })).filter(c => c.t);
        if (lim.length < 2) { aviso('Deje por lo menos 2 competencias.', 'aviso'); return false; }
        lim.forEach(c => { if (!c.id || /^n/.test(c.id)) c.id = sinTildes(c.t).replace(/[^a-z0-9]+/g, '_').slice(0, 30) + '_' + Math.random().toString(36).slice(2, 6); });
        try { await D.guardar('puestos', { id: pid, empresa_id: S.eid, competencias: lim }); const p = puestos.find(x => x.id === pid); p.competencias = lim; aviso('Competencias guardadas.', 'exito'); } catch (err) { falla(err); }
        return false;
      } }]
    });
    const rep = () => { v.cuerpo.querySelector('#cpFilas').innerHTML = html(); enl(); };
    const enl = () => {
      v.cuerpo.querySelectorAll('[data-ct]').forEach(x => { x.oninput = () => { filas[x.dataset.ct].t = x.value; }; });
      v.cuerpo.querySelectorAll('[data-cd]').forEach(x => { x.oninput = () => { filas[x.dataset.cd].d = x.value; }; });
      v.cuerpo.querySelectorAll('[data-cq]').forEach(x => { x.onclick = () => { filas.splice(Number(x.dataset.cq), 1); rep(); }; });
    };
    v.cuerpo.querySelector('#cpPuesto').onchange = ev => { pid = ev.target.value; cargarP(); rep(); };
    v.cuerpo.querySelector('#cpMas').onclick = () => { filas.push({ id: 'n' + Date.now(), t: '', d: '' }); rep(); const u = v.cuerpo.querySelectorAll('[data-ct]'); u[u.length - 1].focus(); };
    v.cuerpo.querySelector('#cpGen').onclick = () => { filas = GENERALES.map(c => ({ ...c })); rep(); };
    enl();
  }

  function escalaHTML(nombre, val, auto) {
    return `<div class="rh-ev-escala" role="radiogroup" aria-label="Calificación">${ESCALA.map(([n, t]) => `<label class="rh-ev-punto${auto === n ? ' auto' : ''}" title="${n} · ${t}${auto === n ? ' (así se calificó él o ella)' : ''}"><input type="radio" name="${esc(nombre)}" value="${n}" ${Number(val) === n ? 'checked' : ''}><span>${n}</span>${auto === n ? '<em class="rh-ev-suyo">su nota</em>' : ''}</label>`).join('')}</div>`;
  }
  function calificar(ev) {
    const e = empDe(ev.empleado_id); if (!e) return;
    const ci = cicloDe(ev.ciclo_id);
    const j = ev.jefe || {}, au = ev.auto || {};
    let metas = (ev.metas || []).map(m => ({ ...m }));
    const metasHTML = () => metas.length ? metas.map((m, i) => `<div class="rh-ev-meta"><input class="m-entrada" data-mt="${i}" value="${esc(m.t || '')}" placeholder="Meta del período" aria-label="Meta ${i + 1}"><label class="rh-ev-num"><span>Peso %</span><input class="m-entrada" data-mp="${i}" inputmode="numeric" value="${esc(m.peso || '')}"></label><label class="rh-ev-num"><span>Logró %</span><input class="m-entrada" data-ma="${i}" inputmode="numeric" value="${esc(m.avance || '')}"></label><button type="button" class="m-icono-btn" data-mq="${i}" title="Quitar esta meta" aria-label="Quitar">${svg('basura')}</button></div>`).join('') : '<p class="m-texto-suave">Sin metas: cuenta solo las competencias.</p>';
    const v = ventana({
      titulo: 'Calificar a ' + corto(e), sub: esc(`${ci ? ci.nombre : ''} · ${catNombre('puesto_id', e.puesto_id) || 'Sin puesto'}${au.notas ? ' · ya se autoevaluó: su nota sale debajo del número' : ci && ci.auto ? ' · todavía no se autoevalúa' : ''}`), ancho: 820,
      cuerpo: `<div class="rh-ev-leyenda">${ESCALA.map(([n, t]) => `<span><b>${n}</b> ${t}</span>`).join('')}</div>
        <div class="rh-ev-comps">${(ev.competencias || []).map(c => `<div class="rh-ev-comp-cal"><div><b>${esc(c.t)}</b><small>${esc(c.d || '')}</small>${au.notas && au.notas[c.id] ? `<small class="rh-ev-auto">Se calificó: ${au.notas[c.id]}</small>` : ''}</div>${escalaHTML('c_' + c.id, (j.notas || {})[c.id], au.notas ? Number(au.notas[c.id]) : null)}</div>`).join('')}</div>
        ${ci && ci.peso_metas ? `<h3 class="m-seccion-titulo rh-ev-sub">Metas del período <small>(${ci.peso_metas} % de la nota)</small></h3><div id="evMetas">${metasHTML()}</div><button type="button" class="m-chip-accion" id="evMetaMas" title="Agregar una meta">${svg('mas')}Agregar meta</button>` : ''}
        ${au.logros || au.apoyo ? `<div class="m-tarjeta rh-nota">${svg('personas')}<span>${au.logros ? `<b>Lo que logró, según él o ella:</b> ${esc(au.logros)} ` : ''}${au.apoyo ? `<b>Necesita apoyo en:</b> ${esc(au.apoyo)}` : ''}</span></div>` : ''}
        <div class="rh-form rh-form-1">
          <div class="m-campo"><label for="evFort">Fortalezas</label><textarea class="m-entrada" id="evFort" rows="2">${esc(j.fortalezas || '')}</textarea></div>
          <div class="m-campo"><label for="evMej">Qué debe mejorar</label><textarea class="m-entrada" id="evMej" rows="2">${esc(j.mejorar || '')}</textarea></div>
          <div class="m-campo"><label for="evCom">Comentario general</label><textarea class="m-entrada" id="evCom" rows="2">${esc(j.comentario || '')}</textarea></div>
        </div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar calificación', clase: 'm-btn-primario', titulo: 'Guarda la calificación; RRHH la cierra', accion: async vv => {
        const notas = {};
        for (const c of ev.competencias || []) { const r = vv.cuerpo.querySelector(`input[name="c_${CSS.escape(c.id)}"]:checked`); if (!r) { aviso(`Califique «${esc(c.t)}».`, 'aviso'); return false; } notas[c.id] = Number(r.value); }
        const mm = metas.map(m => ({ t: String(m.t || '').trim(), peso: Number(m.peso) || 0, avance: Math.max(0, Number(m.avance) || 0) })).filter(m => m.t);
        if (mm.some(m => !m.peso)) { aviso('Cada meta necesita su peso.', 'aviso'); return false; }
        try {
          const g = await D.guardar('evaluaciones', { id: ev.id, empresa_id: S.eid, jefe: { notas, fortalezas: vv.cuerpo.querySelector('#evFort').value.trim(), mejorar: vv.cuerpo.querySelector('#evMej').value.trim(), comentario: vv.cuerpo.querySelector('#evCom').value.trim() }, metas: mm });
          E.evals = E.evals.filter(x => x.id !== g.id).concat(g);
          aviso(`Calificación de ${esc(corto(e))} guardada.${esJefe() ? ' RRHH la cierra.' : ''}`, 'exito');
          A.pintar(false);
        } catch (err) { falla(err); return false; }
      } }]
    });
    const enl = () => {
      const c = v.cuerpo.querySelector('#evMetas'); if (!c) return;
      c.innerHTML = metasHTML();
      c.querySelectorAll('[data-mt]').forEach(x => { x.oninput = () => { metas[x.dataset.mt].t = x.value; }; });
      c.querySelectorAll('[data-mp]').forEach(x => { x.oninput = () => { metas[x.dataset.mp].peso = x.value.replace(/\D/g, ''); }; });
      c.querySelectorAll('[data-ma]').forEach(x => { x.oninput = () => { metas[x.dataset.ma].avance = x.value.replace(/\D/g, ''); }; });
      c.querySelectorAll('[data-mq]').forEach(x => { x.onclick = () => { metas.splice(Number(x.dataset.mq), 1); enl(); }; });
    };
    const mas = v.cuerpo.querySelector('#evMetaMas'); if (mas) mas.onclick = () => { metas.push({ t: '', peso: metas.length ? '' : 100, avance: '' }); enl(); const u = v.cuerpo.querySelectorAll('[data-mt]'); u[u.length - 1].focus(); };
    enl();
  }

  function tablaComps(ev) {
    const au = (ev.auto || {}).notas || {}, j = (ev.jefe || {}).notas || {};
    return `<table class="rh-tabla-ind rh-ev-tabla"><thead><tr><th>Competencia</th><th class="num">Autoevaluación</th><th class="num">Jefe</th></tr></thead><tbody>${(ev.competencias || []).map(c => `<tr><td>${esc(c.t)}</td><td class="num m-cifra">${au[c.id] || '—'}</td><td class="num m-cifra"><b>${j[c.id] || '—'}</b></td></tr>`).join('')}</tbody></table>`;
  }
  function planIA(ev) {
    const e = empDe(ev.empleado_id) || {};
    const j = (ev.jefe || {}).notas || {};
    const bajas = (ev.competencias || []).filter(c => (j[c.id] || 0) <= 3).sort((a, b) => (j[a.id] || 0) - (j[b.id] || 0)).slice(0, 3);
    const ACC = { calidad: 'revisar juntos cada semana una muestra de su trabajo y anotar los errores que se repiten', responsabilidad: 'acordar por escrito sus tareas de cada semana y revisarlas el viernes', puntualidad: 'llevar el control de entradas del mes y platicar cada llegada tarde el mismo día', equipo: 'darle una tarea en pareja con un compañero con experiencia', servicio: 'practicar con su jefe cómo atender a un cliente difícil y darle seguimiento' };
    if (!bajas.length) return `${corto(e)} cumple o supera lo esperado en todo. Para el siguiente período:\n1. Darle una responsabilidad nueva o enseñar a un compañero.\n2. Fijar juntos una meta que le rete.\n3. Reconocer su trabajo frente al equipo.`;
    return `Para el siguiente período, ${corto(e)} y su jefe acuerdan:\n${bajas.map((c, i) => `${i + 1}. ${c.t}: ${ACC[c.id] || 'fijar una acción concreta y revisarla cada mes'}.`).join('\n')}\n${bajas.length + 1}. Revisar el avance en una plática corta cada mes y anotarlo.`;
  }
  function cerrar(ev) {
    const e = empDe(ev.empleado_id); if (!e) return;
    const ci = cicloDe(ev.ciclo_id), n = nota(ev, ci); if (!n) return;
    const cat = categoria(n.final);
    const v = ventana({
      titulo: 'Cerrar la evaluación de ' + corto(e), sub: esc(`${ci.nombre} · calificó ${(ev.jefe || {}).por_nombre || '—'}`), ancho: 720,
      cuerpo: `<div class="rh-ev-nota"><span class="m-estado ${cat[1]}">${cat[0]}</span><b class="m-cifra">${pctTxt(n.final)}</b><small>Competencias ${pctTxt(n.comp)}${n.metas != null ? ` · metas ${pctTxt(n.metas)} (${Math.round(n.w * 100)} % de la nota)` : ''}</small></div>
        ${tablaComps(ev)}
        ${(ev.metas || []).length ? `<ul class="rh-asis-ul">${ev.metas.map(m => `<li>${esc(m.t)}: logró ${m.avance} % (peso ${m.peso} %)</li>`).join('')}</ul>` : ''}
        <div class="m-campo"><label for="evPlan">Plan de mejora</label><textarea class="m-entrada" id="evPlan" rows="5">${esc((ev.final || {}).plan || '')}</textarea><span class="m-ayuda">Lo ve el empleado en su portal junto con su nota.</span></div>
        <button type="button" class="m-chip-accion" id="evPlanIA" title="El asistente propone un plan según las competencias más bajas">${svg('asistente')}Proponer con IA</button>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Cerrar evaluación', clase: 'm-btn-primario', titulo: 'Queda cerrada y el empleado ve su resultado en su portal', accion: async vv => {
        try {
          const g = await D.guardar('evaluaciones', { id: ev.id, empresa_id: S.eid, cerrada: true, final: { nota: n.final, comp: n.comp, metas: n.metas, categoria: cat[0], plan: vv.cuerpo.querySelector('#evPlan').value.trim() } });
          E.evals = E.evals.filter(x => x.id !== g.id).concat(g);
          aviso(`Evaluación de ${esc(corto(e))} cerrada: ${pctTxt(n.final)}, ${esc(cat[0].toLowerCase())}.`, 'exito');
          A.pintar(false);
        } catch (err) { falla(err); return false; }
      } }]
    });
    v.cuerpo.querySelector('#evPlanIA').onclick = async ev2 => {
      const b = ev2.currentTarget; if (b.dataset.ocupado) return; b.dataset.ocupado = '1';
      try { if (AS()) await AS().sumarUso(); await new Promise(r => setTimeout(r, 700)); v.cuerpo.querySelector('#evPlan').value = planIA(ev); } finally { delete b.dataset.ocupado; }
    };
  }
  function hojaHTML(ev) {
    const e = empDe(ev.empleado_id) || { nombres: '—' }, ci = cicloDe(ev.ciclo_id) || {}, f = ev.final || {}, j = ev.jefe || {};
    return `<article class="rh-documento"><header class="d-cabeza"><b class="d-emp">${esc(S.emp.comercial || S.emp.nombre)}</b><div class="d-emp-datos"><b>${esc(S.emp.nombre)}</b><small>${esc(S.emp.direccion || '')}</small></div></header>
      <h1 class="d-titulo">EVALUACIÓN DE DESEMPEÑO</h1>
      <div class="d-cuerpo"><p><b>${esc(nombreDe(e))}</b> · ${esc(catNombre('puesto_id', e.puesto_id) || '')} · ${esc(catNombre('departamento_id', e.departamento_id) || '')}<br>${esc(ci.nombre || '')}: del ${esc(fecha(ci.desde))} al ${esc(fecha(ci.hasta))}</p>
      ${tablaComps(ev)}
      ${(ev.metas || []).length ? `<p><b>Metas</b></p><ul>${ev.metas.map(m => `<li>${esc(m.t)}: logró ${m.avance} % (peso ${m.peso} %)</li>`).join('')}</ul>` : ''}
      ${f.nota != null ? `<p><b>Resultado: ${pctTxt(f.nota)} · ${esc(f.categoria || '')}</b></p>` : ''}
      ${j.fortalezas ? `<p><b>Fortalezas:</b> ${esc(j.fortalezas)}</p>` : ''}${j.mejorar ? `<p><b>Qué debe mejorar:</b> ${esc(j.mejorar)}</p>` : ''}${j.comentario ? `<p><b>Comentario:</b> ${esc(j.comentario)}</p>` : ''}
      ${f.plan ? `<p><b>Plan de mejora</b><br>${esc(f.plan).replace(/\n/g, '<br>')}</p>` : ''}</div>
      <div class="d-firmas d-firmas-2"><div class="d-firma"><span class="d-linea"></span><b>${esc(nombreDe(e))}</b><small>Evaluado</small></div><div class="d-firma"><span class="d-linea"></span><b>${esc(j.por_nombre || '')}</b><small>Evaluador</small></div></div>
      <footer class="d-pie">${esc(S.emp.nombre)} · ${ev.cerrada ? 'Cerrada el ' + esc(fecha(ev.cerrada_cuando)) : 'Sin cerrar'}</footer></article>`;
  }
  function verEv(ev) {
    const botones = [{ txt: 'Cerrar' }, { txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprimir para firmar o guardar en PDF', accion: () => { window.RRHHDocumentos.imprimirDocs([hojaHTML(ev)]); return false; } }];
    if (ev.cerrada && puedeAdministrar()) botones.push({ txt: 'Reabrir', titulo: 'Vuelve a dejarla abierta para corregirla', accion: async () => { if (!(await confirmar('La evaluación vuelve a quedar abierta y el empleado deja de ver su resultado hasta que se cierre otra vez.', { si: 'Reabrir', titulo: 'Reabrir evaluación' }))) return false; try { const g = await D.guardar('evaluaciones', { id: ev.id, empresa_id: S.eid, cerrada: false }); E.evals = E.evals.filter(x => x.id !== g.id).concat(g); A.pintar(false); } catch (err) { falla(err); return false; } } });
    ventana({ titulo: 'Evaluación de ' + corto(empDe(ev.empleado_id) || { nombres: '' }), ancho: 760, cuerpo: `<div class="rh-boleta-vista">${hojaHTML(ev)}</div>`, botones });
  }

  async function excelCiclo(ci, evs) {
    try {
      const X = await A.cargarXLSX();
      const wb = X.utils.book_new();
      const comps = [...new Map(evs.flatMap(ev => ev.competencias || []).map(c => [c.id, c.t])).entries()];
      const filas = evs.map(ev => { const e = empDe(ev.empleado_id) || {}; const n = nota(ev, ci); const o = { Persona: nombreDe(e), Puesto: catNombre('puesto_id', e.puesto_id) || '', Departamento: catNombre('departamento_id', e.departamento_id) || '', Estado: estadoDe(ev)[0] }; comps.forEach(([id, t]) => { o[t + ' (auto)'] = ((ev.auto || {}).notas || {})[id] || ''; o[t + ' (jefe)'] = ((ev.jefe || {}).notas || {})[id] || ''; }); o['Competencias %'] = n ? n.comp : ''; o['Metas %'] = n && n.metas != null ? n.metas : ''; o['Nota %'] = n ? n.final : ''; o['Resultado'] = n ? categoria(n.final)[0] : ''; o['Calificó'] = (ev.jefe || {}).por_nombre || ''; return o; });
      const ws = X.utils.json_to_sheet(filas); ws['!cols'] = Object.keys(filas[0] || {}).map(k => ({ wch: Math.max(12, Math.min(34, k.length + 2)) }));
      X.utils.book_append_sheet(wb, ws, 'Evaluaciones');
      X.writeFile(wb, `${ci.nombre} ${S.emp.comercial || S.emp.nombre}.xlsx`);
    } catch (e) { falla(e); }
  }

  function pantallaEvaluaciones() {
    const ciclos = E.ciclos.filter(c => c.estado !== 'anulado').sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
    if (!E.ciclo || !ciclos.some(c => c.id === E.ciclo)) E.ciclo = ciclos[0] ? ciclos[0].id : null;
    const ci = cicloDe(E.ciclo);
    const evs = ci ? E.evals.filter(ev => ev.ciclo_id === ci.id && empDe(ev.empleado_id)) : [];
    const q = sinTildes(E.q);
    const FIL = { todas: ['Todas', () => true], calificar: ['Por calificar', ev => !ev.cerrada && !(ev.jefe && ev.jefe.notas)], cerrar: ['Por cerrar', ev => !ev.cerrada && ev.jefe && ev.jefe.notas], cerradas: ['Cerradas', ev => ev.cerrada] };
    const lista = evs.filter(FIL[E.filtro][1]).filter(ev => !q || sinTildes(nombreDe(empDe(ev.empleado_id))).includes(q)).sort((a, b) => nombreDe(empDe(a.empleado_id)).localeCompare(nombreDe(empDe(b.empleado_id)), 'es'));
    luego(() => {
      const ab = document.getElementById('abrirCiclo'); if (ab) ab.onclick = abrirCiclo;
      const cp = document.getElementById('compPuesto'); if (cp) cp.onclick = editarCompetencias;
      document.querySelectorAll('[data-ciclo]').forEach(b => { b.onclick = () => { E.ciclo = b.dataset.ciclo; E.filtro = 'todas'; A.pintar(false); }; });
      document.querySelectorAll('[data-evfil]').forEach(b => { b.onclick = () => { E.filtro = b.dataset.evfil; A.pintar(false); }; });
      const bq = document.getElementById('buscarEv'); if (bq) bq.oninput = () => { E.q = bq.value; const pos = bq.selectionStart; A.pintar(false).then(() => { const x = document.getElementById('buscarEv'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      const busca = id => E.evals.find(x => x.id === id);
      document.querySelectorAll('[data-calificar]').forEach(b => { b.onclick = () => { const x = busca(b.dataset.calificar); if (x) calificar(x); }; });
      document.querySelectorAll('[data-cerrarev]').forEach(b => { b.onclick = () => { const x = busca(b.dataset.cerrarev); if (x) cerrar(x); }; });
      document.querySelectorAll('[data-verev]').forEach(b => { b.onclick = () => { const x = busca(b.dataset.verev); if (x) verEv(x); }; });
      document.querySelectorAll('[data-emp]').forEach(x => { x.onclick = () => ir(`#/e/${eidURL()}/empleado/${encodeURIComponent(x.dataset.emp)}`); });
      const xl = document.getElementById('excelCiclo'); if (xl) xl.onclick = () => excelCiclo(ci, evs);
      const cc = document.getElementById('cerrarCiclo'); if (cc) cc.onclick = async () => {
        const abiertas = evs.filter(x => !x.cerrada).length;
        if (!(await confirmar(`${abiertas ? `Quedan ${abiertas} ${abiertas === 1 ? 'evaluación sin cerrar: no se podrá' : 'evaluaciones sin cerrar: no se podrán'} calificar ni autoevaluar. ` : ''}El ciclo «${esc(ci.nombre)}» se cierra.`, { si: 'Cerrar ciclo', titulo: 'Cerrar ciclo' }))) return;
        try { const g = await D.guardar('eval_ciclos', { id: ci.id, empresa_id: S.eid, estado: 'cerrado', cerrado_cuando: ahora() }); E.ciclos = E.ciclos.filter(x => x.id !== g.id).concat(g); A.pintar(false); } catch (err) { falla(err); }
      };
      const rc = document.getElementById('reabrirCiclo'); if (rc) rc.onclick = async () => { try { const g = await D.guardar('eval_ciclos', { id: ci.id, empresa_id: S.eid, estado: 'abierto' }); E.ciclos = E.ciclos.filter(x => x.id !== g.id).concat(g); A.pintar(false); } catch (err) { falla(err); } };
    });
    const cab = encabezado(esc(S.emp.nombre), 'Evaluaciones', esJefe() ? 'Califique a su gente. RRHH cierra cada evaluación y el empleado ve su resultado en su portal.' : 'Competencias de 1 a 5 y metas del período. El empleado se autoevalúa, el jefe califica y RRHH cierra.',
      puedeTrabajar() ? btn('compPuesto', 'Competencias por puesto', 'catalogo', 'm-btn-secundario', 'Qué se califica en cada puesto') + btn('abrirCiclo', 'Abrir ciclo', 'mas', 'm-btn-primario', 'Abrir una evaluación anual, semestral, trimestral o de fin de prueba') : '');
    if (!ci) return cab + `<div class="m-tarjeta m-vacio"><span class="m-logo" aria-hidden="true"></span><b>Todavía no hay evaluaciones</b><span>${puedeTrabajar() ? 'Abra un ciclo: escoja el período y a quién incluye.' : 'Cuando RRHH abra un ciclo, aquí le sale su gente para calificar.'}</span>${puedeTrabajar() ? btn('abrirCiclo', 'Abrir ciclo', 'mas', 'm-btn-primario') : ''}</div>`;
    const cuenta = fn => evs.filter(fn).length;
    const auto = cuenta(x => x.auto && x.auto.notas), cal = cuenta(x => x.jefe && x.jefe.notas), cer = cuenta(x => x.cerrada);
    const notas = evs.filter(x => x.cerrada && x.final).map(x => x.final.nota);
    const prom = notas.length ? notas.reduce((a, x) => a + x, 0) / notas.length : null;
    const barra = `<div class="m-tarjeta rh-barra-planilla rh-ev-barra"><span class="rh-ev-ciclo">${ciclos.length > 1 ? `<span class="rh-chips" role="group" aria-label="Ciclo">${ciclos.map(c => `<button type="button" class="m-chip" data-ciclo="${esc(c.id)}" aria-pressed="${c.id === ci.id}" title="Ver ${esc(c.nombre)}">${esc(c.nombre)}${c.estado === 'cerrado' ? ' · cerrado' : ''}</button>`).join('')}</span>` : `<b>${esc(ci.nombre)}</b>`}
      <small>Del ${esc(fecha(ci.desde))} al ${esc(fecha(ci.hasta))} · límite ${esc(fecha(ci.limite))}</small></span>
      <span class="rh-botones">${puedeTrabajar() ? `<button type="button" class="m-btn m-btn-secundario rh-salida" id="excelCiclo" title="Baja un Excel con las calificaciones del ciclo">${svg('excel')}<span>Excel</span></button>${ci.estado === 'abierto' ? btn('cerrarCiclo', 'Cerrar ciclo', 'candado', 'm-btn-secundario', 'Ya no se califica ni se autoevalúa en este ciclo') : btn('reabrirCiclo', 'Reabrir ciclo', 'abierto', 'm-btn-secundario', 'Vuelve a abrir el ciclo')}` : ''}</span></div>`;
    const items = [ci.auto ? ['Autoevaluadas', `${auto}<small> / ${evs.length}</small>`, 'en el portal'] : null, ['Calificadas', `${cal}<small> / ${evs.length}</small>`, 'por el jefe o RRHH'], ['Cerradas', `${cer}<small> / ${evs.length}</small>`, ci.estado === 'abierto' ? 'el empleado ya ve su nota' : 'ciclo cerrado'], ['Promedio', prom == null ? '—' : pctTxt(prom), prom == null ? 'de las cerradas' : categoria(prom)[0], true]].filter(Boolean);
    const kpis = `<div class="m-tarjeta rh-pl-totales rh-franja"><div class="rh-pl-cifras" style="--n:${items.length}">${items.map(([et, v, pie, prin]) => `<div class="rh-pl-cifra${prin ? ' rh-pl-liquido' : ''}"><small>${et}</small><b class="m-cifra">${v}</b><em>${pie}</em></div>`).join('')}</div></div>`;
    const chips = `<div class="rh-chips rh-ev-fil" role="group" aria-label="Filtro">${Object.entries(FIL).map(([k, [t, fn]]) => `<button type="button" class="m-chip" data-evfil="${k}" aria-pressed="${E.filtro === k}" title="Ver ${t.toLowerCase()}">${t} <span class="m-cuenta">${cuenta(fn)}</span></button>`).join('')}</div>`;
    const fila = ev => {
      const e = empDe(ev.empleado_id), st = estadoDe(ev), n = nota(ev, ci);
      const dep = ev.departamento_id;
      const espera = !ev.cerrada && !(ev.jefe && ev.jefe.notas) && puedeTrabajar() && !puedeCalificar(ev) && tieneJefe(dep);
      return `<li><button type="button" class="rh-fila-btn" data-emp="${esc(e.id)}" title="Abrir la ficha de ${esc(nombreDe(e))}"><span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(e)))}</span><span class="rh-fila-txt"><b>${esc(nombreDe(e))}</b><small>${esc(catNombre('puesto_id', e.puesto_id) || 'Sin puesto')} · ${esc(catNombre('departamento_id', dep) || 'Sin departamento')}${ci.auto ? (ev.auto && ev.auto.notas ? ' · se autoevaluó' : ' · sin autoevaluación') : ''}${espera ? ' · la califica su jefe' : ''}</small></span></button>
        <span class="rh-ev-der"><b class="m-cifra rh-ev-pct">${n ? pctTxt(n.final) : ''}</b><span class="m-estado ${st[1]}">${st[0]}</span>
        <span class="rh-botones rh-botones-fila">${puedeCalificar(ev) ? `<button type="button" class="m-chip-accion" data-calificar="${esc(ev.id)}" title="Calificar a ${esc(corto(e))}">${svg('lapiz')}${ev.jefe && ev.jefe.notas ? 'Cambiar' : 'Calificar'}</button>` : ''}${puedeCerrar(ev) ? `<button type="button" class="m-chip-accion" data-cerrarev="${esc(ev.id)}" title="Ver la nota, escribir el plan de mejora y cerrarla">${svg('candado')}Cerrar</button>` : ''}${ev.jefe && ev.jefe.notas ? `<button type="button" class="m-icono-btn" data-verev="${esc(ev.id)}" title="Ver e imprimir la evaluación" aria-label="Ver">${svg('ojo')}</button>` : ''}</span></span></li>`;
    };
    return cab + barra + kpis + `<div class="m-tarjeta rh-lista">${chips}${evs.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarEv" type="search" placeholder="Buscar por nombre" value="${esc(E.q)}" aria-label="Buscar"></div>` : ''}
      ${lista.length ? `<ul class="rh-filas rh-ev-lista rh-ev-fija">${lista.map(fila).join('')}</ul>` : '<p class="m-texto-suave">Nadie en este filtro.</p>'}</div>`;
  }

  function fichaEv(e) {
    if (!ve()) return '';
    const evs = E.evals.filter(x => x.empleado_id === e.id && cicloDe(x.ciclo_id)).sort((a, b) => String((cicloDe(b.ciclo_id) || {}).hasta).localeCompare(String((cicloDe(a.ciclo_id) || {}).hasta)));
    if (!evs.length) return '';
    luego(() => { document.querySelectorAll('[data-fichaev]').forEach(b => { b.onclick = () => { const x = E.evals.find(y => y.id === b.dataset.fichaev); if (x) verEv(x); }; }); });
    return `<section class="m-tarjeta rh-ev-ficha"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Evaluaciones</h2></div><ul class="rh-filas">${evs.map(ev => { const n = nota(ev); const st = estadoDe(ev); return `<li><span class="rh-doc-ico">${svg('estrella')}</span><span class="rh-fila-txt"><b>${esc((cicloDe(ev.ciclo_id) || {}).nombre || '')}</b><small>${n ? pctTxt(n.final) + ' · ' + categoria(n.final)[0] : 'Sin calificar'}</small></span><span class="m-estado ${st[1]}">${st[0]}</span>${ev.jefe && ev.jefe.notas ? `<button type="button" class="m-icono-btn" data-fichaev="${esc(ev.id)}" title="Ver la evaluación" aria-label="Ver">${svg('ojo')}</button>` : ''}</li>`; }).join('')}</ul></section>`;
  }

  function colaEv() {
    if (!ve()) return [];
    const abiertas = E.evals.filter(ev => !ev.cerrada && (cicloDe(ev.ciclo_id) || {}).estado === 'abierto' && empDe(ev.empleado_id));
    const cal = abiertas.filter(ev => !(ev.jefe && ev.jefe.notas) && puedeCalificar(ev)).length;
    const cer = puedeTrabajar() ? abiertas.filter(puedeCerrar).length : 0;
    const out = [];
    if (cal) out.push({ n: cal, txt: cal === 1 ? 'Evaluación por calificar' : 'Evaluaciones por calificar', ir: 'evaluaciones', ico: 'estrella' });
    if (cer) out.push({ n: cer, txt: cer === 1 ? 'Evaluación por cerrar' : 'Evaluaciones por cerrar', ir: 'evaluaciones', ico: 'estrella' });
    return out;
  }

  function portalCard(X) {
    const ciclos = X.ciclos || [], evs = X.evals || [];
    const out = [];
    evs.forEach(ev => {
      const ci = ciclos.find(c => c.id === ev.ciclo_id); if (!ci) return;
      if (!ev.cerrada && ci.estado === 'abierto' && ci.auto) {
        const hecha = ev.auto && ev.auto.notas;
        out.push(`<section class="m-tarjeta rh-pt-tarjeta"><div class="rh-pt-fila"><div><small>Evaluación de desempeño · ${esc(ci.nombre)}</small><b>${hecha ? 'Su autoevaluación ya llegó' : 'Autoevalúese'}</b><small>${hecha ? 'Su jefe la califica y RRHH la cierra. Puede cambiarla hasta el ' + esc(fecha(ci.limite)) + '.' : 'Llénela antes del ' + esc(fecha(ci.limite)) + '. Son ' + (ev.competencias || []).length + ' preguntas de 1 a 5.'}</small></div><button type="button" class="m-btn ${hecha ? 'm-btn-secundario' : 'm-btn-primario'}" data-ptauto="${esc(ev.id)}" title="${hecha ? 'Ver o cambiar su autoevaluación' : 'Llenar su autoevaluación'}">${svg('estrella')}<span>${hecha ? 'Ver' : 'Autoevaluarme'}</span></button></div></section>`);
      } else if (ev.cerrada && ev.final && A.diasHasta(String(ev.cerrada_cuando || '').slice(0, 10) || hoyISO()) >= -90) {
        out.push(`<section class="m-tarjeta rh-pt-tarjeta"><div class="rh-pt-fila"><div><small>Resultado de su evaluación · ${esc(ci.nombre)}</small><b>${pctTxt(ev.final.nota)} · ${esc(ev.final.categoria || '')}</b><small>Con su plan de mejora para el siguiente período.</small></div><button type="button" class="m-btn m-btn-secundario" data-ptres="${esc(ev.id)}" title="Ver su resultado">${svg('ojo')}<span>Ver</span></button></div></section>`);
      }
    });
    return out.join('');
  }
  function portalEnlazar(X) {
    document.querySelectorAll('[data-ptauto]').forEach(b => { b.onclick = () => autoevaluar(X, X.evals.find(x => x.id === b.dataset.ptauto)); });
    document.querySelectorAll('[data-ptres]').forEach(b => { b.onclick = () => { const ev = X.evals.find(x => x.id === b.dataset.ptres); if (!ev) return; const j = ev.jefe || {}; ventana({ titulo: 'Su evaluación', sub: esc(((X.ciclos || []).find(c => c.id === ev.ciclo_id) || {}).nombre || ''), ancho: 620, cuerpo: `<div class="rh-ev-nota"><span class="m-estado ${categoria(ev.final.nota)[1]}">${esc(ev.final.categoria)}</span><b class="m-cifra">${pctTxt(ev.final.nota)}</b></div>${tablaComps(ev)}${j.fortalezas ? `<p><b>Fortalezas:</b> ${esc(j.fortalezas)}</p>` : ''}${j.mejorar ? `<p><b>Qué mejorar:</b> ${esc(j.mejorar)}</p>` : ''}${ev.final.plan ? `<p><b>Plan de mejora</b><br>${esc(ev.final.plan).replace(/\n/g, '<br>')}</p>` : ''}`, botones: [{ txt: 'Cerrar' }] }); }; });
  }
  function autoevaluar(X, ev) {
    if (!ev) return;
    const au = ev.auto || {};
    ventana({
      titulo: 'Mi autoevaluación', sub: 'Califíquese con sinceridad de 1 a 5. Su jefe también le califica y luego platican.', ancho: 700,
      cuerpo: `<div class="rh-ev-leyenda">${ESCALA.map(([n, t]) => `<span><b>${n}</b> ${t}</span>`).join('')}</div>
        <div class="rh-ev-comps">${(ev.competencias || []).map(c => `<div class="rh-ev-comp-cal"><div><b>${esc(c.t)}</b><small>${esc(c.d || '')}</small></div>${escalaHTML('a_' + c.id, (au.notas || {})[c.id])}</div>`).join('')}</div>
        <div class="rh-form rh-form-1"><div class="m-campo"><label for="auLog">¿Qué logró en este período?</label><textarea class="m-entrada" id="auLog" rows="2">${esc(au.logros || '')}</textarea></div><div class="m-campo"><label for="auApo">¿En qué necesita apoyo?</label><textarea class="m-entrada" id="auApo" rows="2">${esc(au.apoyo || '')}</textarea></div></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Mandar', clase: 'm-btn-primario', titulo: 'Le llega a su jefe', accion: async vv => {
        const notas = {};
        for (const c of ev.competencias || []) { const r = vv.cuerpo.querySelector(`input[name="a_${CSS.escape(c.id)}"]:checked`); if (!r) { aviso(`Califíquese en «${esc(c.t)}».`, 'aviso'); return false; } notas[c.id] = Number(r.value); }
        try { await D.guardar('evaluaciones', { id: ev.id, empresa_id: ev.empresa_id, empleado_id: ev.empleado_id, auto: { notas, logros: vv.cuerpo.querySelector('#auLog').value.trim(), apoyo: vv.cuerpo.querySelector('#auApo').value.trim() } }); aviso('Listo: su autoevaluación llegó.', 'exito'); if (PO() && PO().recargar) await PO().recargar(); } catch (err) { falla(err); return false; }
      } }]
    });
  }

  A.EXT.cargar.push(async eid => {
    if (E.eid !== eid) { E.eid = eid; E.ciclo = null; E.filtro = 'todas'; E.q = ''; }
    if (!ve()) { E.ciclos = []; E.evals = []; return; }
    const [c, v] = await Promise.all([D.listar('eval_ciclos', { empresa_id: eid }).catch(() => []), D.listar('evaluaciones', { empresa_id: eid }).catch(() => [])]);
    E.ciclos = c; E.evals = v;
  });
  A.EXT.portalCargar.push(async (eid, X) => { const [c, v] = await Promise.all([D.listar('eval_ciclos', { empresa_id: eid }).catch(() => []), D.listar('evaluaciones', { empresa_id: eid }).catch(() => [])]); X.ciclos = c; X.evals = v; });
  A.EXT.portalInicio.push({ html: portalCard, enlazar: portalEnlazar });
  A.EXT.ficha.push(fichaEv);
  A.EXT.cola.push(colaEv);
  A.EXT.menu.push({ sec: 'evaluaciones', ico: 'estrella', txt: 'Evaluaciones', grupo: 'Desempeño y contratación', puede: ve, cuenta: () => { const n = colaEv().reduce((a, x) => a + x.n, 0); return n || null; } });
  A.EXT.pantallas.evaluaciones = { puede: ve, pintar: async () => pantallaEvaluaciones() };
  window.RRHHEvaluaciones = { E, nota, categoria, GENERALES };
})();
