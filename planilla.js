(() => {
  const A = window.RRHHApp;
  const { S, D, C, svg, esc, Q, MESES, fecha, aviso, falla, ventana, confirmar, campoHTML, leerForm, encabezado, btn, luego, pintar, nombreDe, iniciales, catNombre, txtOp, sinTildes } = A;

  const P = { periodo: null, grupo: null, sub: null, planillas: [], lineas: [], dias: [], novedades: [], marcadas: new Set(), novVista: 'mes', novQ: '', q: '', verCosto: false, eid: null };
  const r2 = x => Math.round(Number((Number(x) * 100).toPrecision(15))) / 100;
  const TASAS = { igss_laboral: 4.83, igss_patronal: 10.67, irtra: 1, intecap: 1 };
  const HORAS = { diurna: 8, mixta: 7, nocturna: 6, parcial: 8 };
  const TIPOS_NOV = {
    bono: ['Bono o premio', 'ingreso'], comision: ['Comisión', 'ingreso'], otro_ingreso: ['Otro ingreso', 'ingreso'],
    descuento: ['Descuento', 'deduccion'], prestamo: ['Préstamo en cuotas', 'deduccion'], isr: ['Retención de ISR', 'deduccion'], anticipo: ['Anticipo de salario', 'anticipo']
  };
  const ESTADOS = { preparacion: ['En preparación', 'pendiente'], por_aprobar: ['Por aprobar', 'en-proceso'], cerrada: ['Aprobada y cerrada', 'aprobado'] };
  const CODIGOS = [['1', 'Trabajó'], ['0', 'Faltó'], ['V', 'Vacaciones'], ['S', 'Suspendido (IGSS)'], ['L', 'Licencia sin goce']];

  const hoyPer = () => A.hoyISO().slice(0, 7);
  const diasDelMes = per => { const [a, m] = per.split('-').map(Number); return new Date(a, m, 0).getDate(); };
  const mover = (per, n) => { const [a, m] = per.split('-').map(Number); const d = new Date(a, m - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const nombrePer = per => { const [a, m] = per.split('-').map(Number); return MESES[m - 1].replace(/^./, c => c.toUpperCase()) + ' ' + a; };
  const perCorto = per => { const [a, m] = per.split('-').map(Number); return MESES[m - 1].slice(0, 3) + ' ' + a; };
  const iso = (per, d) => per + '-' + String(d).padStart(2, '0');
  const esAdmin = () => S.rol === 'admin';

  function grupos() {
    const g = (S.emp && S.emp.planillas) || [];
    return g.length ? g : [{ id: 'principal', nombre: 'Planilla general', titulo: '', frecuencia: (S.emp && S.emp.frecuencia_pago) || 'mensual' }];
  }
  const grupoActual = () => grupos().find(g => g.id === P.grupo) || grupos()[0];
  function grupoDe(e) { const g = (S.emp && S.emp.planillas) || []; if (!g.length) return 'principal'; return g.some(x => x.id === e.planilla_grupo) ? e.planilla_grupo : g[0].id; }
  function subperiodos(frec, per) {
    const dm = diasDelMes(per);
    if (frec === 'quincenal') return [{ clave: 'q1', nombre: '1.ª quincena', a: 1, b: 15, liquida: false }, { clave: 'q2', nombre: '2.ª quincena', a: 16, b: dm, liquida: true }];
    if (frec === 'semanal') return [{ clave: 's1', nombre: 'Semana 1', a: 1, b: 7, liquida: false }, { clave: 's2', nombre: 'Semana 2', a: 8, b: 14, liquida: false }, { clave: 's3', nombre: 'Semana 3', a: 15, b: 21, liquida: false }, { clave: 's4', nombre: 'Semana 4', a: 22, b: dm, liquida: true }];
    return [{ clave: 'mes', nombre: 'Mes completo', a: 1, b: dm, liquida: true }];
  }
  const subs = () => subperiodos(grupoActual().frecuencia || 'mensual', P.periodo);
  const subActual = () => subs().find(x => x.clave === P.sub) || subs()[0];
  const planillaDe = (per, grupo, sub) => P.planillas.find(p => p.periodo === per && (p.grupo_id || 'principal') === (grupo || 'principal') && p.sub === sub);

  const contratado = (e, f) => A.contratadoEl(e, f);
  const registroDias = (e, per) => P.dias.find(x => x.empleado_id === e.id && x.periodo === per);
  const diasDe = (e, per) => { const r = registroDias(e, per); return r ? (r.dias || {}) : {}; };
  const horasDe = (e, per) => { const r = registroDias(e, per); return r ? Number(r.horas_extra) || 0 : 0; };
  const esDescanso = (e, per, d) => { const [a, m] = per.split('-').map(Number); return new Date(a, m - 1, d).getDay() === Number(e.dia_descanso == null || e.dia_descanso === '' ? 0 : e.dia_descanso); };
  function codigoDia(e, per, d, dias) { if (!contratado(e, iso(per, d))) return '-'; const v = (dias || diasDe(e, per))[d]; return v || '1'; }
  function pagado(e, per, d, dias) { const c = codigoDia(e, per, d, dias); if (c === '-' || c === 'S' || c === 'L') return false; if (c === '1' || c === 'V') return true; return esDescanso(e, per, d); }
  function contarV(e, per, dias) { let n = 0; for (let d = 1; d <= diasDelMes(per); d++) if (codigoDia(e, per, d, dias) === 'V') n++; return n; }
  function diasPagados(e, per, a, b, dias) { let n = 0; for (let d = a; d <= b; d++) if (pagado(e, per, d, dias)) n++; return n; }
  function contratadoEnRango(e, per, a, b) { for (let d = a; d <= b; d++) if (contratado(e, iso(per, d))) return true; return false; }
  const FORMAS = { planilla: 'Descuento en planilla', directo: 'Pago directo (efectivo o depósito)', aguinaldo: 'Del aguinaldo', bono14: 'Del Bono 14' };
  const esCuotas = n => !!n && n.modo === 'cuotas';
  const formaDe = n => FORMAS[n.forma] ? n.forma : 'planilla';
  const nCuotas = n => Math.max(1, parseInt(n.cuotas, 10) || 1);
  const totalNov = n => Number(n.total) > 0 ? r2(n.total) : r2((Number(n.monto) || 0) * nCuotas(n));
  const cuotaBase = n => r2(totalNov(n) / nCuotas(n));
  const abonosDe = n => (n.abonos || []).filter(a => Number(a.monto) > 0).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  function calendario(n) {
    const total = totalNov(n), k = nCuotas(n), base = cuotaBase(n), f = formaDe(n), ab = abonosDe(n), out = [];
    const anio0 = Number(String(n.desde || '').slice(0, 4)) || Number(hoyPer().slice(0, 4));
    let saldo = total, ia = 0;
    for (let i = 0; i < k; i++) {
      const enPrest = f === 'aguinaldo' || f === 'bono14';
      const clave = enPrest ? String(anio0 + i) : mover(n.desde || hoyPer(), i);
      const tope = enPrest ? clave + (f === 'bono14' ? '-06' : '-11') : clave;
      while (ia < ab.length && String(ab[ia].fecha).slice(0, 7) <= tope) { saldo = r2(saldo - Number(ab[ia].monto)); ia++; }
      const m = r2(Math.max(0, Math.min(i === k - 1 ? saldo : base, saldo)));
      saldo = r2(saldo - m);
      out.push({ i: i + 1, clave, m });
    }
    return out;
  }
  function cuotaEn(n, per) {
    if (!esCuotas(n) || formaDe(n) !== 'planilla' || !n.desde) return null;
    const c = calendario(n).find(x => x.clave === per);
    return c && c.m > 0 ? { ...c, de: nCuotas(n) } : null;
  }
  function cuotaPrest(n, p) {
    if (!esCuotas(n) || formaDe(n) !== p.tipo || p.sub === 'aguinaldo2') return null;
    const c = calendario(n).find(x => x.clave === String(p.anio));
    return c && c.m > 0 ? { ...c, de: nCuotas(n) } : null;
  }
  function saldoNov(n, hasta) {
    const f = formaDe(n), dentro = x => !hasta || x <= hasta;
    const abonado = abonosDe(n).filter(a => dentro(String(a.fecha).slice(0, 7))).reduce((t, a) => t + Number(a.monto), 0);
    let descontado = 0;
    if (f === 'planilla') descontado = calendario(n).filter(c => dentro(c.clave)).reduce((t, c) => t + c.m, 0);
    if (f === 'aguinaldo' || f === 'bono14') descontado = calendario(n).filter(c => P.planillas.some(p => p.tipo === f && String(p.anio) === c.clave && p.estado === 'cerrada' && p.sub !== 'aguinaldo2')).reduce((t, c) => t + c.m, 0);
    const total = totalNov(n);
    return { total, abonado: r2(abonado), descontado: r2(descontado), saldo: r2(Math.max(0, total - abonado - descontado)) };
  }
  const montoEn = (n, per) => esCuotas(n) ? (cuotaEn(n, per) || { m: 0 }).m : r2(n.monto);
  const cuotaTxt = (n, per) => { const c = cuotaEn(n, per); return c ? ` (cuota ${c.i} de ${c.de})` : ''; };
  function vigente(n, per) {
    if (n.modo === 'una') return n.periodo === per;
    if (n.modo === 'cuotas') return !!cuotaEn(n, per);
    return !!n.desde && per >= n.desde && (!n.hasta || per <= n.hasta);
  }
  function cuotaNum(n, per) { const c = cuotaEn(n, per); return c ? c.i : null; }
  function vigenciaTxt(n) {
    if (n.modo === 'una') return 'Solo ' + nombrePer(n.periodo).toLowerCase();
    if (n.modo === 'cuotas') {
      const k = nCuotas(n), f = formaDe(n), base = `${k} ${k === 1 ? 'cuota' : 'cuotas'} de ${Q(cuotaBase(n))}`;
      if (f === 'directo') return base + ', pago directo';
      if (f === 'aguinaldo' || f === 'bono14') { const a = Number(String(n.desde).slice(0, 4)); return `${base} del ${f === 'aguinaldo' ? 'aguinaldo' : 'Bono 14'} ${a}${k > 1 ? ' a ' + (a + k - 1) : ''}`; }
      return `${base}: ${perCorto(n.desde)} a ${perCorto(mover(n.desde, k - 1))}`;
    }
    return 'Cada mes desde ' + perCorto(n.desde) + (n.hasta ? ' hasta ' + perCorto(n.hasta) : '');
  }

  const finMes = per => iso(per, diasDelMes(per));
  const mesCompleto = (e, per) => A.diasContratadoEntre(e, iso(per, 1), finMes(per)) === diasDelMes(per);
  function salarioEn(e, per) {
    const fijo = Number(e['salario_' + String(per).slice(0, 4)]) || 0;
    return fijo > 0 ? fijo : salarioSegun(cambiosSalario(e), e.salario, per);
  }
  function cambiosSalario(e) {
    const traidos = (Array.isArray(e.salario_tramos) ? e.salario_tramos : []).slice().sort((a, b) => String(a.desde).localeCompare(String(b.desde)));
    const suyos = (S.cambios || []).filter(x => x.empleado_id === e.id && x.campo === 'salario').sort((a, b) => String(a.cuando).localeCompare(String(b.cuando))).map(x => ({ desde: x.desde || String(x.cuando).slice(0, 7), antes: x.antes, monto: x.despues }));
    return traidos.concat(suyos).filter(x => Number(x.antes) > 0);
  }
  function salarioSegun(c, hoy, per) {
    hoy = Number(hoy) || 0;
    for (let i = c.length - 1; i >= 0; i--) if (c[i].desde <= per) return i === c.length - 1 ? hoy : Number(c[i + 1].antes);
    return c.length ? Number(c[0].antes) : hoy;
  }
  const conSalario = (e, per) => ({ ...e, salario: salarioEn(e, per) });
  function cerradaDelMes(e, per) {
    for (const p of P.planillas) {
      if (p.periodo !== per || !p.liquida || p.estado !== 'cerrada' || (p.tipo && p.tipo !== 'ordinaria')) continue;
      const l = P.lineas.find(x => x.planilla_id === p.id && x.empleado_id === e.id && x.incluido !== false && x.calc);
      if (l) return l.calc;
    }
    return null;
  }
  function devengadoMes(e, per) {
    const c = cerradaDelMes(e, per);
    if (c) return { per, ordinario: r2((c.afecto || 0) - (c.extra || 0) - (c.vacdif || 0)), afecto: c.afecto || 0, extra: c.extra || 0, fuente: 'planilla' };
    const x = calcular({ ...e, salario: salarioEn(e, per) }, per, subperiodos('mensual', per)[0], { sinVac: true });
    return { per, ordinario: r2(x.afecto - x.extra), afecto: x.afecto, extra: x.extra, fuente: 'ficha' };
  }
  function promedio(e, desde, hasta, campo) {
    const meses = [];
    for (let per = desde; per <= hasta; per = mover(per, 1)) if (mesCompleto(e, per)) meses.push(devengadoMes(e, per));
    if (!meses.length) return { valor: salarioEn(e, hasta), meses: [], sinMeses: true };
    return { valor: r2(meses.reduce((a, m) => a + (m[campo] || 0), 0) / meses.length), meses };
  }

  function calcular(e, per, sp, extra) {
    const nominal = Number(e.salario) || 0;
    const bonNom = e.bonificacion === '' || e.bonificacion == null ? 250 : Number(e.bonificacion) || 0;
    const dm = diasDelMes(per);
    const dias = extra && extra.dias;
    if (!sp.liquida) {
      const dp = diasPagados(e, per, sp.a, sp.b, dias);
      const anticipo = sp.clave === 'q1' ? r2(nominal / 2 * Math.min(dp, 15) / 15) : r2(nominal / dm * dp);
      return { tipo: 'anticipo', dias: dp, diasRango: sp.b - sp.a + 1, anticipo, ingresos: [{ t: sp.clave === 'q1' ? 'Anticipo de la 1.ª quincena' : 'Anticipo de la ' + sp.nombre.toLowerCase(), m: anticipo }], descuentos: [], devengado: anticipo, totalDesc: 0, liquido: anticipo, igss: 0, patronal: 0, irtra: 0, intecap: 0, afecto: 0, bonif: 0, salario: 0, extra: 0, horas: 0, nominal };
    }
    const dp = diasPagados(e, per, 1, dm, dias);
    const salario = dp >= dm ? nominal : r2(nominal / dm * dp);
    const bonif = dp >= dm ? bonNom : r2(bonNom / dm * dp);
    const he = extra && extra.horas != null ? Number(extra.horas) || 0 : horasDe(e, per);
    const vh = nominal / 30 / (HORAS[e.jornada] || 8);
    const montoExtra = r2(he * vh * 1.5);
    const vdias = contarV(e, per, dias);
    let vacdif = 0, prom3 = null;
    if (vdias && !(extra && extra.sinVac)) {
      const pr = promedio(e, mover(per, -3), mover(per, -1), 'afecto');
      prom3 = pr.sinMeses ? null : pr.valor;
      if (prom3 != null && prom3 > nominal) vacdif = r2((prom3 - nominal) / 30 * vdias);
    }
    const novs = P.novedades.filter(n => n.empleado_id === e.id && vigente(n, per));
    const ingresos = [{ t: 'Salario ordinario' + (dp < dm ? ` (${dp} de ${dm} días)` : ''), m: salario }];
    if (montoExtra) ingresos.push({ t: `Horas extra (${he} × ${Q(r2(vh * 1.5))})`, m: montoExtra });
    if (vacdif) ingresos.push({ t: `Vacaciones al promedio de 3 meses (${vdias} ${vdias === 1 ? 'día' : 'días'} × ${Q(r2((prom3 - nominal) / 30))}, Art. 134)`, m: vacdif });
    let ingCot = 0, ingNo = 0;
    novs.filter(n => (TIPOS_NOV[n.tipo] || [])[1] === 'ingreso').forEach(n => { const m = montoEn(n, per); if (n.cotiza_igss !== false) ingCot += m; else ingNo += m; ingresos.push({ t: (n.concepto || TIPOS_NOV[n.tipo][0]) + cuotaTxt(n, per), m, nov: n.id, noCot: n.cotiza_igss === false }); });
    const afecto = r2(salario + montoExtra + vacdif + ingCot);
    const cotiza = e.cotiza_igss !== false;
    const igss = cotiza ? r2(afecto * TASAS.igss_laboral / 100) : 0;
    ingresos.push({ t: 'Bonificación incentivo (Decreto 37-2001)', m: bonif });
    const descuentos = [];
    if (cotiza) descuentos.push({ t: 'IGSS laboral (4.83 %)', m: igss });
    let desc = 0, ant = 0;
    novs.filter(n => (TIPOS_NOV[n.tipo] || [])[1] === 'deduccion').forEach(n => { const m = montoEn(n, per); desc += m; descuentos.push({ t: (n.concepto || TIPOS_NOV[n.tipo][0]) + cuotaTxt(n, per), m, nov: n.id, isr: n.tipo === 'isr' || undefined }); });
    novs.filter(n => n.tipo === 'anticipo').forEach(n => { const m = montoEn(n, per); ant += m; descuentos.push({ t: (n.concepto || 'Anticipo de salario') + cuotaTxt(n, per), m, nov: n.id }); });
    ((extra && extra.anticipos) || []).forEach(a => { if (a.m) { ant += a.m; descuentos.push({ t: a.t, m: a.m }); } });
    const devengado = r2(afecto + bonif + ingNo);
    const totalDesc = r2(igss + desc + ant);
    return {
      tipo: 'mes', dias: dp, diasRango: dm, salario, bonif, extra: montoExtra, horas: he, vacdif, vdias, prom3, afecto, igss, ingresos, descuentos, devengado, totalDesc, liquido: r2(devengado - totalDesc),
      patronal: cotiza ? r2(afecto * TASAS.igss_patronal / 100) : 0, irtra: cotiza ? r2(afecto * TASAS.irtra / 100) : 0, intecap: cotiza ? r2(afecto * TASAS.intecap / 100) : 0, nominal
    };
  }
  function anticiposDe(e, per, grupo) {
    const out = [];
    subperiodos((grupos().find(g => g.id === grupo) || grupos()[0]).frecuencia || 'mensual', per).filter(s => !s.liquida).forEach(s => {
      const p = planillaDe(per, grupo, s.clave);
      if (!p) return;
      const l = P.lineas.find(x => x.planilla_id === p.id && x.empleado_id === e.id && x.incluido !== false);
      if (!l) return;
      const c = p.estado === 'cerrada' && l.calc ? l.calc : calcular(conSalario(e, per), per, s);
      out.push({ t: 'Anticipo ' + s.nombre.toLowerCase(), m: c.anticipo || 0 });
    });
    return out;
  }
  const empleadoDe = l => S.empleados.find(e => e.id === l.empleado_id);
  function calcLinea(p, l) {
    if (p.estado === 'cerrada' && l.calc) return l.calc;
    const e = empleadoDe(l);
    if (!e) return null;
    const sp = subperiodos((grupos().find(g => g.id === (p.grupo_id || 'principal')) || grupos()[0]).frecuencia || 'mensual', p.periodo).find(s => s.clave === p.sub);
    if (!sp) return null;
    return calcular(conSalario(e, p.periodo), p.periodo, sp, sp.liquida ? { anticipos: anticiposDe(e, p.periodo, p.grupo_id || 'principal') } : null);
  }
  function totales(p) {
    const t = { personas: 0, devengado: 0, descuentos: 0, liquido: 0, igss: 0, patronal: 0, irtra: 0, intecap: 0, afecto: 0, bonif: 0 };
    P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false).forEach(l => {
      const c = calcLinea(p, l);
      if (!c) return;
      t.personas += 1;
      ['devengado', 'liquido', 'igss', 'patronal', 'irtra', 'intecap', 'afecto', 'bonif'].forEach(k => { t[k] = r2(t[k] + (c[k] || 0)); });
      t.descuentos = r2(t.descuentos + (c.totalDesc || 0));
    });
    return t;
  }

  function letras(valor) {
    const U = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
    const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
    const CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
    const cien = n => { if (!n) return ''; if (n === 100) return 'cien'; const c = Math.floor(n / 100), r = n % 100; const t = r < 30 ? U[r] : DEC[Math.floor(r / 10)] + (r % 10 ? ' y ' + U[r % 10] : ''); return [CEN[c], t].filter(Boolean).join(' '); };
    const apocope = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
    const mil = n => { const m = Math.floor(n / 1000), r = n % 1000; return [m ? (m === 1 ? 'mil' : apocope(cien(m)) + ' mil') : '', cien(r)].filter(Boolean).join(' '); };
    const v = Math.round(Math.abs(Number(valor) || 0) * 100), ent = Math.floor(v / 100), cent = v % 100;
    const mill = Math.floor(ent / 1e6), resto = ent % 1e6;
    let txt = [mill ? (mill === 1 ? 'un millón' : apocope(mil(mill)) + ' millones') : '', mil(resto)].filter(Boolean).join(' ') || 'cero';
    txt = apocope(txt);
    txt = txt.charAt(0).toUpperCase() + txt.slice(1);
    return `${txt}${mill && !resto ? ' de' : ''} ${ent === 1 ? 'quetzal' : 'quetzales'} con ${String(cent).padStart(2, '0')}/100`;
  }

  async function cargar(eid) {
    if (!A.puedeTrabajar()) { P.planillas = []; P.lineas = []; P.dias = []; P.novedades = []; return; }
    if (P.eid !== eid) { P.eid = eid; P.periodo = null; P.grupo = null; P.sub = null; P.marcadas.clear(); }
    const [pl, li, di, no] = await Promise.all(['planillas', 'planilla_lineas', 'dias_mes', 'novedades'].map(t => D.listar(t, { empresa_id: eid })));
    P.planillas = pl; P.lineas = li; P.dias = di; P.novedades = no;
    if (!P.periodo) P.periodo = hoyPer();
    if (P.grupo == null || !grupos().some(g => g.id === P.grupo)) P.grupo = grupos()[0].id;
    if (!P.sub || !subs().some(s => s.clave === P.sub)) {
      const hoy = Number(A.hoyISO().slice(8));
      const lista = subs();
      P.sub = (P.periodo === hoyPer() ? lista.find(s => hoy >= s.a && hoy <= s.b) : lista[lista.length - 1] || lista[0]).clave;
    }
  }

  function selectorMes(idBase) {
    return `<div class="rh-mes" role="group" aria-label="Mes">
      <button type="button" class="m-icono-btn" id="${idBase}Ant" title="Mes anterior" aria-label="Mes anterior">${svg('atras')}</button>
      <b>${esc(nombrePer(P.periodo))}</b>
      <button type="button" class="m-icono-btn" id="${idBase}Sig" title="Mes siguiente" aria-label="Mes siguiente">${svg('flecha')}</button>
      ${P.periodo !== hoyPer() ? `<button type="button" class="m-chip-accion" id="${idBase}Hoy" title="Volver al mes de hoy">Este mes</button>` : ''}
    </div>`;
  }
  function enlazarMes(idBase) {
    const cambia = per => { P.periodo = per; P.sub = null; P.marcadas.clear(); const lista = subs(); P.sub = (per === hoyPer() ? lista.find(s => Number(A.hoyISO().slice(8)) >= s.a && Number(A.hoyISO().slice(8)) <= s.b) : lista[lista.length - 1]).clave; pintar(false); };
    document.getElementById(idBase + 'Ant').onclick = () => cambia(mover(P.periodo, -1));
    document.getElementById(idBase + 'Sig').onclick = () => cambia(mover(P.periodo, 1));
    const h = document.getElementById(idBase + 'Hoy'); if (h) h.onclick = () => cambia(hoyPer());
  }

  function avisosPlanilla(p, sp) {
    const av = [];
    const lineas = P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false);
    lineas.forEach(l => {
      const e = empleadoDe(l), c = calcLinea(p, l);
      if (!e || !c) return;
      const n = esc(nombreDe(e));
      if (!c.dias) av.push(`${n}: no tiene días pagados en este período.`);
      if (!(Number(e.salario) > 0)) av.push(`${n}: no tiene salario en su ficha.`);
      if (e.puesto_confianza && c.horas) av.push(`${n}: es puesto de confianza y tiene horas extra.`);
      if (c.liquido < 0) av.push(`${n}: el líquido sale negativo (${Q(c.liquido)}).`);
      if (e.forma_pago === 'deposito' && (!e.banco || !e.cuenta)) av.push(`${n}: se le deposita, pero le falta el banco o la cuenta.`);
      if (e.cotiza_igss !== false && !e.afiliacion_igss) av.push(`${n}: cotiza al IGSS y no tiene afiliación.`);
    });
    if (p.estado !== 'cerrada') {
      const ya = new Set(P.lineas.filter(l => l.planilla_id === p.id).map(l => l.empleado_id));
      const faltan = S.empleados.filter(e => !ya.has(e.id) && grupoDe(e) === (p.grupo_id || 'principal') && contratadoEnRango(e, p.periodo, sp.a, sp.b));
      if (faltan.length) av.push({ html: `${faltan.length === 1 ? esc(nombreDe(faltan[0])) + ' trabaja' : faltan.length + ' personas trabajan'} en este período y no ${faltan.length === 1 ? 'está' : 'están'} en la planilla.`, accion: 'agregarFaltan', txt: 'Agregar' });
    }
    if (sp.liquida) subperiodos(grupoActual().frecuencia || 'mensual', p.periodo).filter(s => !s.liquida).forEach(s => {
      const q = planillaDe(p.periodo, p.grupo_id || 'principal', s.clave);
      if (!q) av.push(`La ${esc(s.nombre.toLowerCase())} no se preparó: no se descuenta ningún anticipo de ella.`);
      else if (q.estado !== 'cerrada') av.push(`La ${esc(s.nombre.toLowerCase())} todavía no está cerrada.`);
    });
    return av;
  }

  function pantallaPlanilla() {
    const g = grupoActual(), sp = subActual();
    const p = planillaDe(P.periodo, g.id, sp.clave);
    const lista = subs();
    const estadoChip = pl => pl ? `<span class="m-estado ${ESTADOS[pl.estado][1]}">${ESTADOS[pl.estado][0]}</span>` : '<span class="m-estado rh-sin">Sin preparar</span>';
    const posibles = S.empleados.filter(e => grupoDe(e) === g.id && contratadoEnRango(e, P.periodo, sp.a, sp.b));
    luego(() => {
      enlazarMes('pm');
      document.querySelectorAll('[data-grupo]').forEach(b => { b.onclick = () => { P.grupo = b.dataset.grupo; P.sub = null; P.marcadas.clear(); const l = subs(); P.sub = l[l.length - 1].clave; pintar(false); }; });
      document.querySelectorAll('[data-sub]').forEach(b => { b.onclick = () => { P.sub = b.dataset.sub; P.marcadas.clear(); pintar(false); }; });
      const gr = document.getElementById('gruposPlanilla'); if (gr) gr.onclick = abrirGrupos;
      const pr = document.getElementById('preparar'); if (pr) pr.onclick = () => preparar(g, sp, posibles);
      if (p) enlazarPlanilla(p, sp);
    });
    const cabeza = encabezado(esc(S.emp.nombre), 'Planilla', `${esc(g.nombre)} · pago ${esc(txtOp('frecuencia_pago', g.frecuencia || 'mensual').toLowerCase())}. RRHH la prepara, el administrador la aprueba y queda cerrada.`,
      (A.puedeAdministrar() ? btn('gruposPlanilla', 'Planillas de la empresa', 'catalogo', 'm-btn-secundario', 'Una o varias planillas (por ejemplo Granja y Administración) con su título y frecuencia') : ''));
    const barra = `<div class="m-tarjeta rh-barra-planilla">
      ${selectorMes('pm')}
      ${grupos().length > 1 ? `<div class="rh-chips" role="group" aria-label="Planilla">${grupos().map(x => `<button type="button" class="m-chip" data-grupo="${esc(x.id)}" aria-pressed="${x.id === g.id}" title="Ver la planilla ${esc(x.nombre)}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
      ${lista.length > 1 ? `<div class="rh-subs" role="tablist">${lista.map(s => { const q = planillaDe(P.periodo, g.id, s.clave); return `<button type="button" class="rh-sub${s.clave === sp.clave ? ' activa' : ''}" data-sub="${s.clave}" role="tab" aria-selected="${s.clave === sp.clave}" title="${esc(s.nombre)}: del ${s.a} al ${s.b}"><b>${esc(s.nombre)}</b><small>${s.a} al ${s.b}${s.liquida ? ' · liquida el mes' : ' · anticipo'}</small>${estadoChip(q)}</button>`; }).join('')}</div>` : ''}
    </div>`;
    if (!p) {
      return cabeza + barra + `<div class="m-tarjeta m-vacio rh-preparar"><span class="m-logo" aria-hidden="true"></span>
        <b>${esc(sp.nombre === 'Mes completo' ? 'La planilla de ' + nombrePer(P.periodo).toLowerCase() : 'La ' + sp.nombre.toLowerCase() + ' de ' + nombrePer(P.periodo).toLowerCase())} no se ha preparado</b>
        <span>${posibles.length} ${posibles.length === 1 ? 'persona trabaja' : 'personas trabajan'} en este período.${sp.liquida ? ' Se toman sus días, horas extra, bonos, descuentos y anticipos.' : ' Es un anticipo de la mitad del sueldo, sin descuentos.'}</span>
        ${btn('preparar', 'Preparar planilla', 'planilla', 'm-btn-primario', 'Crea la planilla de este período con las personas que trabajan en él')}</div>`;
    }
    return cabeza + barra + htmlPlanilla(p, sp);
  }

  function htmlPlanilla(p, sp) {
    const t = totales(p);
    const cerrada = p.estado === 'cerrada';
    const av = avisosPlanilla(p, sp);
    const lineas = P.lineas.filter(l => l.planilla_id === p.id).map(l => ({ l, e: empleadoDe(l) })).filter(x => x.e || x.l.snap).sort((a, b) => (a.e ? nombreDe(a.e) : a.l.snap.nombre).localeCompare(b.e ? nombreDe(b.e) : b.l.snap.nombre, 'es'));
    const acciones = [];
    if (!cerrada && p.estado === 'preparacion' && !esAdmin()) acciones.push(btn('enviarAprobar', 'Enviar a aprobar', 'alta', 'm-btn-primario', 'El administrador de la empresa la revisa y la aprueba'));
    if (!cerrada && esAdmin()) acciones.push(btn('aprobar', 'Aprobar y cerrar', 'alta', 'm-btn-primario', 'Queda cerrada y las boletas listas para entregar'));
    if (p.estado === 'por_aprobar' && esAdmin()) acciones.push(btn('devolver', 'Devolver', 'devolver', 'm-btn-secundario', 'Regresa a preparación para corregir'));
    if (cerrada && esAdmin()) acciones.push(btn('reabrir', 'Reabrir', 'abierto', 'm-btn-secundario', 'Para corregirla; el motivo queda en su historia'));
    acciones.push(btn('pdfPlanilla', 'PDF', 'documento', 'm-btn-secundario rh-salida', 'Ver la planilla completa en PDF, con firmas, y bajarla'));
    acciones.push(btn('boletas', 'Boletas', 'imprimir', 'm-btn-secundario rh-salida', 'Imprime las boletas de las personas en la planilla (o de las marcadas)'));
    acciones.push(btn('excelPlanilla', 'Excel', 'excel', 'm-btn-secundario rh-salida', 'Baja la planilla en Excel'));
    if (!cerrada && p.estado === 'preparacion') acciones.push(btn('quitarPlanilla', 'Quitar', 'basura', 'm-btn-fantasma', 'Borra esta planilla para prepararla de nuevo'));
    const ultimo = (p.historia || []).slice(-1)[0];
    const estadoTxt = cerrada ? `Aprobada por ${esc(p.aprobada_por_nombre || '—')} el ${fecha(p.aprobada)}.` : p.estado === 'por_aprobar' ? `La envió ${esc(ultimo ? ultimo.por_nombre : '—')}; falta que el administrador la apruebe.` : 'Se puede cambiar: días, horas extra, bonos y descuentos.';
    const cifra = (et, v, nota, clase = '') => `<span class="rh-pl-cifra${clase}"><small>${et}</small><b class="m-cifra">${v}</b>${nota ? `<em>${nota}</em>` : ''}</span>`;
    const marcables = true;
    const nMarc = P.marcadas.size;
    const qn = lineas.length > 10 ? sinTildes(P.q || '') : '';
    const vis = qn ? lineas.filter(({ l, e }) => sinTildes([e ? nombreDe(e) : l.snap.nombre, e ? e.codigo : '', e ? catNombre('puesto_id', e.puesto_id) : l.snap.puesto].join(' ')).includes(qn)) : lineas;
    const costo = r2(t.devengado + t.patronal + t.irtra + t.intecap);
    const editable = !cerrada;
    return `<div class="m-tarjeta rh-pl-totales rh-estado-planilla ${p.estado}">
        <div class="rh-pl-estado">
          <div class="rh-estado-txt">${`<span class="m-estado ${ESTADOS[p.estado][1]}">${ESTADOS[p.estado][0]}</span>`}<span class="m-texto-suave">${estadoTxt}</span></div>
          <div class="rh-botones">${acciones.join('')}</div>
        </div>
        <div class="rh-pl-cifras">
          ${cifra('Personas', t.personas, sp.liquida ? 'en la planilla' : 'reciben anticipo')}
          ${cifra(sp.liquida ? 'Devengado' : 'Anticipos', Q(t.devengado), sp.liquida ? `Bonificación ${Q(t.bonif)}` : 'sin descuentos')}
          ${cifra('Descuentos', Q(t.descuentos), sp.liquida ? `IGSS laboral ${Q(t.igss)}` : '')}
          ${cifra('Líquido a pagar', Q(t.liquido), '', ' rh-pl-liquido')}
        </div>
        ${sp.liquida ? `<details class="rh-pl-costo" id="plCosto" ${P.verCosto ? 'open' : ''}><summary title="${P.verCosto ? 'Esconder' : 'Ver'} la cuota patronal, IRTRA, INTECAP y lo que se paga al IGSS"><span>Costo para la empresa</span><b class="m-cifra">${Q(costo)}</b></summary>
          <div class="rh-patronal"><span><small>Cuota patronal IGSS (10.67 %)</small><b class="m-cifra">${Q(t.patronal)}</b></span><span><small>IRTRA (1 %)</small><b class="m-cifra">${Q(t.irtra)}</b></span><span><small>INTECAP (1 %)</small><b class="m-cifra">${Q(t.intecap)}</b></span><span><small>Total al IGSS del mes</small><b class="m-cifra">${Q(r2(t.igss + t.patronal + t.irtra + t.intecap))}</b></span><span><small>Costo de la planilla</small><b class="m-cifra">${Q(costo)}</b></span></div></details>` : ''}
      </div>
      ${av.length ? `<div class="m-tarjeta rh-avisos-planilla"><h2 class="m-seccion-titulo">${av.length === 1 ? 'Un aviso' : av.length + ' avisos'} <small class="m-texto-suave">· no detienen la planilla</small></h2><ul>${av.map((a, i) => typeof a === 'string' ? `<li>${svg('aviso')}<span>${a}</span></li>` : `<li>${svg('aviso')}<span>${a.html}</span><button type="button" class="m-chip-accion" data-aviso-acc="${a.accion}" title="${esc(a.txt)}">${esc(a.txt)}</button></li>`).join('')}</ul></div>` : ''}
      <div class="m-tarjeta rh-lista">
        ${lineas.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarPl" type="search" placeholder="Buscar por nombre, código o puesto" value="${esc(P.q || '')}" aria-label="Buscar en la planilla"></div>` : ''}
        ${marcables ? `<div class="rh-masa${nMarc ? ' activa' : ''}"><label class="rh-check" title="${qn ? 'Marcar o desmarcar a las que se ven' : 'Marcar o desmarcar a todos'}"><input type="checkbox" id="marcarPl" ${nMarc && vis.length && vis.every(({ l }) => P.marcadas.has(l.id)) ? 'checked' : ''}><span>${nMarc ? nMarc + (nMarc === 1 ? ' marcada' : ' marcadas') : 'Marcar todas'}</span></label>${nMarc ? `<span class="rh-botones"><button type="button" class="m-chip-accion rh-salida" id="boletasMarc" title="Imprime las boletas de las marcadas">${svg('imprimir')}Boletas</button>${editable ? `<button type="button" class="m-chip-accion" id="excluirMarc" title="No entran en esta planilla">Sacar de la planilla</button><button type="button" class="m-chip-accion" id="incluirMarc" title="Vuelven a entrar en esta planilla">Volver a incluir</button>` : ''}<button type="button" class="m-chip-accion" id="desmarcarPl" title="Desmarca todas">Desmarcar</button></span>` : ''}</div>` : ''}
        ${qn && !vis.length ? `<p class="m-texto-suave rh-pl-nadie">Nadie en esta planilla coincide con «${esc(P.q)}».</p>` : ''}
        <ul class="rh-planilla">${vis.map(({ l, e }) => {
          const c = calcLinea(p, l);
          const nom = e ? nombreDe(e) : l.snap.nombre;
          const fuera = l.incluido === false;
          return `<li class="rh-pl-fila${fuera ? ' fuera' : ''}${P.marcadas.has(l.id) ? ' marcado' : ''}">
            <label class="rh-marca" title="Marcar a ${esc(nom)}"><input type="checkbox" data-marcar-l="${esc(l.id)}" ${P.marcadas.has(l.id) ? 'checked' : ''} aria-label="Marcar a ${esc(nom)}"></label>
            <button type="button" class="rh-pl-abrir" data-detalle="${esc(l.id)}" title="Ver y cambiar los días, horas extra y el detalle de ${esc(nom)}">
              <span class="m-avatar rh-avatar">${esc(iniciales(nom))}</span>
              <span class="rh-empleado-nombre"><b>${esc(nom)}</b><small>${esc(e ? (catNombre('puesto_id', e.puesto_id) || 'Sin puesto') : l.snap.puesto || '')}${fuera ? ' · fuera de esta planilla' : ''}</small></span>
              <span class="rh-col rh-col-dias"><small>Días</small>${c ? `${c.dias} / ${sp.liquida ? c.diasRango : sp.b - sp.a + 1}` : '—'}${c && c.horas ? ` <em class="rh-he">+${c.horas} h</em>` : ''}</span>
              <span class="rh-col rh-num"><small>${sp.liquida ? 'Devengado' : 'Anticipo'}</small>${c ? Q(c.devengado) : '—'}</span>
              <span class="rh-col rh-num rh-col-desc"><small>Descuentos</small>${c ? Q(c.totalDesc) : '—'}</span>
              <span class="rh-col rh-num rh-col-liq"><small>Líquido</small><b>${c ? Q(c.liquido) : '—'}</b></span>
            </button>
            <button type="button" class="m-icono-btn" data-boleta="${esc(l.id)}" title="Ver la boleta de ${esc(nom)}" aria-label="Ver boleta">${svg('ojo')}</button>
          </li>`;
        }).join('')}</ul>
      </div>
      ${(p.historia || []).length ? `<details class="m-tarjeta rh-historia-pl"><summary title="Quién la preparó, envió, aprobó o reabrió">Historia de esta planilla</summary><ul class="rh-historia">${p.historia.slice().reverse().map(h => `<li><span class="rh-historia-punto"></span><div><b>${esc(ESTADOS[h.a] ? ESTADOS[h.a][0] : h.a)}</b>${h.motivo ? `<span>${esc(h.motivo)}</span>` : ''}<small>${esc(h.por_nombre || '')} · ${fecha(h.cuando)} ${new Date(h.cuando).toTimeString().slice(0, 5)}</small></div></li>`).join('')}</ul></details>` : ''}`;
  }

  async function preparar(g, sp, posibles) {
    try {
      const p = await D.guardar('planillas', { empresa_id: S.eid, periodo: P.periodo, grupo_id: g.id, sub: sp.clave, liquida: sp.liquida, desde: iso(P.periodo, sp.a), hasta: iso(P.periodo, sp.b), frecuencia: g.frecuencia || 'mensual', estado: 'preparacion' });
      for (const e of posibles) await D.guardar('planilla_lineas', { empresa_id: S.eid, planilla_id: p.id, empleado_id: e.id, incluido: true });
      aviso(`Planilla preparada con ${posibles.length} ${posibles.length === 1 ? 'persona' : 'personas'}.`, 'exito');
    } catch (e) { falla(e); }
  }

  function firmasDe(p) {
    const h = p.historia || [];
    const hizo = (h.find(x => x.a === 'por_aprobar') || h.find(x => x.a === 'preparacion') || {}).por_nombre || '';
    const cerro = (h.slice().reverse().find(x => x.a === 'cerrada') || {}).por_nombre || '';
    return [['Elaboró', hizo, ''], ['Revisó', '', ''], ['Autorizó', cerro || S.emp.representante_legal || '', cerro ? '' : (S.emp.cargo_representante || 'Representante legal')]];
  }
  function pdfPlanilla(p, sp) {
    const g = grupos().find(x => x.id === (p.grupo_id || 'principal')) || grupos()[0] || {};
    const tipoNov = id => { const n = P.novedades.find(x => x.id === id); return n ? n.tipo : null; };
    const filas = P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false).map(l => ({ l, e: empleadoDe(l), c: calcLinea(p, l) })).filter(x => x.c)
      .sort((a, b) => (a.e ? nombreDe(a.e) : a.l.snap.nombre).localeCompare(b.e ? nombreDe(b.e) : b.l.snap.nombre, 'es'))
      .map(({ l, e, c }, i) => {
        const nombre = e ? nombreDe(e) : l.snap.nombre, codigo = e ? e.codigo : l.snap.codigo, puesto = e ? catNombre('puesto_id', e.puesto_id) : l.snap.puesto;
        const f = { n: i + 1, nombre, sub: [codigo, puesto].filter(Boolean).join(' · '), dias: c.dias, liquido: c.liquido };
        if (c.tipo === 'anticipo') { f.anticipo = c.anticipo; return f; }
        let isr = 0, ant = 0, otros = 0;
        (c.descuentos || []).forEach(d => { if (/^IGSS/.test(d.t)) return; if (d.isr) isr += d.m; else if (!d.nov || tipoNov(d.nov) === 'anticipo') ant += d.m; else otros += d.m; });
        return Object.assign(f, { salario: c.salario, extra: c.extra, otrosIng: r2((c.devengado || 0) - (c.salario || 0) - (c.extra || 0) - (c.bonif || 0)), bonif: c.bonif, devengado: c.devengado, igss: c.igss, isr: r2(isr), anticipos: r2(ant), otrosDesc: r2(otros) });
      });
    const suma = k => r2(filas.reduce((a, f) => a + (Number(f[k]) || 0), 0));
    const t = totales(p), cerrada = p.estado === 'cerrada';
    const base = { titulo: sp.liquida ? 'Planilla de sueldos' : 'Planilla de anticipo', periodo: nombrePer(p.periodo), detalle: [g.nombre && grupos().length > 1 ? g.nombre : '', sp.liquida && sp.a > 1 ? sp.nombre + ' · liquida el mes' : sp.nombre, sp.liquida ? `del ${fecha(iso(p.periodo, 1))} al ${fecha(finMes(p.periodo))}` : `del ${fecha(iso(p.periodo, sp.a))} al ${fecha(iso(p.periodo, sp.b))}`].filter(Boolean).join(' · '), estado: (ESTADOS[p.estado] || [p.estado])[0], cerrada, firmas: firmasDe(p), enLetras: letras(t.liquido) };
    const nombreArch = `Planilla ${nombrePer(p.periodo).toLowerCase()}${sp.liquida ? '' : ' ' + sp.nombre.toLowerCase()} - ${S.emp.comercial || S.emp.nombre}.pdf`.replace(/[\\/:*?"<>|]/g, '');
    if (!sp.liquida) return { ...base, archivo: nombreArch, letra: 8,
      resumen: [['Personas', String(filas.length), 'en esta planilla'], ['Anticipo a pagar', Q(suma('liquido')), sp.nombre, true]],
      columnas: [{ k: 'n', t: 'No.', tipo: 'centro', ancho: 9 }, { k: 'nombre', t: 'Nombre y puesto', tipo: 'nombre' }, { k: 'dias', t: 'Días', tipo: 'num', ancho: 14 }, { k: 'anticipo', t: 'Anticipo', tipo: 'q', ancho: 30 }, { k: 'liquido', t: 'A pagar', tipo: 'q', ancho: 30, fuerte: 1 }, { k: 'firma', t: 'Firma de recibido', tipo: 'firma', ancho: 55 }],
      filas, totales: { etiqueta: `Totales · ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}`, anticipo: suma('anticipo'), liquido: suma('liquido') } };
    return { ...base, archivo: nombreArch, letra: 6.6,
      resumen: [['Personas', String(t.personas), 'en esta planilla'], ['Devengado', Q(t.devengado), 'salario, extras, bonos y bonificación'], ['Descuentos', Q(t.descuentos), 'IGSS, ISR, anticipos y otros'], ['Líquido a pagar', Q(t.liquido), 'lo que reciben', true], ['Costo patronal', Q(r2(t.patronal + t.irtra + t.intecap)), 'IGSS 10.67 %, IRTRA e INTECAP']],
      columnas: [
        { k: 'n', t: 'No.', tipo: 'centro', ancho: 7 }, { k: 'nombre', t: 'Nombre y puesto', tipo: 'nombre' }, { k: 'dias', t: 'Días', tipo: 'num', ancho: 8 },
        { k: 'salario', t: 'Salario ordinario', tipo: 'q', ancho: 17 }, { k: 'extra', t: 'Horas extra', tipo: 'q', ancho: 15 }, { k: 'otrosIng', t: 'Otros ingresos', tipo: 'q', ancho: 15 }, { k: 'bonif', t: 'Bonificación incentivo', tipo: 'q', ancho: 16 }, { k: 'devengado', t: 'Total devengado', tipo: 'q', ancho: 17 },
        { k: 'igss', t: 'IGSS laboral', tipo: 'q', ancho: 15 }, { k: 'isr', t: 'ISR', tipo: 'q', ancho: 14 }, { k: 'anticipos', t: 'Anticipos', tipo: 'q', ancho: 16 }, { k: 'otrosDesc', t: 'Otros descuentos', tipo: 'q', ancho: 16 }, { k: 'liquido', t: 'Líquido a recibir', tipo: 'q', ancho: 18, fuerte: 1 },
        { k: 'firma', t: 'Firma', tipo: 'firma', ancho: 22 }],
      filas, totales: { etiqueta: `Totales · ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}`, ...Object.fromEntries(['salario', 'extra', 'otrosIng', 'bonif', 'devengado', 'igss', 'isr', 'anticipos', 'otrosDesc', 'liquido'].map(k => [k, suma(k)])) },
      notas: [`Bonificación incentivo según el Decreto 37-2001; no cotiza al IGSS. IGSS laboral ${TASAS.igss_laboral} % sobre el salario afecto. Montos en quetzales.`] };
  }
  function enlazarPlanilla(p, sp) {
    const q = id => document.getElementById(id);
    const lineasDe = () => P.lineas.filter(l => l.planilla_id === p.id);
    if (q('enviarAprobar')) q('enviarAprobar').onclick = async () => { if (await confirmar('La planilla pasa al administrador de la empresa para que la apruebe. Se puede seguir corrigiendo mientras tanto.', { si: 'Enviar a aprobar', titulo: 'Enviar a aprobar' })) { await D.guardar('planillas', { id: p.id, empresa_id: p.empresa_id, estado: 'por_aprobar' }).catch(falla); aviso('Enviada al administrador.', 'exito'); } };
    if (q('aprobar')) q('aprobar').onclick = () => aprobar(p, sp);
    if (q('devolver')) q('devolver').onclick = () => conMotivo('Devolver la planilla', 'Regresa a preparación. Escribe qué hay que corregir (opcional).', 'Devolver', false, async m => { await D.guardar('planillas', { id: p.id, empresa_id: p.empresa_id, estado: 'preparacion', motivo: m }); aviso('Devuelta a preparación.', 'exito'); });
    if (q('reabrir')) q('reabrir').onclick = () => conMotivo('Reabrir la planilla', 'Vuelve a preparación para corregirla. El motivo queda en su historia.', 'Reabrir', true, async m => { await D.guardar('planillas', { id: p.id, empresa_id: p.empresa_id, estado: 'preparacion', motivo: m }); aviso('Planilla reabierta.', 'exito'); });
    if (q('quitarPlanilla')) q('quitarPlanilla').onclick = async () => { if (await confirmar('Se borra esta planilla en preparación. Los días, horas extra y novedades de cada persona se quedan.', { si: 'Quitar planilla', peligro: true })) { await D.borrar('planillas', p.id).catch(falla); aviso('Planilla quitada.', 'exito'); } };
    q('boletas').onclick = () => imprimirBoletas(p, sp, P.marcadas.size ? lineasDe().filter(l => P.marcadas.has(l.id)) : lineasDe().filter(l => l.incluido !== false));
    q('excelPlanilla').onclick = () => excelPlanilla(p, sp);
    q('pdfPlanilla').onclick = () => window.RRHHPdf.vista(pdfPlanilla(p, sp));
    document.querySelectorAll('[data-detalle]').forEach(b => { b.onclick = () => abrirDetalle(p, sp, P.lineas.find(l => l.id === b.dataset.detalle)); });
    document.querySelectorAll('[data-boleta]').forEach(b => { b.onclick = () => verBoleta(p, sp, P.lineas.find(l => l.id === b.dataset.boleta)); });
    document.querySelectorAll('[data-marcar-l]').forEach(c => { c.onchange = () => { c.checked ? P.marcadas.add(c.dataset.marcarL) : P.marcadas.delete(c.dataset.marcarL); pintar(false); }; });
    if (q('marcarPl')) q('marcarPl').onchange = ev => { if (ev.target.checked) document.querySelectorAll('[data-marcar-l]').forEach(c => P.marcadas.add(c.dataset.marcarL)); else P.marcadas.clear(); pintar(false); };
    if (q('plCosto')) q('plCosto').ontoggle = () => { P.verCosto = q('plCosto').open; const sm = q('plCosto').querySelector('summary'); if (sm) sm.title = (P.verCosto ? 'Esconder' : 'Ver') + ' la cuota patronal, IRTRA, INTECAP y lo que se paga al IGSS'; };
    if (q('buscarPl')) q('buscarPl').oninput = () => { const b = q('buscarPl'), pos = b.selectionStart; P.q = b.value; pintar(false).then(() => { const x = q('buscarPl'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
    if (q('desmarcarPl')) q('desmarcarPl').onclick = () => { P.marcadas.clear(); pintar(false); };
    const masa = async inc => { const ids = [...P.marcadas]; try { for (const k of ids) await D.guardar('planilla_lineas', { id: k, empresa_id: p.empresa_id, incluido: inc }); aviso(inc ? 'Vuelven a estar en la planilla.' : 'Quedan fuera de esta planilla.', 'exito', 2500); } catch (e) { falla(e); } };
    if (q('excluirMarc')) q('excluirMarc').onclick = () => masa(false);
    if (q('incluirMarc')) q('incluirMarc').onclick = () => masa(true);
    if (q('boletasMarc')) q('boletasMarc').onclick = () => imprimirBoletas(p, sp, lineasDe().filter(l => P.marcadas.has(l.id)));
    document.querySelectorAll('[data-aviso-acc="agregarFaltan"]').forEach(b => { b.onclick = async () => {
      const ya = new Set(lineasDe().map(l => l.empleado_id));
      const faltan = S.empleados.filter(e => !ya.has(e.id) && grupoDe(e) === (p.grupo_id || 'principal') && contratadoEnRango(e, p.periodo, sp.a, sp.b));
      try { for (const e of faltan) await D.guardar('planilla_lineas', { empresa_id: S.eid, planilla_id: p.id, empleado_id: e.id, incluido: true }); aviso('Agregadas a la planilla.', 'exito', 2500); } catch (e) { falla(e); }
    }; });
  }

  function conMotivo(titulo, sub, si, obligatorio, accion) {
    ventana({ titulo, sub: esc(sub), ancho: 520, cuerpo: `<div class="rh-form rh-form-1">${campoHTML({ k: 'motivo', l: 'Motivo', tipo: 'area', req: obligatorio ? 1 : 0 }, '')}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: si, clase: 'm-btn-primario', accion: async v => { const m = v.cuerpo.querySelector('[name=motivo]').value.trim(); if (obligatorio && !m) { aviso('Escribe el motivo.', 'aviso'); return false; } await accion(m); } }] });
  }

  async function aprobar(p, sp) {
    const t = totales(p), av = avisosPlanilla(p, sp);
    ventana({
      titulo: 'Aprobar y cerrar', sub: esc(`${sp.nombre === 'Mes completo' ? '' : sp.nombre + ' de '}${nombrePer(p.periodo)}`), ancho: 560,
      cuerpo: `<dl class="rh-datos rh-resumen-aprobar"><div><dt>Personas</dt><dd>${t.personas}</dd></div><div><dt>Devengado</dt><dd class="m-cifra">${Q(t.devengado)}</dd></div><div><dt>Descuentos</dt><dd class="m-cifra">${Q(t.descuentos)}</dd></div><div><dt>Líquido a pagar</dt><dd class="m-cifra"><b>${Q(t.liquido)}</b></dd></div></dl>
        ${av.length ? `<p class="rh-nota-chica">${svg('aviso')}Tiene ${av.length === 1 ? 'un aviso' : av.length + ' avisos'}. Puedes aprobarla igual.</p>` : ''}
        <p class="rh-txt m-texto-suave">Al cerrarla se guardan las cifras de cada persona tal como están hoy; las boletas salen con ellas aunque después cambie el salario. Para corregirla hay que reabrirla con un motivo.</p>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Aprobar y cerrar', clase: 'm-btn-primario', ico: 'alta', accion: async () => {
        for (const l of P.lineas.filter(x => x.planilla_id === p.id)) {
          const e = empleadoDe(l), c = calcLinea({ ...p, estado: 'preparacion' }, l);
          await D.guardar('planilla_lineas', { id: l.id, empresa_id: p.empresa_id, calc: c, snap: e ? { nombre: nombreDe(e), codigo: e.codigo, dpi: e.dpi, afiliacion: e.afiliacion_igss || '', puesto: catNombre('puesto_id', e.puesto_id), departamento: catNombre('departamento_id', e.departamento_id), forma_pago: e.forma_pago, banco: e.banco || '', cuenta: e.cuenta || '' } : l.snap });
        }
        await D.guardar('planillas', { id: p.id, empresa_id: p.empresa_id, estado: 'cerrada', totales: t });
        aviso('Planilla aprobada y cerrada. Las boletas están listas.', 'exito', 5000);
      } }]
    });
  }

  function abrirDetalle(p, sp, l) {
    const e = empleadoDe(l);
    if (!e) { verBoleta(p, sp, l); return; }
    const cerrada = p.estado === 'cerrada';
    const editable = !cerrada && A.puedeTrabajar();
    const per = p.periodo, dm = diasDelMes(per);
    const dias = { ...diasDe(e, per) };
    let horas = horasDe(e, per), pincel = '1', pintando = false, cambio = false;
    const [a0, m0] = per.split('-').map(Number);
    const primero = (new Date(a0, m0 - 1, 1).getDay() + 6) % 7;
    const celda = d => {
      const c = codigoDia(e, per, d, dias), fuera = d < sp.a || d > sp.b, desc = esDescanso(e, per, d);
      return `<button type="button" class="rh-dia-c c-${c === '-' ? 'nc' : c}${fuera ? ' fuera' : ''}${desc ? ' desc' : ''}" data-dia="${d}" ${!editable || c === '-' ? 'disabled' : ''} title="${d} de ${MESES[m0 - 1]}: ${c === '-' ? 'no estaba contratado' : (CODIGOS.find(x => x[0] === c) || [])[1]}${desc ? ' · su día de descanso (se paga)' : ''}"><span>${d}</span><b>${c === '-' ? '·' : c}</b></button>`;
    };
    const calendario = () => `<div class="rh-cal-sem">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="rh-cal">${'<span></span>'.repeat(primero)}${Array.from({ length: dm }, (_, i) => celda(i + 1)).join('')}</div>`;
    const desglose = () => {
      const c = cerrada && l.calc ? l.calc : calcular(conSalario(e, per), per, sp, sp.liquida ? { dias, horas, anticipos: anticiposDe(e, per, p.grupo_id || 'principal') } : { dias });
      return `<table class="rh-desglose"><tbody>${c.ingresos.map(x => `<tr><td>${esc(x.t)}${x.noCot ? ' <small class="m-texto-suave">(no cotiza IGSS)</small>' : ''}</td><td class="m-cifra">${Q(x.m)}</td></tr>`).join('')}<tr class="sub"><td>Total ingresos</td><td class="m-cifra">${Q(c.devengado)}</td></tr>
        ${c.descuentos.map(x => `<tr class="neg"><td>${esc(x.t)}</td><td class="m-cifra">− ${Q(x.m)}</td></tr>`).join('')}${c.descuentos.length ? `<tr class="sub"><td>Total descuentos</td><td class="m-cifra">− ${Q(c.totalDesc)}</td></tr>` : ''}
        <tr class="tot"><td>Líquido a recibir</td><td class="m-cifra">${Q(c.liquido)}</td></tr></tbody></table>
        <p class="m-ayuda">${c.dias} ${c.dias === 1 ? 'día pagado' : 'días pagados'}${sp.liquida ? ` de ${dm}` : ` del ${sp.a} al ${sp.b}`}.${sp.liquida && c.afecto ? ` Base del IGSS: ${Q(c.afecto)}.` : ''}</p>`;
    };
    const v = ventana({
      titulo: nombreDe(e), sub: esc(`${sp.nombre === 'Mes completo' ? '' : sp.nombre + ' · '}${nombrePer(per)}${cerrada ? ' · cerrada' : ''}`), ancho: 900,
      cuerpo: `<div class="rh-detalle">
        <section><h3 class="m-seccion-titulo">Días de ${MESES[m0 - 1]}</h3>
          ${editable ? `<div class="rh-pinceles" role="radiogroup" aria-label="Qué pintar">${CODIGOS.map(([k, t]) => `<button type="button" class="m-chip rh-pincel c-${k}" data-pincel="${k}" aria-pressed="${k === pincel}" title="Pintar días como «${t}»"><b>${k}</b> ${t}</button>`).join('')}<button type="button" class="m-chip-accion" id="todoUno" title="Todos los días en 1">Todo en 1</button></div><p class="m-ayuda">Elige y toca o arrastra sobre los días. El descanso se paga aunque esté en 0; V (vacaciones) se paga al promedio de los últimos 3 meses si es mayor que el salario; S y L no se pagan.</p>` : ''}
          <div id="calDetalle">${calendario()}</div>
          ${sp.liquida ? `<div class="m-campo rh-he-campo"><label for="horasExtra">Horas extra del mes</label><input class="m-entrada m-num" id="horasExtra" inputmode="decimal" value="${horas || ''}" ${editable ? '' : 'disabled'} placeholder="0"><span class="m-ayuda">Hora = salario ÷ 30 ÷ ${HORAS[e.jornada] || 8} h (${esc(txtOp('jornada', e.jornada || 'diurna'))}) × 1.5${e.puesto_confianza ? ' · es puesto de confianza: no le tocan' : ''}</span></div>` : ''}
        </section>
        <section><h3 class="m-seccion-titulo">Detalle</h3><div id="desgloseDetalle">${desglose()}</div>
          ${editable && sp.liquida ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm" id="agregarNovDet" title="Anotar un bono, comisión, descuento, préstamo o anticipo de esta persona">${svg('mas')}<span>Bono o descuento</span></button>` : ''}
        </section>
      </div>`,
      botones: editable ? [{ txt: 'Cancelar' }, { txt: 'Ver boleta', ico: 'ojo', titulo: 'Ver la boleta con lo que está guardado', accion: () => { verBoleta(p, sp, l); return false; } }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        if (!cambio) return;
        await D.guardar('dias_mes', { id: e.id + '|' + per, empresa_id: e.empresa_id, empleado_id: e.id, periodo: per, grupo_id: grupoDe(e), dias, horas_extra: horas });
        aviso('Guardado.', 'exito', 2000);
        if (e.puesto_confianza && horas) aviso(`${esc(nombreDe(e))} es puesto de confianza y tiene horas extra.`, 'aviso', 6000);
      } }] : [{ txt: 'Ver boleta', ico: 'ojo', accion: () => { verBoleta(p, sp, l); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }]
    });
    if (!editable) return;
    const repintar = () => { v.cuerpo.querySelector('#calDetalle').innerHTML = calendario(); v.cuerpo.querySelector('#desgloseDetalle').innerHTML = desglose(); };
    const aplicar = d => { const actual = codigoDia(e, per, d, dias); if (actual === '-' || actual === pincel) return; if (pincel === '1') delete dias[d]; else dias[d] = pincel; cambio = true; const b = v.cuerpo.querySelector(`[data-dia="${d}"]`); if (b) b.outerHTML = celda(d); };
    const cal = v.cuerpo.querySelector('#calDetalle');
    cal.addEventListener('pointerdown', ev => { const b = ev.target.closest('[data-dia]'); if (!b || b.disabled) return; ev.preventDefault(); pintando = true; aplicar(Number(b.dataset.dia)); });
    cal.addEventListener('pointerover', ev => { if (!pintando) return; const b = ev.target.closest('[data-dia]'); if (b && !b.disabled) aplicar(Number(b.dataset.dia)); });
    cal.addEventListener('pointermove', ev => { if (!pintando || ev.pointerType === 'mouse') return; const el = document.elementFromPoint(ev.clientX, ev.clientY); const b = el && el.closest('[data-dia]'); if (b && !b.disabled) aplicar(Number(b.dataset.dia)); });
    const fin = () => { if (pintando) { pintando = false; v.cuerpo.querySelector('#desgloseDetalle').innerHTML = desglose(); } };
    window.addEventListener('pointerup', fin);
    v.alCerrar = () => window.removeEventListener('pointerup', fin);
    v.cuerpo.querySelectorAll('[data-pincel]').forEach(b => { b.onclick = () => { pincel = b.dataset.pincel; v.cuerpo.querySelectorAll('[data-pincel]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
    v.cuerpo.querySelector('#todoUno').onclick = () => { Object.keys(dias).forEach(k => delete dias[k]); cambio = true; repintar(); };
    const he = v.cuerpo.querySelector('#horasExtra');
    if (he) he.oninput = () => { const n = Number(he.value.replace(',', '.')); horas = isNaN(n) ? 0 : n; cambio = true; v.cuerpo.querySelector('#desgloseDetalle').innerHTML = desglose(); };
    const an = v.cuerpo.querySelector('#agregarNovDet');
    if (an) an.onclick = () => editarNovedad(null, e.id, () => { v.cuerpo.querySelector('#desgloseDetalle').innerHTML = desglose(); });
  }

  function boletaHTML(p, sp, l) {
    const e = empleadoDe(l);
    const c = calcLinea(p, l);
    if (!c) return '';
    const s = p.estado === 'cerrada' && l.snap ? l.snap : { nombre: nombreDe(e), codigo: e.codigo, dpi: e.dpi, afiliacion: e.afiliacion_igss || '', puesto: catNombre('puesto_id', e.puesto_id), departamento: catNombre('departamento_id', e.departamento_id), forma_pago: e.forma_pago, banco: e.banco || '', cuenta: e.cuenta || '' };
    const g = grupos().find(x => x.id === (p.grupo_id || 'principal')) || {};
    const periodoTxt = sp.liquida ? (sp.nombre === 'Mes completo' ? `Del 1 al ${sp.b} de ${MESES[Number(p.periodo.slice(5)) - 1]} de ${p.periodo.slice(0, 4)}` : `${sp.nombre}: liquidación de ${nombrePer(p.periodo).toLowerCase()}`) : `${sp.nombre}: del ${sp.a} al ${sp.b} de ${MESES[Number(p.periodo.slice(5)) - 1]} de ${p.periodo.slice(0, 4)}`;
    const pago = s.forma_pago === 'deposito' ? `Depósito ${esc(s.banco)} ${s.cuenta ? '· cuenta ' + esc(s.cuenta) : ''}` : esc(txtOp('forma_pago', s.forma_pago || 'efectivo'));
    return `<article class="rh-boleta">
      <header class="b-cabeza"><div class="b-emp"><b>${esc(S.emp.nombre)}</b><small>NIT ${esc(S.emp.nit || '—')}${S.emp.patronal_igss ? ' · Patronal IGSS ' + esc(S.emp.patronal_igss) : ''}</small><small>${esc(S.emp.direccion || '')}</small></div>
        <div class="b-tit"><span>Boleta de pago</span><small>${esc(periodoTxt)}</small>${g.titulo || (grupos().length > 1 && g.nombre) ? `<small>${esc(g.titulo || g.nombre)}</small>` : ''}</div></header>
      <div class="b-datos"><div><small>Nombre</small><b>${esc(s.nombre)}</b></div><div><small>Código</small><b>${esc(s.codigo || '—')}</b></div><div><small>DPI</small><b>${esc(s.dpi || '—')}</b></div><div><small>Puesto</small><b>${esc(s.puesto || '—')}</b></div><div><small>Días pagados</small><b>${c.dias}</b></div><div><small>Afiliación IGSS</small><b>${esc(s.afiliacion || '—')}</b></div></div>
      <div class="b-resumen"><div><small>Total ingresos</small><b>${Q(c.devengado)}</b></div><div><small>Total descuentos</small><b>${Q(c.totalDesc)}</b></div><div class="b-neto"><small>Líquido a recibir</small><b>${Q(c.liquido)}</b></div></div>
      <div class="b-cols"><table><thead><tr><th>Ingresos</th><th>Quetzales</th></tr></thead><tbody>${c.ingresos.map(x => `<tr><td>${esc(x.t)}</td><td>${Q(x.m)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total ingresos</td><td>${Q(c.devengado)}</td></tr></tfoot></table>
        <table><thead><tr><th>Descuentos</th><th>Quetzales</th></tr></thead><tbody>${c.descuentos.length ? c.descuentos.map(x => `<tr><td>${esc(x.t)}</td><td>${Q(x.m)}</td></tr>`).join('') : `<tr><td colspan="2" class="b-vacio">${sp.liquida ? 'Sin descuentos' : 'Sin descuentos: se hacen al liquidar el mes'}</td></tr>`}</tbody><tfoot><tr><td>Total descuentos</td><td>${Q(c.totalDesc)}</td></tr></tfoot></table></div>
      <p class="b-letras">Son: ${esc(letras(c.liquido))}. Forma de pago: ${pago}.</p>
      <p class="b-conf">Recibí conforme la cantidad anotada por mi trabajo en este período.</p>
      <div class="b-firmas"><span>Firma del trabajador</span><span>Por ${esc(S.emp.comercial || S.emp.nombre)}</span></div>
      <footer class="b-pie">${esc(C.nombre)} · ${esc(C.firma)}${p.estado !== 'cerrada' ? ' · Planilla sin cerrar: las cifras pueden cambiar' : ''}</footer>
    </article>`;
  }
  function verBoleta(p, sp, l) {
    const h = boletaHTML(p, sp, l);
    if (!h) { aviso('No se encontró a esa persona.', 'aviso'); return; }
    ventana({ titulo: 'Boleta de pago', ancho: 820, cuerpo: `<div class="rh-boleta-vista">${h}</div>`,
      botones: [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime esta boleta', accion: () => { imprimir([h]); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] });
  }
  function imprimirBoletas(p, sp, lineas) {
    const hs = lineas.map(l => boletaHTML(p, sp, l)).filter(Boolean);
    if (!hs.length) { aviso('No hay boletas que imprimir.', 'aviso'); return; }
    imprimir(hs);
  }
  function imprimir(htmls) {
    let c = document.getElementById('impresion');
    if (!c) { c = document.createElement('div'); c.id = 'impresion'; document.body.appendChild(c); }
    c.innerHTML = htmls.map((h, i) => (i % 2 === 0 ? '<section class="rh-hoja">' : '') + h + (i % 2 === 1 || i === htmls.length - 1 ? '</section>' : '<div class="rh-corte"></div>')).join('');
    document.documentElement.classList.add('rh-imprimiendo');
    const fin = () => { document.documentElement.classList.remove('rh-imprimiendo'); c.innerHTML = ''; window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    setTimeout(() => window.print(), 60);
  }

  async function excelPlanilla(p, sp) {
    try {
      const X = await A.cargarXLSX();
      const filas = P.lineas.filter(l => l.planilla_id === p.id && l.incluido !== false).map(l => ({ l, e: empleadoDe(l), c: calcLinea(p, l) })).filter(x => x.c).sort((a, b) => (a.e ? nombreDe(a.e) : a.l.snap.nombre).localeCompare(b.e ? nombreDe(b.e) : b.l.snap.nombre, 'es'));
      const hoja = filas.map((x, i) => {
        const s = x.e ? { nombre: nombreDe(x.e), codigo: x.e.codigo, dpi: x.e.dpi, afiliacion: x.e.afiliacion_igss } : x.l.snap;
        const otros = r2(x.c.ingresos.filter(y => y.nov).reduce((a, y) => a + y.m, 0));
        const nov = r2(x.c.descuentos.filter(y => !/^IGSS/.test(y.t)).reduce((a, y) => a + y.m, 0));
        return { 'No.': i + 1, 'Código': s.codigo || '', 'Nombre': s.nombre, 'DPI': s.dpi || '', 'Afiliación IGSS': s.afiliacion || '', 'Días': x.c.dias, 'Salario': sp.liquida ? x.c.salario : x.c.anticipo, 'Horas extra': x.c.horas || 0, 'Monto horas extra': x.c.extra || 0, 'Otros ingresos': otros, 'Afecto al IGSS': x.c.afecto || 0, 'Bonificación incentivo': x.c.bonif || 0, 'Total devengado': x.c.devengado, 'IGSS laboral': x.c.igss || 0, 'Otros descuentos y anticipos': nov, 'Total descuentos': x.c.totalDesc, 'Líquido': x.c.liquido };
      });
      const t = totales(p);
      hoja.push({ 'No.': '', 'Nombre': 'TOTALES', 'Total devengado': t.devengado, 'IGSS laboral': t.igss, 'Total descuentos': t.descuentos, 'Líquido': t.liquido, 'Bonificación incentivo': t.bonif, 'Afecto al IGSS': t.afecto });
      const ws = X.utils.json_to_sheet(hoja);
      ws['!cols'] = Object.keys(hoja[0] || {}).map(k => ({ wch: Math.max(9, k.length + 2) }));
      const wb = X.utils.book_new();
      X.utils.book_append_sheet(wb, ws, 'Planilla');
      const [a, m] = p.periodo.split('-').map(Number);
      X.writeFile(wb, `Planilla ${S.emp.comercial || S.emp.nombre} ${MESES[m - 1].slice(0, 3).replace(/^./, c => c.toUpperCase())}${String(a).slice(2)}${sp.clave === 'mes' ? '' : ' ' + sp.nombre}.xlsx`);
    } catch (e) { falla(e); }
  }

  function abrirGrupos() {
    let lista = ((S.emp.planillas || []).length ? S.emp.planillas : [{ id: 'principal', nombre: 'Planilla general', titulo: '', frecuencia: S.emp.frecuencia_pago || 'mensual' }]).map(g => ({ ...g }));
    const fila = (g, i) => `<div class="rh-grupo-fila" data-i="${i}">
      ${campoHTML({ k: 'gn' + i, l: 'Nombre' }, g.nombre).replace(`name="gn${i}"`, `name="gn${i}" data-campo="nombre"`)}
      ${campoHTML({ k: 'gt' + i, l: 'Título impreso', ph: 'Planilla de sueldos y salarios' }, g.titulo).replace(`name="gt${i}"`, `name="gt${i}" data-campo="titulo"`)}
      ${campoHTML({ k: 'gf' + i, l: 'Frecuencia', tipo: 'select', op: A.OP.frecuencia_pago }, g.frecuencia || 'mensual').replace(`name="gf${i}"`, `name="gf${i}" data-campo="frecuencia"`)}
      <button type="button" class="m-icono-btn" data-quitar-g="${i}" title="${i === 0 ? 'La primera planilla no se quita: ahí queda la gente sin planilla' : 'Quitar esta planilla; su gente pasa a la primera'}" aria-label="Quitar" ${lista.length < 2 || i === 0 ? 'disabled' : ''}>${svg('basura')}</button></div>`;
    const v = ventana({
      titulo: 'Planillas de la empresa', sub: 'Una empresa puede llevar varias (Granja y Administración, por ejemplo), cada una con su título y su frecuencia. En la ficha de cada persona se elige en cuál va.', ancho: 820,
      cuerpo: '<div id="listaGrupos"></div><button type="button" class="m-btn m-btn-secundario m-btn-sm" id="agregarGrupo" title="Agregar otra planilla">' + svg('mas') + '<span>Agregar planilla</span></button>',
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        leer();
        if (lista.some(g => !g.nombre.trim())) { aviso('Cada planilla lleva nombre.', 'aviso'); return false; }
        const nuevo = lista.length === 1 ? [] : lista.map(g => ({ id: g.id, nombre: g.nombre.trim(), titulo: g.titulo.trim(), frecuencia: g.frecuencia || 'mensual' }));
        const cambios = { id: S.emp.id, planillas: nuevo };
        if (lista.length === 1) cambios.frecuencia_pago = lista[0].frecuencia || 'mensual';
        await D.guardar('empresas', cambios);
        P.grupo = null; P.sub = null;
        aviso('Guardado.', 'exito', 2000);
      } }]
    });
    const leer = () => v.cuerpo.querySelectorAll('.rh-grupo-fila').forEach(f => { const g = lista[Number(f.dataset.i)]; f.querySelectorAll('[data-campo]').forEach(x => { g[x.dataset.campo] = x.value; }); });
    const pintarG = () => {
      v.cuerpo.querySelector('#listaGrupos').innerHTML = lista.map(fila).join('');
      v.cuerpo.querySelectorAll('[data-quitar-g]').forEach(b => { b.onclick = () => { leer(); lista.splice(Number(b.dataset.quitarG), 1); pintarG(); }; });
    };
    v.cuerpo.querySelector('#agregarGrupo').onclick = () => { leer(); lista.push({ id: 'g-' + Date.now().toString(36), nombre: '', titulo: '', frecuencia: S.emp.frecuencia_pago || 'mensual' }); pintarG(); };
    pintarG();
  }

  function pantallaNovedades() {
    const q = sinTildes(P.novQ);
    const todas = P.novedades.slice().sort((a, b) => (b.creado || '').localeCompare(a.creado || ''));
    const vis = todas.filter(n => {
      if (P.novVista === 'mes' && !vigente(n, P.periodo) && !(esCuotas(n) && formaDe(n) === 'directo' && saldoNov(n).saldo > 0)) return false;
      const e = S.empleados.find(x => x.id === n.empleado_id);
      return !q || sinTildes([e ? nombreDe(e) : '', n.concepto, (TIPOS_NOV[n.tipo] || [''])[0]].join(' ')).includes(q);
    });
    const liqCerrada = grupos().some(g => { const sp = subperiodos(g.frecuencia || 'mensual', P.periodo).find(s => s.liquida); const p = planillaDe(P.periodo, g.id, sp.clave); return p && p.estado === 'cerrada'; });
    luego(() => {
      enlazarMes('nm');
      document.getElementById('agregarNov').onclick = () => editarNovedad(null);
      document.querySelectorAll('[data-nov-vista]').forEach(b => { b.onclick = () => { P.novVista = b.dataset.novVista; pintar(false); }; });
      const bq = document.getElementById('buscarNov'); if (bq) bq.oninput = () => { P.novQ = bq.value; const pos = bq.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarNov'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      document.querySelectorAll('[data-lapiz-nov]').forEach(b => { b.onclick = () => editarNovedad(P.novedades.find(n => n.id === b.dataset.lapizNov)); });
      document.querySelectorAll('[data-abono-nov]').forEach(b => { b.onclick = () => abonarNovedad(P.novedades.find(n => n.id === b.dataset.abonoNov)); });
      document.querySelectorAll('[data-quitar-nov]').forEach(b => { b.onclick = async () => { const n = P.novedades.find(x => x.id === b.dataset.quitarNov); if (n && await confirmar(`Se quita «${esc(n.concepto || TIPOS_NOV[n.tipo][0])}». Las planillas cerradas no cambian.`, { si: 'Quitar', peligro: true })) { await D.borrar('novedades', n.id).catch(falla); aviso('Quitado.', 'exito', 2000); } }; });
    });
    const signo = n => (TIPOS_NOV[n.tipo] || [])[1] === 'ingreso' ? '+' : '−';
    return encabezado(esc(S.emp.nombre), 'Bonos y descuentos', 'Bonos, comisiones, descuentos, préstamos, retenciones de ISR y anticipos. La planilla los toma sola en el mes que les toca.', btn('agregarNov', 'Agregar', 'mas', 'm-btn-primario', 'Anotar un bono, descuento, préstamo, ISR o anticipo')) +
      `<div class="m-tarjeta rh-barra-planilla">${selectorMes('nm')}<div class="rh-chips"><button type="button" class="m-chip" data-nov-vista="mes" aria-pressed="${P.novVista === 'mes'}" title="Las que entran en ${esc(nombrePer(P.periodo).toLowerCase())}">Las de ${esc(MESES[Number(P.periodo.slice(5)) - 1])}</button><button type="button" class="m-chip" data-nov-vista="todas" aria-pressed="${P.novVista === 'todas'}" title="Todas las anotadas">Todas</button></div></div>
      ${liqCerrada ? `<div class="m-tarjeta rh-nota rh-nota-aviso">${svg('candado')}<span>La planilla de ${esc(nombrePer(P.periodo).toLowerCase())} ya está cerrada. Lo que anotes para este mes entra solo si el administrador la reabre.</span></div>` : ''}
      <div class="m-tarjeta rh-lista">
        ${todas.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarNov" type="search" placeholder="Buscar por persona o concepto" value="${esc(P.novQ)}" aria-label="Buscar"></div>` : ''}
        ${vis.length ? `<ul class="rh-filas rh-novedades">${vis.map(n => { const e = S.empleados.find(x => x.id === n.empleado_id); const tipo = TIPOS_NOV[n.tipo] || ['', '']; const c = cuotaEn(n, P.periodo), sd = esCuotas(n) ? saldoNov(n, formaDe(n) === 'planilla' ? P.periodo : null) : null; return `<li>
          <span class="m-avatar rh-avatar">${esc(iniciales(e ? nombreDe(e) : '?'))}</span>
          <span class="rh-fila-txt"><b>${esc(e ? nombreDe(e) : 'Persona quitada')}</b><small>${esc(n.concepto || tipo[0])} · ${esc(vigenciaTxt(n))}${c && P.novVista === 'mes' ? ` · cuota ${c.i} de ${c.de}` : ''}${sd ? ` · saldo ${Q(sd.saldo)} de ${Q(sd.total)}` : ''}${n.nota ? ' · ' + esc(n.nota) : ''}</small></span>
          <span class="m-estado ${tipo[1] === 'ingreso' ? 'aprobado' : tipo[1] === 'anticipo' ? 'en-proceso' : 'pendiente'}">${esc(tipo[0])}</span>
          <span class="rh-nov-monto m-cifra ${tipo[1] === 'ingreso' ? 'mas' : 'menos'}">${signo(n)} ${Q(esCuotas(n) ? (c ? c.m : cuotaBase(n)) : n.monto)}${tipo[1] === 'ingreso' ? `<small>${n.cotiza_igss === false ? 'no cotiza IGSS' : 'cotiza IGSS'}</small>` : ''}</span>
          <span class="rh-botones rh-botones-fila">${sd ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-abono-nov="${esc(n.id)}" title="Anotar un pago que hizo la persona y ver su saldo">${svg('mas')}Abono</button>` : ''}<button type="button" class="m-icono-btn" data-lapiz-nov="${esc(n.id)}" title="Cambiar" aria-label="Cambiar">${svg('lapiz')}</button><button type="button" class="m-icono-btn" data-quitar-nov="${esc(n.id)}" title="Quitar" aria-label="Quitar">${svg('basura')}</button></span>
        </li>`; }).join('')}</ul>` : `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>${P.novVista === 'mes' ? 'Nada para ' + esc(nombrePer(P.periodo).toLowerCase()) : 'Todavía no hay nada anotado'}</b><span>Anota bonos, descuentos, préstamos o anticipos con «Agregar».</span></div>`}
      </div>`;
  }

  function editarNovedad(n, empleadoFijo, despues) {
    const gente = S.empleados.filter(e => e.estado !== 'baja' || (n && n.empleado_id === e.id)).sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    const inicial = n ? S.empleados.find(e => e.id === n.empleado_id) : empleadoFijo ? S.empleados.find(e => e.id === empleadoFijo) : null;
    const val = n || { tipo: 'bono', modo: 'una', periodo: P.periodo, desde: P.periodo, cuotas: 3, cotiza_igss: true };
    const v = ventana({
      titulo: n ? 'Cambiar' : 'Bono, descuento o anticipo', sub: 'Entra solo en la planilla que liquida el mes.', ancho: 640,
      cuerpo: `<div class="rh-form">
        <div class="m-campo rh-ancho"><label for="novPersona">Persona <span class="rh-req">*</span></label>${window.RRHHBuscador.persona(empleadoFijo && inicial && !gente.includes(inicial) ? gente.concat(inicial) : gente, 'novPersona', inicial ? inicial.id : '', { apagado: !!empleadoFijo })}</div>
        ${campoHTML({ k: 'tipo', l: 'Tipo', tipo: 'select', op: Object.entries(TIPOS_NOV).map(([k, x]) => [k, x[0]]), req: 1 }, val.tipo)}
        ${campoHTML({ k: 'concepto', l: 'Concepto', ph: 'Ej. Comisión de octubre' }, val.concepto || '')}
        ${campoHTML({ k: 'monto', l: 'Monto', tipo: 'dinero', req: 1 }, esCuotas(val) ? '' : val.monto)}
        ${campoHTML({ k: 'modo', l: 'Cuándo', tipo: 'select', op: [['una', 'Solo un mes'], ['fija', 'Cada mes'], ['cuotas', 'En cuotas']] }, val.modo)}
        <div class="m-campo" data-si="una"><label for="novPeriodo">Mes</label><input class="m-entrada" id="novPeriodo" type="month" value="${esc(val.periodo || P.periodo)}"></div>
        <div class="m-campo" data-si="cuotas"><label for="novTotal">Total <span class="rh-req">*</span></label><input class="m-entrada m-num" id="novTotal" inputmode="decimal" autocomplete="off" value="${esc(esCuotas(val) ? totalNov(val).toFixed(2) : '')}" placeholder="0.00"></div>
        <div class="m-campo" data-si="cuotas"><label for="novForma">Forma de pago</label><select class="m-entrada" id="novForma">${Object.entries(FORMAS).map(([k, t]) => `<option value="${k}" ${k === formaDe(val) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
        <div class="m-campo" data-si="cuotas" data-forma="aguinaldo bono14"><label for="novAnio">Desde el año</label><input class="m-entrada m-num" id="novAnio" inputmode="numeric" value="${esc(/^\d{4}$/.test(String(val.desde || '')) ? val.desde : String(hoyPer()).slice(0, 4))}"></div>
        <div class="m-campo" data-si="fija cuotas" data-forma="planilla directo"><label for="novDesde">Desde</label><input class="m-entrada" id="novDesde" type="month" value="${esc(/^\d{4}-\d{2}$/.test(String(val.desde || '')) ? val.desde : P.periodo)}"></div>
        <div class="m-campo" data-si="fija"><label for="novHasta">Hasta</label><input class="m-entrada" id="novHasta" type="month" value="${esc(val.hasta || '')}"><span class="m-ayuda">Vacío: sin fin</span></div>
        <div class="m-campo" data-si="cuotas"><label for="novCuotas">Número de cuotas</label><input class="m-entrada m-num" id="novCuotas" inputmode="numeric" autocomplete="off" value="${esc(val.cuotas || 5)}"></div>
        <div class="m-campo" data-si="cuotas"><label for="novCuota">Cada cuota</label><input class="m-entrada m-num" id="novCuota" inputmode="decimal" autocomplete="off" value="${esc(esCuotas(val) ? cuotaBase(val).toFixed(2) : '')}" placeholder="Se calcula sola"><span class="m-ayuda">Si la cambia, se calcula cuántas cuotas salen</span></div>
        <div class="rh-ancho rh-cuota-res" data-si="cuotas" id="novCalc" aria-live="polite"></div>
        <div class="m-campo rh-campo-check" data-ingreso><label class="rh-check"><input type="checkbox" id="novCotiza" ${val.cotiza_igss !== false ? 'checked' : ''}><span>Cotiza al IGSS (forma parte del salario)</span></label></div>
        ${campoHTML({ k: 'nota', l: 'Nota', ancho: 1 }, val.nota || '')}
      </div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        const idP = v.cuerpo.querySelector('#novPersona').value;
        const e = empleadoFijo ? S.empleados.find(x => x.id === empleadoFijo) : gente.find(x => x.id === idP) || null;
        if (!e) { aviso('Elige a la persona de la lista.', 'aviso'); return false; }
        const f = leerForm(v.cuerpo, [{ k: 'tipo' }, { k: 'concepto' }, { k: 'monto', tipo: 'dinero' }, { k: 'modo' }, { k: 'nota' }]);
        const cu = f.modo === 'cuotas' ? leerCuotas() : null;
        if (cu && !(cu.total > 0)) { aviso('Escriba el total, mayor que cero.', 'aviso'); return false; }
        if (!cu && !(Number(f.monto) > 0)) { aviso('Escribe un monto mayor que cero.', 'aviso'); return false; }
        const fila = { ...(n || {}), ...f, empresa_id: S.eid, empleado_id: e.id, monto: cu ? cu.cuota : r2(f.monto), cotiza_igss: TIPOS_NOV[f.tipo][1] === 'ingreso' ? v.cuerpo.querySelector('#novCotiza').checked : undefined };
        if (cu) { fila.total = cu.total; fila.forma = cu.forma; fila.abonos = (n && n.abonos) || []; } else { fila.total = ''; fila.forma = ''; }
        if (!fila.concepto) fila.concepto = TIPOS_NOV[f.tipo][0];
        fila.periodo = f.modo === 'una' ? v.cuerpo.querySelector('#novPeriodo').value : '';
        fila.desde = f.modo === 'una' ? '' : cu && (cu.forma === 'aguinaldo' || cu.forma === 'bono14') ? cu.anio : v.cuerpo.querySelector('#novDesde').value;
        fila.hasta = f.modo === 'fija' ? v.cuerpo.querySelector('#novHasta').value : '';
        fila.cuotas = cu ? cu.k : '';
        if ((f.modo === 'una' && !fila.periodo) || (f.modo !== 'una' && !fila.desde)) { aviso('Elige el mes.', 'aviso'); return false; }
        if (fila.hasta && fila.hasta < fila.desde) { aviso('«Hasta» es antes de «Desde».', 'aviso'); return false; }
        const leyes = cu ? avisosLey(fila, e) : [];
        const guardada = await D.guardar('novedades', fila);
        const i = P.novedades.findIndex(x => x.id === guardada.id);
        if (i >= 0) P.novedades[i] = guardada; else P.novedades.push(guardada);
        if (leyes.length) aviso('Guardado. Ojo: ' + leyes.join(' '), 'aviso', 9000); else aviso('Guardado.', 'exito', 2000);
        if (despues) despues();
      } }]
    });
    const q = sel => v.cuerpo.querySelector(sel);
    const numero = x => { const t = String(x == null ? '' : x).replace(/[^\d.]/g, ''); return t ? Number(t) : 0; };
    const campoMonto = q('#c_monto') && q('#c_monto').closest('.m-campo');
    if (campoMonto) campoMonto.dataset.si = 'una fija';
    function leerCuotas() {
      const total = r2(numero(q('#novTotal').value)), k = Math.max(1, parseInt(q('#novCuotas').value, 10) || 1), forma = q('#novForma').value;
      const anio = String(parseInt(q('#novAnio').value, 10) || hoyPer().slice(0, 4));
      return { total, k, forma, anio, cuota: r2(total / k), desde: forma === 'aguinaldo' || forma === 'bono14' ? anio : q('#novDesde').value };
    }
    const personaSel = () => empleadoFijo ? S.empleados.find(x => x.id === empleadoFijo) : gente.find(x => x.id === q('#novPersona').value) || null;
    function resumenCuotas() {
      const box = q('#novCalc'); if (!box) return;
      if (q('[name=modo]').value !== 'cuotas') { box.innerHTML = ''; return; }
      const c = leerCuotas(), tipo = q('[name=tipo]').value;
      if (!(c.total > 0)) { box.innerHTML = '<p class="m-ayuda">Escriba el total y el número de cuotas; la cuota sale sola.</p>'; return; }
      const prueba = { tipo, modo: 'cuotas', total: c.total, cuotas: c.k, forma: c.forma, desde: c.desde, abonos: (n && n.abonos) || [] };
      const cal = calendario(prueba), ult = cal[cal.length - 1];
      const fin = c.forma === 'aguinaldo' || c.forma === 'bono14' ? `${c.forma === 'aguinaldo' ? 'aguinaldo' : 'Bono 14'} ${cal[0].clave}${cal.length > 1 ? ' a ' + ult.clave : ''}` : c.desde ? `${perCorto(cal[0].clave)} a ${perCorto(ult.clave)}` : '';
      const ley = avisosLey(prueba, personaSel());
      box.innerHTML = `<div class="rh-cuota-caja"><b class="m-cifra">${c.k} ${c.k === 1 ? 'cuota' : 'cuotas'} de ${Q(cal[0].m || c.cuota)}</b><small>${ult && cal.length > 1 && ult.m !== cal[0].m ? `La última es de ${Q(ult.m)} para que dé ${Q(c.total)} exactos. ` : `Total ${Q(c.total)}. `}${c.forma === 'directo' ? 'La persona paga aparte; anote sus abonos y el sistema lleva el saldo.' : fin ? `Se descuenta ${c.forma === 'planilla' ? 'en la planilla' : 'del'} ${fin}.` : ''}${tipo === 'anticipo' ? ' Sin intereses.' : ''}</small></div>${ley.map(t => `<p class="rh-nota-chica">${svg('aviso')}<span>${esc(t)}</span></p>`).join('')}`;
    }
    const recalcCuota = () => { const c = leerCuotas(); if (c.total > 0) q('#novCuota').value = c.cuota.toFixed(2); resumenCuotas(); };
    const recalcCuotas = () => { const c = leerCuotas(), cuota = numero(q('#novCuota').value); if (c.total > 0 && cuota > 0) q('#novCuotas').value = Math.max(1, Math.ceil(r2(c.total / cuota) - 0.0001)); resumenCuotas(); };
    q('#novTotal').addEventListener('input', recalcCuota);
    q('#novCuotas').addEventListener('input', recalcCuota);
    q('#novCuota').addEventListener('input', recalcCuotas);
    ['#novDesde', '#novAnio'].forEach(x => q(x).addEventListener('input', resumenCuotas));
    q('#novPersona').addEventListener('change', resumenCuotas);
    const mostrar = () => {
      const modo = q('[name=modo]').value, tipo = q('[name=tipo]').value, forma = q('#novForma').value;
      v.cuerpo.querySelectorAll('[data-si]').forEach(x => { x.hidden = !x.dataset.si.split(' ').includes(modo) || (modo === 'cuotas' && !!x.dataset.forma && !x.dataset.forma.split(' ').includes(forma)); });
      q('[data-ingreso]').hidden = (TIPOS_NOV[tipo] || [])[1] !== 'ingreso';
      resumenCuotas();
    };
    q('[name=modo]').onchange = mostrar;
    q('#novForma').addEventListener('change', mostrar);
    q('[name=tipo]').onchange = () => { const t = q('[name=tipo]').value; if (t === 'prestamo') q('[name=modo]').value = 'cuotas'; if (t === 'isr') q('[name=modo]').value = 'fija'; mostrar(); };
    mostrar();
  }

  function avisosLey(n, e) {
    const out = [], k = nCuotas(n), f = formaDe(n);
    if ((n.tipo === 'anticipo' || n.tipo === 'descuento') && k < 5 && f !== 'directo') out.push('Art. 99 del Código de Trabajo: lo que se debe por anticipos, pagos de más o daños se descuenta en mínimo cinco pagos, salvo que la persona pida pagar en menos. Si lo pidió, anótelo en la nota.');
    if (n.tipo === 'prestamo' && f === 'planilla' && e) {
      const sal = salarioEn(e, /^\d{4}-\d{2}$/.test(String(n.desde || '')) ? n.desde : hoyPer()), cuota = cuotaBase(n);
      const AS = window.RRHHAsistente, min = AS && AS.minimoDe ? AS.minimoDe(/^\d{4}-\d{2}$/.test(String(n.desde || '')) ? n.desde : hoyPer()).m : 0;
      if (sal > 0 && min && sal <= min) out.push(`Gana el salario mínimo (${Q(min)}), que el art. 96 del Código de Trabajo declara inembargable; por el art. 99, los préstamos solo se descuentan de la parte embargable del salario.`);
      else if (sal > 0 && cuota > r2(sal * 0.35)) out.push(`La cuota pasa del 35 % de su salario (${Q(r2(sal * 0.35))}). Por el art. 99 del Código de Trabajo, los préstamos solo se descuentan de la parte embargable del salario (art. 96).`);
    }
    return out;
  }

  function abonarNovedad(n) {
    const e = S.empleados.find(x => x.id === n.empleado_id);
    const sd = saldoNov(n, formaDe(n) === 'planilla' ? P.periodo : null), ab = abonosDe(n);
    const hoy = A.hoyISO();
    const v = ventana({
      titulo: 'Anotar un abono', sub: `${esc(e ? nombreDe(e) : 'Persona quitada')} · ${esc(n.concepto || TIPOS_NOV[n.tipo][0])}`, ancho: 540,
      cuerpo: `<div class="rh-cuota-saldo"><span><small>Total</small><b class="m-cifra">${Q(sd.total)}</b></span><span><small>${formaDe(n) === 'planilla' ? 'Descontado a ' + esc(perCorto(P.periodo)) : 'Descontado'}</small><b class="m-cifra">${Q(sd.descontado)}</b></span><span><small>Abonado</small><b class="m-cifra">${Q(sd.abonado)}</b></span><span><small>Saldo</small><b class="m-cifra">${Q(sd.saldo)}</b></span></div>
        ${ab.length ? `<ul class="rh-filas rh-abonos">${ab.map(a => `<li><span class="rh-fila-txt"><b>${esc(fecha(a.fecha))}</b><small>${esc(a.nota || 'Abono')}${a.por ? ' · ' + esc(a.por) : ''}</small></span><b class="m-cifra">${Q(a.monto)}</b><button type="button" class="m-icono-btn" data-quitar-abono="${esc(a.id)}" title="Quitar este abono" aria-label="Quitar este abono">${svg('basura')}</button></li>`).join('')}</ul>` : ''}
        <div class="rh-form">
          <div class="m-campo"><label for="abFecha">Fecha</label><input class="m-entrada" id="abFecha" type="date" value="${esc(hoy)}"></div>
          <div class="m-campo"><label for="abMonto">Monto</label><input class="m-entrada m-num" id="abMonto" inputmode="decimal" autocomplete="off" value="${sd.saldo > 0 ? Math.min(sd.saldo, cuotaBase(n)).toFixed(2) : ''}"></div>
          <div class="m-campo rh-ancho"><label for="abNota">Nota</label><input class="m-entrada" id="abNota" placeholder="Ej. Pagó en efectivo, recibo 0045"></div>
        </div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Anotar abono', clase: 'm-btn-primario', accion: async () => {
        const m = r2(Number(String(v.cuerpo.querySelector('#abMonto').value).replace(/[^\d.]/g, '')) || 0), f = v.cuerpo.querySelector('#abFecha').value;
        if (!(m > 0)) { aviso('Escriba un monto mayor que cero.', 'aviso'); return false; }
        if (!f) { aviso('Escriba la fecha del abono.', 'aviso'); return false; }
        const nuevo = { id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), fecha: f, monto: m, nota: v.cuerpo.querySelector('#abNota').value.trim(), por: (S.yo && (S.yo.nombre || S.yo.correo)) || '', cuando: new Date().toISOString() };
        const g = await D.guardar('novedades', { ...n, abonos: (n.abonos || []).concat(nuevo) });
        const i = P.novedades.findIndex(x => x.id === g.id); if (i >= 0) P.novedades[i] = g;
        const rest = saldoNov(g, formaDe(g) === 'planilla' ? P.periodo : null).saldo;
        aviso(m > sd.saldo + 0.004 ? `Anotado. El abono pasa el saldo por ${Q(r2(m - sd.saldo))}; revise si hay que devolver algo.` : rest > 0 ? `Anotado. Queda un saldo de ${Q(rest)}.` : 'Anotado. Ya quedó pagado.', m > sd.saldo + 0.004 ? 'aviso' : 'exito', 6000);
        pintar(false);
      } }]
    });
    v.cuerpo.querySelectorAll('[data-quitar-abono]').forEach(b => { b.onclick = async () => {
      if (!(await confirmar('Se quita este abono y el saldo sube otra vez.', { si: 'Quitar', peligro: true }))) return;
      const g = await D.guardar('novedades', { ...n, abonos: (n.abonos || []).filter(a => a.id !== b.dataset.quitarAbono) });
      const i = P.novedades.findIndex(x => x.id === g.id); if (i >= 0) P.novedades[i] = g;
      v.cerrar(); aviso('Abono quitado.', 'exito', 2000); pintar(false);
    }; });
  }

  A.EXT.cargar.push(cargar);
  A.EXT.menu.push(
    { sec: 'planilla', ico: 'planilla', txt: 'Planilla del período', puede: () => A.puedeTrabajar() },
    { sec: 'novedades', ico: 'novedad', txt: 'Bonos y descuentos', puede: () => A.puedeTrabajar(), cuenta: () => P.novedades.filter(n => vigente(n, P.periodo || hoyPer())).length }
  );
  A.EXT.pantallas.planilla = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaPlanilla() };
  A.EXT.pantallas.novedades = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaNovedades() };
  window.RRHHCalculo = { cambiosSalario, salarioSegun, calcular, subperiodos, letras, vigente, r2, P, TASAS, ESTADOS, hoyPer, diasDelMes, mover, nombrePer, perCorto, iso, grupos, grupoDe, contratado, empleadoDe, salarioEn, cerradaDelMes, devengadoMes, promedio, mesCompleto, imprimir, conMotivo, cuotaNum, cuotaEn, cuotaPrest, saldoNov, totalNov, cuotaBase, formaDe, FORMAS, selectorMes, enlazarMes, codigoDia, calcLinea, planillaDe, TIPOS_NOV, boletaHTML, firmasDe };
})();
