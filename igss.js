(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, C, svg, esc, Q, MESES, fecha, aviso, falla, ventana, confirmar, campoHTML, leerForm, encabezado, btn, luego, pintar, nombreDe, iniciales, catNombre, txtOp, sinTildes } = A;
  const { P, r2, TASAS, calcular, subperiodos, grupos, grupoDe, contratado, diasDelMes, mover, nombrePer, iso, codigoDia, calcLinea, cerradaDelMes, salarioEn, selectorMes, enlazarMes } = K;

  const X = { cod: 'ansi', ext: [], eid: null, verTxt: false };
  const JURAMENTO = 'BAJO MI EXCLUSIVA Y ABSOLUTA RESPONSABILIDAD, DECLARO QUE LA INFORMACION QUE AQUI CONSIGNO ES FIEL Y EXACTA, QUE ESTA PLANILLA INCLUYE A TODOS LOS TRABAJADORES QUE ESTUVIERON A MI SERVICIO Y QUE SUS SALARIOS SON LOS EFECTIVAMENTE DEVENGADOS, DURANTE EL MES ARRIBA INDICADO';
  const MES_ABR = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sept', 'Oct', 'Nov', 'Dic'];
  const limpiar = v => String(v == null ? '' : v).replace(/[|\r\n]+/g, ' ').trim();
  const cod = v => /^\d+$/.test(String(v == null ? '' : v).trim()) ? String(Number(v)) : String(v == null ? '' : v).trim();
  const sinGuion = v => String(v == null ? '' : v).replace(/[\s-]/g, '');
  const ddmm = f => { if (!f) return ''; const [a, m, d] = f.split('-'); return `${d}/${m}/${a}`; };
  const franja = items => `<div class="m-tarjeta rh-pl-totales rh-franja"><div class="rh-pl-cifras" style="--n:${items.length}">${items.map(([et, v, nota, prin]) => `<div class="rh-pl-cifra${prin ? ' rh-pl-liquido' : ''}"><small>${et}</small><b class="m-cifra">${v}</b>${nota ? `<em>${nota}</em>` : ''}</div>`).join('')}</div></div>`;
  const partir = t => { const p = String(t || '').trim().split(/\s+/).filter(Boolean); return [p[0] || '', p.slice(1).join(' ')]; };
  function nombresDe(e) {
    const [pn, sn] = partir(e.nombres), [pa, sa] = partir(e.apellidos);
    return { pn: e.primer_nombre != null ? e.primer_nombre : pn, sn: e.segundo_nombre != null ? e.segundo_nombre : sn, pa: e.primer_apellido != null ? e.primer_apellido : pa, sa: e.segundo_apellido != null ? e.segundo_apellido : sa, ac: e.apellido_casada || '' };
  }
  const contratadoEnMes = (e, per) => { for (let d = 1; d <= diasDelMes(per); d++) if (contratado(e, iso(per, d))) return true; return false; };
  function planillaMes(per, g) { return P.planillas.find(p => p.periodo === per && p.liquida && (!p.tipo || p.tipo === 'ordinaria') && (p.grupo_id || 'principal') === g); }
  function calcDelMes(e, per) {
    const p = planillaMes(per, grupoDe(e));
    const l = p && P.lineas.find(x => x.planilla_id === p.id && x.empleado_id === e.id && x.incluido !== false);
    if (l) { const c = calcLinea(p, l); if (c) return { c, p, fuente: p.estado === 'cerrada' ? 'cerrada' : 'abierta' }; }
    return { c: calcular({ ...e, salario: salarioEn(e, per) }, per, subperiodos('mensual', per)[0]), p: null, fuente: 'calculo' };
  }

  function construir(per) {
    const emp = S.emp, [ano, mes] = per.split('-'), dm = diasDelMes(per), ini = iso(per, 1), fin = iso(per, dm);
    const errores = [], avisos = [];
    const err = (t, acc) => errores.push({ t, acc }), warn = (t, acc) => avisos.push({ t, acc });
    const E = { emp: true };
    if (!emp.patronal_igss) err('Falta el número patronal de la empresa.', E);
    if (!emp.nit) err('Falta el NIT de la empresa.', E);
    if (!/^\d+$/.test(String(emp.departamento_igss || '')) || !/^\d+$/.test(String(emp.municipio_igss || ''))) err('Faltan el departamento y el municipio de la empresa con su código del IGSS.', E);
    if (!/^\d+$/.test(String(emp.actividad_igss || ''))) err('Falta la actividad económica de la empresa con su código del IGSS.', E);
    if (emp.zona_igss && !/^\d+$/.test(String(emp.zona_igss).trim())) err('La zona de la empresa debe ser solo un número.', E);
    if (!emp.correo) warn('La empresa no tiene correo.', E);
    const gs = grupos(), varios = gs.length > 1;
    const gente = S.empleados.filter(e => e.cotiza_igss !== false && e.fecha_ingreso && contratadoEnMes(e, per)).sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    const noCotizan = S.empleados.filter(e => e.cotiza_igss === false && e.fecha_ingreso && contratadoEnMes(e, per)).length;
    if (noCotizan) warn(`${noCotizan === 1 ? 'Una persona no cotiza' : noCotizan + ' personas no cotizan'} al IGSS: no ${noCotizan === 1 ? 'va' : 'van'} en el archivo.`);
    const abiertas = gs.map(g => planillaMes(per, g.id)).filter(Boolean);
    if (!abiertas.length) warn(`La planilla de ${nombrePer(per).toLowerCase()} no se ha preparado: los salarios salen del cálculo con la ficha y los días anotados.`);
    else if (abiertas.some(p => p.estado !== 'cerrada')) warn(`La planilla de ${nombrePer(per).toLowerCase()} no está cerrada: los salarios pueden cambiar.`);
    const filas = gente.map(e => {
      const n = nombresDe(e), nombre = nombreDe(e), acc = { e: e.id };
      const { c, fuente } = calcDelMes(e, per);
      if (fuente === 'calculo' && abiertas.length) warn(`${nombre}: no está en la planilla del mes; su salario sale del cálculo.`, acc);
      const psM = A.periodosEntre(e, ini, fin), empiezan = psM.filter(p => p.inicio >= ini), ult = psM[psM.length - 1];
      const alta = empiezan.length ? empiezan[empiezan.length - 1].inicio : '';
      const baja = ult && ult.fin && ult.fin <= fin ? ult.fin : '';
      if (alta && A.periodosDe(e)[0].inicio < alta) warn(`${nombre}: reingresa el ${fecha(alta)}; va como alta con esa fecha.`);
      const rangos = cod => { const rs = []; for (let d = 1; d <= dm; d++) { if (codigoDia(e, per, d) !== cod) continue; const u = rs[rs.length - 1]; if (u && u.hasta === d - 1) u.hasta = d; else rs.push({ desde: d, hasta: d }); } return rs; };
      const susp = rangos('S'), lic = rangos('L');
      let dias = '';
      if (alta || baja || susp.length || lic.length) { dias = 0; for (let d = 1; d <= dm; d++) { const k = codigoDia(e, per, d); if (k !== '-' && k !== 'S' && k !== 'L') dias++; } }
      const sueldo = r2(c.afecto || 0);
      const afil = sinGuion(e.afiliacion_igss), ocup = String(e.ocupacion_igss_codigo || '').trim();
      const tc = e.tiempo_contrato_igss === 'TP' ? 'TP' : 'TC', ts = /^[1-9]$/.test(String(e.tipo_salario_igss || '')) ? String(e.tipo_salario_igss) : '1';
      const horas = tc === 'TP' ? String(e.horas_mes_igss || '').trim() : '';
      if (!afil) err(`${nombre}: falta la afiliación al IGSS.`, acc);
      if (!n.pn || !n.pa) err(`${nombre}: falta el primer nombre o el primer apellido.`, acc);
      if (!/^\d{4}$/.test(ocup)) err(`${nombre}: falta el código de ocupación del IGSS (4 números).`, acc);
      if (tc === 'TP' && !horas) err(`${nombre}: es de tiempo parcial y le faltan las horas al mes.`, acc);
      if (!(sueldo > 0) && !baja && !susp.length && !lic.length) err(`${nombre}: el salario del mes sale en Q 0.00.`, acc);
      if (!e.nit) warn(`${nombre}: no tiene NIT (el IGSS lo permite vacío).`, acc);
      const centro = varios ? String(Math.max(1, gs.findIndex(g => g.id === grupoDe(e)) + 1)) : '1';
      const campos = ['1', afil, limpiar(n.pn), limpiar(n.sn), limpiar(n.pa), limpiar(n.sa), limpiar(n.ac), (susp.length || lic.length) && !(sueldo > 0) ? '0.00' : String(Number(sueldo.toFixed(2))), ddmm(alta), ddmm(baja), centro, sinGuion(e.nit), ocup, e.tipo_contrato === 'indefinido' || !e.tipo_contrato ? 'P' : 'T', '', ts, horas, tc, String(dias)];
      const fd = d => ddmm(iso(per, d));
      const lineaR = r => ['1', afil, limpiar(n.pn), limpiar(n.sn), limpiar(n.pa), limpiar(n.sa), limpiar(n.ac), fd(r.desde), fd(r.hasta)];
      return { e, nombre, afil, ocup, sueldo, alta, baja, dias, susp, lic, centro, fuente, campos, lineasS: susp.map(lineaR), lineasL: lic.map(lineaR) };
    });
    if (!filas.length) warn('No hay nadie que cotice al IGSS este mes: el archivo sale sin movimiento.');
    const hoy = new Date(), fechaGen = `${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;
    const nombreCom = limpiar(emp.comercial || emp.nombre), clase = filas.length ? 'N' : 'V';
    const tcDe = c => { const fs = filas.filter(f => c == null || f.centro === c); return fs.length && fs.every(f => f.e.tiempo_contrato_igss === 'TP') ? 'TP' : 'TC'; };
    const patrono = ['2.2.0', fechaGen, sinGuion(emp.patronal_igss), mes, ano, nombreCom, sinGuion(emp.nit), limpiar(emp.correo), '0'];
    const centroDe = (codigo, nombre) => [codigo, limpiar(nombre), limpiar(emp.direccion), limpiar(emp.zona_igss), limpiar(emp.telefono), '', limpiar(emp.contacto_igss), limpiar(emp.correo), cod(emp.departamento_igss), cod(emp.municipio_igss), String(emp.actividad_igss || '')];
    const tipoDe = (codigo, planilla) => [codigo, limpiar(planilla), 'C', 'M', cod(emp.departamento_igss), String(emp.actividad_igss || ''), clase, tcDe(varios ? codigo : null)];
    const centros = varios ? gs.map((g, i) => centroDe(String(i + 1), g.nombre)) : [centroDe('1', nombreCom)];
    const tipos = varios ? gs.map((g, i) => tipoDe(String(i + 1), g.titulo || 'Planilla ' + g.nombre)) : [tipoDe('1', (gs[0] && gs[0].titulo) || 'Planilla Mensual')];
    const lineas = [
      patrono.join('|'),
      '[centros]', ...centros.map(x => x.join('|') + '|'),
      '[tiposplanilla]', ...tipos.map(x => x.join('|') + '|'),
      '[liquidaciones]', ['1', '1', ddmm(ini), ddmm(fin), 'O', ''].join('|') + '|',
      '[empleados]', ...filas.map(f => f.campos.join('|') + '|'),
      '[suspendidos]', ...filas.flatMap(f => f.lineasS).map(x => x.join('|') + '|'),
      '[licencias]', ...filas.flatMap(f => f.lineasL).map(x => x.join('|') + '|'),
      '[juramento]', JURAMENTO,
      '[finplanilla]', ''
    ];
    const sueldos = r2(filas.reduce((a, f) => a + f.sueldo, 0));
    const t = { sueldos, laboral: r2(sueldos * TASAS.igss_laboral / 100), patronal: r2(sueldos * TASAS.igss_patronal / 100), irtra: r2(sueldos * TASAS.irtra / 100), intecap: r2(sueldos * TASAS.intecap / 100) };
    t.total = r2(t.laboral + t.patronal + t.irtra + t.intecap);
    const corto = String(emp.comercial || emp.nombre || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
    return { per, filas, errores, avisos, texto: lineas.join('\n'), t, nombreArchivo: `IGSS ${corto} ${MES_ABR[Number(mes) - 1]}${ano.slice(-2)}.txt` };
  }
  function blobTxt(texto) {
    texto = String(texto).replace(/\r?\n/g, '\r\n');
    if (X.cod !== 'ansi') return new Blob([texto], { type: 'text/plain;charset=utf-8' });
    return new Blob([new Uint8Array([...texto].map(ch => { const c = ch.charCodeAt(0); return c < 256 ? c : 63; }))], { type: 'text/plain;charset=windows-1252' });
  }
  function bajar(blob, nombre) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  const accionBtn = (a, i) => a && a.emp ? (A.puedeAdministrar() ? `<button type="button" class="m-chip-accion" data-ig-emp title="Abre los datos de la empresa para llenarlo">Llenar</button>` : '') : a && a.e ? `<button type="button" class="m-chip-accion" data-ig-e="${esc(a.e)}" title="Abre sus datos del IGSS para llenarlo">Llenar</button>` : '';

  function pantallaIgss() {
    const R = construir(P.periodo);
    luego(() => {
      enlazarMes('ig');
      document.querySelectorAll('[data-ig-cod]').forEach(b => { b.onclick = () => { X.cod = b.dataset.igCod; X.verTxt = true; pintar(false); }; });
      const vt = document.getElementById('igVerTxt'); if (vt) vt.ontoggle = () => { X.verTxt = vt.open; };
      document.querySelectorAll('[data-ig-emp]').forEach(b => { b.onclick = () => A.editarEmpresa(); });
      document.querySelectorAll('[data-ig-e]').forEach(b => { b.onclick = () => { const e = S.empleados.find(x => x.id === b.dataset.igE); if (e) A.editarSeccion(e, 'igss'); }; });
      document.querySelectorAll('[data-ig-fila]').forEach(b => { b.onclick = () => { const e = S.empleados.find(x => x.id === b.dataset.igFila); if (e) A.editarSeccion(e, 'igss'); }; });
      document.getElementById('igBajar').onclick = async () => { if (R.errores.length && !(await confirmar(`El archivo tiene ${R.errores.length === 1 ? 'un error' : R.errores.length + ' errores'} que el IGSS puede rechazar. ¿Lo bajas igual?`, { si: 'Bajar igual', titulo: 'Bajar el archivo' }))) return; bajar(blobTxt(R.texto), R.nombreArchivo); aviso('Archivo bajado: ' + esc(R.nombreArchivo), 'exito', 3500); };
      document.getElementById('igCopiar').onclick = () => navigator.clipboard.writeText(R.texto).then(() => aviso('Texto del archivo copiado.', 'exito', 2500), () => aviso('No se pudo copiar.', 'aviso'));
    });
    const lista = (arr, clase, titulo) => arr.length ? `<div class="m-tarjeta rh-avisos-planilla ${clase}"><h2 class="m-seccion-titulo">${titulo}</h2><ul>${arr.map((a, i) => `<li>${svg('aviso')}<span>${esc(a.t)}</span>${accionBtn(a.acc, i)}</li>`).join('')}</ul></div>` : '';
    const mov = f => [f.alta ? 'Alta ' + fecha(f.alta) : '', f.baja ? 'Baja ' + fecha(f.baja) : '', f.susp.length ? 'Suspendido ' + f.susp.map(r => r.desde === r.hasta ? r.desde : r.desde + '–' + r.hasta).join(', ') : '', f.lic.length ? 'Licencia ' + f.lic.map(r => r.desde === r.hasta ? r.desde : r.desde + '–' + r.hasta).join(', ') : '', f.dias !== '' ? f.dias + ' días' : ''].filter(Boolean).join(' · ') || 'Mes completo';
    return encabezado(esc(S.emp.nombre), 'IGSS del mes', 'El archivo .txt para la planilla electrónica del IGSS (versión 2.2.0), armado con la planilla del mes: altas, bajas, suspensiones y licencias.') +
      `<div class="m-tarjeta rh-barra-planilla">${selectorMes('ig')}
        <span class="rh-botones">${btn('igBajar', 'Bajar el .txt', 'bajar', 'm-btn-primario rh-salida', 'Baja el archivo para subirlo a la planilla electrónica del IGSS')}${btn('igCopiar', 'Copiar', 'documento', 'm-btn-secundario rh-salida', 'Copia el texto del archivo')}</span></div>
      ${franja([['Personas', R.filas.length, 'cotizan este mes'], ['Salarios', Q(R.t.sueldos), 'base del IGSS'], ['Cuota laboral', Q(R.t.laboral), TASAS.igss_laboral + ' %'], ['Patronal, IRTRA e INTECAP', Q(r2(R.t.patronal + R.t.irtra + R.t.intecap)), `${TASAS.igss_patronal} % + ${TASAS.irtra} % + ${TASAS.intecap} %`], ['Total al IGSS', Q(R.t.total), 'a pagar del mes', 1]])}
      ${lista(R.errores, 'rh-errores', `${R.errores.length === 1 ? 'Un error' : R.errores.length + ' errores'} <small class="m-texto-suave">· el IGSS puede rechazar el archivo</small>`)}
      ${lista(R.avisos, '', `${R.avisos.length === 1 ? 'Un aviso' : R.avisos.length + ' avisos'} <small class="m-texto-suave">· no detienen el archivo</small>`)}
      <div class="m-tarjeta rh-lista">${window.RRHHBuscador.caja('buscarIgss', 'Buscar por nombre, código o afiliación', R.filas.length)}<ul class="rh-planilla">${R.filas.map(f => `<li class="rh-pl-fila"><button type="button" class="rh-pl-abrir rh-ig-abrir" data-ig-fila="${esc(f.e.id)}" title="Editar los datos del IGSS de ${esc(f.nombre)}">
          <span class="m-avatar rh-avatar">${esc(iniciales(f.nombre))}</span>
          <span class="rh-empleado-nombre"><b>${esc(f.nombre)}</b><small>Afiliación ${esc(f.afil || '—')} · ocupación ${esc(f.ocup || '—')}</small></span>
          <span class="rh-col rh-ig-mov"><small>Movimiento</small>${esc(mov(f))}</span>
          <span class="rh-col rh-num rh-col-liq"><small>Salario</small><b>${Q(f.sueldo)}</b></span>
        </button></li>`).join('')}</ul>${R.filas.length ? '' : '<div class="m-vacio"><b>Nadie cotiza este mes</b><span>El archivo sale sin movimiento.</span></div>'}</div>
      <details class="m-tarjeta rh-ig-texto" id="igVerTxt" ${X.verTxt ? 'open' : ''}><summary title="El texto tal como se baja">Ver el archivo · ${esc(R.nombreArchivo)}</summary><div class="rh-ig-cod"><span class="m-texto-suave">Codificación del archivo:</span><div class="rh-chips" role="group" aria-label="Codificación"><button type="button" class="m-chip" data-ig-cod="ansi" aria-pressed="${X.cod === 'ansi'}" title="Windows-1252, como la plantilla del IGSS. Es la que pide el IGSS">ANSI</button><button type="button" class="m-chip" data-ig-cod="utf8" aria-pressed="${X.cod === 'utf8'}" title="UTF-8: solo si el IGSS lo pide así">UTF-8</button></div></div><pre>${esc(R.texto)}</pre></details>`;
  }

  const DED_UNICA = y => y <= 2026 ? 48000 : 51027.36;
  const isrAnual = ri => r2(ri <= 300000 ? ri * 0.05 : 15000 + (ri - 300000) * 0.07);
  const extDe = (e, y) => X.ext.find(x => x.empleado_id === e.id && Number(x.anio) === y) || {};
  const isrDe = c => r2((c.descuentos || []).filter(d => d.isr || (d.isr == null && /\bISR\b/i.test(d.t))).reduce((a, d) => a + (d.m || 0), 0));
  const esProy = n => n.tipo === 'isr' && n.origen === 'proyeccion';
  function proyIsr(e, per) {
    const y = Number(per.slice(0, 4)), m = Number(per.slice(5)), ext = extDe(e, y);
    let devPrev = 0, igssPrev = 0, retPrev = 0;
    const meses = [];
    for (let k = 1; k < m; k++) {
      const pk = `${y}-${String(k).padStart(2, '0')}`;
      if (!contratadoEnMes(e, pk)) continue;
      const cerr = cerradaDelMes(e, pk);
      const c = cerr || calcular({ ...e, salario: salarioEn(e, pk) }, pk, subperiodos('mensual', pk)[0]);
      const r = isrDe(c);
      devPrev = r2(devPrev + (c.devengado || 0)); igssPrev = r2(igssPrev + (c.igss || 0)); retPrev = r2(retPrev + r);
      meses.push({ per: pk, dev: c.devengado || 0, igss: c.igss || 0, isr: r, fuente: cerr ? 'Planilla cerrada' : 'Ficha y bonos anotados' });
    }
    const finAnio = e.estado === 'baja' && e.fecha_baja && e.fecha_baja.slice(0, 4) === String(y) ? Number(e.fecha_baja.slice(5, 7)) : 12;
    const n = Math.max(1, finAnio - m + 1), liquida = finAnio === m;
    const nominal = salarioEn(e, per), bon = e.bonificacion === '' || e.bonificacion == null ? 250 : Number(e.bonificacion) || 0;
    const proy = r2((nominal + bon) * n), otro = r2(Number(ext.otro_ingresos) || 0), bruta = r2(devPrev + proy + otro);
    const ded = r2(DED_UNICA(y) + (y === 2026 && m >= 6 ? 3024 : 0));
    const igss = r2(igssPrev + (e.cotiza_igss === false ? 0 : r2(nominal * TASAS.igss_laboral / 100) * n));
    const iva = liquida ? Math.min(12000, Number(ext.iva_planilla) || 0) : 0;
    const ri = r2(Math.max(0, bruta - ded - igss - iva)), isr = isrAnual(ri), otroIsr = r2(Number(ext.otro_isr) || 0), esteAnual = r2(devPrev + proy);
    const retieneOtro = otro > esteAnual, falta = r2(isr - retPrev - otroIsr), mes = retieneOtro ? 0 : liquida ? Math.max(0, falta) : r2(Math.max(0, falta / n));
    const actual = P.novedades.find(x => x.empleado_id === e.id && esProy(x) && x.periodo === per);
    const manual = P.novedades.filter(x => x.empleado_id === e.id && x.tipo === 'isr' && !esProy(x) && K.vigente(x, per));
    return { e, ext, y, m, meses, devPrev, proy, otro, bruta, ded, igss, iva, ri, isr, retPrev, otroIsr, mes, n, liquida, devolver: liquida && falta < -0.004 ? r2(-falta) : 0, retieneOtro, actual, manual };
  }
  function pantallaIsr() {
    const per = P.periodo, y = Number(per.slice(0, 4));
    const l = S.empleados.filter(e => e.fecha_ingreso && contratadoEnMes(e, per)).map(e => proyIsr(e, per)).sort((a, b) => b.isr - a.isr || nombreDe(a.e).localeCompare(nombreDe(b.e), 'es'));
    const tot = k => r2(l.reduce((a, x) => a + x[k], 0));
    const cerrada = grupos().some(g => { const p = planillaMes(per, g.id); return p && p.estado === 'cerrada'; });
    const conIsr = l.filter(x => x.mes > 0.004);
    const pendientes = l.filter(x => Math.abs((x.actual ? Number(x.actual.monto) : 0) - x.mes) > 0.004 || (x.mes > 0.004 && x.manual.length));
    luego(() => {
      enlazarMes('ir');
      document.querySelectorAll('[data-isr]').forEach(b => { b.onclick = () => detalleIsr(l.find(x => x.e.id === b.dataset.isr)); });
      document.querySelectorAll('[data-isr-ext]').forEach(b => { b.onclick = () => editarExt(l.find(x => x.e.id === b.dataset.isrExt)); });
      document.getElementById('isrExcel').onclick = () => excelIsr(l, per);
      const ap = document.getElementById('isrPoner'); if (ap) ap.onclick = () => ponerIsr(l, per);
    });
    const mesAnt = Number(per.slice(5)) > 1 ? nombrePer(mover(per, -1)).toLowerCase() : '';
    return encabezado(esc(S.emp.nombre), 'ISR de los empleados', `Cuánto ISR retener a cada persona este mes, con la proyección de ${y}.`,
      btn('isrExcel', 'Excel para RetenISR', 'excel', 'm-btn-secundario rh-salida', 'Baja la proyección de cada persona para el programa RetenISR de la SAT') + (A.puedeTrabajar() ? btn('isrPoner', `Poner el ISR en la planilla de ${MESES[Number(per.slice(5)) - 1]}`, 'alta', 'm-btn-primario', cerrada ? 'La planilla de este mes ya está cerrada: el administrador la reabre para cambiarla' : pendientes.length ? `Anota la retención de ${pendientes.length} ${pendientes.length === 1 ? 'persona' : 'personas'} en Bonos y descuentos de este mes` : 'La planilla ya tiene estas retenciones', cerrada || !pendientes.length ? 'disabled' : '') : '')) +
      `<div class="m-tarjeta rh-barra-planilla">${selectorMes('ir')}<span class="m-texto-suave">${conIsr.length} ${conIsr.length === 1 ? 'persona retiene' : 'personas retienen'} este mes${cerrada ? ' · la planilla del mes está cerrada' : ''}</span></div>
      <details class="m-tarjeta rh-como"><summary title="La regla con la que sale la proyección">¿Cómo se calcula?</summary><p>Proyección del ISR de ${y} de cada persona (Ley de Actualización Tributaria, arts. 72 a 80): lo devengado hasta ${mesAnt || 'el mes anterior'} más su salario y bonificación por los meses que faltan, más lo de otro patrono, menos la deducción única${y === 2026 ? ' (Q 48,000 + Q 3,024 desde junio)' : ''} y el IGSS; 5 % hasta Q 300,000 y 7 % arriba. Lo que falta se reparte en los meses que quedan. Aguinaldo y Bono 14 no entran.</p></details>
      ${franja([['ISR del año', Q(tot('isr')), 'todas las personas'], ['Retenido', Q(tot('retPrev')), mesAnt ? 'hasta ' + mesAnt : 'nada todavía'], ['A retener este mes', Q(tot('mes')), conIsr.length + (conIsr.length === 1 ? ' persona' : ' personas'), 1]])}
      <div class="m-tarjeta rh-lista">${window.RRHHBuscador.caja('buscarIsr', 'Buscar por nombre o código', l.length)}<ul class="rh-planilla">${l.map(x => `<li class="rh-pl-fila">
          <button type="button" class="rh-pl-abrir rh-isr-abrir" data-isr="${esc(x.e.id)}" title="Ver cómo sale la proyección de ${esc(nombreDe(x.e))}">
            <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(x.e)))}</span>
            <span class="rh-empleado-nombre"><b>${esc(nombreDe(x.e))}</b><small>NIT ${esc(x.e.nit || '—')}${x.otro ? ' · con otro patrono' : ''}${x.manual.length ? ' · tiene retención a mano' : ''}</small></span>
            <span class="rh-col rh-num rh-isr-c"><small>Renta del año</small>${Q(x.bruta)}</span>
            <span class="rh-col rh-num rh-isr-c"><small>Imponible</small>${Q(x.ri)}</span>
            <span class="rh-col rh-num rh-isr-c"><small>ISR del año</small>${Q(x.isr)}</span>
            <span class="rh-col rh-num rh-isr-c"><small>Retenido</small>${Q(x.retPrev)}</span>
            <span class="rh-col rh-num rh-col-liq"><small>Este mes</small><b>${x.retieneOtro ? 'Retiene el otro' : Q(x.mes)}</b>${x.actual ? `<em class="rh-he" title="Ya está en Bonos y descuentos de este mes">${Math.abs(Number(x.actual.monto) - x.mes) < 0.005 ? 'ya en la planilla' : 'en la planilla: ' + Q(x.actual.monto)}</em>` : ''}${x.devolver ? `<em class="rh-he">devolver ${Q(x.devolver)}</em>` : ''}</span>
          </button>
          ${A.puedeTrabajar() ? `<button type="button" class="m-icono-btn" data-isr-ext="${esc(x.e.id)}" title="Otro patrono y planilla del IVA de ${esc(nombreDe(x.e))}" aria-label="Otro patrono e IVA">${svg('lapiz')}</button>` : ''}
        </li>`).join('')}</ul>${l.length ? '' : '<div class="m-vacio"><b>Nadie trabaja este mes</b></div>'}</div>`;
  }
  function detalleIsr(x) {
    if (!x) return;
    const fila = (t, v, cl) => `<tr class="${cl || ''}"><td>${t}</td><td class="m-cifra">${v}</td></tr>`;
    ventana({
      titulo: nombreDe(x.e), sub: esc(`Proyección del ISR de ${x.y} · ${nombrePer(P.periodo)}`), ancho: 720,
      cuerpo: `<div class="rh-detalle"><section><h3 class="m-seccion-titulo">Cálculo</h3><table class="rh-desglose"><tbody>
        ${fila('Devengado hasta el mes anterior', Q(x.devPrev))}${fila(`Salario y bonificación por ${x.n} ${x.n === 1 ? 'mes' : 'meses'} que faltan`, Q(x.proy))}${x.otro ? fila('Con otro patrono', Q(x.otro)) : ''}${fila('Renta del año', Q(x.bruta), 'sub')}
        ${fila('Deducción única', '− ' + Q(x.ded), 'neg')}${fila('IGSS laboral del año', '− ' + Q(x.igss), 'neg')}${x.iva ? fila('Planilla del IVA', '− ' + Q(x.iva), 'neg') : ''}${fila('Renta imponible', Q(x.ri), 'sub')}
        ${fila(x.ri <= 300000 ? 'ISR del año (5 %)' : 'ISR del año (Q 15,000 + 7 % del excedente)', Q(x.isr))}${fila('Retenido hasta el mes anterior', '− ' + Q(x.retPrev), 'neg')}${x.otroIsr ? fila('Retenido por el otro patrono', '− ' + Q(x.otroIsr), 'neg') : ''}
        ${fila(x.retieneOtro ? 'Este mes (retiene el otro patrono, art. 77)' : x.liquida ? 'Este mes (último del año: todo lo que falta)' : `Este mes (lo que falta ÷ ${x.n})`, Q(x.mes), 'tot')}${x.devolver ? fila('Retenido de más: devolver', Q(x.devolver)) : ''}
      </tbody></table>${x.manual.length ? `<p class="rh-nota-chica">${svg('aviso')}Tiene una retención de ISR anotada a mano (${x.manual.map(n => Q(n.monto)).join(', ')}). Al poner la proyección en la planilla se termina para que no se descuente dos veces.</p>` : ''}</section>
        <section><h3 class="m-seccion-titulo">Meses de ${x.y}</h3>${x.meses.length ? `<table class="rh-desglose rh-meses"><thead><tr><th>Mes</th><th>Devengado</th><th>ISR</th></tr></thead><tbody>${x.meses.map(m => `<tr><td>${esc(MESES[Number(m.per.slice(5)) - 1])}<br><small class="m-texto-suave">${esc(m.fuente)}</small></td><td class="m-cifra">${Q(m.dev)}</td><td class="m-cifra">${Q(m.isr)}</td></tr>`).join('')}</tbody></table>` : '<p class="m-texto-suave">Todavía no hay meses anteriores en el año.</p>'}</section></div>`,
      botones: [{ txt: 'Cerrar', clase: 'm-btn-primario' }]
    });
  }
  function editarExt(x) {
    if (!x) return;
    const e = x.ext || {};
    const v = ventana({
      titulo: 'Otro patrono e IVA', sub: esc(`${nombreDe(x.e)} · ${x.y}. Si también trabaja con otro patrono, lo que gana ahí se suma; si el otro le paga más, retiene él (art. 77). La planilla del IVA (hasta Q 12,000) solo entra en diciembre o en su último mes.`), ancho: 620,
      cuerpo: `<div class="rh-form">${campoHTML({ k: 'otro_nit', l: 'NIT del otro patrono' }, e.otro_nit || '')}${campoHTML({ k: 'otro_nombre', l: 'Nombre del otro patrono' }, e.otro_nombre || '')}${campoHTML({ k: 'otro_ingresos', l: 'Lo que gana ahí en el año', tipo: 'dinero' }, e.otro_ingresos == null ? '' : e.otro_ingresos)}${campoHTML({ k: 'otro_isr', l: 'ISR que le retiene ese patrono', tipo: 'dinero' }, e.otro_isr == null ? '' : e.otro_isr)}${campoHTML({ k: 'iva_planilla', l: 'Planilla del IVA', tipo: 'dinero', ayuda: 'Hasta Q 12,000' }, e.iva_planilla == null ? '' : e.iva_planilla)}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        const f = leerForm(v.cuerpo, [{ k: 'otro_nit' }, { k: 'otro_nombre' }, { k: 'otro_ingresos', tipo: 'dinero' }, { k: 'otro_isr', tipo: 'dinero' }, { k: 'iva_planilla', tipo: 'dinero' }]);
        const num = k => f[k] === '' || isNaN(Number(f[k])) ? null : r2(f[k]);
        if (num('iva_planilla') > 12000) aviso('La planilla del IVA llega hasta Q 12,000: se guardó Q 12,000.00.', 'aviso', 6000);
        if (f.otro_nit && !D.nitValido(f.otro_nit)) aviso('El NIT del otro patrono no pasa la verificación de su dígito. Se guardó igual; revísalo.', 'aviso', 7000);
        await D.guardar('isr_empleados', { id: `${x.e.id}|${x.y}`, empresa_id: S.eid, empleado_id: x.e.id, anio: x.y, otro_nit: f.otro_nit, otro_nombre: f.otro_nombre, otro_ingresos: num('otro_ingresos'), otro_isr: num('otro_isr'), iva_planilla: num('iva_planilla') == null ? null : Math.min(12000, num('iva_planilla')) });
        aviso('Guardado.', 'exito', 2000);
      } }]
    });
  }
  async function ponerIsr(l, per) {
    const cambios = l.filter(x => Math.abs((x.actual ? Number(x.actual.monto) : 0) - x.mes) > 0.004 || (x.mes > 0.004 && x.manual.length));
    const manuales = cambios.flatMap(x => x.mes > 0.004 ? x.manual.map(n => ({ x, n })) : []);
    const ant = mover(per, -1), nomMes = MESES[Number(per.slice(5)) - 1];
    const txtMan = manuales.length ? `<p class="rh-txt">También se ${manuales.length === 1 ? 'termina una retención anotada' : 'terminan ' + manuales.length + ' retenciones anotadas'} a mano para que no se descuente dos veces:</p><ul class="rh-lista-simple">${manuales.map(({ x, n }) => `<li>${esc(nombreDe(x.e))}: ${esc(n.concepto || 'Retención de ISR')} de ${Q(n.monto)}${n.modo === 'fija' && n.desde < per ? ` · queda hasta ${esc(MESES[Number(ant.slice(5)) - 1])}` : ' · se quita'}</li>`).join('')}</ul>` : '';
    if (!(await confirmar(`<p class="rh-txt">Se anota en «Bonos y descuentos» la retención de ISR de ${esc(nomMes)} de ${cambios.length} ${cambios.length === 1 ? 'persona' : 'personas'} (${Q(r2(cambios.reduce((a, x) => a + x.mes, 0)))}). La planilla del mes la descuenta sola.</p>${txtMan}`, { si: 'Poner el ISR', titulo: 'Poner el ISR en la planilla' }))) return;
    try {
      for (const { n } of manuales) { if (n.modo === 'fija' && n.desde < per) await D.guardar('novedades', { id: n.id, empresa_id: n.empresa_id, hasta: ant }); else await D.borrar('novedades', n.id); }
      for (const x of cambios) {
        const id = `isrp-${x.e.id}-${per}`;
        if (x.mes > 0.004) await D.guardar('novedades', { id, ...(x.actual ? {} : { creado: new Date().toISOString() }), empresa_id: S.eid, empleado_id: x.e.id, tipo: 'isr', origen: 'proyeccion', concepto: 'Retención de ISR (proyección)', monto: x.mes, modo: 'una', periodo: per, desde: '', hasta: '', cuotas: '', nota: `ISR del año ${Q(x.isr)}; retenido antes ${Q(x.retPrev)}` });
        else if (x.actual) await D.borrar('novedades', x.actual.id);
      }
      aviso(`ISR puesto en la planilla de ${esc(nomMes)}.`, 'exito', 4000);
    } catch (e) { falla(e); }
  }
  async function excelIsr(l, per) {
    try {
      const XL = await A.cargarXLSX();
      const filas = [['NIT del trabajador', 'Nombre', 'Devengado hasta el mes anterior', 'Proyección de los meses que faltan', 'Otro patrono (NIT)', 'Ingresos con otro patrono', 'Renta bruta', 'Deducción única', 'IGSS laboral', 'Planilla del IVA', 'Renta imponible', 'ISR del año', 'Retenido', 'Retenido por otro patrono', 'Retención del mes', 'A devolver']]
        .concat(l.map(x => [x.e.nit || '', nombreDe(x.e), x.devPrev, x.proy, (x.ext && x.ext.otro_nit) || '', x.otro, x.bruta, x.ded, x.igss, x.iva, x.ri, x.isr, x.retPrev, x.otroIsr, x.mes, x.devolver]));
      const wb = XL.utils.book_new(), ws = XL.utils.aoa_to_sheet(filas);
      ws['!cols'] = filas[0].map((h, i) => ({ wch: i === 1 ? 32 : 16 }));
      XL.utils.book_append_sheet(wb, ws, 'Proyección ' + per.slice(0, 4));
      XL.writeFile(wb, `RetenISR ${nombrePer(per)} ${S.emp.comercial || S.emp.nombre}.xlsx`.replace(/[\\/:*?"<>|]/g, ' '));
    } catch (e) { falla(e); }
  }

  Object.assign(A.ICO, {
    igss: '<path d="M12 3 4 6v6c0 4.5 3.4 7.8 8 9 4.6-1.2 8-4.5 8-9V6Z"/><path d="M9 12h6M12 9v6"/>',
    isr: '<circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/><path d="M19 5 5 19"/>'
  });
  A.EXT.cargar.push(async eid => { if (X.eid !== eid) X.eid = eid; X.ext = A.puedeTrabajar() ? await D.listar('isr_empleados', { empresa_id: eid }) : []; });
  A.EXT.menu.push(
    { sec: 'igss', ico: 'igss', txt: 'IGSS del mes', puede: () => A.puedeTrabajar() },
    { sec: 'isr', ico: 'isr', txt: 'ISR de los empleados', puede: () => A.puedeTrabajar() }
  );
  A.EXT.pantallas.igss = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaIgss() };
  A.EXT.pantallas.isr = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaIsr() };
  window.RRHHIgss = { construir, proyIsr, X };
})();
