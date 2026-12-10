(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, svg, esc, Q, MESES, fecha, fechaLarga, aviso, falla, ventana, confirmar, campoHTML, leerForm, encabezado, btn, luego, pintar, nombreDe, iniciales, catNombre, txtOp, sinTildes, hoyISO } = A;
  const { P, r2, mover, nombrePer, diasDelMes, iso } = K;

  const X = { tab: 'solicitudes', vista: 'pendientes', q: '', aus: [], marcas: [], jefes: [], per: null, eid: null, qa: '' };
  const TIPOS = {
    vacaciones: { t: 'Vacaciones', c: 'V', habiles: true },
    fallecimiento: { t: 'Fallecimiento de familiar', dias: 3, nota: 'Art. 61 ñ: 3 días con goce' },
    matrimonio: { t: 'Matrimonio', dias: 5, nota: 'Art. 61 ñ: 5 días con goce' },
    nacimiento: { t: 'Nacimiento de hijo', dias: 2, nota: 'Art. 61 ñ: 2 días con goce' },
    citacion: { t: 'Citación judicial', nota: 'Con goce, el tiempo necesario' },
    igss_cita: { t: 'Cita en el IGSS', nota: 'Con goce' },
    sindical: { t: 'Permiso sindical', nota: 'Con goce' },
    otro_goce: { t: 'Otro permiso con goce', nota: 'Con goce' },
    sin_goce: { t: 'Permiso sin goce', c: 'L', habiles: true, nota: 'Se descuenta' },
    suspension_igss: { t: 'Suspensión del IGSS', c: 'S', nota: 'Todos los días de la suspensión' },
    falta: { t: 'Falta injustificada', c: '0', habiles: true, nota: 'Se descuenta' }
  };
  const ESTADO = { pendiente: ['Pendiente', 'pendiente'], aprobada: ['Aprobada', 'aprobado'], rechazada: ['Rechazada', 'error'], anulada: ['Anulada', 'rh-sin'], cancelada: ['Cancelada', 'rh-sin'] };
  const SUBTIPOS = [['enfermedad', 'Enfermedad'], ['accidente', 'Accidente'], ['maternidad', 'Maternidad']];
  const pad = n => String(n).padStart(2, '0');
  const dUTC = s => { const [a, m, d] = s.split('-').map(Number); return Date.UTC(a, m - 1, d); };
  const sumar = (s, n) => new Date(dUTC(s) + n * 864e5).toISOString().slice(0, 10);
  const kpi = (et, v, nota) => `<div class="m-kpi-tarjeta"><div class="m-kpi-cabeza"><span class="m-etiqueta">${et}</span></div><span class="m-kpi-valor m-cifra rh-kpi-q">${v}</span>${nota ? `<div class="m-kpi-pie"><span>${nota}</span></div>` : ''}</div>`;
  const fechaCorta = f => { const [a, m, d] = f.split('-').map(Number); return `${d} ${MESES[m - 1].slice(0, 3)}${a !== Number(hoyISO().slice(0, 4)) ? ' ' + a : ''}`; };
  const rango = x => x.desde === x.hasta ? fechaCorta(x.desde) : `${fechaCorta(x.desde)} al ${fechaCorta(x.hasta)}`;
  const puedeT = () => A.puedeTrabajar();
  const esJefe = () => S.rol === 'jefe';

  function pascua(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return `${y}-${pad(mes)}-${pad(dia)}`; }
  const FER = {};
  function feriados(y) {
    if (FER[y]) return FER[y];
    const p = pascua(y);
    FER[y] = new Set([`${y}-01-01`, sumar(p, -3), sumar(p, -2), `${y}-05-01`, `${y}-06-30`, `${y}-09-15`, `${y}-10-20`, `${y}-11-01`, `${y}-12-25`]);
    return FER[y];
  }
  const horarioDe = e => (S.cat.horarios || []).find(h => h.id === e.horario_id) || null;
  function trabajaEl(e, f) {
    const dow = new Date(dUTC(f)).getUTCDay();
    const h = horarioDe(e), dias = String((h && h.dias) || 'Lunes a viernes');
    if (Number(e.dia_descanso == null || e.dia_descanso === '' ? 0 : e.dia_descanso) === dow) return false;
    if (dow === 0 && !/domingo/i.test(dias)) return false;
    if (dow === 6 && !/s[aá]bado|domingo/i.test(dias)) return false;
    return !feriados(Number(f.slice(0, 4))).has(f);
  }
  function diasHabiles(e, desde, hasta) { const l = []; for (let f = desde; f <= hasta; f = sumar(f, 1)) if (trabajaEl(e, f)) l.push(f); return l; }
  function planDe(e, tipo, desde, hasta, subtipo) {
    const T = TIPOS[tipo]; if (!T || !T.c || !desde || !hasta || hasta < desde) return {};
    const fechas = T.habiles ? diasHabiles(e, desde, hasta) : (() => { const l = []; for (let f = desde; f <= hasta; f = sumar(f, 1)) l.push(f); return l; })();
    const plan = {};
    fechas.forEach(f => { const per = f.slice(0, 7); (plan[per] = plan[per] || {})[Number(f.slice(8))] = T.c; });
    return plan;
  }
  function contarDias(e, tipo, desde, hasta) { if (!desde || !hasta || hasta < desde) return 0; const T = TIPOS[tipo] || {}; return T.c === 'S' ? Math.round((dUTC(hasta) - dUTC(desde)) / 864e5) + 1 : diasHabiles(e, desde, hasta).length; }

  function aniversarios(fi, al) { const l = []; for (let k = 1; k < 80; k++) { const a = `${Number(fi.slice(0, 4)) + k}${fi.slice(4)}`; if (a > al) break; l.push(a); } return l; }
  function inicioVac(e, al) {
    const fi = A.inicioTrasLiquidacion(e, al) || e.fecha_ingreso; if (!fi) return null;
    if (A.periodosDe(e).filter(p => p.inicio >= fi && p.inicio <= al).length < 2) return fi;
    const d = new Date(al + 'T12:00:00'); d.setDate(d.getDate() - A.diasContratadoEntre(e, fi, al) + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function saldo(e, al) {
    al = al || hoyISO();
    const fi = inicioVac(e, al); if (!fi) return null;
    const an = aniversarios(fi, al), arr = e.vac_arranque_fecha && e.vac_arranque_fecha >= fi ? { fecha: e.vac_arranque_fecha, saldo: e.vac_arranque_saldo } : null;
    let ganados, desde, sinArranque = false;
    if (arr) { desde = arr.fecha; ganados = (Number(arr.saldo) || 0) + 15 * an.filter(a => a > arr.fecha).length; }
    else { sinArranque = an.length > 1; desde = an.length ? an[an.length - 1] : fi; ganados = an.length ? 15 : 0; }
    const vac = X.aus.filter(x => x.empleado_id === e.id && x.tipo === 'vacaciones');
    const tomados = vac.filter(x => x.estado === 'aprobada' && x.desde >= desde).reduce((a, x) => a + (Number(x.dias) || 0), 0);
    const pendientes = vac.filter(x => x.estado === 'pendiente').reduce((a, x) => a + (Number(x.dias) || 0), 0);
    const ult = an.length ? an[an.length - 1] : fi;
    const prop = Math.round(1500 * ((dUTC(al) - dUTC(ult)) / 864e5 + 1) / 365) / 100;
    const prox = `${Number(ult.slice(0, 4)) + 1}${fi.slice(4)}`;
    return { anios: an.length, ganados, tomados, saldo: ganados - tomados, pendientes, prop, prox, sinArranque, desde, arr };
  }
  const nDias = n => { const v = Math.round(n * 100) / 100; return (Number.isInteger(v) ? v : v.toFixed(2)) + (v === 1 ? ' día' : ' días'); };
  const tieneJefe = depto => X.jefes.includes(depto);
  function puedeAprobar(x) { if (x.estado !== 'pendiente') return false; if (S.rol === 'admin' || S.rol === 'jefe') return true; return (S.rol === 'rrhh' || S.rol === 'firma') && !tieneJefe(x.departamento_id); }

  function pantallaVacaciones() {
    const tabs = [['solicitudes', 'Solicitudes'], ['saldos', 'Saldos de vacaciones']];
    luego(() => {
      document.querySelectorAll('[data-vtab]').forEach(b => { b.onclick = () => { X.tab = b.dataset.vtab; pintar(false); }; });
      document.querySelectorAll('[data-vvista]').forEach(b => { b.onclick = () => { X.vista = b.dataset.vvista; pintar(false); }; });
      const n = document.getElementById('nuevaAus'); if (n) n.onclick = () => editarAusencia();
      const bq = document.getElementById('buscarVac'); if (bq) bq.oninput = () => { X.q = bq.value; const pos = bq.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarVac'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      document.querySelectorAll('[data-aprobar]').forEach(b => { b.onclick = () => resolver(X.aus.find(x => x.id === b.dataset.aprobar), 'aprobada'); });
      document.querySelectorAll('[data-rechazar]').forEach(b => { b.onclick = () => resolver(X.aus.find(x => x.id === b.dataset.rechazar), 'rechazada'); });
      document.querySelectorAll('[data-anular]').forEach(b => { b.onclick = () => resolver(X.aus.find(x => x.id === b.dataset.anular), 'anulada'); });
      document.querySelectorAll('[data-quitar-aus]').forEach(b => { b.onclick = async () => { const x = X.aus.find(y => y.id === b.dataset.quitarAus); if (x && await confirmar('Se borra esta solicitud pendiente.', { si: 'Quitar', peligro: true })) { await D.borrar('ausencias', x.id).catch(falla); aviso('Quitada.', 'exito', 2000); } }; });
      document.querySelectorAll('[data-doc-vac]').forEach(b => { b.onclick = () => { const x = X.aus.find(y => y.id === b.dataset.docVac), e = x && S.empleados.find(y => y.id === x.empleado_id); if (e && A.EXT.hacerDocumento) A.EXT.hacerDocumento(e, 'b-vacaciones', { dias: String(x.dias), fecha_desde: x.desde, fecha_hasta: x.hasta, periodo: periodoTxt(e, x.desde) }); }; });
      document.querySelectorAll('[data-arranque]').forEach(b => { b.onclick = () => editarArranque(S.empleados.find(e => e.id === b.dataset.arranque)); });
    });
    const sub = esJefe() ? 'Las solicitudes de su área: usted las aprueba o las rechaza.' : 'Vacaciones, permisos, suspensiones del IGSS y faltas. Lo aprobado se pinta solo en el calendario de la planilla.';
    const cab = encabezado(esc(S.emp.nombre), 'Vacaciones y permisos', sub, btn('nuevaAus', 'Anotar', 'mas', 'm-btn-primario', 'Anotar una solicitud de vacaciones, un permiso, una suspensión o una falta'));
    const nPend = X.aus.filter(x => x.estado === 'pendiente').length;
    const pest = `<nav class="rh-area rh-area-local" aria-label="Vacaciones y permisos"><span class="rh-area-tabs">${tabs.map(([k, t]) => `<button type="button" class="rh-area-tab" data-vtab="${k}" ${X.tab === k ? 'aria-current="true"' : ''} title="${X.tab === k ? 'Estás en ' : 'Ver '}${esc(t.toLowerCase())}">${esc(t)}${k === 'solicitudes' && nPend ? `<span class="rh-chip-n">${nPend}</span>` : ''}</button>`).join('')}</span></nav>`;
    const barra = X.tab === 'solicitudes' ? `<div class="m-tarjeta rh-barra-planilla"><div class="rh-chips" role="group" aria-label="Mostrar">${[['pendientes', 'Pendientes'], ['aprobadas', 'Aprobadas'], ['todas', 'Todas']].map(([k, t]) => `<button type="button" class="m-chip" data-vvista="${k}" aria-pressed="${X.vista === k}" title="Ver ${t.toLowerCase()}">${t}${k === 'pendientes' ? ` <span class="m-cuenta">${nPend}</span>` : ''}</button>`).join('')}</div></div>` : '';
    const q = sinTildes(X.q);
    if (X.tab === 'saldos') {
      const gente = S.empleados.filter(e => e.estado !== 'baja' && (!q || sinTildes(nombreDe(e)).includes(q))).map(e => ({ e, s: saldo(e) })).filter(x => x.s).sort((a, b) => nombreDe(a.e).localeCompare(nombreDe(b.e), 'es'));
      return pest + cab + `<div class="m-tarjeta rh-nota">${svg('calendario')}<span>15 días hábiles por cada año cumplido (Art. 130). Los días hábiles salen del horario de cada persona, sin su día de descanso ni los asuetos. Sin «saldo de arranque» se cuenta solo el último año cumplido.</span></div>
        <div class="m-tarjeta rh-lista">${S.empleados.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarVac" type="search" placeholder="Buscar por nombre" value="${esc(X.q)}" aria-label="Buscar"></div>` : ''}
        <ul class="rh-planilla">${gente.map(({ e, s }) => `<li class="rh-pl-fila"><div class="rh-pl-abrir rh-vac-fila">
          <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(e)))}</span>
          <span class="rh-empleado-nombre"><b>${esc(nombreDe(e))}</b><small title="${esc(`${s.anios} ${s.anios === 1 ? 'año cumplido' : 'años cumplidos'} · próximo aniversario el ${fecha(s.prox)}${s.sinArranque ? ' · sin saldo de arranque' : ''}`)}">${s.anios} ${s.anios === 1 ? 'año' : 'años'} · próximo ${fecha(s.prox)}${s.sinArranque ? ' · sin arranque' : ''}</small></span>
          <span class="rh-col rh-num rh-pas-c"><small>Ganados</small>${nDias(s.ganados)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Tomados</small>${nDias(s.tomados)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Pedidos</small>${s.pendientes ? nDias(s.pendientes) : '—'}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Año en curso</small>${nDias(s.prop)}</span>
          <span class="rh-col rh-num rh-col-liq"><small>Saldo</small><b class="${s.saldo < 0 ? 'rh-neg' : ''}">${nDias(s.saldo)}</b>${s.saldo > 30 ? '<em class="rh-he">más de 2 años sin gozar</em>' : ''}</span>
        </div>${puedeT() ? `<button type="button" class="m-icono-btn" data-arranque="${esc(e.id)}" title="Saldo de arranque de ${esc(nombreDe(e))}: los días que tenía pendientes al empezar a usar el sistema" aria-label="Saldo de arranque">${svg('lapiz')}</button>` : ''}</li>`).join('')}</ul></div>`;
    }
    const l = X.aus.filter(x => (X.vista === 'todas' || (X.vista === 'pendientes' ? x.estado === 'pendiente' : x.estado === 'aprobada'))).filter(x => { const e = S.empleados.find(y => y.id === x.empleado_id); return !q || sinTildes((e ? nombreDe(e) : '') + ' ' + (TIPOS[x.tipo] || {}).t).includes(q); })
      .sort((a, b) => (a.estado === 'pendiente' ? 0 : 1) - (b.estado === 'pendiente' ? 0 : 1) || String(b.desde).localeCompare(String(a.desde)));
    return pest + cab + barra + `<div class="m-tarjeta rh-lista">${X.aus.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarVac" type="search" placeholder="Buscar por persona o tipo" value="${esc(X.q)}" aria-label="Buscar"></div>` : ''}
      ${l.length ? `<ul class="rh-filas rh-aus rh-aus-fija">${l.map(x => { const e = S.empleados.find(y => y.id === x.empleado_id), T = TIPOS[x.tipo] || { t: x.tipo }; const ap = puedeAprobar(x); return `<li>
        <span class="m-avatar rh-avatar">${esc(iniciales(e ? nombreDe(e) : '?'))}</span>
        <span class="rh-fila-txt"><b>${esc(e ? nombreDe(e) : 'Persona quitada')}</b><small>${esc(T.t)}${x.subtipo ? ' (' + esc(x.subtipo) + ')' : ''} · ${esc(rango(x))} · ${nDias(Number(x.dias) || 0)}${x.motivo ? ' · ' + esc(x.motivo) : ''}</small>${x.estado !== 'pendiente' && x.resuelta_por_nombre ? `<small>${esc(ESTADO[x.estado][0])} por ${esc(x.resuelta_por_nombre)}${x.motivo_resolucion ? ': ' + esc(x.motivo_resolucion) : ''}${(x.no_pintado || []).length ? ' · no se pintó ' + esc(x.no_pintado.map(nombrePer).join(', ').toLowerCase()) + ' (planilla cerrada)' : ''}</small>` : x.estado === 'pendiente' && !ap ? `<small>${esJefe() ? '' : tieneJefe(x.departamento_id) ? 'La aprueba el jefe del área o el administrador' : ''}</small>` : ''}</span>
        <span class="m-estado ${ESTADO[x.estado][1]}">${ESTADO[x.estado][0]}</span>
        <span class="rh-botones rh-botones-fila">${ap ? `<button type="button" class="m-chip-accion" data-aprobar="${esc(x.id)}" title="Aprobar: ${T.c ? 'se pinta en la planilla' : 'queda anotado'}">Aprobar</button><button type="button" class="m-chip-accion" data-rechazar="${esc(x.id)}" title="Rechazar con un motivo">Rechazar</button>` : ''}
          ${x.tipo === 'vacaciones' && puedeT() && x.estado !== 'rechazada' && x.estado !== 'anulada' ? `<button type="button" class="m-icono-btn" data-doc-vac="${esc(x.id)}" title="Hacer el documento «Solicitud de vacaciones» para firmar" aria-label="Documento">${svg('documento')}</button>` : ''}
          ${x.estado === 'aprobada' && (puedeT() || esJefe()) ? `<button type="button" class="m-icono-btn" data-anular="${esc(x.id)}" title="Anular: se quita lo pintado en la planilla" aria-label="Anular">${svg('devolver')}</button>` : ''}
          ${x.estado === 'pendiente' ? `<button type="button" class="m-icono-btn" data-quitar-aus="${esc(x.id)}" title="Quitar esta solicitud" aria-label="Quitar">${svg('basura')}</button>` : ''}</span>
      </li>`; }).join('')}</ul>` : `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>${X.vista === 'pendientes' ? 'No hay solicitudes pendientes' : 'Nada por aquí'}</b><span>Con «Anotar» se registra una solicitud, un permiso o una falta.</span></div>`}</div>`;
  }
  function periodoTxt(e, f) { const fi = inicioVac(e, f) || f, an = aniversarios(fi, f); const ult = an.length ? an[an.length - 1] : fi; const a = Number(String(ult).slice(0, 4)); return an.length ? `${a - 1}-${a}` : `${a}-${a + 1}`; }

  function editarAusencia() {
    const gente = S.empleados.filter(e => e.estado !== 'baja').sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    const hoy = hoyISO();
    const v = ventana({
      titulo: 'Anotar', sub: 'Vacaciones, permiso, suspensión o falta. Queda pendiente hasta que la aprueben.', ancho: 680,
      cuerpo: `<div class="rh-form">
        <div class="m-campo rh-ancho"><label for="ausPersona">Persona <span class="rh-req">*</span></label>${window.RRHHBuscador.persona(gente, 'ausPersona', '')}</div>
        ${campoHTML({ k: 'tipo', l: 'Tipo', tipo: 'select', op: Object.entries(TIPOS).map(([k, x]) => [k, x.t]), req: 1 }, 'vacaciones')}
        <div class="m-campo" data-sub><label for="c_subtipo">Causa</label><select class="m-entrada" id="c_subtipo" name="subtipo">${SUBTIPOS.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
        ${campoHTML({ k: 'desde', l: 'Desde', tipo: 'fecha', req: 1 }, hoy)}
        ${campoHTML({ k: 'hasta', l: 'Hasta', tipo: 'fecha', req: 1 }, hoy)}
        ${campoHTML({ k: 'motivo', l: 'Motivo o detalle', tipo: 'area', ancho: 1 }, '')}
        <div class="m-campo rh-ancho" data-cert><label for="ausCert">Certificado del IGSS</label><input class="m-entrada" id="ausCert" type="file" accept="image/*,application/pdf"><span class="m-ayuda">Se guarda en su expediente.</span></div>
      </div><div id="ausResumen" class="rh-aus-resumen"></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Anotar', clase: 'm-btn-primario', accion: async () => {
        const e = elegido();
        if (!e) { aviso('Elige a la persona de la lista.', 'aviso'); return false; }
        const f = leerForm(v.cuerpo, [{ k: 'tipo' }, { k: 'desde' }, { k: 'hasta' }, { k: 'motivo' }]);
        if (!f.desde || !f.hasta) { aviso('Escribe las fechas.', 'aviso'); return false; }
        if (f.hasta < f.desde) { aviso('«Hasta» es antes de «Desde».', 'aviso'); return false; }
        const choque = X.aus.find(x => x.empleado_id === e.id && ['pendiente', 'aprobada'].includes(x.estado) && x.desde <= f.hasta && x.hasta >= f.desde);
        if (choque) aviso(`Ojo: ${esc(nombreDe(e))} ya tiene ${esc((TIPOS[choque.tipo] || {}).t.toLowerCase())} del ${fecha(choque.desde)} al ${fecha(choque.hasta)}. Se anotó igual.`, 'aviso', 8000);
        const fila = { empresa_id: S.eid, empleado_id: e.id, departamento_id: e.departamento_id, tipo: f.tipo, desde: f.desde, hasta: f.hasta, dias: contarDias(e, f.tipo, f.desde, f.hasta), motivo: f.motivo, estado: 'pendiente', plan_dias: planDe(e, f.tipo, f.desde, f.hasta), creado_por_nombre: S.yo.nombre };
        if (f.tipo === 'suspension_igss') fila.subtipo = v.cuerpo.querySelector('[name=subtipo]').value;
        const cert = v.cuerpo.querySelector('#ausCert').files[0];
        if (cert && f.tipo === 'suspension_igss' && puedeT()) { try { const k = await D.subirArchivo(S.eid, cert); const doc = await D.guardar('empleado_documentos', { empresa_id: S.eid, empleado_id: e.id, tipo: 'Certificado del IGSS', nombre: cert.name, archivo_id: k, vence: '', subido_por: S.yo.id, subido: new Date().toISOString() }); fila.documento_id = doc.id; } catch (err) { falla(err); } }
        const nueva = await D.guardar('ausencias', fila);
        aviso('Anotada como pendiente.', 'exito', 2500);
        if (puedeAprobar({ ...nueva }) && await confirmar(`¿La apruebas de una vez?${TIPOS[f.tipo].c ? ' Se pinta en el calendario de la planilla.' : ''}`, { si: 'Aprobar', titulo: 'Aprobar' })) await D.guardar('ausencias', { id: nueva.id, empresa_id: S.eid, estado: 'aprobada' }).then(() => aviso('Aprobada.', 'exito', 2500)).catch(falla);
      } }]
    });
    const elegido = () => { const idP = v.cuerpo.querySelector('#ausPersona').value; return gente.find(x => x.id === idP) || null; };
    const resumen = () => {
      const tipo = v.cuerpo.querySelector('[name=tipo]').value, T = TIPOS[tipo] || {};
      v.cuerpo.querySelector('[data-sub]').hidden = tipo !== 'suspension_igss';
      v.cuerpo.querySelector('[data-cert]').hidden = tipo !== 'suspension_igss';
      const e = elegido(), d1 = v.cuerpo.querySelector('[name=desde]').value, d2 = v.cuerpo.querySelector('[name=hasta]').value;
      const partes = [];
      if (e && d1 && d2 && d2 >= d1) {
        const n = contarDias(e, tipo, d1, d2);
        partes.push(`<b>${nDias(n)}</b> ${T.c === 'S' ? 'de suspensión' : 'hábiles según su horario'}${T.c ? ` · se pinta «${T.c}» en el calendario de la planilla al aprobar` : ' · con goce de salario'}`);
        if (tipo === 'vacaciones') { const s = saldo(e); if (s) partes.push(`Saldo de vacaciones: ${nDias(s.saldo)}${s.pendientes ? ` (${nDias(s.pendientes)} ya pedidos)` : ''}${n > s.saldo - s.pendientes ? ' · <span class="rh-neg">pide más de lo que tiene; se puede anotar igual</span>' : ''}`); }
        if (T.dias && n > T.dias) partes.push(`<span class="rh-neg">${esc(T.nota)}; pide ${n}</span>`);
      }
      if (T.nota && !partes.some(p => p.includes(T.nota))) partes.push(esc(T.nota));
      v.cuerpo.querySelector('#ausResumen').innerHTML = partes.map(p => `<p>${p}</p>`).join('');
    };
    v.cuerpo.querySelectorAll('input, select').forEach(x => { x.addEventListener('input', resumen); x.addEventListener('change', resumen); });
    v.cuerpo.querySelector('[name=tipo]').addEventListener('change', () => { const T = TIPOS[v.cuerpo.querySelector('[name=tipo]').value]; const d1 = v.cuerpo.querySelector('[name=desde]'), d2 = v.cuerpo.querySelector('[name=hasta]'); const e = elegido(); if (T.dias && d1.value && e) { const h = diasHabiles(e, d1.value, sumar(d1.value, 20)); if (h[T.dias - 1]) d2.value = h[T.dias - 1]; } resumen(); });
    resumen();
  }
  async function resolver(x, a) {
    if (!x) return;
    const e = S.empleados.find(y => y.id === x.empleado_id), T = TIPOS[x.tipo] || {};
    const txt = a === 'aprobada' ? `Se aprueba ${esc(T.t.toLowerCase())} de ${esc(e ? nombreDe(e) : '')} (${esc(rango(x))}).${T.c ? ' Se pinta «' + T.c + '» en el calendario de la planilla; si el mes ya está cerrado, no se toca.' : ''}` : a === 'rechazada' ? `Se rechaza la solicitud de ${esc(e ? nombreDe(e) : '')}. Escribe el motivo (opcional).` : `Se anula ${esc(T.t.toLowerCase())} de ${esc(e ? nombreDe(e) : '')}.${T.c ? ' Se quita lo pintado en la planilla (si el mes no está cerrado).' : ''}`;
    const v = ventana({ titulo: a === 'aprobada' ? 'Aprobar' : a === 'rechazada' ? 'Rechazar' : 'Anular', sub: '', ancho: 520,
      cuerpo: `<p class="rh-txt">${txt}</p>${a !== 'aprobada' ? `<div class="rh-form rh-form-1">${campoHTML({ k: 'motivo_res', l: 'Motivo', tipo: 'area' }, '')}</div>` : ''}`,
      botones: [{ txt: 'Cancelar' }, { txt: a === 'aprobada' ? 'Aprobar' : a === 'rechazada' ? 'Rechazar' : 'Anular', clase: a === 'aprobada' ? 'm-btn-primario' : 'm-btn-peligro', accion: async vv => {
        const m = a !== 'aprobada' ? vv.cuerpo.querySelector('[name=motivo_res]').value.trim() : '';
        const r = await D.guardar('ausencias', { id: x.id, empresa_id: x.empresa_id, estado: a, ...(m ? { motivo_resolucion: m } : {}) });
        aviso(a === 'aprobada' ? 'Aprobada.' : a === 'rechazada' ? 'Rechazada.' : 'Anulada.', 'exito', 2500);
        const np = a === 'aprobada' ? r.no_pintado : r.no_despintado;
        if ((np || []).length) aviso(`La planilla de ${esc(np.map(nombrePer).join(', ').toLowerCase())} ya está cerrada: esos días no se ${a === 'aprobada' ? 'pintaron' : 'quitaron'}. El administrador la reabre si hace falta.`, 'aviso', 9000);
      } }] });
  }
  function editarArranque(e) {
    if (!e) return;
    const a = e.vac_arranque_fecha ? { fecha: e.vac_arranque_fecha, saldo: e.vac_arranque_saldo } : {}, s = saldo(e);
    const v = ventana({ titulo: 'Saldo de arranque', sub: esc(`${nombreDe(e)} · entró el ${fecha(e.fecha_ingreso)}. Los días de vacaciones que tenía pendientes en una fecha (por ejemplo su último aniversario). Desde ahí el sistema suma 15 por año y resta lo tomado.`), ancho: 540,
      cuerpo: `<div class="rh-form">${campoHTML({ k: 'ar_fecha', l: 'Fecha', tipo: 'fecha', req: 1 }, a.fecha || (s && s.desde) || hoyISO())}${campoHTML({ k: 'ar_saldo', l: 'Días pendientes a esa fecha', num: 1, req: 1 }, a.saldo != null ? a.saldo : '')}</div>`,
      botones: [{ txt: 'Cancelar' }, ...(a.fecha ? [{ txt: 'Quitar', clase: 'm-btn-fantasma', titulo: 'Vuelve a contar solo el último año cumplido', accion: async () => { await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, vac_arranque_fecha: '', vac_arranque_saldo: '' }); aviso('Saldo de arranque quitado.', 'exito', 2000); } }] : []), { txt: 'Guardar', clase: 'm-btn-primario', accion: async vv => {
        const f = leerForm(vv.cuerpo, [{ k: 'ar_fecha' }, { k: 'ar_saldo' }]);
        const n = Number(String(f.ar_saldo).replace(',', '.'));
        if (!f.ar_fecha || isNaN(n)) { aviso('Escribe la fecha y los días.', 'aviso'); return false; }
        await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, vac_arranque_fecha: f.ar_fecha, vac_arranque_saldo: n });
        aviso('Guardado.', 'exito', 2000);
      } }] });
  }

  const aMin = t => { if (!t) return null; const m = String(t).match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const hhmm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const horasTxt = m => m == null ? '—' : `${Math.floor(m / 60)} h ${pad(m % 60)}`;
  function ausenciaDe(e, f) { return X.aus.find(x => x.empleado_id === e.id && x.estado === 'aprobada' && x.desde <= f && x.hasta >= f); }
  function diaDe(e, f) {
    const h = horarioDe(e), m = X.marcas.find(x => x.empleado_id === e.id && x.fecha === f);
    const hab = trabajaEl(e, f), aus = ausenciaDe(e, f);
    const r = { f, hab, m, aus, tarde: 0, antes: 0, extra: 0, trab: null, estado: '' };
    if (m) {
      const ent = aMin(m.entrada), sal = aMin(m.salida);
      if (ent != null && sal != null && sal > ent) r.trab = sal - ent;
      if (h) { const he = aMin(h.entrada), hs = aMin(h.salida); if (ent != null && he != null && ent - he > 5) r.tarde = ent - he; if (sal != null && hs != null && hs - sal > 0) r.antes = hs - sal; if (!e.puesto_confianza && sal != null && hs != null && sal - hs >= 30) r.extra = Math.floor((sal - hs) / 30) * 30; }
      r.estado = !m.salida ? 'Sin salida' : r.tarde ? 'Llegó tarde' : 'Completo';
    } else if (aus) r.estado = (TIPOS[aus.tipo] || {}).t;
    else if (hab && f < hoyISO()) r.estado = 'Sin marca';
    else r.estado = hab ? '' : 'Descanso';
    return r;
  }
  function resumenMes(e, per) {
    const dm = diasDelMes(per), dias = [];
    for (let d = 1; d <= dm; d++) { const f = iso(per, d); if (!K.contratado(e, f)) continue; dias.push(diaDe(e, f)); }
    const t = { marcas: dias.filter(x => x.m).length, habiles: dias.filter(x => x.hab && x.f < hoyISO()).length, tardes: dias.filter(x => x.tarde).length, minTarde: dias.reduce((a, x) => a + x.tarde, 0), extra: dias.reduce((a, x) => a + x.extra, 0), sinMarca: dias.filter(x => x.estado === 'Sin marca'), trab: dias.reduce((a, x) => a + (x.trab || 0), 0) };
    t.sinRegistro = !t.marcas;
    if (t.sinRegistro) t.sinMarca = [];
    return { e, dias, t };
  }
  function pantallaAsistencia() {
    if (!X.per) X.per = hoyISO().slice(0, 7);
    const per = X.per;
    const gente = S.empleados.filter(e => A.periodosEntre(e, iso(per, 1), iso(per, diasDelMes(per))).length > 0);
    const l = gente.map(e => resumenMes(e, per)).sort((a, b) => nombreDe(a.e).localeCompare(nombreDe(b.e), 'es'));
    const q = sinTildes(X.qa), vis = l.filter(r => !q || sinTildes(nombreDe(r.e)).includes(q));
    const T = { tardes: l.reduce((a, r) => a + r.t.tardes, 0), extra: l.reduce((a, r) => a + r.t.extra, 0), sin: l.reduce((a, r) => a + r.t.sinMarca.length, 0), con: l.filter(r => r.t.marcas).length };
    luego(() => {
      document.getElementById('asAnt').onclick = () => { X.per = mover(X.per, -1); pintar(false); };
      document.getElementById('asSig').onclick = () => { X.per = mover(X.per, 1); pintar(false); };
      const ah = document.getElementById('asHoy'); if (ah) ah.onclick = () => { X.per = hoyISO().slice(0, 7); pintar(false); };
      document.querySelectorAll('[data-asis]').forEach(b => { b.onclick = () => detalleAsistencia(l.find(r => r.e.id === b.dataset.asis)); });
      const an = document.getElementById('anotarDia'); if (an) an.onclick = () => anotarDia();
      const im = document.getElementById('importarReloj'); if (im) im.onclick = () => importarReloj();
      const pp = document.getElementById('pasarPlanilla'); if (pp) pp.onclick = () => pasarPlanilla(l, per);
      const bq = document.getElementById('buscarAsis'); if (bq) bq.oninput = () => { X.qa = bq.value; const pos = bq.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarAsis'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
    });
    const botones = puedeT() ? btn('importarReloj', 'Importar reloj', 'subir', 'm-btn-secundario', 'Trae las marcas del Excel o CSV del reloj marcador') + btn('anotarDia', 'Anotar marcas', 'lapiz', 'm-btn-secundario', 'Anota a mano la entrada y la salida de todos en un día') + btn('pasarPlanilla', 'Pasar a la planilla', 'planilla', 'm-btn-primario', 'Revisa las faltas y horas extra del mes y pasa a la planilla las que confirmes') : '';
    return encabezado(esc(S.emp.nombre), 'Asistencia', esJefe() ? 'Las entradas y salidas de su área contra su horario.' : 'Entradas y salidas contra el horario de cada persona: llegadas tarde, horas extra y días sin marca. Se anotan a mano o se importan del reloj.', botones) +
      `<div class="m-tarjeta rh-barra-planilla rh-barra-mes-tol"><div class="rh-mes" role="group" aria-label="Mes"><button type="button" class="m-icono-btn" id="asAnt" title="Mes anterior" aria-label="Mes anterior">${svg('atras')}</button><b>${esc(nombrePer(per))}</b><button type="button" class="m-icono-btn" id="asSig" title="Mes siguiente" aria-label="Mes siguiente">${svg('flecha')}</button>${per !== hoyISO().slice(0, 7) ? '<button type="button" class="m-chip-accion" id="asHoy" title="Volver al mes de hoy">Este mes</button>' : ''}</div><span class="m-texto-suave rh-tol">Tolerancia de 5 minutos; horas extra desde media hora después de su salida.</span></div>
      <div class="m-kpis rh-kpis-4">${kpi('Con marcas', `${T.con} de ${l.length}`, 'personas este mes')}${kpi('Llegadas tarde', T.tardes, 'más de 5 minutos')}${kpi('Horas extra', horasTxt(T.extra), 'después de su salida')}${kpi('Días sin marca', T.sin, 'de quienes sí marcan')}</div>
      <div class="m-tarjeta rh-lista">${l.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarAsis" type="search" placeholder="Buscar por nombre" value="${esc(X.qa)}" aria-label="Buscar"></div>` : ''}
        <ul class="rh-planilla">${vis.map(r => `<li class="rh-pl-fila"><button type="button" class="rh-pl-abrir rh-pas-abrir rh-asis-fila" data-asis="${esc(r.e.id)}" title="Ver día por día a ${esc(nombreDe(r.e))}">
          <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(r.e)))}</span>
          <span class="rh-empleado-nombre"><b>${esc(nombreDe(r.e))}</b><small>${(() => { const h = horarioDe(r.e); return h ? `${esc(h.nombre)} · ${esc(h.entrada)} a ${esc(h.salida)}` : 'Sin horario'; })()}</small></span>
          <span class="rh-col rh-num rh-pas-c"><small>Marcas</small>${r.t.marcas} / ${r.t.habiles}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Tarde</small>${r.t.tardes ? `${r.t.tardes} (${r.t.minTarde} min)` : '—'}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Horas extra</small>${r.t.extra ? horasTxt(r.t.extra) : '—'}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Trabajadas</small>${horasTxt(r.t.trab)}</span>
          <span class="rh-col rh-num rh-col-liq"><small>Sin marca</small>${r.t.sinRegistro ? '<em class="rh-he" title="No tiene ninguna marca este mes: no usa el reloj o falta importarlas">No marca</em>' : `<b class="${r.t.sinMarca.length ? 'rh-neg' : ''}">${r.t.sinMarca.length || '—'}</b>`}</span>
        </button></li>`).join('')}</ul></div>`;
  }
  function detalleAsistencia(r) {
    if (!r) return;
    const e = r.e, h = horarioDe(e), edit = puedeT();
    const v = ventana({ titulo: nombreDe(e), sub: esc(`${nombrePer(X.per)} · ${h ? h.nombre + ', ' + h.entrada + ' a ' + h.salida + ', ' + String(h.dias || '').toLowerCase() : 'sin horario'}`), ancho: 820,
      cuerpo: `<table class="rh-desglose rh-asis-tabla"><thead><tr><th>Día</th><th>Entrada</th><th>Salida</th><th>Horas</th><th>Tarde</th><th>Extra</th><th>Estado</th><th><span class="sr-only">Cambiar</span></th></tr></thead><tbody>${r.dias.filter(d => d.hab || d.m || d.aus).map(d => `<tr class="${d.estado === 'Sin marca' ? 'rh-asis-falta' : ''}"><td>${esc(A.DIAS[new Date(dUTC(d.f)).getUTCDay()].slice(0, 3))} ${Number(d.f.slice(8))}</td><td>${esc(d.m ? d.m.entrada || '—' : '—')}</td><td>${esc(d.m ? d.m.salida || '—' : '—')}</td><td>${d.trab != null ? horasTxt(d.trab) : '—'}</td><td>${d.tarde ? d.tarde + ' min' : ''}</td><td>${d.extra ? horasTxt(d.extra) : ''}</td><td>${esc(d.estado)}${d.m ? ` <small class="m-texto-suave">(${esc({ mano: 'a mano', reloj: 'reloj', celular: 'celular', qr: 'QR' }[d.m.origen] || d.m.origen || '')})</small>` : ''}${d.m && (d.m.fuera_entrada || d.m.fuera_salida) ? ' <span class="m-estado pendiente">fuera de la sucursal</span>' : ''}${d.m && (d.m.sin_ubicacion_entrada || d.m.sin_ubicacion_salida) ? ' <span class="m-estado pendiente">sin ubicación</span>' : ''}</td><td>${edit ? `<button type="button" class="m-icono-btn" data-marca="${d.f}" title="Cambiar la marca del ${Number(d.f.slice(8))}" aria-label="Cambiar">${svg('lapiz')}</button>` : ''}</td></tr>`).join('')}</tbody></table>`,
      botones: [{ txt: 'Cerrar', clase: 'm-btn-primario' }] });
    v.cuerpo.querySelectorAll('[data-marca]').forEach(b => { b.onclick = () => editarMarca(e, b.dataset.marca, () => v.cerrar()); });
  }
  function editarMarca(e, f, despues) {
    const m = X.marcas.find(x => x.empleado_id === e.id && x.fecha === f) || {};
    const v = ventana({ titulo: 'Marca del ' + fecha(f), sub: esc(nombreDe(e)), ancho: 480,
      cuerpo: `<div class="rh-form"><div class="m-campo"><label for="mEnt">Entrada</label><input class="m-entrada" type="time" id="mEnt" value="${esc(m.entrada || '')}"></div><div class="m-campo"><label for="mSal">Salida</label><input class="m-entrada" type="time" id="mSal" value="${esc(m.salida || '')}"></div>${campoHTML({ k: 'm_nota', l: 'Nota', ancho: 1 }, m.nota || '')}</div>`,
      botones: [{ txt: 'Cancelar' }, ...(m.id ? [{ txt: 'Quitar', clase: 'm-btn-fantasma', ico: 'basura', titulo: 'Borra la marca de ese día', accion: async () => { await D.borrar('marcas', m.id); aviso('Marca quitada.', 'exito', 2000); if (despues) despues(); } }] : []), { txt: 'Guardar', clase: 'm-btn-primario', accion: async vv => {
        const ent = vv.cuerpo.querySelector('#mEnt').value, sal = vv.cuerpo.querySelector('#mSal').value;
        if (!ent && !sal) { aviso('Escribe la entrada o la salida.', 'aviso'); return false; }
        if (ent && sal && sal <= ent) aviso('La salida es antes de la entrada. Se guardó igual; revísala.', 'aviso', 6000);
        await D.guardar('marcas', { id: e.id + '|' + f, empresa_id: S.eid, empleado_id: e.id, departamento_id: e.departamento_id, fecha: f, entrada: ent, salida: sal, origen: 'mano', nota: vv.cuerpo.querySelector('[name=m_nota]').value, por_nombre: S.yo.nombre });
        aviso('Marca guardada.', 'exito', 2000);
        if (despues) despues();
      } }] });
  }
  function anotarDia() {
    let f = hoyISO();
    const gente = () => S.empleados.filter(e => A.contratadoEl(e, f)).sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    const filas = () => gente().map(e => { const m = X.marcas.find(x => x.empleado_id === e.id && x.fecha === f) || {}; const h = horarioDe(e); const aus = ausenciaDe(e, f); return `<tr data-e="${esc(e.id)}"><td><b>${esc(nombreDe(e))}</b><br><small class="m-texto-suave">${h ? esc(h.entrada + ' a ' + h.salida) : 'Sin horario'}${aus ? ' · ' + esc((TIPOS[aus.tipo] || {}).t) : !trabajaEl(e, f) ? ' · no trabaja ese día' : ''}</small></td><td><input class="m-entrada" type="time" data-k="entrada" value="${esc(m.entrada || '')}" aria-label="Entrada de ${esc(nombreDe(e))}"></td><td><input class="m-entrada" type="time" data-k="salida" value="${esc(m.salida || '')}" aria-label="Salida de ${esc(nombreDe(e))}"></td></tr>`; }).join('');
    const v = ventana({ titulo: 'Anotar marcas', sub: 'La entrada y la salida de cada persona en un día. Lo que dejes vacío no cambia.', ancho: 720,
      cuerpo: `<div class="rh-form"><div class="m-campo"><label for="adFecha">Día</label><input class="m-entrada" type="date" id="adFecha" value="${f}"></div><div class="m-campo"><span class="m-ayuda">&nbsp;</span><button type="button" class="m-chip-accion" id="adHorario" title="Llena vacías con la entrada y salida de su horario a quienes trabajan ese día">Llenar con su horario</button></div></div><table class="rh-desglose rh-anotar"><thead><tr><th>Persona</th><th>Entrada</th><th>Salida</th></tr></thead><tbody id="adFilas">${filas()}</tbody></table>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async vv => {
        let n = 0;
        for (const tr of vv.cuerpo.querySelectorAll('#adFilas tr')) {
          const e = S.empleados.find(x => x.id === tr.dataset.e), ent = tr.querySelector('[data-k=entrada]').value, sal = tr.querySelector('[data-k=salida]').value;
          const m = X.marcas.find(x => x.empleado_id === e.id && x.fecha === f);
          if (!ent && !sal) continue;
          if (m && m.entrada === ent && m.salida === sal) continue;
          await D.guardar('marcas', { id: e.id + '|' + f, empresa_id: S.eid, empleado_id: e.id, departamento_id: e.departamento_id, fecha: f, entrada: ent, salida: sal, origen: 'mano', por_nombre: S.yo.nombre });
          n++;
        }
        aviso(n ? `${n} ${n === 1 ? 'marca guardada' : 'marcas guardadas'}.` : 'No hubo cambios.', n ? 'exito' : 'info', 2500);
      } }] });
    v.cuerpo.querySelector('#adFecha').onchange = ev => { f = ev.target.value || f; v.cuerpo.querySelector('#adFilas').innerHTML = filas(); };
    v.cuerpo.querySelector('#adHorario').onclick = () => { v.cuerpo.querySelectorAll('#adFilas tr').forEach(tr => { const e = S.empleados.find(x => x.id === tr.dataset.e), h = horarioDe(e); if (!h || !trabajaEl(e, f) || ausenciaDe(e, f)) return; const a = tr.querySelector('[data-k=entrada]'), b = tr.querySelector('[data-k=salida]'); if (!a.value) a.value = h.entrada; if (!b.value) b.value = h.salida; }); };
  }
  function leerFechaHora(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') { const ms = Math.round((v - 25569) * 864e5); const d = new Date(ms); return { f: d.toISOString().slice(0, 10), h: v % 1 ? d.toISOString().slice(11, 16) : '' }; }
    const s = String(v).trim();
    let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})(?:[ T]+(\d{1,2}):(\d{2}))?/);
    if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return { f: `${y}-${pad(m[2])}-${pad(m[1])}`, h: m[4] ? `${pad(m[4])}:${m[5]}` : '' }; }
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T]+(\d{1,2}):(\d{2}))?/);
    if (m) return { f: `${m[1]}-${m[2]}-${m[3]}`, h: m[4] ? `${pad(m[4])}:${m[5]}` : '' };
    m = s.match(/^(\d{1,2}):(\d{2})/);
    if (m) return { f: '', h: `${pad(m[1])}:${m[2]}` };
    return null;
  }
  function horaDe(v) { if (typeof v === 'number') { const t = Math.round((v % 1) * 1440); return hhmm(t); } const r = leerFechaHora(v); return r ? r.h : ''; }
  function importarReloj() {
    const v = ventana({ titulo: 'Importar reloj', sub: 'El Excel o CSV que saca el reloj marcador: una fila por marca, con el código, el DPI o el nombre de la persona, y la fecha y hora. Se toma la primera marca del día como entrada y la última como salida. Si ya había marca ese día, se reemplaza: nada se duplica.', ancho: 760,
      cuerpo: `<div class="m-campo"><label for="relojArch">Archivo</label><input class="m-entrada" type="file" id="relojArch" accept=".xlsx,.xls,.csv,.txt"></div><div id="relojVista"></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Importar', clase: 'm-btn-primario', accion: async () => {
        if (!lista.length) { aviso('Primero elige un archivo con marcas reconocidas.', 'aviso'); return false; }
        let n = 0; for (const m of lista) { await D.guardar('marcas', m); n++; }
        aviso(`${n} ${n === 1 ? 'día importado' : 'días importados'}.`, 'exito', 3500);
      } }] });
    let lista = [];
    v.cuerpo.querySelector('#relojArch').onchange = async ev => {
      const file = ev.target.files[0]; if (!file) return;
      try {
        const XL = await A.cargarXLSX();
        const wb = XL.read(await file.arrayBuffer(), { cellDates: false });
        const filas = XL.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: true });
        const norm = s => sinTildes(String(s)).replace(/[^a-z0-9]/g, '');
        const cols = Object.keys(filas[0] || {});
        const col = (...pat) => cols.find(c => pat.some(p => norm(c).includes(p)));
        const cId = col('codigo', 'cod', 'idempleado', 'empleado', 'carnet', 'nousuario', 'id', 'no'), cDpi = col('dpi'), cNom = col('nombre'), cFH = col('fechahora', 'fechayhora', 'datetime', 'marca', 'registro'), cF = col('fecha', 'date', 'dia'), cH = col('hora', 'time'), cE = col('entrada'), cS = col('salida');
        const quien = r => {
          const vid = cId ? String(r[cId]).trim() : '', vd = cDpi ? String(r[cDpi]).replace(/\D/g, '') : '', vn = cNom ? sinTildes(r[cNom]) : '';
          return S.empleados.find(e => vd && e.dpi === vd) || S.empleados.find(e => vid && (String(e.codigo).toLowerCase() === vid.toLowerCase() || Number(String(e.codigo).replace(/\D/g, '')) === Number(vid.replace(/\D/g, '')))) || S.empleados.find(e => vn && sinTildes(nombreDe(e)) === vn);
        };
        const grupos = {}, sinPersona = new Set();
        let malas = 0;
        filas.forEach(r => {
          const e = quien(r); if (!e) { sinPersona.add(String((cNom && r[cNom]) || (cId && r[cId]) || (cDpi && r[cDpi]) || '?')); return; }
          let f = '', horas = [];
          if (cFH) { const x = leerFechaHora(r[cFH]); if (x) { f = x.f; if (x.h) horas.push(x.h); } }
          if (!f && cF) { const x = leerFechaHora(r[cF]); if (x) { f = x.f; if (x.h) horas.push(x.h); } }
          if (cH && r[cH] !== '') { const hh = horaDe(r[cH]); if (hh) horas.push(hh); }
          if (cE && r[cE] !== '') { const hh = horaDe(r[cE]); if (hh) horas.push(hh); }
          if (cS && r[cS] !== '') { const hh = horaDe(r[cS]); if (hh) horas.push(hh); }
          if (!f || !horas.length) { malas++; return; }
          const k = e.id + '|' + f; (grupos[k] = grupos[k] || { e, f, horas: [] }).horas.push(...horas);
        });
        lista = Object.values(grupos).map(g => { const hs = g.horas.sort(); return { id: g.e.id + '|' + g.f, empresa_id: S.eid, empleado_id: g.e.id, departamento_id: g.e.departamento_id, fecha: g.f, entrada: hs[0], salida: hs.length > 1 ? hs[hs.length - 1] : '', origen: 'reloj', por_nombre: S.yo.nombre }; });
        const ya = lista.filter(m => X.marcas.some(x => x.id === m.id)).length;
        const personas = new Set(lista.map(m => m.empleado_id)).size;
        v.cuerpo.querySelector('#relojVista').innerHTML = `<div class="rh-reloj-res"><p><b>${lista.length}</b> ${lista.length === 1 ? 'día' : 'días'} de <b>${personas}</b> ${personas === 1 ? 'persona' : 'personas'}${ya ? ` · ${ya} ya tenían marca y se reemplazan` : ''}.</p>${sinPersona.size ? `<p class="rh-neg">${sinPersona.size} ${sinPersona.size === 1 ? 'código no se encontró' : 'códigos no se encontraron'} en el expediente: ${esc([...sinPersona].slice(0, 8).join(', '))}${sinPersona.size > 8 ? '…' : ''}. No se importan.</p>` : ''}${malas ? `<p class="rh-neg">${malas} ${malas === 1 ? 'fila sin fecha u hora' : 'filas sin fecha u hora'}: no se importan.</p>` : ''}<p class="m-ayuda">Columnas que se leyeron: ${esc([...new Set([cId, cDpi, cNom, cFH, cF, cH, cE, cS].filter(Boolean))].join(', ') || 'ninguna')}.</p></div>`;
      } catch (err) { falla(err); }
    };
  }
  function pasarPlanilla(l, per) {
    const cerrada = P.planillas.some(p => p.periodo === per && p.liquida && p.estado === 'cerrada');
    const filas = l.map(r => ({ r, faltas: r.t.sinMarca.map(d => d.f), extra: r.t.extra })).filter(x => x.faltas.length || x.extra);
    if (!filas.length) { aviso('Este mes no hay faltas ni horas extra que pasar.', 'info', 3500); return; }
    const v = ventana({ titulo: 'Pasar a la planilla', sub: esc(`${nombrePer(per)}. Marca lo que confirmas: las faltas se pintan «0» en su calendario y las horas extra reemplazan las anotadas del mes.`), ancho: 720,
      cuerpo: `${cerrada ? `<p class="rh-nota-chica">${svg('aviso')}La planilla de este mes ya está cerrada: no se puede cambiar hasta que el administrador la reabra.</p>` : ''}<table class="rh-desglose"><thead><tr><th><span class="sr-only">Pasar</span></th><th>Persona</th><th>Días sin marca</th><th>Horas extra</th></tr></thead><tbody>${filas.map((x, i) => { const reg = P.dias.find(d => d.empleado_id === x.r.e.id && d.periodo === per); return `<tr><td><input type="checkbox" data-pasar="${i}" checked aria-label="Pasar ${esc(nombreDe(x.r.e))}"></td><td>${esc(nombreDe(x.r.e))}</td><td>${x.faltas.length ? x.faltas.map(f => Number(f.slice(8))).join(', ') : '—'}</td><td>${x.extra ? horasTxt(x.extra) + ` <small class="m-texto-suave">(${r2(x.extra / 60)} h${reg && reg.horas_extra ? '; ahora ' + reg.horas_extra + ' h' : ''})</small>` : '—'}</td></tr>`; }).join('')}</tbody></table>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Pasar lo marcado', clase: 'm-btn-primario', accion: async vv => {
        let n = 0;
        for (const c of vv.cuerpo.querySelectorAll('[data-pasar]')) {
          if (!c.checked) continue;
          const x = filas[Number(c.dataset.pasar)], e = x.r.e, k = e.id + '|' + per;
          const reg = P.dias.find(d => d.id === k) || {};
          const dias = { ...(reg.dias || {}) };
          x.faltas.forEach(f => { const d = Number(f.slice(8)); if (!dias[d]) dias[d] = '0'; });
          try { await D.guardar('dias_mes', { id: k, empresa_id: S.eid, empleado_id: e.id, periodo: per, grupo_id: K.grupoDe(e), dias, horas_extra: x.extra ? r2(x.extra / 60) : (reg.horas_extra || 0) }); n++; } catch (err) { falla(err); return false; }
        }
        aviso(n ? `Pasado a la planilla de ${esc(nombrePer(per).toLowerCase())}: ${n} ${n === 1 ? 'persona' : 'personas'}.` : 'No marcaste a nadie.', n ? 'exito' : 'info', 4000);
      } }] });
  }

  Object.assign(A.ICO, { tiempo: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', asistencia: '<path d="M7 3v3M17 3v3"/><rect x="3" y="5" width="18" height="16" rx="3"/><path d="m8.5 14 2.5 2.5 4.5-5"/>' });
  A.EXT.cargar.push(async eid => {
    if (X.eid !== eid) { X.eid = eid; X.tab = 'solicitudes'; X.vista = 'pendientes'; X.q = ''; X.qa = ''; X.per = null; }
    const ve = A.puedeTrabajar() || S.rol === 'jefe';
    if (!ve) { X.aus = []; X.marcas = []; X.jefes = []; return; }
    const [a, m, mem] = await Promise.all([D.listar('ausencias', { empresa_id: eid }), D.listar('marcas', { empresa_id: eid }), D.listar('membresias', { empresa_id: eid }).catch(() => [])]);
    X.aus = a; X.marcas = m; X.jefes = mem.filter(x => x.rol === 'jefe' && x.activo !== false).map(x => x.departamento_id);
  });
  const veTiempo = () => A.puedeTrabajar() || S.rol === 'jefe';
  A.EXT.menu.push(
    { sec: 'vacaciones', ico: 'tiempo', txt: 'Vacaciones y permisos', grupo: 'Tiempo', puede: veTiempo, cuenta: () => { const n = X.aus.filter(x => x.estado === 'pendiente').length; return n || null; } },
    { sec: 'asistencia', ico: 'asistencia', txt: 'Asistencia', grupo: 'Tiempo', puede: veTiempo }
  );
  A.EXT.pantallas.vacaciones = { puede: veTiempo, pintar: async () => pantallaVacaciones() };
  A.EXT.pantallas.asistencia = { puede: veTiempo, pintar: async () => pantallaAsistencia() };
  window.RRHHTiempo = { ESTADO, trabajaEl, horarioDe, saldo, diasHabiles, planDe, contarDias, feriados, diaDe, resumenMes, X, TIPOS };
})();
