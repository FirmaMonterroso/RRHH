Guia.registrar('informe', ({ svg, IC, btn, cif, cifs, d, hoja, campo, botones, ok, ojo, suave }) => {
  const fl = (cols, t, g) => `<div class="gv-fila" style="grid-template-columns:${t}"${g ? ` data-g="${g}"` : ''}>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  const COL = '2.2fr 1fr 1fr 1fr 1fr 1fr';
  const GENTE = [
    ['Trabajadora Ejemplo 1', 'Q 48,300.00', 'Q 4,200.00', 'Q 2,100.00'],
    ['Trabajador Ejemplo 2', 'Q 45,600.00', 'Q 3,800.00', 'Q 0.00'],
    ['Trabajador Ejemplo 3', 'Q 46,800.00', 'Q 3,900.00', 'Q 0.00'],
    ['Trabajadora Ejemplo 4', 'Q 144,000.00', 'Q 12,000.00', 'Q 0.00'],
    ['Trabajadora Ejemplo 5', 'Q 43,200.00', 'Q 3,600.00', 'Q 0.00']
  ];
  const vista = (y, op) => {
    const o = op || {}, curso = y === 2026, faltan = o.faltan == null ? 2 : o.faltan;
    const filas = GENTE.map(([n, sal, ag, vac], i) => fl([`<b>${n}</b><br><small>365 días${i === 0 && o.mano ? ' · cambiado a mano' : ''}</small>`, d(sal), d(curso ? 'Q 0.00' : ag), d(ag), d(vac), d(`<b>${i === 0 && o.mano ? 'Q 300.00' : 'Q 0.00'}</b>`)], COL, i === 0 ? 'fila1' : ''));
    const lista = faltan === 2
      ? [['Pueblo', '2 personas'], ['Ocupación', '1 persona']]
      : [['Pueblo', '1 persona']];
    const quien = faltan === 2
      ? [['Trabajador Ejemplo 2: pueblo, ocupación.', 'llenar'], ['Trabajadora Ejemplo 7: pueblo.', '']]
      : [['Trabajadora Ejemplo 7: pueblo.', 'llenar']];
    const al = s => `<div class="gv-aviso">${svg(IC.alerta)} <span>${s}</span></div>`;
    const caja = faltan ? `<div data-g="faltan" style="margin-bottom:8px">${suave(`<b>${faltan === 2 ? 'A 2 personas les faltan datos' : 'A una persona le faltan datos'}</b> · el Excel sale igual, con esas celdas vacías`)}<div style="display:flex;gap:8px">${lista.map(([a, b]) => al(`<b>${a}</b>: ${b}`)).join('')}</div>
      <div class="gv-barra-t" data-g="verquien"><span>${o.abierto ? '▾' : '▸'} Ver quién y llenar</span></div>${o.abierto ? quien.map(([t, g]) => `<div class="gv-aviso">${svg(IC.alerta)} <span>${t}</span>${btn('Llenar', g)}</div>`).join('') : ''}</div>` : '';
    return `<div class="gv-barra-t"><span><span data-g="anio">‹ <b>${y}</b> ›</span> · 7 personas trabajaron en ${y}</span>${btn('Excel del MINTRAB', 'excel', true)}</div>
      ${curso ? ojo('2026 todavía no termina: las cifras van hasta diciembre. El informe se presenta con el año cerrado.', 'encurso') : ''}
      <div class="gv-cifs" data-g="cifras" style="grid-template-columns:repeat(5,1fr)">${cif('Personas', '7', 'en el informe')}${cif('Salarios del año', 'Q 450,300.00', 'salario ordinario')}${cif('Aguinaldo', curso ? 'Q 0.00' : 'Q 37,700.00', 'pagado en ' + y)}${cif('Bono 14', 'Q 37,700.00', 'pagado en ' + y)}${cif('Indemnización', 'Q 0.00', 'liquidaciones cerradas')}</div>
      ${caja}
      <div class="gv-tabla" data-g="lista">${fl(['<b>Persona</b>', '<b>Salario anual</b>', '<b>Aguinaldo</b>', '<b>Bono 14</b>', '<b>Vacaciones</b>', '<b>Otros</b>'], COL)}${filas.join('')}</div>`;
  };
  const dos = (c, g) => `<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)"${g ? ` data-g="${g}"` : ''}>${c.join('')}</div>`;
  const hojaLlenar = hoja('Editar · Trabajador Ejemplo 2', `${suave('Datos para el MINTRAB. Cada cambio queda en su historia.')}
    ${dos([campo('Pueblo de pertenencia', 'Ladino'), campo('Comunidad lingüística', 'No aplica'), campo('Nivel académico (MINTRAB)', 'Diversificado completo'), campo('Ocupación (código MINTRAB)', '8322'), campo('Municipio de nacimiento (código MINTRAB)', '901'), campo('Cantidad de hijos', '2')], 'mintrab')}`,
    botones([btn('Cancelar'), btn('Guardar', 'guardar', true)]));
  const hojaMontos = hoja('Trabajadora Ejemplo 1', `${suave('Informe del Empleador 2025. Los montos de abajo salen de las planillas y liquidaciones; cámbialos solo si hace falta. Vacío = lo calculado.')}
    ${cifs([cif('Días laborados', '365'), cif('Salario anual', 'Q 48,300.00'), cif('Valor de la hora extra', 'Q 26.25'), cif('Aguinaldo', 'Q 4,200.00')], 'resumen')}
    ${dos([campo('Retribución por comisiones', 'Calculado: Q 0.00'), campo('Viáticos', 'Q 300.00'), campo('Bonificaciones adicionales', 'Calculado: Q 0.00'), campo('Retribución por vacaciones', 'Calculado: Q 2,100.00')], 'montos')}`,
    botones([btn('Cancelar'), btn('Guardar', 'guardar2', true)]));
  return {
    titulo: 'Cómo se trabaja Informe del Empleador', pantalla: { titulo: 'Informe del Empleador', menu: 7, herm: [['IGSS del mes', 'ISR', 'Libro de salarios', 'Informe del Empleador'], 3] },
    para: 'El informe anual que se sube al MINTRAB: una fila por persona con los 45 datos de la plantilla oficial, en Excel con el mismo formato.',
    caps: [
      { k: 'anio', t: '1 · El informe del año', e0: { area: vista(2026) }, tomas: [
        { t: 'El informe anual del MINTRAB: una fila por persona con los 45 datos de la plantilla oficial. Las cifras salen de las planillas y las liquidaciones.', en: 'lista', ms: 5400 },
        { t: 'Con el año en curso, las cifras llegan hasta el mes de hoy. El informe se presenta con el año cerrado.', en: 'encurso', ms: 4800 },
        { t: 'Las flechas cambian de año.', en: 'anio', clic: true, luego: { area: vista(2025) } },
        { t: 'Las cifras del año: personas, salarios, aguinaldo, Bono 14 e indemnización.', en: 'cifras' }
      ] },
      { k: 'faltan', t: '2 · Los datos que faltan', e0: { area: vista(2025) }, tomas: [
        { t: 'Si a alguien le faltan datos para el MINTRAB, salen contados por dato. El Excel sale igual, con esas celdas vacías.', en: 'faltan', ms: 5000 },
        { t: '«Ver quién y llenar» abre la lista por persona.', en: 'verquien', clic: true, luego: { area: vista(2025, { abierto: true }) } },
        { t: '«Llenar» abre sus datos para el MINTRAB, sin salir de la pantalla.', en: 'llenar', clic: true, luego: { hoja: hojaLlenar, hojaAncha: true } },
        { t: 'Se llena lo que falta: el pueblo, la ocupación con su código y lo demás.', en: 'mintrab' },
        { t: '«Guardar» y esa persona sale de la lista de faltantes.', en: 'guardar', clic: true, luego: { hoja: null, area: vista(2025, { abierto: true, faltan: 1 }), arriba: ok('Guardado.') } }
      ] },
      { k: 'excel', t: '3 · Montos y Excel', e0: { area: vista(2025, { faltan: 1 }) }, tomas: [
        { t: 'Tocar el renglón muestra lo que va en su fila.', en: 'fila1', clic: true, luego: { hoja: hojaMontos, hojaAncha: true } },
        { t: 'Comisiones, viáticos, bonificaciones adicionales, vacaciones e indemnización se pueden cambiar a mano. Vacío deja lo calculado.', en: 'montos', ms: 5400 },
        { t: '«Guardar» y el renglón dice «cambiado a mano».', en: 'guardar2', clic: true, luego: { hoja: null, area: vista(2025, { faltan: 1, mano: true }), arriba: ok('Guardado.') } },
        { t: '«Excel del MINTRAB» baja la hoja «Empleados» con los catálogos de la plantilla oficial, lista para subir.', en: 'excel', ms: 4800 }
      ] }
    ],
    pasos: [
      { t: 'Elige el <b>año</b> con las flechas. El informe se presenta con el año cerrado.', ir: { ruta: '#/e/{eid}/informe', foco: '.rh-barra-planilla' }, irTxt: 'Ir al año' },
      { t: 'Si faltan datos, abre <b>«Ver quién y llenar»</b> y usa <b>«Llenar»</b> en cada persona.', ir: { ruta: '#/e/{eid}/informe', foco: '.rh-faltan-det' }, irTxt: 'Ir a los datos que faltan' },
      { t: 'Toca el renglón de una persona para revisar su fila. Comisiones, viáticos, bonificaciones adicionales, vacaciones e indemnización se cambian a mano; vacío deja lo calculado.', ir: { ruta: '#/e/{eid}/informe', foco: '[data-if]' }, irTxt: 'Ir a la lista' },
      { t: 'Toca <b>«Excel del MINTRAB»</b> y súbelo en el portal del MINTRAB.', ir: { ruta: '#/e/{eid}/informe', foco: '#excelInforme' }, irTxt: 'Ir al Excel' }
    ]
  };
});
