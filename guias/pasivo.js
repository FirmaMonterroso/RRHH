Guia.registrar('pasivo', ({ btn, chip, cif, fila, tabla, d, hoja, botones, ojo }) => {
  const CORTES = {
    hoy: {
      fecha: '10/12/2026', hoy: false,
      kpis: ['Q 1,810.96', 'Q 29,156.72', 'Q 31,482.10', 'Q 412,860.45', 'Q 475,310.23'],
      gente: [
        ['Ana Lucía Morales Pérez', '10 años, 10 meses, 10 días', 'Q 397.26', 'Q 6,475.34', 'Q 8,633.78', 'Q 210,071.23', 'Q 225,577.61'],
        ['Byron Estuardo Chávez Ajú', '3 años, 9 meses, 10 días', 'Q 112.33', 'Q 1,830.96', 'Q 1,600.68', 'Q 20,683.47', 'Q 24,227.44'],
        ['José Manuel Xicará Tum', '14 años, 5 meses, 23 días', 'Q 167.12', 'Q 2,724.11', 'Q 3,504.03', 'Q 117,855.34', 'Q 124,250.60'],
        ['Kevin Josué López Sicán', '4 meses, 8 días', 'Q 109.59', 'Q 1,424.66', 'Q 712.33', 'Q 1,899.54', 'Q 4,146.12']
      ]
    },
    fin: {
      fecha: '31/12/2026', hoy: true,
      kpis: ['Q 5,613.97', 'Q 32,959.99', 'Q 33,265.40', 'Q 416,972.18', 'Q 488,811.54'],
      gente: [
        ['Ana Lucía Morales Pérez', '10 años, 11 meses', 'Q 1,231.51', 'Q 7,309.59', 'Q 9,050.91', 'Q 211,183.56', 'Q 228,775.57'],
        ['Byron Estuardo Chávez Ajú', '3 años, 10 meses', 'Q 348.22', 'Q 2,066.85', 'Q 1,718.63', 'Q 20,997.99', 'Q 25,131.69'],
        ['José Manuel Xicará Tum', '14 años, 6 meses, 14 días', 'Q 518.08', 'Q 3,075.07', 'Q 3,679.50', 'Q 118,323.29', 'Q 125,595.94'],
        ['Kevin Josué López Sicán', '4 meses, 29 días', 'Q 339.73', 'Q 1,654.79', 'Q 827.40', 'Q 2,206.39', 'Q 5,028.31']
      ]
    }
  };
  const cinco = (l, g) => `<div class="gv-cifs" style="grid-template-columns:repeat(5,1fr)" data-g="${g}">${l.join('')}</div>`;
  const area = k => {
    const c = CORTES[k];
    return `<div class="gv-barra-t"><span style="display:inline-flex;gap:10px;align-items:center"><span class="gv-campo" data-g="corte" style="margin:0"><small>Fecha de corte</small><span>${c.fecha}</span></span>${c.hoy ? chip('Hoy', '', 'hoy') : ''}<span class="gv-suave">11 personas activas al ${c.fecha}</span></span>${btn('Excel', 'excel')}</div>
      ${cinco([cif('Aguinaldo', c.kpis[0], 'desde el 1 de diciembre'), cif('Bono 14', c.kpis[1], 'desde el 1 de julio'), cif('Vacaciones', c.kpis[2], 'saldo y año en curso'), cif('Indemnización', c.kpis[3], 'si todos salieran hoy sin causa'), cif('Total', c.kpis[4], 'pasivo laboral')], 'kpis')}
      ${cinco([cif('Apartar cada mes · aguinaldo', 'Q 5,508.33'), cif('Bono 14', 'Q 5,508.33'), cif('Vacaciones', 'Q 2,754.17'), cif('Indemnización', 'Q 7,344.44'), cif('Total al mes', 'Q 21,115.27')], 'apartar')}
      ${ojo('Vacaciones: el saldo de años cumplidos que muestra «Vacaciones y permisos» más lo proporcional del año en curso. Indemnización: es lo que tocaría si la persona saliera hoy por despido sin causa; es un pasivo posible, no una deuda segura.', 'nota')}
      ${tabla(['Persona', 'Aguinaldo', 'Bono 14', 'Vacaciones', 'Indemnización', 'Total'], c.gente.map(([n, t, ag, b14, vac, ind, tot], i) => fila([`<b>${n}</b><br><small>${t}</small>`, d(ag), d(b14), d(vac), d(ind), d(`<b>${tot}</b>`)], i === 0 ? 'filaAna' : '')), 'lista')}`;
  };
  const hojaAna = hoja('Ana Lucía Morales Pérez · Al 10/12/2026 · 10 años, 10 meses, 10 días en la empresa', tabla(['Concepto', 'Quetzales'], [
    fila(['<b>Aguinaldo</b><br><small>Q 14,500.00 × 10 / 365 días (desde el 01/12/2026)</small>', d('Q 397.26')], 'dAg'),
    fila(['<b>Bono 14</b><br><small>Q 14,500.00 × 163 / 365 días (desde el 01/07/2026)</small>', d('Q 6,475.34')]),
    fila(['<b>Vacaciones</b><br><small>17.86 días (5 días de saldo + lo proporcional desde el 01/02/2026) × Q 483.33 diario</small>', d('Q 8,633.78')], 'dVac'),
    fila(['<b>Indemnización</b><br><small>Q 19,333.33 × 3966 / 365 días</small>', d('Q 210,071.23')], 'dInd'),
    fila(['<b>Total a la fecha</b>', d('<b>Q 225,577.61</b>')]),
    fila(['Apartar cada mes', d('Q 4,631.94')], 'dApartar')
  ]), botones([btn('Cerrar', 'cerrar', true)]));
  return {
    titulo: 'Cómo se trabaja Prestaciones a la fecha', pantalla: { titulo: 'Prestaciones a la fecha', menu: 6, herm: [['Aguinaldo y Bono 14', 'Liquidaciones', 'A la fecha'], 2] },
    para: 'Lo que la empresa va debiendo a una fecha de corte por aguinaldo, Bono 14, vacaciones e indemnización, y cuánto conviene apartar cada mes.',
    caps: [
      { k: 'totales', t: '1 · La fecha de corte y los totales', e0: { h3: 'Prestaciones a la fecha', area: area('hoy') }, tomas: [
        { t: 'Todo se calcula a la fecha de corte; al entrar es la de hoy. Al lado, cuántas personas activas hay a esa fecha.', en: 'corte', ms: 4800 },
        { t: 'Lo que se va debiendo: aguinaldo desde el 1 de diciembre, Bono 14 desde el 1 de julio, vacaciones, indemnización y el total.', en: 'kpis', ms: 5600 },
        { t: '«Apartar cada mes» dice cuánto conviene guardar al mes para cada prestación.', en: 'apartar', ms: 4600 },
        { t: 'Las vacaciones suman el saldo de años cumplidos y lo del año en curso. La indemnización es un pasivo posible, no una deuda segura.', en: 'nota', ms: 5600 }
      ] },
      { k: 'persona', t: '2 · Persona por persona', e0: { h3: 'Prestaciones a la fecha', area: area('hoy') }, tomas: [
        { t: 'Cada persona activa con su tiempo en la empresa y lo que se le va debiendo de cada prestación.', en: 'lista', ms: 4800 },
        { t: 'Al tocar a la persona se abre de dónde sale cada monto.', en: 'filaAna', clic: true, luego: { hoja: hojaAna, hojaAncha: true } },
        { t: 'Aguinaldo y Bono 14: la base por los días que lleva del período, entre 365.', en: 'dAg', ms: 4400 },
        { t: 'Vacaciones: los días de saldo más lo proporcional desde su último aniversario, por su salario diario.', en: 'dVac', ms: 4800 },
        { t: 'Indemnización: la base con un sexto de aguinaldo y un sexto de Bono 14, por los días laborados entre 365.', en: 'dInd', ms: 5000 },
        { t: 'Abajo, el total a la fecha y lo que conviene apartar cada mes por esa persona.', en: 'dApartar', ms: 4400 }
      ] },
      { k: 'otra', t: '3 · Otra fecha y Excel', e0: { h3: 'Prestaciones a la fecha', area: area('hoy') }, tomas: [
        { t: 'Para ver lo que se deberá en otra fecha, se cambia la fecha de corte: todo se recalcula.', en: 'corte', clic: true, luego: { area: area('fin') }, ms: 4800 },
        { t: '«Hoy» regresa a la fecha de hoy.', en: 'hoy' },
        { t: '«Excel» baja el detalle por persona con el total y lo que conviene apartar al mes.', en: 'excel', ms: 4600 }
      ] }
    ],
    pasos: [
      { t: 'Elige la <b>fecha de corte</b>: todo se calcula a esa fecha. <b>«Hoy»</b> regresa a la de hoy.', ir: { ruta: '#/e/{eid}/pasivo', foco: '#corte' }, irTxt: 'Ir a la fecha de corte' },
      { t: 'Arriba, lo que la empresa va debiendo: <b>aguinaldo</b>, <b>Bono 14</b>, <b>vacaciones</b>, <b>indemnización</b> y el total.', ir: { ruta: '#/e/{eid}/pasivo', foco: '.rh-kpis-5' }, irTxt: 'Ir a los totales' },
      { t: '<b>«Apartar cada mes»</b> dice cuánto conviene guardar al mes para cada prestación.', ir: { ruta: '#/e/{eid}/pasivo', foco: '.rh-patronal' }, irTxt: 'Ir a «Apartar cada mes»' },
      { t: 'La indemnización es lo que tocaría si la persona saliera hoy por despido sin causa: un pasivo posible, no una deuda segura.', ir: { ruta: '#/e/{eid}/pasivo', foco: '.rh-nota' }, irTxt: 'Ir a la nota' },
      { t: 'Toca a una persona para ver de dónde sale cada monto.', ir: { ruta: '#/e/{eid}/pasivo', foco: '[data-pas]' }, irTxt: 'Ir a la lista' },
      { t: '<b>«Excel»</b> baja el detalle por persona.', ir: { ruta: '#/e/{eid}/pasivo', foco: '#excelPasivo' }, irTxt: 'Ir a «Excel»' }
    ]
  };
});
