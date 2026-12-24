Guia.registrar('empleado', ({ btn, chip, chips, cif, fila, tabla, d, hoja, campo, botones, ok, ojo, suave, h4 }) => {
  const dg = g => g ? ` data-g="${g}"` : '';
  const dato = (et, v) => `<div style="margin-top:5px;font-size:12px"><small style="display:block;color:var(--text-muted);font-size:10.5px">${et}</small>${v}</div>`;
  const cabeza = baja => `<div style="display:grid;grid-template-columns:1fr auto;gap:14px;align-items:start;margin-bottom:8px">
      <div data-g="cabeza"><p class="gv-suave" style="margin:0 0 6px">Ayudante de panadería · Producción · 4 meses y 7 días de antigüedad</p>${chips(baja ? [chip('De baja desde el 10/12/2026', 'rojo', 'estado')] : [chip('Activo', 'verde', 'estado'), chip('A plazo fijo hasta el 02/02/2027', 'ambar')])}</div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">${cif('Perfil', '64%', '', 'perfil')}${botones(baja ? [btn('Liquidación', 'liquidacion', true), btn('Reingresar', 'reingresar'), btn('Deshacer la baja', 'deshacer')] : [btn('Dar de baja', 'baja'), btn('Portal', 'portal'), btn('Simular liquidación', 'simular')], 'acciones')}</div></div>`;
  const falta = `<div data-g="falta" style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px"><b style="font-size:12px">Falta para completar el perfil</b> <span class="gv-suave">· toca uno para llenarlo</span>${chips([chip('NIT', '', 'fNit'), chip('Afiliación al IGSS'), chip('Código de ocupación (IGSS)'), chip('Documento: Contrato de trabajo', '', 'fDoc')])}</div>`;
  const sec = (t, datos, g, gl) => `<div${dg(g)} style="padding:8px 10px;border:1px solid var(--border);border-radius:8px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12.5px">${t}</b>${btn('✎', gl)}</div>${datos.map(([a, b]) => dato(a, b)).join('')}</div>`;
  const secciones = `<div data-g="secciones" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
    ${sec('Datos personales', [['DPI', '3012 54870 0101'], ['Fecha de nacimiento', '12/12/2001 (24 años)']], 'sPersonales')}
    ${sec('Contacto', [['Teléfono', '5512 3478'], ['Contacto de emergencia', 'Marta Sicán · Madre']])}
    ${sec('Trabajo', [['Puesto', 'Ayudante de panadería'], ['Horario', 'Planta de madrugada']], 'sTrabajo', 'lapizTrabajo')}
    ${sec('IGSS', [['Afiliación al IGSS', '—'], ['Cotiza al IGSS', 'Sí']])}
    ${sec('Datos para el MINTRAB', [['Pueblo de pertenencia', 'Maya'], ['Cantidad de hijos', '0']])}
    ${sec('Salario y pago', [['Salario mensual', 'Q 4,000.00'], ['Bonificación incentivo', 'Q 250.00']], 'sPago')}</div>`;
  const anioSal = (y, m, min, n) => fila([`<b>${y}</b>`, `<b>${m}</b>${n ? `<br><small>${n}</small>` : ''}`, d(`<small>Mínimo ${min}</small>`)]);
  const salAnio = nuevo => `<div data-g="salAnio" style="padding:8px 10px;border:1px solid var(--border);border-radius:8px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12.5px">Salario por año</b>${btn('✎', 'lapizAnio')}</div>${tabla(['Año', 'Salario', ''], [anioSal('2026', 'Q 4,600.00', 'Q 4,002.28'), nuevo ? anioSal('2025', 'Q 4,000.00', 'Q 3,723.05') : anioSal('2025', 'Q 4,600.00', 'Q 3,723.05', 'Sin escribir: usa el de hoy.'), nuevo ? anioSal('2024', 'Q 3,384.59', 'Q 3,384.59') : anioSal('2024', 'Q 4,600.00', 'Q 3,384.59', 'Sin escribir: usa el de hoy.')])}</div>`;
  const hojaAnio = () => hoja('Salario por año · Trabajador Ejemplo 3', `${suave('Lo que ganaba cada año, para trabajar planillas de años anteriores. Sin la bonificación incentivo.')}<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)">${campo('2025', '4,000.00', 'anio2025')}${campo('2024', '3,384.59', 'anio2024')}</div>${chips([chip('Usar mínimo de 2024', '', 'usarMin')])}${suave('Al guardar: 2024 queda en Q 3,384.59; 2025 queda en Q 4,000.00. El salario de hoy y las planillas cerradas no cambian.', 'resumenAnio')}`, botones([btn('Cancelar'), btn('Guardar', 'guardarAnio', true)]));
  const hojaPago = () => hoja('Editar · Trabajador Ejemplo 3', `<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)">${campo('Salario mensual', '5,000.00')}${campo('El salario nuevo vale desde', 'Octubre 2026', 'valeDesde')}</div>${suave('Antes de octubre 2026 sigue con Q 4,600.00.')}`, botones([btn('Cancelar'), btn('Guardar', 'guardarPago', true)]));
  const hojaTrabajo = () => hoja('Editar · Trabajador Ejemplo 5', `<p class="gv-suave">Trabajo. Cada cambio queda en su historia.</p>
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="camposTrabajo">${campo('Fecha de ingreso', '03/08/2026')}${campo('Departamento', 'Producción')}${campo('Puesto', 'Ayudante de panadería')}${campo('Sucursal', 'Planta Mixco')}${campo('Centro de costo', 'Planta')}${campo('Horario', 'Planta de madrugada')}${campo('Tipo de contrato', 'A plazo fijo')}${campo('Fin del contrato', '02/02/2027', 'finContrato')}${campo('Día de descanso', 'Domingo')}</div>`, botones([btn('Cancelar'), btn('Guardar', 'guardarSec', true)]));
  const periodos = `<div data-g="periodos">${h4('Períodos de trabajo')}${tabla(['', 'Período', 'Estado', ''], [fila(['1', '<b>03/08/2026 – sigue</b><br><small>4 meses y 7 días</small>', chip('Actual', 'verde'), d(btn('✎', 'lapizPeriodo'))])])}<p class="gv-suave" style="margin:6px 0 0">La antigüedad que cuenta es de <b>4 meses y 7 días</b>, desde el 03/08/2026.</p></div>`;
  const docs = `<div data-g="docs">${h4('Documentos')}<div style="margin:4px 0 6px">${botones([btn('Hacer documento', 'hacer'), btn('Subir documento', 'subir')])}</div>${tabla(['Documento', d('')], [fila(['<b>DPI</b><br><small>dpi-trabajador-ejemplo-5.pdf</small>', d(`${btn('Ver')} ${btn('Quitar')}`)], 'doc1'), fila(['<b>Tarjeta de salud</b><br><small>salud-trabajador-ejemplo-5.pdf · vence el 15/01/2027</small>', d(chip('En 36 días', 'ambar'))])])}</div>`;
  const historia = `<div data-g="historia">${h4('Historia')}${tabla(['Cambio', 'Quién y cuándo'], [fila(['<b>Salario mensual</b><br><small><s>Q 3,800.00</s> → Q 4,000.00</small>', '<small>RRHH Ejemplo · 01/10/2026 09:15</small>']), fila(['<b>Horario</b><br><small><s>Oficina</s> → Planta de madrugada</small>', '<small>RRHH Ejemplo · 04/08/2026 08:40</small>']), fila(['<b>Alta en el expediente</b>', '<small>RRHH Ejemplo · 03/08/2026 10:02</small>'])])}</div>`;
  const hojaSubir = () => hoja('Subir documento · Trabajador Ejemplo 5', `<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)">${campo('Tipo de documento', 'Contrato de trabajo', 'tipoDoc')}${campo('Vence', '02/02/2027')}</div>${campo('Archivo', 'contrato-trabajador-ejemplo-5.pdf')}${suave('Si tiene vencimiento, avisa 60 días antes.')}`, botones([btn('Cancelar'), btn('Subir', 'subirOk', true)]));
  const hojaBaja = () => hoja('Dar de baja · Trabajador Ejemplo 5', `<p class="gv-suave">Sale de la lista de activos y queda en «De baja». Después se prepara su liquidación con el botón «Liquidación» de su ficha.</p>
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="camposBaja">${campo('Fecha de baja', '10/12/2026')}${campo('Tipo de baja', 'Renuncia')}</div>${campo('Motivo', 'Se muda a Quetzaltenango.')}`, botones([btn('Cancelar'), btn('Dar de baja', 'darBaja', true)]));
  const nota = ojo('<b>Renuncia</b> el 10/12/2026 · Se muda a Quetzaltenango. Su liquidación y el finiquito están en «Liquidación».', 'nota');
  const base = { et: 'EMP-006 · Panificadora La Espiga, S. A.', h3: 'Trabajador Ejemplo 5' };
  return {
    titulo: 'Cómo se trabaja la ficha del empleado', pantalla: { titulo: 'Ficha del empleado', menu: 1 },
    para: 'Todo lo de una persona en una sola pantalla: sus datos por partes, sus períodos de trabajo, sus documentos, su historia de cambios y su salida.',
    caps: [
      { k: 'vistazo', t: '1 · La ficha de un vistazo', e0: Object.assign({ area: cabeza(false) + falta + secciones }, base), tomas: [
        { t: 'Arriba, su código, su puesto, su departamento, su antigüedad y si está activa. Si el contrato es a plazo, dice hasta cuándo.', en: 'cabeza', ms: 5200 },
        { t: 'El anillo dice qué tan completo está su perfil.', en: 'perfil' },
        { t: '«Falta para completar el perfil»: cada dato que falta se toca y abre justo la parte donde va.', en: 'falta', ms: 4800 },
        { t: 'Los datos van por partes: personales, contacto, trabajo, IGSS, MINTRAB y salario y pago.', en: 'secciones', ms: 4800 }
      ] },
      { k: 'editar', t: '2 · Editar por partes', e0: Object.assign({ area: falta + secciones }, base), tomas: [
        { t: 'Cada parte tiene su lápiz: se cambia solo esa parte, sin abrir toda la ficha.', en: 'lapizTrabajo', clic: true, luego: { hoja: hojaTrabajo(), hojaAncha: true } },
        { t: '«Fin del contrato» se llena solo si es a plazo fijo o por obra.', en: 'finContrato' },
        { t: '«Guardar» guarda esa parte. Si algo no cuadra, como un DPI sin 13 números, avisa qué revisar.', en: 'guardarSec', clic: true, luego: { hoja: null, arriba: ok('Guardado.') }, ms: 4600 },
        { t: 'Un dato que falta, como el NIT, se toca aquí y abre su parte para llenarlo.', en: 'fNit' }
      ] },
      { k: 'salanio', t: '3 · Salario por año', e0: Object.assign({ area: salAnio(false) }, base, { h3: 'Trabajador Ejemplo 3', et: 'EMP-003 · Panificadora La Espiga, S. A.' }), tomas: [
        { t: '«Salario por año» dice cuánto ganaba la persona cada año que trabajó, junto al salario mínimo de ese año.', en: 'salAnio', ms: 4800 },
        { t: 'Su lápiz abre los años anteriores. El monto se escribe a mano.', en: 'lapizAnio', clic: true, luego: { hoja: hojaAnio(), hojaAncha: true } },
        { t: '«Usar mínimo» pone el salario mínimo de ese año. Si escribes menos, solo avisa.', en: 'usarMin', ms: 4600 },
        { t: 'Antes de guardar dice qué cambia. Las planillas cerradas quedan como están.', en: 'resumenAnio', ms: 4800 },
        { t: 'Las planillas sin cerrar de esos años ya se calculan con el salario de su año.', en: 'guardarAnio', clic: true, luego: { hoja: null, area: salAnio(true) + `<div style="margin-top:8px">${sec('Salario y pago', [['Salario mensual', 'Q 4,600.00']], 'sPago3', 'lapizPago')}</div>`, arriba: ok('Guardado. Quedó anotado en su historia.') }, ms: 4800 },
        { t: 'En un aumento, el salario se cambia con el lápiz de «Salario y pago».', en: 'lapizPago', clic: true, luego: { hoja: hojaPago(), arriba: '' } },
        { t: '«El salario nuevo vale desde» dice en qué mes empieza. Los meses de antes siguen con el salario anterior.', en: 'valeDesde', ms: 5400 }
      ] },
      { k: 'expediente', t: '4 · Períodos, documentos e historia', e0: Object.assign({ area: `${periodos}<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px">${docs}${historia}</div>` }, base), tomas: [
        { t: '«Períodos de trabajo»: cuándo entró y cuándo salió en cada período, y la antigüedad que cuenta. Su lápiz corrige las fechas y la indemnización.', en: 'periodos', ms: 5600 },
        { t: '«Hacer documento» arma un contrato, una constancia o una carta con sus datos, lista para imprimir y firmar.', en: 'hacer', ms: 4600 },
        { t: '«Subir documento» guarda en su expediente el DPI, el contrato o cualquier otro.', en: 'subir', clic: true, luego: { hoja: hojaSubir() } },
        { t: 'Si el documento vence, se pone la fecha y avisa 60 días antes.', en: 'tipoDoc' },
        { t: '«Subir» lo guarda en su expediente. El botón «Ver» lo abre y «Quitar» lo saca del expediente, preguntando antes.', en: 'subirOk', clic: true, luego: { hoja: null }, ms: 4600 },
        { t: '«Historia»: cada cambio con el dato de antes, el nuevo, quién lo hizo y cuándo.', en: 'historia', ms: 4600 }
      ] },
      { k: 'salida', t: '5 · Salida y regreso', e0: Object.assign({ area: cabeza(false) }, base), tomas: [
        { t: 'Mientras está activo, «Portal» le da o le cambia su PIN y «Simular liquidación» calcula cuánto le tocaría si saliera, sin guardar nada.', en: 'simular', ms: 5400 },
        { t: '«Dar de baja» pide la fecha, el tipo de baja y el motivo.', en: 'baja', clic: true, luego: { hoja: hojaBaja() } },
        { t: 'Sale de la lista de activos y queda en «De baja». No se borra nada.', en: 'darBaja', clic: true, luego: { hoja: null, area: cabeza(true) + nota } },
        { t: '«Liquidación» prepara su liquidación de prestaciones y el finiquito para firmar.', en: 'liquidacion' },
        { t: '«Reingresar» abre un período nuevo en su misma ficha si vuelve a trabajar. El tiempo fuera no cuenta.', en: 'reingresar', ms: 4600 },
        { t: '«Deshacer la baja» es para cuando la baja fue un error: vuelve a abrir el mismo período.', en: 'deshacer' }
      ] }
    ],
    pasos: [
      { t: 'La ficha se abre <b>tocando el nombre</b> de la persona en «Empleados» o en el inicio.', ir: { ruta: '#/e/{eid}/empleados', foco: '.rh-empleado-abrir' }, irTxt: 'Ir a la lista' },
      { t: 'Arriba: código, puesto, departamento, antigüedad y el <b>perfil</b>. En <b>«Falta para completar el perfil»</b>, toque un dato y se abre la parte donde va.' },
      { t: 'Cada parte (datos personales, contacto, trabajo, IGSS, MINTRAB, salario y pago) se cambia con <b>su lápiz</b> y <b>«Guardar»</b>. Todo queda en <b>«Historia»</b>.' },
      { t: 'Para años anteriores, el lápiz de <b>«Salario por año»</b>: escribe lo que ganaba o toca <b>«Usar mínimo»</b>. En un aumento, <b>«El salario nuevo vale desde»</b> dice en qué mes empieza. Las planillas cerradas no cambian.' },
      { t: '<b>«Períodos de trabajo»</b> muestra cada entrada y salida; su lápiz corrige las fechas y la indemnización.' },
      { t: 'En <b>«Documentos»</b>: <b>«Subir documento»</b> guarda un archivo y <b>«Hacer documento»</b> arma un contrato, una constancia o una carta.' },
      { t: 'Para la salida: <b>«Dar de baja»</b> con fecha y tipo. Después, <b>«Liquidación»</b>, <b>«Reingresar»</b> o <b>«Deshacer la baja»</b>.' }
    ]
  };
});
