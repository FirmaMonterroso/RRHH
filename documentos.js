(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo;
  const { S, D, C, svg, esc, Q, MESES, fecha, fechaLarga, aviso, falla, ventana, confirmar, campoHTML, leerForm, encabezado, btn, luego, pintar, nombreDe, iniciales, catNombre, txtOp, sinTildes, hoyISO, ir } = A;
  const { r2, letras, TASAS } = K;

  const X = { tab: 'hacer', plantillas: [], hechos: [], q: '', qp: '', eid: null, marcadas: new Set() };
  const FIRMAS = { empresa: 'Solo la empresa', trabajador_empresa: 'El trabajador y la empresa', trabajador: 'Solo el trabajador', trabajador_jefe: 'El trabajador y quien autoriza' };
  const BASE = [
    { id: 'b-contrato', nombre: 'Contrato de trabajo', grupo: 'Contratos', titulo: 'CONTRATO INDIVIDUAL DE TRABAJO', firmas: 'trabajador_empresa', cuerpo: `Nosotros: **{representante}**, en mi calidad de {cargo_representante} de **{empresa}**, con NIT {empresa_nit} y domicilio en {empresa_direccion}, que en adelante se denomina «el patrono»; y **{nombre}**, de {edad} años de edad, {estado_civil}, de nacionalidad {nacionalidad}, con domicilio en {direccion_trabajador}, quien se identifica con el Documento Personal de Identificación (DPI) número {dpi}, que en adelante se denomina «el trabajador», celebramos el presente contrato individual de trabajo, de conformidad con las cláusulas siguientes:

**PRIMERA. Inicio.** La relación de trabajo inicia el {fecha_ingreso}.

**SEGUNDA. Servicios.** El trabajador prestará sus servicios como {puesto} en el área de {departamento}, y realizará las labores propias de ese puesto.

**TERCERA. Lugar.** Los servicios se prestarán en {lugar_trabajo}.

**CUARTA. Plazo.** El presente contrato es {plazo}.

**QUINTA. Jornada.** La jornada de trabajo es {jornada}, con el horario de {horario}.

**SEXTA. Salario.** El salario mensual es de {salario} ({salario_letras}), que se pagará {forma_pago} en forma {frecuencia_pago}, más la bonificación incentivo de {bonificacion} que establece el Decreto 37-2001.

**SÉPTIMA. Demás estipulaciones.** Las partes se sujetan a lo que dispone el Código de Trabajo, el reglamento interior de trabajo de la empresa y las demás leyes laborales.

**OCTAVA. Ejemplares.** Este contrato se extiende en tres ejemplares: uno para cada parte y otro que el patrono enviará a la Dirección General de Trabajo dentro de los quince días siguientes a su celebración.

Leído lo escrito, y enterados de su contenido, objeto, validez y efectos legales, lo ratificamos, aceptamos y firmamos.` },
    { id: 'b-constancia', nombre: 'Constancia de trabajo', grupo: 'Constancias', titulo: 'CONSTANCIA DE TRABAJO', destinatario: 'A quien interese:', firmas: 'empresa', cuerpo: `Por este medio hacemos constar que **{nombre}**, quien se identifica con el DPI número {dpi}, labora en **{empresa}** desde el {fecha_ingreso}, en el puesto de {puesto}, en forma {tipo_contrato}.

Se extiende la presente a solicitud de la persona interesada, para los usos que le convengan.` },
    { id: 'b-ingresos', nombre: 'Constancia de ingresos', grupo: 'Constancias', titulo: 'CONSTANCIA DE INGRESOS', destinatario: 'A quien interese:', firmas: 'empresa', cuerpo: `Por este medio hacemos constar que **{nombre}**, quien se identifica con el DPI número {dpi}, labora en **{empresa}** desde el {fecha_ingreso}, en el puesto de {puesto}.

Devenga un salario mensual de {salario} ({salario_letras}), más la bonificación incentivo de {bonificacion}. Su descuento de ley por cuota laboral del IGSS es de {igss_mensual} al mes{isr_mensual}, y su ingreso líquido mensual aproximado es de {liquido_mensual}.

Se extiende la presente a solicitud de la persona interesada, para los usos que le convengan.` },
    { id: 'b-igss', nombre: 'Carta al IGSS', grupo: 'Cartas', titulo: '', destinatario: 'Señores\nInstituto Guatemalteco de Seguridad Social\nPresente', firmas: 'empresa', cuerpo: `Respetables señores:

Por este medio hacemos constar que **{nombre}**, con DPI número {dpi} y número de afiliación {afiliacion}, labora en **{empresa}**, número patronal {patronal}, desde el {fecha_ingreso}, en el puesto de {puesto}, con un salario mensual de {salario}.

{motivo}

Atentamente,` },
    { id: 'b-irtra', nombre: 'Carta al IRTRA', grupo: 'Cartas', titulo: '', destinatario: 'Señores\nInstituto de Recreación de los Trabajadores de la Empresa Privada de Guatemala (IRTRA)\nPresente', firmas: 'empresa', cuerpo: `Respetables señores:

Por este medio hacemos constar que **{nombre}**, con DPI número {dpi} y número de afiliación al IGSS {afiliacion}, labora en **{empresa}**, número patronal {patronal}, desde el {fecha_ingreso}, en el puesto de {puesto}.

Se extiende la presente para que pueda tramitar su carné del IRTRA.

Atentamente,` },
    { id: 'b-amonestacion', nombre: 'Amonestación', grupo: 'Del día a día', titulo: 'AMONESTACIÓN POR ESCRITO', firmas: 'trabajador_empresa', cuerpo: `**{nombre}**
{puesto}

Por este medio se le amonesta por escrito por el hecho siguiente, ocurrido el {fecha_hecho}: {motivo}

Le recordamos sus obligaciones conforme al Código de Trabajo y al reglamento interior de trabajo de la empresa, y le pedimos que no se repita. Esta amonestación queda en su expediente.` },
    { id: 'b-despido', nombre: 'Carta de despido', grupo: 'Del día a día', titulo: 'CARTA DE DESPIDO', firmas: 'trabajador_empresa', cuerpo: `**{nombre}**
{puesto}

Por este medio le notificamos que, a partir del {fecha_efectiva}, se da por terminada la relación de trabajo que tiene con **{empresa}**, por la causa siguiente: {causa}

Las prestaciones que le correspondan le serán liquidadas conforme a la ley.` },
    { id: 'b-renuncia', nombre: 'Carta de renuncia', grupo: 'Del día a día', titulo: '', destinatario: 'Señores\n{empresa}\nPresente', firmas: 'trabajador', cuerpo: `Yo, **{nombre}**, con DPI número {dpi}, por este medio presento mi renuncia al puesto de {puesto}, que desempeño desde el {fecha_ingreso}. Mi último día de trabajo será el {ultimo_dia}.

Agradezco la oportunidad de haber trabajado en la empresa.

Atentamente,` },
    { id: 'b-aumento', nombre: 'Carta de aumento', grupo: 'Del día a día', titulo: 'AUMENTO DE SALARIO', firmas: 'trabajador_empresa', cuerpo: `**{nombre}**
{puesto}

Por este medio le informamos que, a partir del {fecha_desde}, su salario mensual será de {salario_nuevo} ({salario_nuevo_letras}), en lugar de {salario}. Las demás condiciones de su contrato de trabajo no cambian.

Agradecemos su trabajo y su compromiso con la empresa.` },
    { id: 'b-bono', nombre: 'Bono extraordinario', grupo: 'Del día a día', titulo: 'BONO EXTRAORDINARIO', firmas: 'trabajador_empresa', cuerpo: `**{nombre}**
{puesto}

Por este medio le informamos que la empresa le otorga un bono extraordinario de {monto} ({monto_letras}) por {motivo}. Se le pagará en la planilla de {mes_pago}.

Agradecemos su trabajo y su compromiso con la empresa.` },
    { id: 'b-vacaciones', nombre: 'Solicitud de vacaciones', grupo: 'Del día a día', titulo: 'SOLICITUD DE VACACIONES', firmas: 'trabajador_jefe', cuerpo: `Yo, **{nombre}**, con DPI número {dpi}, que trabajo como {puesto} desde el {fecha_ingreso}, solicito gozar de {dias} días hábiles de vacaciones, del {fecha_desde} al {fecha_hasta}, correspondientes al período {periodo}.` },
    { id: 'b-libre', nombre: 'Carta libre', grupo: 'Del día a día', titulo: '{asunto}', destinatario: '{destinatario}', firmas: 'empresa', cuerpo: `{texto}` }
  ];
  const EXTRAS = {
    motivo: { l: 'Motivo o detalle', tipo: 'area' }, fecha_hecho: { l: 'Fecha del hecho', tipo: 'fecha' }, fecha_efectiva: { l: 'A partir del', tipo: 'fecha' }, causa: { l: 'Causa', tipo: 'area' },
    ultimo_dia: { l: 'Último día de trabajo', tipo: 'fecha' }, fecha_desde: { l: 'Desde', tipo: 'fecha' }, fecha_hasta: { l: 'Hasta', tipo: 'fecha' }, salario_nuevo: { l: 'Salario nuevo', tipo: 'dinero' },
    monto: { l: 'Monto', tipo: 'dinero' }, mes_pago: { l: 'Planilla en que se paga', ph: 'diciembre de 2026' }, dias: { l: 'Días hábiles', num: 1 }, periodo: { l: 'Período', ph: '2025-2026' },
    asunto: { l: 'Asunto (título)' }, destinatario: { l: 'Destinatario', tipo: 'area', ph: 'Señores…' }, texto: { l: 'Texto de la carta', tipo: 'area' }
  };
  const CAMPOS = [
    ['nombre', 'Nombre completo'], ['dpi', 'DPI'], ['nit', 'NIT'], ['afiliacion', 'Afiliación al IGSS'], ['edad', 'Edad'], ['estado_civil', 'Estado civil'], ['nacionalidad', 'Nacionalidad'], ['direccion_trabajador', 'Dirección del trabajador'],
    ['puesto', 'Puesto'], ['departamento', 'Departamento'], ['fecha_ingreso', 'Fecha de ingreso'], ['antiguedad', 'Tiempo en la empresa'], ['tipo_contrato', 'Tipo de contrato'], ['plazo', 'Plazo del contrato'], ['jornada', 'Jornada'], ['horario', 'Horario'], ['lugar_trabajo', 'Lugar de trabajo'],
    ['salario', 'Salario'], ['salario_letras', 'Salario en letras'], ['bonificacion', 'Bonificación incentivo'], ['forma_pago', 'Forma de pago'], ['frecuencia_pago', 'Frecuencia de pago'], ['igss_mensual', 'Cuota laboral del IGSS'], ['liquido_mensual', 'Líquido mensual'],
    ['empresa', 'Razón social'], ['empresa_nit', 'NIT de la empresa'], ['empresa_direccion', 'Dirección de la empresa'], ['patronal', 'Número patronal'], ['empresa_telefono', 'Teléfono de la empresa'], ['representante', 'Representante legal'], ['cargo_representante', 'Cargo de quien firma'], ['fecha', 'Fecha del documento']
  ];
  const OBLIG = { nombre: 1, dpi: 1, afiliacion: 1, puesto: 1, fecha_ingreso: 1, salario: 1, empresa_nit: 1, patronal: 1, representante: 1, direccion_trabajador: 1, estado_civil: 1, nacionalidad: 1, edad: 1, departamento: 1, lugar_trabajo: 1, horario: 1, empresa_direccion: 1 };
  const LLENAR = { dpi: 'personales', afiliacion: 'igss', puesto: 'laboral', fecha_ingreso: 'laboral', salario: 'pago', direccion_trabajador: 'contacto', estado_civil: 'personales', nacionalidad: 'personales', edad: 'personales', departamento: 'laboral', lugar_trabajo: 'laboral', horario: 'laboral', nit: 'personales' };

  const plantillas = () => {
    const propias = X.plantillas.filter(p => p.activa !== false);
    return [...propias.map(p => ({ ...p, propia: true })), ...BASE.map(b => ({ ...b, propia: false, tapada: propias.some(p => p.base_id === b.id) }))];
  };
  function datosDe(e) {
    const emp = S.emp;
    const nom = [e.primer_nombre, e.segundo_nombre, e.primer_apellido, e.segundo_apellido].filter(Boolean).join(' ') + (e.apellido_casada ? ' de ' + e.apellido_casada : '');
    const hor = (S.cat.horarios || []).find(h => h.id === e.horario_id);
    const suc = (S.cat.sucursales || []).find(x => x.id === e.sucursal_id);
    const sal = Number(e.salario) || 0, bon = e.bonificacion === '' || e.bonificacion == null ? 250 : Number(e.bonificacion) || 0;
    const igss = e.cotiza_igss === false ? 0 : r2(sal * TASAS.igss_laboral / 100);
    const isrNov = (K.P.novedades || []).filter(n => n.empleado_id === e.id && n.tipo === 'isr' && K.vigente(n, hoyISO().slice(0, 7))).reduce((a, n) => a + Number(n.monto || 0), 0);
    const edadN = e.fecha_nacimiento ? Math.floor((new Date(hoyISO() + 'T12:00:00') - new Date(e.fecha_nacimiento + 'T12:00:00')) / (365.25 * 864e5)) : '';
    const frec = (((emp.planillas || []).find(g => g.id === e.planilla_grupo) || {}).frecuencia) || emp.frecuencia_pago || 'mensual';
    return {
      nombre: nom || nombreDe(e), dpi: e.dpi || '', nit: e.nit || '', afiliacion: e.afiliacion_igss || '', edad: edadN === '' ? '' : String(edadN), estado_civil: String(e.estado_civil || '').toLowerCase().replace(/o\(a\)$/, e.genero === 'F' ? 'a' : e.genero === 'M' ? 'o' : 'o(a)'), nacionalidad: String(e.nacionalidad || '').toLowerCase(), direccion_trabajador: e.direccion || '',
      puesto: catNombre('puesto_id', e.puesto_id) || e.ocupacion || '', departamento: catNombre('departamento_id', e.departamento_id) || '', fecha_ingreso: e.fecha_ingreso ? fechaLarga(e.fecha_ingreso).replace(/^\S+ /, '') : '', antiguedad: e.fecha_ingreso ? A.antiguedad(e.fecha_ingreso) : '',
      tipo_contrato: { indefinido: 'por tiempo indefinido', plazo_fijo: 'a plazo fijo', obra: 'para obra determinada' }[e.tipo_contrato || 'indefinido'],
      plazo: e.tipo_contrato === 'plazo_fijo' ? `a plazo fijo, hasta el ${e.fecha_fin_contrato ? fechaLarga(e.fecha_fin_contrato).replace(/^\S+ /, '') : '____'}` : e.tipo_contrato === 'obra' ? 'para obra determinada' : 'por tiempo indefinido',
      jornada: String(txtOp('jornada', e.jornada || 'diurna')).toLowerCase(), horario: hor ? `${hor.entrada} a ${hor.salida}${hor.dias ? ', ' + String(hor.dias).toLowerCase() : ''}` : '', lugar_trabajo: suc ? `${suc.nombre}${suc.direccion ? ', ' + suc.direccion : ''}` : (emp.direccion || ''),
      salario: sal ? Q(sal) : '', salario_letras: sal ? minus(letras(sal)) : '', bonificacion: Q(bon), forma_pago: { deposito: 'por depósito a su cuenta bancaria', cheque: 'con cheque', efectivo: 'en efectivo' }[e.forma_pago || 'efectivo'], frecuencia_pago: frec,
      igss_mensual: Q(igss), isr_mensual: isrNov ? ` y su retención de ISR es de ${Q(isrNov)} al mes` : '', liquido_mensual: Q(r2(sal + bon - igss - isrNov)),
      empresa: emp.nombre || '', empresa_nit: emp.nit || '', empresa_direccion: emp.direccion || '', patronal: emp.patronal_igss || '', empresa_telefono: emp.telefono || '', representante: emp.representante_legal || '', cargo_representante: emp.cargo_representante || 'Representante Legal', fecha: fechaLarga(hoyISO()).replace(/^\S+ /, '')
    };
  }
  const camposDe = texto => [...new Set((String(texto).match(/\{([a-z_]+)\}/g) || []).map(x => x.slice(1, -1)))];
  function extrasDe(p) {
    const usados = camposDe([p.titulo, p.destinatario, p.cuerpo].join('\n'));
    const conocidos = new Set(CAMPOS.map(c => c[0]).concat(['isr_mensual']));
    return usados.filter(k => !conocidos.has(k) && !/_letras$/.test(k));
  }
  function valoresExtra(p, vals) {
    const o = {};
    extrasDe(p).forEach(k => {
      const def = EXTRAS[k] || { l: k };
      let v = vals[k] == null ? '' : vals[k];
      if (def.tipo === 'fecha' && v) v = fechaLarga(v).replace(/^\S+ /, '');
      if (def.tipo === 'dinero' && v !== '') { const n = Number(v); o[k + '_letras'] = isNaN(n) ? '' : minus(letras(n)); v = isNaN(n) ? v : Q(n); }
      o[k] = v;
    });
    return o;
  }
  const minus = t => String(t || '').charAt(0).toLowerCase() + String(t || '').slice(1);
  const llenar = (t, datos) => String(t || '').replace(/\{([a-z_]+)\}/g, (m, k) => datos[k] != null && datos[k] !== '' ? datos[k] : '______');
  function faltantes(p, datos, extras) {
    const usados = camposDe([p.titulo, p.destinatario, p.cuerpo].join('\n'));
    const f = [];
    usados.forEach(k => { if (k === 'isr_mensual' || /_letras$/.test(k)) return; const v = k in extras ? extras[k] : datos[k]; if (v === '' || v == null) f.push(k); });
    return f;
  }
  const etiqueta = k => (CAMPOS.find(c => c[0] === k) || [])[1] || (EXTRAS[k] || {}).l || (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, ' ');
  const parrafos = t => esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>`).join('');

  function selloSVG(emp, color) {
    const c = color || '#7a2e3b';
    const nombre = esc(String(emp.nombre || '').toUpperCase());
    const id = 'arco' + Math.random().toString(36).slice(2, 8);
    return `<svg class="rh-sello-svg" viewBox="0 0 200 200" role="img" aria-label="Sello de ${esc(emp.nombre || '')}"><defs><path id="${id}" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"/></defs><circle cx="100" cy="100" r="94" fill="none" stroke="${c}" stroke-width="4"/><circle cx="100" cy="100" r="86" fill="none" stroke="${c}" stroke-width="1.5"/><circle cx="100" cy="100" r="54" fill="none" stroke="${c}" stroke-width="1.5"/><text fill="${c}" font-family="Arial, sans-serif" font-size="${nombre.length > 34 ? 11 : 13}" font-weight="700" letter-spacing="1.5"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${nombre}</textPath></text><text x="100" y="94" text-anchor="middle" fill="${c}" font-family="Arial, sans-serif" font-size="11" font-weight="700">NIT</text><text x="100" y="112" text-anchor="middle" fill="${c}" font-family="Arial, sans-serif" font-size="13" font-weight="700">${esc(emp.nit || '')}</text></svg>`;
  }
  const aDataURL = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(''); r.readAsDataURL(blob); });
  async function imagenEmpresa(k) {
    if (!k) return '';
    try { const a = await D.verArchivo(k); if (!a) return ''; const b = await fetch(a.url).then(r => r.blob()); URL.revokeObjectURL(a.url); return await aDataURL(b); } catch (e) { return ''; }
  }

  function docHTML(p, datos, extras, texto, opts) {
    const todo = { ...datos, ...extras };
    const firma = (nombre, cargo, sello) => `<div class="d-firma">${sello ? `<div class="d-sello">${opts.sello ? `<img src="${opts.sello}" alt="Sello">` : selloSVG(S.emp)}</div>` : ''}<span class="d-linea"></span><b>${esc(nombre || '______________________')}</b><small>${esc(cargo || '')}</small></div>`;
    const fEmp = firma(datos.representante, `${datos.cargo_representante}${datos.representante ? '' : ''} · ${S.emp.nombre}`, true);
    const fTrab = firma(datos.nombre, `DPI ${datos.dpi || '—'}`, false);
    const fJefe = firma('', 'Autoriza: nombre, cargo y firma', false);
    const firmas = { empresa: [fEmp], trabajador_empresa: [fTrab, fEmp], trabajador: [fTrab], trabajador_jefe: [fTrab, fJefe] }[p.firmas || 'empresa'];
    const lugar = `${S.emp.ciudad_documentos || ''}${S.emp.ciudad_documentos ? ', ' : ''}${datos.fecha}`;
    const titulo = llenar(p.titulo, todo), dest = llenar(p.destinatario, todo);
    return `<article class="rh-documento">
      <header class="d-cabeza">${opts.logo ? `<img class="d-logo" src="${opts.logo}" alt="${esc(S.emp.nombre)}">` : `<b class="d-emp">${esc(S.emp.comercial || S.emp.nombre)}</b>`}<div class="d-emp-datos"><b>${esc(S.emp.nombre)}</b><small>NIT ${esc(S.emp.nit || '—')}${S.emp.patronal_igss ? ' · Patronal IGSS ' + esc(S.emp.patronal_igss) : ''}</small><small>${esc(S.emp.direccion || '')}${S.emp.telefono ? ' · Tel. ' + esc(S.emp.telefono) : ''}</small></div></header>
      <div class="d-meta"><span>${esc(lugar)}</span>${opts.numero ? `<span>No. ${esc(opts.numero)}</span>` : ''}</div>
      ${titulo.trim() && titulo !== '______' ? `<h1 class="d-titulo">${esc(titulo)}</h1>` : ''}
      ${dest.trim() && dest !== '______' ? `<p class="d-dest">${esc(dest).replace(/\n/g, '<br>')}</p>` : ''}
      <div class="d-cuerpo">${parrafos(texto)}</div>
      <div class="d-firmas d-firmas-${firmas.length}">${firmas.join('')}</div>
      <footer class="d-pie">${opts.borrador ? 'Vista previa: todavía no tiene número' : esc(S.emp.nombre) + (opts.numero ? ' · Documento No. ' + esc(opts.numero) : '')}</footer>
    </article>`;
  }
  const CSS_DOC = `.rh-documento{background:#fff;color:#231417;font:12.5px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;padding:34px 44px;display:grid;gap:14px;max-width:760px;margin:0 auto}.rh-documento .d-cabeza{display:flex;align-items:center;gap:16px;padding-bottom:10px;border-bottom:2px solid #7a2e3b}.rh-documento .d-logo{max-height:60px;max-width:160px;object-fit:contain}.rh-documento .d-emp{font-size:18px;color:#7a2e3b}.rh-documento .d-emp-datos{display:grid;gap:1px;margin-left:auto;text-align:right}.rh-documento .d-emp-datos b{font-size:13px}.rh-documento .d-emp-datos small{color:#6b5558;font-size:10.5px}.rh-documento .d-meta{display:flex;justify-content:space-between;gap:12px;color:#6b5558;font-size:11.5px}.rh-documento .d-titulo{margin:8px 0 0;text-align:center;font-size:16px;letter-spacing:.06em;color:#3e121c}.rh-documento .d-dest{margin:0}.rh-documento .d-cuerpo p{margin:0 0 10px;text-align:justify}.rh-documento .d-firmas{display:grid;gap:36px;margin-top:46px;break-inside:avoid}.rh-documento .d-firmas-1{grid-template-columns:minmax(0,320px);justify-content:center}.rh-documento .d-firmas-2{grid-template-columns:1fr 1fr}.rh-documento .d-firma{position:relative;display:grid;justify-items:center;text-align:center;gap:2px;font-size:11.5px}.rh-documento .d-firma small{color:#6b5558;font-size:10.5px}.rh-documento .d-linea{display:block;width:100%;border-top:1px solid #231417;margin-bottom:4px}.rh-documento .d-sello{position:absolute;right:-6px;bottom:18px;width:104px;height:104px;opacity:.82;transform:rotate(-12deg);pointer-events:none}.rh-documento .d-sello img,.rh-documento .d-sello svg{width:100%;height:100%;object-fit:contain}.rh-documento .d-pie{margin-top:18px;font-size:9.5px;color:#8a7a7c;text-align:center;border-top:1px dashed #e2d6c4;padding-top:6px}@media print{.rh-documento{padding:0;max-width:none}}`;

  function imprimirDocs(htmls) {
    let c = document.getElementById('impresion');
    if (!c) { c = document.createElement('div'); c.id = 'impresion'; document.body.appendChild(c); }
    c.innerHTML = htmls.map(h => `<section class="rh-doc-hoja">${h}</section>`).join('');
    document.documentElement.classList.add('rh-imprimiendo');
    const fin = () => { document.documentElement.classList.remove('rh-imprimiendo'); c.innerHTML = ''; window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    const imgs = [...c.querySelectorAll('img')].filter(i => !i.complete);
    Promise.race([Promise.all(imgs.map(i => new Promise(ok => { i.onload = ok; i.onerror = ok; }))), new Promise(ok => setTimeout(ok, 1500))]).then(() => setTimeout(() => window.print(), 60));
  }
  async function siguienteNumero() {
    const y = hoyISO().slice(0, 4);
    const todos = await D.listar('documentos_generados', { empresa_id: S.eid });
    const n = todos.filter(d => String(d.numero || '').endsWith('-' + y)).reduce((m, d) => Math.max(m, parseInt(d.numero, 10) || 0), 0) + 1;
    return String(n).padStart(4, '0') + '-' + y;
  }

  async function hacer(e, pid, pre, opts) {
    const lista = plantillas().filter(p => !p.tapada);
    if (!pid) {
      const grupos = [...new Set(lista.map(p => p.grupo || 'Mis plantillas'))];
      const v = ventana({
        titulo: 'Hacer documento', sub: esc(`${nombreDe(e)} · elige qué documento`), ancho: 720,
        cuerpo: grupos.map(g => `<h3 class="m-seccion-titulo rh-doc-grupo">${esc(g)}</h3><div class="rh-doc-elegir">${lista.filter(p => (p.grupo || 'Mis plantillas') === g).map(p => `<button type="button" class="rh-demo-usuario" data-elegir="${esc(p.id)}" title="Hacer «${esc(p.nombre)}» de ${esc(nombreDe(e))}"><b>${esc(p.nombre)}</b><small>${p.propia ? 'Versión de la empresa · firma' : 'Firma'} ${esc(FIRMAS[p.firmas || 'empresa'].toLowerCase())}</small></button>`).join('')}</div>`).join('') + `<p class="m-ayuda">El carné se hace desde Documentos › Carnés, con varias personas a la vez.</p>`,
        botones: [{ txt: 'Cerrar' }]
      });
      v.cuerpo.querySelectorAll('[data-elegir]').forEach(b => { b.onclick = () => { v.cerrar(); hacer(e, b.dataset.elegir); }; });
      return;
    }
    const p0 = lista.find(x => x.id === pid) || plantillas().find(x => x.id === pid);
    if (!p0) return;
    const p = opts ? { ...p0, titulo: opts.titulo != null ? opts.titulo : p0.titulo, nombre: opts.nombre || p0.nombre, cuerpo: opts.texto != null ? opts.texto : p0.cuerpo } : p0;
    const extras = extrasDe(p);
    const vals = { ...(pre || {}) };
    let texto = opts && opts.texto != null ? opts.texto : null, tocado = texto != null;
    const [logo, sello] = await Promise.all([imagenEmpresa(S.emp.logo_archivo_id), imagenEmpresa(S.emp.sello_archivo_id)]);
    const calcular = () => {
      const ee = S.empleados.find(x => x.id === e.id) || e;
      const datos = datosDe(ee), ex = valoresExtra(p, vals);
      const auto = llenar(p.cuerpo, { ...datos, ...ex });
      const falta = faltantes(p, datos, ex);
      return { datos, ex, auto, falta };
    };
    const v = ventana({
      titulo: p.nombre, sub: esc(nombreDe(e)), ancho: 1120,
      cuerpo: `<div class="rh-doc-armar"><section class="rh-doc-lado">
          <div id="docEstado"></div>
          ${extras.length ? `<div class="rh-form rh-form-1">${extras.map(k => { const d = EXTRAS[k] || { l: etiqueta(k) }; return campoHTML({ k: 'x_' + k, l: d.l, tipo: d.tipo, ph: d.ph, num: d.num }, vals[k] || ''); }).join('')}</div>` : ''}
          <div class="m-campo"><label for="docTexto">Texto del documento</label><textarea class="m-entrada rh-doc-texto" id="docTexto" rows="12"></textarea><span class="m-ayuda">Se arma solo con la ficha; lo que cambies aquí vale solo para este documento. **texto** sale en negrita.</span></div>
          <button type="button" class="m-chip-accion" id="docReset" title="Vuelve al texto de la plantilla con los datos de hoy" hidden>Volver al texto de la plantilla</button>
        </section><section class="rh-doc-vista"><div class="rh-boleta-vista"><div id="docVista"></div></div></section></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Imprimir y guardar', ico: 'imprimir', clase: 'm-btn-primario rh-salida', titulo: 'Le da número, guarda una copia en su expediente y lo imprime', accion: async () => {
        const r = calcular();
        if (r.falta.length && !(await confirmar(`${r.falta.length === 1 ? 'Falta un dato' : 'Faltan ' + r.falta.length + ' datos'}: ${esc(r.falta.map(etiqueta).join(', '))}. Salen como «______». ¿Lo guardas e imprimes igual?`, { si: 'Guardar igual', titulo: 'Faltan datos' }))) return false;
        try {
          const { numero, html } = await guardarDoc(e, p, r, texto != null ? texto : r.auto, vals, logo, sello);
          imprimirDocs([html]);
          if (opts && opts.alGuardar) await opts.alGuardar(numero);
          aviso(`${esc(p.nombre)} No. ${esc(numero)} guardado en el expediente de ${esc(nombreDe(e))}.`, 'exito', 5000);
        } catch (err) { falla(err); return false; }
      } }]
    });
    const ta = v.cuerpo.querySelector('#docTexto'), reset = v.cuerpo.querySelector('#docReset');
    if (tocado) ta.value = texto;
    const repintar = () => {
      const r = calcular();
      if (!tocado) ta.value = r.auto;
      reset.style.display = tocado ? '' : 'none';
      v.cuerpo.querySelector('#docEstado').innerHTML = r.falta.length ? `<div class="rh-doc-estado falta">${svg('aviso')}<div><b>${r.falta.length === 1 ? 'Falta un dato' : 'Faltan ' + r.falta.length + ' datos'}</b><div class="rh-chips">${r.falta.map(k => LLENAR[k] ? `<button type="button" class="m-chip-accion" data-llenar="${esc(LLENAR[k])}" title="Abre la ficha para llenar ${esc(etiqueta(k).toLowerCase())}">${esc(etiqueta(k))}</button>` : ['representante', 'empresa_nit', 'patronal', 'empresa_direccion'].includes(k) ? `<button type="button" class="m-chip-accion" data-llenar-emp title="Abre los datos de la empresa">${esc(etiqueta(k))}</button>` : `<span class="m-estado pendiente">${esc(etiqueta(k))}</span>`).join('')}</div></div></div>` : `<div class="rh-doc-estado listo">${svg('alta')}<b>Listo para firmar</b></div>`;
      v.cuerpo.querySelectorAll('[data-llenar]').forEach(b => { b.onclick = () => { const ee = S.empleados.find(x => x.id === e.id) || e; A.editarSeccion(ee, b.dataset.llenar); }; });
      v.cuerpo.querySelectorAll('[data-llenar-emp]').forEach(b => { b.onclick = () => A.editarEmpresa(); });
      v.cuerpo.querySelector('#docVista').innerHTML = docHTML(p, r.datos, r.ex, tocado ? ta.value : r.auto, { logo, sello, borrador: true });
    };
    extras.forEach(k => { const el = v.cuerpo.querySelector(`[name="x_${k}"]`); if (el) el.oninput = () => { vals[k] = (EXTRAS[k] || {}).tipo === 'dinero' ? el.value.replace(/[Qq,\s]/g, '') : el.value; repintar(); }; });
    ta.oninput = () => { tocado = true; texto = ta.value; reset.style.display = ''; v.cuerpo.querySelector('#docVista').innerHTML = docHTML(p, calcular().datos, calcular().ex, ta.value, { logo, sello, borrador: true }); };
    reset.onclick = () => { tocado = false; texto = null; repintar(); };
    const quitar = D.escuchar(() => setTimeout(() => { if (document.body.contains(v.el)) repintar(); }, 250));
    v.alCerrar = () => quitar();
    repintar();
  }

  async function guardarDoc(e, p, r, final, vals, logo, sello) {
    const numero = await siguienteNumero();
    const html = docHTML(p, r.datos, r.ex, final, { logo, sello, numero });
    const archivoHTML = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(p.nombre)} ${esc(numero)}</title><style>body{margin:0;background:#fff}@page{size:letter;margin:16mm}${CSS_DOC}</style></head><body>${html}</body></html>`;
    const nombreArch = `${p.nombre} ${nombreDe(e)} No. ${numero}.html`.replace(/[\\/:*?"<>|]/g, ' ');
    const k = await D.subirArchivo(S.eid, new File([archivoHTML], nombreArch, { type: 'text/html' }));
    const doc = await D.guardar('empleado_documentos', { empresa_id: S.eid, empleado_id: e.id, tipo: p.nombre, nombre: nombreArch, archivo_id: k, vence: '', subido_por: S.yo.id, subido: new Date().toISOString(), generado: true });
    await D.guardar('documentos_generados', { empresa_id: S.eid, empleado_id: e.id, numero, plantilla_id: p.id, plantilla: p.nombre, texto: final, extras: vals, archivo_id: k, documento_id: doc.id, por_nombre: S.yo.nombre, cuando: new Date().toISOString() });
    return { numero, html, doc };
  }
  async function generarDirecto(e, pid, vals) {
    const p = plantillas().filter(x => !x.tapada).find(x => x.base_id === pid || x.id === pid) || plantillas().find(x => x.id === pid);
    if (!p) throw new Error('No se encontró la plantilla.');
    const datos = datosDe(e), ex = valoresExtra(p, vals || {});
    const r = { datos, ex, auto: llenar(p.cuerpo, { ...datos, ...ex }) };
    const falta = faltantes(p, datos, ex);
    const [logo, sello] = await Promise.all([imagenEmpresa(S.emp.logo_archivo_id), imagenEmpresa(S.emp.sello_archivo_id)]);
    const g = await guardarDoc(e, p, r, r.auto, vals || {}, logo, sello);
    return { ...g, falta: falta.map(etiqueta), plantilla: p };
  }
  function carneHTML(e, logo, foto) {
    return `<div class="rh-carne"><div class="c-cabeza">${logo ? `<img src="${logo}" alt="">` : ''}<b>${esc(S.emp.comercial || S.emp.nombre)}</b></div>
      <div class="c-cuerpo"><div class="c-foto">${foto ? `<img src="${foto}" alt="Foto de ${esc(nombreDe(e))}">` : `<span>${esc(iniciales(nombreDe(e)))}</span>`}</div>
      <div class="c-datos"><b>${esc(nombreDe(e))}</b><span>${esc(catNombre('puesto_id', e.puesto_id) || '')}</span><small>Código ${esc(e.codigo || '—')}</small><small>DPI ${esc(e.dpi || '—')}</small>${e.afiliacion_igss ? `<small>IGSS ${esc(e.afiliacion_igss)}</small>` : ''}</div></div>
      <div class="c-pie">Válido ${hoyISO().slice(0, 4)}${S.emp.telefono ? ' · Tel. ' + esc(S.emp.telefono) : ''}</div></div>`;
  }
  async function fotoDe(e) {
    const d = S.docs.find(x => x.empleado_id === e.id && /^foto/i.test(x.tipo || ''));
    if (!d) return '';
    try { const a = await D.verArchivo(d.archivo_id); if (!a || !/^image\//.test(a.tipo)) return ''; const b = await fetch(a.url).then(r => r.blob()); URL.revokeObjectURL(a.url); return await aDataURL(b); } catch (err) { return ''; }
  }
  async function imprimirCarnes(lista) {
    if (!lista.length) { aviso('Marca a las personas para hacer sus carnés.', 'aviso'); return; }
    const logo = await imagenEmpresa(S.emp.logo_archivo_id);
    const cs = [];
    for (const e of lista) cs.push(carneHTML(e, logo, await fotoDe(e)));
    let c = document.getElementById('impresion');
    if (!c) { c = document.createElement('div'); c.id = 'impresion'; document.body.appendChild(c); }
    const hojas = [];
    for (let i = 0; i < cs.length; i += 10) hojas.push(`<section class="rh-carnes-hoja">${cs.slice(i, i + 10).join('')}</section>`);
    c.innerHTML = hojas.join('');
    document.documentElement.classList.add('rh-imprimiendo');
    const fin = () => { document.documentElement.classList.remove('rh-imprimiendo'); c.innerHTML = ''; window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    setTimeout(() => window.print(), 120);
  }

  function editarPlantilla(p, copiaDe) {
    const base = copiaDe || p;
    const v = ventana({
      titulo: p ? 'Cambiar plantilla' : 'Copiar y cambiar', sub: esc(copiaDe ? `Copia de «${copiaDe.nombre}». La versión de la empresa reemplaza a la de la firma al hacer documentos.` : 'Plantilla de la empresa'), ancho: 980,
      cuerpo: `<div class="rh-doc-armar rh-doc-editor"><section class="rh-doc-lado"><div class="rh-form">
          ${campoHTML({ k: 'p_nombre', l: 'Nombre', req: 1 }, p ? p.nombre : base.nombre)}
          ${campoHTML({ k: 'p_firmas', l: 'Quién firma', tipo: 'select', op: Object.entries(FIRMAS) }, base.firmas || 'empresa')}
          ${campoHTML({ k: 'p_titulo', l: 'Título', ancho: 1 }, base.titulo || '')}
          ${campoHTML({ k: 'p_dest', l: 'Destinatario', tipo: 'area', ancho: 1 }, base.destinatario || '')}
        </div>
        <div class="m-campo"><label for="pCuerpo">Texto</label><textarea class="m-entrada rh-doc-texto" id="pCuerpo" rows="16">${esc(base.cuerpo || '')}</textarea><span class="m-ayuda">Párrafos separados por una línea vacía. **texto** en negrita. Toca un dato para ponerlo donde está el cursor.</span></div></section>
        <section class="rh-doc-lado"><h3 class="m-seccion-titulo">Datos que se llenan solos</h3><div class="rh-doc-campos">${CAMPOS.map(([k, l]) => `<button type="button" class="m-chip-accion" data-campo="${k}" title="Pone {${k}} en el texto">${esc(l)}</button>`).join('')}</div>
        <p class="m-ayuda">Cualquier otro {nombre_de_dato} se pregunta al hacer el documento (por ejemplo {motivo} o {monto}).</p></section></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async () => {
        const f = leerForm(v.cuerpo, [{ k: 'p_nombre' }, { k: 'p_firmas' }, { k: 'p_titulo' }, { k: 'p_dest' }]);
        const cuerpo = v.cuerpo.querySelector('#pCuerpo').value;
        if (!f.p_nombre) { aviso('Ponle nombre.', 'aviso'); return false; }
        if (!cuerpo.trim()) { aviso('Escribe el texto.', 'aviso'); return false; }
        await D.guardar('plantillas', { ...(p ? { id: p.id } : {}), empresa_id: S.eid, base_id: p ? p.base_id : (copiaDe ? copiaDe.id : ''), grupo: p ? p.grupo : (copiaDe ? copiaDe.grupo : 'Mis plantillas'), nombre: f.p_nombre, firmas: f.p_firmas || 'empresa', titulo: f.p_titulo, destinatario: v.cuerpo.querySelector('[name=p_dest]').value, cuerpo, activa: true });
        aviso('Plantilla guardada.', 'exito', 2500);
      } }]
    });
    const ta = v.cuerpo.querySelector('#pCuerpo');
    v.cuerpo.querySelectorAll('[data-campo]').forEach(b => { b.onclick = () => { const t = `{${b.dataset.campo}}`, i = ta.selectionStart ?? ta.value.length, j = ta.selectionEnd ?? i; ta.value = ta.value.slice(0, i) + t + ta.value.slice(j); ta.focus(); ta.setSelectionRange(i + t.length, i + t.length); }; });
  }

  function pantallaDocs() {
    const puede = A.puedeTrabajar();
    const tabs = [['hacer', 'Hacer'], ['hechos', 'Hechos'], ['carnes', 'Carnés'], ['plantillas', 'Plantillas']];
    luego(() => {
      document.querySelectorAll('[data-dtab]').forEach(b => { b.onclick = () => { X.tab = b.dataset.dtab; X.q = ''; pintar(false); }; });
      const bq = document.getElementById('buscarDocs'); if (bq) bq.oninput = () => { X.q = bq.value; const pos = bq.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarDocs'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      document.querySelectorAll('[data-dpersona]').forEach(b => { b.onclick = () => { const e = S.empleados.find(x => x.id === b.dataset.dpersona); if (e) hacer(e); }; });
      document.querySelectorAll('[data-dver]').forEach(b => { b.onclick = () => verHecho(X.hechos.find(x => x.id === b.dataset.dver)); });
      document.querySelectorAll('[data-pver]').forEach(b => { b.onclick = () => verPlantilla(plantillas().find(x => x.id === b.dataset.pver)); });
      document.querySelectorAll('[data-pcopiar]').forEach(b => { b.onclick = () => editarPlantilla(null, BASE.find(x => x.id === b.dataset.pcopiar)); });
      document.querySelectorAll('[data-plapiz]').forEach(b => { b.onclick = () => editarPlantilla(X.plantillas.find(x => x.id === b.dataset.plapiz)); });
      document.querySelectorAll('[data-pquitar]').forEach(b => { b.onclick = async () => { const p = X.plantillas.find(x => x.id === b.dataset.pquitar); if (p && await confirmar(`Se quita la plantilla «${esc(p.nombre)}» de la empresa${p.base_id ? '; vuelve a usarse la de la firma' : ''}. Los documentos ya hechos no cambian.`, { si: 'Quitar', peligro: true })) { await D.borrar('plantillas', p.id).catch(falla); aviso('Plantilla quitada.', 'exito', 2500); } }; });
      const np = document.getElementById('nuevaPlantilla'); if (np) np.onclick = () => editarPlantilla(null, { nombre: 'Plantilla nueva', grupo: 'Mis plantillas', firmas: 'empresa', titulo: '', destinatario: '', cuerpo: '' });
      document.querySelectorAll('[data-cmarca]').forEach(c => { c.onchange = () => { c.checked ? X.marcadas.add(c.dataset.cmarca) : X.marcadas.delete(c.dataset.cmarca); pintar(false); }; });
      const mc = document.getElementById('marcarCarnes'); if (mc) mc.onchange = ev => { if (ev.target.checked) S.empleados.filter(e => e.estado !== 'baja').forEach(e => X.marcadas.add(e.id)); else X.marcadas.clear(); pintar(false); };
      const ic = document.getElementById('imprimirCarnes'); if (ic) ic.onclick = () => imprimirCarnes(S.empleados.filter(e => X.marcadas.has(e.id)));
    });
    const q = sinTildes(X.q);
    const busc = n => n > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarDocs" type="search" placeholder="Buscar" value="${esc(X.q)}" aria-label="Buscar"></div>` : '';
    let cuerpo = '';
    if (X.tab === 'hacer') {
      const gente = S.empleados.filter(e => !q || sinTildes(nombreDe(e) + ' ' + (e.codigo || '')).includes(q)).sort((a, b) => (a.estado === 'baja') - (b.estado === 'baja') || nombreDe(a).localeCompare(nombreDe(b), 'es'));
      cuerpo = `<div class="m-tarjeta rh-lista">${busc(S.empleados.length)}<p class="m-texto-suave">Elige a la persona y después el documento.</p><ul class="rh-filas">${gente.map(e => `<li><button type="button" class="rh-fila-btn" data-dpersona="${esc(e.id)}" title="Hacer un documento de ${esc(nombreDe(e))}"><span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(e)))}</span><span class="rh-fila-txt"><b>${esc(nombreDe(e))}</b><small>${esc(e.codigo || '')} · ${esc(catNombre('puesto_id', e.puesto_id) || 'Sin puesto')}${e.estado === 'baja' ? ' · de baja' : ''}</small></span>${svg('flecha')}</button></li>`).join('')}</ul></div>`;
    } else if (X.tab === 'hechos') {
      const l = X.hechos.slice().sort((a, b) => String(b.cuando).localeCompare(String(a.cuando))).filter(d => { const e = S.empleados.find(x => x.id === d.empleado_id); return !q || sinTildes([d.numero, d.plantilla, e ? nombreDe(e) : ''].join(' ')).includes(q); });
      cuerpo = `<div class="m-tarjeta rh-lista">${busc(X.hechos.length)}${l.length ? `<ul class="rh-filas">${l.map(d => { const e = S.empleados.find(x => x.id === d.empleado_id); return `<li><span class="rh-doc-ico">${svg('documento')}</span><span class="rh-fila-txt"><b>${esc(d.plantilla)} · No. ${esc(d.numero)}</b><small>${esc(e ? nombreDe(e) : 'Persona quitada')} · ${fecha(d.cuando)} · ${esc(d.por_nombre || '')}</small></span><span class="rh-botones rh-botones-fila"><button type="button" class="m-icono-btn" data-dver="${esc(d.id)}" title="Ver el documento No. ${esc(d.numero)}" aria-label="Ver">${svg('ojo')}</button></span></li>`; }).join('')}</ul>` : '<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>Todavía no hay documentos hechos</b><span>En «Hacer» eliges a la persona y el documento.</span></div>'}</div>`;
    } else if (X.tab === 'carnes') {
      const act = S.empleados.filter(e => e.estado !== 'baja' && (!q || sinTildes(nombreDe(e)).includes(q)));
      const nM = X.marcadas.size;
      cuerpo = `<div class="m-tarjeta rh-lista">${busc(act.length)}<div class="rh-masa${nM ? ' activa' : ''}"><label class="rh-check" title="Marcar o desmarcar a todos"><input type="checkbox" id="marcarCarnes" ${nM && nM === act.length ? 'checked' : ''}><span>${nM ? nM + (nM === 1 ? ' marcada' : ' marcadas') : 'Marcar todas'}</span></label><span class="rh-botones">${btn('imprimirCarnes', 'Imprimir carnés', 'imprimir', 'm-btn-primario m-btn-sm rh-salida', 'Diez carnés por hoja carta, para recortar', nM ? '' : 'disabled')}</span></div>
        <p class="m-ayuda">Tamaño tarjeta (8.6 × 5.4 cm). Si la persona tiene un documento «Fotografía», sale su foto.</p>
        <ul class="rh-filas rh-carnes-lista">${act.map(e => { const foto = tieneFoto(e); return `<li><label class="rh-check"><input type="checkbox" data-cmarca="${esc(e.id)}" ${X.marcadas.has(e.id) ? 'checked' : ''}><span class="rh-fila-txt"><b>${esc(nombreDe(e))}</b><small>${esc(e.codigo || '')} · ${esc(catNombre('puesto_id', e.puesto_id) || 'Sin puesto')}</small></span></label><span class="m-estado ${foto ? 'aprobado' : 'pendiente'}" title="${foto ? 'Tiene el documento «Fotografía»: su carné sale con foto' : 'No tiene el documento «Fotografía»: su carné sale con sus iniciales. Súbala en su ficha › Documentos'}">${foto ? 'Con foto' : 'Sin foto'}</span></li>`; }).join('')}</ul></div>`;
    } else {
      const todas = plantillas();
      cuerpo = `<div class="m-tarjeta rh-lista">${window.RRHHBuscador.caja('buscarPlantillas', 'Buscar plantilla', todas.length, 12)}<ul class="rh-filas">${todas.map(p => `<li><span class="rh-doc-ico">${svg('documento')}</span><span class="rh-fila-txt"><b>${esc(p.nombre)}</b><small>${p.propia ? 'Versión de la empresa' + (p.base_id ? ' (copia de la de la firma)' : '') + ' · firma' : p.tapada ? 'La empresa usa su versión · firma' : 'Firma'} ${esc(FIRMAS[p.firmas || 'empresa'].toLowerCase())}</small></span>
          <span class="rh-botones rh-botones-fila"><button type="button" class="m-icono-btn" data-pver="${esc(p.id)}" title="Ver «${esc(p.nombre)}» como sale en papel" aria-label="Ver">${svg('ojo')}</button>${puede ? (p.propia ? `<button type="button" class="m-icono-btn" data-plapiz="${esc(p.id)}" title="Cambiar el texto" aria-label="Cambiar">${svg('lapiz')}</button><button type="button" class="m-icono-btn" data-pquitar="${esc(p.id)}" title="Quitar esta versión" aria-label="Quitar">${svg('basura')}</button>` : p.tapada ? '' : `<button type="button" class="m-chip-accion rh-copiar" data-pcopiar="${esc(p.id)}" title="Hace una copia para la empresa y la abre para cambiarla" aria-label="Copiar y cambiar">${svg('copiar')}<span>Copiar y cambiar</span></button>`) : ''}</span></li>`).join('')}</ul></div>`;
    }
    const pest = `<nav class="rh-area rh-area-local" aria-label="Documentos"><span class="rh-area-tabs">${tabs.map(([k, t]) => `<button type="button" class="rh-area-tab" data-dtab="${k}" ${X.tab === k ? 'aria-current="true"' : ''} title="${X.tab === k ? 'Estás en ' : 'Ver '}${esc(t.toLowerCase())}">${esc(t)}${k === 'hechos' && X.hechos.length ? `<span class="rh-chip-n">${X.hechos.length}</span>` : ''}</button>`).join('')}</span></nav>`;
    const accion = X.tab === 'plantillas' && puede ? btn('nuevaPlantilla', 'Plantilla nueva', 'mas', 'm-btn-primario', 'Una plantilla de la empresa desde cero') : '';
    return pest + encabezado(esc(S.emp.nombre), 'Documentos', 'Contratos, constancias, cartas y carnés que se llenan con la ficha. Cada documento lleva número y sello, y queda una copia en el expediente de la persona.', accion) + cuerpo;
  }
  const tieneFoto = e => S.docs.some(x => x.empleado_id === e.id && /^foto/i.test(x.tipo || ''));
  async function verPlantilla(p) {
    if (!p) return;
    const base = datosDe({});
    const deEmpresa = ['empresa', 'empresa_nit', 'empresa_direccion', 'patronal', 'empresa_telefono', 'representante', 'cargo_representante', 'fecha'];
    const datos = {};
    [...new Set(Object.keys(base).concat(CAMPOS.map(c => c[0])))].forEach(k => { datos[k] = deEmpresa.includes(k) ? base[k] : `[${etiqueta(k)}]`; });
    datos.isr_mensual = '';
    const ex = {};
    extrasDe(p).forEach(k => { ex[k] = `[${etiqueta(k)}]`; });
    const [logo, sello] = await Promise.all([imagenEmpresa(S.emp.logo_archivo_id), imagenEmpresa(S.emp.sello_archivo_id)]);
    ventana({ titulo: p.nombre, sub: esc('Así sale en papel. Lo que va entre [corchetes] se llena con la ficha de cada persona.'), ancho: 880,
      cuerpo: `<div class="rh-boleta-vista">${docHTML(p, datos, ex, llenar(p.cuerpo, { ...datos, ...ex }), { logo, sello, borrador: true })}</div>`,
      botones: [{ txt: 'Cerrar', clase: 'm-btn-primario' }] });
  }
  async function verHecho(d) {
    if (!d) return;
    const a = await D.verArchivo(d.archivo_id).catch(falla);
    if (!a) { aviso('No se encontró la copia.', 'aviso'); return; }
    const v = ventana({ titulo: `${d.plantilla} · No. ${d.numero}`, sub: esc(fecha(d.cuando) + ' · ' + (d.por_nombre || '')), ancho: 880, cuerpo: `<iframe class="rh-visor-pdf rh-visor-html" sandbox="allow-same-origin allow-modals" src="${a.url}" title="${esc(d.plantilla)}"></iframe>`,
      botones: [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime este documento', accion: vv => { const fr = vv.cuerpo.querySelector('iframe'); try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (err) { falla(err); } return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] });
    v.alCerrar = () => setTimeout(() => URL.revokeObjectURL(a.url), 1000);
  }

  A.EXT.cargar.push(async eid => {
    if (X.eid !== eid) { X.eid = eid; X.tab = 'hacer'; X.q = ''; X.marcadas.clear(); }
    if (A.puedeTrabajar()) { const [p, h] = await Promise.all([D.listar('plantillas', { empresa_id: eid }), D.listar('documentos_generados', { empresa_id: eid })]); X.plantillas = p; X.hechos = h; } else { X.plantillas = []; X.hechos = []; }
  });
  A.EXT.menu.push({ sec: 'documentos', ico: 'documento', txt: 'Documentos', grupo: 'Documentos', puede: () => A.puedeTrabajar() });
  A.EXT.pantallas.documentos = { puede: () => A.puedeTrabajar(), pintar: async () => pantallaDocs() };
  A.EXT.hacerDocumento = (e, pid, pre, opts) => hacer(e, pid, pre, opts);
  A.EXT.selloSVG = emp => selloSVG(emp);
  if (!A.ICO.copiar) A.ICO.copiar = '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>';
  const st = document.createElement('style'); st.textContent = CSS_DOC; document.head.appendChild(st);
  window.RRHHDocumentos = { BASE, datosDe, llenar, faltantes, extrasDe, X, generarDirecto, imprimirDocs };
})();
