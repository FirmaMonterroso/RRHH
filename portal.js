(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, C, svg, esc, Q, MESES, fecha, aviso, falla, ventana, confirmar, campoHTML, leerForm, encabezado, btn, luego, pintar, nombreDe, iniciales, catNombre, txtOp, sinTildes, hoyISO, ir } = A;
  const app = document.getElementById('app');

  const X = { tab: 'inicio', e: null, emp: null, planillas: [], lineas: [], aus: [], marcas: [], docs: [], sols: [], reloj: null, ubic: null, adm: 'solicitudes', accesos: [], solsAdm: [] };
  const TIPOS_PEDIR = [['vacaciones', 'Vacaciones'], ['fallecimiento', 'Fallecimiento de familiar'], ['matrimonio', 'Matrimonio'], ['nacimiento', 'Nacimiento de hijo'], ['citacion', 'Citación judicial'], ['igss_cita', 'Cita en el IGSS'], ['otro_goce', 'Otro permiso con goce'], ['sin_goce', 'Permiso sin goce']];
  const CAMPOS_CAMBIO = [
    { k: 'telefono', l: 'Teléfono', num: 1, g: 'Contacto' }, { k: 'correo', l: 'Correo', tipo: 'correo', g: 'Contacto' }, { k: 'direccion', l: 'Dirección', ancho: 1, g: 'Contacto' },
    { k: 'contacto_nombre', l: 'Contacto de emergencia', g: 'Contacto' }, { k: 'contacto_parentesco', l: 'Parentesco', g: 'Contacto' }, { k: 'contacto_telefono', l: 'Teléfono de emergencia', num: 1, g: 'Contacto' },
    { k: 'banco', l: 'Banco', g: 'Banco' }, { k: 'tipo_cuenta', l: 'Tipo de cuenta', tipo: 'select', g: 'Banco' }, { k: 'cuenta', l: 'Número de cuenta', num: 1, g: 'Banco' },
    { k: 'estado_civil', l: 'Estado civil', tipo: 'select', g: 'Personales' }, { k: 'escolaridad', l: 'Escolaridad', tipo: 'select', g: 'Personales' }, { k: 'nit', l: 'NIT', g: 'Personales' },
    { k: 'hijos', l: 'Cantidad de hijos', num: 1, g: 'Personales' }, { k: 'pueblo', l: 'Pueblo de pertenencia', tipo: 'select', g: 'Personales' }, { k: 'comunidad_linguistica', l: 'Comunidad lingüística', tipo: 'select', g: 'Personales' }
  ];
  const ETQ = Object.fromEntries(CAMPOS_CAMBIO.map(c => [c.k, c.l]));
  const ESTADO = { pendiente: ['Pendiente', 'pendiente'], aprobada: ['Aprobada', 'aprobado'], rechazada: ['Rechazada', 'error'], anulada: ['Anulada', 'rh-sin'], cancelada: ['Cancelada', 'rh-sin'] };
  const pad = n => String(n).padStart(2, '0');
  const ahoraHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const distancia = (a, b, c, d) => { const R = 6371000, r = x => x * Math.PI / 180; const dl = r(c - a), dg = r(d - b); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dg / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(h))); };
  const T = () => window.RRHHTiempo;
  const valorCampo = (c, v) => c.tipo === 'select' ? txtOp(c.k, v) : (v == null || v === '' ? '—' : v);

  async function cargarPortal() {
    const yo = S.yo, m = yo.membresias.find(x => x.rol === 'empleado');
    const eid = m.empresa_id;
    const [emp, empleados, planillas, lineas, aus, marcas, docs, sols, ...cats] = await Promise.all([D.obtener('empresas', eid), D.listar('empleados', { empresa_id: eid }), D.listar('planillas', { empresa_id: eid }), D.listar('planilla_lineas', { empresa_id: eid }), D.listar('ausencias', { empresa_id: eid }), D.listar('marcas', { empresa_id: eid }), D.listar('empleado_documentos', { empresa_id: eid }), D.listar('solicitudes', { empresa_id: eid }), ...D.CATALOGOS.map(t => D.listar(t, { empresa_id: eid }))]);
    S.eid = eid; S.emp = emp; S.rol = 'empleado'; S.empleados = empleados; S.docs = docs; S.cat = {}; D.CATALOGOS.forEach((t, i) => { S.cat[t] = cats[i]; });
    X.felic = await D.listar('felicitaciones', { empresa_id: eid }).catch(() => []);
    X.comunicados = await D.listar('comunicados', { empresa_id: eid }).catch(() => []);
    for (const f of A.EXT.portalCargar) { try { await f(eid, X); } catch (err) { falla(err); } }
    X.e = empleados[0]; X.emp = emp; X.planillas = planillas; X.lineas = lineas; X.aus = aus; X.marcas = marcas; X.docs = docs; X.sols = sols;
    K.P.planillas = planillas; K.P.lineas = lineas;
    if (T()) T().X.aus = aus;
  }
  const sucursalDe = e => (S.cat.sucursales || []).find(x => x.id === e.sucursal_id) || null;
  const marcaHoy = () => X.marcas.find(x => x.fecha === hoyISO());

  async function portal(p) {
    const qr = p[1] === 'qr' && p[3] && location.hash.startsWith('#/portal/qr/') ? decodeURIComponent(p[3]) : '';
    if (qr) history.replaceState(null, '', '#/portal/inicio');
    await cargarPortal();
    if (!X.e) { app.innerHTML = '<div class="m-vacio rh-vacio"><b>No se encontró su ficha</b><span>Pídale a RRHH que revise su acceso.</span></div>'; return; }
    if (S.yo.pin_temporal) { pintarCambioPin(true); return; }
    if (qr) { await marcarQR(qr); return; }
    if (p[1] && ['inicio', 'marcar', 'boletas', 'pedir', 'yo'].includes(p[1])) X.tab = p[1];
    pintarPortal();
  }
  function marco(contenido) {
    const tabs = [['inicio', 'Inicio', 'inicio'], ['marcar', 'Marcar', 'reloj'], ['boletas', 'Boletas', 'planilla'], ['pedir', 'Pedir', 'calendario'], ['yo', 'Yo', 'usuarios']];
    app.innerHTML = `<div class="rh-portal">
      <header class="rh-portal-cab"><span class="m-logo" aria-hidden="true"></span><div><b>${esc(X.emp.comercial || X.emp.nombre)}</b><small>${esc(nombreDe(X.e))}</small></div><button type="button" class="m-icono-btn" id="ptSalir" title="Cerrar la sesión" aria-label="Cerrar sesión">${svg('salir')}</button></header>
      ${D.demo ? `<div class="rh-demo-cinta rh-portal-cinta"><span>${svg('aviso')}Demo: lo que hagas se guarda solo en este navegador.</span></div>` : ''}
      <main class="rh-portal-cuerpo" id="ptCuerpo">${contenido}</main>
      <nav class="rh-portal-tabs" aria-label="Portal">${tabs.map(([k, t, i]) => `<button type="button" data-pt="${k}" aria-current="${X.tab === k ? 'page' : 'false'}" title="${esc(t)}">${svg(i)}<span>${esc(t)}</span>${k === 'pedir' && X.sols.concat(X.aus).some(x => x.estado === 'pendiente') ? '<i class="rh-portal-punto"></i>' : ''}</button>`).join('')}</nav>
    </div>`;
    app.querySelectorAll('[data-pt]').forEach(b => { b.onclick = () => { X.tab = b.dataset.pt; if (location.hash !== '#/portal/' + X.tab) history.replaceState(null, '', '#/portal/' + X.tab); pintarPortal(); window.scrollTo(0, 0); }; });
    document.getElementById('ptSalir').onclick = async () => { if (await confirmar('Se cierra su sesión en este aparato.', { si: 'Cerrar sesión', titulo: 'Cerrar sesión' })) { D.salir(); S.yo = null; ir('#/entrar'); } };
  }
  function pintarPortal() {
    clearInterval(X.reloj);
    const vistas = { inicio: vistaInicio, marcar: vistaMarcar, boletas: vistaBoletas, pedir: vistaPedir, yo: vistaYo };
    const v = (vistas[X.tab] || vistaInicio)();
    marco(v.html);
    if (v.enlazar) v.enlazar();
  }

  function boletasMias() {
    const l = [];
    X.planillas.filter(p => p.estado === 'cerrada').forEach(p => {
      const ln = X.lineas.find(x => x.planilla_id === p.id && x.incluido !== false && x.calc);
      if (!ln) return;
      const prest = p.tipo === 'aguinaldo' || p.tipo === 'bono14';
      const sp = prest ? null : K.subperiodos(p.frecuencia || 'mensual', p.periodo).find(s => s.clave === p.sub);
      const titulo = prest ? `${p.tipo === 'aguinaldo' ? 'Aguinaldo' : 'Bono 14'} ${p.anio}${p.sub === 'aguinaldo1' ? ' · 1.ª mitad' : p.sub === 'aguinaldo2' ? ' · 2.ª mitad' : ''}` : `${K.nombrePer(p.periodo)}${sp && sp.nombre !== 'Mes completo' ? ' · ' + sp.nombre : ''}`;
      l.push({ p, ln, sp, prest, titulo, orden: (p.aprobada || p.periodo) + p.sub });
    });
    return l.sort((a, b) => String(b.orden).localeCompare(String(a.orden)));
  }
  function verBoleta(b) {
    const h = b.prest ? window.RRHHPrestaciones.boletaPrest(b.p, { nombre: b.p.sub === 'aguinaldo1' ? '1.ª mitad' : '2.ª mitad' }, b.ln) : K.boletaHTML(b.p, b.sp, b.ln);
    ventana({ titulo: b.titulo, ancho: 820, cuerpo: `<div class="rh-boleta-vista">${h}</div>`, botones: [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime o guarda en PDF', accion: () => { K.imprimir([h]); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] });
  }

  function vistaInicio() {
    const e = X.e, m = marcaHoy(), s = T() ? T().saldo(e) : null, bol = boletasMias()[0];
    const prox = X.aus.filter(x => x.tipo === 'vacaciones' && x.estado === 'aprobada' && x.hasta >= hoyISO()).sort((a, b) => a.desde.localeCompare(b.desde))[0];
    const recientes = X.sols.concat(X.aus).filter(x => x.estado !== 'pendiente' && x.resuelta).sort((a, b) => String(b.resuelta).localeCompare(String(a.resuelta))).slice(0, 3);
    const h = T() ? T().horarioDe(e) : null;
    const vistas = (() => { try { return JSON.parse(localStorage.getItem('rh.felic.vistas') || '[]'); } catch (err) { return []; } })();
    const fel = (X.felic || []).filter(x => x.portal && x.portal_desde && A.diasHasta(x.portal_desde) >= -7 && A.diasHasta(x.portal_desde) <= 0 && !vistas.includes(x.id)).sort((a, b) => String(b.ultimo).localeCompare(String(a.ultimo)))[0];
    const comVistos = (() => { try { return JSON.parse(localStorage.getItem('rh.com.vistos') || '[]'); } catch (err) { return []; } })();
    const coms = (X.comunicados || []).filter(x => x.desde <= hoyISO() && (!x.hasta || x.hasta >= hoyISO()) && !comVistos.includes(x.id)).sort((a, b) => String(b.desde).localeCompare(String(a.desde))).slice(0, 3);
    return { html: `<h1 class="rh-portal-hola">Hola, ${esc((e.primer_nombre || nombreDe(e)).split(' ')[0])}</h1>
      ${coms.map(c => `<section class="m-tarjeta rh-pt-tarjeta rh-pt-com"><div class="rh-pt-com-cab"><small class="rh-pt-eti">${svg('correo')}Comunicado · ${esc(fecha(c.desde))}</small><button type="button" class="m-icono-btn" data-comcerrar="${esc(c.id)}" title="Ya lo leí: quitarlo de Inicio" aria-label="Ya lo leí">${svg('cerrar')}</button></div><b>${esc(c.titulo)}</b>${esc(c.texto).split(/\n{2,}/).map(t => `<p>${t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>`).join('')}</section>`).join('')}
      ${fel ? `<section class="m-tarjeta rh-pt-tarjeta rh-pt-felic"><span class="rh-pt-felic-ico" aria-hidden="true">${svg(fel.tipo === 'cumple' ? 'pastel' : 'regalo')}</span><div><b>${fel.tipo === 'cumple' ? '¡Feliz cumpleaños!' : '¡Feliz aniversario!'}</b><p>${esc(fel.texto)}</p><small>${esc(X.emp.comercial || X.emp.nombre)}</small></div><button type="button" class="m-icono-btn" id="ptFelicCerrar" data-fel="${esc(fel.id)}" title="Quitar la felicitación de su inicio" aria-label="Quitar">${svg('cerrar')}</button></section>` : ''}
      ${A.EXT.portalInicio.map(f => f.html(X)).join('')}
      <section class="m-tarjeta rh-pt-tarjeta"><div class="rh-pt-fila"><div><small>Hoy · ${esc(A.fechaLarga(hoyISO()))}</small><b>${m ? (m.salida ? `Entró ${esc(m.entrada)} · salió ${esc(m.salida)}` : `Entró a las ${esc(m.entrada)}`) : 'Todavía no marca'}</b>${h ? `<small>Su horario: ${esc(h.entrada)} a ${esc(h.salida)}</small>` : ''}</div><button type="button" class="m-btn m-btn-primario" data-ir="marcar" title="Marcar entrada o salida">${svg('reloj')}<span>Marcar</span></button></div></section>
      ${s ? `<section class="m-tarjeta rh-pt-tarjeta"><div class="rh-pt-fila"><div><small>Vacaciones</small><b>${s.saldo} ${s.saldo === 1 ? 'día disponible' : 'días disponibles'}</b><small>${prox ? `Próximas: del ${fecha(prox.desde)} al ${fecha(prox.hasta)}` : `Su próximo aniversario es el ${fecha(s.prox)}`}</small></div><button type="button" class="m-btn m-btn-secundario" data-ir="pedir" title="Pedir vacaciones">Pedir</button></div></section>` : ''}
      <section class="m-tarjeta rh-pt-tarjeta"><div class="rh-pt-fila"><div><small>Último pago</small>${bol ? `<b>${Q(bol.ln.calc.liquido)}</b><small>${esc(bol.titulo)}</small>` : '<b>Todavía no hay boletas</b>'}</div>${bol ? `<button type="button" class="m-btn m-btn-secundario rh-salida" data-boleta0 title="Ver la boleta">${svg('ojo')}<span>Ver</span></button>` : ''}</div></section>
      ${recientes.length ? `<section class="m-tarjeta rh-pt-tarjeta"><small class="rh-pt-eti">Novedades</small><ul class="rh-pt-lista">${recientes.map(x => `<li><span>${esc(x.plantilla || (T() && T().TIPOS[x.tipo] ? T().TIPOS[x.tipo].t : x.tipo === 'datos' ? 'Cambio de datos' : x.tipo))}</span><span class="m-estado ${ESTADO[x.estado][1]}">${ESTADO[x.estado][0]}</span></li>`).join('')}</ul></section>` : ''}`,
      enlazar: () => { A.EXT.portalInicio.forEach(f => { try { if (f.enlazar) f.enlazar(X); } catch (err) { falla(err); } }); app.querySelectorAll('[data-comcerrar]').forEach(b => { b.onclick = () => { try { localStorage.setItem('rh.com.vistos', JSON.stringify(comVistos.concat(b.dataset.comcerrar).slice(-50))); } catch (err) { comVistos.push(b.dataset.comcerrar); } b.closest('section').remove(); }; }); const fc = document.getElementById('ptFelicCerrar'); if (fc) fc.onclick = () => { try { localStorage.setItem('rh.felic.vistas', JSON.stringify(vistas.concat(fc.dataset.fel).slice(-30))); } catch (err) { vistas.push(fc.dataset.fel); } fc.closest('section').remove(); }; app.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => { X.tab = b.dataset.ir; pintarPortal(); }; }); const b0 = app.querySelector('[data-boleta0]'); if (b0) b0.onclick = () => verBoleta(bol); } };
  }

  function vistaMarcar() {
    const e = X.e, m = marcaHoy(), suc = sucursalDe(e), h = T() ? T().horarioDe(e) : null;
    const tipo = !m || !m.entrada ? 'entrada' : 'salida';
    return { html: `<section class="m-tarjeta rh-pt-marcar">
        <small>${esc(A.fechaLarga(hoyISO()))}</small>
        <b class="rh-pt-reloj" id="ptReloj">${ahoraHM()}</b>
        <span>${suc ? esc(suc.nombre) : 'Sin sucursal asignada'}${h ? ` · horario ${esc(h.entrada)} a ${esc(h.salida)}` : ''}</span>
        <button type="button" class="m-btn m-btn-primario rh-pt-boton" id="ptMarcar" title="Guarda la hora y su ubicación">${svg('reloj')}<span>${m && m.salida ? 'Volver a marcar salida' : 'Marcar ' + tipo}</span></button>
        <p class="m-ayuda" id="ptMsg">Se guarda la hora y la ubicación de su celular. También puede marcar con el código QR de la sucursal.</p>
        ${m ? `<ul class="rh-pt-lista"><li><span>Entrada</span><b>${esc(m.entrada || '—')}</b></li><li><span>Salida</span><b>${esc(m.salida || '—')}</b></li></ul>${m.salida ? '<p class="m-ayuda">Si vuelve a marcar, se cambia la hora de salida.</p>' : ''}` : ''}
      </section>`,
      enlazar: () => {
        X.reloj = setInterval(() => { const r = document.getElementById('ptReloj'); if (r) r.textContent = ahoraHM(); else clearInterval(X.reloj); }, 15000);
        document.getElementById('ptMarcar').onclick = ev => marcarCelular(ev.currentTarget);
      } };
  }
  function ubicacion() {
    return new Promise(ok => {
      if (!navigator.geolocation) { ok(null); return; }
      navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lng: p.coords.longitude, precision: Math.round(p.coords.accuracy || 0) }), () => ok(null), { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
    });
  }
  async function guardarMarca(origen, extra) {
    const e = X.e, m = marcaHoy(), hora = ahoraHM(), tipo = !m || !m.entrada ? 'entrada' : 'salida';
    const fila = { id: e.id + '|' + hoyISO(), empresa_id: X.emp.id, empleado_id: e.id, fecha: hoyISO(), origen, ...(m || {}) };
    fila[tipo] = hora; fila.origen = origen;
    Object.entries(extra || {}).forEach(([k, v]) => { fila[k + '_' + tipo] = v; });
    delete fila.modificado; delete fila.modificado_por;
    await D.guardar('marcas', fila);
    return { tipo, hora };
  }
  async function marcarCelular(b) {
    b.disabled = true;
    const msg = document.getElementById('ptMsg');
    msg.textContent = 'Leyendo su ubicación…';
    try {
      const u = await ubicacion(), suc = sucursalDe(X.e);
      const extra = { ubic: u };
      let nota = '';
      if (!u) { extra.sin_ubicacion = true; nota = 'No se pudo leer su ubicación: la marca se guardó y RRHH la revisa.'; }
      else if (suc && suc.lat !== '' && suc.lat != null && suc.lng !== '' && suc.lng != null) {
        const dist = distancia(u.lat, u.lng, Number(suc.lat), Number(suc.lng));
        extra.distancia = dist;
        if (dist > (Number(suc.radio) || 150) + (u.precision || 0)) { extra.fuera = true; nota = `Está a ${dist.toLocaleString('es-GT')} m de ${suc.nombre}: la marca se guardó y RRHH la revisa.`; }
      }
      const r = await guardarMarca('celular', extra);
      aviso(`${r.tipo === 'entrada' ? 'Entrada' : 'Salida'} marcada a las ${r.hora}.${nota ? ' ' + esc(nota) : ''}`, nota ? 'aviso' : 'exito', nota ? 8000 : 4000);
      await cargarPortal();
      pintarPortal();
    } catch (err) { falla(err); b.disabled = false; msg.textContent = ''; }
  }
  async function marcarQR(token) {
    const suc = (S.cat.sucursales || []).find(x => x.qr_token === token);
    if (!suc) { aviso('Ese código QR no es de su empresa o ya no sirve. Marque desde «Marcar».', 'aviso', 7000); X.tab = 'marcar'; history.replaceState(null, '', '#/portal/marcar'); pintarPortal(); return; }
    try {
      const r = await guardarMarca('qr', { sucursal: suc.id });
      aviso(`${r.tipo === 'entrada' ? 'Entrada' : 'Salida'} marcada a las ${r.hora} con el QR de ${esc(suc.nombre)}.`, 'exito', 6000);
      await cargarPortal();
      history.replaceState(null, '', '#/portal/inicio');
      X.tab = 'inicio';
      marco(`<section class="m-tarjeta rh-pt-marcar rh-pt-listo">${svg('alta')}<b class="rh-pt-reloj">${esc(r.hora)}</b><span>${r.tipo === 'entrada' ? 'Entrada' : 'Salida'} marcada con el QR de ${esc(suc.nombre)}</span><button type="button" class="m-btn m-btn-primario" id="ptListo" title="Ir al inicio">Listo</button></section>`);
      document.getElementById('ptListo').onclick = () => pintarPortal();
    } catch (err) { falla(err); pintarPortal(); }
  }

  function vistaBoletas() {
    const l = boletasMias();
    return { html: `<h2 class="rh-portal-tit">Mis boletas</h2>${l.length ? `<ul class="rh-pt-boletas">${l.map((b, i) => `<li><button type="button" data-bol="${i}" title="Ver la boleta de ${esc(b.titulo)}"><span><b>${esc(b.titulo)}</b><small>${b.ln.calc.dias != null ? b.ln.calc.dias + ' días · ' : ''}pagada el ${fecha(b.p.aprobada)}</small></span><b class="m-cifra">${Q(b.ln.calc.liquido)}</b>${svg('flecha')}</button></li>`).join('')}</ul>` : '<div class="m-tarjeta m-vacio"><b>Todavía no hay boletas</b><span>Aparecen cuando su empresa cierra la planilla.</span></div>'}`,
      enlazar: () => { app.querySelectorAll('[data-bol]').forEach(b => { b.onclick = () => verBoleta(l[Number(b.dataset.bol)]); }); } };
  }

  function vistaPedir() {
    const items = X.aus.map(x => ({ x, t: (T() && T().TIPOS[x.tipo] || {}).t || x.tipo, det: `${fecha(x.desde)}${x.hasta !== x.desde ? ' al ' + fecha(x.hasta) : ''} · ${x.dias} ${Number(x.dias) === 1 ? 'día' : 'días'}`, tabla: 'ausencias' }))
      .concat(X.sols.map(x => ({ x, t: x.tipo === 'datos' ? 'Cambio de mis datos' : x.plantilla, det: x.tipo === 'datos' ? Object.keys(x.cambios || {}).map(k => ETQ[k] || k).join(', ') : (x.motivo || ''), tabla: 'solicitudes' })))
      .sort((a, b) => String(b.x.creado).localeCompare(String(a.x.creado)));
    return { html: `<h2 class="rh-portal-tit">Pedir</h2>
      <div class="rh-pt-pedir">
        <button type="button" class="m-tarjeta" data-pedir="vacaciones" title="Pedir vacaciones">${svg('calendario')}<b>Vacaciones</b></button>
        <button type="button" class="m-tarjeta" data-pedir="permiso" title="Pedir un permiso">${svg('reloj')}<b>Permiso</b></button>
        <button type="button" class="m-tarjeta" data-pedir="b-constancia" title="Pedir una constancia de trabajo">${svg('documento')}<b>Constancia de trabajo</b></button>
        <button type="button" class="m-tarjeta" data-pedir="b-ingresos" title="Pedir una constancia de ingresos">${svg('documento')}<b>Constancia de ingresos</b></button>
      </div>
      <h3 class="rh-portal-sub">Lo que he pedido</h3>
      ${items.length ? `<ul class="rh-pt-lista rh-pt-pedidos">${items.map(({ x, t, det, tabla }) => `<li><span><b>${esc(t)}</b><small>${esc(det)}${x.motivo_resolucion ? ' · ' + esc(x.motivo_resolucion) : ''}</small></span><span class="m-estado ${ESTADO[x.estado] ? ESTADO[x.estado][1] : ''}">${ESTADO[x.estado] ? ESTADO[x.estado][0] : esc(x.estado)}</span>${x.respuesta ? `<span class="rh-pt-resp"><small>Respuesta de RRHH${x.respuesta_cuando ? ' · ' + esc(fecha(x.respuesta_cuando)) : ''}</small>${esc(x.respuesta).replace(/\n+/g, '<br>')}</span>` : ''}${x.estado === 'pendiente' ? `<button type="button" class="m-chip-accion" data-cancelar="${tabla}|${esc(x.id)}" title="Cancelar esta solicitud">Cancelar</button>` : ''}${x.tipo === 'constancia' && x.estado === 'aprobada' && x.documento_id ? `<button type="button" class="m-chip-accion rh-salida" data-verdoc="${esc(x.documento_id)}" title="Ver la constancia">${svg('ojo')}Ver</button>` : ''}</li>`).join('')}</ul>` : '<p class="m-texto-suave">Todavía no ha pedido nada.</p>'}`,
      enlazar: () => {
        app.querySelectorAll('[data-pedir]').forEach(b => { b.onclick = () => { const k = b.dataset.pedir; if (k === 'vacaciones' || k === 'permiso') pedirAusencia(k); else pedirConstancia(k); }; });
        app.querySelectorAll('[data-cancelar]').forEach(b => { b.onclick = async () => { const [t, k] = b.dataset.cancelar.split('|'); if (await confirmar('Se cancela esta solicitud.', { si: 'Cancelar solicitud', titulo: 'Cancelar', peligro: true })) { const x = (t === 'ausencias' ? X.aus : X.sols).find(y => y.id === k); await D.guardar(t, { id: k, empresa_id: x.empresa_id, empleado_id: x.empleado_id, estado: 'cancelada' }).catch(falla); await cargarPortal(); pintarPortal(); } }; });
        app.querySelectorAll('[data-verdoc]').forEach(b => { b.onclick = () => verDoc(X.docs.find(d => d.id === b.dataset.verdoc)); });
      } };
  }
  function pedirAusencia(k) {
    const e = X.e, vac = k === 'vacaciones', hoy = hoyISO();
    const v = ventana({ titulo: vac ? 'Pedir vacaciones' : 'Pedir permiso', sub: 'Lo aprueba su jefe o RRHH; le avisamos aquí mismo.', ancho: 520,
      cuerpo: `<div class="rh-form">${vac ? '' : campoHTML({ k: 'tipo', l: 'Tipo de permiso', tipo: 'select', op: TIPOS_PEDIR.filter(t => t[0] !== 'vacaciones'), req: 1 }, 'otro_goce')}${campoHTML({ k: 'desde', l: 'Desde', tipo: 'fecha', req: 1 }, hoy)}${campoHTML({ k: 'hasta', l: 'Hasta', tipo: 'fecha', req: 1 }, hoy)}${campoHTML({ k: 'motivo', l: vac ? 'Comentario' : 'Motivo', tipo: 'area', ancho: 1 }, '')}</div><div class="rh-aus-resumen" id="ptRes"></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Pedir', clase: 'm-btn-primario', accion: async vv => {
        const f = leerForm(vv.cuerpo, [{ k: 'tipo' }, { k: 'desde' }, { k: 'hasta' }, { k: 'motivo' }]);
        const tipo = vac ? 'vacaciones' : f.tipo;
        if (!f.desde || !f.hasta || f.hasta < f.desde) { aviso('Revise las fechas.', 'aviso'); return false; }
        const Tt = T();
        await D.guardar('ausencias', { empresa_id: X.emp.id, empleado_id: e.id, tipo, desde: f.desde, hasta: f.hasta, dias: Tt.contarDias(e, tipo, f.desde, f.hasta), motivo: f.motivo, estado: 'pendiente', plan_dias: Tt.planDe(e, tipo, f.desde, f.hasta), creado_por_nombre: nombreDe(e) + ' (portal)' });
        aviso('Listo: su solicitud quedó pendiente.', 'exito', 4000);
        await cargarPortal(); pintarPortal();
      } }] });
    const res = () => { const f = leerForm(v.cuerpo, [{ k: 'tipo' }, { k: 'desde' }, { k: 'hasta' }]); const tipo = vac ? 'vacaciones' : f.tipo; if (!f.desde || !f.hasta || f.hasta < f.desde) { v.cuerpo.querySelector('#ptRes').innerHTML = ''; return; } const n = T().contarDias(e, tipo, f.desde, f.hasta), s = T().saldo(e); v.cuerpo.querySelector('#ptRes').innerHTML = `<p><b>${n} ${n === 1 ? 'día hábil' : 'días hábiles'}</b>${vac && s ? ` · tiene ${s.saldo} disponibles${s.pendientes ? ` (${s.pendientes} ya pedidos)` : ''}${n > s.saldo - s.pendientes ? ' · <span class="rh-neg">pide más de los que tiene</span>' : ''}` : ''}</p>`; };
    v.cuerpo.querySelectorAll('input, select').forEach(x => { x.addEventListener('input', res); x.addEventListener('change', res); });
    res();
  }
  function pedirConstancia(pid) {
    const nombre = pid === 'b-ingresos' ? 'Constancia de ingresos' : 'Constancia de trabajo';
    const v = ventana({ titulo: 'Pedir ' + nombre.toLowerCase(), sub: 'RRHH la revisa y la hace con número y sello. La verá aquí para bajarla.', ancho: 520,
      cuerpo: `<div class="rh-form rh-form-1">${campoHTML({ k: 'motivo', l: '¿Para qué la necesita?', tipo: 'area' }, '')}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Pedir', clase: 'm-btn-primario', accion: async vv => {
        await D.guardar('solicitudes', { empresa_id: X.emp.id, empleado_id: X.e.id, tipo: 'constancia', plantilla_id: pid, plantilla: nombre, motivo: vv.cuerpo.querySelector('[name=motivo]').value.trim(), estado: 'pendiente' });
        aviso('Listo: RRHH ya tiene su solicitud.', 'exito', 4000);
        await cargarPortal(); pintarPortal();
      } }] });
  }

  async function verDoc(d) {
    if (!d) return;
    const a = await D.verArchivo(d.archivo_id).catch(falla);
    if (!a) { aviso('No se encontró el archivo.', 'aviso'); return; }
    const cuerpo = a.tipo.startsWith('image/') ? `<img class="rh-visor-img" src="${a.url}" alt="${esc(d.tipo)}">` : a.tipo === 'application/pdf' || a.tipo === 'text/html' ? `<iframe class="rh-visor-pdf rh-visor-html" sandbox="allow-same-origin allow-modals" src="${a.url}" title="${esc(d.nombre)}"></iframe>` : `<div class="m-vacio"><b>Bájelo para abrirlo</b></div>`;
    const v = ventana({ titulo: d.tipo, sub: esc(d.nombre), ancho: 860, cuerpo, botones: [{ txt: 'Bajar', ico: 'bajar', clase: 'm-btn-secundario rh-salida', titulo: 'Guarda una copia en este aparato', accion: () => { const l = document.createElement('a'); l.href = a.url; l.download = a.nombre; document.body.appendChild(l); l.click(); l.remove(); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] });
    v.alCerrar = () => setTimeout(() => URL.revokeObjectURL(a.url), 1000);
  }
  function vistaYo() {
    const e = X.e, grupos = ['Contacto', 'Banco', 'Personales'];
    const pend = X.sols.find(x => x.tipo === 'datos' && x.estado === 'pendiente');
    return { html: `<section class="m-tarjeta rh-pt-tarjeta rh-pt-yo"><span class="m-avatar">${esc(iniciales(nombreDe(e)))}</span><div><b>${esc(nombreDe(e))}</b><small>${esc(catNombre('puesto_id', e.puesto_id) || '')} · ${esc(e.codigo || '')}</small><small>Desde el ${fecha(e.fecha_ingreso)} · ${esc(A.antiguedad(e.fecha_ingreso))}</small></div></section>
      ${grupos.map(g => `<section class="m-tarjeta rh-pt-tarjeta"><small class="rh-pt-eti">${esc(g === 'Banco' ? 'Banco y cuenta' : g === 'Personales' ? 'Datos personales' : 'Contacto y emergencia')}</small><dl class="rh-datos">${CAMPOS_CAMBIO.filter(c => c.g === g).map(c => `<div class="${c.ancho ? 'rh-ancho' : ''}"><dt>${esc(c.l)}</dt><dd>${esc(valorCampo(c, e[c.k]))}</dd></div>`).join('')}</dl></section>`).join('')}
      ${pend ? `<p class="rh-nota-chica">${svg('reloj')}Su cambio de datos está pendiente; RRHH lo revisa.</p>` : `<button type="button" class="m-btn m-btn-secundario rh-pt-ancho" id="ptCambio" title="Pedir que se corrijan sus datos">${svg('lapiz')}<span>Pedir un cambio de mis datos</span></button>`}
      <h3 class="rh-portal-sub">Mis documentos</h3>
      ${X.docs.length ? `<ul class="rh-pt-lista">${X.docs.slice().sort((a, b) => String(b.subido).localeCompare(String(a.subido))).map(d => `<li><span><b>${esc(d.tipo)}</b><small>${esc(d.nombre)}</small></span><button type="button" class="m-icono-btn" data-doc="${esc(d.id)}" title="Ver ${esc(d.nombre)}" aria-label="Ver">${svg('ojo')}</button></li>`).join('')}</ul>` : '<p class="m-texto-suave">Todavía no hay documentos.</p>'}
      <button type="button" class="m-btn m-btn-secundario rh-pt-ancho" id="ptPin" title="Cambiar su PIN de 6 números">${svg('candado')}<span>Cambiar mi PIN</span></button>`,
      enlazar: () => {
        const c = document.getElementById('ptCambio'); if (c) c.onclick = pedirCambio;
        document.getElementById('ptPin').onclick = () => pintarCambioPin(false);
        app.querySelectorAll('[data-doc]').forEach(b => { b.onclick = () => verDoc(X.docs.find(d => d.id === b.dataset.doc)); });
      } };
  }
  function pedirCambio() {
    const e = X.e;
    const v = ventana({ titulo: 'Pedir un cambio de mis datos', sub: 'Cambie solo lo que esté mal. RRHH lo revisa y lo aprueba.', ancho: 720,
      cuerpo: `<div class="rh-form">${CAMPOS_CAMBIO.map(c => campoHTML(c, e[c.k])).join('')}</div>${campoHTML({ k: 'pc_motivo', l: 'Comentario para RRHH', tipo: 'area', ancho: 1 }, '')}`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Enviar a RRHH', clase: 'm-btn-primario', accion: async vv => {
        const f = leerForm(vv.cuerpo, CAMPOS_CAMBIO);
        const cambios = {};
        CAMPOS_CAMBIO.forEach(c => { const a = e[c.k] == null ? '' : String(e[c.k]), d = f[c.k] == null ? '' : String(f[c.k]); if (a !== d) cambios[c.k] = { antes: e[c.k] == null ? '' : e[c.k], despues: f[c.k] }; });
        if (!Object.keys(cambios).length) { aviso('No cambió nada.', 'aviso'); return false; }
        if (cambios.nit && f.nit && !D.nitValido(f.nit)) aviso('El NIT no pasa la verificación de su dígito. Se envió igual; RRHH lo revisa.', 'aviso', 7000);
        await D.guardar('solicitudes', { empresa_id: X.emp.id, empleado_id: e.id, tipo: 'datos', cambios, motivo: vv.cuerpo.querySelector('[name=pc_motivo]').value.trim(), estado: 'pendiente' });
        aviso('Listo: RRHH revisa su cambio.', 'exito', 4000);
        await cargarPortal(); pintarPortal();
      } }] });
  }
  function pintarCambioPin(obligado) {
    app.innerHTML = `<div class="m-acceso rh-acceso"><div class="m-acceso-marca" aria-hidden="true"></div><div class="m-acceso-forma"><form class="m-tarjeta" id="fPin" novalidate>
      <img class="logo-completo" src="${esc(C.logoCompleto)}" alt="${esc(C.firma)}">
      <div><div class="m-etiqueta">${esc(X.emp.comercial || X.emp.nombre)} · Portal del empleado</div><h1 class="m-titulo-3">${obligado ? 'Escoja su PIN' : 'Cambiar mi PIN'}</h1>${obligado ? '<p class="m-texto-suave">Es la primera vez que entra: cambie el PIN que le dio RRHH por uno suyo.</p>' : ''}</div>
      <div class="m-campo"><label for="pActual">${obligado ? 'PIN que le dio RRHH' : 'PIN actual'}</label><input class="m-entrada" id="pActual" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password"></div>
      <div class="m-campo"><label for="pNuevo">PIN nuevo (6 números)</label><input class="m-entrada" id="pNuevo" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div>
      <div class="m-campo"><label for="pOtra">Repita el PIN nuevo</label><input class="m-entrada" id="pOtra" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div>
      <button class="m-btn m-btn-primario" type="submit" title="Guardar su PIN">Guardar mi PIN</button>
      ${obligado ? '<button type="button" class="m-btn m-btn-secundario" id="pSalir" title="Salir sin cambiarlo">Salir</button>' : '<button type="button" class="m-btn m-btn-secundario" id="pVolver" title="Volver al portal">Volver</button>'}
    </form></div></div>`;
    document.getElementById('fPin').onsubmit = async ev => {
      ev.preventDefault();
      const a = document.getElementById('pActual').value, n = document.getElementById('pNuevo').value, o = document.getElementById('pOtra').value;
      if (n !== o) { aviso('Los dos PIN nuevos no son iguales.', 'aviso'); return; }
      try { await D.cambiarPin(a, n); S.yo = await D.yo(); aviso('Listo: ya tiene su PIN.', 'exito', 3500); X.tab = 'inicio'; pintarPortal(); } catch (err) { falla(err); }
    };
    const s = document.getElementById('pSalir'); if (s) s.onclick = () => { D.salir(); S.yo = null; ir('#/entrar'); };
    const vv = document.getElementById('pVolver'); if (vv) vv.onclick = () => pintarPortal();
  }

  async function cargarAdmin(eid) {
    if (!A.puedeTrabajar()) { X.accesos = []; X.solsAdm = []; return; }
    const [acc, sols] = await Promise.all([D.portalDe(eid), D.listar('solicitudes', { empresa_id: eid })]);
    X.accesos = acc; X.solsAdm = sols;
  }
  function hojaPin(e, pin) {
    const url = D.urlPortal();
    return `<article class="rh-documento rh-hoja-pin"><header class="d-cabeza"><b class="d-emp">${esc(S.emp.comercial || S.emp.nombre)}</b><div class="d-emp-datos"><b>Portal del empleado</b><small>${esc(C.nombre)}</small></div></header>
      <h1 class="d-titulo">Su acceso al portal</h1>
      <div class="d-cuerpo"><p><b>${esc(nombreDe(e))}</b>, con este acceso ve sus boletas, pide vacaciones, permisos y constancias, y marca su entrada y salida desde el celular.</p>
      <p>1. Abra <b>${esc(url)}</b> en su celular.<br>2. Toque «Soy empleado: entrar con DPI y PIN».<br>3. Escriba el código de la empresa <b>${esc(S.emp.codigo_firma || '')}</b>, los primeros 9 números de su DPI y este PIN:</p>
      <p class="rh-pin-grande">${esc(pin.replace(/(\d{3})(\d{3})/, '$1 $2'))}</p>
      <p>Al entrar la primera vez escoge su propio PIN. No se lo diga a nadie. Si lo olvida, pídale uno nuevo a RRHH.</p></div>
      <footer class="d-pie">Entregado el ${esc(A.fechaLarga(hoyISO()))}</footer></article>`;
  }
  async function darPin(e) {
    if (!e) return;
    if (!S.emp.codigo_firma) { aviso('Primero ponga el código de la empresa: va en la hojita del PIN.', 'aviso', 5000); ponerCodigo(); return; }
    const ya = X.accesos.find(a => a.empleado_id === e.id && a.activo);
    if (ya && !(await confirmar(`${esc(nombreDe(e))} ya tiene acceso. Si le da un PIN nuevo, el anterior deja de servir.`, { si: 'Dar PIN nuevo', titulo: 'PIN nuevo' }))) return;
    try {
      const pin = await D.generarPin(e.id);
      const h = hojaPin(e, pin);
      ventana({ titulo: 'PIN de ' + nombreDe(e), sub: 'Entréguele este PIN temporal. Al entrar escoge el suyo. Este PIN no se vuelve a mostrar.', ancho: 760, cuerpo: `<div class="rh-boleta-vista">${h}</div>`, botones: [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime la hojita para entregarla', accion: () => { window.RRHHDocumentos.imprimirDocs([h]); return false; } }, { txt: 'Listo', clase: 'm-btn-primario' }] });
    } catch (err) { falla(err); }
  }
  function cargarQR() { if (window.qrcode) return Promise.resolve(window.qrcode); return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'lib/qrcode.min.js'; s.onload = () => ok(window.qrcode); s.onerror = () => mal(new Error('No se pudo abrir el armador de QR.')); document.head.appendChild(s); }); }
  const urlQR = suc => `${D.urlPortal()}#/portal/qr/${encodeURIComponent(S.emp.codigo_firma || '')}/${encodeURIComponent(suc.qr_token)}`;
  async function qrSVG(texto) { const q = await cargarQR(); const c = q(0, 'M'); c.addData(texto); c.make(); return c.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); }
  async function hojaQR(suc) {
    return `<article class="rh-documento rh-hoja-qr"><header class="d-cabeza"><b class="d-emp">${esc(S.emp.comercial || S.emp.nombre)}</b><div class="d-emp-datos"><b>${esc(suc.nombre)}</b><small>${esc(suc.direccion || '')}</small></div></header>
      <h1 class="d-titulo">Marque aquí su entrada y su salida</h1><div class="rh-qr-img">${await qrSVG(urlQR(suc))}</div>
      <div class="d-cuerpo"><p>Abra la cámara de su celular, apunte a este código y toque el enlace. Si no ha entrado al portal, entre con su DPI y PIN y la marca se guarda sola.</p></div><footer class="d-pie">${esc(C.nombre)}</footer></article>`;
  }

  async function ponerCodigo() {
    let sug = S.emp.codigo_firma || '';
    if (!sug && A.clientesFirma && S.emp.nit) { try { const l = await A.clientesFirma(); const c = l.find(x => A.nitLimpio(x.nit) === A.nitLimpio(S.emp.nit)); if (c && c.codigo_firma) sug = c.codigo_firma; } catch (err) { sug = ''; } }
    ventana({ titulo: 'Código de la empresa', sub: 'Lo escriben los empleados para entrar a su portal y va en los códigos QR.', ancho: 480,
      cuerpo: `<div class="rh-form rh-form-1">${campoHTML({ k: 'codigo_firma', l: 'Código', ph: 'AUD-029', ayuda: sug && !S.emp.codigo_firma ? 'Es el ID de este cliente en la firma. Lo puede cambiar.' : 'Letras, números y guiones' }, sug)}</div>${S.emp.codigo_firma ? '<p class="m-ayuda">Si lo cambia, las hojitas y los QR impresos con el código anterior dejan de servir: hay que imprimirlos otra vez.</p>' : ''}`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', titulo: 'Guarda el código de la empresa', accion: async v => {
        const c = String(v.cuerpo.querySelector('[name=codigo_firma]').value || '').replace(/\s+/g, '').toUpperCase();
        if (!/^[A-Z0-9-]{3,20}$/.test(c)) { aviso('Escriba de 3 a 20 letras, números o guiones.', 'aviso'); return false; }
        if (D.demo && (await D.listar('empresas')).some(x => x.id !== S.emp.id && String(x.codigo_firma || '').toUpperCase() === c)) { aviso('El código ' + esc(c) + ' ya lo tiene otra empresa. Escriba otro.', 'aviso'); return false; }
        await D.guardar('empresas', { id: S.emp.id, codigo_firma: c });
        S.emp.codigo_firma = c;
        aviso('Código guardado: los empleados escriben <b>' + esc(c) + '</b>.', 'exito', 3500);
        pintar(false);
      } }] });
  }
  function pasosPortal() {
    const act = S.empleados.filter(e => e.estado !== 'baja');
    const conAcc = X.accesos.filter(a => a.activo && act.some(e => e.id === a.empleado_id));
    const entraron = conAcc.filter(a => !a.temporal || a.ultima);
    const pend = X.solsAdm.filter(x => x.estado === 'pendiente').length;
    const sucs = (S.cat.sucursales || []).filter(x => x.activo !== false);
    const sinUb = sucs.filter(x => x.lat === '' || x.lat == null).length;
    const cod = S.emp.codigo_firma || '';
    const dir = D.urlPortal().replace(/^https?:\/\//, '').replace(/\/$/, '');
    const listos = [!!cod, act.length > 0 && conAcc.length === act.length, conAcc.length > 0 && entraron.length === conAcc.length, conAcc.length > 0 && !pend, !!cod && sucs.length > 0 && !sinUb];
    const todo = listos.every(Boolean);
    if (X.pasos === undefined) X.pasos = !todo;
    if (!X.pasos) return `<div class="rh-pp-mini">${todo ? `<span>${svg('alta')}Todo listo en el portal.</span>` : '<span>Faltan pasos para que el portal funcione.</span>'}<button type="button" class="m-btn m-btn-sm m-btn-secundario" data-pasos="1" title="Muestra los pasos del portal">Cómo funciona</button></div>`;
    const b = (txt, attr, t) => `<button type="button" class="m-btn m-btn-sm m-btn-secundario" ${attr} title="${esc(t)}">${esc(txt)}</button>`;
    const paso = (i, titulo, texto, boton) => `<li class="rh-pp${listos[i] ? ' rh-pp-listo' : ''}"><span class="rh-pp-n" aria-hidden="true">${listos[i] ? svg('alta') : i + 1}</span><div class="rh-pp-txt"><b>${titulo}</b><span>${texto}</span></div>${boton || ''}</li>`;
    return `<section class="m-tarjeta rh-pp" aria-label="Cómo funciona el portal"><div class="rh-pp-cab"><h2 class="m-seccion-titulo">Cómo funciona</h2>${b('Esconder', 'data-pasos="0"', 'Esconde estos pasos')}</div><ol class="rh-pp-lista">
      ${paso(0, 'Código de la empresa', cod ? `Los empleados escriben <b>${esc(cod)}</b>.` : '<span class="rh-neg">Falta.</span> Sin él nadie entra y los QR no sirven.', b(cod ? 'Cambiar' : 'Poner el código', 'data-pcod', cod ? 'Cambia el código de la empresa' : 'Pone el código que escriben los empleados'))}
      ${paso(1, 'Dar el PIN en «Accesos»', `${conAcc.length} de ${act.length} ${act.length === 1 ? 'persona tiene' : 'personas tienen'} PIN. Al darlo sale una hojita con los pasos para entregársela.`, b('Ir a Accesos', 'data-padm="accesos"', 'Abre Accesos para dar el PIN'))}
      ${paso(2, 'Cada persona entra en su celular', `Abre <b>${esc(dir)}</b>, toca «Soy empleado», escribe el código, los primeros 9 números de su DPI y su PIN. La primera vez escoge su propio PIN.${conAcc.length ? ` Ya ${entraron.length === 1 ? 'entró' : 'entraron'} ${entraron.length} de ${conAcc.length}.` : ''}`)}
      ${paso(3, 'Lo que piden llega a «Solicitudes»', `Vacaciones, permisos, constancias y cambios de datos. ${pend ? `<b>${pend} por resolver.</b>` : 'Nada pendiente.'}`, b('Ver solicitudes', 'data-padm="solicitudes"', 'Abre las solicitudes'))}
      ${paso(4, 'Un QR en cada sucursal', `Imprima el de cada sucursal y péguelo en la entrada: con la cámara marcan su entrada y salida.${sinUb ? ` <span class="rh-neg">${sinUb} ${sinUb === 1 ? 'sucursal sin ubicación' : 'sucursales sin ubicación'}.</span>` : ''}`, b('Códigos QR', 'data-padm="qr"', 'Abre los códigos QR por sucursal'))}
    </ol></section>`;
  }
  function pantallaPortalAdmin() {
    const tabs = [['solicitudes', 'Solicitudes'], ['accesos', 'Accesos'], ['qr', 'Códigos QR']];
    const pend = X.solsAdm.filter(x => x.estado === 'pendiente');
    luego(async () => {
      document.querySelectorAll('[data-padm]').forEach(b => { b.onclick = () => { X.adm = b.dataset.padm; pintar(false); }; });
      document.querySelectorAll('[data-pasos]').forEach(b => { b.onclick = () => { X.pasos = b.dataset.pasos === '1'; pintar(false); }; });
      document.querySelectorAll('[data-pcod]').forEach(b => { b.onclick = () => ponerCodigo(); });
      document.querySelectorAll('[data-dpin]').forEach(b => { b.onclick = () => darPin(S.empleados.find(e => e.id === b.dataset.dpin)); });
      document.querySelectorAll('[data-qacc]').forEach(b => { b.onclick = async () => { const e = S.empleados.find(x => x.id === b.dataset.qacc); if (e && await confirmar(`${esc(nombreDe(e))} ya no podrá entrar al portal. Se le puede volver a dar un PIN.`, { si: 'Quitar acceso', peligro: true })) { await D.quitarPortal(e.id).catch(falla); aviso('Acceso quitado.', 'exito', 2500); } }; });
      document.querySelectorAll('[data-sres]').forEach(b => { b.onclick = () => { const [a, k] = b.dataset.sres.split('|'); resolverSol(X.solsAdm.find(x => x.id === k), a); }; });
      document.querySelectorAll('[data-qrimp]').forEach(b => { b.onclick = async () => { const s = (S.cat.sucursales || []).find(x => x.id === b.dataset.qrimp); if (s) window.RRHHDocumentos.imprimirDocs([await hojaQR(s)]); }; });
      for (const el of document.querySelectorAll('[data-qrimg]')) { const s = (S.cat.sucursales || []).find(x => x.id === el.dataset.qrimg); if (s && s.qr_token) { try { el.innerHTML = await qrSVG(urlQR(s)); } catch (err) { el.textContent = urlQR(s); } } }
    });
    const cab = encabezado(esc(S.emp.nombre), 'Portal del empleado', 'Cada persona entra desde su celular con el código de la empresa, los primeros 9 números de su DPI y su PIN: ve sus boletas, pide vacaciones, permisos y constancias, corrige sus datos y marca su asistencia.') + pasosPortal();
    const barra = `<div class="m-tarjeta rh-barra-planilla"><div class="rh-chips" role="tablist">${tabs.map(([k, t]) => `<button type="button" class="m-chip" data-padm="${k}" aria-pressed="${X.adm === k}" title="${esc(t)}">${esc(t)}${k === 'solicitudes' && pend.length ? ` <span class="m-cuenta">${pend.length}</span>` : ''}</button>`).join('')}</div>${S.emp.codigo_firma ? `<span class="m-texto-suave">Código de la empresa: <b>${esc(S.emp.codigo_firma)}</b></span>` : `<button type="button" class="m-btn m-btn-sm m-btn-secundario" data-pcod title="Pone el código que escriben los empleados"><span class="rh-neg">Falta el código de la empresa</span></button>`}</div>`;
    if (X.adm === 'accesos') {
      const act = S.empleados.filter(e => e.estado !== 'baja').sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
      return cab + barra + `<div class="m-tarjeta rh-lista">${window.RRHHBuscador.caja('buscarAccesos', 'Buscar por nombre o código', act.length)}<ul class="rh-filas">${act.map(e => { const a = X.accesos.find(x => x.empleado_id === e.id); const st = !a || !a.activo ? ['Sin acceso', 'rh-sin'] : a.temporal ? ['PIN temporal', 'pendiente'] : ['Activo', 'aprobado']; return `<li><span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(e)))}</span><span class="rh-fila-txt"><b>${esc(nombreDe(e))}</b><small>${esc(e.codigo || '')}${e.dpi ? ' · DPI ' + esc(e.dpi) : ' · sin DPI: no puede entrar'}${a && a.ultima ? ' · entró el ' + fecha(a.ultima) : ''}</small></span><span class="m-estado ${st[1]}">${st[0]}</span><span class="rh-botones rh-botones-fila"><button type="button" class="m-chip-accion" data-dpin="${esc(e.id)}" title="${a && a.activo ? 'Le da un PIN temporal nuevo' : 'Le da acceso con un PIN temporal'}" ${e.dpi ? '' : 'disabled'}>${a && a.activo ? 'PIN nuevo' : 'Dar PIN'}</button>${a && a.activo ? `<button type="button" class="m-icono-btn" data-qacc="${esc(e.id)}" title="Quitar su acceso al portal" aria-label="Quitar acceso">${svg('candado')}</button>` : ''}</span></li>`; }).join('')}</ul></div>`;
    }
    if (X.adm === 'qr') {
      const sucs = (S.cat.sucursales || []).filter(s => s.activo !== false);
      return cab + barra + `<div class="m-tarjeta rh-nota">${svg('aviso')}<span>Imprima el código de cada sucursal y péguelo en la entrada. Para la marca con celular sin QR, la sucursal necesita su ubicación (Catálogos › Sucursales › «Usar mi ubicación actual»).</span></div>
        <div class="rh-qr-lista">${sucs.map(s => `<section class="m-tarjeta rh-qr-tarjeta"><div class="rh-qr-img" data-qrimg="${esc(s.id)}">${s.qr_token ? '' : 'Guárdela otra vez en Catálogos para que tenga su código.'}</div><b>${esc(s.nombre)}</b><small>${s.lat !== '' && s.lat != null ? `Ubicación puesta · radio de ${esc(s.radio || 150)} m` : '<span class="rh-neg">Sin ubicación</span>'}</small>${s.qr_token ? btn('', 'Imprimir', 'imprimir', 'm-btn-secundario m-btn-sm rh-salida', 'Imprime la hoja con el código QR de ' + s.nombre, `data-qrimp="${esc(s.id)}"`) : ''}</section>`).join('') || '<p class="m-texto-suave">No hay sucursales. Agréguelas en Catálogos.</p>'}</div>`;
    }
    const l = X.solsAdm.slice().sort((a, b) => (a.estado === 'pendiente' ? 0 : 1) - (b.estado === 'pendiente' ? 0 : 1) || String(b.creado).localeCompare(String(a.creado)));
    return cab + barra + `<div class="m-tarjeta rh-lista">${window.RRHHBuscador.caja('buscarSolicitudes', 'Buscar por persona o tipo', l.length)}${l.length ? `<ul class="rh-filas rh-aus">${l.map(x => { const e = S.empleados.find(y => y.id === x.empleado_id); return `<li><span class="m-avatar rh-avatar">${esc(iniciales(e ? nombreDe(e) : '?'))}</span><span class="rh-fila-txt"><b>${esc(e ? nombreDe(e) : 'Persona quitada')}</b><small>${x.tipo === 'datos' ? 'Cambio de datos' : esc(x.plantilla)} · pedido el ${fecha(x.creado)}${x.motivo ? ' · ' + esc(x.motivo) : ''}</small>${x.tipo === 'datos' ? `<small class="rh-cambios">${Object.entries(x.cambios || {}).map(([k, c]) => `${esc(ETQ[k] || k)}: <s>${esc(String(c.antes || '—'))}</s> → <b>${esc(String(c.despues || '—'))}</b>`).join(' · ')}</small>` : ''}${x.estado !== 'pendiente' && x.resuelta_por_nombre ? `<small>${esc((ESTADO[x.estado] || [x.estado])[0])} por ${esc(x.resuelta_por_nombre)}${x.motivo_resolucion ? ': ' + esc(x.motivo_resolucion) : ''}</small>` : ''}</span><span class="m-estado ${(ESTADO[x.estado] || ['', ''])[1]}">${esc((ESTADO[x.estado] || [x.estado])[0])}</span>${x.estado === 'pendiente' ? `<span class="rh-botones rh-botones-fila"><button type="button" class="m-chip-accion" data-sres="aprobada|${esc(x.id)}" title="${x.tipo === 'datos' ? 'Cambia sus datos en la ficha' : 'Hace la constancia con número y sello y se la deja en el portal'}">Aprobar</button><button type="button" class="m-chip-accion" data-sres="rechazada|${esc(x.id)}" title="Rechazar con un motivo">Rechazar</button></span>` : ''}</li>`; }).join('')}</ul>` : '<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>No hay solicitudes</b><span>Aquí llegan los cambios de datos y las constancias que piden desde el portal.</span></div>'}</div>`;
  }
  async function resolverSol(x, a) {
    if (!x) return;
    const e = S.empleados.find(y => y.id === x.empleado_id);
    if (a === 'rechazada') {
      ventana({ titulo: 'Rechazar', sub: esc(e ? nombreDe(e) : ''), ancho: 480, cuerpo: `<div class="rh-form rh-form-1">${campoHTML({ k: 'mr', l: 'Motivo (lo ve la persona)', tipo: 'area' }, '')}</div>`,
        botones: [{ txt: 'Cancelar' }, { txt: 'Rechazar', clase: 'm-btn-peligro', accion: async vv => { await D.guardar('solicitudes', { id: x.id, empresa_id: x.empresa_id, estado: 'rechazada', motivo_resolucion: vv.cuerpo.querySelector('[name=mr]').value.trim(), resuelta_por_nombre: S.yo.nombre, resuelta: new Date().toISOString() }); aviso('Rechazada.', 'exito', 2000); } }] });
      return;
    }
    try {
      if (x.tipo === 'datos') {
        if (!(await confirmar(`Se cambian en la ficha de ${esc(nombreDe(e))}: ${Object.keys(x.cambios || {}).map(k => esc(ETQ[k] || k)).join(', ')}. Queda en su historia.`, { si: 'Aprobar y cambiar', titulo: 'Aprobar el cambio' }))) return;
        await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, ...Object.fromEntries(Object.entries(x.cambios || {}).map(([k, c]) => [k, c.despues])) });
        await D.guardar('solicitudes', { id: x.id, empresa_id: x.empresa_id, estado: 'aprobada', resuelta_por_nombre: S.yo.nombre, resuelta: new Date().toISOString() });
        aviso('Datos cambiados en su ficha.', 'exito', 3000);
      } else {
        const g = await window.RRHHDocumentos.generarDirecto(e, x.plantilla_id, {});
        await D.guardar('solicitudes', { id: x.id, empresa_id: x.empresa_id, estado: 'aprobada', documento_id: g.doc.id, numero: g.numero, resuelta_por_nombre: S.yo.nombre, resuelta: new Date().toISOString() });
        aviso(`${esc(x.plantilla)} No. ${esc(g.numero)} hecha; ${esc(nombreDe(e))} ya la ve en su portal.${g.falta.length ? ' Ojo: le faltan datos (' + esc(g.falta.join(', ')) + ').' : ''}`, g.falta.length ? 'aviso' : 'exito', 7000);
      }
    } catch (err) { falla(err); }
  }

  Object.assign(A.ICO, { portal: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>' });
  A.EXT.portal = portal;
  A.EXT.portalAcceso = e => darPin(e);
  A.EXT.cargar.push(async eid => { if (S.rol !== 'empleado') await cargarAdmin(eid); });
  A.EXT.menu.push({ sec: 'portal', ico: 'portal', txt: 'Portal del empleado', grupo: 'Portal', puede: () => A.puedeTrabajar(), cuenta: () => { const n = X.solsAdm.filter(x => x.estado === 'pendiente').length; return n || null; } });
  A.EXT.pantallas.portal = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaPortalAdmin() };
  window.RRHHPortal = { X, distancia, boletasMias, qrSVG, recargar: async () => { await cargarPortal(); pintarPortal(); } };
})();
