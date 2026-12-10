(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, C, svg, esc, Q, MESES, fecha, fechaLarga, aviso, falla, ventana, confirmar, campoHTML, leerForm, encabezado, btn, luego, pintar, nombreDe, iniciales, catNombre, txtOp, sinTildes, hoyISO, ir } = A;
  const { P, r2, letras, mover, contratado, salarioEn, promedio, imprimir, conMotivo, ESTADOS, grupos, grupoDe, empleadoDe } = K;

  const X = { eid: null, anio: null, tipo: null, sub: null, marcadas: new Set(), liq: [], corte: null, pasQ: '', liqQ: '', liqVista: 'pendientes', sim: null };
  const esAdmin = () => S.rol === 'admin';
  const NOMBRE_TIPO = { aguinaldo: 'Aguinaldo', bono14: 'Bono 14' };
  const INDEM = ['despido_injustificado', 'despido_indirecto', 'mutuo_acuerdo'];
  const ESTADO_LIQ = { preparacion: ['En preparación', 'pendiente'], por_aprobar: ['Por aprobar', 'en-proceso'], cerrada: ['Aprobada y cerrada', 'aprobado'] };

  const dUTC = s => { const [a, m, d] = s.split('-').map(Number); return Date.UTC(a, m - 1, d); };
  const diasEntre = (a, b) => (!a || !b || b < a) ? 0 : Math.round((dUTC(b) - dUTC(a)) / 864e5) + 1;
  const maxF = (a, b) => (a > b ? a : b), minF = (a, b) => (a < b ? a : b);
  const perDe = f => f.slice(0, 7);
  const finDe = per => K.iso(per, K.diasDelMes(per));
  const nDias = n => { const v = Math.round(n * 100) / 100; return (Number.isInteger(v) ? String(v) : v.toFixed(2)) + (v === 1 ? ' día' : ' días'); };
  const mesNombre = per => MESES[Number(per.slice(5)) - 1];
  const persHasta = (e, f) => A.periodosDe(e).filter(p => p.inicio <= f).map(p => ({ ...p, fin: !p.fin || p.fin > f ? f : p.fin }));
  const diasEn = (ps, a, b) => ps.reduce((n, p) => { const x = maxF(p.inicio, a), z = minF(p.fin, b); return x > z ? n : n + diasEntre(x, z); }, 0);
  function inicioDesde(ps, cond) { if (!ps.length) return null; let k = 0; ps.forEach((p, i) => { if (i < ps.length - 1 && cond(p)) k = i + 1; }); return ps[k].inicio; }
  const pagoPrest = p => p.liquidado || !!p.liquidacion_id;
  const cerrados = e => A.periodosDe(e).filter(p => p.fin);
  const ctxPer = (e0, p) => ({ ...e0, estado: 'baja', fecha_baja: p.fin, tipo_baja: p.motivo || e0.tipo_baja || '', motivo_baja: p.nota || '', _per: p });

  function periodoPrest(tipo, anio) {
    if (tipo === 'bono14') return { desde: `${anio - 1}-07-01`, hasta: `${anio}-06-30`, nombre: 'Bono 14 ' + anio };
    return { desde: `${anio - 1}-12-01`, hasta: `${anio}-11-30`, nombre: 'Aguinaldo ' + anio };
  }
  function periodoQueContiene(tipo, f) {
    const [a, m] = f.split('-').map(Number);
    return tipo === 'bono14' ? (m >= 7 ? a + 1 : a) : (m === 12 ? a + 1 : a);
  }
  function prestacion(e, tipo, anio, corte) {
    const pp = periodoPrest(tipo, anio);
    const h = corte ? minF(pp.hasta, corte) : pp.hasta;
    const ps = persHasta(e, h), d0 = maxF(pp.desde, inicioDesde(ps, pagoPrest) || pp.desde);
    const enR = ps.filter(p => p.fin >= d0);
    const desde = enR.length ? maxF(d0, enR[0].inicio) : d0, hasta = enR.length ? minF(h, enR[enR.length - 1].fin) : h;
    const dias = Math.min(365, diasEn(ps, d0, h));
    const pr = dias ? promedio(e, perDe(desde), perDe(hasta), 'ordinario') : { valor: Number(e.salario) || 0, meses: [], sinMeses: true };
    return { tipo, anio, desde, hasta, dias, base: pr.valor, meses: pr.meses, sinMeses: pr.sinMeses, monto: r2(pr.valor * dias / 365), nombre: pp.nombre };
  }
  function ultimosMeses(f, n) { const per = perDe(f); const hasta = f === finDe(per) ? per : mover(per, -1); return [mover(hasta, -(n - 1)), hasta]; }
  function ultimoAniv(fi, f) { const md = fi.slice(4); let a = f.slice(0, 4) + md; if (a > f) a = (Number(f.slice(0, 4)) - 1) + md; return a < fi ? fi : a; }
  function tiempoTxt(fi, ff) {
    if (!fi || !ff || ff < fi) return '—';
    let [a1, m1, d1] = fi.split('-').map(Number);
    const [a0, m0, d0] = ff.split('-').map(Number);
    const fin = new Date(Date.UTC(a0, m0 - 1, d0 + 1));
    const a2 = fin.getUTCFullYear(), m2 = fin.getUTCMonth() + 1, d2 = fin.getUTCDate();
    let anos = a2 - a1, meses = m2 - m1, dias = d2 - d1;
    if (dias < 0) { meses -= 1; dias += new Date(Date.UTC(a2, m2 - 1, 0)).getUTCDate(); }
    if (meses < 0) { anos -= 1; meses += 12; }
    return [anos ? anos + (anos === 1 ? ' año' : ' años') : '', meses ? meses + (meses === 1 ? ' mes' : ' meses') : '', dias ? dias + (dias === 1 ? ' día' : ' días') : ''].filter(Boolean).join(', ') || 'menos de un día';
  }
  const snapDe = e => ({ nombre: nombreDe(e), codigo: e.codigo, dpi: e.dpi, afiliacion: e.afiliacion_igss || '', puesto: catNombre('puesto_id', e.puesto_id), departamento: catNombre('departamento_id', e.departamento_id), forma_pago: e.forma_pago, banco: e.banco || '', cuenta: e.cuenta || '', fecha_ingreso: e.fecha_ingreso, fecha_baja: e.fecha_baja || '', tipo_baja: e.tipo_baja || '' });
  const kpi = (et, v, nota) => `<div class="m-kpi-tarjeta"><div class="m-kpi-cabeza"><span class="m-etiqueta">${et}</span></div><span class="m-kpi-valor m-cifra rh-kpi-q">${v}</span>${nota ? `<div class="m-kpi-pie"><span>${nota}</span></div>` : ''}</div>`;
  const fuenteTxt = m => m.fuente === 'planilla' ? 'Planilla cerrada' : 'Ficha y bonos anotados';
  const tablaMeses = (pr, campo, titulo) => pr.sinMeses ? `<p class="m-ayuda">No tiene meses completos en ese tiempo: se usó su salario de la ficha (${Q(pr.valor)}).</p>` : `<table class="rh-desglose rh-meses"><thead><tr><th>Mes</th><th>${esc(titulo)}</th><th>De dónde sale</th></tr></thead><tbody>${pr.meses.map(m => `<tr><td>${esc(mesNombre(m.per))} ${m.per.slice(0, 4)}</td><td class="m-cifra">${Q(m[campo])}</td><td class="m-texto-suave">${fuenteTxt(m)}</td></tr>`).join('')}<tr class="tot"><td>Promedio (${pr.meses.length} ${pr.meses.length === 1 ? 'mes' : 'meses'})</td><td class="m-cifra">${Q(pr.valor)}</td><td></td></tr></tbody></table>`;

  async function logoUrl() {
    if (!S.emp || !S.emp.logo_archivo_id) return '';
    try { const a = await D.verArchivo(S.emp.logo_archivo_id); return a ? a.url : ''; } catch (e) { return ''; }
  }
  function imprimirDoc(html) {
    let c = document.getElementById('impresion');
    if (!c) { c = document.createElement('div'); c.id = 'impresion'; document.body.appendChild(c); }
    c.innerHTML = `<section class="rh-hoja-doc">${html}</section>`;
    document.documentElement.classList.add('rh-imprimiendo');
    const fin = () => { document.documentElement.classList.remove('rh-imprimiendo'); c.innerHTML = ''; window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    const imgs = [...c.querySelectorAll('img')].filter(i => !i.complete);
    Promise.race([Promise.all(imgs.map(i => new Promise(ok => { i.onload = ok; i.onerror = ok; }))), new Promise(ok => setTimeout(ok, 1500))]).then(() => setTimeout(() => window.print(), 60));
  }

  function subsPrest(tipo, anio, g) {
    let l;
    if (tipo === 'bono14') l = [{ clave: 'bono14', nombre: 'Bono 14', pago: `${anio}-07`, txt: `se paga en la primera quincena de julio de ${anio}` }];
    else if ((S.emp.aguinaldo_pago || 'diciembre') === 'mitad') l = [{ clave: 'aguinaldo1', nombre: '1.ª mitad', pago: `${anio}-12`, txt: `50 % en la primera quincena de diciembre de ${anio}` }, { clave: 'aguinaldo2', nombre: '2.ª mitad', pago: `${anio + 1}-01`, txt: `50 % en la segunda quincena de enero de ${anio + 1}` }];
    else l = [{ clave: 'aguinaldo', nombre: 'Aguinaldo', pago: `${anio}-12`, txt: `se paga en la primera quincena de diciembre de ${anio}` }];
    const todas = { aguinaldo: { nombre: 'Aguinaldo completo', pago: `${anio}-12`, txt: `todo en diciembre de ${anio}` }, aguinaldo1: { nombre: '1.ª mitad', pago: `${anio}-12`, txt: `50 % en diciembre de ${anio}` }, aguinaldo2: { nombre: '2.ª mitad', pago: `${anio + 1}-01`, txt: `50 % en enero de ${anio + 1}` } };
    P.planillas.filter(p => p.tipo === tipo && p.anio === anio && (p.grupo_id || 'principal') === g && !l.some(s => s.clave === p.sub) && todas[p.sub]).forEach(p => l.push({ clave: p.sub, ...todas[p.sub] }));
    return l;
  }
  const planPrest = (tipo, anio, sub, g) => P.planillas.find(p => p.tipo === tipo && p.anio === anio && p.sub === sub && (p.grupo_id || 'principal') === g);
  function pagadoPrimera(p, e) {
    const q = planPrest(p.tipo, p.anio, 'aguinaldo1', p.grupo_id || 'principal');
    if (!q || q.estado !== 'cerrada') return null;
    const l = P.lineas.find(x => x.planilla_id === q.id && x.empleado_id === e.id && x.incluido !== false);
    return l && l.calc ? l.calc.liquido : null;
  }
  function calcPrest(p, l) {
    if (p.estado === 'cerrada' && l.calc) return l.calc;
    const e = empleadoDe(l);
    if (!e) return null;
    const r = prestacion(e, p.tipo, p.anio);
    let auto = r.monto, txt = `${r.nombre} (${r.dias} de 365 días)`;
    if (p.sub === 'aguinaldo1') { auto = r2(r.monto / 2); txt = `${r.nombre}, 1.ª mitad (${r.dias} de 365 días)`; }
    if (p.sub === 'aguinaldo2') { const ya = pagadoPrimera(p, e); auto = r2(r.monto - (ya == null ? r2(r.monto / 2) : ya)); txt = `${r.nombre}, 2.ª mitad (${r.dias} de 365 días)`; }
    const aj = l.ajuste && l.ajuste.m != null ? l.ajuste : null;
    const m = aj ? r2(aj.m) : auto;
    const descuentos = (P.novedades || []).filter(n => n.empleado_id === e.id).map(n => ({ n, c: K.cuotaPrest(n, p) })).filter(x => x.c).map(x => ({ t: `${x.n.concepto || (K.TIPOS_NOV[x.n.tipo] || ['Descuento'])[0]} (cuota ${x.c.i} de ${x.c.de})`, m: x.c.m, nov: x.n.id }));
    const totalDesc = r2(descuentos.reduce((a, d) => a + d.m, 0));
    return { tipo: 'prestacion', prest: p.tipo, dias: r.dias, diasRango: 365, base: r.base, meses: r.meses, sinMeses: r.sinMeses, desde: r.desde, hasta: r.hasta, total: r.monto, auto, ajuste: aj, ingresos: [{ t: txt, m }], descuentos, devengado: m, totalDesc, liquido: r2(m - totalDesc) };
  }
  function totalesPrest(p) {
    const t = { personas: 0, liquido: 0, devengado: 0, descuentos: 0 };
    P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false).forEach(l => { const c = calcPrest(p, l); if (!c) return; t.personas += 1; t.liquido = r2(t.liquido + c.liquido); t.devengado = r2(t.devengado + c.devengado); t.descuentos = r2(t.descuentos + (c.totalDesc || 0)); });
    return t;
  }

  function botonesFlujo(x) {
    const cerrada = x.estado === 'cerrada', a = [];
    if (!cerrada && x.estado === 'preparacion' && !esAdmin()) a.push(btn('fEnviar', 'Enviar a aprobar', 'alta', 'm-btn-primario', 'El administrador de la empresa la revisa y la aprueba'));
    if (!cerrada && esAdmin()) a.push(btn('fAprobar', 'Aprobar y cerrar', 'alta', 'm-btn-primario', 'Queda cerrada con las cifras de hoy'));
    if (x.estado === 'por_aprobar' && esAdmin()) a.push(btn('fDevolver', 'Devolver', 'devolver', 'm-btn-secundario', 'Regresa a preparación para corregir'));
    if (cerrada && esAdmin()) a.push(btn('fReabrir', 'Reabrir', 'abierto', 'm-btn-secundario', 'Para corregirla; el motivo queda en su historia'));
    return a;
  }
  function enlazarFlujo(tabla, x, aprobar, quitar) {
    const q = id => document.getElementById(id);
    if (q('fEnviar')) q('fEnviar').onclick = async () => { if (await confirmar('Pasa al administrador de la empresa para que la apruebe. Se puede seguir corrigiendo mientras tanto.', { si: 'Enviar a aprobar', titulo: 'Enviar a aprobar' })) { await D.guardar(tabla, { id: x.id, empresa_id: x.empresa_id, estado: 'por_aprobar' }).catch(falla); aviso('Enviada al administrador.', 'exito'); } };
    if (q('fAprobar')) q('fAprobar').onclick = aprobar;
    if (q('fDevolver')) q('fDevolver').onclick = () => conMotivo('Devolver', 'Regresa a preparación. Escribe qué hay que corregir (opcional).', 'Devolver', false, async m => { await D.guardar(tabla, { id: x.id, empresa_id: x.empresa_id, estado: 'preparacion', motivo: m }); aviso('Devuelta a preparación.', 'exito'); });
    if (q('fReabrir')) q('fReabrir').onclick = () => conMotivo('Reabrir', 'Vuelve a preparación para corregirla. El motivo queda en su historia.', 'Reabrir', true, async m => { await D.guardar(tabla, { id: x.id, empresa_id: x.empresa_id, estado: 'preparacion', motivo: m }); aviso('Reabierta.', 'exito'); });
    if (q('fQuitar') && quitar) q('fQuitar').onclick = quitar;
  }
  const historiaHTML = (x, titulo) => (x.historia || []).length ? `<details class="m-tarjeta rh-historia-pl"><summary title="Quién la preparó, envió, aprobó o reabrió">${esc(titulo)}</summary><ul class="rh-historia">${x.historia.slice().reverse().map(h => `<li><span class="rh-historia-punto"></span><div><b>${esc(ESTADOS[h.a] ? ESTADOS[h.a][0] : h.a)}</b>${h.motivo ? `<span>${esc(h.motivo)}</span>` : ''}<small>${esc(h.por_nombre || '')} · ${fecha(h.cuando)} ${new Date(h.cuando).toTimeString().slice(0, 5)}</small></div></li>`).join('')}</ul></details>` : '';
  const estadoTexto = x => x.estado === 'cerrada' ? `Aprobada por ${esc(x.aprobada_por_nombre || '—')} el ${fecha(x.aprobada)}.` : x.estado === 'por_aprobar' ? 'Falta que el administrador de la empresa la apruebe.' : 'Se puede corregir.';

  function defaultsPrest() {
    const h = hoyISO(), m = Number(h.slice(5, 7)), a = Number(h.slice(0, 4));
    if (!X.tipo) X.tipo = m >= 2 && m <= 7 ? 'bono14' : 'aguinaldo';
    if (!X.anio) X.anio = X.tipo === 'aguinaldo' && m === 1 ? a - 1 : a;
  }
  function pantallaPrest() {
    defaultsPrest();
    const g = grupos().find(x => x.id === P.grupo) || grupos()[0];
    const lista = subsPrest(X.tipo, X.anio, g.id);
    if (!X.sub || !lista.some(s => s.clave === X.sub)) X.sub = lista[0].clave;
    const sp = lista.find(s => s.clave === X.sub);
    const pp = periodoPrest(X.tipo, X.anio);
    const p = planPrest(X.tipo, X.anio, sp.clave, g.id);
    const posibles = S.empleados.filter(e => grupoDe(e) === g.id && contratado(e, pp.hasta));
    luego(() => {
      document.getElementById('paAnt').onclick = () => { X.anio -= 1; X.sub = null; X.marcadas.clear(); pintar(false); };
      document.getElementById('paSig').onclick = () => { X.anio += 1; X.sub = null; X.marcadas.clear(); pintar(false); };
      document.querySelectorAll('[data-ptipo]').forEach(b => { b.onclick = () => { X.tipo = b.dataset.ptipo; X.sub = null; X.marcadas.clear(); pintar(false); }; });
      document.querySelectorAll('[data-pgrupo]').forEach(b => { b.onclick = () => { P.grupo = b.dataset.pgrupo; X.sub = null; X.marcadas.clear(); pintar(false); }; });
      document.querySelectorAll('[data-psub]').forEach(b => { b.onclick = () => { X.sub = b.dataset.psub; X.marcadas.clear(); pintar(false); }; });
      const pr = document.getElementById('prepararPrest'); if (pr) pr.onclick = () => prepararPrest(g, sp, pp, posibles);
      if (p) enlazarPrest(p, sp, pp);
    });
    const chipE = q => q ? `<span class="m-estado ${ESTADOS[q.estado][1]}">${ESTADOS[q.estado][0]}</span>` : '<span class="m-estado rh-sin">Sin preparar</span>';
    const cabeza = encabezado(esc(S.emp.nombre), 'Aguinaldo y Bono 14', 'Cada uno en su planilla aparte. No llevan IGSS ni ISR. RRHH la prepara y el administrador la aprueba y la cierra.');
    const barra = `<div class="m-tarjeta rh-barra-planilla">
      <div class="rh-mes" role="group" aria-label="Año"><button type="button" class="m-icono-btn" id="paAnt" title="Año anterior" aria-label="Año anterior">${svg('atras')}</button><b>${X.anio}</b><button type="button" class="m-icono-btn" id="paSig" title="Año siguiente" aria-label="Año siguiente">${svg('flecha')}</button></div>
      <div class="rh-chips" role="group" aria-label="Prestación">${['aguinaldo', 'bono14'].map(t => `<button type="button" class="m-chip" data-ptipo="${t}" aria-pressed="${t === X.tipo}" title="Ver la planilla de ${NOMBRE_TIPO[t]} ${X.anio}">${NOMBRE_TIPO[t]}</button>`).join('')}</div>
      ${grupos().length > 1 ? `<div class="rh-chips" role="group" aria-label="Planilla">${grupos().map(x => `<button type="button" class="m-chip" data-pgrupo="${esc(x.id)}" aria-pressed="${x.id === g.id}" title="Ver la de ${esc(x.nombre)}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
      ${lista.length > 1 ? `<div class="rh-subs" role="tablist">${lista.map(s => `<button type="button" class="rh-sub${s.clave === sp.clave ? ' activa' : ''}" data-psub="${s.clave}" role="tab" aria-selected="${s.clave === sp.clave}" title="${esc(s.nombre)}: ${esc(s.txt)}"><b>${esc(s.nombre)}</b><small>${esc(s.txt)}</small>${chipE(planPrest(X.tipo, X.anio, s.clave, g.id))}</button>`).join('')}</div>` : ''}
    </div>
    <div class="m-tarjeta rh-nota">${svg('calendario')}<span><b>${esc(pp.nombre)}</b>: del ${fecha(pp.desde)} al ${fecha(pp.hasta)}, ${esc(sp.txt)}. La base es el promedio de los salarios ordinarios del período, sin horas extra ni bonificación incentivo; quien entró después recibe la parte de los días que trabajó.</span></div>`;
    if (!p) return cabeza + barra + `<div class="m-tarjeta m-vacio rh-preparar"><span class="m-logo" aria-hidden="true"></span><b>${esc(pp.nombre)}${lista.length > 1 ? ' · ' + esc(sp.nombre) : ''} no se ha preparado</b><span>${posibles.length} ${posibles.length === 1 ? 'persona trabaja' : 'personas trabajan'} al ${fecha(pp.hasta)}. Quien salió antes lo recibe en su liquidación.</span>${btn('prepararPrest', 'Preparar planilla', 'planilla', 'm-btn-primario', 'Crea esta planilla con las personas que trabajan al cierre del período')}</div>`;
    return cabeza + barra + htmlPrest(p, sp, pp);
  }
  async function prepararPrest(g, sp, pp, posibles) {
    try {
      const p = await D.guardar('planillas', { empresa_id: S.eid, tipo: X.tipo, anio: X.anio, periodo: sp.pago, grupo_id: g.id, sub: sp.clave, liquida: false, desde: pp.desde, hasta: pp.hasta, frecuencia: g.frecuencia || 'mensual', estado: 'preparacion' });
      for (const e of posibles) await D.guardar('planilla_lineas', { empresa_id: S.eid, planilla_id: p.id, empleado_id: e.id, incluido: true });
      aviso(`Planilla preparada con ${posibles.length} ${posibles.length === 1 ? 'persona' : 'personas'}.`, 'exito');
    } catch (e) { falla(e); }
  }
  function avisosPrest(p, pp) {
    const av = [];
    P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false).forEach(l => {
      const e = empleadoDe(l), c = calcPrest(p, l);
      if (!e || !c) return;
      const n = esc(nombreDe(e));
      if (!(Number(e.salario) > 0)) av.push(`${n}: no tiene salario en su ficha.`);
      if (c.sinMeses && c.dias) av.push(`${n}: no tiene meses completos en el período; se usó su salario de la ficha.`);
      if (c.ajuste) av.push(`${n}: el monto se cambió a mano (calculado ${Q(c.auto)})${c.ajuste.motivo ? ': ' + esc(c.ajuste.motivo) : ''}.`);
    });
    if (p.sub === 'aguinaldo2') { const q = planPrest(p.tipo, p.anio, 'aguinaldo1', p.grupo_id || 'principal'); if (!q || q.estado !== 'cerrada') av.push('La 1.ª mitad no está cerrada: esta mitad se calcula como el 50 %.'); }
    if (p.estado !== 'cerrada') {
      const ya = new Set(P.lineas.filter(l => l.planilla_id === p.id).map(l => l.empleado_id));
      const faltan = S.empleados.filter(e => !ya.has(e.id) && grupoDe(e) === (p.grupo_id || 'principal') && contratado(e, pp.hasta));
      if (faltan.length) av.push({ html: `${faltan.length === 1 ? esc(nombreDe(faltan[0])) + ' trabaja' : faltan.length + ' personas trabajan'} al ${fecha(pp.hasta)} y no ${faltan.length === 1 ? 'está' : 'están'} en esta planilla.`, accion: 'agregar', txt: 'Agregar' });
    }
    return av;
  }
  function htmlPrest(p, sp, pp) {
    const t = totalesPrest(p), cerrada = p.estado === 'cerrada', av = avisosPrest(p, pp);
    const lineas = P.lineas.filter(l => l.planilla_id === p.id).map(l => ({ l, e: empleadoDe(l) })).filter(x => x.e || x.l.snap).sort((a, b) => (a.e ? nombreDe(a.e) : a.l.snap.nombre).localeCompare(b.e ? nombreDe(b.e) : b.l.snap.nombre, 'es'));
    const acc = botonesFlujo(p);
    acc.push(btn('boletasPrest', 'Boletas', 'imprimir', 'm-btn-secundario rh-salida', 'Imprime las boletas (o solo las de las marcadas), dos por hoja'));
    acc.push(btn('pdfPrest', 'PDF', 'documento', 'm-btn-secundario rh-salida', 'Ver esta planilla completa en PDF, con firmas, y bajarla'));
    acc.push(btn('excelPrest', 'Excel', 'excel', 'm-btn-secundario rh-salida', 'Baja esta planilla en Excel'));
    if (p.estado === 'preparacion') acc.push(btn('fQuitar', 'Quitar', 'basura', 'm-btn-fantasma', 'Borra esta planilla para prepararla de nuevo'));
    const nMarc = X.marcadas.size;
    return `<div class="m-tarjeta rh-estado-planilla ${p.estado}"><div class="rh-estado-txt"><span class="m-estado ${ESTADOS[p.estado][1]}">${ESTADOS[p.estado][0]}</span><span class="m-texto-suave">${estadoTexto(p)}</span></div><div class="rh-botones">${acc.join('')}</div></div>
      <div class="m-kpis rh-kpis-3">${kpi('Personas', t.personas, 'en esta planilla')}${kpi('A pagar', Q(t.liquido), esc(pp.nombre) + (p.sub === 'aguinaldo1' || p.sub === 'aguinaldo2' ? ' · ' + esc(sp.nombre) : ''))}${kpi('Descuentos', Q(t.descuentos || 0), (t.descuentos ? 'cuotas acordadas · ' : '') + 'no lleva IGSS ni ISR')}</div>
      ${av.length ? `<div class="m-tarjeta rh-avisos-planilla"><h2 class="m-seccion-titulo">${av.length === 1 ? 'Un aviso' : av.length + ' avisos'} <small class="m-texto-suave">· no detienen la planilla</small></h2><ul>${av.map(a => typeof a === 'string' ? `<li>${svg('aviso')}<span>${a}</span></li>` : `<li>${svg('aviso')}<span>${a.html}</span><button type="button" class="m-chip-accion" data-pav="${a.accion}" title="${esc(a.txt)}">${esc(a.txt)}</button></li>`).join('')}</ul></div>` : ''}
      <div class="m-tarjeta rh-lista">
        <div class="rh-masa${nMarc ? ' activa' : ''}"><label class="rh-check" title="Marcar o desmarcar a todos"><input type="checkbox" id="marcarPr" ${nMarc && nMarc === lineas.length ? 'checked' : ''}><span>${nMarc ? nMarc + (nMarc === 1 ? ' marcada' : ' marcadas') : 'Marcar todas'}</span></label>${nMarc ? `<span class="rh-botones"><button type="button" class="m-chip-accion rh-salida" id="boletasMarcPr" title="Imprime las boletas de las marcadas">${svg('imprimir')}Boletas</button>${!cerrada ? `<button type="button" class="m-chip-accion" id="sacarPr" title="No entran en esta planilla">Sacar de la planilla</button><button type="button" class="m-chip-accion" id="incluirPr" title="Vuelven a entrar">Volver a incluir</button>` : ''}<button type="button" class="m-chip-accion" id="desmarcarPr" title="Desmarca todas">Desmarcar</button></span>` : ''}</div>
        ${window.RRHHBuscador.caja('buscarPrest', 'Buscar por nombre, código o puesto', lineas.length)}
        <ul class="rh-planilla">${lineas.map(({ l, e }) => {
          const c = calcPrest(p, l), nom = e ? nombreDe(e) : l.snap.nombre, fuera = l.incluido === false;
          return `<li class="rh-pl-fila${fuera ? ' fuera' : ''}${X.marcadas.has(l.id) ? ' marcado' : ''}">
            <label class="rh-marca" title="Marcar a ${esc(nom)}"><input type="checkbox" data-pmarca="${esc(l.id)}" ${X.marcadas.has(l.id) ? 'checked' : ''} aria-label="Marcar a ${esc(nom)}"></label>
            <button type="button" class="rh-pl-abrir" data-pdet="${esc(l.id)}" title="Ver de dónde sale el monto de ${esc(nom)}${cerrada ? '' : ' y cambiarlo'}">
              <span class="m-avatar rh-avatar">${esc(iniciales(nom))}</span>
              <span class="rh-empleado-nombre"><b>${esc(nom)}</b><small>${esc(e ? (catNombre('puesto_id', e.puesto_id) || 'Sin puesto') : l.snap.puesto || '')}${fuera ? ' · fuera de esta planilla' : ''}</small></span>
              <span class="rh-col rh-col-dias"><small>Días</small>${c ? c.dias + ' / 365' : '—'}</span>
              <span class="rh-col rh-num"><small>Base promedio</small>${c ? Q(c.base) : '—'}</span>
              <span class="rh-col rh-num rh-col-desc"><small>Calculado</small>${c ? Q(c.auto) : '—'}</span>
              <span class="rh-col rh-num rh-col-liq"><small>A pagar</small><b>${c ? Q(c.liquido) : '—'}</b>${c && c.ajuste ? ' <em class="rh-he">a mano</em>' : ''}</span>
            </button>
            <button type="button" class="m-icono-btn" data-pbol="${esc(l.id)}" title="Ver la boleta de ${esc(nom)}" aria-label="Ver boleta">${svg('ojo')}</button>
          </li>`;
        }).join('')}</ul>
      </div>
      ${historiaHTML(p, 'Historia de esta planilla')}`;
  }
  function pdfPrest(p, sp, pp) {
    const filas = P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false).map(l => ({ l, e: empleadoDe(l), c: calcPrest(p, l) })).filter(x => x.c)
      .sort((a, b) => (a.e ? nombreDe(a.e) : a.l.snap.nombre).localeCompare(b.e ? nombreDe(b.e) : b.l.snap.nombre, 'es'))
      .map(({ l, e, c }, i) => ({ n: i + 1, nombre: e ? nombreDe(e) : l.snap.nombre, sub: [e ? e.codigo : l.snap.codigo, e ? catNombre('puesto_id', e.puesto_id) : l.snap.puesto].filter(Boolean).join(' · '), ingreso: e && e.fecha_ingreso ? fecha(e.fecha_ingreso) : '', dias: `${c.dias} / 365`, base: c.base, auto: c.auto, ajuste: c.ajuste ? c.devengado : null, desc: c.totalDesc || 0, liquido: c.liquido }));
    const suma = k => r2(filas.reduce((a, f) => a + (Number(f[k]) || 0), 0));
    const t = totalesPrest(p), nom = p.tipo === 'bono14' ? 'Bono 14' : 'aguinaldo';
    const conAjuste = filas.some(f => f.ajuste != null);
    return {
      titulo: p.tipo === 'bono14' ? 'Planilla de Bono 14' : 'Planilla de aguinaldo', periodo: pp.nombre + (sp && /mitad/i.test(sp.nombre || '') ? ' · ' + sp.nombre : ''),
      detalle: `Período de cálculo del ${fecha(pp.desde)} al ${fecha(pp.hasta)}${sp && sp.txt ? ' · ' + sp.txt : ''}`, estado: (ESTADOS[p.estado] || [p.estado])[0], cerrada: p.estado === 'cerrada',
      archivo: `Planilla ${pp.nombre}${sp && /mitad/i.test(sp.nombre || '') ? ' ' + sp.nombre : ''} - ${S.emp.comercial || S.emp.nombre}.pdf`.replace(/[\\/:*?"<>|]/g, ''), letra: 7.2,
      resumen: [['Personas', String(t.personas), 'en esta planilla'], ['Calculado', Q(suma('auto')), 'según el promedio de salarios'], ['Descuentos', Q(t.descuentos || 0), t.descuentos ? 'cuotas acordadas' : 'no lleva IGSS ni ISR'], ['A pagar', Q(t.liquido), 'lo que reciben', true]],
      columnas: [{ k: 'n', t: 'No.', tipo: 'centro', ancho: 8 }, { k: 'nombre', t: 'Nombre y puesto', tipo: 'nombre' }, { k: 'ingreso', t: 'Ingreso', tipo: 'centro', ancho: 19 }, { k: 'dias', t: 'Días', tipo: 'num', ancho: 17 }, { k: 'base', t: 'Base promedio', tipo: 'q', ancho: 22 }, { k: 'auto', t: 'Calculado', tipo: 'q', ancho: 22 }].concat(conAjuste ? [{ k: 'ajuste', t: 'Cambiado a mano', tipo: 'q', ancho: 22 }] : []).concat([{ k: 'desc', t: 'Descuentos', tipo: 'q', ancho: 20 }, { k: 'liquido', t: 'A pagar', tipo: 'q', ancho: 22, fuerte: 1 }, { k: 'firma', t: 'Firma de recibido', tipo: 'firma', ancho: 34 }]),
      filas, totales: { etiqueta: `Totales · ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}`, auto: suma('auto'), ajuste: conAjuste ? suma('ajuste') : null, desc: suma('desc'), liquido: suma('liquido') },
      enLetras: letras(t.liquido), firmas: K.firmasDe(p),
      notas: [p.tipo === 'bono14' ? 'Bono 14 según el Decreto 42-92: un salario ordinario promedio por año completo, o la parte proporcional. No cotiza al IGSS ni lleva ISR.' : 'Aguinaldo según el Decreto 76-78: un salario ordinario promedio por año completo, o la parte proporcional. No cotiza al IGSS ni lleva ISR.']
    };
  }
  function enlazarPrest(p, sp, pp) {
    const q = id => document.getElementById(id);
    const lineasDe = () => P.lineas.filter(l => l.planilla_id === p.id);
    enlazarFlujo('planillas', p, () => aprobarPrest(p, sp, pp), async () => { if (await confirmar('Se borra esta planilla en preparación. Se puede preparar de nuevo.', { si: 'Quitar planilla', peligro: true })) { await D.borrar('planillas', p.id).catch(falla); aviso('Planilla quitada.', 'exito'); } });
    q('boletasPrest').onclick = () => imprimirPrest(p, sp, X.marcadas.size ? lineasDe().filter(l => X.marcadas.has(l.id)) : lineasDe().filter(l => l.incluido !== false));
    q('excelPrest').onclick = () => excelPrest(p, sp, pp);
    q('pdfPrest').onclick = () => window.RRHHPdf.vista(pdfPrest(p, sp, pp));
    document.querySelectorAll('[data-pdet]').forEach(b => { b.onclick = () => detallePrest(p, sp, P.lineas.find(l => l.id === b.dataset.pdet)); });
    document.querySelectorAll('[data-pbol]').forEach(b => { b.onclick = () => verBoletaPrest(p, sp, P.lineas.find(l => l.id === b.dataset.pbol)); });
    document.querySelectorAll('[data-pmarca]').forEach(c => { c.onchange = () => { c.checked ? X.marcadas.add(c.dataset.pmarca) : X.marcadas.delete(c.dataset.pmarca); pintar(false); }; });
    q('marcarPr').onchange = ev => { if (ev.target.checked) lineasDe().forEach(l => X.marcadas.add(l.id)); else X.marcadas.clear(); pintar(false); };
    if (q('desmarcarPr')) q('desmarcarPr').onclick = () => { X.marcadas.clear(); pintar(false); };
    const masa = async inc => { try { for (const k of [...X.marcadas]) await D.guardar('planilla_lineas', { id: k, empresa_id: p.empresa_id, incluido: inc }); aviso(inc ? 'Vuelven a estar en la planilla.' : 'Quedan fuera de esta planilla.', 'exito', 2500); } catch (e) { falla(e); } };
    if (q('sacarPr')) q('sacarPr').onclick = () => masa(false);
    if (q('incluirPr')) q('incluirPr').onclick = () => masa(true);
    if (q('boletasMarcPr')) q('boletasMarcPr').onclick = () => imprimirPrest(p, sp, lineasDe().filter(l => X.marcadas.has(l.id)));
    document.querySelectorAll('[data-pav="agregar"]').forEach(b => { b.onclick = async () => {
      const ya = new Set(lineasDe().map(l => l.empleado_id));
      const faltan = S.empleados.filter(e => !ya.has(e.id) && grupoDe(e) === (p.grupo_id || 'principal') && contratado(e, pp.hasta));
      try { for (const e of faltan) await D.guardar('planilla_lineas', { empresa_id: S.eid, planilla_id: p.id, empleado_id: e.id, incluido: true }); aviso('Agregadas a la planilla.', 'exito', 2500); } catch (e) { falla(e); }
    }; });
  }
  function aprobarPrest(p, sp, pp) {
    const t = totalesPrest(p), av = avisosPrest(p, pp);
    ventana({
      titulo: 'Aprobar y cerrar', sub: esc(pp.nombre + (p.sub === 'aguinaldo1' || p.sub === 'aguinaldo2' ? ' · ' + sp.nombre : '')), ancho: 540,
      cuerpo: `<dl class="rh-datos rh-resumen-aprobar"><div><dt>Personas</dt><dd>${t.personas}</dd></div><div><dt>A pagar</dt><dd class="m-cifra"><b>${Q(t.liquido)}</b></dd></div></dl>${av.length ? `<p class="rh-nota-chica">${svg('aviso')}Tiene ${av.length === 1 ? 'un aviso' : av.length + ' avisos'}. Puedes aprobarla igual.</p>` : ''}<p class="rh-txt m-texto-suave">Al cerrarla se guardan las cifras de cada persona tal como están hoy. Para corregirla hay que reabrirla con un motivo.</p>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Aprobar y cerrar', clase: 'm-btn-primario', ico: 'alta', accion: async () => {
        for (const l of P.lineas.filter(x => x.planilla_id === p.id)) { const e = empleadoDe(l); await D.guardar('planilla_lineas', { id: l.id, empresa_id: p.empresa_id, calc: calcPrest({ ...p, estado: 'preparacion' }, l), snap: e ? snapDe(e) : l.snap }); }
        await D.guardar('planillas', { id: p.id, empresa_id: p.empresa_id, estado: 'cerrada', totales: t });
        aviso('Aprobada y cerrada. Las boletas están listas.', 'exito', 5000);
      } }]
    });
  }
  function detallePrest(p, sp, l) {
    const e = empleadoDe(l), c = calcPrest(p, l);
    if (!c) { verBoletaPrest(p, sp, l); return; }
    const editable = p.estado !== 'cerrada' && A.puedeTrabajar() && e;
    const nom = e ? nombreDe(e) : l.snap.nombre;
    const mitad = p.sub === 'aguinaldo1' || p.sub === 'aguinaldo2';
    const v = ventana({
      titulo: nom, sub: esc(`${NOMBRE_TIPO[p.tipo]} ${p.anio}${mitad ? ' · ' + sp.nombre : ''}${p.estado === 'cerrada' ? ' · cerrada' : ''}`), ancho: 760,
      cuerpo: `<div class="rh-detalle">
        <section><h3 class="m-seccion-titulo">Base: salario ordinario de cada mes</h3>${tablaMeses({ valor: c.base, meses: c.meses || [], sinMeses: c.sinMeses }, 'ordinario', 'Ordinario')}<p class="m-ayuda">Ordinario: salario y bonos que cotizan al IGSS. No entran horas extra ni la bonificación incentivo.</p></section>
        <section><h3 class="m-seccion-titulo">Cálculo</h3>
          <table class="rh-desglose"><tbody>
            <tr><td>Trabajó en el período</td><td>${fecha(c.desde)} al ${fecha(c.hasta)}</td></tr>
            <tr><td>Días</td><td class="m-cifra">${c.dias} de 365</td></tr>
            <tr><td>${esc(NOMBRE_TIPO[p.tipo])} del período</td><td class="m-cifra">${Q(c.base)} × ${c.dias} / 365 = ${Q(c.total)}</td></tr>
            ${mitad ? `<tr><td>Esta mitad</td><td class="m-cifra">${Q(c.auto)}</td></tr>` : ''}
            <tr class="tot"><td>A pagar</td><td class="m-cifra">${Q(c.liquido)}</td></tr>
          </tbody></table>
          ${c.ajuste ? `<p class="rh-nota-chica">${svg('lapiz')}Cambiado a mano por ${esc(c.ajuste.por_nombre || '—')} el ${fecha(c.ajuste.cuando)}: calculado ${Q(c.auto)}.${c.ajuste.motivo ? ' ' + esc(c.ajuste.motivo) : ''}</p>` : ''}
          ${editable ? `<div class="rh-form rh-form-1 rh-ajuste">${campoHTML({ k: 'aj_m', l: 'Monto a pagar', tipo: 'dinero', ayuda: 'Cámbialo solo si hay un motivo; queda anotado' }, c.liquido)}${campoHTML({ k: 'aj_motivo', l: 'Motivo del cambio', tipo: 'area' }, c.ajuste ? c.ajuste.motivo || '' : '')}</div>` : ''}
        </section></div>`,
      botones: editable ? [{ txt: 'Cancelar' }, ...(c.ajuste ? [{ txt: 'Volver al calculado', titulo: 'Quita el cambio a mano', accion: async () => { await D.guardar('planilla_lineas', { id: l.id, empresa_id: p.empresa_id, ajuste: null }); aviso('Vuelve al monto calculado.', 'exito', 2500); } }] : []), { txt: 'Ver boleta', ico: 'ojo', accion: () => { verBoletaPrest(p, sp, l); return false; } }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        const f = leerForm(v.cuerpo, [{ k: 'aj_m', tipo: 'dinero' }, { k: 'aj_motivo' }]);
        if (f.aj_m === '' || isNaN(Number(f.aj_m))) { aviso('Escribe el monto.', 'aviso'); return false; }
        const m = r2(f.aj_m);
        if (m === c.liquido && (f.aj_motivo || '') === ((c.ajuste && c.ajuste.motivo) || '')) return;
        if (m === c.auto && !c.ajuste) return;
        await D.guardar('planilla_lineas', { id: l.id, empresa_id: p.empresa_id, ajuste: m === c.auto ? null : { m, motivo: f.aj_motivo, por_nombre: S.yo.nombre, cuando: new Date().toISOString() } });
        aviso('Guardado.', 'exito', 2000);
      } }] : [{ txt: 'Ver boleta', ico: 'ojo', accion: () => { verBoletaPrest(p, sp, l); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }]
    });
  }
  function boletaPrest(p, sp, l) {
    const e = empleadoDe(l), c = calcPrest(p, l);
    if (!c) return '';
    const s = p.estado === 'cerrada' && l.snap ? l.snap : snapDe(e);
    const mitad = p.sub === 'aguinaldo1' || p.sub === 'aguinaldo2';
    const pago = s.forma_pago === 'deposito' ? `Depósito ${esc(s.banco)} ${s.cuenta ? '· cuenta ' + esc(s.cuenta) : ''}` : esc(txtOp('forma_pago', s.forma_pago || 'efectivo'));
    return `<article class="rh-boleta">
      <header class="b-cabeza"><div class="b-emp"><b>${esc(S.emp.nombre)}</b><small>NIT ${esc(S.emp.nit || '—')}${S.emp.patronal_igss ? ' · Patronal IGSS ' + esc(S.emp.patronal_igss) : ''}</small><small>${esc(S.emp.direccion || '')}</small></div>
        <div class="b-tit"><span>${esc(NOMBRE_TIPO[p.tipo])} ${p.anio}</span><small>Del ${fecha(c.desde)} al ${fecha(c.hasta)}</small>${mitad ? `<small>${esc(sp.nombre)}</small>` : ''}</div></header>
      <div class="b-datos"><div><small>Nombre</small><b>${esc(s.nombre)}</b></div><div><small>Código</small><b>${esc(s.codigo || '—')}</b></div><div><small>DPI</small><b>${esc(s.dpi || '—')}</b></div><div><small>Puesto</small><b>${esc(s.puesto || '—')}</b></div><div><small>Días del período</small><b>${c.dias} de 365</b></div><div><small>Base promedio</small><b>${Q(c.base)}</b></div></div>
      <div class="b-resumen"><div><small>Total</small><b>${Q(c.devengado)}</b></div><div><small>Descuentos</small><b>${Q(0)}</b></div><div class="b-neto"><small>Líquido a recibir</small><b>${Q(c.liquido)}</b></div></div>
      <div class="b-cols"><table><thead><tr><th>Concepto</th><th>Quetzales</th></tr></thead><tbody>${c.ingresos.map(x => `<tr><td>${esc(x.t)}</td><td>${Q(x.m)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td>${Q(c.devengado)}</td></tr></tfoot></table>
        <table><thead><tr><th>Descuentos</th><th>Quetzales</th></tr></thead><tbody><tr><td colspan="2" class="b-vacio">Sin descuentos: no lleva IGSS ni ISR.</td></tr></tbody><tfoot><tr><td>Total descuentos</td><td>${Q(0)}</td></tr></tfoot></table></div>
      <p class="b-letras">Son: ${esc(letras(c.liquido))}. Forma de pago: ${pago}.</p>
      <p class="b-conf">Recibí conforme la cantidad anotada por concepto de ${esc(NOMBRE_TIPO[p.tipo].toLowerCase())} ${p.anio}.</p>
      <div class="b-firmas"><span>Firma del trabajador</span><span>Por ${esc(S.emp.comercial || S.emp.nombre)}</span></div>
      <footer class="b-pie">${esc(C.nombre)} · ${esc(C.firma)}${p.estado !== 'cerrada' ? ' · Planilla sin cerrar: las cifras pueden cambiar' : ''}</footer>
    </article>`;
  }
  function verBoletaPrest(p, sp, l) {
    const h = boletaPrest(p, sp, l);
    if (!h) { aviso('No se encontró a esa persona.', 'aviso'); return; }
    ventana({ titulo: NOMBRE_TIPO[p.tipo] + ' ' + p.anio, ancho: 820, cuerpo: `<div class="rh-boleta-vista">${h}</div>`, botones: [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime esta boleta', accion: () => { imprimir([h]); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] });
  }
  function imprimirPrest(p, sp, lineas) {
    const hs = lineas.map(l => boletaPrest(p, sp, l)).filter(Boolean);
    if (!hs.length) { aviso('No hay boletas que imprimir.', 'aviso'); return; }
    imprimir(hs);
  }
  async function excelPrest(p, sp, pp) {
    try {
      const XL = await A.cargarXLSX();
      const filas = P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false).map(l => ({ l, e: empleadoDe(l), c: calcPrest(p, l) })).filter(x => x.c).sort((a, b) => (a.e ? nombreDe(a.e) : a.l.snap.nombre).localeCompare(b.e ? nombreDe(b.e) : b.l.snap.nombre, 'es'));
      const hoja = filas.map((x, i) => { const s = x.e ? snapDe(x.e) : x.l.snap; return { 'No.': i + 1, 'Código': s.codigo || '', 'Nombre': s.nombre, 'DPI': s.dpi || '', 'Fecha de ingreso': fecha(s.fecha_ingreso), 'Desde': fecha(x.c.desde), 'Hasta': fecha(x.c.hasta), 'Días': x.c.dias, 'Base promedio': x.c.base, 'Calculado': x.c.auto, 'A pagar': x.c.liquido, 'Nota': x.c.ajuste ? 'Cambiado a mano' + (x.c.ajuste.motivo ? ': ' + x.c.ajuste.motivo : '') : '' }; });
      hoja.push({ 'No.': '', 'Nombre': 'TOTAL', 'A pagar': totalesPrest(p).liquido });
      const ws = XL.utils.json_to_sheet(hoja);
      ws['!cols'] = Object.keys(hoja[0] || {}).map(k => ({ wch: Math.max(10, k.length + 2) }));
      const wb = XL.utils.book_new();
      XL.utils.book_append_sheet(wb, ws, NOMBRE_TIPO[p.tipo]);
      XL.writeFile(wb, `${NOMBRE_TIPO[p.tipo]} ${p.anio} ${S.emp.comercial || S.emp.nombre}${p.sub === 'aguinaldo1' ? ' 1a mitad' : p.sub === 'aguinaldo2' ? ' 2a mitad' : ''}.xlsx`);
    } catch (e) { falla(e); }
  }

  function pendienteAnterior(e, tipo, fb) {
    const anio = periodoQueContiene(tipo, fb) - 1;
    const pp = periodoPrest(tipo, anio);
    const limite = tipo === 'bono14' ? `${anio}-07-31` : `${anio + 1}-01-31`;
    if (fb > limite || !persHasta(e, pp.hasta).length) return null;
    let pagado = 0;
    P.planillas.filter(p => p.tipo === tipo && p.anio === anio && p.estado === 'cerrada').forEach(p => { const l = P.lineas.find(x => x.planilla_id === p.id && x.empleado_id === e.id && x.incluido !== false && x.calc); if (l) pagado = r2(pagado + l.calc.liquido); });
    const r = prestacion(e, tipo, anio, fb);
    if (!r.dias) return null;
    const falta = r2(r.monto - pagado);
    return falta > 0.009 ? { r, pagado, falta, anio } : null;
  }
  function liquidar(e, reg) {
    const fb = e.fecha_baja, tb = e.tipo_baja, ps = persHasta(e, fb);
    const fi = inicioDesde(ps, p => p.liquidado) || e.fecha_ingreso, fiPer = ps.length ? ps[ps.length - 1].inicio : fi, fiVac = inicioDesde(ps, pagoPrest) || fi;
    const aj = (reg && reg.ajustes) || {};
    const R = [];
    const add = (k, tipo, t, det, auto, inclDef, extra) => { const a = aj[k]; const incl = a && a.incl != null ? a.incl : inclDef; const m = a && a.m != null ? r2(a.m) : r2(auto); R.push({ k, tipo, t, det, auto: r2(auto), inclDef, incl, m, ajuste: a || null, ...(extra || {}) }); };
    const fbPer = perDe(fb), dm = K.diasDelMes(fbPer);
    const d1 = maxF(fbPer + '-01', fiPer), dSal = diasEntre(d1, fb), sal = salarioEn(e, fbPer);
    add('salario', 'ingreso', `Salario de ${mesNombre(fbPer)}`, `${nDias(dSal)} de ${dm} (del ${fecha(d1)} al ${fecha(fb)})`, dSal >= dm ? sal : sal / dm * dSal, false, { nota: 'Normalmente se paga en la planilla del mes; inclúyelo solo si no va ahí.' });
    const ag = prestacion(e, 'aguinaldo', periodoQueContiene('aguinaldo', fb), fb);
    const b14 = prestacion(e, 'bono14', periodoQueContiene('bono14', fb), fb);
    const agA = pendienteAnterior(e, 'aguinaldo', fb);
    if (agA) add('aguinaldo_ant', 'ingreso', `Aguinaldo ${agA.anio} pendiente`, `${Q(agA.r.base)} × ${agA.r.dias} / 365 días${agA.pagado ? `, menos ${Q(agA.pagado)} ya pagado` : ''}`, agA.falta, true, { nota: 'Quítalo con el lápiz si ya se le pagó fuera del sistema.' });
    add('aguinaldo', 'ingreso', 'Aguinaldo proporcional', `${Q(ag.base)} × ${ag.dias} / 365 días (del ${fecha(ag.desde)} al ${fecha(ag.hasta)})`, ag.monto, true);
    const b14A = pendienteAnterior(e, 'bono14', fb);
    if (b14A) add('bono14_ant', 'ingreso', `Bono 14 ${b14A.anio} pendiente`, `${Q(b14A.r.base)} × ${b14A.r.dias} / 365 días${b14A.pagado ? `, menos ${Q(b14A.pagado)} ya pagado` : ''}`, b14A.falta, true, { nota: 'Quítalo con el lápiz si ya se le pagó fuera del sistema.' });
    add('bono14', 'ingreso', 'Bono 14 proporcional', `${Q(b14.base)} × ${b14.dias} / 365 días (del ${fecha(b14.desde)} al ${fecha(b14.hasta)})`, b14.monto, true);
    const [v1, v2] = ultimosMeses(fb, 3), p3 = promedio(e, v1, v2, 'afecto');
    const aniv = ultimoAniv(fiVac, fb), dv = diasEn(ps, aniv, fb), dExacto = 15 * dv / 365, dProp = Math.round(dExacto * 100) / 100, manual = reg && reg.vac_anteriores != null && reg.vac_anteriores !== '', dAnt = manual ? Number(reg.vac_anteriores) || 0 : saldoVac(e, fb);
    const diario = p3.valor / 30;
    add('vacaciones', 'ingreso', 'Vacaciones no gozadas', `${nDias(dProp)} proporcionales (15 por año, desde el ${fecha(aniv)})${dAnt ? ` + ${nDias(dAnt)} de años anteriores${manual ? '' : ' (su saldo en Vacaciones)'}` : ''} × ${Q(r2(diario))} diario (promedio de 3 meses ÷ 30)`, diario * (dExacto + dAnt), true, { dProp, dAnt });
    const [s1, s2] = ultimosMeses(fb, 6), p6 = promedio(e, s1, s2, 'afecto');
    const antig = diasEn(ps, fi, fb), conHueco = ps.filter(p => p.inicio >= fi).length > 1;
    const baseIndX = p6.valor + ag.base / 6 + b14.base / 6, baseInd = r2(baseIndX);
    if (tb === 'fallecimiento') {
      const tope = S.empleados.filter(x => x.estado !== 'baja').length >= 20 ? 15 : 10;
      const meses = Math.min(tope, antig / 365);
      add('postmortem', 'ingreso', 'Prestación post mortem (Art. 85)', `${Q(p6.valor)} × ${(Math.round(meses * 100) / 100).toFixed(2)} meses (un mes por año, hasta ${tope})`, p6.valor * meses, true, { nota: 'Para sus dependientes. Revisa el tope y si el IGSS ya cubre esta prestación.' });
    } else add('indemnizacion', 'ingreso', 'Indemnización (Art. 82)', `(${Q(p6.valor)} + 1/6 aguinaldo ${Q(r2(ag.base / 6))} + 1/6 Bono 14 ${Q(r2(b14.base / 6))}) × ${antig} / 365 días`, baseIndX * antig / 365, INDEM.includes(tb), INDEM.includes(tb) ? null : { nota: `No corresponde por ${txtOp('tipo_baja', tb).toLowerCase()}; inclúyela con el lápiz si se acordó pagarla.` });
    P.novedades.filter(n => n.empleado_id === e.id && n.modo === 'cuotas' && n.desde && (K.TIPOS_NOV[n.tipo] || [])[1] !== 'ingreso').forEach(n => {
      const sd = K.saldoNov(n, K.formaDe(n) === 'planilla' ? fbPer : null);
      if (sd.saldo > 0.004) add('prestamo:' + n.id, 'descuento', `Saldo de ${n.concepto || 'préstamo'}`, `Total ${Q(sd.total)}${sd.descontado ? ` · descontado ${Q(sd.descontado)}` : ''}${sd.abonado ? ` · abonado ${Q(sd.abonado)}` : ''} · queda después de ${mesNombre(fbPer)} (art. 99 del Código de Trabajo: al terminar se hace la liquidación definitiva)`, sd.saldo, true);
    });
    ((reg && reg.extras) || []).forEach(x => R.push({ k: 'extra:' + x.id, tipo: x.tipo, t: x.t, det: x.motivo || 'Agregado a mano', auto: r2(x.m), inclDef: true, incl: true, m: r2(x.m), extra: true, ajuste: { por_nombre: x.por_nombre, cuando: x.cuando } }));
    const ingresos = r2(R.filter(r => r.incl && r.tipo === 'ingreso').reduce((a, r) => a + r.m, 0));
    const descuentos = r2(R.filter(r => r.incl && r.tipo === 'descuento').reduce((a, r) => a + r.m, 0));
    return { fb, tb, fi, renglones: R, ingresos, descuentos, liquido: r2(ingresos - descuentos), antig, tiempo: conHueco ? A.textoDias(antig) + ' (sin contar el tiempo fuera)' : tiempoTxt(fi, fb), bases: { p6, p3, ag, b14, baseInd, aniv } };
  }
  function saldoVac(e, f) { const T = window.RRHHTiempo; if (!T) return 0; const s = T.saldo(e, f); return s ? Math.max(0, s.saldo) : 0; }
  function liqDe(e) {
    const de = X.liq.filter(r => r.empleado_id === e.id && r.estado !== 'anulada');
    const p = e._per, exacta = de.find(r => (p && p.liquidacion_id && r.id === p.liquidacion_id) || r.fecha_baja === e.fecha_baja);
    if (exacta) return exacta;
    const otras = new Set(cerrados(e).map(x => x.fin).filter(f => f !== e.fecha_baja));
    return de.filter(r => r.estado !== 'cerrada' && !otras.has(r.fecha_baja)).sort((a, b) => String(b.creado).localeCompare(String(a.creado)))[0] || null;
  }
  function porLiquidar() {
    const out = [];
    S.empleados.forEach(e0 => cerrados(e0).forEach(p => {
      const e = ctxPer(e0, p), r = liqDe(e);
      if (!r && pagoPrest(p)) return;
      out.push({ e0, e, p, r });
    }));
    return out;
  }

  function finiquitoHTML(e, L, s, opts) {
    const sim = opts.sim, logo = opts.logo;
    const ing = L.renglones.filter(r => r.incl && r.tipo === 'ingreso'), des = L.renglones.filter(r => r.incl && r.tipo === 'descuento');
    const fila = r => `<tr><td><b>${esc(r.t)}</b></td><td>${esc(r.det)}</td><td>${Q(r.m)}</td></tr>`;
    return `<article class="rh-finiquito">
      <header class="f-cabeza">${logo ? `<img class="f-logo" src="${esc(logo)}" alt="${esc(S.emp.nombre)}">` : ''}<div class="f-emp"><b>${esc(S.emp.nombre)}</b><small>NIT ${esc(S.emp.nit || '—')}${S.emp.patronal_igss ? ' · Patronal IGSS ' + esc(S.emp.patronal_igss) : ''}</small><small>${esc(S.emp.direccion || '')}</small></div>
        <div class="f-tit"><span>${sim ? 'Simulación de liquidación' : 'Liquidación y finiquito'}</span><small>${sim ? 'Cálculo de prueba, no es un finiquito' : 'Prestaciones laborales'}</small></div></header>
      <div class="f-datos">
        <div><small>Trabajador</small><b>${esc(s.nombre)}</b></div><div><small>DPI</small><b>${esc(s.dpi || '—')}</b></div><div><small>Código</small><b>${esc(s.codigo || '—')}</b></div>
        <div><small>Puesto</small><b>${esc(s.puesto || '—')}</b></div><div><small>Departamento</small><b>${esc(s.departamento || '—')}</b></div><div><small>Afiliación IGSS</small><b>${esc(s.afiliacion || '—')}</b></div>
        <div><small>Fecha de ingreso</small><b>${fecha(L.fi)}</b></div><div><small>Fecha de salida</small><b>${fecha(L.fb)}</b></div><div><small>Tiempo laborado</small><b>${esc(L.tiempo)}</b></div>
        <div class="f-ancho"><small>Motivo de la salida</small><b>${esc(txtOp('tipo_baja', L.tb))}</b></div>
      </div>
      <div class="f-bases"><div><small>Promedio de 6 meses</small><b>${Q(L.bases.p6.valor)}</b></div><div><small>Promedio de 3 meses</small><b>${Q(L.bases.p3.valor)}</b></div><div><small>Base del aguinaldo</small><b>${Q(L.bases.ag.base)}</b></div><div><small>Base del Bono 14</small><b>${Q(L.bases.b14.base)}</b></div></div>
      <table class="f-tabla"><thead><tr><th>Concepto</th><th>Cálculo</th><th>Quetzales</th></tr></thead>
        <tbody>${ing.map(fila).join('')}<tr class="f-sub"><td colspan="2">Total de prestaciones</td><td>${Q(L.ingresos)}</td></tr>
        ${des.length ? des.map(r => `<tr class="f-neg"><td><b>${esc(r.t)}</b></td><td>${esc(r.det)}</td><td>− ${Q(r.m)}</td></tr>`).join('') + `<tr class="f-sub"><td colspan="2">Total de descuentos</td><td>− ${Q(L.descuentos)}</td></tr>` : ''}</tbody>
        <tfoot><tr><td colspan="2">Líquido a recibir</td><td>${Q(L.liquido)}</td></tr></tfoot></table>
      <p class="f-letras">Son: ${esc(letras(L.liquido))}.</p>
      ${sim ? '' : `<div class="f-texto"><p>Yo, <b>${esc(s.nombre)}</b>, con DPI número ${esc(s.dpi || '______________')}, hago constar que recibí de <b>${esc(S.emp.nombre)}</b> la cantidad de <b>${Q(L.liquido)}</b> (${esc(letras(L.liquido))}) por el pago de las prestaciones laborales detalladas en este documento, que me corresponden por la relación de trabajo que tuve con la empresa del ${esc(fechaLarga(L.fi))} al ${esc(fechaLarga(L.fb))}.</p><p>Con este pago otorgo a la empresa el finiquito por los conceptos aquí detallados.</p></div>
      <p class="f-lugar">Lugar y fecha: ______________________________________________</p>
      <div class="f-firmas"><div><span class="f-linea"></span><b>${esc(s.nombre)}</b><small>DPI ${esc(s.dpi || '—')}</small></div><div class="f-huella"><span></span><small>Huella</small></div><div><span class="f-linea"></span><b>Por ${esc(S.emp.comercial || S.emp.nombre)}</b><small>Nombre y cargo</small></div></div>`}
      <footer class="f-pie">${esc(C.nombre)} · ${esc(C.firma)}${sim ? ' · Simulación: no tiene valor de finiquito' : opts.cerrada ? '' : ' · Liquidación sin cerrar: las cifras pueden cambiar'}</footer>
    </article>`;
  }

  function pantallaLiquidacion(partes) {
    const e0 = S.empleados.find(x => x.id === partes[3]);
    if (!e0) return `<div class="m-tarjeta m-vacio rh-vacio"><span class="m-logo" aria-hidden="true"></span><b>No se encontró</b><span>Esa persona no está en esta empresa.</span></div>`;
    if (!e0.fecha_ingreso) return `<div class="m-tarjeta m-vacio rh-vacio"><span class="m-logo" aria-hidden="true"></span><b>Falta la fecha de ingreso</b><span>Llénala en la ficha de ${esc(nombreDe(e0))} para calcular su liquidación.</span><a class="m-btn m-btn-secundario" href="#/e/${encodeURIComponent(S.eid)}/empleado/${encodeURIComponent(e0.id)}" title="Abrir su ficha">Ir a la ficha</a></div>`;
    const cs = cerrados(e0), perSel = partes[4] ? cs.find(p => p.fin === partes[4]) : (e0.estado === 'baja' ? cs[cs.length - 1] : null);
    const sim = !perSel;
    if (sim && (!X.sim || X.sim.id !== e0.id)) X.sim = { id: e0.id, fecha: hoyISO(), tipo: 'despido_injustificado', vac: null };
    const e = sim ? { ...e0, estado: 'baja', fecha_baja: X.sim.fecha, tipo_baja: X.sim.tipo } : ctxPer(e0, perSel);
    const reg = sim ? { ajustes: {}, extras: [], vac_anteriores: X.sim.vac } : liqDe(e);
    const cerrada = reg && reg.estado === 'cerrada' && reg.calc;
    const L = cerrada ? reg.calc : liquidar(e, reg);
    const s = cerrada && reg.snap ? reg.snap : snapDe(e);
    const editable = !sim && reg && reg.estado !== 'cerrada' && A.puedeTrabajar();
    const eid = encodeURIComponent(S.eid);
    luego(() => {
      document.getElementById('volverFicha').onclick = () => ir(`#/e/${eid}/empleado/${encodeURIComponent(e0.id)}`);
      document.getElementById('verFiniquito').onclick = async () => { const h = finiquitoHTML(e, L, s, { sim, logo: await logoUrl(), cerrada }); ventana({ titulo: sim ? 'Simulación' : 'Finiquito', ancho: 860, cuerpo: `<div class="rh-boleta-vista">${h}</div>`, botones: [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime en hoja carta', accion: () => { imprimirDoc(h); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] }); };
      if (sim) {
        const f = document.getElementById('simFecha'), t = document.getElementById('simTipo'), v = document.getElementById('simVac');
        f.onchange = () => { if (f.value) { X.sim.fecha = f.value; pintar(false); } };
        t.onchange = () => { X.sim.tipo = t.value; pintar(false); };
        v.onchange = () => { X.sim.vac = v.value.trim() === '' ? null : Math.max(0, Number(v.value.replace(',', '.')) || 0); pintar(false); };
        return;
      }
      const pr = document.getElementById('prepararLiq'); if (pr) pr.onclick = async () => { try { await D.guardar('liquidaciones', { empresa_id: S.eid, empleado_id: e0.id, fecha_baja: e.fecha_baja, tipo_baja: e.tipo_baja, estado: 'preparacion', ajustes: {}, extras: [] }); aviso('Liquidación preparada.', 'exito'); } catch (err) { falla(err); } };
      if (reg) enlazarFlujo('liquidaciones', reg, () => aprobarLiq(e0, e, reg), async () => { if (await confirmar('Se borra esta liquidación en preparación con sus cambios a mano. Se puede preparar de nuevo.', { si: 'Quitar liquidación', peligro: true })) { await D.borrar('liquidaciones', reg.id).catch(falla); aviso('Liquidación quitada.', 'exito'); } });
      document.querySelectorAll('[data-renglon]').forEach(b => { b.onclick = () => editarRenglon(e, reg, L.renglones.find(r => r.k === b.dataset.renglon)); });
      const ag = document.getElementById('agregarRenglon'); if (ag) ag.onclick = () => editarExtra(e, reg, null);
    });
    const estadoLiq = !sim && reg ? `<span class="m-estado ${ESTADO_LIQ[reg.estado][1]}">${ESTADO_LIQ[reg.estado][0]}</span>` : '<span class="m-estado rh-sin">Sin preparar</span>';
    const acc = [];
    if (!sim && reg) acc.push(...botonesFlujo(reg));
    acc.push(btn('verFiniquito', sim ? 'Ver simulación' : 'Finiquito', 'finiquito', 'm-btn-secundario rh-salida', sim ? 'Ver e imprimir este cálculo de prueba' : 'Ver e imprimir el finiquito en hoja carta para firmar'));
    if (!sim && reg && reg.estado === 'preparacion') acc.push(btn('fQuitar', 'Quitar', 'basura', 'm-btn-fantasma', 'Borra esta liquidación para prepararla de nuevo'));
    if (!sim && !reg && A.puedeTrabajar()) acc.unshift(btn('prepararLiq', 'Preparar liquidación', 'planilla', 'm-btn-primario', 'La guarda para poder cambiar renglones, enviarla a aprobar y cerrarla'));
    const avisos = [];
    if (!sim && cs.length > 1) avisos.push(`Es la liquidación del período del ${fecha(perSel.inicio)} al ${fecha(perSel.fin)}. ${nombreDe(e0)} tiene ${cs.length + (A.periodosDe(e0).some(p => !p.fin) ? 1 : 0)} períodos en la empresa; el tiempo fuera no cuenta.`);
    if (!sim && reg && !cerrada && reg.fecha_baja && reg.fecha_baja !== e.fecha_baja) avisos.push(`La fecha de baja de la ficha cambió (era el ${fecha(reg.fecha_baja)}); se calcula con la de la ficha.`);
    if (L.bases.p6.sinMeses) avisos.push('No tiene 6 meses completos: los promedios usan los meses que hay o su salario de la ficha.');
    L.renglones.filter(r => r.ajuste && !r.extra).forEach(r => avisos.push(`«${esc(r.t)}» se cambió a mano (calculado ${Q(r.auto)}${r.inclDef ? '' : ', no se pagaba'})${r.ajuste.motivo ? ': ' + esc(r.ajuste.motivo) : ''}.`));
    if (L.liquido < 0) avisos.push(`El líquido sale negativo (${Q(L.liquido)}).`);
    const filaR = r => `<li class="rh-renglon${r.incl ? '' : ' fuera'}">
        <span class="rh-fila-txt"><b>${esc(r.t)}</b>${r.incl ? '' : '<span class="m-estado rh-sin rh-chip-renglon">No se paga</span>'}<small>${esc(r.det)}${r.nota ? `<em class="rh-nota-renglon">${esc(r.nota)}</em>` : ''}</small></span>
        <span class="rh-nov-monto m-cifra ${r.tipo === 'ingreso' ? '' : 'menos'}">${r.tipo === 'descuento' ? '− ' : ''}${Q(r.m)}${r.ajuste && !r.extra ? '<small>a mano</small>' : r.extra ? '<small>agregado</small>' : ''}</span>
        ${editable ? `<button type="button" class="m-icono-btn" data-renglon="${esc(r.k)}" title="Cambiar «${esc(r.t)}»: monto, si se paga y el motivo" aria-label="Cambiar">${svg('lapiz')}</button>` : ''}
      </li>`;
    const ing = L.renglones.filter(r => r.tipo === 'ingreso'), des = L.renglones.filter(r => r.tipo === 'descuento');
    const tituloSec = sim ? 'Simular liquidación' : 'Liquidación';
    return `<div class="rh-migas"><button type="button" class="m-btn m-btn-fantasma m-btn-sm" id="volverFicha" title="Volver a la ficha de ${esc(nombreDe(e0))}">${svg('atras')}<span>${esc(nombreDe(e0))}</span></button></div>
      ${encabezado(esc(S.emp.nombre), tituloSec, `${esc(nombreDe(e0))} · ${esc(catNombre('puesto_id', e0.puesto_id) || 'Sin puesto')} · ${sim ? 'entró el ' + fecha(e0.fecha_ingreso) : 'período del ' + fecha(perSel.inicio) + ' al ' + fecha(perSel.fin)}`)}
      ${sim ? `<div class="m-tarjeta rh-simula"><p class="rh-txt"><b>Simulación:</b> ${esc(nombreDe(e0))} sigue trabajando en la empresa. Calcula cuánto le tocaría si saliera en esta fecha; no se guarda nada.</p><div class="rh-form">
          <div class="m-campo"><label for="simFecha">Fecha de salida</label><input class="m-entrada" type="date" id="simFecha" value="${esc(X.sim.fecha)}"></div>
          ${campoHTML({ k: 'simTipo', l: 'Motivo de la salida', tipo: 'select', op: A.OP.tipo_baja }, X.sim.tipo).replace('name="simTipo"', 'name="simTipo"').replace('id="c_simTipo"', 'id="simTipo"').replace('for="c_simTipo"', 'for="simTipo"')}
          <div class="m-campo"><label for="simVac">Días de vacaciones de años anteriores</label><input class="m-entrada m-num" id="simVac" inputmode="decimal" value="${X.sim.vac == null ? '' : X.sim.vac}" placeholder="Según su saldo"><span class="m-ayuda">Vacío: los del saldo de Vacaciones</span></div>
        </div></div>` : ''}
      <div class="m-tarjeta rh-estado-planilla ${!sim && reg ? reg.estado : ''}"><div class="rh-estado-txt">${sim ? '<span class="m-estado en-proceso">Simulación</span>' : estadoLiq}<span class="m-texto-suave">${sim ? 'Cambia la fecha o el motivo y el cálculo se actualiza.' : reg ? estadoTexto(reg) : 'Se ve el cálculo; prepárala para cambiar renglones y aprobarla.'}</span></div><div class="rh-botones">${acc.join('')}</div></div>
      <div class="m-kpis rh-kpis-3">${kpi('Prestaciones', Q(L.ingresos), `${esc(txtOp('tipo_baja', L.tb))} el ${fecha(L.fb)}`)}${kpi('Descuentos', Q(L.descuentos), des.filter(r => r.incl).length ? 'préstamos y otros' : 'sin descuentos')}${kpi('Líquido a pagar', Q(L.liquido), 'tiempo laborado: ' + esc(L.tiempo))}</div>
      ${avisos.length ? `<div class="m-tarjeta rh-avisos-planilla"><h2 class="m-seccion-titulo">${avisos.length === 1 ? 'Un aviso' : avisos.length + ' avisos'} <small class="m-texto-suave">· no detienen la liquidación</small></h2><ul>${avisos.map(a => `<li>${svg('aviso')}<span>${a}</span></li>`).join('')}</ul></div>` : ''}
      <div class="rh-rejilla-2 rh-rejilla-liq">
        <section class="m-tarjeta"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Lo que se le paga</h2>${editable ? btn('agregarRenglon', 'Agregar renglón', 'mas', 'm-btn-secundario m-btn-sm', 'Un pago o un descuento que no está en la lista') : ''}</div>
          <ul class="rh-filas rh-renglones">${ing.map(filaR).join('')}</ul>
          ${des.length ? `<h3 class="m-seccion-titulo rh-sub-liq">Descuentos</h3><ul class="rh-filas rh-renglones">${des.map(filaR).join('')}</ul>` : ''}
          <div class="rh-liq-total"><span>Líquido a pagar</span><b class="m-cifra">${Q(L.liquido)}</b></div>
          <p class="m-ayuda">${esc(letras(L.liquido))}.</p>
        </section>
        <section class="m-tarjeta"><h2 class="m-seccion-titulo">De dónde salen las bases</h2>
          <dl class="rh-datos"><div><dt>Promedio de 6 meses</dt><dd class="m-cifra">${Q(L.bases.p6.valor)}</dd></div><div><dt>Promedio de 3 meses</dt><dd class="m-cifra">${Q(L.bases.p3.valor)}</dd></div><div><dt>Base del aguinaldo</dt><dd class="m-cifra">${Q(L.bases.ag.base)}</dd></div><div><dt>Base del Bono 14</dt><dd class="m-cifra">${Q(L.bases.b14.base)}</dd></div><div class="rh-ancho"><dt>Base de la indemnización</dt><dd class="m-cifra">${Q(L.bases.baseInd)} <small class="m-texto-suave">(6 meses + 1/6 aguinaldo + 1/6 Bono 14)</small></dd></div></dl>
          <details class="rh-bases-det"><summary title="Mes por mes">Últimos 6 meses (indemnización)</summary>${tablaMeses(L.bases.p6, 'afecto', 'Devengado')}</details>
          <details class="rh-bases-det"><summary title="Mes por mes">Últimos 3 meses (vacaciones)</summary>${tablaMeses(L.bases.p3, 'afecto', 'Devengado')}</details>
          <details class="rh-bases-det"><summary title="Mes por mes">Período del aguinaldo</summary>${tablaMeses({ valor: L.bases.ag.base, meses: L.bases.ag.meses || [], sinMeses: L.bases.ag.sinMeses }, 'ordinario', 'Ordinario')}</details>
          <details class="rh-bases-det"><summary title="Mes por mes">Período del Bono 14</summary>${tablaMeses({ valor: L.bases.b14.base, meses: L.bases.b14.meses || [], sinMeses: L.bases.b14.sinMeses }, 'ordinario', 'Ordinario')}</details>
          <p class="m-ayuda">Devengado: salario, horas extra y bonos que cotizan al IGSS. Ordinario: lo mismo sin horas extra. La bonificación incentivo no entra en ninguna base.</p>
        </section>
      </div>
      ${!sim && reg ? historiaHTML(reg, 'Historia de esta liquidación') : ''}`;
  }
  function guardarLiq(e0, reg, cambios) { return D.guardar('liquidaciones', { id: reg.id, empresa_id: reg.empresa_id, fecha_baja: e0.fecha_baja, tipo_baja: e0.tipo_baja, ...cambios }); }
  function editarRenglon(e0, reg, r) {
    if (!r) return;
    if (r.extra) { editarExtra(e0, reg, (reg.extras || []).find(x => 'extra:' + x.id === r.k)); return; }
    const vac = r.k === 'vacaciones';
    const v = ventana({
      titulo: r.t, sub: esc(r.det), ancho: 560,
      cuerpo: `<div class="rh-form rh-form-1">
        <div class="m-campo rh-campo-check"><label class="rh-check"><input type="checkbox" id="rIncl" ${r.incl ? 'checked' : ''}><span>${r.tipo === 'descuento' ? 'Se descuenta en esta liquidación' : 'Se paga en esta liquidación'}</span></label></div>
        ${vac ? campoHTML({ k: 'rVac', l: 'Días de vacaciones de años anteriores sin gozar', ayuda: 'Vacío: los del saldo de Vacaciones. Se suman a los proporcionales y el monto se recalcula' }, reg.vac_anteriores == null ? '' : reg.vac_anteriores) : ''}
        ${campoHTML({ k: 'rM', l: 'Monto', tipo: 'dinero', ayuda: `Calculado: ${Q(r.auto)}${vac ? ' (cámbialo solo si no quieres el cálculo)' : ''}` }, r.m)}
        ${campoHTML({ k: 'rMot', l: 'Motivo del cambio', tipo: 'area' }, r.ajuste ? r.ajuste.motivo || '' : '')}
      </div>`,
      botones: [{ txt: 'Cancelar' }, ...(r.ajuste ? [{ txt: 'Volver al calculado', titulo: 'Quita el cambio a mano', accion: async () => { const a = { ...(reg.ajustes || {}) }; delete a[r.k]; await guardarLiq(e0, reg, { ajustes: a }); aviso('Vuelve a lo calculado.', 'exito', 2500); } }] : []), { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        const f = leerForm(v.cuerpo, [{ k: 'rM', tipo: 'dinero' }, { k: 'rMot' }, ...(vac ? [{ k: 'rVac' }] : [])]);
        const incl = v.cuerpo.querySelector('#rIncl').checked;
        if (f.rM === '' || isNaN(Number(f.rM))) { aviso('Escribe el monto.', 'aviso'); return false; }
        const cambios = {};
        if (vac) { const t = String(f.rVac == null ? '' : f.rVac).trim(); const n = t === '' ? null : Math.max(0, Number(t.replace(',', '.')) || 0); if (n !== (reg.vac_anteriores == null || reg.vac_anteriores === '' ? null : Number(reg.vac_anteriores))) cambios.vac_anteriores = n; }
        const m = r2(f.rM), mCambio = m !== r.m, a = { ...(reg.ajustes || {}) };
        if (mCambio || incl !== r.incl || (f.rMot || '') !== ((r.ajuste && r.ajuste.motivo) || '')) {
          const nuevo = { incl, motivo: f.rMot, por_nombre: S.yo.nombre, cuando: new Date().toISOString() };
          if (mCambio || (r.ajuste && r.ajuste.m != null && !cambios.vac_anteriores)) nuevo.m = m;
          if (nuevo.incl === r.inclDef && nuevo.m == null && !nuevo.motivo) delete a[r.k]; else a[r.k] = nuevo;
          cambios.ajustes = a;
        }
        if (!Object.keys(cambios).length) return;
        await guardarLiq(e0, reg, cambios);
        aviso('Guardado.', 'exito', 2000);
      } }]
    });
  }
  function editarExtra(e0, reg, x) {
    const v = ventana({
      titulo: x ? 'Cambiar renglón' : 'Agregar renglón', sub: 'Un pago o un descuento que no calcula el sistema. Queda anotado quién lo agregó.', ancho: 560,
      cuerpo: `<div class="rh-form">${campoHTML({ k: 'xTipo', l: 'Tipo', tipo: 'select', op: [['ingreso', 'Pago a favor del trabajador'], ['descuento', 'Descuento']], req: 1 }, x ? x.tipo : 'ingreso')}${campoHTML({ k: 'xM', l: 'Monto', tipo: 'dinero', req: 1 }, x ? x.m : '')}${campoHTML({ k: 'xT', l: 'Concepto', req: 1, ancho: 1, ph: 'Ej. Bono por cierre de proyecto' }, x ? x.t : '')}${campoHTML({ k: 'xMot', l: 'Detalle o motivo', tipo: 'area', ancho: 1 }, x ? x.motivo || '' : '')}</div>`,
      botones: [{ txt: 'Cancelar' }, ...(x ? [{ txt: 'Quitar', clase: 'm-btn-fantasma', ico: 'basura', titulo: 'Quita este renglón', accion: async () => { await guardarLiq(e0, reg, { extras: (reg.extras || []).filter(y => y.id !== x.id) }); aviso('Renglón quitado.', 'exito', 2000); } }] : []), { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        const f = leerForm(v.cuerpo, [{ k: 'xTipo' }, { k: 'xM', tipo: 'dinero' }, { k: 'xT' }, { k: 'xMot' }]);
        if (!f.xT) { aviso('Escribe el concepto.', 'aviso'); return false; }
        if (!(Number(f.xM) > 0)) { aviso('Escribe un monto mayor que cero.', 'aviso'); return false; }
        const fila = { id: x ? x.id : 'x' + Date.now().toString(36), tipo: f.xTipo || 'ingreso', t: f.xT, m: r2(f.xM), motivo: f.xMot, por_nombre: S.yo.nombre, cuando: new Date().toISOString() };
        const lista = (reg.extras || []).filter(y => !x || y.id !== x.id);
        lista.push(fila);
        await guardarLiq(e0, reg, { extras: lista });
        aviso('Guardado.', 'exito', 2000);
      } }]
    });
  }
  function aprobarLiq(e0, e, reg) {
    const L = liquidar(e, reg);
    const ind = L.renglones.find(r => r.k === 'indemnizacion'), conInd = !!(ind && ind.incl && ind.m > 0);
    ventana({
      titulo: 'Aprobar y cerrar', sub: esc(nombreDe(e0) + ' · ' + txtOp('tipo_baja', e.tipo_baja)), ancho: 520,
      cuerpo: `<dl class="rh-datos rh-resumen-aprobar"><div><dt>Prestaciones</dt><dd class="m-cifra">${Q(L.ingresos)}</dd></div><div><dt>Descuentos</dt><dd class="m-cifra">${Q(L.descuentos)}</dd></div><div><dt>Líquido</dt><dd class="m-cifra"><b>${Q(L.liquido)}</b></dd></div></dl><p class="rh-txt m-texto-suave">Al cerrarla se guardan las cifras de hoy y el finiquito sale con ellas. Para corregirla hay que reabrirla con un motivo.</p>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Aprobar y cerrar', clase: 'm-btn-primario', ico: 'alta', accion: async () => { await D.guardar('liquidaciones', { id: reg.id, empresa_id: reg.empresa_id, estado: 'cerrada', fecha_baja: e.fecha_baja, tipo_baja: e.tipo_baja, calc: L, snap: snapDe(e0), liquido: L.liquido }); try { await A.marcarLiquidado({ ...e0, fecha_baja: e.fecha_baja }, reg.id, conInd); } catch (err) { aviso('La liquidación quedó cerrada, pero no se pudo anotar en el período: ' + (err.message || err), 'aviso', 6000); } aviso('Liquidación aprobada y cerrada. El finiquito está listo para firmar.', 'exito', 5000); } }]
    });
  }

  function pantallaLiquidaciones() {
    const q = sinTildes(X.liqQ);
    const bajas = porLiquidar().map(x => { let liq = null; try { liq = x.r && x.r.estado === 'cerrada' && x.r.calc ? x.r.calc.liquido : liquidar(x.e, x.r).liquido; } catch (err) { liq = null; } return { ...x, liq }; }).sort((a, b) => String(b.e.fecha_baja).localeCompare(String(a.e.fecha_baja)));
    const vis = bajas.filter(x => (X.liqVista === 'todas' || !x.r || x.r.estado !== 'cerrada') && (!q || sinTildes(nombreDe(x.e) + ' ' + (x.e.codigo || '')).includes(q)));
    const eid = encodeURIComponent(S.eid);
    luego(() => {
      document.querySelectorAll('[data-lvista]').forEach(b => { b.onclick = () => { X.liqVista = b.dataset.lvista; pintar(false); }; });
      document.querySelectorAll('[data-liq]').forEach(b => { b.onclick = () => ir(`#/e/${eid}/liquidacion/${encodeURIComponent(b.dataset.liq)}/${encodeURIComponent(b.dataset.fin)}`); });
      const bq = document.getElementById('buscarLiq'); if (bq) bq.oninput = () => { X.liqQ = bq.value; const pos = bq.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarLiq'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      document.getElementById('simular').onclick = elegirSimulacion;
    });
    const estadoChip = r => r ? `<span class="m-estado ${ESTADO_LIQ[r.estado][1]}">${ESTADO_LIQ[r.estado][0]}</span>` : '<span class="m-estado rh-sin">Sin preparar</span>';
    return encabezado(esc(S.emp.nombre), 'Liquidaciones', 'Las prestaciones de quien sale de la empresa y su finiquito para firmar. Se dan de baja desde la ficha de cada persona.', btn('simular', 'Simular liquidación', 'finiquito', 'm-btn-secundario', 'Calcula cuánto le tocaría a alguien activo si saliera en una fecha, sin guardar nada')) +
      `<div class="m-tarjeta rh-barra-planilla"><div class="rh-chips"><button type="button" class="m-chip" data-lvista="pendientes" aria-pressed="${X.liqVista === 'pendientes'}" title="Las que faltan de preparar o de cerrar">Pendientes</button><button type="button" class="m-chip" data-lvista="todas" aria-pressed="${X.liqVista === 'todas'}" title="Todas las personas de baja">Todas</button></div></div>
      <div class="m-tarjeta rh-lista">
        ${bajas.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarLiq" type="search" placeholder="Buscar por nombre o código" value="${esc(X.liqQ)}" aria-label="Buscar"></div>` : ''}
        ${vis.length ? `<ul class="rh-filas">${vis.map(x => `<li><button type="button" class="rh-fila-btn" data-liq="${esc(x.e.id)}" data-fin="${esc(x.p.fin)}" title="Abrir la liquidación de ${esc(nombreDe(x.e))}">
          <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(x.e)))}</span>
          <span class="rh-fila-txt"><b>${esc(nombreDe(x.e))}</b><small>${esc(txtOp('tipo_baja', x.e.tipo_baja))} el ${fecha(x.e.fecha_baja)}${x.e0.estado !== 'baja' ? ' · ya volvió a trabajar' : ''} · ${esc(catNombre('puesto_id', x.e.puesto_id) || 'Sin puesto')}</small></span>
          ${estadoChip(x.r)}
          <span class="rh-nov-monto m-cifra">${x.liq == null ? '—' : Q(x.liq)}<small>líquido</small></span></button></li>`).join('')}</ul>` : `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>${bajas.length ? 'No hay pendientes' : 'Nadie ha salido de la empresa'}</b><span>${bajas.length ? 'Toca «Todas» para ver las cerradas.' : 'Cuando des de baja a alguien desde su ficha, su liquidación aparece aquí.'}</span></div>`}
      </div>`;
  }
  function elegirSimulacion() {
    const gente = S.empleados.filter(e => e.estado !== 'baja').sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    const v = ventana({
      titulo: 'Simular liquidación', sub: 'Elige a la persona. Después cambias la fecha y el motivo; no se guarda nada.', ancho: 520,
      cuerpo: `<div class="rh-form rh-form-1"><div class="m-campo"><label for="simPersona">Persona</label>${window.RRHHBuscador.persona(gente, 'simPersona', '')}</div></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Simular', clase: 'm-btn-primario', ico: 'finiquito', accion: () => {
        const idP = v.cuerpo.querySelector('#simPersona').value;
        const e = gente.find(x => x.id === idP) || null;
        if (!e) { aviso('Elige a la persona de la lista.', 'aviso'); return false; }
        X.sim = null;
        ir(`#/e/${encodeURIComponent(S.eid)}/liquidacion/${encodeURIComponent(e.id)}`);
      } }]
    });
  }

  function pasivoDe(e, corte) {
    const ag = prestacion(e, 'aguinaldo', periodoQueContiene('aguinaldo', corte), corte);
    const b14 = prestacion(e, 'bono14', periodoQueContiene('bono14', corte), corte);
    const [s1, s2] = ultimosMeses(corte, 6), [v1, v2] = ultimosMeses(corte, 3);
    const p6 = promedio(e, s1, s2, 'afecto'), p3 = promedio(e, v1, v2, 'afecto');
    const ps = persHasta(e, corte), fiVac = inicioDesde(ps, pagoPrest) || e.fecha_ingreso, fi = inicioDesde(ps, p => p.liquidado) || e.fecha_ingreso;
    const aniv = ultimoAniv(fiVac, corte), dSaldo = saldoVac(e, corte), dVacE = 15 * diasEn(ps, aniv, corte) / 365 + dSaldo, dVac = Math.round(dVacE * 100) / 100;
    const vac = r2(p3.valor / 30 * dVacE);
    const antig = diasEn(ps, fi, corte), tiempo = ps.filter(p => p.inicio >= fi).length > 1 ? A.textoDias(antig) : tiempoTxt(fi, corte);
    const baseIndX = p6.valor + ag.base / 6 + b14.base / 6, baseInd = r2(baseIndX);
    const ind = r2(baseIndX * antig / 365);
    const prov = { ag: r2(ag.base / 12), b14: r2(b14.base / 12), vac: r2(p3.valor / 30 * 15 / 12), ind: r2(baseIndX / 12) };
    prov.total = r2(prov.ag + prov.b14 + prov.vac + prov.ind);
    return { e, ag, b14, vac, dVac, dSaldo, aniv, ind, baseInd, antig, tiempo, fi, p6, p3, total: r2(ag.monto + b14.monto + vac + ind), prov };
  }
  function pantallaPasivo() {
    if (!X.corte) X.corte = hoyISO();
    const corte = X.corte;
    const todos = S.empleados.filter(e => contratado(e, corte)).map(e => pasivoDe(e, corte)).sort((a, b) => nombreDe(a.e).localeCompare(nombreDe(b.e), 'es'));
    const q = sinTildes(X.pasQ);
    const vis = todos.filter(x => !q || sinTildes(nombreDe(x.e) + ' ' + (x.e.codigo || '')).includes(q));
    const T = { ag: 0, b14: 0, vac: 0, ind: 0, total: 0, pag: 0, pb14: 0, pvac: 0, pind: 0, ptotal: 0 };
    todos.forEach(x => { T.ag = r2(T.ag + x.ag.monto); T.b14 = r2(T.b14 + x.b14.monto); T.vac = r2(T.vac + x.vac); T.ind = r2(T.ind + x.ind); T.total = r2(T.total + x.total); T.pag = r2(T.pag + x.prov.ag); T.pb14 = r2(T.pb14 + x.prov.b14); T.pvac = r2(T.pvac + x.prov.vac); T.pind = r2(T.pind + x.prov.ind); T.ptotal = r2(T.ptotal + x.prov.total); });
    luego(() => {
      const c = document.getElementById('corte'); c.onchange = () => { if (c.value) { X.corte = c.value; pintar(false); } };
      const h = document.getElementById('corteHoy'); if (h) h.onclick = () => { X.corte = hoyISO(); pintar(false); };
      document.getElementById('excelPasivo').onclick = () => excelPasivo(todos, corte, T);
      document.querySelectorAll('[data-pas]').forEach(b => { b.onclick = () => detallePasivo(todos.find(x => x.e.id === b.dataset.pas), corte); });
      const bq = document.getElementById('buscarPas'); if (bq) bq.oninput = () => { X.pasQ = bq.value; const pos = bq.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarPas'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
    });
    return encabezado(esc(S.emp.nombre), 'Prestaciones a la fecha', 'Lo que la empresa va debiendo a la fecha de corte por aguinaldo, Bono 14, vacaciones e indemnización, y cuánto conviene apartar cada mes.', btn('excelPasivo', 'Excel', 'excel', 'm-btn-secundario rh-salida', 'Baja el detalle por persona en Excel')) +
      `<div class="m-tarjeta rh-barra-planilla"><div class="m-campo rh-corte"><label for="corte">Fecha de corte</label><input class="m-entrada" type="date" id="corte" value="${esc(corte)}"></div>${corte !== hoyISO() ? `<button type="button" class="m-chip-accion" id="corteHoy" title="Volver a la fecha de hoy">Hoy</button>` : ''}<span class="m-texto-suave">${todos.length} ${todos.length === 1 ? 'persona activa' : 'personas activas'} al ${fecha(corte)}</span></div>
      <div class="m-kpis rh-kpis-5">${kpi('Aguinaldo', Q(T.ag), 'desde el 1 de diciembre')}${kpi('Bono 14', Q(T.b14), 'desde el 1 de julio')}${kpi('Vacaciones', Q(T.vac), 'saldo y año en curso')}${kpi('Indemnización', Q(T.ind), 'si todos salieran hoy sin causa')}${kpi('Total', Q(T.total), 'pasivo laboral')}</div>
      <div class="m-tarjeta rh-patronal"><span><small>Apartar cada mes · aguinaldo</small><b class="m-cifra">${Q(T.pag)}</b></span><span><small>Bono 14</small><b class="m-cifra">${Q(T.pb14)}</b></span><span><small>Vacaciones</small><b class="m-cifra">${Q(T.pvac)}</b></span><span><small>Indemnización</small><b class="m-cifra">${Q(T.pind)}</b></span><span><small>Total al mes</small><b class="m-cifra">${Q(T.ptotal)}</b></span></div>
      <div class="m-tarjeta rh-nota">${svg('aviso')}<span>Vacaciones: el saldo de años cumplidos que muestra «Vacaciones y permisos» más lo proporcional del año en curso. Indemnización: es lo que tocaría si la persona saliera hoy por despido sin causa; es un pasivo posible, no una deuda segura.</span></div>
      <div class="m-tarjeta rh-lista">
        ${todos.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarPas" type="search" placeholder="Buscar por nombre o código" value="${esc(X.pasQ)}" aria-label="Buscar"></div>` : ''}
        <ul class="rh-planilla">${vis.map(x => `<li class="rh-pl-fila"><button type="button" class="rh-pl-abrir rh-pas-abrir" data-pas="${esc(x.e.id)}" title="Ver el detalle de ${esc(nombreDe(x.e))}">
          <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(x.e)))}</span>
          <span class="rh-empleado-nombre"><b>${esc(nombreDe(x.e))}</b><small>${esc(x.tiempo)}</small></span>
          <span class="rh-col rh-num rh-pas-c"><small>Aguinaldo</small>${Q(x.ag.monto)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Bono 14</small>${Q(x.b14.monto)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Vacaciones</small>${Q(x.vac)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Indemnización</small>${Q(x.ind)}</span>
          <span class="rh-col rh-num rh-col-liq"><small>Total</small><b>${Q(x.total)}</b></span>
        </button></li>`).join('')}</ul>
        ${vis.length ? '' : '<div class="m-vacio"><b>Nadie coincide</b><span>Prueba con otra parte del nombre.</span></div>'}
      </div>`;
  }
  function detallePasivo(x, corte) {
    if (!x) return;
    ventana({
      titulo: nombreDe(x.e), sub: esc(`Al ${fecha(corte)} · ${x.tiempo} en la empresa`), ancho: 680,
      cuerpo: `<table class="rh-desglose"><tbody>
        <tr><td><b>Aguinaldo</b><br><small class="m-texto-suave">${Q(x.ag.base)} × ${x.ag.dias} / 365 días (desde el ${fecha(x.ag.desde)})</small></td><td class="m-cifra">${Q(x.ag.monto)}</td></tr>
        <tr><td><b>Bono 14</b><br><small class="m-texto-suave">${Q(x.b14.base)} × ${x.b14.dias} / 365 días (desde el ${fecha(x.b14.desde)})</small></td><td class="m-cifra">${Q(x.b14.monto)}</td></tr>
        <tr><td><b>Vacaciones</b><br><small class="m-texto-suave">${nDias(x.dVac)} (${x.dSaldo ? nDias(x.dSaldo) + ' de saldo + ' : ''}lo proporcional desde el ${fecha(x.aniv)}) × ${Q(r2(x.p3.valor / 30))} diario</small></td><td class="m-cifra">${Q(x.vac)}</td></tr>
        <tr><td><b>Indemnización</b><br><small class="m-texto-suave">${Q(x.baseInd)} × ${x.antig} / 365 días</small></td><td class="m-cifra">${Q(x.ind)}</td></tr>
        <tr class="tot"><td>Total a la fecha</td><td class="m-cifra">${Q(x.total)}</td></tr>
        <tr class="sub"><td>Apartar cada mes</td><td class="m-cifra">${Q(x.prov.total)}</td></tr>
      </tbody></table>`,
      botones: [{ txt: 'Cerrar', clase: 'm-btn-primario' }]
    });
  }
  async function excelPasivo(todos, corte, T) {
    try {
      const XL = await A.cargarXLSX();
      const hoja = todos.map((x, i) => ({ 'No.': i + 1, 'Código': x.e.codigo || '', 'Nombre': nombreDe(x.e), 'Fecha de ingreso': fecha(x.e.fecha_ingreso), 'Antigüedad desde': fecha(x.fi), 'Días laborados': x.antig, 'Aguinaldo': x.ag.monto, 'Bono 14': x.b14.monto, 'Vacaciones': x.vac, 'Indemnización': x.ind, 'Total': x.total, 'Apartar al mes': x.prov.total }));
      hoja.push({ 'No.': '', 'Nombre': 'TOTAL', 'Aguinaldo': T.ag, 'Bono 14': T.b14, 'Vacaciones': T.vac, 'Indemnización': T.ind, 'Total': T.total, 'Apartar al mes': T.ptotal });
      const ws = XL.utils.json_to_sheet(hoja);
      ws['!cols'] = Object.keys(hoja[0] || {}).map(k => ({ wch: Math.max(10, k.length + 2) }));
      const wb = XL.utils.book_new();
      XL.utils.book_append_sheet(wb, ws, 'Prestaciones');
      XL.writeFile(wb, `Prestaciones a la fecha ${S.emp.comercial || S.emp.nombre} ${corte}.xlsx`);
    } catch (e) { falla(e); }
  }

  A.EXT.cargar.push(async eid => {
    if (X.eid !== eid) { X.eid = eid; X.marcadas.clear(); X.sim = null; X.sub = null; }
    X.liq = A.puedeTrabajar() ? await D.listar('liquidaciones', { empresa_id: eid }) : [];
  });
  A.EXT.menu.push(
    { sec: 'prestaciones', ico: 'regalo', txt: 'Aguinaldo y Bono 14', puede: () => A.puedeTrabajar() },
    { sec: 'liquidaciones', ico: 'finiquito', txt: 'Liquidaciones', puede: () => A.puedeTrabajar(), cuenta: () => { const n = porLiquidar().filter(x => !x.r || x.r.estado !== 'cerrada').length; return n || null; } },
    { sec: 'pasivo', ico: 'pasivo', txt: 'Prestaciones a la fecha', puede: () => A.puedeTrabajar() }
  );
  A.EXT.pantallas.prestaciones = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaPrest() };
  A.EXT.pantallas.liquidaciones = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaLiquidaciones() };
  A.EXT.pantallas.liquidacion = { puede: () => A.puedeTrabajar(), pintar: async p => pantallaLiquidacion(p) };
  A.EXT.pantallas.pasivo = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaPasivo() };
  A.EXT.liquidacion = e => { X.sim = null; ir(`#/e/${encodeURIComponent(S.eid)}/liquidacion/${encodeURIComponent(e.id)}`); };
  window.RRHHPrestaciones = { prestacion, liquidar, pasivoDe, periodoPrest, tiempoTxt, X, boletaPrest, porLiquidar };
})();
