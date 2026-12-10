(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, svg, esc, Q, MESES, hoyISO, fecha, diasHasta, iniciales, nombreDe, catNombre, aviso, falla, ventana, encabezado, btn, luego, ir, puedeTrabajar, esJefe, txtOp } = A;
  const I = { eid: null, anio: null, tabla: false, felic: [] };
  const T = () => window.RRHHTiempo, PO = () => window.RRHHPortal, PR = () => window.RRHHPrestaciones;
  const veCosto = () => puedeTrabajar();
  const veTablero = () => puedeTrabajar() || esJefe();
  const r2 = K.r2;
  const ahora = () => new Date().toISOString();
  const pad = n => String(n).padStart(2, '0');
  const finMes = (y, m) => `${y}-${pad(m)}-${pad(new Date(y, m, 0).getDate())}`;
  const bisiesto = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
  const pctTxt = n => (Math.round(n * 10) / 10).toLocaleString('es-GT', { maximumFractionDigits: 1 }) + ' %';
  const nombreCorto = e => (e.primer_nombre || nombreDe(e).split(' ')[0] || '').trim();
  const eidURL = () => encodeURIComponent(S.eid);
  const MES = m => MESES[m - 1].charAt(0).toUpperCase() + MESES[m - 1].slice(1);

  function ocasiones() {
    const y = Number(hoyISO().slice(0, 4));
    const out = [];
    S.empleados.filter(e => e.estado !== 'baja').forEach(e => {
      const agregar = (tipo, base) => {
        const md = base.slice(5, 10);
        for (const yy of [y - 1, y, y + 1]) {
          const f = md === '02-29' && !bisiesto(yy) ? `${yy}-02-28` : `${yy}-${md}`;
          const n = diasHasta(f);
          if (n < -7 || n > 30) continue;
          const anos = yy - Number(base.slice(0, 4));
          if (tipo === 'aniversario' && anos < 1) continue;
          out.push({ e, tipo, fecha: f, n, anos, id: `${e.id}|${tipo}|${yy}` });
        }
      };
      if (e.fecha_nacimiento) agregar('cumple', e.fecha_nacimiento);
      const ia = A.inicioAntiguedad(e) || e.fecha_ingreso;
      if (ia) agregar('aniversario', ia);
    });
    return out.sort((a, b) => (a.n < 0) - (b.n < 0) || (a.n < 0 ? b.n - a.n : a.n - b.n));
  }
  const cuandoTxt = n => n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n === -1 ? 'Ayer' : n > 0 ? `En ${n} días` : `Hace ${-n} días`;
  const motivoTxt = o => o.tipo === 'cumple' ? 'Cumpleaños' : `${o.anos} ${o.anos === 1 ? 'año' : 'años'} en la empresa`;
  const CANALES = { whatsapp: 'WhatsApp', correo: 'correo', portal: 'su portal', tarjeta: 'tarjeta impresa' };

  function tarjetaFechas() {
    const lista = ocasiones();
    const vis = lista.slice(0, 10);
    return `<div class="m-tarjeta rh-fechas"><h2 class="m-seccion-titulo">Cumpleaños y aniversarios</h2><p class="m-texto-suave rh-fechas-sub">De la semana pasada a los próximos 30 días.</p>${vis.length ? `<ul class="rh-filas">${vis.map(o => {
      const f = I.felic.find(x => x.id === o.id);
      const hecho = f && (f.canales || []).length;
      return `<li class="rh-fecha-fila${o.n === 0 ? ' hoy' : ''}">
        <button type="button" class="rh-fila-btn" data-emp="${esc(o.e.id)}" title="Abrir la ficha de ${esc(nombreDe(o.e))}"><span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(o.e)))}</span><span class="rh-fila-txt"><b>${esc(nombreDe(o.e))}</b><small><span class="rh-fecha-ico" aria-hidden="true">${svg(o.tipo === 'cumple' ? 'pastel' : 'estrella')}</span>${esc(motivoTxt(o))} · ${esc(fecha(o.fecha))}</small></span></button>
        <span class="rh-fecha-der"><span class="m-estado ${o.n === 0 ? 'aprobado' : o.n > 0 ? 'en-proceso' : 'pendiente'}">${cuandoTxt(o.n)}</span>
        <button type="button" class="m-btn m-btn-sm ${hecho ? 'm-btn-fantasma' : 'm-btn-secundario'}" data-felicitar="${esc(o.id)}" title="${hecho ? esc('Ya se felicitó por ' + f.canales.map(c => CANALES[c]).join(', ') + '. Toque para felicitar otra vez') : esc('Felicitar a ' + nombreCorto(o.e) + ' por WhatsApp, correo, su portal o con una tarjeta')}">${svg(hecho ? 'alta' : 'regalo')}<span>${hecho ? 'Felicitado' : 'Felicitar'}</span></button></span>
      </li>`;
    }).join('')}</ul>${lista.length > vis.length ? `<p class="m-ayuda">Y ${lista.length - vis.length} más en estos días.</p>` : ''}` : '<p class="m-texto-suave">Nadie cumple años ni aniversario en estos días.</p>'}</div>`;
  }

  function cola() {
    const items = [];
    const ausP = ((T() && T().X.aus) || []).filter(x => x.estado === 'pendiente');
    if (ausP.length) items.push({ n: ausP.length, txt: ausP.length === 1 ? 'Vacación o permiso por aprobar' : 'Vacaciones y permisos por aprobar', ir: 'vacaciones', ico: 'calendario' });
    if (puedeTrabajar()) {
      const sols = ((PO() && PO().X.solsAdm) || []).filter(x => x.estado === 'pendiente');
      const datos = sols.filter(x => x.tipo === 'datos').length, otras = sols.length - datos;
      if (otras) items.push({ n: otras, txt: otras === 1 ? 'Constancia pedida en el portal' : 'Constancias pedidas en el portal', ir: 'portal', ico: 'documento' });
      if (datos) items.push({ n: datos, txt: datos === 1 ? 'Cambio de datos por revisar' : 'Cambios de datos por revisar', ir: 'portal', ico: 'personas' });
      const sinLiq = PR() && PR().porLiquidar ? PR().porLiquidar().filter(x => !x.r || x.r.estado !== 'cerrada').length : 0;
      if (sinLiq) items.push({ n: sinLiq, txt: sinLiq === 1 ? 'Liquidación sin aprobar' : 'Liquidaciones sin aprobar', ir: 'liquidaciones', ico: 'documento' });
      const AS = window.RRHHAsistente;
      if (AS) { const n = AS.pendientes(); if (n) items.push({ n, txt: n === 1 ? 'Cosa por revisar antes del cierre' : 'Cosas por revisar antes del cierre', ir: 'asistente', ico: 'asistente' }); const b = AS.Z.borradores.filter(x => x.estado === 'borrador').length; if (b) items.push({ n: b, txt: b === 1 ? 'Borrador del asistente por aprobar' : 'Borradores del asistente por aprobar', ir: 'asistente', ico: 'asistente', tab: 'borradores' }); }
    }
    A.EXT.cola.forEach(f => { try { items.push(...f()); } catch (err) { falla(err); } });
    return items;
  }
  function tarjetaCola() {
    if (!veTablero()) return '';
    const items = cola();
    return `<div class="m-tarjeta rh-cola"><h2 class="m-seccion-titulo">En cola</h2>${items.length ? `<ul class="rh-filas">${items.map(x => `<li><button type="button" class="rh-fila-btn" data-cola="${esc(x.ir)}"${x.tab ? ` data-cola-tab="${esc(x.tab)}"` : ''} title="Abrir ${esc(x.txt.toLowerCase())}"><span class="rh-cola-n m-cifra">${x.n}</span><span class="rh-fila-txt"><b>${esc(x.txt)}</b></span><span class="rh-fila-der">${svg('derecha')}</span></button></li>`).join('')}</ul>` : '<p class="m-texto-suave">No hay nada esperando su respuesta.</p>'}</div>`;
  }

  function textoBase(o) {
    const emp = S.emp.comercial || S.emp.nombre;
    if (o.tipo === 'cumple') return o.n < 0 ? `¡Feliz cumpleaños, ${nombreCorto(o.e)}! Un poco tarde, pero con mucho cariño de parte de todos en ${emp}. Que este nuevo año le traiga muchas cosas buenas.` : `¡Feliz cumpleaños, ${nombreCorto(o.e)}! De parte de todos en ${emp}, le deseamos un día muy bonito junto a los suyos. Gracias por ser parte del equipo.`;
    return `¡Felicidades, ${nombreCorto(o.e)}! ${o.n === 0 ? 'Hoy cumple' : o.n < 0 ? 'Cumplió' : 'Cumple'} ${o.anos} ${o.anos === 1 ? 'año' : 'años'} con nosotros en ${emp}. Gracias por su trabajo y su compromiso de cada día.`;
  }
  async function anotar(o, canal, texto) {
    const antes = I.felic.find(x => x.id === o.id);
    const canales = [...new Set([...((antes && antes.canales) || []), canal])];
    const fila = { id: o.id, empresa_id: S.eid, empleado_id: o.e.id, tipo: o.tipo, fecha: o.fecha, anos: o.anos, texto, canales, ultimo: ahora() };
    if (!antes) fila.creado = ahora();
    if (canal === 'portal') { fila.portal = true; fila.portal_desde = o.fecha > hoyISO() ? o.fecha : hoyISO(); }
    const g = await D.guardar('felicitaciones', fila);
    I.felic = I.felic.filter(x => x.id !== o.id).concat(g);
    A.pintar(false);
  }
  function felicitar(id) {
    const o = ocasiones().find(x => x.id === id);
    if (!o) return;
    const f = I.felic.find(x => x.id === id);
    const tel = String(o.e.telefono || '').replace(/\D/g, '');
    const acceso = PO() && PO().X.accesos ? PO().X.accesos.find(x => x.empleado_id === o.e.id && x.activo) : null;
    const opcion = (k, ico, t, sub) => `<button type="button" class="rh-felic-op" data-canal="${k}" title="${esc(sub)}">${svg(ico)}<span><b>${t}</b><small>${esc(sub)}</small></span>${f && (f.canales || []).includes(k) ? `<span class="m-estado aprobado">Hecho</span>` : ''}</button>`;
    const v = ventana({
      titulo: 'Felicitar a ' + nombreCorto(o.e), sub: esc(`${motivoTxt(o)} · ${fecha(o.fecha)} · ${cuandoTxt(o.n).toLowerCase()}`), ancho: 620,
      cuerpo: `<div class="rh-form"><div class="m-campo rh-ancho"><label for="felTexto">Mensaje</label><textarea class="m-entrada" id="felTexto" rows="4">${esc((f && f.texto) || textoBase(o))}</textarea><span class="m-ayuda">Puede cambiarlo antes de mandarlo. Nada se manda solo.</span></div></div>
        <div class="rh-felic-ops">
          ${opcion('whatsapp', 'telefono', 'WhatsApp', tel ? `Abre WhatsApp con ${o.e.telefono} y el mensaje listo` : 'No tiene teléfono en su ficha')}
          ${opcion('correo', 'correo', 'Correo', o.e.correo ? `Abre su correo con ${o.e.correo} y el mensaje listo` : 'No tiene correo en su ficha')}
          ${opcion('portal', 'portal', 'Aviso en su portal', (PO() && PO().X.accesos && !acceso ? 'Todavía no tiene acceso al portal: lo verá cuando se lo den. ' : '') + (o.n > 0 ? `Le sale desde el ${fecha(o.fecha)}, por una semana` : 'Le sale al entrar a su portal, por una semana'))}
          ${opcion('tarjeta', 'imprimir', 'Tarjeta para imprimir', 'Con la marca de la empresa, para imprimir o guardar en PDF')}
        </div>`,
      botones: [{ txt: 'Cerrar', titulo: 'Cierra la ventana' }]
    });
    v.cuerpo.querySelectorAll('[data-canal]').forEach(b => { b.onclick = async () => {
      const texto = v.cuerpo.querySelector('#felTexto').value.trim();
      if (!texto) { aviso('Escriba el mensaje.', 'aviso'); return; }
      const k = b.dataset.canal;
      try {
        if (k === 'whatsapp') {
          if (!tel) { aviso(`${esc(nombreCorto(o.e))} no tiene teléfono en su ficha. Agréguelo y vuelva a intentar.`, 'aviso', 6000); return; }
          window.open('https://wa.me/' + (tel.length === 8 ? '502' + tel : tel) + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
        } else if (k === 'correo') {
          if (!o.e.correo) { aviso(`${esc(nombreCorto(o.e))} no tiene correo en su ficha. Agréguelo y vuelva a intentar.`, 'aviso', 6000); return; }
          const a = document.createElement('a');
          a.href = `mailto:${encodeURIComponent(o.e.correo)}?subject=${encodeURIComponent(o.tipo === 'cumple' ? '¡Feliz cumpleaños!' : '¡Feliz aniversario!')}&body=${encodeURIComponent(texto)}`;
          a.click();
        } else if (k === 'tarjeta') await imprimirTarjeta(o, texto);
        await anotar(o, k, texto);
        if (k === 'portal') aviso(o.n > 0 ? `Listo: ${esc(nombreCorto(o.e))} verá la felicitación en su portal desde el ${esc(fecha(o.fecha))}.` : `Listo: ${esc(nombreCorto(o.e))} verá la felicitación al entrar a su portal.`, 'exito');
        const est = b.querySelector('.m-estado');
        if (!est) b.insertAdjacentHTML('beforeend', '<span class="m-estado aprobado">Hecho</span>');
      } catch (err) { falla(err); }
    }; });
  }

  async function logoEmpresa() {
    if (!S.emp.logo_archivo_id) return '';
    try { const a = await D.verArchivo(S.emp.logo_archivo_id); return a && /^image\//.test(a.tipo) ? a.url : ''; } catch (e) { return ''; }
  }
  async function imprimirTarjeta(o, texto) {
    const logo = await logoEmpresa();
    const emp = S.emp.comercial || S.emp.nombre;
    let c = document.getElementById('impresion');
    if (!c) { c = document.createElement('div'); c.id = 'impresion'; document.body.appendChild(c); }
    c.innerHTML = `<section class="rh-tarjeta-hoja"><article class="rh-tarjeta-fel">
      <div class="tf-marca">${logo ? `<img src="${esc(logo)}" alt="${esc(emp)}">` : `<b>${esc(emp)}</b>`}</div>
      <div class="tf-adorno" aria-hidden="true"></div>
      <h1>${o.tipo === 'cumple' ? '¡Feliz cumpleaños!' : '¡Feliz aniversario!'}</h1>
      <p class="tf-nombre">${esc(nombreDe(o.e))}</p>
      ${o.tipo === 'aniversario' ? `<p class="tf-anos">${o.anos} ${o.anos === 1 ? 'año' : 'años'} con nosotros</p>` : ''}
      <p class="tf-texto">${esc(texto)}</p>
      <p class="tf-firma">${esc(S.emp.ciudad_documentos || '')}${S.emp.ciudad_documentos ? ', ' : ''}${esc(A.fechaLarga(o.fecha))}<br><b>${esc(emp)}</b></p>
    </article></section>`;
    document.documentElement.classList.add('rh-imprimiendo');
    const fin = () => { document.documentElement.classList.remove('rh-imprimiendo'); c.innerHTML = ''; if (logo) URL.revokeObjectURL(logo); window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    await new Promise(ok => setTimeout(ok, 150));
    window.print();
  }

  function enlazarInicio() {
    A.EXT.inicioEnlazar = () => {
      document.querySelectorAll('[data-felicitar]').forEach(b => { b.onclick = ev => { ev.stopPropagation(); felicitar(b.dataset.felicitar); }; });
      document.querySelectorAll('[data-cola]').forEach(b => { b.onclick = () => { if (b.dataset.colaTab && window.RRHHAsistente) window.RRHHAsistente.Z.tab = b.dataset.colaTab; else if (b.dataset.cola === 'asistente' && window.RRHHAsistente) window.RRHHAsistente.Z.tab = 'revision'; ir(`#/e/${eidURL()}/${b.dataset.cola}`); }; });
    };
  }

  const enPlantilla = (e, f) => A.contratadoEl(e, f);
  function anioDatos(y) {
    const hoy = hoyISO();
    const emps = S.empleados;
    const meses = [];
    for (let m = 1; m <= 12; m++) {
      const ini = `${y}-${pad(m)}-01`, fin = finMes(y, m);
      if (ini > hoy) { meses.push({ m, futuro: true }); continue; }
      const corte = fin > hoy ? hoy : fin;
      const altas = emps.filter(e => A.periodosDe(e).some(p => p.inicio >= ini && p.inicio <= fin));
      const bajas = emps.flatMap(e => A.periodosDe(e).filter(p => p.fin && p.fin >= ini && p.fin <= fin).map(p => ({ ...e, fecha_baja: p.fin, tipo_baja: p.motivo || e.tipo_baja, motivo_baja: p.nota || e.motivo_baja })));
      meses.push({ m, per: `${y}-${pad(m)}`, ini, fin, corte, plantilla: emps.filter(e => enPlantilla(e, corte)).length, altas, bajas });
    }
    const conDato = meses.filter(x => !x.futuro);
    const prom = conDato.length ? conDato.reduce((a, x) => a + x.plantilla, 0) / conDato.length : 0;
    const bajas = conDato.flatMap(x => x.bajas), altas = conDato.flatMap(x => x.altas);
    const corte = `${y}-12-31` > hoy ? hoy : `${y}-12-31`;
    return { y, meses, conDato, prom, bajas, altas, rotacion: pct(bajas.length, prom), corte, activos: emps.filter(e => enPlantilla(e, corte)) };
  }

  function costoAnio(y) {
    const hoy = hoyISO();
    const out = [];
    const porDep = {};
    for (let m = 1; m <= 12; m++) {
      const per = `${y}-${pad(m)}`, ini = per + '-01', fin = finMes(y, m);
      if (ini > hoy) { out.push({ m, futuro: true }); continue; }
      let total = 0, estimado = false, cerrado = false;
      S.empleados.forEach(e => {
        if (!A.periodosEntre(e, ini, fin).length) return;
        let c = K.cerradaDelMes(e, per);
        if (c) cerrado = true;
        else {
          estimado = true;
          const sp = K.subperiodos('mensual', per)[0];
          c = K.calcular({ ...e, salario: K.salarioEn(e, per) }, per, sp, { sinVac: true });
        }
        const v = r2((c.devengado || 0) + (c.patronal || 0) + (c.irtra || 0) + (c.intecap || 0));
        total = r2(total + v);
        const d = e.departamento_id || '';
        porDep[d] = r2((porDep[d] || 0) + v);
      });
      out.push({ m, per, total, estimado, cerrado });
    }
    const total = r2(out.reduce((a, x) => a + (x.total || 0), 0));
    return { meses: out, total, porDep };
  }

  function tip(t) { return `tabindex="0" data-tip="${esc(t)}" aria-label="${esc(t)}"`; }
  function grafMeses(filas, opts) {
    const max = Math.max(1, ...filas.flatMap(x => [x.v || 0, x.ant || 0]));
    return `<div class="rh-graf-meses${opts.ant ? ' con-ant' : ''}" role="img" aria-label="${esc(opts.aria)}">${filas.map(x => `<div class="rh-gm-col${x.futuro ? ' futuro' : ''}">
        <div class="rh-gm-zona">${opts.ant && x.ant ? `<span class="rh-gm-ant" style="--h:${x.ant / max}"></span>` : ''}${x.futuro ? '' : `<span class="rh-gm-barra${x.estimado ? ' estimada' : ''}" style="--h:${(x.v || 0) / max}" ${tip(x.tip)}>${x.etiqueta ? `<b class="rh-gm-val">${x.etiqueta}</b>` : ''}</span>`}</div>
        <span class="rh-gm-mes">${MESES[x.m - 1].slice(0, 3)}</span>${x.pie ? `<span class="rh-gm-pie">${x.pie}</span>` : ''}
      </div>`).join('')}</div>`;
  }
  function grafBarras(filas, valor) {
    const max = Math.max(1, ...filas.map(x => x.v));
    return `<ul class="rh-graf-barras">${filas.map(x => `<li ${tip(x.tip || `${x.t}: ${valor(x)}`)}><span class="rh-gb-txt">${esc(x.t)}</span><span class="rh-gb-pista"><span class="rh-gb-barra" style="--w:${x.v / max}"></span></span><span class="rh-gb-val m-cifra">${valor(x)}</span></li>`).join('')}</ul>`;
  }
  function tablaHTML(cab, filas) {
    return `<div class="rh-tabla-envoltura"><table class="rh-tabla-ind"><thead><tr>${cab.map((c, i) => `<th${i ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((c, i) => `<td${i ? ' class="num m-cifra"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function distribucion(activos) {
    const n = activos.length;
    const cuenta = (fn) => { const o = {}; activos.forEach(e => { const k = fn(e); o[k] = (o[k] || 0) + 1; }); return o; };
    const conPct = (o, nombre, orden) => (orden || Object.keys(o)).filter(k => o[k]).map(k => ({ t: nombre(k), v: o[k], tip: `${nombre(k)}: ${o[k]} ${o[k] === 1 ? 'persona' : 'personas'} (${pctTxt(pct(o[k], n))})` }));
    const anos = e => A.diasAntiguedad(e, I.d.corte) / 365.25;
    const tramo = e => { const a = anos(e); return a < 1 ? 't0' : a < 3 ? 't1' : a < 5 ? 't2' : a < 10 ? 't3' : 't4'; };
    const TR = { t0: 'Menos de 1 año', t1: 'De 1 a 3 años', t2: 'De 3 a 5 años', t3: 'De 5 a 10 años', t4: '10 años o más' };
    return {
      promAnos: n ? activos.reduce((a, e) => a + anos(e), 0) / n : 0,
      antig: conPct(cuenta(tramo), k => TR[k], Object.keys(TR)),
      genero: conPct(cuenta(e => e.genero || ''), k => k ? txtOp('genero', k) : 'Sin dato', ['F', 'M', '']),
      contrato: conPct(cuenta(e => e.tipo_contrato || ''), k => k ? txtOp('tipo_contrato', k) : 'Sin dato', ['indefinido', 'plazo_fijo', 'obra', '']),
      depto: conPct(cuenta(e => e.departamento_id || ''), k => catNombre('departamento_id', k) || 'Sin departamento').sort((a, b) => b.v - a.v)
    };
  }
  const personas = n => `${n} ${n === 1 ? 'persona' : 'personas'}`;
  const difTxt = (a, b, esPct) => { if (b == null) return ''; const d = a - b; if (Math.abs(d) < 0.05) return 'igual que el año anterior'; return `${d > 0 ? '+' : '−'}${esPct ? pctTxt(Math.abs(d)).replace(' %', ' puntos') : Q(Math.abs(d))} vs. ${I.anio - 1}`; };

  function pantallaIndicadores() {
    const hoyY = Number(hoyISO().slice(0, 4));
    if (!I.anio) I.anio = hoyY;
    const y = I.anio;
    const d = anioDatos(y), dAnt = anioDatos(y - 1);
    I.d = d;
    const dist = distribucion(d.activos);
    const costo = veCosto() ? costoAnio(y) : null, costoAnt = veCosto() ? costoAnio(y - 1) : null;
    const mesesComp = costo ? costo.meses.filter(x => !x.futuro).map(x => x.m) : [];
    const antComparable = costoAnt ? r2(costoAnt.meses.filter(x => mesesComp.includes(x.m)).reduce((a, x) => a + (x.total || 0), 0)) : 0;
    const hayEstimado = costo && costo.meses.some(x => x.estimado);
    const parcial = y === hoyY;
    I.ult = { y, d, dAnt, dist, costo, costoAnt };
    luego(() => {
      document.getElementById('anioAtras').onclick = () => { I.anio -= 1; A.pintar(false); };
      const ad = document.getElementById('anioAdelante'); if (ad) ad.onclick = () => { I.anio += 1; A.pintar(false); };
      document.getElementById('verTabla').onclick = () => { I.tabla = !I.tabla; A.pintar(false); };
      document.getElementById('excelInd').onclick = () => excelIndicadores();
      document.querySelectorAll('[data-emp]').forEach(x => { x.onclick = () => ir(`#/e/${eidURL()}/empleado/${encodeURIComponent(x.dataset.emp)}`); });
    });
    const kpi = (clase, etiqueta, ico, valor, pie, nota, ayuda) => `<div class="m-kpi-tarjeta ${clase}"><div class="m-kpi-cabeza"><span class="m-etiqueta">${etiqueta}</span><span class="m-kpi-icono">${svg(ico)}</span></div><span class="m-kpi-valor m-cifra">${valor}</span><div class="m-kpi-pie"><span>${pie}</span>${nota ? `<span class="m-kpi-nota">${nota}</span>` : ''}</div>${ayuda ? `<p class="m-ayuda rh-kpi-ayuda">${ayuda}</p>` : ''}</div>`;
    const botones = `<div class="rh-anio" role="group" aria-label="Año"><button type="button" class="m-icono-btn" id="anioAtras" title="Ver ${y - 1}" aria-label="Año anterior">${svg('izquierda')}</button><b class="m-cifra">${y}</b><button type="button" class="m-icono-btn" id="anioAdelante" title="${y >= hoyY ? 'Todavía no hay datos de ' + (y + 1) : 'Ver ' + (y + 1)}" aria-label="Año siguiente" ${y >= hoyY ? 'disabled' : ''}>${svg('derecha')}</button></div>`
      + `<button type="button" class="m-btn m-btn-secundario" id="verTabla" title="${I.tabla ? 'Volver a las gráficas' : 'Ver los mismos números en tablas'}" aria-pressed="${I.tabla}">${svg(I.tabla ? 'grafica' : 'tabla')}<span>${I.tabla ? 'Ver gráficas' : 'Ver como tabla'}</span></button>`
      + `<button type="button" class="m-btn m-btn-secundario rh-salida" id="excelInd" title="Baja un Excel con los indicadores de ${y}">${svg('excel')}<span>Excel</span></button>`;
    const sub = `${esJefe() ? `Su área: ${esc(catNombre('departamento_id', (S.yo.membresias.find(m => m.empresa_id === S.eid) || {}).departamento_id) || '—')}. ` : ''}${parcial ? `De enero a hoy (${esc(fecha(hoyISO()))}).` : `Enero a diciembre de ${y}.`} Se compara con ${y - 1}.`;
    const filasPlantilla = d.meses.map(x => x.futuro ? { m: x.m, futuro: true } : { m: x.m, v: x.plantilla, etiqueta: x.m === d.conDato.length || x.m === 1 ? x.plantilla : '', tip: `${MES(x.m)} ${y}: ${personas(x.plantilla)}${x.altas.length ? ` · ${x.altas.length} ${x.altas.length === 1 ? 'alta' : 'altas'}` : ''}${x.bajas.length ? ` · ${x.bajas.length} ${x.bajas.length === 1 ? 'baja' : 'bajas'}` : ''}`, pie: `${x.altas.length ? `<span class="alta">+${x.altas.length}</span>` : ''}${x.bajas.length ? `<span class="baja">−${x.bajas.length}</span>` : ''}` });
    const tipoBaja = {};
    d.bajas.forEach(e => { const k = e.tipo_baja || ''; tipoBaja[k] = (tipoBaja[k] || 0) + 1; });
    const bloqueRot = `<div class="m-tarjeta rh-ind-tarjeta rh-ind-ancho"><div class="rh-ind-cabeza"><h2 class="m-seccion-titulo">Plantilla, altas y bajas</h2><span class="rh-ind-leyenda"><span><i></i>Personas al cierre del mes</span><span><b class="rh-leyenda-alta">+</b>altas</span><span><b class="rh-leyenda-baja">−</b>bajas</span></span></div>
      ${I.tabla ? tablaHTML(['Mes', 'Plantilla', 'Altas', 'Bajas'], d.conDato.map(x => [MES(x.m), x.plantilla, x.altas.length, x.bajas.length])) : grafMeses(filasPlantilla, { aria: `Plantilla por mes de ${y}` })}
      ${d.bajas.length ? `<div class="rh-ind-bajas"><small class="m-etiqueta">Bajas de ${y}</small><ul class="rh-filas">${d.bajas.map(e => `<li><button type="button" class="rh-fila-btn" data-emp="${esc(e.id)}" title="Abrir la ficha de ${esc(nombreDe(e))}"><span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(e)))}</span><span class="rh-fila-txt"><b>${esc(nombreDe(e))}</b><small>${esc(txtOp('tipo_baja', e.tipo_baja) || 'Sin tipo')} · ${esc(fecha(e.fecha_baja))}</small></span></button></li>`).join('')}</ul></div>` : `<p class="m-texto-suave">Nadie salió en ${y}.</p>`}
    </div>`;
    let bloqueCosto = '', bloqueCostoDep = '';
    if (costo) {
      const filasCosto = costo.meses.map(x => {
        const a = costoAnt.meses[x.m - 1];
        return x.futuro ? { m: x.m, futuro: true, ant: a.total || 0 } : { m: x.m, v: x.total, ant: a.total || 0, estimado: x.estimado, tip: `${MES(x.m)} ${y}: ${Q(x.total)}${x.estimado ? (x.cerrado ? ' (parte estimada con la ficha)' : ' (estimado con la ficha)') : ' (planilla cerrada)'} · ${y - 1}: ${Q(a.total || 0)}` };
      });
      const deps = Object.entries(costo.porDep).map(([k, v]) => ({ t: catNombre('departamento_id', k) || 'Sin departamento', v, tip: `${catNombre('departamento_id', k) || 'Sin departamento'}: ${Q(v)} (${pctTxt(pct(v, costo.total))} del costo)` })).sort((a, b) => b.v - a.v);
      bloqueCosto = `<div class="m-tarjeta rh-ind-tarjeta rh-ind-ancho"><div class="rh-ind-cabeza"><h2 class="m-seccion-titulo">Costo de la planilla por mes</h2><span class="rh-ind-leyenda">${costo.meses.some(x => x.cerrado) ? `<span><i class="cerrada"></i>${y} cerrada</span>` : ''}${hayEstimado ? `<span><i class="estimada"></i>${y} estimada con la ficha</span>` : ''}<span><i class="ant"></i>${y - 1}</span></span></div>
        <p class="m-ayuda">Devengado más la cuota patronal del IGSS, IRTRA e INTECAP, como en la planilla.${hayEstimado ? ' Los meses sin planilla cerrada se estiman con el salario de la ficha.' : ''}</p>
        ${I.tabla ? tablaHTML(['Mes', String(y), String(y - 1), 'Cómo salió'], costo.meses.filter(x => !x.futuro).map(x => [MES(x.m), Q(x.total), Q(costoAnt.meses[x.m - 1].total || 0), x.estimado ? (x.cerrado ? 'Parte estimada' : 'Estimado') : 'Planilla cerrada'])) : grafMeses(filasCosto, { ant: true, aria: `Costo de la planilla por mes de ${y} comparado con ${y - 1}` })}
      </div>`;
      bloqueCostoDep = `<div class="m-tarjeta rh-ind-tarjeta"><h2 class="m-seccion-titulo">Costo por departamento</h2>${I.tabla ? tablaHTML(['Departamento', 'Costo', '%'], deps.map(x => [esc(x.t), Q(x.v), pctTxt(pct(x.v, costo.total))])) : grafBarras(deps, x => Q(x.v))}<p class="m-ayuda">Según el departamento que tiene hoy cada persona.</p></div>`;
    }
    const dist1 = (titulo, filas, ancho) => `<div class="m-tarjeta rh-ind-tarjeta${ancho ? ' rh-ind-ancho' : ''}"><h2 class="m-seccion-titulo">${titulo}</h2>${filas.length ? (I.tabla ? tablaHTML(['', 'Personas', '%'], filas.map(x => [esc(x.t), x.v, pctTxt(pct(x.v, d.activos.length))])) : grafBarras(filas, x => `${x.v} · ${pctTxt(pct(x.v, d.activos.length))}`)) : '<p class="m-texto-suave">Sin personas.</p>'}</div>`;
    return encabezado(esc(S.emp.nombre), 'Indicadores', sub, botones) + `
      <div class="m-kpis rh-kpis-ind">
        ${kpi('', parcial ? 'Plantilla hoy' : 'Plantilla al cierre', 'personas', d.activos.length, `${(Math.round(d.prom * 10) / 10).toLocaleString('es-GT')} en promedio`, dAnt.conDato.length ? `${dAnt.activos.length} al cierre de ${y - 1}` : '')}
        ${kpi('aviso', 'Rotación', 'cambiar', pctTxt(d.rotacion), `${d.bajas.length} ${d.bajas.length === 1 ? 'baja' : 'bajas'} · ${d.altas.length} ${d.altas.length === 1 ? 'alta' : 'altas'}`, dAnt.conDato.length ? difTxt(d.rotacion, dAnt.rotacion, true) : '', 'Bajas del año entre la plantilla promedio de cada mes.')}
        ${kpi('laton', 'Antigüedad promedio', 'reloj', `${(Math.round(dist.promAnos * 10) / 10).toLocaleString('es-GT')}<small> años</small>`, 'de la plantilla', '')}
        ${costo ? kpi('exito rh-kpi-q', parcial ? 'Costo en lo que va del año' : 'Costo del año', 'planilla', Q(costo.total), hayEstimado ? 'con meses estimados' : 'de planillas cerradas', antComparable ? difTxt(costo.total, antComparable) + (parcial ? ' (mismos meses)' : '') : '') : ''}
      </div>
      <div class="rh-ind-rejilla">
        ${bloqueCosto}
        ${bloqueRot}
        ${bloqueCostoDep}
        ${esJefe() ? '' : dist1('Personas por departamento', dist.depto)}
        ${dist1('Género', dist.genero)}
        ${dist1('Tipo de contrato', dist.contrato)}
        ${dist1('Antigüedad', dist.antig, ((bloqueCostoDep ? 1 : 0) + (esJefe() ? 0 : 1) + 3) % 2 === 1)}
      </div>`;
  }

  async function excelIndicadores() {
    try {
      const X = await A.cargarXLSX();
      const { y, d, dist, costo, costoAnt } = I.ult;
      const wb = X.utils.book_new();
      const hoja = (filas, nombre) => { const ws = X.utils.json_to_sheet(filas); ws['!cols'] = Object.keys(filas[0] || {}).map(k => ({ wch: Math.max(12, k.length + 2) })); X.utils.book_append_sheet(wb, ws, nombre); };
      const res = [
        { Indicador: 'Plantilla al cierre o a hoy', Valor: d.activos.length },
        { Indicador: 'Plantilla promedio', Valor: Math.round(d.prom * 10) / 10 },
        { Indicador: 'Altas del año', Valor: d.altas.length },
        { Indicador: 'Bajas del año', Valor: d.bajas.length },
        { Indicador: 'Rotación (%)', Valor: d.rotacion },
        { Indicador: 'Antigüedad promedio (años)', Valor: Math.round(dist.promAnos * 10) / 10 }
      ];
      if (costo) res.push({ Indicador: 'Costo de la planilla (Q)', Valor: costo.total });
      hoja(res, 'Resumen');
      hoja(d.conDato.map(x => { const o = { Mes: MES(x.m), Plantilla: x.plantilla, Altas: x.altas.length, Bajas: x.bajas.length }; if (costo) { const c = costo.meses[x.m - 1]; o['Costo ' + y] = c.total; o['Costo ' + (y - 1)] = costoAnt.meses[x.m - 1].total || 0; o['Cómo salió'] = c.estimado ? (c.cerrado ? 'Parte estimada' : 'Estimado con la ficha') : 'Planilla cerrada'; } return o; }), 'Por mes');
      if (costo) hoja(Object.entries(costo.porDep).map(([k, v]) => ({ Departamento: catNombre('departamento_id', k) || 'Sin departamento', Costo: v, Porcentaje: pct(v, costo.total) })), 'Costo por depto');
      const pl = [];
      [['Antigüedad', dist.antig], ['Género', dist.genero], ['Tipo de contrato', dist.contrato], ['Departamento', dist.depto]].forEach(([g, fs]) => fs.forEach(x => pl.push({ Grupo: g, Valor: x.t, Personas: x.v, Porcentaje: pct(x.v, d.activos.length) })));
      if (pl.length) hoja(pl, 'Plantilla');
      if (d.bajas.length) hoja(d.bajas.map(e => ({ Nombre: nombreDe(e), Código: e.codigo || '', Departamento: catNombre('departamento_id', e.departamento_id) || '', Ingreso: e.fecha_ingreso, Baja: e.fecha_baja, Tipo: txtOp('tipo_baja', e.tipo_baja) || '', Motivo: e.motivo_baja || '' })), 'Bajas');
      X.writeFile(wb, `Indicadores ${S.emp.comercial || S.emp.nombre} ${y}.xlsx`);
    } catch (e) { falla(e); }
  }

  Object.assign(A.ICO, {
    derecha: '<path d="m9 6 6 6-6 6"/>',
    izquierda: '<path d="m15 6-6 6 6 6"/>',
    grafica: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
    tabla: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    telefono: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19Z"/><path d="M9 10h6M9 13h4"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    estrella: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>'
  });
  A.EXT.inicio.push({ pos: 'antes', html: tarjetaCola }, { pos: 'despues', html: tarjetaFechas });
  enlazarInicio();
  A.EXT.cargar.push(async eid => {
    if (I.eid !== eid) { I.eid = eid; I.anio = null; I.tabla = false; }
    I.felic = veTablero() ? await D.listar('felicitaciones', { empresa_id: eid }).catch(() => []) : [];
  });
  A.EXT.menu.push({ sec: 'indicadores', ico: 'grafica', txt: 'Indicadores', grupo: 'Empresa', puede: veTablero });
  A.EXT.pantallas.indicadores = { puede: veTablero, pintar: async () => pantallaIndicadores() };
  window.RRHHIndicadores = { I, ocasiones, felicitar };
})();
