Guia.registrar('isr', ({ btn, cif, cifs, d, hoja, campo, botones, ok, suave, h4 }) => {
  const fl = (cols, t, g) => `<div class="gv-fila" style="grid-template-columns:${t}"${g ? ` data-g="${g}"` : ''}>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  const COL = '2.2fr 1fr 1fr 1fr 1fr 1.2fr 36px';
  const GENTE = [
    ['Trabajadora Ejemplo 4', 'NIT 3456789-0', 'Q 147,000.00', 'Q 89,020.80', 'Q 4,451.04', 'Q 3,709.20', 'Q 370.92'],
    ['Trabajador Ejemplo 6', 'NIT 5678901-2', 'Q 81,000.00', 'Q 26,208.60', 'Q 1,310.43', 'Q 1,091.99', 'Q 109.22'],
    ['Trabajadora Ejemplo 1', 'NIT 8765432-1', 'Q 53,400.00', 'Q 0.00', 'Q 0.00', 'Q 0.00', 'Q 0.00'],
    ['Trabajador Ejemplo 2', 'NIT 2345678-9', 'Q 48,742.50', 'Q 0.00', 'Q 0.00', 'Q 0.00', 'Q 0.00'],
    ['Trabajador Ejemplo 3', 'NIT 6543210-7', 'Q 49,800.00', 'Q 0.00', 'Q 0.00', 'Q 0.00', 'Q 0.00']
  ];
  const vista = op => {
    const o = op || {};
    const filas = GENTE.map(([n, nit, b, ri, isr, ret, mes], i) => fl([`<b>${n}</b><br><small>${nit}</small>`, d(b), d(ri), d(isr), d(ret), d(`<b>${mes}</b>${o.puesto && i < 2 ? '<br><small>ya en la planilla</small>' : ''}`), btn('✎', i === 0 ? 'lapiz' : '')], COL, i === 0 ? 'fila1' : ''));
    const como = `<div class="gv-barra-t" data-g="como"><span>${o.como ? '▾' : '▸'} ¿Cómo se calcula?</span></div>${o.como ? suave('Proyección del ISR de 2026 de cada persona (Ley de Actualización Tributaria, arts. 72 a 80): lo devengado hasta octubre más su salario y bonificación por los meses que faltan, más lo de otro patrono, menos la deducción única (Q 48,000 + Q 3,024 desde junio) y el IGSS; 5 % hasta Q 300,000 y 7 % arriba. Lo que falta se reparte en los meses que quedan. Aguinaldo y Bono 14 no entran.') : ''}`;
    return `<div class="gv-barra-t"><span data-g="mes">‹ <b>Noviembre 2026</b> › · 2 personas retienen este mes</span>${botones([btn('Excel para RetenISR', 'excel'), btn('Poner el ISR en la planilla de noviembre', 'poner', !o.puesto)], 'acciones')}</div>
      ${como}
      ${cifs([cif('ISR del año', 'Q 5,761.47', 'todas las personas'), cif('Retenido', 'Q 4,801.19', 'hasta octubre'), cif('A retener este mes', 'Q 480.14', '2 personas')], 'cifras')}
      <div class="gv-tabla" data-g="lista">${fl(['<b>Persona</b>', '<b>Renta del año</b>', '<b>Imponible</b>', '<b>ISR del año</b>', '<b>Retenido</b>', '<b>Este mes</b>', ''], COL)}${filas.join('')}</div>`;
  };
  const CC = 'minmax(0,1fr) 110px';
  const hojaDet = hoja('Trabajadora Ejemplo 4 · Proyección del ISR de 2026 · Noviembre 2026', `<div style="display:grid;grid-template-columns:1.5fr 1fr;gap:14px">
    <div>${h4('Cálculo')}<div class="gv-tabla" data-g="calculo">${[['Devengado hasta el mes anterior', 'Q 122,500.00'], ['Salario y bonificación por 2 meses que faltan', 'Q 24,500.00'], ['<b>Renta del año</b>', '<b>Q 147,000.00</b>'], ['Deducción única', '− Q 51,024.00'], ['IGSS laboral del año', '− Q 6,955.20'], ['<b>Renta imponible</b>', '<b>Q 89,020.80</b>'], ['ISR del año (5 %)', 'Q 4,451.04'], ['Retenido hasta el mes anterior', '− Q 3,709.20'], ['<b>Este mes (lo que falta ÷ 2)</b>', '<b>Q 370.92</b>']].map(([a, b]) => fl([a, d(b)], CC)).join('')}</div></div>
    <div>${h4('Meses de 2026')}<div class="gv-tabla" data-g="meses">${fl(['<b>Mes</b>', '<b>Devengado</b>', '<b>ISR</b>'], '1fr 1fr 1fr')}${['enero', 'febrero', 'marzo', 'abril'].map(m => fl([`${m}<br><small>Planilla cerrada</small>`, d('Q 12,250.00'), d('Q 370.92')], '1fr 1fr 1fr')).join('')}</div></div></div>`,
    botones([btn('Cerrar', 'cerrar', true)]));
  const hojaExt = hoja('Otro patrono e IVA', `${suave('Trabajadora Ejemplo 4 · 2026. Si también trabaja con otro patrono, lo que gana ahí se suma; si el otro le paga más, retiene él (art. 77). La planilla del IVA (hasta Q 12,000) solo entra en diciembre o en su último mes.')}
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="otro">${campo('NIT del otro patrono', '')}${campo('Nombre del otro patrono', '')}${campo('Lo que gana ahí en el año', '')}${campo('ISR que le retiene ese patrono', '')}</div>
    ${campo('Planilla del IVA', 'Q 12,000.00 · hasta Q 12,000', 'iva')}`, botones([btn('Cancelar'), btn('Guardar', 'guardar', true)]));
  const hojaPoner = hoja('Poner el ISR en la planilla', `${suave('Se anota en «Bonos y descuentos» la retención de ISR de noviembre de 2 personas (Q 480.14). La planilla del mes la descuenta sola.')}
    ${cifs([cif('Trabajadora Ejemplo 4', 'Q 370.92'), cif('Trabajador Ejemplo 6', 'Q 109.22')])}`, botones([btn('Cancelar'), btn('Poner el ISR', 'confirmar', true)]));
  return {
    titulo: 'Cómo se trabaja ISR', pantalla: { titulo: 'ISR de los empleados', menu: 7, mes: 'Noviembre 2026', herm: [['IGSS del mes', 'ISR', 'Libro de salarios', 'Informe del Empleador'], 1] },
    para: 'Cuánto ISR retener a cada persona este mes, con la proyección del año; se pone en la planilla con un botón y sale el Excel para RetenISR.',
    caps: [
      { k: 'proyeccion', t: '1 · La proyección del año', e0: { area: vista() }, tomas: [
        { t: 'Se elige el mes con las flechas. Al lado, cuántas personas retienen ISR este mes.', en: 'mes' },
        { t: '«¿Cómo se calcula?» explica la regla de la proyección con la ley.', en: 'como', clic: true, luego: { area: vista({ como: true }) }, ms: 5200 },
        { t: 'Las cifras: el ISR del año de todas las personas, lo ya retenido y lo que toca retener este mes.', e: { area: vista() }, en: 'cifras', ms: 4600 },
        { t: 'Cada renglón es una persona: renta del año, renta imponible, ISR del año, lo retenido y lo de este mes.', en: 'lista', ms: 5000 }
      ] },
      { k: 'detalle', t: '2 · El detalle y otro patrono', e0: { area: vista() }, tomas: [
        { t: 'Tocar el renglón muestra cómo sale la proyección de esa persona.', en: 'fila1', clic: true, luego: { hoja: hojaDet, hojaAncha: true } },
        { t: 'Paso por paso: renta del año, deducción única, IGSS, renta imponible, ISR del año y lo que falta repartido en los meses que quedan.', en: 'calculo', ms: 5600 },
        { t: 'A la derecha, lo devengado y retenido en cada mes, y de dónde sale.', en: 'meses' },
        { t: 'El lápiz anota otro patrono y la planilla del IVA de esa persona.', e: { hoja: null }, en: 'lapiz', clic: true, luego: { hoja: hojaExt, hojaAncha: true } },
        { t: 'Si gana más con el otro patrono, retiene él. La planilla del IVA entra en diciembre o en su último mes.', en: 'iva', ms: 4800 },
        { t: '«Guardar» y la proyección se recalcula.', en: 'guardar', clic: true, luego: { hoja: null, arriba: ok('Guardado.') } }
      ] },
      { k: 'planilla', t: '3 · A la planilla y a RetenISR', e0: { area: vista() }, tomas: [
        { t: '«Poner el ISR en la planilla» anota la retención de cada persona en Bonos y descuentos del mes.', en: 'poner', clic: true, luego: { hoja: hojaPoner } },
        { t: 'Antes pregunta, con cuántas personas y el total. La planilla del mes la descuenta sola.', en: 'confirmar', clic: true, luego: { hoja: null, area: vista({ puesto: true }), arriba: ok('ISR puesto en la planilla de noviembre.') }, ms: 4800 },
        { t: 'Cada renglón dice ahora «ya en la planilla». Si la planilla del mes ya está cerrada, el botón no se puede usar hasta que el administrador la reabra.', en: 'lista', ms: 5400 },
        { t: '«Excel para RetenISR» baja la proyección de cada persona para el programa RetenISR de la SAT.', en: 'excel', ms: 4600 }
      ] }
    ],
    pasos: [
      { t: 'Elige el <b>mes</b> con las flechas.', ir: { ruta: '#/e/{eid}/isr', foco: '.rh-barra-planilla' }, irTxt: 'Ir al mes' },
      { t: 'Abre <b>«¿Cómo se calcula?»</b> para ver la regla de la proyección.', ir: { ruta: '#/e/{eid}/isr', foco: '.rh-como' }, irTxt: 'Ir a la regla' },
      { t: 'Toca el renglón de una persona para ver <b>cómo sale</b> su ISR del año y lo de este mes.', ir: { ruta: '#/e/{eid}/isr', foco: '[data-isr]' }, irTxt: 'Ir a la lista' },
      { t: 'Si trabaja con <b>otro patrono</b> o tiene <b>planilla del IVA</b>, anótalo con su lápiz.', ir: { ruta: '#/e/{eid}/isr', foco: '[data-isr-ext]' }, irTxt: 'Ir al lápiz' },
      { t: 'Toca <b>«Poner el ISR en la planilla»</b>: queda en Bonos y descuentos del mes y la planilla lo descuenta sola.', ir: { ruta: '#/e/{eid}/isr', foco: '#isrPoner' }, irTxt: 'Ir a «Poner el ISR»' },
      { t: 'Para la SAT, baja el <b>«Excel para RetenISR»</b>.', ir: { ruta: '#/e/{eid}/isr', foco: '#isrExcel' }, irTxt: 'Ir al Excel' }
    ]
  };
});
