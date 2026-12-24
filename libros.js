(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, C, svg, esc, Q, MESES, fecha, aviso, falla, ventana, campoHTML, leerForm, encabezado, btn, luego, pintar, nombreDe, iniciales, catNombre, txtOp, sinTildes, hoyISO } = A;
  const { P, r2, calcular, subperiodos, grupoDe, contratado, diasDelMes, iso, calcLinea, salarioEn, TIPOS_NOV, imprimir } = K;
  const COLOR_ENC_LEGAL = ['DCE6F2','E6B9B8','DCE6F2','DCE6F2','E6B9B8','DCE6F2','DCE6F2','E6B9B8','E6B9B8','E6B9B8','E6B9B8','E6B9B8','E6B9B8','DCE6F2','E6B9B8','E6B9B8','E6B9B8','E6B9B8','E6B9B8','E6B9B8','DCE6F2','E6B9B8','E6B9B8','E6B9B8','E6B9B8','E6B9B8','E6B9B8','DCE6F2','DCE6F2','E6B9B8','E6B9B8','E6B9B8','E6B9B8','E6B9B8','DCE6F2','DCE6F2','DCE6F2','DCE6F2','DCE6F2','DCE6F2','DCE6F2','DCE6F2','DCE6F2','DCE6F2','DCE6F2'];
  const ANCHOS_LEGAL = [18.7,11.6,11.6,11.6,11.6,11.6,11.6,17.9,20.6,12.4,25.9,17.6,13.7,16.3,18.3,23.1,14,11.6,13.4,17.3,19,13.7,14.4,11.6,14,11.6,11.4,11.4,11.4,38.3,16.3,12.9,12.1,12.1,13.7,14.1,15.3,14.6,15.7,13.6,14.6,14.4,13.6,16.3,21.4];
  const COLUMNAS_INFORME_OFICIAL = ["Número de empleado ", "Primer nombre", "Segundo nombre", "Tercer nombre", "Primer apellido", "Segundo apellido", "Apellido de casada", "Nacionalidad", "Tipo de discapacidad", "Estado civil", "Documento identificación (DPI, Pasaporte u otro)", "Número de documento", "País de origen", "Número de expediente del permiso de extranjero", "Lugar de nacimiento (municipio)", "Número de Identificación Tributaria (NIT)", "Número de afiliación\n IGSS", "Sexo", "Fecha de nacimiento", "Nivel académico más alto alcanzado", "Titulo o diploma (profesión)", "  Pueblo de pertenencia", "Comunidad Lingüística", "Cantidad de hijos", "Temporalidad del contrato", "Tipo de contrato", "Fecha de inicio de labores", "Fecha  de reinicio de labores", "Fecha de finalización de labores", "Ocupación (puesto)", "Jornada de trabajo", "Días laborados en el año", "Salario mensual nominal", "Salario anual nominal", "Bonificación Decreto    \n78-89  (Q.250.00)", "Total horas extras anuales", "Valor de la hora extra ", "Monto Aguinaldo Decreto    \n76-78", "Monto Bono 14  Decreto  \n42-92", "Retribución por comisiones", "Viáticos", "Bonificaciones adicionales", "Retribución por vacaciones", "Retribución por indemnización (Artículo 82 Código de Trabajo)", "Sucursal"];
  const CATALOGOS_LEGALES = {
      'Tipo_discapacidad': [['Código','Discapacidad '],[1,'Ninguna'],[2,'Discapacidad auditiva'],[3,'Discapacidad visual'],[4,'Discapacidad múltiple'],[5,'Discapacidad física o motora'],[6,'Discapacidad intelectual'],[7,'Otra']],
      'Estado_civil': [['Código','Estado Civil'],[1,'Soltero(a)'],[2,'Casado(a)'],[3,'Unido(a)']],
      'Doc_identificación': [['Código','Documento de Identificación'],[1,' DPI'],[2,'Certificado de Nacimiento'],[3,'Pasaporte']],
      'Sexo': [['Código','Sexo'],[1,'Hombre'],[2,'Mujer']],
      'Nivel_Educativo': [['Código','Nivel educativo'],[1,'Ninguno'],[2,'Primaria incompleta'],[3,'Primaria completa'],[4,'Básico incompleto'],[5,'Básico completo'],[6,'Diversificado incompleto'],[7,'Diversificado completo'],[8,'Estudiante universitario'],[9,'Técnico universitario '],[10,'Licenciatura '],[11,'Postgrado'],[12,'Maestría '],[13,'Doctorado']],
      'Pueblo_pertenencia': [['Código','Pueblo de pertenencia '],[1,'Maya'],[2,'Garífuna'],[3,'Xinka'],[4,'Afrodescendiente / creole / afromestizo'],[5,'Ladino'],[6,'Extranjero']],
      'Temporalidad_contrato': [['Código','Temporalidad del contrato'],[1,'Indefinido'],[2,'Definido'],[3,'Por obra determinada'],[4,'Aprendiz (tiempo indefinido)'],[5,'Aprendiz (tiempo definido)']],
      'Tipo_contrato': [['Código','Tipo de contrato'],[1,'Verbal'],[2,'Escrito']],
      'Jornada_trabajo': [['Código','Jornada de trabajo'],[1,'Diurna'],[2,'Mixta'],[3,'Noctura'],[4,'No está sujeto a jornada'],[5,'Tiempo parcial']],
  };
  const HORAS = { diurna: 8, mixta: 7, nocturna: 6, parcial: 8 };
  const X = { anioL: null, anioI: null, marcadas: new Set(), q: '', ov: [], eid: null };
  const franja = items => `<div class="m-tarjeta rh-pl-totales rh-franja"><div class="rh-pl-cifras" style="--n:${items.length}">${items.map(([et, v, nota, prin]) => `<div class="rh-pl-cifra${prin ? ' rh-pl-liquido' : ''}"><small>${et}</small><b class="m-cifra">${v}</b>${nota ? `<em>${nota}</em>` : ''}</div>`).join('')}</div></div>`;
  const ddmm = f => { if (!f) return ''; const [a, m, d] = String(f).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
  const pad = n => String(n).padStart(2, '0');
  const perHoy = () => hoyISO().slice(0, 7);
  const contratadoEnMes = (e, per) => { for (let d = 1; d <= diasDelMes(per); d++) if (contratado(e, iso(per, d))) return true; return false; };
  const enAnio = (e, y) => A.periodosEntre(e, `${y}-01-01`, `${y}-12-31`).length > 0;
  const liqs = () => (window.RRHHPrestaciones && window.RRHHPrestaciones.X.liq) || [];
  const tipoNov = id => { const n = P.novedades.find(x => x.id === id); return n ? n.tipo : null; };
  const partir = t => { const p = String(t || '').trim().split(/\s+/).filter(Boolean); return [p[0] || '', p.slice(1).join(' ')]; };
  function nombresDe(e) { const [pn, sn] = partir(e.nombres), [pa, sa] = partir(e.apellidos); return { pn: e.primer_nombre != null ? e.primer_nombre : pn, sn: e.segundo_nombre != null ? e.segundo_nombre : sn, pa: e.primer_apellido != null ? e.primer_apellido : pa, sa: e.segundo_apellido != null ? e.segundo_apellido : sa, ac: e.apellido_casada || '' }; }

  function mesDe(e, per) {
    const g = grupoDe(e);
    const p = P.planillas.find(x => x.periodo === per && x.liquida && (!x.tipo || x.tipo === 'ordinaria') && (x.grupo_id || 'principal') === g);
    const l = p && P.lineas.find(x => x.planilla_id === p.id && x.empleado_id === e.id && x.incluido !== false);
    let c = l ? calcLinea(p, l) : null, fuente = l ? (p.estado === 'cerrada' ? 'cerrada' : 'abierta') : 'calculo';
    if (!c) { c = calcular({ ...e, salario: salarioEn(e, per) }, per, subperiodos('mensual', per)[0]); fuente = 'calculo'; }
    const r = { per, fuente, dias: c.dias || 0, horasOrd: (c.dias || 0) * (HORAS[e.jornada] || 8), horasExtra: c.horas || 0, salario: c.salario || 0, extra: c.extra || 0, bonif: c.bonif || 0, comisiones: 0, bonos: 0, vac: 0, otrosIng: 0, igss: c.igss || 0, isr: 0, otrosDesc: 0, agB14: 0, vacInd: 0, indem: 0, aguinaldo: 0, bono14: 0 };
    (c.ingresos || []).forEach(x => { if (!x.nov) return; const t = tipoNov(x.nov); if (t === 'comision') r.comisiones += x.m; else r.bonos += x.m; });
    const dm = diasDelMes(per);
    r.vacBase = r2((c.vdias || 0) * ((c.nominal || Number(e.salario) || 0) / dm));
    r.vac = r2(r.vacBase + (c.vacdif || 0));
    r.vacLiq = 0;
    r.otrosIng = r2(r.comisiones + r.bonos + (c.vacdif || 0));
    (c.descuentos || []).forEach(d => {
      if (/^IGSS/.test(d.t) && !d.nov) return;
      if (d.isr || (d.isr == null && /\bISR\b/.test(d.t))) { r.isr += d.m; return; }
      if ((d.nov && tipoNov(d.nov) === 'anticipo') || (!d.nov && /^Anticipo/.test(d.t))) return;
      r.otrosDesc += d.m;
    });
    P.planillas.filter(x => x.periodo === per && (x.tipo === 'aguinaldo' || x.tipo === 'bono14') && x.estado === 'cerrada').forEach(x => {
      const l2 = P.lineas.find(y => y.planilla_id === x.id && y.empleado_id === e.id && y.incluido !== false && y.calc);
      if (!l2) return;
      if (x.tipo === 'aguinaldo') r.aguinaldo += l2.calc.liquido; else r.bono14 += l2.calc.liquido;
    });
    liqs().filter(q => q.empleado_id === e.id && q.estado === 'cerrada' && q.calc && String(q.fecha_baja || '').slice(0, 7) === per).forEach(q => {
      q.calc.renglones.filter(x => x.incl).forEach(x => {
        if (x.tipo === 'descuento') { r.otrosDesc += x.m; return; }
        if (/^aguinaldo/.test(x.k)) r.aguinaldo += x.m;
        else if (/^bono14/.test(x.k)) r.bono14 += x.m;
        else if (x.k === 'vacaciones') { r.vac += x.m; r.vacLiq += x.m; }
        else if (x.k === 'indemnizacion' || x.k === 'postmortem') r.indem += x.m;
        else if (x.k === 'salario') r.salario += x.m;
        else r.otrosIng += x.m;
      });
    });
    ['comisiones', 'bonos', 'vac', 'vacLiq', 'otrosIng', 'isr', 'otrosDesc', 'aguinaldo', 'bono14', 'indem', 'salario'].forEach(k => { r[k] = r2(r[k]); });
    r.salSinVac = r2(r.salario - r.vacBase);
    r.agB14 = r2(r.aguinaldo + r.bono14);
    r.vacInd = r2(r.vacLiq + r.indem);
    r.devengado = r2(r.salario + r.extra + r.otrosIng + r.bonif + r.agB14 + r.vacInd);
    r.descuentos = r2(r.igss + r.isr + r.otrosDesc);
    r.liquido = r2(r.devengado - r.descuentos);
    return r;
  }
  function anioDe(e, y) {
    const tope = `${y}` === perHoy().slice(0, 4) ? perHoy() : `${y}-12`;
    const meses = [];
    for (let m = 1; m <= 12; m++) { const per = `${y}-${pad(m)}`; if (per > tope || !contratadoEnMes(e, per)) continue; meses.push(mesDe(e, per)); }
    const sum = k => r2(meses.reduce((a, x) => a + (x[k] || 0), 0));
    const t = {}; ['dias', 'horasOrd', 'horasExtra', 'salario', 'extra', 'otrosIng', 'bonif', 'agB14', 'vacInd', 'devengado', 'igss', 'isr', 'otrosDesc', 'descuentos', 'liquido', 'comisiones', 'bonos', 'vac', 'indem', 'aguinaldo', 'bono14', 'salSinVac'].forEach(k => { t[k] = sum(k); });
    return { e, y, meses, t, estimados: meses.filter(x => x.fuente === 'calculo').length, abiertos: meses.filter(x => x.fuente === 'abierta').length };
  }
  function edad(f, y) { if (!f) return ''; const [a, m, d] = f.split('-').map(Number); const h = new Date(); let n = h.getFullYear() - a; if (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d)) n--; return n; }

  function hojaLibro(R, folio) {
    const e = R.e, n = nombresDe(e);
    const col = ['Mes', 'Días', 'Horas ord.', 'Horas extra', 'Salario ordinario', 'Extra­ordinario', 'Otros ingresos', 'Bonificación incentivo', 'Aguinaldo y Bono 14', 'Vacaciones e indemnización', 'Total devengado', 'IGSS', 'ISR', 'Otros descuentos', 'Líquido'];
    const fila = (x, nom) => `<tr${nom ? ' class="l-tot"' : ''}><td>${nom || esc(MESES[Number(x.per.slice(5)) - 1])}${!nom && x.fuente !== 'cerrada' ? '<sup title="Sin planilla cerrada">*</sup>' : ''}</td><td>${x.dias}</td><td>${x.horasOrd}</td><td>${x.horasExtra || ''}</td>${['salario', 'extra', 'otrosIng', 'bonif', 'agB14', 'vacInd', 'devengado', 'igss', 'isr', 'otrosDesc', 'liquido'].map(k => `<td>${x[k] ? Q(x[k]).replace('Q ', '') : ''}</td>`).join('')}</tr>`;
    return `<article class="rh-libro">
      <header class="l-cabeza"><div><b>${esc(S.emp.nombre)}</b><small>NIT ${esc(S.emp.nit || '—')} · Patronal IGSS ${esc(S.emp.patronal_igss || '—')}</small><small>${esc(S.emp.direccion || '')}</small></div>
        <div class="l-tit"><span>Libro de salarios ${R.y}</span><small>Artículo 102 del Código de Trabajo${S.emp.libro_autorizacion ? ' · Autorización ' + esc(S.emp.libro_autorizacion) : ''}</small><b class="l-folio">Folio ${folio}</b></div></header>
      <div class="l-datos">
        <div><small>Trabajador</small><b>${esc([n.pn, n.sn, n.pa, n.sa, n.ac].filter(Boolean).join(' '))}</b></div><div><small>Código</small><b>${esc(e.codigo || '—')}</b></div><div><small>DPI</small><b>${esc(e.dpi || '—')}</b></div><div><small>Afiliación IGSS</small><b>${esc(e.afiliacion_igss || '—')}</b></div>
        <div><small>Edad y sexo</small><b>${edad(e.fecha_nacimiento)} años · ${e.genero === 'F' ? 'Mujer' : e.genero === 'M' ? 'Hombre' : '—'}</b></div><div><small>Nacionalidad</small><b>${esc(e.nacionalidad || '—')}</b></div><div><small>Ocupación</small><b>${esc(catNombre('puesto_id', e.puesto_id) || e.ocupacion || '—')}</b></div><div><small>Jornada</small><b>${esc(txtOp('jornada', e.jornada || 'diurna'))}</b></div>
        <div><small>Ingreso</small><b>${fecha(e.fecha_ingreso)}</b></div><div><small>Salida</small><b>${e.estado === 'baja' && e.fecha_baja ? fecha(e.fecha_baja) : '—'}</b></div><div><small>Salario mensual</small><b>${Q(e.salario)}</b></div><div><small>Forma de pago</small><b>${esc(txtOp('forma_pago', e.forma_pago || 'efectivo'))}</b></div>
      </div>
      <table class="l-tabla"><thead><tr>${col.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${R.meses.map(x => fila(x)).join('')}${R.meses.length ? '' : `<tr><td colspan="${col.length}" class="l-vacio">Sin meses trabajados en ${R.y}.</td></tr>`}</tbody>
        <tfoot>${fila(R.t, 'Total del año')}</tfoot></table>
      <footer class="l-pie"><span>${R.estimados || R.abiertos ? '* Mes sin planilla cerrada: cifras calculadas con la ficha y lo anotado.' : 'Cifras de las planillas cerradas.'}</span><span>${esc(C.nombre)} · ${esc(C.firma)}</span></footer>
    </article>`;
  }
  function imprimirLibro(hojas) {
    let c = document.getElementById('impresion');
    if (!c) { c = document.createElement('div'); c.id = 'impresion'; document.body.appendChild(c); }
    c.innerHTML = hojas.map(h => `<section class="rh-libro-hoja">${h}</section>`).join('');
    document.documentElement.classList.add('rh-imprimiendo');
    const fin = () => { document.documentElement.classList.remove('rh-imprimiendo'); c.innerHTML = ''; window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    setTimeout(() => window.print(), 60);
  }
  const folioBase = () => Math.max(1, parseInt(S.emp.libro_folio_inicial, 10) || 1);

  function selectorAnio(id, y) { return `<div class="rh-mes" role="group" aria-label="Año"><button type="button" class="m-icono-btn" id="${id}Ant" title="Año anterior" aria-label="Año anterior">${svg('atras')}</button><b>${y}</b><button type="button" class="m-icono-btn" id="${id}Sig" title="Año siguiente" aria-label="Año siguiente">${svg('flecha')}</button></div>`; }
  function enlazarAnio(id, k) { document.getElementById(id + 'Ant').onclick = () => { X[k] -= 1; X.marcadas.clear(); pintar(false); }; document.getElementById(id + 'Sig').onclick = () => { X[k] += 1; X.marcadas.clear(); pintar(false); }; }

  function pantallaLibro() {
    if (!X.anioL) X.anioL = Number(hoyISO().slice(0, 4));
    const y = X.anioL;
    const gente = S.empleados.filter(e => enAnio(e, y)).sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    const datos = gente.map(e => anioDe(e, y));
    const q = sinTildes(X.q), vis = datos.filter(R => !q || sinTildes(nombreDe(R.e) + ' ' + (R.e.codigo || '')).includes(q));
    const folioDe = R => folioBase() + datos.indexOf(R);
    const tot = k => r2(datos.reduce((a, R) => a + R.t[k], 0));
    const enCurso = String(y) === perHoy().slice(0, 4);
    luego(() => {
      enlazarAnio('la', 'anioL');
      document.querySelectorAll('[data-libro]').forEach(b => { b.onclick = () => { const R = datos.find(x => x.e.id === b.dataset.libro); const h = hojaLibro(R, folioDe(R)); const vt = ventana({ titulo: 'Libro de salarios ' + y, sub: esc(nombreDe(R.e) + ' · folio ' + folioDe(R)), ancho: 1100, cuerpo: `<div class="rh-boleta-vista rh-libro-vista">${h}</div>`, botones: [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime esta hoja (carta horizontal)', accion: () => { imprimirLibro([h]); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] }); const hoja = vt.cuerpo.querySelector('.rh-libro'), caja = vt.cuerpo.querySelector('.rh-libro-vista'); const ajustar = () => { hoja.style.zoom = ''; const w = caja.clientWidth - 2; if (hoja.scrollWidth > w) hoja.style.zoom = String(w / hoja.scrollWidth); }; requestAnimationFrame(ajustar); setTimeout(ajustar, 300); }; });
      document.querySelectorAll('[data-lmarca]').forEach(c => { c.onchange = () => { c.checked ? X.marcadas.add(c.dataset.lmarca) : X.marcadas.delete(c.dataset.lmarca); pintar(false); }; });
      const mt = document.getElementById('marcarLib'); if (mt) mt.onchange = ev => { if (ev.target.checked) datos.forEach(R => X.marcadas.add(R.e.id)); else X.marcadas.clear(); pintar(false); };
      const dm = document.getElementById('desmarcarLib'); if (dm) dm.onclick = () => { X.marcadas.clear(); pintar(false); };
      const elegidos = () => X.marcadas.size ? datos.filter(R => X.marcadas.has(R.e.id)) : datos;
      document.getElementById('imprimirLibro').onclick = () => { const l = elegidos(); if (!l.length) { aviso('No hay hojas que imprimir.', 'aviso'); return; } imprimirLibro(l.map(R => hojaLibro(R, folioDe(R)))); };
      document.getElementById('excelLibro').onclick = () => excelLibro(elegidos(), folioDe);
      const fo = document.getElementById('folioLibro'); if (fo) fo.onclick = () => A.editarEmpresa();
      const bq = document.getElementById('buscarLib'); if (bq) bq.oninput = () => { X.q = bq.value; const pos = bq.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarLib'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
    });
    const nM = X.marcadas.size;
    return encabezado(esc(S.emp.nombre), 'Libro de salarios', 'Artículo 102 del Código de Trabajo: una hoja por persona y año, con lo que ganó y lo que se le descontó cada mes, para imprimir en las hojas autorizadas por el MINTRAB.',
      btn('excelLibro', 'Excel', 'excel', 'm-btn-secundario rh-salida', 'Baja el libro en Excel (o solo las hojas de las marcadas)') + btn('imprimirLibro', 'Imprimir libro', 'imprimir', 'm-btn-primario rh-salida', 'Imprime una hoja carta horizontal por persona (o solo las marcadas), con su folio')) +
      `<div class="m-tarjeta rh-barra-planilla">${selectorAnio('la', y)}<span class="m-texto-suave">${S.emp.libro_autorizacion ? 'Autorización ' + esc(S.emp.libro_autorizacion) + ' · ' : 'Sin número de autorización · '}folios del ${folioBase()} al ${folioBase() + Math.max(0, datos.length - 1)}</span>${A.puedeAdministrar() ? `<button type="button" class="m-chip-accion" id="folioLibro" title="Cambiar la autorización y el primer folio en los datos de la empresa">Cambiar</button>` : ''}${enCurso ? `<span class="rh-barra-aviso">${svg('calendario')}${y} todavía no termina: el libro llega hasta ${esc(MESES[Number(perHoy().slice(5)) - 1])}. Los meses sin planilla cerrada salen con asterisco.</span>` : ''}</div>
      ${franja([['Personas', datos.length, 'una hoja cada una'], ['Devengado del año', Q(tot('devengado')), 'con prestaciones pagadas'], ['Líquido del año', Q(tot('liquido')), 'IGSS ' + Q(tot('igss')), 1]])}
      <div class="m-tarjeta rh-lista">
        ${datos.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarLib" type="search" placeholder="Buscar por nombre o código" value="${esc(X.q)}" aria-label="Buscar"></div>` : ''}
        <div class="rh-masa${nM ? ' activa' : ''}"><label class="rh-check" title="Marcar o desmarcar a todos"><input type="checkbox" id="marcarLib" ${nM && nM === datos.length ? 'checked' : ''}><span>${nM ? nM + (nM === 1 ? ' marcada' : ' marcadas') + ': se imprimen y bajan solo esas' : 'Marcar todas'}</span></label>${nM ? '<span class="rh-botones"><button type="button" class="m-chip-accion" id="desmarcarLib" title="Desmarca todas">Desmarcar</button></span>' : ''}</div>
        <ul class="rh-planilla">${vis.map(R => `<li class="rh-pl-fila${X.marcadas.has(R.e.id) ? ' marcado' : ''}"><label class="rh-marca" title="Marcar a ${esc(nombreDe(R.e))}"><input type="checkbox" data-lmarca="${esc(R.e.id)}" ${X.marcadas.has(R.e.id) ? 'checked' : ''} aria-label="Marcar"></label>
          <button type="button" class="rh-pl-abrir rh-lib-abrir" data-libro="${esc(R.e.id)}" title="Ver la hoja de ${esc(nombreDe(R.e))} en el libro">
            <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(R.e)))}</span>
            <span class="rh-empleado-nombre"><b>${esc(nombreDe(R.e))}</b><small>Folio ${folioDe(R)} · ${R.meses.length} ${R.meses.length === 1 ? 'mes' : 'meses'}${R.estimados ? ' · ' + R.estimados + ' sin planilla' : ''}${R.e.estado === 'baja' ? ' · salió el ' + fecha(R.e.fecha_baja) : ''}</small></span>
            <span class="rh-col rh-col-dias"><small>Días</small>${R.t.dias}</span>
            <span class="rh-col rh-num"><small>Devengado</small>${Q(R.t.devengado)}</span>
            <span class="rh-col rh-num rh-col-desc"><small>Descuentos</small>${Q(R.t.descuentos)}</span>
            <span class="rh-col rh-num rh-col-liq"><small>Líquido</small><b>${Q(R.t.liquido)}</b></span>
          </button></li>`).join('')}</ul>
        ${vis.length ? '' : '<div class="m-vacio"><b>Nadie coincide</b></div>'}
      </div>`;
  }
  async function excelLibro(lista, folioDe) {
    try {
      const XL = await A.cargarXLSX();
      const filas = [];
      lista.forEach(R => { R.meses.forEach(x => filas.push({ 'Folio': folioDe(R), 'Código': R.e.codigo || '', 'Nombre': nombreDe(R.e), 'DPI': R.e.dpi || '', 'Mes': MESES[Number(x.per.slice(5)) - 1], 'Días': x.dias, 'Horas ordinarias': x.horasOrd, 'Horas extra': x.horasExtra, 'Salario ordinario': x.salario, 'Extraordinario': x.extra, 'Otros ingresos': x.otrosIng, 'Bonificación incentivo': x.bonif, 'Aguinaldo y Bono 14': x.agB14, 'Vacaciones e indemnización': x.vacInd, 'Total devengado': x.devengado, 'IGSS': x.igss, 'ISR': x.isr, 'Otros descuentos': x.otrosDesc, 'Líquido': x.liquido, 'Planilla cerrada': x.fuente === 'cerrada' ? 'Sí' : 'No' })); });
      const ws = XL.utils.json_to_sheet(filas.length ? filas : [{ 'Nombre': 'Sin datos' }]);
      ws['!cols'] = Object.keys(filas[0] || { a: 1 }).map(k => ({ wch: Math.max(10, k.length + 2) }));
      const wb = XL.utils.book_new();
      XL.utils.book_append_sheet(wb, ws, 'Libro ' + X.anioL);
      XL.writeFile(wb, `Libro de salarios ${X.anioL} ${S.emp.comercial || S.emp.nombre}.xlsx`.replace(/[\\/:*?"<>|]/g, ' '));
    } catch (e) { falla(e); }
  }

  const ECIVIL = { 'Soltero(a)': 1, 'Casado(a)': 2, 'Unido(a)': 3 };
  const TEMP = { indefinido: 1, plazo_fijo: 2, obra: 3 };
  const JORN = { diurna: 1, mixta: 2, nocturna: 3, parcial: 5 };
  const numS = v => { const s = String(v == null ? '' : v).replace(/[\s-]/g, ''); return /^\d+$/.test(s) ? Number(s) : s; };
  const ovDe = (e, y) => X.ov.find(x => x.empleado_id === e.id && Number(x.anio) === y) || {};
  function informeDe(e, y) {
    const R = anioDe(e, y), o = ovDe(e, y), n = nombresDe(e);
    const val = (k, auto) => o[k] != null && o[k] !== '' ? Number(o[k]) : auto;
    const vh = (Number(salarioEn(e, `${y}-12`)) || Number(e.salario) || 0) / 30 / (HORAS[e.jornada] || 8) * 1.5;
    const m = {
      dias: R.t.dias, salMes: Number(salarioEn(e, `${y}-12`)) || Number(e.salario) || 0, salAnual: R.t.salSinVac, bonif: R.meses.length ? (e.bonificacion === '' || e.bonificacion == null ? 250 : Number(e.bonificacion) || 0) : 0,
      horas: R.t.horasExtra, vh: r2(vh), aguinaldo: R.t.aguinaldo, bono14: R.t.bono14,
      comisiones: val('comisiones', R.t.comisiones), viaticos: val('viaticos', 0), bonifAdic: val('bonif_adic', R.t.bonos), vacaciones: val('vacaciones', R.t.vac), indem: val('indemnizacion', R.t.indem)
    };
    const todosP = A.periodosDe(e), psA = A.periodosEntre(e, `${y}-01-01`, `${y}-12-31`), ini = todosP.length ? todosP[0].inicio : e.fecha_ingreso;
    const reini = (psA.filter(p => p.inicio >= `${y}-01-01` && p.inicio !== ini).pop() || {}).inicio || '';
    const fin = (psA.filter(p => p.fin && p.fin <= `${y}-12-31`).pop() || {}).fin || '';
    const fila = [numS(String(e.codigo || '').replace(/\D/g, '')), n.pn, n.sn, '', n.pa, n.sa, n.ac, e.nacionalidad_mintrab || '', numS(e.discapacidad || 1), ECIVIL[e.estado_civil] || '', numS(e.doc_tipo || 1), numS(e.dpi), e.pais_origen_mintrab || '', e.expediente_extranjero || '',
      numS(e.municipio_mintrab), numS(e.nit), numS(e.afiliacion_igss), e.genero === 'F' ? 2 : e.genero === 'M' ? 1 : '', ddmm(e.fecha_nacimiento), numS(e.nivel_academico), e.titulo || '', numS(e.pueblo), numS(e.comunidad_linguistica || 99), Number(e.hijos) || 0,
      TEMP[e.tipo_contrato || 'indefinido'] || 1, numS(e.contrato_forma || 2), ddmm(ini), ddmm(reini), ddmm(fin), numS(e.ocupacion_mintrab), e.puesto_confianza ? 4 : (JORN[e.jornada || 'diurna'] || 1),
      m.dias, r2(m.salMes), r2(m.salAnual), r2(m.bonif), m.horas, r2(m.vh), r2(m.aguinaldo), r2(m.bono14), r2(m.comisiones), r2(m.viaticos), r2(m.bonifAdic), r2(m.vacaciones), r2(m.indem), numS(e.sucursal_mintrab)];
    const falta = [];
    if (!e.nacionalidad_mintrab) falta.push('nacionalidad');
    if (!e.municipio_mintrab) falta.push('municipio de nacimiento');
    if (!e.ocupacion_mintrab) falta.push('ocupación');
    if (!e.nivel_academico) falta.push('nivel académico');
    if (!e.pueblo) falta.push('pueblo');
    if (!ECIVIL[e.estado_civil]) falta.push(e.estado_civil ? `estado civil (el MINTRAB solo acepta soltero, casado o unido; tiene «${e.estado_civil}»)` : 'estado civil');
    if (!e.dpi) falta.push('DPI');
    return { e, R, m, o, fila, falta };
  }
  const faltanPorDato = lista => { const m = new Map(); lista.forEach(x => x.falta.forEach(f => { const d = String(f).split(' (')[0]; m.set(d, (m.get(d) || 0) + 1); })); return [...m].sort((a, b) => b[1] - a[1]); };
  function pantallaInforme() {
    if (!X.anioI) { const h = hoyISO(); X.anioI = Number(h.slice(0, 4)) - (Number(h.slice(5, 7)) <= 3 ? 1 : 0); }
    const y = X.anioI, enCurso = String(y) === perHoy().slice(0, 4);
    const l = S.empleados.filter(e => enAnio(e, y)).sort((a, b) => String(a.codigo || '').localeCompare(String(b.codigo || ''), 'es')).map(e => informeDe(e, y));
    const conFalta = l.filter(x => x.falta.length);
    const tot = k => r2(l.reduce((a, x) => a + (x.m[k] || 0), 0));
    luego(() => {
      enlazarAnio('ia', 'anioI');
      document.getElementById('excelInforme').onclick = () => excelInforme(l, y);
      document.querySelectorAll('[data-if-llenar]').forEach(b => { b.onclick = () => { const e = S.empleados.find(x => x.id === b.dataset.ifLlenar); if (e) A.editarSeccion(e, 'mintrab'); }; });
      document.querySelectorAll('[data-if]').forEach(b => { b.onclick = () => editarInforme(l.find(x => x.e.id === b.dataset.if), y); });
    });
    return encabezado(esc(S.emp.nombre), 'Informe del Empleador', `El informe anual que se sube al MINTRAB: una fila por persona con los 45 datos de la plantilla oficial. Sale en Excel con el mismo formato, listo para subir.`, btn('excelInforme', 'Excel del MINTRAB', 'excel', 'm-btn-primario rh-salida', 'Baja el Excel con la hoja «Empleados» y los catálogos de la plantilla oficial')) +
      `<div class="m-tarjeta rh-barra-planilla">${selectorAnio('ia', y)}<span class="m-texto-suave">${l.length} ${l.length === 1 ? 'persona trabajó' : 'personas trabajaron'} en ${y}</span>${enCurso ? `<span class="rh-barra-aviso">${svg('calendario')}${y} todavía no termina: las cifras van hasta ${esc(MESES[Number(perHoy().slice(5)) - 1])}. El informe se presenta con el año cerrado.</span>` : ''}</div>
      ${franja([['Personas', l.length, 'en el informe'], ['Salarios del año', Q(tot('salAnual')), 'salario ordinario', 1], ['Aguinaldo', Q(tot('aguinaldo')), 'pagado en ' + y], ['Bono 14', Q(tot('bono14')), 'pagado en ' + y], ['Indemnización', Q(tot('indem')), 'liquidaciones cerradas']])}
      ${conFalta.length ? `<div class="m-tarjeta rh-avisos-planilla"><h2 class="m-seccion-titulo">${conFalta.length === 1 ? 'A una persona le faltan datos' : `A ${conFalta.length} personas les faltan datos`} <small class="m-texto-suave">· el Excel sale igual, con esas celdas vacías</small></h2><ul class="rh-faltan-resumen">${faltanPorDato(conFalta).map(([d, n]) => `<li>${svg('aviso')}<span><b>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</b>: ${n} ${n === 1 ? 'persona' : 'personas'}</span></li>`).join('')}</ul><details class="rh-faltan-det"><summary title="La lista por persona, con el botón para llenar sus datos">Ver quién y llenar</summary><ul>${conFalta.map(x => `<li>${svg('aviso')}<span>${esc(nombreDe(x.e))}: ${esc(x.falta.join(', '))}.</span><button type="button" class="m-chip-accion" data-if-llenar="${esc(x.e.id)}" title="Abre sus datos para el MINTRAB">Llenar</button></li>`).join('')}</ul></details></div>` : ''}
      <div class="m-tarjeta rh-lista">${window.RRHHBuscador.caja('buscarInforme', 'Buscar por nombre o código', l.length)}<ul class="rh-planilla">${l.map(x => `<li class="rh-pl-fila"><button type="button" class="rh-pl-abrir rh-pas-abrir rh-if-abrir" data-if="${esc(x.e.id)}" title="Ver la fila de ${esc(nombreDe(x.e))} y cambiar viáticos, comisiones u otros montos">
          <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(x.e)))}</span>
          <span class="rh-empleado-nombre"><b>${esc(nombreDe(x.e))}</b><small>${x.m.dias} días${x.R.estimados ? ' · ' + x.R.estimados + ' meses sin planilla' : ''}${Object.keys(x.o).some(k => ['viaticos', 'comisiones', 'bonif_adic', 'vacaciones', 'indemnizacion'].includes(k) && x.o[k] != null && x.o[k] !== '') ? ' · cambiado a mano' : ''}</small></span>
          <span class="rh-col rh-num rh-pas-c"><small>Salario anual</small>${Q(x.m.salAnual)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Aguinaldo</small>${Q(x.m.aguinaldo)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Bono 14</small>${Q(x.m.bono14)}</span>
          <span class="rh-col rh-num rh-pas-c"><small>Vacaciones</small>${Q(x.m.vacaciones)}</span>
          <span class="rh-col rh-num rh-col-liq"><small>Otros</small><b>${Q(r2(x.m.comisiones + x.m.viaticos + x.m.bonifAdic + x.m.indem))}</b></span>
        </button></li>`).join('')}</ul></div>`;
  }
  function editarInforme(x, y) {
    if (!x) return;
    const auto = { comisiones: x.R.t.comisiones, viaticos: 0, bonif_adic: x.R.t.bonos, vacaciones: x.R.t.vac, indemnizacion: x.R.t.indem };
    const et = { comisiones: 'Retribución por comisiones', viaticos: 'Viáticos', bonif_adic: 'Bonificaciones adicionales', vacaciones: 'Retribución por vacaciones', indemnizacion: 'Retribución por indemnización' };
    const resumen = [['Días laborados', x.m.dias], ['Salario mensual', Q(x.m.salMes)], ['Salario anual', Q(x.m.salAnual)], ['Bonificación (Decreto 78-89)', Q(x.m.bonif)], ['Horas extra del año', x.m.horas], ['Valor de la hora extra', Q(x.m.vh)], ['Aguinaldo', Q(x.m.aguinaldo)], ['Bono 14', Q(x.m.bono14)]];
    const editable = A.puedeTrabajar();
    const v = ventana({
      titulo: nombreDe(x.e), sub: esc(`Informe del Empleador ${y}. Los montos de abajo salen de las planillas y liquidaciones; cámbialos solo si hace falta. Vacío = lo calculado.`), ancho: 720,
      cuerpo: `<dl class="rh-datos rh-resumen-aprobar">${resumen.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd class="m-cifra">${b}</dd></div>`).join('')}</dl>
        <div class="rh-form">${Object.keys(et).map(k => campoHTML({ k: 'ov_' + k, l: et[k], tipo: 'dinero', ayuda: 'Calculado: ' + Q(auto[k]) }, x.o[k] == null ? '' : x.o[k])).join('')}</div>
        ${editable ? '' : '<p class="m-ayuda">Tu rol solo puede ver.</p>'}`,
      botones: editable ? [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        const f = leerForm(v.cuerpo, Object.keys(et).map(k => ({ k: 'ov_' + k, tipo: 'dinero' })));
        const fila = { id: `${x.e.id}|${y}`, empresa_id: S.eid, empleado_id: x.e.id, anio: y };
        Object.keys(et).forEach(k => { const val = f['ov_' + k]; fila[k] = val === '' || isNaN(Number(val)) ? null : r2(val); });
        await D.guardar('informe_empleador', fila);
        aviso('Guardado.', 'exito', 2000);
      } }] : [{ txt: 'Cerrar', clase: 'm-btn-primario' }]
    });
  }
  async function excelInforme(l, y) {
    try {
      const ExcelJS = await A.cargarExcelJS();
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Empleados', { views: [{ state: 'frozen', ySplit: 1 }] });
      const borde = { style: 'medium', color: { argb: 'FF000000' } };
      ws.addRow(COLUMNAS_INFORME_OFICIAL);
      const enc = ws.getRow(1); enc.height = 78.75;
      enc.eachCell((c, i) => { c.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF000000' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + COLOR_ENC_LEGAL[i - 1] } }; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; c.border = { top: borde, left: borde, bottom: borde, right: borde }; });
      ANCHOS_LEGAL.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
      const texto = new Set([18, 26, 27, 28]), entero = new Set([11, 15, 16]), dinero = new Set([32, 33, 34, 36, 37, 38, 39, 40, 41, 42, 43]);
      l.forEach(x => {
        const row = ws.addRow(x.fila.map(v => (v === '' || v == null) ? null : v));
        row.eachCell({ includeEmpty: true }, (c, i) => { c.font = { name: 'Calibri', size: 11 }; const k = i - 1; if (texto.has(k)) c.numFmt = '@'; else if (entero.has(k)) { c.numFmt = '0'; if (k === 11) c.alignment = { horizontal: 'right' }; } else if (dinero.has(k)) c.numFmt = '0.00'; });
      });
      const hojaCat = (nombre, filas, anchos) => { const h = wb.addWorksheet(nombre); filas.forEach(r => h.addRow(r)); h.getRow(1).eachCell(c => { c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF10253F' } }; }); anchos.forEach((w, i) => { h.getColumn(i + 1).width = w; }); };
      hojaCat('Nacionalidad_país', [['Código', 'País', 'Nacionalidad']], [11.9, 20.7, 24]);
      ['Tipo_discapacidad', 'Estado_civil', 'Doc_identificación'].forEach(n => hojaCat(n, CATALOGOS_LEGALES[n], [7.1, 30]));
      hojaCat('Municipios', [['Código', 'Municipio']], [7.1, 28.4]);
      ['Sexo', 'Nivel_Educativo', 'Pueblo_pertenencia'].forEach(n => hojaCat(n, CATALOGOS_LEGALES[n], [7.1, 38]));
      hojaCat('Comunidad_lingüistica', [['Código', 'Comunidad lingüística'], ...A.OP.comunidad_linguistica.filter(o => o[0] !== '99').map(o => [Number(o[0]), o[1]]), [99, 'No aplica']], [7.1, 24]);
      ['Temporalidad_contrato', 'Tipo_contrato'].forEach(n => hojaCat(n, CATALOGOS_LEGALES[n], [7.1, 32]));
      hojaCat('Ocupación', [['Código', 'Ocupación']], [11.4, 90.7]);
      hojaCat('Jornada_trabajo', CATALOGOS_LEGALES['Jornada_trabajo'], [7.1, 28]);
      const buf = await wb.xlsx.writeBuffer();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      a.download = `Informe Empleador ${y} ${S.emp.comercial || S.emp.nombre}.xlsx`.replace(/[\\/:*?"<>|]/g, ' ');
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      aviso('Excel del Informe del Empleador bajado.', 'exito', 3000);
    } catch (e) { falla(e); }
  }

  Object.assign(A.ICO, {
    libro: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M4 21.5V4.5"/><path d="M8 7h8M8 11h6"/>',
    informe: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>'
  });
  A.EXT.cargar.push(async eid => { if (X.eid !== eid) { X.eid = eid; X.marcadas.clear(); X.q = ''; } X.ov = A.puedeTrabajar() ? await D.listar('informe_empleador', { empresa_id: eid }) : []; });
  A.EXT.menu.push(
    { sec: 'libro', ico: 'libro', txt: 'Libro de salarios', puede: () => A.puedeTrabajar() },
    { sec: 'informe', ico: 'informe', txt: 'Informe del Empleador', puede: () => A.puedeTrabajar() }
  );
  A.EXT.pantallas.libro = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaLibro() };
  A.EXT.pantallas.informe = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaInforme() };
  window.RRHHLibros = { mesDe, anioDe, informeDe, X };
})();
