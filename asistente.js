(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, svg, esc, Q, MESES, hoyISO, fecha, fechaLarga, diasHasta, iniciales, nombreDe, catNombre, aviso, falla, ventana, confirmar, encabezado, btn, luego, ir, txtOp, sinTildes } = A;
  const Z = { eid: null, tab: 'revision', per: null, borradores: [], revisados: [], uso: 0, chat: [], verRevisados: false, q: '', qb: '', vistaB: 'borrador', panel: false, pensando: false, escrito: '' };
  const T = () => window.RRHHTiempo, PO = () => window.RRHHPortal, IN = () => window.RRHHIndicadores;
  const puede = () => A.puedeTrabajar();
  const r2 = K.r2;
  const ahora = () => new Date().toISOString();
  const pad = n => String(n).padStart(2, '0');
  const finMes = per => `${per}-${pad(K.diasDelMes(per))}`;
  const eidURL = () => encodeURIComponent(S.eid);
  const corto = e => (e.primer_nombre || nombreDe(e).split(' ')[0] || '').trim();
  const estimado = e => e.genero === 'F' ? 'Estimada' : 'Estimado';
  const activos = () => S.empleados.filter(e => e.estado !== 'baja');
  const nombreEmp = () => S.emp.comercial || S.emp.nombre;
  const minus = t => String(t).charAt(0).toLowerCase() + String(t).slice(1);
  const DEMO_TXT = 'Respuesta de ejemplo: en la demo la IA no está conectada. Con la IA real (F9) se escribe a la medida.';

  const SM_T = { na_ce1: 'No agrícola, departamento de Guatemala', ag_ce1: 'Agrícola, departamento de Guatemala', mq_ce1: 'Exportadora y de maquila, departamento de Guatemala', na_ce2: 'No agrícola, resto del país', ag_ce2: 'Agrícola, resto del país', mq_ce2: 'Exportadora y de maquila, resto del país' };
  const SM_BASE = [{ desde: '2026-01-01', acuerdo: 'Acuerdo Gubernativo 256-2025', montos: { na_ce1: 4002.28, ag_ce1: 3791.20, mq_ce1: 3409.73, na_ce2: 3816.90, ag_ce2: 3625.89, mq_ce2: 3221.10 } },
    { desde: '2022-01-01', acuerdo: 'Acuerdo Gubernativo 278-2021', montos: { na_ce1: 2959.24, ag_ce1: 2872.55, mq_ce1: 2704.35, na_ce2: 2959.24, ag_ce2: 2872.55, mq_ce2: 2704.35 } },
    { desde: '2023-01-01', acuerdo: 'Acuerdo Gubernativo 353-2022', montos: { na_ce1: 3166.38, ag_ce1: 3073.60, mq_ce1: 2893.54, na_ce2: 3077.56, ag_ce2: 2987.53, mq_ce2: 2812.63 } },
    { desde: '2024-01-01', acuerdo: 'Acuerdo Gubernativo 307-2023', montos: { na_ce1: 3384.59, ag_ce1: 3266.86, mq_ce1: 3093.01, na_ce2: 3227.82, ag_ce2: 3124.42, mq_ce2: 2921.90 } },
    { desde: '2025-01-01', acuerdo: '', montos: { na_ce1: 3723.05 } }];
  const SMZ = { filas: SM_BASE.slice().sort((a, b) => a.desde.localeCompare(b.desde)), pide: 0 };
  const smDiario = m => Math.round(m * 12 / 365 * 100) / 100;
  function cargarMinimos() {
    if (Date.now() - SMZ.pide < 600000 || !D.salariosMinimos) return;
    SMZ.pide = Date.now();
    D.salariosMinimos().then(f => {
      if (!Array.isArray(f) || !f.length) return;
      const m = new Map(SM_BASE.map(x => [x.desde, x]));
      f.forEach(x => { if (x && /^\d{4}-\d{2}-\d{2}$/.test(x.desde || '') && x.montos) m.set(x.desde, x); });
      SMZ.filas = [...m.values()].sort((a, b) => a.desde.localeCompare(b.desde));
    }).catch(() => {});
  }
  const MINIMOS = Object.fromEntries(Object.keys(SM_T).map(k => [k, { t: SM_T[k], m: SM_BASE[0].montos[k], d: smDiario(SM_BASE[0].montos[k]) }]));
  function minimoDe(per) {
    cargarMinimos();
    let k = S.emp.salario_minimo, supuesto = false;
    if (!SM_T[k]) { supuesto = true; k = /guatemala\s*\.?\s*$/i.test(String(S.emp.direccion || '').trim()) ? 'na_ce1' : 'na_ce2'; }
    const dia = /^\d{4}-\d{2}$/.test(String(per || '')) ? finMes(per) : /^\d{4}-\d{2}-\d{2}$/.test(String(per || '')) ? per : hoyISO();
    let f = null; SMZ.filas.forEach(x => { if (x.desde <= dia && Number(x.montos[k]) > 0) f = x; });
    f = f || SM_BASE[0];
    const m = Number(f.montos[k]) || 0;
    return { k, t: SM_T[k], m, d: smDiario(m), supuesto, anio: f.desde.slice(0, 4), acuerdo: f.acuerdo || '', desde: f.desde, anioPer: dia.slice(0, 4), atrasado: f.desde.slice(0, 4) < dia.slice(0, 4) };
  }

  const CATS = {
    salario: { t: 'Salario e IGSS', ico: 'planilla' },
    vacaciones: { t: 'Vacaciones y contratos', ico: 'calendario' },
    fichas: { t: 'Fichas incompletas', ico: 'personas' },
    planilla: { t: 'Planilla rara', ico: 'grafica' }
  };
  const FICHA_TXT = { pago: 'Salario y pago', igss: 'IGSS', laboral: 'Trabajo', personales: 'Datos personales', contacto: 'Contacto' };

  function planillaMes(per) {
    return K.P.planillas.find(p => p.periodo === per && p.liquida !== false && (!p.tipo || p.tipo === 'ordinaria') && K.subperiodos(((K.grupos().find(g => g.id === (p.grupo_id || 'principal')) || {}).frecuencia) || 'mensual', per).some(s => s.clave === p.sub && s.liquida));
  }
  function calcMes(e, per) {
    const p = planillaMes(per);
    if (p) { const l = K.P.lineas.find(x => x.planilla_id === p.id && x.empleado_id === e.id && x.incluido !== false); if (l) { const c = K.calcLinea(p, l); if (c) return { c, fuente: p.estado === 'cerrada' ? 'cerrada' : 'preparada' }; } }
    const cer = K.cerradaDelMes(e, per);
    if (cer) return { c: cer, fuente: 'cerrada' };
    return { c: K.calcular({ ...e, salario: K.salarioEn(e, per) }, per, K.subperiodos('mensual', per)[0], { sinVac: true }), fuente: 'ficha' };
  }

  function revisar(per) {
    const out = [];
    const hoy = hoyISO(), ini = per + '-01', fin = finMes(per);
    const corte = fin > hoy ? hoy : fin;
    const add = (cat, e, tipo, txt, det, accion, nivel) => out.push({ cat, e, tipo, clave: `${tipo}|${e ? e.id : ''}`, txt, det, accion, nivel: nivel || 'revisar' });
    const mn = minimoDe(per);
    const gente = activos().filter(e => !e.fecha_ingreso || e.fecha_ingreso <= fin);
    const prev = K.mover(per, -1);
    gente.forEach(e => {
      const sal = K.salarioEn(e, per);
      if (!(sal > 0)) add('salario', e, 'sin_salario', 'No tiene salario en su ficha', 'Sin salario no se calcula su planilla ni su IGSS.', { ficha: 'pago' }, 'atender');
      else if (e.jornada !== 'parcial' && sal < mn.m) add('salario', e, 'bajo_minimo', `Salario bajo el mínimo: ${Q(sal)}`, `El mínimo ${minus(mn.t)} es ${Q(mn.m)} al mes sin la bonificación. Le faltan ${Q(r2(mn.m - sal))}.`, { ficha: 'pago' }, 'atender');
      const bon = e.bonificacion === '' || e.bonificacion == null ? 250 : Number(e.bonificacion) || 0;
      if (bon < 250) add('salario', e, 'bonificacion', `Bonificación incentivo de ${Q(bon)}`, 'La ley pide por lo menos Q 250.00 al mes (Decreto 37-2001).', { ficha: 'pago' }, 'atender');
      if (e.cotiza_igss !== false && !e.afiliacion_igss) add('salario', e, 'sin_afiliacion', 'Cotiza al IGSS y no tiene número de afiliación', 'Sin el número no sale bien en el archivo del IGSS del mes.', { ficha: 'igss' }, 'atender');
      if (e.cotiza_igss === false) add('salario', e, 'no_cotiza', 'No cotiza al IGSS', 'Revise si de verdad no le corresponde: casi todo trabajador va afiliado.', { ficha: 'igss' });

      const s = T() && e.fecha_ingreso ? T().saldo(e, corte) : null;
      if (s && s.saldo > 15) add('vacaciones', e, 'vac_acumuladas', `${s.saldo} días de vacaciones sin gozar`, 'Tiene más de un año de vacaciones acumulado. Lo sano es que las goce cada año; si se acumulan, al terminar la relación se pagan.', { ir: 'vacaciones' });
      if ((e.tipo_contrato === 'plazo_fijo' || e.tipo_contrato === 'obra') && e.fecha_fin_contrato) {
        const n = diasHasta(e.fecha_fin_contrato);
        if (n < 0) add('vacaciones', e, 'contrato_vencido', `Su contrato venció el ${fecha(e.fecha_fin_contrato)} y sigue activo`, 'Decida si se renueva, si pasa a tiempo indefinido o si termina, y deje el contrato nuevo en su expediente.', { ficha: 'laboral' }, 'atender');
        else if (n <= 30) add('vacaciones', e, 'contrato_vence', `Su contrato ${txtOp('tipo_contrato', e.tipo_contrato).toLowerCase()} vence el ${fecha(e.fecha_fin_contrato)}`, `Faltan ${n} ${n === 1 ? 'día' : 'días'}. Decida antes si se renueva o termina.`, { ficha: 'laboral' });
      }
      const ip = (A.periodosDe(e).slice(-1)[0] || {}).inicio || e.fecha_ingreso;
      if (ip) {
        const d = new Date(ip + 'T12:00:00'); d.setMonth(d.getMonth() + 2); d.setDate(d.getDate() - 1);
        const fp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, n = diasHasta(fp);
        if (n >= 0 && n <= 30) add('vacaciones', e, 'prueba', `Termina su período de prueba el ${fecha(fp)}`, `Son los dos primeros meses (Art. 81 del Código de Trabajo). Faltan ${n} ${n === 1 ? 'día' : 'días'}.`, { ficha: 'laboral' });
      }

      const falta = [];
      if (!e.dpi) falta.push(['DPI', 'personales']);
      if (!e.nit) falta.push(['NIT', 'personales']);
      if (e.forma_pago === 'deposito' && (!e.banco || !e.cuenta)) falta.push(['cuenta de banco', 'pago']);
      if (!e.fecha_nacimiento) falta.push(['fecha de nacimiento', 'personales']);
      if (!e.puesto_id) falta.push(['puesto', 'laboral']);
      if (!e.departamento_id) falta.push(['departamento', 'laboral']);
      if (falta.length) add('fichas', e, 'ficha', `Le falta: ${falta.map(x => x[0]).join(', ')}`, 'Con la ficha completa salen bien la planilla, el IGSS, los libros y los documentos.', { ficha: falta[0][1] });

      if (e.fecha_ingreso && e.fecha_ingreso <= fin) {
        const cur = calcMes(e, per), ant = A.contratadoEl(e, prev + '-01') ? calcMes(e, prev) : null;
        const c = cur.c;
        if (c.liquido <= 0) add('planilla', e, 'liquido', `El líquido sale en ${Q(c.liquido)}`, 'Los descuentos se comen todo el pago. Revise los descuentos y anticipos del mes.', { ir: 'novedades' }, 'atender');
        if (c.horas > 40) add('planilla', e, 'horas', `${c.horas} horas extra en el mes`, 'Son muchas. La jornada ordinaria y la extra juntas no pueden pasar de 12 horas al día (Art. 122).', { ir: 'planilla' });
        if (e.puesto_confianza && c.horas) add('planilla', e, 'confianza', 'Es puesto de confianza y tiene horas extra', 'Revise si de verdad le corresponden.', { ir: 'planilla' });
        if (ant && ant.c.devengado > 0 && Math.abs(c.devengado - ant.c.devengado) / ant.c.devengado > 0.25) {
          const d = Math.round((c.devengado - ant.c.devengado) / ant.c.devengado * 100);
          add('planilla', e, 'cambio', `Su pago ${d > 0 ? 'sube' : 'baja'} ${Math.abs(d)} % contra ${MESES[Number(prev.slice(5)) - 1]}`, `Devengado: ${Q(ant.c.devengado)} en ${MESES[Number(prev.slice(5)) - 1]} y ${Q(c.devengado)} ahora${cur.fuente === 'ficha' ? ' (estimado con la ficha)' : ''}.`, { ir: 'planilla' });
        }
      }
    });
    return out;
  }
  const revisadoId = (per, clave) => `${S.eid}|${per}|${clave}`;
  const esRevisado = (per, x) => Z.revisados.some(r => r.id === revisadoId(per, x.clave));
  function pendientes() { if (!puede() || !S.emp) return 0; const per = K.hoyPer(); return revisar(per).filter(x => !esRevisado(per, x)).length; }

  async function sumarUso() {
    const id = `${S.eid}|${hoyISO()}`;
    Z.uso += 1;
    try { await D.guardar('asistente_uso', { id, empresa_id: S.eid, fecha: hoyISO(), n: Z.uso }); } catch (e) { falla(e); }
    document.querySelectorAll('[data-uso]').forEach(x => { x.textContent = Z.uso; });
  }
  const espera = (ms = 650) => new Promise(ok => setTimeout(ok, ms));

  const EXPLICA = {
    bajo_minimo: x => { const mn = minimoDe(Z.per); return `El salario mínimo de ${mn.anio}${mn.acuerdo ? ' lo fija el ' + mn.acuerdo : ''}${mn.atrasado ? ' (el de ' + mn.anioPer + ' todavía no se ha cargado)' : ''}. Para ${minus(mn.t)} es ${Q(mn.m)} al mes (${Q(mn.d)} al día), más la bonificación incentivo de Q 250.00.\n\n${corto(x.e)} gana ${Q(K.salarioEn(x.e, Z.per))}. Si trabaja la jornada completa, hay que subirle el salario por lo menos a ${Q(mn.m)}. Si trabaja menos horas, márquelo como tiempo parcial en su ficha.${mn.supuesto ? '\n\nOjo: la empresa no tiene escogido qué salario mínimo le aplica; se tomó el de su dirección. Escójalo en Datos de la empresa.' : ''}`; },
    sin_salario: () => 'La planilla, el IGSS, las prestaciones y las constancias salen del salario de la ficha. Escríbalo en «Salario y pago».',
    bonificacion: () => 'La bonificación incentivo es de Q 250.00 al mes como mínimo (Decreto 37-2001). No lleva IGSS ni cuenta para las prestaciones. Si la ficha tiene menos, corríjala en «Salario y pago».',
    sin_afiliacion: () => 'Cada persona que cotiza va en el archivo mensual del IGSS con su número de afiliación. Pídale su carné o constancia del IGSS y escriba el número en la sección IGSS de su ficha.',
    no_cotiza: () => 'Casi todo trabajador debe estar afiliado al IGSS: el 4.83 % lo pone él y el 10.67 % la empresa, más 1 % de IRTRA y 1 % de INTECAP. Si está marcado que no cotiza por error, quite la marca en la sección IGSS.',
    vac_acumuladas: () => 'Se ganan 15 días hábiles por cada año cumplido (Art. 130 del Código de Trabajo). Lo sano es programarlas cada año. Puede ver su saldo y anotarle vacaciones en «Vacaciones y permisos».',
    contrato_vencido: () => 'Si la persona sigue trabajando después de que venció su contrato a plazo, conviene dejar claro por escrito qué pasa: un contrato nuevo, el cambio a tiempo indefinido o el fin de la relación. Haga el documento en Documentos y cambie el tipo de contrato en su ficha.',
    contrato_vence: () => 'Decida antes de la fecha si se renueva, si pasa a tiempo indefinido o si termina. Si termina, prepare su liquidación a tiempo.',
    prueba: () => 'Los dos primeros meses son de prueba (Art. 81 del Código de Trabajo): en ese tiempo cualquiera de las partes puede terminar la relación sin responsabilidad. Si se queda, no hay que hacer nada.',
    ficha: x => `A ${corto(x.e)} le falta: ${x.txt.replace(/^Le falta: /, '')}. Esos datos los piden la planilla, el archivo del IGSS, los libros y las constancias. Puede llenarlos con el botón «Arreglar» o pedírselos por su portal.`,
    liquido: () => 'Cuando los descuentos son más que el pago, el líquido sale en cero o negativo. Revise si hay un préstamo o anticipo con cuotas muy grandes y repártalo en más meses en Novedades.',
    horas: () => 'Las horas extra se pagan por lo menos 50 % más que la hora ordinaria (Art. 121) y la jornada ordinaria con la extra no puede pasar de 12 horas al día (Art. 122). Revise que estén bien anotadas.',
    confianza: () => 'Los puestos de confianza no tienen jornada limitada y por eso no se les pagan horas extra. Si sí le corresponden, quite la marca de puesto de confianza en su ficha.',
    cambio: () => 'Un cambio grande contra el mes anterior suele venir de horas extra, bonos, faltas, un aumento o un descuento nuevo. Abra su detalle en la planilla para ver de dónde sale.'
  };

  function itemHTML(per, x, hecho) {
    const r = hecho ? Z.revisados.find(y => y.id === revisadoId(per, x.clave)) : null;
    const accTxt = x.accion.ficha ? 'Arreglar' : x.accion.ir === 'vacaciones' ? 'Ver vacaciones' : x.accion.ir === 'novedades' ? 'Ver novedades' : 'Ver planilla';
    const accTit = x.accion.ficha ? `Abre «${FICHA_TXT[x.accion.ficha]}» de la ficha de ${nombreDe(x.e)} para corregirlo aquí mismo` : `Abre ${accTxt.replace('Ver ', '').toLowerCase()} de la empresa`;
    return `<li class="rh-asis-item${x.nivel === 'atender' ? ' atender' : ''}">
      <button type="button" class="rh-fila-btn" data-emp="${esc(x.e.id)}" title="Abrir la ficha de ${esc(nombreDe(x.e))}"><span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(x.e)))}</span><span class="rh-fila-txt"><b>${esc(nombreDe(x.e))}</b><small class="rh-asis-que">${esc(x.txt)}</small><small>${esc(x.det)}</small>${r ? `<small class="rh-asis-hecho">${svg('alta')}Revisado por ${esc(r.por_nombre || '')} el ${esc(fecha(r.cuando))}</small>` : ''}</span></button>
      <span class="rh-botones rh-botones-fila">
        ${hecho ? `<button type="button" class="m-chip-accion" data-desrevisar="${esc(x.clave)}" title="Lo vuelve a poner en la lista de este mes">Volver a mostrar</button>` : `
        <button type="button" class="m-chip-accion" data-arreglar="${esc(x.clave)}" title="${esc(accTit)}">${svg(x.accion.ficha ? 'lapiz' : 'derecha')}${accTxt}</button>
        <button type="button" class="m-icono-btn" data-explicar="${esc(x.clave)}" title="El asistente explica por qué sale y cómo se arregla" aria-label="Explicar">${svg('asistente')}</button>
        <button type="button" class="m-icono-btn" data-revisado="${esc(x.clave)}" title="Ya lo revisé: deja de salir este mes" aria-label="Ya lo revisé">${svg('alta')}</button>`}
      </span></li>`;
  }

  function vistaRevision() {
    if (!Z.per) Z.per = K.hoyPer();
    const per = Z.per;
    const todos = revisar(per);
    const q = sinTildes(Z.q);
    const filtra = x => !q || sinTildes(nombreDe(x.e) + ' ' + x.txt).includes(q);
    const lista = todos.filter(x => !esRevisado(per, x));
    const hechos = todos.filter(x => esRevisado(per, x));
    const mn = minimoDe(per);
    const atender = lista.filter(x => x.nivel === 'atender').length;
    const pm = planillaMes(per);
    luego(() => {
      document.getElementById('revAnt').onclick = () => { Z.per = K.mover(Z.per, -1); A.pintar(false); };
      document.getElementById('revSig').onclick = () => { Z.per = K.mover(Z.per, 1); A.pintar(false); };
      const h = document.getElementById('revHoy'); if (h) h.onclick = () => { Z.per = K.hoyPer(); A.pintar(false); };
      document.getElementById('revExcel').onclick = () => excelRevision(per, todos);
      const vr = document.getElementById('verRevisados'); if (vr) vr.onclick = () => { Z.verRevisados = !Z.verRevisados; A.pintar(false); };
      const bq = document.getElementById('buscarRev'); if (bq) bq.oninput = () => { Z.q = bq.value; const pos = bq.selectionStart; A.pintar(false).then(() => { const x = document.getElementById('buscarRev'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      const em = document.getElementById('elegirMinimo'); if (em) em.onclick = () => A.editarEmpresa();
      const buscar = k => todos.find(x => x.clave === k);
      document.querySelectorAll('[data-arreglar]').forEach(b => { b.onclick = () => { const x = buscar(b.dataset.arreglar); if (!x) return; if (x.accion.ficha) A.editarSeccion(S.empleados.find(e => e.id === x.e.id) || x.e, x.accion.ficha); else ir(`#/e/${eidURL()}/${x.accion.ir}`); }; });
      document.querySelectorAll('[data-explicar]').forEach(b => { b.onclick = () => { const x = buscar(b.dataset.explicar); if (x) explicar(x); }; });
      document.querySelectorAll('[data-revisado]').forEach(b => { b.onclick = async () => { const x = buscar(b.dataset.revisado); if (!x) return; try { const g = await D.guardar('asistente_revisados', { id: revisadoId(per, x.clave), empresa_id: S.eid, periodo: per, clave: x.clave, que: x.txt, empleado_id: x.e.id, cuando: ahora() }); Z.revisados = Z.revisados.filter(y => y.id !== g.id).concat(g); A.pintar(false); } catch (err) { falla(err); } }; });
      document.querySelectorAll('[data-desrevisar]').forEach(b => { b.onclick = async () => { const id = revisadoId(per, b.dataset.desrevisar); try { await D.borrar('asistente_revisados', id); Z.revisados = Z.revisados.filter(y => y.id !== id); A.pintar(false); } catch (err) { falla(err); } }; });
    });
    const nomPer = K.nombrePer(per);
    const barra = `<div class="m-tarjeta rh-barra-planilla"><div class="rh-mes" role="group" aria-label="Mes">
        <button type="button" class="m-icono-btn" id="revAnt" title="Revisar el mes anterior" aria-label="Mes anterior">${svg('atras')}</button><b>${esc(nomPer)}</b>
        <button type="button" class="m-icono-btn" id="revSig" title="Revisar el mes siguiente" aria-label="Mes siguiente">${svg('flecha')}</button>
        ${per !== K.hoyPer() ? `<button type="button" class="m-chip-accion" id="revHoy" title="Volver al mes de hoy">Este mes</button>` : ''}</div>
        <span class="rh-asis-resumen">${lista.length ? `<span class="m-estado ${atender ? 'error' : 'pendiente'}">${lista.length} por revisar</span>${atender ? `<small>${atender} ${atender === 1 ? 'conviene arreglarla' : 'conviene arreglarlas'} antes del cierre</small>` : ''}` : '<span class="m-estado aprobado">Todo cuadra</span>'}</span>
        <button type="button" class="m-btn m-btn-secundario rh-salida" id="revExcel" title="Baja un Excel con la revisión de ${esc(nomPer.toLowerCase())}">${svg('excel')}<span>Excel</span></button></div>`;
    const nota = `<div class="m-tarjeta rh-nota">${svg('aviso')}<span>Revisión con reglas fijas: no gasta IA, solo avisa y nunca bloquea. Salario mínimo que se usa: <b>${esc(mn.t)}</b>, ${Q(mn.m)} al mes, mínimo de ${mn.anio}${mn.acuerdo ? ' (' + esc(mn.acuerdo) + ')' : ''}.${mn.supuesto ? ' Se tomó de la dirección de la empresa.' : ''} ${A.puedeAdministrar() ? `<button type="button" class="m-chip-accion" id="elegirMinimo" title="Escoger en Datos de la empresa qué salario mínimo le aplica">Cambiar</button>` : ''}${pm ? ` La planilla de ${esc(nomPer.toLowerCase())} está ${pm.estado === 'cerrada' ? 'cerrada' : 'preparada'}: se revisa con sus números.` : ` La planilla de ${esc(nomPer.toLowerCase())} no está preparada: la parte de planilla se estima con la ficha.`}</span></div>`;
    const buscador = todos.length > 12 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarRev" type="search" placeholder="Buscar por persona o por lo que sale" value="${esc(Z.q)}" aria-label="Buscar en la revisión"></div>` : '';
    const tarjetas = Object.entries(CATS).map(([k, c]) => {
      const xs = lista.filter(x => x.cat === k && filtra(x));
      const total = lista.filter(x => x.cat === k).length;
      return `<div class="m-tarjeta rh-asis-cat"><div class="rh-asis-cat-cab"><span class="rh-asis-cat-ico" aria-hidden="true">${svg(c.ico)}</span><h2 class="m-seccion-titulo">${c.t}</h2><span class="m-estado ${total ? 'pendiente' : 'aprobado'}">${total ? total : 'Bien'}</span></div>
        ${xs.length ? `<ul class="rh-filas rh-asis-lista">${xs.map(x => itemHTML(per, x, false)).join('')}</ul>` : `<p class="m-texto-suave">${total ? 'Nada con esa búsqueda.' : 'Nada que revisar.'}</p>`}</div>`;
    }).join('');
    const bloqueHechos = hechos.length ? `<div class="m-tarjeta rh-asis-hechos"><button type="button" class="rh-desplegar" id="verRevisados" aria-expanded="${Z.verRevisados}" title="${Z.verRevisados ? 'Esconder' : 'Ver'} lo que ya se revisó este mes">${svg(Z.verRevisados ? 'atras' : 'flecha')}<b>Ya revisados (${hechos.length})</b></button>${Z.verRevisados ? `<ul class="rh-filas rh-asis-lista">${hechos.filter(filtra).map(x => itemHTML(per, x, true)).join('')}</ul>` : ''}</div>` : '';
    return barra + nota + buscador + `<div class="rh-asis-rejilla">${tarjetas}</div>` + bloqueHechos;
  }

  async function explicar(x) {
    const v = ventana({ titulo: 'Por qué sale', sub: esc(`${nombreDe(x.e)} · ${x.txt}`), ancho: 560, cuerpo: `<div class="rh-asis-resp" id="expResp"><span class="rh-asis-pensando"><i></i><i></i><i></i>Pensando…</span></div>`, botones: [{ txt: 'Cerrar' }] });
    await sumarUso();
    await espera();
    const el = v.cuerpo.querySelector('#expResp');
    if (!el) return;
    const t = (EXPLICA[x.tipo] || (() => x.det))(x);
    el.innerHTML = parrafos(t) + `<p class="rh-asis-demo">${svg('aviso')}${esc(DEMO_TXT)}</p>`;
  }
  const parrafos = t => String(t).split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>`).join('');

  async function excelRevision(per, todos) {
    try {
      const X = await A.cargarXLSX();
      const wb = X.utils.book_new();
      const filas = todos.map(x => { const r = Z.revisados.find(y => y.id === revisadoId(per, x.clave)); return { Grupo: CATS[x.cat].t, Persona: nombreDe(x.e), 'Qué sale': x.txt, Detalle: x.det, Importancia: x.nivel === 'atender' ? 'Arreglar antes del cierre' : 'Revisar', Revisado: r ? `${r.por_nombre || ''} ${fecha(r.cuando)}` : '' }; });
      const ws = X.utils.json_to_sheet(filas.length ? filas : [{ Grupo: 'Todo cuadra' }]);
      ws['!cols'] = [{ wch: 22 }, { wch: 30 }, { wch: 46 }, { wch: 70 }, { wch: 24 }, { wch: 26 }];
      X.utils.book_append_sheet(wb, ws, 'Revisión');
      X.writeFile(wb, `Revisión antes del cierre ${nombreEmp()} ${per}.xlsx`);
    } catch (e) { falla(e); }
  }

  const TIPOS_B = {
    llamada: { t: 'Llamada de atención', ico: 'aviso', sub: 'Verbal, por escrito o memorándum, con los hechos que usted escriba.' },
    puesto: { t: 'Descripción de puesto', ico: 'catalogo', sub: 'Funciones, requisitos y a quién reporta. Queda guardada en el puesto.' },
    comunicado: { t: 'Aviso o comunicado', ico: 'correo', sub: 'Asueto, cambio de horario, aguinaldo o lo que necesite, listo para WhatsApp, correo o el portal.' },
    respuesta: { t: 'Respuesta al empleado', ico: 'portal', sub: 'Contesta una solicitud del portal en tono formal y le llega a su portal.' }
  };
  const ESTADOS_B = { borrador: ['Borrador', 'pendiente'], aprobado: ['Aprobado', 'aprobado'], descartado: ['Descartado', 'rh-sin'] };

  function campoPersona(lista, sel, id = 'asPersona') { return window.RRHHBuscador.persona(lista, id, sel || ''); }
  function leerPersona(raiz, id = 'asPersona') {
    const el = raiz.querySelector('#' + id); if (!el) return null;
    return S.empleados.find(e => e.id === el.value) || null;
  }
  const campo = (id, l, html, ayuda, ancho) => `<div class="m-campo${ancho ? ' rh-ancho' : ''}"><label for="${id}">${l}</label>${html}${ayuda ? `<span class="m-ayuda">${ayuda}</span>` : ''}</div>`;
  const sel = (id, ops, v) => `<select class="m-entrada" id="${id}">${ops.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const val = (raiz, id) => { const el = raiz.querySelector('#' + id); return el ? el.value.trim() : ''; };

  function genLlamada(d) {
    const e = d.e, puesto = catNombre('puesto_id', e.puesto_id) || 'su puesto';
    const rep = S.emp.representante_legal || 'La administración', cargo = S.emp.cargo_representante || '';
    const hechos = d.hechos.replace(/\s+$/, '').replace(/([^.!?])$/, '$1.');
    const cuando = d.fecha ? `el ${fechaLarga(d.fecha)}` : 'recientemente';
    const tono = d.tono === 'cordial'
      ? 'Sabemos que usted es una persona valiosa para el equipo y confiamos en que esto no se repetirá. Si algo le impide cumplir, le pedimos que lo platique con su jefe para buscar juntos una solución.'
      : 'Le pedimos corregir esta conducta de inmediato. Si se repite, la empresa podrá tomar las medidas que permiten el Código de Trabajo y el reglamento interior de trabajo.';
    if (d.clase === 'verbal') return { titulo: 'CONSTANCIA DE LLAMADA DE ATENCIÓN VERBAL', nombre: 'Llamada de atención verbal', texto: `**${nombreDe(e)}**\n${puesto}\n\nPor este medio se hace constar que ${cuando} se le hizo una llamada de atención verbal por lo siguiente: ${hechos}\n\n${tono}\n\nCon su firma, usted hace constar que recibió esta llamada de atención. Firmar no quiere decir que esté de acuerdo: puede dejar por escrito su versión de los hechos. Esta constancia queda en su expediente.` };
    if (d.clase === 'memo') return { titulo: 'MEMORÁNDUM', nombre: 'Memorándum', texto: `**Para:** ${nombreDe(e)}, ${puesto}\n**De:** ${rep}${cargo ? ', ' + cargo : ''}\n**Asunto:** ${d.asunto || 'Llamada de atención'}\n\nPor este medio le hacemos saber lo siguiente, ocurrido ${cuando}: ${hechos}\n\n${tono}\n\nLe pedimos firmar de recibido. Este memorándum queda en su expediente.` };
    return { titulo: 'AMONESTACIÓN POR ESCRITO', nombre: 'Amonestación', texto: `**${nombreDe(e)}**\n${puesto}\n\nPor este medio se le amonesta por escrito por el hecho siguiente, ocurrido ${cuando}: ${hechos}\n\nEsta conducta va en contra de las obligaciones que tiene como trabajador según el artículo 63 del Código de Trabajo y el reglamento interior de trabajo de la empresa.\n\n${tono}\n\nCon su firma, usted hace constar que recibió esta amonestación; puede dejar por escrito su versión de los hechos. Esta amonestación queda en su expediente.` };
  }

  const PUESTOS_TIPO = [
    { re: /panad|pastel|cocin|produc/, obj: 'Elaborar los productos de la planta con la calidad, la higiene y los tiempos que pide la empresa.', fun: ['Preparar las masas y los productos según las recetas y la producción del día.', 'Hornear y revisar que cada producto salga con la calidad de la casa.', 'Mantener limpios y ordenados su área, el equipo y los utensilios.', 'Cumplir las normas de higiene y seguridad de la planta.', 'Avisar a tiempo cuando falten insumos o falle un equipo.'], req: ['Experiencia en panadería o en producción de alimentos.', 'Tarjeta de salud vigente.', 'Disponibilidad para el horario de madrugada.'], com: ['Orden y limpieza', 'Trabajo en equipo', 'Puntualidad', 'Cuidado del detalle'] },
    { re: /vend|mostrador|caj|tienda/, obj: 'Atender a los clientes y vender los productos de la empresa con buen trato y cuidando el dinero y la mercadería.', fun: ['Atender a cada cliente con amabilidad y rapidez.', 'Cobrar, entregar el cambio y cuadrar la caja al final del turno.', 'Mantener el área de venta limpia, surtida y ordenada.', 'Reportar faltantes, productos vencidos o quejas de los clientes.', 'Cumplir las metas de venta del mes.'], req: ['Diversificado completo.', 'Experiencia en ventas o atención al cliente.', 'Manejo básico de caja.'], com: ['Servicio al cliente', 'Honradez', 'Buena presentación', 'Facilidad de palabra'] },
    { re: /piloto|conduct|chofer|repart/, obj: 'Llevar la mercadería o a las personas a su destino a tiempo y con seguridad, cuidando el vehículo de la empresa.', fun: ['Hacer las rutas asignadas en el horario establecido.', 'Revisar el vehículo antes de salir y reportar cualquier falla.', 'Entregar la mercadería completa y recoger las firmas o los cobros.', 'Respetar las leyes de tránsito y los límites de velocidad.', 'Mantener el vehículo limpio y con sus papeles al día.'], req: ['Licencia de conducir vigente del tipo que pide el vehículo.', 'Experiencia comprobable como piloto.', 'Conocimiento de las rutas de la zona.'], com: ['Responsabilidad', 'Prudencia', 'Puntualidad', 'Honradez'] },
    { re: /bodeg|almac|inventar/, obj: 'Recibir, guardar y entregar la mercadería y los insumos, llevando el control exacto de lo que entra y sale.', fun: ['Recibir la mercadería y revisar que venga completa y en buen estado.', 'Ordenar la bodega para que todo se encuentre rápido.', 'Despachar lo que se pide con su documento de salida.', 'Llevar el control del inventario y hacer los conteos.', 'Avisar cuando algo esté por terminarse o por vencer.'], req: ['Experiencia en bodega o inventarios.', 'Manejo básico de computadora.', 'Capacidad para cargar peso moderado.'], com: ['Orden', 'Exactitud', 'Honradez', 'Responsabilidad'] },
    { re: /contad|contab|financ/, obj: 'Llevar la contabilidad de la empresa al día y cumplir a tiempo con las obligaciones ante la SAT y el IGSS.', fun: ['Registrar las compras, las ventas y los gastos del mes.', 'Preparar las conciliaciones bancarias y los estados financieros.', 'Preparar y presentar las declaraciones de impuestos a tiempo.', 'Revisar la planilla y sus pagos al IGSS.', 'Atender las consultas de la gerencia y de los auditores.'], req: ['Perito contador o estudios universitarios en contaduría.', 'Experiencia en contabilidad guatemalteca.', 'Manejo de Excel y de la Agencia Virtual de la SAT.'], com: ['Exactitud', 'Confidencialidad', 'Orden', 'Análisis'] },
    { re: /gerent|director|jefe|admin/, obj: 'Dirigir la empresa o el área para que cumpla sus metas, cuidando a su gente, sus recursos y sus números.', fun: ['Fijar las metas del mes y darles seguimiento.', 'Coordinar y apoyar a las personas a su cargo.', 'Revisar los resultados, los costos y los pagos importantes.', 'Representar a la empresa ante clientes, proveedores e instituciones.', 'Tomar las decisiones que corresponden a su puesto.'], req: ['Estudios universitarios en administración o carrera afín.', 'Experiencia dirigiendo equipos.', 'Manejo de presupuestos.'], com: ['Liderazgo', 'Toma de decisiones', 'Comunicación', 'Visión del negocio'] },
    { re: /secret|recep|asist/, obj: 'Apoyar a la administración en la atención, los documentos y la agenda para que la oficina funcione en orden.', fun: ['Atender a las visitas y las llamadas con buen trato.', 'Llevar la agenda y los archivos de la oficina.', 'Redactar cartas, notas y documentos sencillos.', 'Recibir y repartir la correspondencia.', 'Apoyar en las compras y los pagos menores.'], req: ['Secretariado o diversificado completo.', 'Manejo de Word, Excel y correo.', 'Buena ortografía.'], com: ['Organización', 'Discreción', 'Buen trato', 'Atención al detalle'] },
    { re: /rrhh|recursos|personal|planilla/, obj: 'Manejar los expedientes, la planilla y los trámites del personal, cumpliendo las leyes laborales.', fun: ['Mantener al día el expediente de cada persona.', 'Preparar la planilla del período y sus pagos al IGSS.', 'Controlar las vacaciones, los permisos y la asistencia.', 'Hacer los contratos, las constancias y las cartas.', 'Atender las dudas del personal.'], req: ['Estudios en administración, psicología industrial o carrera afín.', 'Conocimiento del Código de Trabajo y del IGSS.', 'Manejo de Excel.'], com: ['Confidencialidad', 'Trato con las personas', 'Orden', 'Criterio'] },
    { re: /mecan|manten|tecnic/, obj: 'Mantener los vehículos y el equipo funcionando, haciendo el mantenimiento a tiempo y arreglando las fallas.', fun: ['Hacer el mantenimiento preventivo según el calendario.', 'Revisar y reparar las fallas que se reporten.', 'Llevar el control de repuestos y herramientas.', 'Anotar cada trabajo hecho en la bitácora.', 'Cumplir las normas de seguridad del taller.'], req: ['Estudios técnicos en mecánica.', 'Experiencia comprobable.', 'Herramienta básica propia (deseable).'], com: ['Precisión', 'Responsabilidad', 'Solución de problemas', 'Seguridad'] }
  ];
  function genPuesto(d) {
    const nom = catNombre('puesto_id', d.puesto) || 'Puesto';
    const base = PUESTOS_TIPO.find(x => x.re.test(sinTildes(nom))) || { obj: `Cumplir las labores propias del puesto de ${nom.toLowerCase()} con calidad y a tiempo.`, fun: ['Hacer las tareas propias del puesto según las indicaciones de su jefe.', 'Cuidar el equipo y los materiales que se le entregan.', 'Reportar a tiempo cualquier problema.', 'Cumplir los horarios y el reglamento interior de trabajo.'], req: ['Escolaridad y experiencia según el puesto.'], com: ['Responsabilidad', 'Puntualidad', 'Trabajo en equipo'] };
    const lineas = t => t.split(/\n|;/).map(x => x.trim().replace(/^[-•*]\s*/, '')).filter(Boolean).map(x => x.charAt(0).toUpperCase() + x.slice(1).replace(/([^.])$/, '$1.'));
    const fun = d.funciones ? lineas(d.funciones) : base.fun;
    const req = d.requisitos ? lineas(d.requisitos) : base.req;
    const gente = activos().filter(e => e.puesto_id === d.puesto);
    const depto = d.depto ? catNombre('departamento_id', d.depto) : (gente[0] ? catNombre('departamento_id', gente[0].departamento_id) : '');
    const jor = gente[0] ? txtOp('jornada', gente[0].jornada) : '';
    const hor = gente[0] ? catNombre('horario_id', gente[0].horario_id) : '';
    return { titulo: `DESCRIPCIÓN DEL PUESTO: ${nom.toUpperCase()}`, texto: `**Puesto:** ${nom}\n**Departamento:** ${depto || '—'}\n**Reporta a:** ${d.reporta || '—'}${jor ? `\n**Jornada:** ${jor}${hor ? ' · horario ' + hor.toLowerCase() : ''}` : ''}\n\n**Objetivo del puesto**\n${base.obj}\n\n**Funciones principales**\n${fun.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\n**Requisitos**\n${req.map(x => '• ' + x).join('\n')}\n\n**Competencias**\n${base.com.join(' · ')}\n\nEsta descripción no limita otras tareas relacionadas que su jefe le asigne dentro de su jornada y de lo que dice su contrato.` };
  }

  const TEMAS = [['asueto', 'Asueto o feriado'], ['horario', 'Cambio de horario'], ['aguinaldo', 'Pago del aguinaldo'], ['bono14', 'Pago del Bono 14'], ['reunion', 'Reunión del personal'], ['otro', 'Otro tema']];
  function genComunicado(d) {
    const f = d.fecha ? fechaLarga(d.fecha) : '______';
    const det = d.detalle ? d.detalle.replace(/([^.!?])$/, '$1.') : '';
    const firma = `\n\nAtentamente,\n${S.emp.representante_legal || 'La administración'}\n${nombreEmp()}`;
    const cuerpo = {
      asueto: { t: 'Aviso de asueto', x: `Les informamos que el ${f} es día de asueto${det ? ': ' + minus(det) : '.'} Ese día no se labora y se paga como día de descanso. Las labores se reanudan en su horario normal al día siguiente.\n\nSi su área debe trabajar ese día, su jefe se lo hará saber; esas horas se pagan como dice la ley.` },
      horario: { t: 'Cambio de horario', x: `Les informamos que a partir del ${f} cambia el horario de trabajo${det ? ': ' + minus(det) : '.'}\n\nLes pedimos tomar nota y organizarse con tiempo. Si el cambio le causa algún problema, platíquelo con su jefe o con Recursos Humanos.` },
      aguinaldo: { t: 'Pago del aguinaldo', x: `Les informamos que el aguinaldo de este año se paga el ${f}${det ? '. ' + det : '.'}\n\nEl aguinaldo equivale a un salario ordinario por el año completo de trabajo, o la parte que corresponde si entró durante el año (Decreto 76-78). Su boleta estará en su portal.` },
      bono14: { t: 'Pago del Bono 14', x: `Les informamos que el Bono 14 se paga el ${f}${det ? '. ' + det : '.'}\n\nEl Bono 14 equivale a un salario ordinario por el año completo de trabajo, del 1 de julio al 30 de junio, o la parte que corresponde (Decreto 42-92). Su boleta estará en su portal.` },
      reunion: { t: 'Reunión del personal', x: `Les invitamos a la reunión del personal el ${f}${det ? '. ' + det : '.'}\n\nSu asistencia es importante. Si no puede llegar, avísele a su jefe con anticipación.` },
      otro: { t: d.asunto || 'Comunicado', x: `${det || 'Les informamos lo siguiente: ______.'}${d.fecha ? `\n\nEsto aplica desde el ${f}.` : ''}\n\nCualquier duda, con gusto la atiende Recursos Humanos.` }
    }[d.tema] || { t: 'Comunicado', x: det };
    return { titulo: cuerpo.t, texto: `Estimados colaboradores:\n\n${cuerpo.x}${firma}` };
  }

  function refsRespuesta() {
    const out = [];
    const sols = (PO() && PO().X.solsAdm) || [];
    sols.forEach(x => { const e = S.empleados.find(y => y.id === x.empleado_id); if (e) out.push({ id: 'solicitudes|' + x.id, tabla: 'solicitudes', x, e, t: x.tipo === 'datos' ? 'Cambio de datos' : (x.plantilla || 'Constancia'), det: x.motivo || '' }); });
    ((T() && T().X.aus) || []).filter(x => !['falta', 'suspension_igss'].includes(x.tipo) && (x.estado === 'pendiente' || diasHasta(String(x.creado || x.desde).slice(0, 10)) >= -120)).forEach(x => { const e = S.empleados.find(y => y.id === x.empleado_id); if (e) out.push({ id: 'ausencias|' + x.id, tabla: 'ausencias', x, e, t: (T().TIPOS[x.tipo] || {}).t || x.tipo, det: `${fecha(x.desde)}${x.hasta !== x.desde ? ' al ' + fecha(x.hasta) : ''}` }); });
    const orden = { pendiente: 0, aprobada: 1, rechazada: 2 };
    return out.filter(r => !['anulada', 'cancelada'].includes(r.x.estado)).sort((a, b) => (orden[a.x.estado] ?? 3) - (orden[b.x.estado] ?? 3) || String(b.x.creado || '').localeCompare(String(a.x.creado || '')));
  }
  const SENTIDOS = [['aprobada', 'Sí se le da'], ['negada', 'No se le puede dar'], ['lista', 'Ya está lista'], ['faltan', 'Faltan datos']];
  function genRespuesta(d) {
    const r = d.ref, e = r.e;
    const que = r.tabla === 'ausencias' ? `su solicitud de ${r.t.toLowerCase()} del ${r.det}` : r.x.tipo === 'datos' ? 'su solicitud de cambio de datos' : `su solicitud de ${r.t.toLowerCase()}`;
    const mot = d.motivo ? d.motivo.replace(/([^.!?])$/, '$1.') : '';
    const txt = {
      aprobada: `Le informamos que ${que} fue aprobada.${mot ? ' ' + mot : ''}${r.tabla === 'ausencias' ? ' Ya quedó anotada y se ve en su portal.' : ''}`,
      negada: `Le informamos que por ahora no es posible aprobar ${que}.${mot ? ' El motivo es el siguiente: ' + mot : ''} Si tiene dudas o quiere proponer otra fecha, con gusto lo platicamos.`,
      lista: `Le informamos que ${que} ya está lista.${mot ? ' ' + mot : ' Puede verla en su portal o recogerla firmada en Recursos Humanos.'}`,
      faltan: `Para atender ${que} necesitamos lo siguiente: ${mot || '______.'} En cuanto nos lo haga llegar, la trabajamos.`
    }[d.sentido];
    return { titulo: `Respuesta a ${corto(e)}: ${r.t}`, texto: `${estimado(e)} ${corto(e)}:\n\n${txt}\n\nAtentamente,\nRecursos Humanos · ${nombreEmp()}` };
  }

  function redactar(tipo, pre) {
    pre = pre || {};
    const T0 = TIPOS_B[tipo];
    let form = '';
    if (tipo === 'llamada') form = campo('asPersona', 'Persona', campoPersona(activos(), pre.empleado_id)) + campo('asClase', 'Qué documento', sel('asClase', [['escrita', 'Amonestación por escrito'], ['verbal', 'Constancia de llamada verbal'], ['memo', 'Memorándum interno']], pre.clase || 'escrita')) + campo('asFecha', 'Fecha del hecho', `<input class="m-entrada" type="date" id="asFecha" value="${esc(pre.fecha || hoyISO())}">`) + campo('asTono', 'Tono', sel('asTono', [['firme', 'Firme'], ['cordial', 'Cordial']], pre.tono || 'firme')) + campo('asAsunto', 'Asunto (solo memorándum)', `<input class="m-entrada" id="asAsunto" value="${esc(pre.asunto || '')}" placeholder="Llegadas tarde">`, '', true) + campo('asHechos', 'Qué pasó', `<textarea class="m-entrada" id="asHechos" rows="3" placeholder="Llegó 40 minutos tarde tres días seguidos sin avisar.">${esc(pre.hechos || '')}</textarea>`, 'Escriba los hechos como pasaron: fecha, hora y lo que se hizo o se dejó de hacer.', true);
    if (tipo === 'puesto') form = campo('asPuesto', 'Puesto', sel('asPuesto', [['', 'Escoja el puesto']].concat((S.cat.puestos || []).filter(p => p.activo !== false).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(p => [p.id, p.nombre + (p.descripcion ? ' · ya tiene descripción' : '')])), pre.puesto || '')) + campo('asDepto', 'Departamento', sel('asDepto', [['', 'El de quienes tienen el puesto']].concat((S.cat.departamentos || []).map(d => [d.id, d.nombre])), pre.depto || '')) + campo('asReporta', 'Reporta a', `<input class="m-entrada" id="asReporta" value="${esc(pre.reporta || '')}" placeholder="Gerente general">`, '', true) + campo('asFunciones', 'Funciones que usted quiere que diga', `<textarea class="m-entrada" id="asFunciones" rows="3" placeholder="Una por renglón. Si lo deja vacío, el asistente las propone.">${esc(pre.funciones || '')}</textarea>`, '', true) + campo('asRequisitos', 'Requisitos', `<textarea class="m-entrada" id="asRequisitos" rows="2" placeholder="Uno por renglón. Si lo deja vacío, el asistente los propone.">${esc(pre.requisitos || '')}</textarea>`, '', true);
    if (tipo === 'comunicado') form = campo('asTema', 'Tema', sel('asTema', TEMAS, pre.tema || 'asueto')) + campo('asFecha', 'Fecha', `<input class="m-entrada" type="date" id="asFecha" value="${esc(pre.fecha || '')}">`) + campo('asPara', 'Para quién', sel('asPara', [['todos', 'Todo el personal']].concat((S.cat.departamentos || []).map(d => [d.id, 'Solo ' + d.nombre])), pre.para || 'todos')) + campo('asAsunto', 'Asunto (si es otro tema)', `<input class="m-entrada" id="asAsunto" value="${esc(pre.asunto || '')}">`) + campo('asDetalle', 'Detalle', `<textarea class="m-entrada" id="asDetalle" rows="3" placeholder="Por el Día de la Revolución. El nuevo horario es de 7:00 a 16:00.">${esc(pre.detalle || '')}</textarea>`, '', true);
    if (tipo === 'respuesta') {
      const refs = refsRespuesta();
      if (!refs.length) { aviso('No hay solicitudes del portal ni de vacaciones para contestar.', 'aviso'); return; }
      form = campo('asRef', 'Solicitud', sel('asRef', refs.map(r => [r.id, `${nombreDe(r.e)} · ${r.t}${r.det ? ' · ' + r.det : ''} · ${(r.x.estado || '').replace(/^./, c => c.toUpperCase())}`]), pre.ref || refs[0].id), refs.length > 12 ? 'Las pendientes salen primero.' : '', true) + campo('asSentido', 'Qué se le contesta', sel('asSentido', SENTIDOS, pre.sentido || 'aprobada')) + campo('asMotivo', 'Motivo o detalle', `<textarea class="m-entrada" id="asMotivo" rows="2" placeholder="Ese mes hay mucha producción; le proponemos la primera semana de enero.">${esc(pre.motivo || '')}</textarea>`, '', true);
    }
    let gen = pre.gen || null;
    const leer = raiz => {
      if (tipo === 'llamada') { const e = leerPersona(raiz); if (!e) throw new Error('Escoja a la persona.'); const h = val(raiz, 'asHechos'); if (!h) throw new Error('Escriba qué pasó.'); return { e, empleado_id: e.id, clase: val(raiz, 'asClase'), fecha: val(raiz, 'asFecha'), tono: val(raiz, 'asTono'), asunto: val(raiz, 'asAsunto'), hechos: h }; }
      if (tipo === 'puesto') { const p = val(raiz, 'asPuesto'); if (!p) throw new Error('Escoja el puesto.'); return { puesto: p, depto: val(raiz, 'asDepto'), reporta: val(raiz, 'asReporta'), funciones: val(raiz, 'asFunciones'), requisitos: val(raiz, 'asRequisitos') }; }
      if (tipo === 'comunicado') { const t = val(raiz, 'asTema'); if (t !== 'otro' && !val(raiz, 'asFecha')) throw new Error('Escriba la fecha.'); if (t === 'otro' && !val(raiz, 'asDetalle')) throw new Error('Escriba el detalle.'); return { tema: t, fecha: val(raiz, 'asFecha'), para: val(raiz, 'asPara'), asunto: val(raiz, 'asAsunto'), detalle: val(raiz, 'asDetalle') }; }
      const id = val(raiz, 'asRef'), ref = refsRespuesta().find(r => r.id === id); if (!ref) throw new Error('Escoja la solicitud.'); return { ref, refId: id, sentido: val(raiz, 'asSentido'), motivo: val(raiz, 'asMotivo') };
    };
    const generar = d => tipo === 'llamada' ? genLlamada(d) : tipo === 'puesto' ? genPuesto(d) : tipo === 'comunicado' ? genComunicado(d) : genRespuesta(d);
    const guardar = async (v, aprobar) => {
      const ta = v.cuerpo.querySelector('#asTexto');
      if (!gen || !ta.value.trim()) { aviso('Primero toque «Redactar con IA» o escriba el texto.', 'aviso'); return false; }
      let d; try { d = leer(v.cuerpo); } catch (err) { aviso(esc(err.message), 'aviso'); return false; }
      const datos = { ...d }; delete datos.e; delete datos.ref;
      const fila = { id: pre.id, empresa_id: S.eid, tipo, titulo: v.cuerpo.querySelector('#asTitulo').value.trim() || gen.titulo, texto: ta.value, nombre_doc: gen.nombre || '', datos, empleado_id: d.empleado_id || (d.ref ? d.ref.e.id : ''), estado: 'borrador' };
      if (!pre.id) fila.creado = ahora();
      const g = await D.guardar('asistente_borradores', fila);
      Z.borradores = Z.borradores.filter(x => x.id !== g.id).concat(g);
      if (aprobar) { v.cerrar(); await aprobarB(g); return; }
      aviso(`Borrador guardado. Lo aprueba en Asistente › Borradores.`, 'exito');
      A.pintar(false);
    };
    const v = ventana({
      titulo: (pre.id ? 'Borrador: ' : '') + T0.t, sub: esc(T0.sub), ancho: 760,
      cuerpo: `<div class="rh-form">${form}</div>
        <div class="rh-asis-redactar"><button type="button" class="m-btn m-btn-secundario" id="asGenerar" title="El asistente escribe un borrador con lo que puso arriba">${svg('asistente')}<span>${gen ? 'Redactar otra vez' : 'Redactar con IA'}</span></button><span class="m-ayuda">Usted lo revisa, lo cambia si quiere y lo aprueba. Nada se manda ni se guarda solo.</span></div>
        <div class="rh-asis-borrador" id="asBorrador"${gen ? '' : ' hidden'}>
          ${campo('asTitulo', 'Título', `<input class="m-entrada" id="asTitulo" value="${esc(gen ? (pre.titulo || gen.titulo) : '')}">`, '', true)}
          ${campo('asTexto', 'Texto', `<textarea class="m-entrada rh-doc-texto" id="asTexto" rows="12">${esc(gen ? (pre.texto || gen.texto) : '')}</textarea>`, '**texto** sale en negrita.', true)}
          <p class="rh-asis-demo">${svg('aviso')}${esc(DEMO_TXT)}</p>
        </div>`,
      botones: [{ txt: 'Cancelar', titulo: 'Cierra sin guardar' }, { txt: 'Guardar borrador', titulo: 'Lo guarda en Borradores para aprobarlo después', accion: vv => guardar(vv, false) }, { txt: tipo === 'llamada' ? 'Aprobar y hacer documento' : tipo === 'puesto' ? 'Aprobar y guardar en el puesto' : tipo === 'comunicado' ? 'Aprobar y mandar' : 'Aprobar y mandar a su portal', clase: 'm-btn-primario', titulo: 'Usted lo aprueba: se guarda y sigue el paso que corresponde', accion: vv => guardar(vv, true) }]
    });
    v.cuerpo.querySelector('#asGenerar').onclick = async ev => {
      const b = ev.currentTarget;
      let d; try { d = leer(v.cuerpo); } catch (err) { aviso(esc(err.message), 'aviso'); return; }
      if (b.dataset.ocupado) return;
      b.dataset.ocupado = '1'; b.querySelector('span').textContent = 'Escribiendo…';
      try {
        await sumarUso(); await espera(800);
        gen = generar(d);
        const caja = v.cuerpo.querySelector('#asBorrador');
        caja.hidden = false;
        caja.querySelector('#asTitulo').value = gen.titulo;
        caja.querySelector('#asTexto').value = gen.texto;
        caja.querySelector('#asTexto').focus({ preventScroll: true });
        caja.scrollIntoView({ block: 'nearest' });
      } finally { delete b.dataset.ocupado; b.querySelector('span').textContent = 'Redactar otra vez'; }
    };
    if (tipo === 'llamada') { const c = v.cuerpo.querySelector('#asClase'), as = v.cuerpo.querySelector('#asAsunto').closest('.m-campo'); const f = () => { as.style.display = c.value === 'memo' ? '' : 'none'; }; c.onchange = f; f(); }
    if (tipo === 'comunicado') { const c = v.cuerpo.querySelector('#asTema'), as = v.cuerpo.querySelector('#asAsunto').closest('.m-campo'); const f = () => { as.style.display = c.value === 'otro' ? '' : 'none'; }; c.onchange = f; f(); }
  }

  async function marcarAprobado(b, extra) {
    const g = await D.guardar('asistente_borradores', { id: b.id, empresa_id: S.eid, estado: 'aprobado', aprobado_cuando: ahora(), ...(extra || {}) });
    Z.borradores = Z.borradores.filter(x => x.id !== g.id).concat(g);
    return g;
  }
  async function aprobarB(b) {
    try {
      if (b.tipo === 'llamada') {
        const e = S.empleados.find(x => x.id === b.empleado_id);
        if (!e) { aviso('Esa persona ya no está en la empresa.', 'aviso'); return; }
        if (!A.EXT.hacerDocumento) { aviso('El módulo de documentos no está cargado.', 'peligro'); return; }
        A.EXT.hacerDocumento(e, 'b-amonestacion', {}, { texto: b.texto, titulo: b.titulo, nombre: b.nombre_doc || 'Amonestación', alGuardar: async numero => { await marcarAprobado(b, { resultado: `Documento No. ${numero} en su expediente` }); A.pintar(false); } });
        aviso('Revise el documento: al tocar «Imprimir y guardar» le da número y queda en su expediente.', 'info', 6500);
        return;
      }
      if (b.tipo === 'puesto') {
        const p = (S.cat.puestos || []).find(x => x.id === b.datos.puesto);
        if (!p) { aviso('Ese puesto ya no existe en los catálogos.', 'aviso'); return; }
        if (p.descripcion && p.descripcion_borrador !== b.id && !(await confirmar(`El puesto «${esc(p.nombre)}» ya tiene una descripción aprobada. ¿La cambia por esta?`, { si: 'Cambiar', titulo: 'Ya tiene descripción' }))) return;
        await D.guardar('puestos', { id: p.id, empresa_id: S.eid, descripcion: b.texto, descripcion_titulo: b.titulo, descripcion_aprobada: hoyISO(), descripcion_por: S.yo.nombre, descripcion_borrador: b.id });
        await marcarAprobado(b, { resultado: `Guardada en el puesto ${p.nombre}` });
        aviso(`Listo: la descripción quedó guardada en el puesto «${esc(p.nombre)}».`, 'exito');
        A.pintar(false);
        return;
      }
      if (b.tipo === 'comunicado') { const g = b.estado === 'aprobado' ? b : await marcarAprobado(b, { resultado: 'Aprobado, falta mandarlo' }); A.pintar(false); mandarComunicado(g); return; }
      if (b.tipo === 'respuesta') {
        const [tabla, id] = String(b.datos.refId || '').split('|');
        const lista = tabla === 'ausencias' ? (T() && T().X.aus) || [] : (PO() && PO().X.solsAdm) || [];
        const x = lista.find(y => y.id === id);
        if (!x) { aviso('Esa solicitud ya no está.', 'aviso'); return; }
        await D.guardar(tabla, { id: x.id, empresa_id: x.empresa_id, respuesta: b.texto, respuesta_por_nombre: S.yo.nombre, respuesta_cuando: ahora() });
        x.respuesta = b.texto;
        const e = S.empleados.find(y => y.id === x.empleado_id);
        await marcarAprobado(b, { resultado: `En el portal de ${e ? corto(e) : 'la persona'}` });
        aviso(`Listo: ${esc(e ? corto(e) : 'la persona')} ve la respuesta en su portal, en «Lo que he pedido».${x.estado === 'pendiente' ? ' La solicitud sigue pendiente: apruébela o recházela en su pantalla.' : ''}`, 'exito', 7000);
        A.pintar(false);
      }
    } catch (err) { falla(err); }
  }

  function destinatarios(b) {
    const para = (b.datos && b.datos.para) || 'todos';
    return activos().filter(e => para === 'todos' || e.departamento_id === para);
  }
  function mandarComunicado(b) {
    const gente = destinatarios(b);
    const correos = gente.map(e => e.correo).filter(Boolean);
    const conPortal = PO() && PO().X.accesos ? gente.filter(e => PO().X.accesos.some(a => a.empleado_id === e.id && a.activo)).length : gente.length;
    const hecho = k => (b.canales || []).includes(k) ? '<span class="m-estado aprobado">Hecho</span>' : '';
    const op = (k, ico, t, sub) => `<button type="button" class="rh-felic-op" data-canal="${k}" title="${esc(sub)}">${svg(ico)}<span><b>${t}</b><small>${esc(sub)}</small></span>${hecho(k)}</button>`;
    const v = ventana({
      titulo: 'Mandar el comunicado', sub: esc(`${b.titulo} · para ${gente.length} ${gente.length === 1 ? 'persona' : 'personas'}`), ancho: 620,
      cuerpo: `<div class="rh-felic-ops">
        ${op('whatsapp', 'telefono', 'WhatsApp', 'Abre WhatsApp con el texto listo para escoger el grupo o los contactos')}
        ${op('correo', 'correo', 'Correo', correos.length ? `Abre su correo con ${correos.length} ${correos.length === 1 ? 'dirección' : 'direcciones'} en copia oculta` : 'Nadie de este grupo tiene correo en su ficha')}
        ${op('portal', 'portal', 'Aviso en su portal', `Le sale en Inicio por 30 días${conPortal < gente.length ? ` (${gente.length - conPortal} todavía sin acceso al portal: lo verán cuando entren)` : ''}`)}
        ${op('imprimir', 'imprimir', 'Hoja para imprimir', 'Con la marca de la empresa, para la cartelera')}
      </div>`,
      botones: [{ txt: 'Cerrar' }]
    });
    const texto = `*${b.titulo}*\n\n${b.texto.replace(/\*\*(.+?)\*\*/g, '*$1*')}`;
    v.cuerpo.querySelectorAll('[data-canal]').forEach(x => { x.onclick = async () => {
      const k = x.dataset.canal;
      try {
        if (k === 'whatsapp') window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
        else if (k === 'correo') { if (!correos.length) { aviso('Nadie de este grupo tiene correo en su ficha.', 'aviso'); return; } const a = document.createElement('a'); a.href = `mailto:?bcc=${encodeURIComponent(correos.join(','))}&subject=${encodeURIComponent(b.titulo)}&body=${encodeURIComponent(b.texto.replace(/\*\*(.+?)\*\*/g, '$1'))}`; a.click(); }
        else if (k === 'portal') {
          const hasta = new Date(); hasta.setDate(hasta.getDate() + 30);
          await D.guardar('comunicados', { id: 'com-' + b.id, empresa_id: S.eid, titulo: b.titulo, texto: b.texto, portal: true, empleados: gente.map(e => e.id), desde: hoyISO(), hasta: hasta.toISOString().slice(0, 10), borrador_id: b.id, por_nombre: S.yo.nombre });
          aviso(`Listo: ${gente.length} ${gente.length === 1 ? 'persona lo ve' : 'personas lo ven'} en su portal por 30 días.`, 'exito');
        } else if (k === 'imprimir') imprimirHoja(b);
        const canales = [...new Set([...(b.canales || []), k])];
        const g = await D.guardar('asistente_borradores', { id: b.id, empresa_id: S.eid, canales, resultado: 'Mandado por ' + canales.map(c => ({ whatsapp: 'WhatsApp', correo: 'correo', portal: 'el portal', imprimir: 'hoja impresa' })[c]).join(', ') });
        b.canales = g.canales; b.resultado = g.resultado;
        Z.borradores = Z.borradores.filter(y => y.id !== g.id).concat(g);
        if (!x.querySelector('.m-estado')) x.insertAdjacentHTML('beforeend', '<span class="m-estado aprobado">Hecho</span>');
      } catch (err) { falla(err); }
    }; });
    v.alCerrar = () => A.pintar(false);
  }
  function hojaHTML(b) {
    return `<article class="rh-documento"><header class="d-cabeza"><b class="d-emp">${esc(nombreEmp())}</b><div class="d-emp-datos"><b>${esc(S.emp.nombre)}</b><small>${esc(S.emp.direccion || '')}</small></div></header>
      <div class="d-meta"><span>${esc((S.emp.ciudad_documentos ? S.emp.ciudad_documentos + ', ' : '') + fechaLarga(b.aprobado_cuando || hoyISO()))}</span></div>
      <h1 class="d-titulo">${esc(b.titulo)}</h1><div class="d-cuerpo">${parrafos(b.texto)}</div>
      <footer class="d-pie">${esc(S.emp.nombre)}${b.estado === 'aprobado' ? '' : ' · Borrador sin aprobar'}</footer></article>`;
  }
  function imprimirHoja(b) { if (window.RRHHDocumentos) window.RRHHDocumentos.imprimirDocs([hojaHTML(b)]); }

  function vistaRedactar() {
    luego(() => { document.querySelectorAll('[data-redactar]').forEach(b => { b.onclick = () => redactar(b.dataset.redactar); }); });
    return `<div class="rh-asis-tipos">${Object.entries(TIPOS_B).map(([k, t]) => `<button type="button" class="m-tarjeta rh-asis-tipo" data-redactar="${k}" title="Redactar: ${esc(t.t.toLowerCase())}"><span class="rh-asis-tipo-ico" aria-hidden="true">${svg(t.ico)}</span><b>${esc(t.t)}</b><small>${esc(t.sub)}</small></button>`).join('')}</div>
      <div class="m-tarjeta rh-nota">${svg('aviso')}<span>Todo sale como borrador. La persona responsable lo revisa y lo aprueba: la llamada de atención pasa a Documentos con número, la descripción se guarda en el puesto, el comunicado se manda por donde usted escoja y la respuesta le llega al empleado a su portal.</span></div>`;
  }

  function vistaBorradores() {
    const q = sinTildes(Z.qb);
    const base = Z.borradores.filter(b => Z.vistaB === 'todos' || b.estado === Z.vistaB).sort((a, b) => String(b.modificado || b.creado).localeCompare(String(a.modificado || a.creado)));
    const lista = base.filter(b => !q || sinTildes(`${b.titulo} ${TIPOS_B[b.tipo].t} ${b.por_nombre || ''}`).includes(q));
    luego(() => {
      document.querySelectorAll('[data-vistab]').forEach(b => { b.onclick = () => { Z.vistaB = b.dataset.vistab; A.pintar(false); }; });
      const bq = document.getElementById('buscarBor'); if (bq) bq.oninput = () => { Z.qb = bq.value; const pos = bq.selectionStart; A.pintar(false).then(() => { const x = document.getElementById('buscarBor'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      const buscar = id => Z.borradores.find(x => x.id === id);
      document.querySelectorAll('[data-abrirb]').forEach(b => { b.onclick = () => { const x = buscar(b.dataset.abrirb); if (x) abrirB(x); }; });
      document.querySelectorAll('[data-aprobarb]').forEach(b => { b.onclick = () => { const x = buscar(b.dataset.aprobarb); if (x) aprobarB(x); }; });
      document.querySelectorAll('[data-imprimirb]').forEach(b => { b.onclick = () => { const x = buscar(b.dataset.imprimirb); if (x) imprimirHoja(x); }; });
      document.querySelectorAll('[data-descartarb]').forEach(b => { b.onclick = async () => { const x = buscar(b.dataset.descartarb); if (!x || !(await confirmar(`Se descarta «${esc(x.titulo)}». Queda en «Todos» por si lo necesita.`, { si: 'Descartar', titulo: 'Descartar borrador', peligro: true }))) return; try { const g = await D.guardar('asistente_borradores', { id: x.id, empresa_id: S.eid, estado: 'descartado' }); Z.borradores = Z.borradores.filter(y => y.id !== g.id).concat(g); A.pintar(false); } catch (err) { falla(err); } }; });
    });
    const cuenta = k => Z.borradores.filter(b => k === 'todos' || b.estado === k).length;
    const chips = `<div class="m-tarjeta rh-barra-planilla"><div class="rh-chips" role="group" aria-label="Estado">${[['borrador', 'Por aprobar'], ['aprobado', 'Aprobados'], ['todos', 'Todos']].map(([k, t]) => `<button type="button" class="m-chip" data-vistab="${k}" aria-pressed="${Z.vistaB === k}" title="Ver ${t.toLowerCase()}">${t} <span class="m-cuenta">${cuenta(k)}</span></button>`).join('')}</div></div>`;
    const fila = b => {
      const e = b.empleado_id ? S.empleados.find(x => x.id === b.empleado_id) : null;
      const st = ESTADOS_B[b.estado] || ESTADOS_B.borrador;
      return `<li><span class="rh-asis-tipo-ico chico" aria-hidden="true">${svg(TIPOS_B[b.tipo].ico)}</span><span class="rh-fila-txt"><b>${esc(b.titulo)}</b><small>${esc(TIPOS_B[b.tipo].t)}${e ? ' · ' + esc(nombreDe(e)) : ''} · ${esc(b.por_nombre || '')} · ${esc(fecha(b.modificado || b.creado))}</small>${b.resultado ? `<small class="rh-asis-hecho">${svg('alta')}${esc(b.resultado)}</small>` : ''}</span>
        <span class="m-estado ${st[1]}">${st[0]}</span>
        <span class="rh-botones rh-botones-fila">
          ${b.estado === 'borrador' ? `<button type="button" class="m-chip-accion" data-abrirb="${esc(b.id)}" title="Abrir el borrador para leerlo o cambiarlo">${svg('lapiz')}Revisar</button><button type="button" class="m-chip-accion" data-aprobarb="${esc(b.id)}" title="Usted lo aprueba y sigue el paso que corresponde">${svg('alta')}Aprobar</button>` : ''}
          ${b.estado === 'aprobado' && b.tipo === 'comunicado' ? `<button type="button" class="m-chip-accion" data-aprobarb="${esc(b.id)}" title="Mandarlo por WhatsApp, correo, el portal o imprimirlo">${svg('correo')}Mandar</button>` : ''}
          ${b.tipo === 'puesto' || b.tipo === 'comunicado' ? `<button type="button" class="m-icono-btn rh-salida" data-imprimirb="${esc(b.id)}" title="Imprimir o guardar en PDF" aria-label="Imprimir">${svg('imprimir')}</button>` : ''}
          ${b.estado === 'aprobado' ? `<button type="button" class="m-icono-btn" data-abrirb="${esc(b.id)}" title="Ver el texto aprobado" aria-label="Ver">${svg('ojo')}</button>` : ''}
          ${b.estado === 'borrador' ? `<button type="button" class="m-icono-btn" data-descartarb="${esc(b.id)}" title="Descartar este borrador" aria-label="Descartar">${svg('basura')}</button>` : ''}
        </span></li>`;
    };
    return chips + `<div class="m-tarjeta rh-lista">${base.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarBor" type="search" placeholder="Buscar por título, tipo o quién lo hizo" value="${esc(Z.qb)}" aria-label="Buscar borradores"></div>` : ''}
      ${lista.length ? `<ul class="rh-filas rh-asis-bor">${lista.map(fila).join('')}</ul>` : `<p class="m-texto-suave">${base.length ? 'Nada con esa búsqueda.' : Z.vistaB === 'borrador' ? 'No hay borradores por aprobar. Redacte uno en «Redactar».' : 'Todavía no hay nada aquí.'}</p>`}</div>`;
  }
  function abrirB(b) {
    if (b.estado !== 'borrador') {
      ventana({ titulo: b.titulo, sub: esc(`${TIPOS_B[b.tipo].t} · aprobado${b.aprobado_por ? '' : ''} el ${fecha(b.aprobado_cuando)}`), ancho: 680, cuerpo: `<div class="rh-boleta-vista">${hojaHTML(b)}</div>`, botones: [{ txt: 'Cerrar' }] });
      return;
    }
    const d = { ...(b.datos || {}) };
    redactar(b.tipo, { ...d, empleado_id: b.empleado_id || d.empleado_id, ref: d.refId, id: b.id, titulo: b.titulo, texto: b.texto, gen: { titulo: b.titulo, texto: b.texto, nombre: b.nombre_doc } });
  }

  function quien(q) {
    const toks = new Set(q.split(/[^a-z0-9ñ]+/).filter(x => x.length > 2 || /^\d+$/.test(x)));
    let mejor = null, pts = 0;
    S.empleados.forEach(e => { const n = sinTildes(nombreDe(e)).split(/\s+/).filter(x => x.length > 2 || /^\d+$/.test(x)); const num = n.filter(x => /^\d+$/.test(x)); if (num.length && !num.some(x => toks.has(x))) return; const p = n.filter(x => toks.has(x)).length + (toks.has(sinTildes(corto(e))) ? 0.5 : 0); if (p > pts) { pts = p; mejor = e; } });
    return pts >= 1 ? mejor : null;
  }
  const boton = (acc, txt, ico) => `<button type="button" class="m-chip-accion" data-asis-acc="${esc(acc)}" title="${esc(txt)}">${ico ? svg(ico) : ''}${esc(txt)}</button>`;
  const lista = xs => `<ul class="rh-asis-ul">${xs.map(x => `<li>${x}</li>`).join('')}</ul>`;
  function responder(texto) {
    const pregunta = sinTildes(texto);
    const e = quien(pregunta);
    const q = e ? pregunta.split(sinTildes(nombreDe(e))).join(' ') : pregunta;
    const tiene = re => re.test(q);
    if (tiene(/vacacion/)) {
      if (e && T()) { const s = T().saldo(e); if (!s) return `${esc(nombreDe(e))} no tiene fecha de ingreso en su ficha: así no se calculan sus vacaciones.`; return `<p><b>${esc(nombreDe(e))}</b> tiene <b>${s.saldo} ${s.saldo === 1 ? 'día' : 'días'}</b> de vacaciones disponibles.</p>${lista([`Ganó ${s.ganados} desde el ${esc(fecha(s.desde))}`, `Tomó ${s.tomados}`, s.pendientes ? `Pidió ${s.pendientes} que esperan aprobación` : 'No tiene solicitudes pendientes', `Su próximo aniversario es el ${esc(fecha(s.prox))}`])}<p>Se ganan 15 días hábiles por cada año cumplido (Art. 130 del Código de Trabajo).</p>${boton('ir:vacaciones', 'Abrir vacaciones', 'calendario')}`; }
      if (T()) { const top = activos().map(x => ({ x, s: T().saldo(x) })).filter(y => y.s).sort((a, b) => b.s.saldo - a.s.saldo).slice(0, 5); return `<p>Las personas con más vacaciones sin gozar:</p>${lista(top.map(y => `${esc(nombreDe(y.x))}: <b>${y.s.saldo} ${y.s.saldo === 1 ? 'día' : 'días'}</b>`))}<p>Pregúnteme por alguien con su nombre para ver el detalle.</p>${boton('ir:vacaciones', 'Abrir vacaciones', 'calendario')}`; }
    }
    if (tiene(/aguinaldo/)) return `<p>El aguinaldo (Decreto 76-78) es un salario ordinario mensual por año completo trabajado, del 1 de diciembre al 30 de noviembre, o la parte que corresponde si entró durante el año.</p><p>Se paga el 50 % en la primera quincena de diciembre y el otro 50 % en la segunda quincena de enero, o todo en diciembre. No lleva IGSS ni ISR. Esta empresa lo paga: <b>${esc(txtOp('aguinaldo_pago', S.emp.aguinaldo_pago || 'diciembre').toLowerCase())}</b>.</p>${boton('ir:prestaciones', 'Abrir aguinaldo y Bono 14', 'regalo')}`;
    if (tiene(/bono ?14|bono catorce/)) return `<p>El Bono 14 (Decreto 42-92) es un salario ordinario por año completo trabajado, del 1 de julio al 30 de junio, o la parte que corresponde. Se paga en la primera quincena de julio y no lleva IGSS ni ISR.</p>${boton('ir:prestaciones', 'Abrir aguinaldo y Bono 14', 'regalo')}`;
    if (tiene(/indemniza|despid|liquidac|finiquito/)) return `<p>Si se despide sin causa justificada, la indemnización es de un mes de salario por cada año de servicio, y la parte que corresponde por la fracción de año (Art. 82 del Código de Trabajo). Se calcula con el promedio de los últimos seis meses, más la sexta parte por aguinaldo y la sexta parte por Bono 14.</p><p>Además se paga lo pendiente de aguinaldo, Bono 14 y vacaciones. La pantalla Liquidaciones lo calcula con los datos de la ficha y la planilla.</p>${boton('ir:liquidaciones', 'Abrir liquidaciones', 'finiquito')}`;
    if (tiene(/igss|seguro social|cuota/)) { const s = e ? K.salarioEn(e, K.hoyPer()) : 0; return `<p>Cada mes el trabajador paga el <b>4.83 %</b> de su salario afecto al IGSS y la empresa el <b>10.67 %</b>, más <b>1 %</b> de IRTRA y <b>1 %</b> de INTECAP. La bonificación incentivo no lleva IGSS.</p>${e && s && A.puedeTrabajar() ? `<p>Para ${esc(nombreDe(e))}, con salario de ${Q(s)}: su cuota es ${Q(r2(s * 0.0483))} y la de la empresa ${Q(r2(s * 0.1067))}, más ${Q(r2(s * 0.01))} de IRTRA y ${Q(r2(s * 0.01))} de INTECAP (sin horas extra).</p>` : ''}${boton('ir:igss', 'Abrir IGSS', 'igss')}`; }
    if (tiene(/bonificacion|incentivo|250/)) return '<p>La bonificación incentivo es de <b>Q 250.00</b> al mes como mínimo (Decreto 37-2001). No lleva IGSS y no cuenta para aguinaldo, Bono 14, vacaciones ni indemnización.</p>';
    if (tiene(/hora.? extra|extraordinari|sobretiempo/)) return '<p>Las horas extra se pagan por lo menos <b>50 % más</b> que la hora ordinaria (Art. 121 del Código de Trabajo); en la planilla se pagan a 1.5 veces. La jornada ordinaria y la extra juntas no pueden pasar de <b>12 horas al día</b> (Art. 122). Los puestos de confianza no generan horas extra.</p>';
    if (tiene(/prueba/)) return '<p>Los dos primeros meses son de prueba (Art. 81 del Código de Trabajo): en ese tiempo cualquiera de las dos partes puede terminar la relación sin responsabilidad.</p>';
    if (tiene(/minimo/)) { const mn = minimoDe(K.hoyPer()); const bajo = activos().filter(x => x.jornada !== 'parcial' && K.salarioEn(x, K.hoyPer()) > 0 && K.salarioEn(x, K.hoyPer()) < mn.m); return `<p>El salario mínimo de ${mn.anio}${mn.acuerdo ? ' (' + esc(mn.acuerdo) + ')' : ''} para ${esc(minus(mn.t))} es <b>${Q(mn.m)}</b> al mes (${Q(mn.d)} al día), más la bonificación de Q 250.00.${mn.supuesto ? ' Se tomó de la dirección de la empresa; puede escogerlo en Datos de la empresa.' : ''}</p>${bajo.length ? `<p>Ganan menos:</p>${lista(bajo.map(x => `${esc(nombreDe(x))}: ${Q(K.salarioEn(x, K.hoyPer()))}`))}` : '<p>Nadie gana menos del mínimo.</p>'}`; }
    if (tiene(/cumple|aniversario/)) { const os = IN() ? IN().ocasiones().filter(o => o.n >= 0).slice(0, 6) : []; return os.length ? `<p>Lo que viene:</p>${lista(os.map(o => `${esc(nombreDe(o.e))}: ${o.tipo === 'cumple' ? 'cumpleaños' : `${o.anos} ${o.anos === 1 ? 'año' : 'años'} en la empresa`} el ${esc(fecha(o.fecha))}`))}${boton('ir:inicio', 'Felicitar desde Inicio', 'regalo')}` : '<p>Nadie cumple años ni aniversario en los próximos 30 días.</p>'; }
    if (tiene(/contrato/) && tiene(/venc|termin|plazo/)) { const cs = activos().filter(x => (x.tipo_contrato === 'plazo_fijo' || x.tipo_contrato === 'obra') && x.fecha_fin_contrato).sort((a, b) => a.fecha_fin_contrato.localeCompare(b.fecha_fin_contrato)); return cs.length ? `<p>Contratos a plazo o por obra:</p>${lista(cs.map(x => `${esc(nombreDe(x))}: vence el ${esc(fecha(x.fecha_fin_contrato))} (${diasHasta(x.fecha_fin_contrato) < 0 ? 'ya venció' : 'en ' + diasHasta(x.fecha_fin_contrato) + ' días'})`))}` : '<p>Todos los contratos son por tiempo indefinido.</p>'; }
    if (tiene(/cuant|cuanta/) && tiene(/emplead|persona|trabajador|gente/)) { const por = {}; activos().forEach(x => { const k = catNombre('departamento_id', x.departamento_id) || 'Sin departamento'; por[k] = (por[k] || 0) + 1; }); return `<p>Hay <b>${activos().length}</b> personas activas:</p>${lista(Object.entries(por).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(k)}: ${n}`))}`; }
    if (tiene(/costo|cuesta|cuanto.*planilla|planilla.*cuanto/)) { const per = K.hoyPer(); let t = 0, dev = 0; activos().forEach(x => { const c = calcMes(x, per).c; dev += c.devengado || 0; t += (c.devengado || 0) + (c.patronal || 0) + (c.irtra || 0) + (c.intecap || 0); }); return `<p>La planilla de ${esc(K.nombrePer(per).toLowerCase())} cuesta cerca de <b>${Q(r2(t))}</b>: ${Q(r2(dev))} de devengado más la cuota patronal, IRTRA e INTECAP. Si la planilla no está preparada, se estima con la ficha.</p>${boton('ir:indicadores', 'Ver indicadores', 'grafica')}`; }
    if (tiene(/revis|cierre|cuadra|falta|aprobar la planilla|antes de/) && !e) { const xs = revisar(K.hoyPer()).filter(x => !esRevisado(K.hoyPer(), x)); const por = Object.keys(CATS).map(k => [CATS[k].t, xs.filter(x => x.cat === k).length]).filter(x => x[1]); return xs.length ? `<p>Antes del cierre de ${esc(K.nombrePer(K.hoyPer()).toLowerCase())} hay <b>${xs.length}</b> ${xs.length === 1 ? 'cosa' : 'cosas'} por revisar:</p>${lista(por.map(([t, n]) => `${esc(t)}: ${n}`))}${boton('tab:revision', 'Abrir la revisión', 'asistente')}` : '<p>Todo cuadra para el cierre de este mes.</p>'; }
    if (tiene(/llamada|amonest|memo/)) return `<p>Lo redacto. Escriba los hechos y escoja el tono.</p>${boton('red:llamada' + (e ? ':' + e.id : ''), e ? 'Llamada de atención para ' + corto(e) : 'Redactar llamada de atención', 'aviso')}`;
    if (tiene(/descripcion|funciones|perfil del puesto/)) return `<p>Escoja el puesto y le propongo funciones, requisitos y competencias.</p>${boton('red:puesto', 'Redactar descripción de puesto', 'catalogo')}`;
    if (tiene(/comunicado|aviso|asueto|feriado|horario/)) return `<p>Le preparo el comunicado listo para WhatsApp, correo o el portal.</p>${boton('red:comunicado', 'Redactar comunicado', 'correo')}`;
    if (tiene(/respond|respuesta|contest|solicitud/)) return `<p>Escoja la solicitud y qué se le contesta; le llega a su portal.</p>${boton('red:respuesta', 'Redactar respuesta', 'portal')}`;
    if (e && tiene(/ficha|dato|falta|incomplet/)) { const xs = revisar(K.hoyPer()).filter(x => x.e.id === e.id); return xs.length ? `<p>De ${esc(nombreDe(e))} sale esto:</p>${lista(xs.map(x => esc(x.txt)))}${boton('emp:' + e.id, 'Abrir su ficha', 'personas')}` : `<p>La ficha de ${esc(nombreDe(e))} está bien.</p>${boton('emp:' + e.id, 'Abrir su ficha', 'personas')}`; }
    if (e && tiene(/salario|sueldo|gana|paga|liquido/)) { if (!A.puedeTrabajar()) return '<p>Su rol no ve salarios.</p>'; const c = calcMes(e, K.hoyPer()).c; return `<p>${esc(nombreDe(e))} gana <b>${Q(K.salarioEn(e, K.hoyPer()))}</b> al mes más ${Q(c.bonif)} de bonificación. Este mes recibe cerca de <b>${Q(c.liquido)}</b> líquido, después de ${Q(c.totalDesc)} de descuentos.</p>${boton('emp:' + e.id, 'Abrir su ficha', 'personas')}`; }
    if (e) return `<p>¿Qué quiere saber de ${esc(nombreDe(e))}? Por ejemplo:</p>${lista([`¿Cuántas vacaciones tiene ${esc(nombreDe(e))}?`, `¿Qué le falta a la ficha de ${esc(nombreDe(e))}?`, `¿Cuánto gana ${esc(nombreDe(e))}?`])}`;
    return `<p>En la demo respondo preguntas de ejemplo sobre esta empresa y la ley laboral. Pruebe con:</p>${lista(['¿Qué falta revisar antes del cierre?', '¿Cuántas vacaciones tiene Trabajador Ejemplo 2?', '¿Cómo se calcula la indemnización?', '¿Cuál es el salario mínimo?'])}<p>Con la IA real (F9) responderá cualquier pregunta.</p>`;
  }

  function sugerencias(sec) {
    const p = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const e = sec === 'empleado' ? S.empleados.find(x => x.id === p[3]) : null;
    if (e) return [`¿Cuántas vacaciones tiene ${nombreDe(e)}?`, `¿Qué le falta a la ficha de ${nombreDe(e)}?`, `Redactar una llamada de atención para ${nombreDe(e)}`];
    return ({
      inicio: ['¿Qué falta revisar antes del cierre?', '¿Quién cumple años pronto?', '¿Cuántos empleados hay?'],
      empleados: ['¿Cuántos empleados hay?', '¿Qué contratos vencen?', '¿Cuál es el salario mínimo?'],
      planilla: ['¿Qué falta revisar antes del cierre?', '¿Cómo se pagan las horas extra?', '¿Cuánto cuesta la planilla?'],
      novedades: ['¿Cómo se pagan las horas extra?', '¿Qué falta revisar antes del cierre?'],
      vacaciones: ['¿Quién tiene más vacaciones?', 'Redactar una respuesta a una solicitud'],
      prestaciones: ['¿Cómo se calcula el aguinaldo?', '¿Cuándo se paga el Bono 14?'],
      liquidaciones: ['¿Cómo se calcula la indemnización?', '¿Cómo funciona el período de prueba?'],
      documentos: ['Redactar una llamada de atención', 'Redactar una descripción de puesto'],
      portal: ['Redactar una respuesta a una solicitud', 'Redactar un comunicado'],
      igss: ['¿Cuánto es el IGSS?', '¿La bonificación lleva IGSS?'],
      indicadores: ['¿Cuánto cuesta la planilla?', '¿Cuántos empleados hay?']
    })[sec] || ['¿Qué falta revisar antes del cierre?', '¿Cuál es el salario mínimo?', '¿Cómo se calcula la indemnización?'];
  }

  function chatHTML(sec, enPanel) {
    const msgs = Z.chat.length ? Z.chat.map(m => `<div class="rh-asis-msg ${m.de}">${m.de === 'ia' ? `<span class="rh-asis-av" aria-hidden="true">${svg('asistente')}</span>` : ''}<div class="rh-asis-burbuja">${m.html}${m.de === 'ia' ? '<small class="rh-asis-ejemplo">Respuesta de ejemplo</small>' : ''}</div></div>`).join('') : `<div class="rh-asis-msg ia"><span class="rh-asis-av" aria-hidden="true">${svg('asistente')}</span><div class="rh-asis-burbuja"><p>Hola, ${esc(S.yo.nombre.split(' ')[0])}. Pregúnteme sobre su gente, la planilla o la ley laboral. Yo preparo la información; usted decide y aprueba.</p></div></div>`;
    return `<div class="rh-asis-chat${enPanel ? ' en-panel' : ''}">
      <div class="rh-asis-msgs" id="asMsgs" aria-live="polite">${msgs}${Z.pensando ? `<div class="rh-asis-msg ia"><span class="rh-asis-av" aria-hidden="true">${svg('asistente')}</span><div class="rh-asis-burbuja"><span class="rh-asis-pensando"><i></i><i></i><i></i>Pensando…</span></div></div>` : ''}</div>
      <div class="rh-asis-sug">${sugerencias(sec).map(s => `<button type="button" class="m-chip-accion" data-sug="${esc(s)}" title="Preguntar: ${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <form class="rh-asis-escribir" id="asForm"><label class="rh-oculto" for="asPregunta">Su pregunta</label><textarea class="m-entrada" id="asPregunta" rows="1" placeholder="Escriba su pregunta">${esc(Z.escrito)}</textarea><button type="submit" class="m-btn m-btn-primario" title="Mandar la pregunta (Enter)">${svg('enviar')}<span>Preguntar</span></button></form>
    </div>`;
  }
  const pintoresChat = {};
  const repintarChat = () => Object.values(pintoresChat).forEach(f => f());
  function enlazarChat(raiz) {
    const f = raiz.querySelector('#asForm'); if (!f) return;
    const ta = f.querySelector('textarea');
    const mandar = async txt => {
      txt = String(txt || '').trim(); if (!txt || Z.pensando) return;
      const eid = Z.eid;
      Z.chat.push({ de: 'yo', html: esc(txt) }); Z.escrito = ''; Z.pensando = true; repintarChat();
      try { await sumarUso(); await espera(); if (Z.eid === eid) Z.chat.push({ de: 'ia', html: responder(txt) }); } catch (e) { falla(e); }
      Z.pensando = false; repintarChat();
      const nuevo = document.getElementById('asPregunta'); if (nuevo) { nuevo.focus({ preventScroll: true }); nuevo.setSelectionRange(nuevo.value.length, nuevo.value.length); }
    };
    f.onsubmit = ev => { ev.preventDefault(); mandar(ta.value); };
    ta.oninput = () => { Z.escrito = ta.value; };
    ta.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); mandar(ta.value); } };
    raiz.querySelectorAll('[data-sug]').forEach(b => { b.onclick = () => mandar(b.dataset.sug); });
    raiz.querySelectorAll('[data-asis-acc]').forEach(b => { b.onclick = () => accion(b.dataset.asisAcc); });
    const m = raiz.querySelector('#asMsgs'); if (m) m.scrollTop = m.scrollHeight;
  }
  function accion(a) {
    const [k, v, w] = a.split(':');
    if (k === 'ir') { cerrarPanel(); ir(v === 'inicio' ? `#/e/${eidURL()}` : `#/e/${eidURL()}/${v}`); }
    else if (k === 'tab') { cerrarPanel(); Z.tab = v; ir(`#/e/${eidURL()}/asistente`); }
    else if (k === 'emp') { cerrarPanel(); ir(`#/e/${eidURL()}/empleado/${encodeURIComponent(v)}`); }
    else if (k === 'red') redactar(v, w ? { empleado_id: w } : {});
  }

  function flotante(sec) {
    if (!puede() || !S.emp || sec === 'asistente') return '';
    luego(() => {
      const b = document.getElementById('asisBoton'); if (b) b.onclick = () => { Z.panel ? cerrarPanel() : abrirPanel(sec); };
      if (Z.panel) abrirPanel(sec);
    });
    return `<button type="button" class="rh-asis-flotante" id="asisBoton" title="Preguntarle al asistente sobre esta pantalla" aria-label="Abrir el asistente" aria-expanded="${Z.panel}">${svg('asistente')}<span>Asistente</span></button>`;
  }
  function abrirPanel(sec) {
    Z.panel = true;
    let p = document.getElementById('asisPanel');
    if (!p) { p = document.createElement('aside'); p.id = 'asisPanel'; p.className = 'rh-asis-panel'; p.setAttribute('aria-label', 'Asistente'); document.body.appendChild(p); }
    const pintarP = () => {
      if (!p.isConnected) return;
      p.innerHTML = `<header class="rh-asis-panel-cab"><span class="rh-asis-av" aria-hidden="true">${svg('asistente')}</span><div><b>Asistente</b><small>Consultas con IA hoy: <span data-uso>${Z.uso}</span></small></div>
        <button type="button" class="m-chip-accion" id="asisCompleto" title="Abrir la pantalla del asistente con la revisión y los borradores">Abrir completo</button>
        <button type="button" class="m-icono-btn" id="asisCerrar" title="Cerrar el asistente (Esc)" aria-label="Cerrar">${svg('cerrar')}</button></header>${chatHTML(sec, true)}`;
      p.querySelector('#asisCerrar').onclick = cerrarPanel;
      p.querySelector('#asisCompleto').onclick = () => { cerrarPanel(); Z.tab = 'preguntar'; ir(`#/e/${eidURL()}/asistente`); };
      enlazarChat(p);
    };
    pintoresChat.panel = pintarP;
    pintarP();
    requestAnimationFrame(() => p.classList.add('abierto'));
    const b = document.getElementById('asisBoton'); if (b) b.setAttribute('aria-expanded', 'true');
    const ta = p.querySelector('#asPregunta'); if (ta && !Z.pensando) ta.focus({ preventScroll: true });
  }
  function cerrarPanel() {
    Z.panel = false;
    const p = document.getElementById('asisPanel'); if (p) p.remove();
    const b = document.getElementById('asisBoton'); if (b) b.setAttribute('aria-expanded', 'false');
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && Z.panel && !document.documentElement.classList.contains('rh-con-ventana')) cerrarPanel(); });
  window.addEventListener('hashchange', () => { if (!/^#\/e\//.test(location.hash)) cerrarPanel(); });

  function pantallaAsistente() {
    const tabs = [['revision', 'Revisión antes del cierre', () => { const per = Z.per || K.hoyPer(); return revisar(per).filter(x => !esRevisado(per, x)).length; }], ['redactar', 'Redactar'], ['borradores', 'Borradores', () => Z.borradores.filter(b => b.estado === 'borrador').length], ['preguntar', 'Preguntar']];
    luego(() => {
      document.querySelectorAll('[data-atab]').forEach(b => { b.onclick = () => { Z.tab = b.dataset.atab; A.pintar(false); }; });
      if (Z.tab === 'preguntar') { pintoresChat.pantalla = () => { const raiz = document.getElementById('asChatTab'); if (!raiz) return; raiz.innerHTML = chatHTML('asistente', false); enlazarChat(raiz); }; const raiz = document.getElementById('asChatTab'); if (raiz) enlazarChat(raiz); }
      document.querySelectorAll('[data-emp]').forEach(x => { if (!x.onclick) x.onclick = () => ir(`#/e/${eidURL()}/empleado/${encodeURIComponent(x.dataset.emp)}`); });
    });
    const cab = encabezado(esc(S.emp.nombre), 'Asistente', 'Revisa antes del cierre, redacta y responde preguntas. Usted aprueba siempre: el asistente no cambia nada solo.', `<span class="rh-asis-uso" title="Cada pregunta, explicación o borrador cuenta. La revisión no gasta IA. El tope diario se fija con la IA real.">${svg('asistente')}Consultas con IA hoy: <b class="m-cifra" data-uso>${Z.uso}</b></span>`);
    const barra = `<div class="m-tarjeta rh-barra-planilla"><div class="rh-chips" role="tablist" aria-label="Partes del asistente">${tabs.map(([k, t, n]) => { const c = n ? n() : 0; return `<button type="button" class="m-chip" data-atab="${k}" aria-pressed="${Z.tab === k}" title="${esc(t)}">${esc(t)}${c ? ` <span class="m-cuenta">${c}</span>` : ''}</button>`; }).join('')}</div></div>`;
    const cuerpo = Z.tab === 'redactar' ? vistaRedactar() : Z.tab === 'borradores' ? vistaBorradores() : Z.tab === 'preguntar' ? `<div class="m-tarjeta rh-asis-chat-tarjeta" id="asChatTab">${chatHTML('asistente', false)}</div>` : vistaRevision();
    return cab + `<p class="rh-asis-demo rh-asis-demo-cab">${svg('aviso')}Demo: la revisión es real; las respuestas y los borradores de la IA son de ejemplo. La IA real llega con Supabase (F9), con la llave de la firma y un tope diario por empresa.</p>` + barra + cuerpo;
  }

  Object.assign(A.ICO, {
    asistente: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4Z"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/><path d="M5 16.5l.6 1.4 1.4.6-1.4.6L5 20.5l-.6-1.4-1.4-.6 1.4-.6Z"/>',
    enviar: '<path d="M4 12 20 4l-6 16-3-7Z"/><path d="m11 13 9-9"/>'
  });
  A.EXT.flotante = flotante;
  A.EXT.cargar.push(async eid => {
    if (Z.eid !== eid) { Z.eid = eid; Z.tab = 'revision'; Z.per = null; Z.chat = []; Z.escrito = ''; Z.q = ''; Z.qb = ''; Z.verRevisados = false; cerrarPanel(); }
    if (!puede()) { Z.borradores = []; Z.revisados = []; Z.uso = 0; return; }
    const [b, r, u] = await Promise.all([D.listar('asistente_borradores', { empresa_id: eid }).catch(() => []), D.listar('asistente_revisados', { empresa_id: eid }).catch(() => []), D.obtener('asistente_uso', `${eid}|${hoyISO()}`).catch(() => null)]);
    Z.borradores = b; Z.revisados = r; Z.uso = u ? Number(u.n) || 0 : 0;
  });
  A.EXT.menu.push({ sec: 'asistente', ico: 'asistente', txt: 'Asistente', grupo: 'Empresa', puede, cuenta: () => { const n = Z.borradores.filter(b => b.estado === 'borrador').length; return n || null; } });
  A.EXT.pantallas.asistente = { puede, pintar: async () => pantallaAsistente() };
  window.RRHHAsistente = { Z, revisar, pendientes, responder, MINIMOS, minimoDe, sumarUso, redactar };
})();
