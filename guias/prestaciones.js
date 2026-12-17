Guia.registrar('prestaciones', ({ svg, IC, btn, chip, chips, cif, cifs, fila, tabla, d, cajita, hoja, campo, botones, ok, ojo, suave, barra }) => {
  const GENTE = [
    ['Trabajadora Ejemplo 1', 'Gerente general', '365 / 365', 'Q 14,500.00', 'Q 14,500.00'],
    ['Trabajador Ejemplo 4', 'Maestro panadero', '365 / 365', 'Q 6,100.00', 'Q 6,100.00'],
    ['Trabajador Ejemplo 5', 'Ayudante de panadería', '120 / 365', 'Q 4,000.00', 'Q 1,315.07'],
    ['Trabajadora Ejemplo 4', 'Vendedora de mostrador', '365 / 365', 'Q 4,300.00', 'Q 4,300.00'],
    ['Trabajadora Ejemplo 5', 'Contadora', '365 / 365', 'Q 7,966.67', 'Q 7,966.67']
  ];
  const cabeza = `<div class="gv-barra-t"><span data-g="anio">‹ <b>2026</b> ›</span>${chips([chip('Aguinaldo', 'on', 'cAg'), chip('Bono 14', '', 'cB14')], 'tipos')}</div>
    ${suave('<b>Aguinaldo 2026</b>: del 01/12/2025 al 30/11/2026, se paga en la primera quincena de diciembre de 2026. La base es el promedio de los salarios ordinarios del período, sin horas extra ni bonificación incentivo; quien entró después recibe la parte de los días que trabajó.', 'nota')}`;
  const sinPreparar = () => `${cabeza}<div class="gv-sinmov" data-g="vacio"><b>Aguinaldo 2026 no se ha preparado</b><span>11 personas trabajan al 30/11/2026. Quien salió antes lo recibe en su liquidación.</span>${btn('Preparar planilla', 'preparar', true)}</div>`;
  const ESTADO = {
    prep: [chip('En preparación', 'ambar'), 'Se puede corregir.', [btn('Enviar a aprobar', 'enviar', true)]],
    por: [chip('Por aprobar', 'ambar'), 'Falta que el administrador de la empresa la apruebe.', [btn('Aprobar y cerrar', 'aprobar', true), btn('Devolver', 'devolver')]],
    cerrada: [chip('Aprobada y cerrada', 'verde'), 'Aprobada por Administrador Ejemplo el 10/12/2026.', [btn('Reabrir', 'reabrir')]]
  };
  const lista = o => {
    const op = Object.assign({ est: 'prep', aMano: false, marc: false }, o || {});
    const [ch, txt, acc] = ESTADO[op.est];
    const salidas = `<span data-g="salidas" style="display:inline-flex;gap:8px">${btn('Boletas', 'boletas')}${btn('PDF', 'pdf')}${btn('Excel', 'excel')}</span>`;
    const quitar = op.est === 'prep' ? btn('Quitar', 'quitar') : '';
    const total = op.aMano ? 'Q 63,203.66' : 'Q 63,181.74';
    const masa = `<div class="gv-arch" data-g="marcar">${cajita(op.marc)}<span>${op.marc ? '5 marcadas' : 'Marcar todas'}</span>${op.marc ? botones([btn('Boletas', 'bolMarc'), ...(op.est === 'cerrada' ? [] : [btn('Sacar de la planilla', 'sacar'), btn('Volver a incluir', 'incluir')]), btn('Desmarcar')]) : '<span></span>'}</div>`;
    const filas = GENTE.map(([n, p, dias, base, calc], i) => {
      const personaDos = i === 2, pagar = personaDos && op.aMano ? 'Q 1,336.99' : calc;
      return fila([cajita(op.marc), `<span${personaDos ? ' data-g="personaDos"' : ''}><b>${n}</b><br><small>${p}</small></span>`, dias, d(base), d(calc), d(`<b>${pagar}</b>${personaDos && op.aMano ? ' <small>a mano</small>' : ''}`), btn(svg(IC.ojo), personaDos ? 'ojo' : '')]);
    });
    return `${cabeza}${barra(`${ch} ${txt}`, `<span style="display:inline-flex;gap:8px">${acc.join('')}${salidas}${quitar}</span>`, 'estado')}
      ${cifs([cif('Personas', '11', 'en esta planilla'), cif('A pagar', total, 'Aguinaldo 2026'), cif('Descuentos', 'Q 0.00', 'no lleva IGSS ni ISR')], 'kpis')}
      ${op.aMano ? ojo('Trabajador Ejemplo 5: el monto se cambió a mano (calculado Q 1,315.07): Se le cuentan los días de inducción del 1 y 2 de agosto.', 'aviso') : ''}
      ${masa}${tabla(['', 'Nombre', 'Días', 'Base promedio', 'Calculado', 'A pagar', ''], filas, 'lista')}`;
  };
  const hojaDet = cambiado => hoja('Trabajador Ejemplo 5 · Aguinaldo 2026', `${tabla(['Mes', 'Ordinario', 'De dónde sale'], [fila(['septiembre 2026', d('Q 4,000.00'), 'Planilla cerrada']), fila(['octubre 2026', d('Q 4,000.00'), 'Planilla cerrada']), fila(['noviembre 2026', d('Q 4,000.00'), 'Planilla cerrada']), fila(['<b>Promedio (3 meses)</b>', d('<b>Q 4,000.00</b>'), ''])], 'meses')}
    <div style="height:8px"></div>${tabla(['Cálculo', ''], [fila(['Trabajó en el período', d('03/08/2026 al 30/11/2026')]), fila(['Días', d('120 de 365')]), fila(['Aguinaldo del período', d('Q 4,000.00 × 120 / 365 = Q 1,315.07')]), fila(['<b>A pagar</b>', d('<b>Q 1,315.07</b>')])], 'calculo')}
    <div class="gv-cifs" style="grid-template-columns:1fr 2fr;margin-top:8px" data-g="ajuste">${campo('Monto a pagar', cambiado ? 'Q 1,336.99' : 'Q 1,315.07')}${campo('Motivo del cambio', cambiado ? 'Se le cuentan los días de inducción del 1 y 2 de agosto.' : '&nbsp;')}</div>`, botones([btn('Cancelar'), btn('Ver boleta', 'verBoleta'), btn('Guardar', 'guardar', true)]));
  const hojaAprobar = hoja('Aprobar y cerrar · Aguinaldo 2026', `${cifs([cif('Personas', '11'), cif('A pagar', 'Q 63,203.66')], 'resumen')}${ojo('Tiene un aviso. Puedes aprobarla igual.')}${suave('Al cerrarla se guardan las cifras de cada persona tal como están hoy. Para corregirla hay que reabrirla con un motivo.')}`, botones([btn('Cancelar'), btn('Aprobar y cerrar', 'aprobarSi', true)]));
  return {
    titulo: 'Cómo se trabaja Aguinaldo y Bono 14', pantalla: { titulo: 'Aguinaldo y Bono 14', menu: 6, herm: [['Aguinaldo y Bono 14', 'Liquidaciones', 'A la fecha'], 0] },
    para: 'El aguinaldo y el Bono 14, cada uno en su planilla aparte y sin IGSS ni ISR: RRHH la prepara y el administrador la aprueba y la cierra.',
    caps: [
      { k: 'preparar', t: '1 · Año y prestación', e0: { h3: 'Aguinaldo y Bono 14', area: sinPreparar() }, tomas: [
        { t: 'Arriba se elige el año con las flechas.', en: 'anio' },
        { t: '«Aguinaldo» y «Bono 14» van cada uno en su planilla aparte. Ninguno lleva IGSS ni ISR.', en: 'tipos', ms: 4600 },
        { t: 'La nota dice qué período se cuenta, cuándo se paga y cómo sale la base: el promedio de los salarios ordinarios del período.', en: 'nota', ms: 5400 },
        { t: 'Si todavía no existe, dice cuántas personas trabajan al cierre del período.', en: 'vacio' },
        { t: '«Preparar planilla» la crea con esas personas. Quien salió antes lo recibe en su liquidación.', en: 'preparar', clic: true, luego: { area: lista() }, ms: 4600 }
      ] },
      { k: 'monto', t: '2 · De dónde sale cada monto', e0: { h3: 'Aguinaldo y Bono 14', area: lista() }, tomas: [
        { t: 'Arriba, cuántas personas entran, el total a pagar y los descuentos: solo cuotas acordadas, nunca IGSS ni ISR.', en: 'kpis', ms: 4800 },
        { t: 'Cada persona con sus días del período, su base promedio, lo calculado y lo que se le paga.', en: 'lista', ms: 4600 },
        { t: 'Al tocar el nombre se abre de dónde sale su monto.', en: 'personaDos', clic: true, luego: { hoja: hojaDet(false), hojaAncha: true } },
        { t: 'La base es el salario ordinario de cada mes, y abajo el cálculo: base por días trabajados entre 365.', en: 'calculo', ms: 5000 },
        { t: 'Si hay un motivo, se cambia el monto a pagar y se escribe el motivo: queda anotado quién lo cambió.', en: 'ajuste', luego: { hoja: hojaDet(true), hojaAncha: true }, ms: 5000 },
        { t: '«Guardar» lo deja. En la lista sale «a mano» y queda un aviso con el monto calculado.', en: 'guardar', clic: true, luego: { hoja: null, arriba: ok('Guardado.'), area: lista({ aMano: true }) }, ms: 4600 }
      ] },
      { k: 'varias', t: '3 · Varias a la vez', e0: { h3: 'Aguinaldo y Bono 14', area: lista({ aMano: true }) }, tomas: [
        { t: 'El ojo de cada fila abre su boleta para verla o imprimirla.', en: 'ojo' },
        { t: '«Marcar todas» marca a todos; también se marcan uno por uno con su casilla.', en: 'marcar', clic: true, luego: { area: lista({ aMano: true, marc: true }) } },
        { t: 'Con los marcados, «Boletas» imprime solo las de ellos, dos por hoja.', en: 'bolMarc' },
        { t: '«Sacar de la planilla» los deja fuera de esta planilla; «Volver a incluir» los regresa.', en: 'sacar', ms: 4400 }
      ] },
      { k: 'aprobar', t: '4 · Aprobar y cerrar', e0: { h3: 'Aguinaldo y Bono 14', area: lista({ aMano: true }) }, tomas: [
        { t: 'RRHH la manda al administrador con «Enviar a aprobar». Se puede seguir corrigiendo mientras tanto.', en: 'enviar', clic: true, luego: { arriba: ok('Enviada al administrador.'), area: lista({ aMano: true, est: 'por' }) }, ms: 4600 },
        { t: 'El administrador la revisa: «Devolver» la regresa a preparación con lo que hay que corregir.', en: 'devolver', ms: 4400 },
        { t: '«Aprobar y cerrar» muestra el resumen y avisa si quedó algún aviso.', en: 'aprobar', clic: true, luego: { hoja: hojaAprobar } },
        { t: 'Al cerrarla se guardan las cifras de cada persona tal como están hoy.', en: 'aprobarSi', clic: true, luego: { hoja: null, arriba: ok('Aprobada y cerrada. Las boletas están listas.'), area: lista({ aMano: true, est: 'cerrada' }) }, ms: 4400 },
        { t: '«Boletas» las imprime dos por hoja, «PDF» muestra la planilla completa con firmas y «Excel» la baja.', en: 'salidas', ms: 5000 },
        { t: 'Para corregirla, el administrador usa «Reabrir»: el motivo queda en su historia.', en: 'reabrir' }
      ] }
    ],
    pasos: [
      { t: 'Arriba eliges el <b>año</b> y si es <b>«Aguinaldo»</b> o <b>«Bono 14»</b>. Cada uno va en su planilla aparte y no lleva IGSS ni ISR.', ir: { ruta: '#/e/{eid}/prestaciones', foco: '[data-ptipo]' }, irTxt: 'Ir a Aguinaldo y Bono 14' },
      { t: 'La nota dice qué período se cuenta y cuándo se paga. Si la empresa paga el aguinaldo en dos mitades, salen <b>«1.ª mitad»</b> y <b>«2.ª mitad»</b>, cada una con su planilla.', ir: { ruta: '#/e/{eid}/prestaciones', foco: '.rh-nota' }, irTxt: 'Ir a la nota' },
      { t: 'Si no se ha preparado, <b>«Preparar planilla»</b> la crea con quienes trabajan al cierre del período.', ir: { ruta: '#/e/{eid}/prestaciones', foco: '#prepararPrest' }, irTxt: 'Ir a «Preparar planilla»' },
      { t: 'Toca el <b>nombre</b> de una persona para ver de dónde sale su monto. Si hay un motivo, cámbialo ahí: queda anotado y sale «a mano».', ir: { ruta: '#/e/{eid}/prestaciones', foco: '[data-pdet]' }, irTxt: 'Ir a la lista' },
      { t: 'Para varias a la vez: márcalas y usa <b>«Boletas»</b>, <b>«Sacar de la planilla»</b> o <b>«Volver a incluir»</b>.', ir: { ruta: '#/e/{eid}/prestaciones', foco: '#marcarPr' }, irTxt: 'Ir a marcar' },
      { t: 'RRHH la manda con <b>«Enviar a aprobar»</b> y el administrador usa <b>«Aprobar y cerrar»</b>. Para corregirla después se reabre con un motivo.', ir: { ruta: '#/e/{eid}/prestaciones', foco: '.rh-estado-planilla' }, irTxt: 'Ir al estado' },
      { t: '<b>«Boletas»</b>, <b>«PDF»</b> y <b>«Excel»</b> sacan la planilla impresa, con firmas o en hoja de cálculo.', ir: { ruta: '#/e/{eid}/prestaciones', foco: '#pdfPrest' }, irTxt: 'Ir a «PDF»' }
    ]
  };
});
