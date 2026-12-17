Guia.registrar('libro', ({ btn, cif, cifs, d, cajita, hoja, campo, botones, ojo, suave }) => {
  const fl = (cols, t, g) => `<div class="gv-fila" style="grid-template-columns:${t}"${g ? ` data-g="${g}"` : ''}>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  const COL = '22px 2.4fr 0.6fr 1fr 1fr 1fr';
  const NOM = ['Trabajadora Ejemplo 1', 'Trabajador Ejemplo 2', 'Trabajador Ejemplo 3', 'Trabajadora Ejemplo 4', 'Trabajadora Ejemplo 5', 'Trabajador Ejemplo 6', 'Trabajadora Ejemplo 7'];
  const DATOS = {
    2025: { dev: 'Q 548,800.00', liq: 'Q 519,685.21', igss: 'Q 21,850.92', filas: [['Q 61,800.00', 'Q 2,434.32', 'Q 59,365.68'], ['Q 56,200.00', 'Q 2,202.48', 'Q 53,997.52'], ['Q 57,600.00', 'Q 3,460.44', 'Q 54,139.56'], ['Q 171,000.00', 'Q 11,557.44', 'Q 159,442.56'], ['Q 53,400.00', 'Q 2,086.56', 'Q 51,313.44']] },
    2026: { dev: 'Q 511,100.00', liq: 'Q 482,287.61', igss: 'Q 21,850.92', filas: [['Q 57,600.00', 'Q 2,434.32', 'Q 55,165.68'], ['Q 52,400.00', 'Q 2,202.48', 'Q 50,197.52'], ['Q 53,700.00', 'Q 3,460.44', 'Q 50,239.56'], ['Q 159,000.00', 'Q 11,406.24', 'Q 147,593.76'], ['Q 49,800.00', 'Q 2,086.56', 'Q 47,713.44']] }
  };
  const vista = (y, marcada) => {
    const D = DATOS[y], curso = y === 2026, m = !!marcada;
    const filas = D.filas.map(([dv, ds, lq], i) => fl([cajita(m && i === 0, i === 0 ? 'casilla1' : ''), `<b>${NOM[i]}</b><br><small>Folio ${i + 1} · 12 meses${curso ? ' · 1 sin planilla' : ''}</small>`, '365', d(dv), d(ds), d(`<b>${lq}</b>`)], COL, i === 0 ? 'fila1' : ''));
    return `<div class="gv-barra-t"><span><span data-g="anio">‹ <b>${y}</b> ›</span> · Autorización 0418-2025 · folios del 1 al 7 ${btn('Cambiar', 'cambiar')}</span>${botones([btn('Excel', 'excel'), btn('Imprimir libro', 'imprimir', true)])}</div>
      ${curso ? ojo('2026 todavía no termina: el libro llega hasta diciembre. Los meses sin planilla cerrada salen con asterisco.', 'encurso') : ''}
      ${cifs([cif('Personas', '7', 'una hoja cada una'), cif('Devengado del año', D.dev, 'con prestaciones pagadas'), cif('Líquido del año', D.liq, 'IGSS ' + D.igss)], 'cifras')}
      <div class="gv-arch" data-g="marcar">${cajita(m)}<span>${m ? '1 marcada: se imprimen y bajan solo esas' : 'Marcar todas'}</span>${m ? `<span>${botones([btn('Desmarcar', 'desmarcar')])}</span>` : '<span></span>'}</div>
      <div class="gv-tabla" data-g="lista">${fl(['', '<b>Persona</b>', '<b>Días</b>', '<b>Devengado</b>', '<b>Descuentos</b>', '<b>Líquido</b>'], COL)}${filas.join('')}</div>`;
  };
  const HC = '1fr 0.5fr 1fr 1fr 1fr 1fr 0.8fr 1fr';
  const hojaLibro = hoja('Libro de salarios 2025 · Trabajadora Ejemplo 1 · folio 1', `<div class="gv-libro">
    <div class="gv-barra-t"><span><b>Panificadora La Espiga, S. A.</b><br><small>NIT 4821937-1 · Patronal IGSS 284519</small></span><span><b>Libro de salarios 2025</b><br><small>Artículo 102 del Código de Trabajo · Autorización 0418-2025 · Folio 1</small></span></div>
    <div class="gv-cifs" data-g="datos">${campo('Trabajador', 'Trabajadora Ejemplo 1')}${campo('DPI', '2547 81236 0101')}${campo('Afiliación IGSS', '198765432')}${campo('Ocupación', 'Panadera')}${campo('Jornada', 'Diurna')}${campo('Ingreso', '03/02/2019')}${campo('Salario mensual', 'Q 4,200.00')}</div>
    <div class="gv-tabla" data-g="tabla">${fl(['<b>Mes</b>', '<b>Días</b>', '<b>Salario ordinario</b>', '<b>Bonificación incentivo</b>', '<b>Aguinaldo y Bono 14</b>', '<b>Total devengado</b>', '<b>IGSS</b>', '<b>Líquido</b>'], HC)}
      ${fl(['enero', '31', d('4,200.00'), d('250.00'), '', d('4,450.00'), d('202.86'), d('4,247.14')], HC)}
      ${fl(['febrero', '28', d('4,200.00'), d('250.00'), '', d('4,450.00'), d('202.86'), d('4,247.14')], HC)}
      ${fl(['julio', '31', d('4,200.00'), d('250.00'), d('4,200.00'), d('8,650.00'), d('202.86'), d('8,447.14')], HC)}
      ${fl(['diciembre', '31', d('4,200.00'), d('250.00'), d('4,200.00'), d('8,650.00'), d('202.86'), d('8,447.14')], HC)}
      ${fl(['<b>Total del año</b>', '<b>365</b>', d('<b>50,400.00</b>'), d('<b>3,000.00</b>'), d('<b>8,400.00</b>'), d('<b>61,800.00</b>'), d('<b>2,434.32</b>'), d('<b>59,365.68</b>')], HC)}</div>
    ${suave('Cifras de las planillas cerradas.')}</div>`, botones([btn('Imprimir', 'imprimirHoja'), btn('Cerrar', '', true)]));
  return {
    titulo: 'Cómo se trabaja Libro de salarios', pantalla: { titulo: 'Libro de salarios', menu: 7, herm: [['IGSS del mes', 'ISR', 'Libro de salarios', 'Informe del Empleador'], 2] },
    para: 'El libro de salarios del artículo 102 del Código de Trabajo: una hoja por persona y año, con su folio, para imprimir en las hojas autorizadas por el MINTRAB o bajar en Excel.',
    caps: [
      { k: 'anio', t: '1 · El libro del año', e0: { area: vista(2026) }, tomas: [
        { t: 'Una hoja por persona y año, con lo que ganó y lo que se le descontó cada mes. Sale solo de las planillas y las liquidaciones.', en: 'lista', ms: 5000 },
        { t: 'Si el año está en curso, el libro llega hasta el mes de hoy y los meses sin planilla cerrada salen con asterisco.', en: 'encurso', ms: 4800 },
        { t: 'Las flechas cambian de año.', en: 'anio', clic: true, luego: { area: vista(2025) } },
        { t: 'Al lado, el número de autorización y los folios. «Cambiar» los corrige en los datos de la empresa.', en: 'cambiar', ms: 4600 },
        { t: 'Las cifras del año: personas, lo devengado con las prestaciones pagadas y el líquido.', en: 'cifras' }
      ] },
      { k: 'hoja', t: '2 · La hoja de cada persona', e0: { area: vista(2025) }, tomas: [
        { t: 'Tocar el renglón abre la hoja de esa persona, con su folio.', en: 'fila1', clic: true, luego: { hoja: hojaLibro, hojaAncha: true } },
        { t: 'Arriba, sus datos: DPI, afiliación, ocupación, jornada, ingreso y salario.', en: 'datos' },
        { t: 'Un renglón por mes: días, salario, horas extra, bonificación, aguinaldo y Bono 14, devengado, IGSS, ISR y líquido. Abajo, el total del año.', en: 'tabla', ms: 5600 },
        { t: '«Imprimir» imprime esa hoja en carta horizontal.', en: 'imprimirHoja', clic: true, luego: { hoja: null } }
      ] },
      { k: 'imprimir', t: '3 · Imprimir y Excel', e0: { area: vista(2025) }, tomas: [
        { t: '«Imprimir libro» imprime una hoja por persona, cada una con su folio.', en: 'imprimir' },
        { t: 'Para imprimir solo algunas, se marcan con su casilla: se imprimen y se bajan solo esas.', en: 'casilla1', clic: true, luego: { area: vista(2025, true) }, ms: 4600 },
        { t: '«Excel» baja el libro mes por mes, con el folio de cada persona.', en: 'excel' },
        { t: '«Desmarcar» vuelve a todas.', en: 'desmarcar', clic: true, luego: { area: vista(2025) } }
      ] }
    ],
    pasos: [
      { t: 'Elige el <b>año</b> con las flechas. Al lado salen la autorización y los folios; el administrador los cambia con <b>«Cambiar»</b>.', ir: { ruta: '#/e/{eid}/libro', foco: '.rh-barra-planilla' }, irTxt: 'Ir al año' },
      { t: 'Toca el renglón de una persona para ver su <b>hoja</b> del año.', ir: { ruta: '#/e/{eid}/libro', foco: '[data-libro]' }, irTxt: 'Ir a la lista' },
      { t: 'Para imprimir o bajar solo algunas, <b>márcalas</b>.', ir: { ruta: '#/e/{eid}/libro', foco: '#marcarLib' }, irTxt: 'Ir a marcar' },
      { t: 'Toca <b>«Imprimir libro»</b>: una hoja carta horizontal por persona, con su folio.', ir: { ruta: '#/e/{eid}/libro', foco: '#imprimirLibro' }, irTxt: 'Ir a «Imprimir libro»' },
      { t: 'Para tenerlo en Excel, toca <b>«Excel»</b>.', ir: { ruta: '#/e/{eid}/libro', foco: '#excelLibro' }, irTxt: 'Ir a «Excel»' }
    ]
  };
});
