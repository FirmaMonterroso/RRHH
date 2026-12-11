Guia.registrar('liquidaciones', ({ svg, IC, btn, chip, chips, cif, cifs, fila, tabla, d, cajita, hoja, campo, botones, ok, suave, barra, h4 }) => {
  const BAJAS = [
    ['Héctor Rolando Batz Cuxil', 'Fin del contrato el 15/11/2026 · Vendedor de ruta', chip('Por aprobar', 'ambar'), 'Q 3,412.80', ''],
    ['Luis Fernando Cabrera Solís', 'Renuncia el 30/09/2026 · Maestro panadero', chip('Sin preparar', 'gris'), 'Q 8,356.98', 'filaLuis'],
    ['Brenda Lisseth Ajú Coy', 'Despido injustificado el 31/07/2026 · Vendedora de mostrador', chip('Aprobada y cerrada', 'verde'), 'Q 18,640.25', '']
  ];
  const lista = todas => `${barra(suave('Las prestaciones de quien sale de la empresa y su finiquito para firmar. Se dan de baja desde la ficha de cada persona.'), btn('Simular liquidación', 'simular'), 'cabeza')}
    ${chips([chip('Pendientes', todas ? '' : 'on', 'cPend'), chip('Todas', todas ? 'on' : '', 'cTodas')], 'vistas')}
    ${tabla(['Persona', 'Estado', 'Líquido'], BAJAS.filter((x, i) => todas || i < 2).map(([n, s, e, q, g]) => fila([`<b>${n}</b><br><small>${s}</small>`, e, d(`${q}<br><small>líquido</small>`)], g)), 'lista')}`;
  const ESTADO = {
    sin: [chip('Sin preparar', 'gris'), 'Se ve el cálculo; prepárala para cambiar renglones y aprobarla.', [btn('Preparar liquidación', 'preparar', true), btn('Finiquito', 'finiquito')]],
    prep: [chip('En preparación', 'ambar'), 'Se puede corregir.', [btn('Enviar a aprobar', 'enviar', true), btn('Finiquito', 'finiquito'), btn('Quitar', 'quitar')]],
    por: [chip('Por aprobar', 'ambar'), 'Falta que el administrador de la empresa la apruebe.', [btn('Aprobar y cerrar', 'aprobar', true), btn('Devolver', 'devolver'), btn('Finiquito', 'finiquito')]],
    cerrada: [chip('Aprobada y cerrada', 'verde'), 'Aprobada por Lucía Herrera el 10/12/2026.', [btn('Reabrir', 'reabrir'), btn('Finiquito', 'finiquito')]]
  };
  const lapiz = g => btn(svg(IC.lapiz), g);
  const detalle = o => {
    const op = Object.assign({ est: 'sin', vac: false }, o || {});
    const [ch, txt, acc] = ESTADO[op.est], edita = op.est === 'prep';
    const R = [
      ['Salario de septiembre', '30 días de 30 (del 01/09/2026 al 30/09/2026)', 'Q 5,900.00', false, 'Normalmente se paga en la planilla del mes; inclúyelo solo si no va ahí.', ''],
      ['Aguinaldo proporcional', 'Q 5,900.00 × 304 / 365 días (del 01/12/2025 al 30/09/2026)', 'Q 4,913.97', true, '', ''],
      ['Bono 14 proporcional', 'Q 5,900.00 × 92 / 365 días (del 01/07/2026 al 30/09/2026)', 'Q 1,487.12', true, '', ''],
      ['Vacaciones no gozadas', op.vac ? '9.95 días proporcionales + 3 días de años anteriores × Q 196.67 diario' : '9.95 días proporcionales (15 por año, desde el 01/02/2026) × Q 196.67 diario', op.vac ? 'Q 2,545.89' : 'Q 1,955.89', true, '', 'rVac'],
      ['Indemnización (Art. 82)', '(Q 5,900.00 + 1/6 aguinaldo Q 983.33 + 1/6 Bono 14 Q 983.33) × 973 / 365 días', 'Q 20,970.59', false, 'No corresponde por renuncia; inclúyela con el lápiz si se acordó pagarla.', 'rInd']
    ];
    const total = op.vac ? 'Q 8,946.98' : 'Q 8,356.98';
    const filas = R.map(([t, det, m, incl, nota, g]) => fila([`<b>${t}</b>${incl ? '' : ' ' + chip('No se paga', 'gris')}<br><small>${det}${nota ? ' · <i>' + nota + '</i>' : ''}</small>`, d(m), edita ? lapiz(g === 'rVac' ? 'lapizVac' : '') : ''], g));
    return `${barra(`${ch} ${txt}`, `<span style="display:inline-flex;gap:8px">${acc.join('')}</span>`, 'estado')}
      ${cifs([cif('Prestaciones', total, 'Renuncia el 30/09/2026'), cif('Descuentos', 'Q 0.00', 'sin descuentos'), cif('Líquido a pagar', total, 'tiempo laborado: 2 años, 8 meses')], 'kpis')}
      <div style="display:grid;grid-template-columns:1.7fr 1fr;gap:10px">
        <div><div class="gv-barra-t">${h4('Lo que se le paga')}${edita ? btn('Agregar renglón', 'agregar') : ''}</div>${tabla(['Concepto', 'Quetzales', ''], filas, 'renglones')}${barra('<b>Líquido a pagar</b>', `<b>${total}</b>`, 'total')}</div>
        <div data-g="bases">${h4('De dónde salen las bases')}<div class="gv-cifs" style="grid-template-columns:1fr 1fr">${cif('Promedio de 6 meses', 'Q 5,900.00')}${cif('Promedio de 3 meses', 'Q 5,900.00')}${cif('Base del aguinaldo', 'Q 5,900.00')}${cif('Base del Bono 14', 'Q 5,900.00')}</div>${cif('Base de la indemnización', 'Q 7,866.67', '6 meses + 1/6 aguinaldo + 1/6 Bono 14')}</div>
      </div>`;
  };
  const volver = botones([btn('‹ Luis Fernando Cabrera Solís', 'volver')]);
  const enDetalle = o => ({ et: 'Luis Fernando Cabrera Solís · Maestro panadero · período del 01/02/2024 al 30/09/2026', h3: 'Liquidación', arriba: volver, area: detalle(o) });
  const conAviso = (t, o) => Object.assign(enDetalle(o), { arriba: volver + ok(t) });
  const hojaVac = hoja('Vacaciones no gozadas', `<div class="gv-arch">${cajita(true)}<span>Se paga en esta liquidación</span><span></span></div>
    ${campo('Días de vacaciones de años anteriores sin gozar', '3', 'diasAnt')}${suave('Vacío: los del saldo de Vacaciones. Se suman a los proporcionales y el monto se recalcula.')}
    ${campo('Monto', 'Q 1,955.89')}${suave('Calculado: Q 1,955.89 (cámbialo solo si no quieres el cálculo)')}${campo('Motivo del cambio', '&nbsp;')}`, botones([btn('Cancelar'), btn('Guardar', 'guardarR', true)]));
  const hojaAprobar = hoja('Aprobar y cerrar · Luis Fernando Cabrera Solís · Renuncia', `${cifs([cif('Prestaciones', 'Q 8,946.98'), cif('Descuentos', 'Q 0.00'), cif('Líquido', 'Q 8,946.98')], 'resumen')}${suave('Al cerrarla se guardan las cifras de hoy y el finiquito sale con ellas. Para corregirla hay que reabrirla con un motivo.')}`, botones([btn('Cancelar'), btn('Aprobar y cerrar', 'aprobarSi', true)]));
  const hojaFiniquito = hoja('Finiquito', `<div data-g="doc"><div class="gv-barra-t"><b>Panificadora La Espiga, S. A.</b><span><b>Liquidación y finiquito</b><br><small>Prestaciones laborales</small></span></div>
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)">${campo('Trabajador', 'Luis Fernando Cabrera Solís')}${campo('Fecha de ingreso', '01/02/2024')}${campo('Fecha de salida', '30/09/2026')}</div>
    ${tabla(['Concepto', 'Quetzales'], [fila(['Aguinaldo proporcional', d('Q 4,913.97')]), fila(['Bono 14 proporcional', d('Q 1,487.12')]), fila(['Vacaciones no gozadas', d('Q 2,545.89')]), fila(['<b>Líquido a recibir</b>', d('<b>Q 8,946.98</b>')])])}
    ${suave('Yo, Luis Fernando Cabrera Solís, hago constar que recibí de Panificadora La Espiga, S. A. la cantidad de Q 8,946.98 por el pago de las prestaciones laborales detalladas en este documento.')}
    <div class="gv-barra-t" data-g="firmas"><span>Firma del trabajador</span><span>Huella</span><span>Por La Espiga</span></div></div>`, botones([btn('Imprimir', 'imprimir'), btn('Cerrar', '', true)]));
  const hojaSimular = hoja('Simular liquidación', `${suave('Elige a la persona. Después cambias la fecha y el motivo; no se guarda nada.')}${campo('Persona', 'Byron Estuardo Chávez Ajú', 'persona')}`, botones([btn('Cancelar'), btn('Simular', 'simularSi', true)]));
  const simulacion = `<div class="gv-sinmov" data-g="simCampos"><span><b>Simulación:</b> Byron Estuardo Chávez Ajú sigue trabajando en la empresa. Calcula cuánto le tocaría si saliera en esta fecha; no se guarda nada.</span>
      <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr);width:100%;margin:0">${campo('Fecha de salida', '10/12/2026')}${campo('Motivo de la salida', 'Despido injustificado')}${campo('Días de vacaciones de años anteriores', 'Según su saldo')}</div></div>
    ${barra(`${chip('Simulación', 'ambar')} Cambia la fecha o el motivo y el cálculo se actualiza.`, btn('Ver simulación', 'verSim'), 'estado')}
    ${cifs([cif('Prestaciones', 'Q 28,327.44', 'Despido injustificado el 10/12/2026'), cif('Descuentos', 'Q 0.00', 'sin descuentos'), cif('Líquido a pagar', 'Q 28,327.44', 'tiempo laborado: 3 años, 9 meses, 10 días')], 'kpis')}
    ${tabla(['Concepto', 'Quetzales'], [
      fila([`<b>Salario de diciembre</b> ${chip('No se paga', 'gris')}`, d('Q 1,322.58')]),
      fila(['<b>Aguinaldo 2026 pendiente</b><br><small>Q 4,100.00 × 365 / 365 días · Quítalo con el lápiz si ya se le pagó fuera del sistema.</small>', d('Q 4,100.00')], 'pendiente'),
      fila(['<b>Aguinaldo proporcional</b>', d('Q 112.33')]),
      fila(['<b>Bono 14 proporcional</b>', d('Q 1,830.96')]),
      fila(['<b>Vacaciones no gozadas</b>', d('Q 1,600.68')]),
      fila(['<b>Indemnización (Art. 82)</b>', d('Q 20,683.47')], 'simInd')
    ], 'simRenglones')}`;
  return {
    titulo: 'Cómo se trabaja Liquidaciones', pantalla: { titulo: 'Liquidaciones', menu: 6, herm: [['Aguinaldo y Bono 14', 'Liquidaciones', 'A la fecha'], 1] },
    para: 'Las prestaciones de quien sale de la empresa, renglón por renglón, hasta el finiquito para firmar; también se simula la de alguien que sigue trabajando.',
    caps: [
      { k: 'calculo', t: '1 · La lista y el cálculo', e0: { h3: 'Liquidaciones', area: lista(false) }, tomas: [
        { t: 'Aquí sale quien ya se dio de baja desde su ficha, con el estado de su liquidación y su líquido.', en: 'lista', ms: 4800 },
        { t: '«Pendientes» muestra las que faltan de preparar o de cerrar; «Todas», también las cerradas.', en: 'cTodas', clic: true, luego: { area: lista(true) }, ms: 4400 },
        { t: 'Al tocar a la persona se abre su liquidación.', en: 'filaLuis', clic: true, luego: enDetalle() },
        { t: 'Arriba, el total de prestaciones, los descuentos y el líquido a pagar, con el tiempo laborado.', en: 'kpis', ms: 4600 },
        { t: 'Cada renglón dice cómo se calculó. Lo que no corresponde por el motivo de la salida sale como «No se paga».', en: 'rInd', ms: 5200 },
        { t: 'A un lado, de dónde salen las bases: promedio de 6 meses, de 3 meses y las del aguinaldo y el Bono 14.', en: 'bases', ms: 5000 }
      ] },
      { k: 'renglones', t: '2 · Preparar y cambiar renglones', e0: enDetalle(), tomas: [
        { t: '«Preparar liquidación» la guarda para poder cambiar renglones, enviarla a aprobar y cerrarla.', en: 'preparar', clic: true, luego: conAviso('Liquidación preparada.', { est: 'prep' }), ms: 4600 },
        { t: 'Ahora cada renglón tiene su lápiz: monto, si se paga y el motivo.', en: 'lapizVac', clic: true, luego: { hoja: hojaVac } },
        { t: 'En vacaciones también se anotan los días de años anteriores sin gozar; vacío, se toman del saldo de Vacaciones.', en: 'diasAnt', ms: 5000 },
        { t: '«Guardar» recalcula el monto y el líquido.', en: 'guardarR', clic: true, luego: Object.assign(conAviso('Guardado.', { est: 'prep', vac: true }), { hoja: null }) },
        { t: '«Agregar renglón» suma un pago o un descuento que no calcula el sistema. Queda anotado quién lo agregó.', en: 'agregar', ms: 4800 }
      ] },
      { k: 'cerrar', t: '3 · Aprobar y el finiquito', e0: enDetalle({ est: 'prep', vac: true }), tomas: [
        { t: 'RRHH la manda al administrador con «Enviar a aprobar».', en: 'enviar', clic: true, luego: conAviso('Enviada al administrador.', { est: 'por', vac: true }) },
        { t: 'El administrador la revisa y usa «Aprobar y cerrar»; «Devolver» la regresa para corregir.', en: 'aprobar', clic: true, luego: { hoja: hojaAprobar }, ms: 4400 },
        { t: 'Al cerrarla se guardan las cifras de hoy y el finiquito sale con ellas.', en: 'aprobarSi', clic: true, luego: Object.assign(conAviso('Liquidación aprobada y cerrada. El finiquito está listo para firmar.', { est: 'cerrada', vac: true }), { hoja: null }), ms: 4400 },
        { t: '«Finiquito» lo muestra con los renglones que se pagan y el texto de recibido.', en: 'finiquito', clic: true, luego: { hoja: hojaFiniquito, hojaAncha: true } },
        { t: 'Lleva las firmas y la huella del trabajador. «Imprimir» lo saca en hoja carta.', en: 'firmas', ms: 4400 }
      ] },
      { k: 'simular', t: '4 · Simular una liquidación', e0: { h3: 'Liquidaciones', area: lista(false) }, tomas: [
        { t: '«Simular liquidación» calcula cuánto le tocaría a alguien que sigue trabajando, sin guardar nada.', en: 'simular', clic: true, luego: { hoja: hojaSimular }, ms: 4600 },
        { t: 'Se elige a la persona de la lista.', en: 'persona' },
        { t: '«Simular» abre su cálculo.', en: 'simularSi', clic: true, luego: { hoja: null, et: 'Byron Estuardo Chávez Ajú · Ayudante de panadería · entró el 01/03/2023', h3: 'Simular liquidación', area: simulacion } },
        { t: 'Se cambia la fecha de salida, el motivo y los días de vacaciones de años anteriores: el cálculo se actualiza solo.', en: 'simCampos', ms: 5200 },
        { t: 'Si sale antes de que se le pague el aguinaldo o el Bono 14 del período anterior, aparece como pendiente.', en: 'pendiente', ms: 5000 },
        { t: '«Ver simulación» la muestra para imprimir. Dice que es un cálculo de prueba, no un finiquito.', en: 'verSim', ms: 4600 }
      ] }
    ],
    pasos: [
      { t: 'Aquí sale quien ya se dio de baja <b>desde su ficha</b>. <b>«Pendientes»</b> muestra las que faltan de preparar o de cerrar; <b>«Todas»</b>, también las cerradas.', ir: { ruta: '#/e/{eid}/liquidaciones', foco: '[data-lvista]' }, irTxt: 'Ir a la lista' },
      { t: 'Toca a la persona para ver su cálculo: aguinaldo y Bono 14 proporcionales, vacaciones no gozadas e indemnización, con las bases de donde salen.', ir: { ruta: '#/e/{eid}/liquidaciones', foco: '[data-liq]' }, irTxt: 'Ir a una persona' },
      { t: '<b>«Preparar liquidación»</b> la guarda. Desde ahí cada renglón tiene su <b>lápiz</b> para cambiar el monto, si se paga y el motivo; <b>«Agregar renglón»</b> suma un pago o un descuento que no calcula el sistema.' },
      { t: 'RRHH la manda con <b>«Enviar a aprobar»</b> y el administrador usa <b>«Aprobar y cerrar»</b>. Cerrada, sus cifras ya no cambian; para corregirla se reabre con un motivo.' },
      { t: '<b>«Finiquito»</b> lo muestra listo para imprimir en hoja carta, con las firmas y la huella del trabajador.' },
      { t: 'Para saber cuánto le tocaría a alguien que sigue trabajando, usa <b>«Simular liquidación»</b>: eliges a la persona, la fecha y el motivo, y no se guarda nada.', ir: { ruta: '#/e/{eid}/liquidaciones', foco: '#simular' }, irTxt: 'Ir a «Simular liquidación»' }
    ]
  };
});
