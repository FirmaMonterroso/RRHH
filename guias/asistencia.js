Guia.registrar('asistencia', ({ svg, IC, btn, chip, cif, cifs, fila, tabla, d, cajita, hoja, campo, botones, ok, suave, barra }) => {
  const acciones = botones([btn('Importar reloj', 'importar'), btn('Anotar marcas', 'anotarM'), btn('Pasar a la planilla', 'pasar', true)], 'acciones');
  const GENTE = [
    ['Ana Lucía Morales Pérez', 'Oficina · 08:00 a 17:00', '0 / 21', '—', '—', '0 h 00', '<small>No marca</small>', 'noMarca'],
    ['Byron Estuardo Chávez Ajú', 'Planta de madrugada · 04:00 a 12:00', '24 / 25', '2 (18 min)', '1 h 00', '191 h 42', '<b class="gv-rojo">1</b>', 'filaByron'],
    ['Edwin Alberto Son Quiché', 'Planta de madrugada · 04:00 a 12:00', '23 / 25', '1 (7 min)', '2 h 30', '186 h 30', '<b class="gv-rojo">1</b>', ''],
    ['José Manuel Xicará Tum', 'Planta de madrugada · 04:00 a 12:00', '25 / 25', '—', '4 h 00', '204 h 00', '—', ''],
    ['María José García Velásquez', 'Tienda · 09:00 a 18:00', '24 / 25', '3 (41 min)', '—', '213 h 10', '<b class="gv-rojo">1</b>', '']
  ];
  const DIC = [['0 / 7', '—', '—', '0 h 00', '<small>No marca</small>'], ['8 / 8', '—', '—', '64 h 10', '—'], ['8 / 8', '1 (6 min)', '1 h 00', '65 h 00', '—'], ['8 / 8', '—', '—', '64 h 00', '—'], ['8 / 8', '—', '—', '72 h 05', '—']];
  const area = mes => `${acciones}
    ${barra(`<span data-g="mes">‹ <b>${mes === 'dic' ? 'Diciembre 2026' : 'Noviembre 2026'}</b> ›</span> ${mes === 'dic' ? '' : chip('Este mes', '', 'esteMes')}`, '<span class="gv-suave">Tolerancia de 5 minutos; horas extra desde media hora después de su salida.</span>', 'barraMes')}
    ${mes === 'dic' ? cifs([cif('Con marcas', '9 de 11', 'personas este mes'), cif('Llegadas tarde', '1', 'más de 5 minutos'), cif('Horas extra', '1 h 00', 'después de su salida'), cif('Días sin marca', '0', 'de quienes sí marcan')], 'kpis')
      : cifs([cif('Con marcas', '9 de 11', 'personas este mes'), cif('Llegadas tarde', '6', 'más de 5 minutos'), cif('Horas extra', '7 h 30', 'después de su salida'), cif('Días sin marca', '3', 'de quienes sí marcan')], 'kpis')}
    ${tabla(['Persona', 'Marcas', 'Tarde', 'Horas extra', 'Trabajadas', 'Sin marca'], GENTE.map((r, i) => mes === 'dic' ? r.slice(0, 2).concat(DIC[i], r[7]) : r).map(([n, h, m, t, x, tr, s, g]) => fila([`<b>${n}</b><br><small>${h}</small>`, d(m), d(t), d(x), d(tr), `<span${g === 'noMarca' ? ' data-g="noMarca"' : ''}>${s}</span>`], g === 'filaByron' ? g : '')), 'lista')}`;
  const lapiz = g => btn(svg(IC.lapiz), g);
  const DIAS = [
    ['lun 2', '03:58', '12:01', '8 h 03', '', '', 'Completo <small>(reloj)</small>', ''],
    ['mar 3', '04:12', '12:00', '7 h 48', '12 min', '', 'Llegó tarde <small>(reloj)</small>', ''],
    ['mié 4', '—', '—', '—', '', '', '<b class="gv-rojo">Sin marca</b>', 'diaSin'],
    ['jue 5', '03:55', '13:00', '9 h 05', '', '1 h 00', 'Completo <small>(reloj)</small>', 'diaExtra'],
    ['vie 6', '04:06', '12:02', '7 h 56', '6 min', '', 'Llegó tarde <small>(reloj)</small>', '']
  ];
  const hojaDet = hoja('Byron Estuardo Chávez Ajú · Noviembre 2026 · Planta de madrugada, 04:00 a 12:00, lunes a sábado', tabla(['Día', 'Entrada', 'Salida', 'Horas', 'Tarde', 'Extra', 'Estado', ''], DIAS.map(([dia, e, s, h, t, x, est, g]) => fila([dia, e, s, h, t, x, est, lapiz(g === 'diaSin' ? 'lapizDia' : '')], g)), 'dias'), botones([btn('Cerrar', '', true)]));
  const hojaMarca = hoja('Marca del 04/11/2026 · Byron Estuardo Chávez Ajú', `<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="marcaCampos">${campo('Entrada', '04:00')}${campo('Salida', '12:00')}</div>${campo('Nota', 'Olvidó marcar; lo confirmó su jefe')}`, botones([btn('Cancelar'), btn('Guardar', 'guardarMarca', true)]));
  const hojaImportar = hoja('Importar reloj', `${suave('El Excel o CSV que saca el reloj marcador: una fila por marca, con el código, el DPI o el nombre de la persona, y la fecha y hora. Se toma la primera marca del día como entrada y la última como salida. Si ya había marca ese día, se reemplaza: nada se duplica.')}
    ${campo('Archivo', 'reloj-noviembre-2026.xlsx', 'archivo')}
    <div class="gv-sinmov" data-g="resultado" style="flex-direction:column;align-items:flex-start"><span><b>212</b> días de <b>9</b> personas · 18 ya tenían marca y se reemplazan.</span><span class="gv-rojo">1 código no se encontró en el expediente: 0457. No se importa.</span><small>Columnas que se leyeron: Código, Fecha y hora.</small></div>`, botones([btn('Cancelar'), btn('Importar', 'importarSi', true)]));
  const hojaAnotar = hoja('Anotar marcas', `${suave('La entrada y la salida de cada persona en un día. Lo que dejes vacío no cambia.')}
    <div class="gv-barra-t">${campo('Día', '10/12/2026')}${btn('Llenar con su horario', 'llenar')}</div>
    ${tabla(['Persona', 'Entrada', 'Salida'], [fila(['<b>Byron Estuardo Chávez Ajú</b><br><small>04:00 a 12:00</small>', '04:00', '12:00']), fila(['<b>Carlos Enrique Orellana Batz</b><br><small>08:00 a 17:00</small>', '08:00', '17:00']), fila(['<b>Edwin Alberto Son Quiché</b><br><small>04:00 a 12:00</small>', '04:02', '12:00'])], 'filasAnotar')}`, botones([btn('Cancelar'), btn('Guardar', 'guardarA', true)]));
  const hojaPasar = hoja('Pasar a la planilla', `${suave('Noviembre 2026. Marca lo que confirmas: las faltas se pintan «0» en su calendario y las horas extra reemplazan las anotadas del mes.')}
    ${tabla(['', 'Persona', 'Días sin marca', 'Horas extra'], [fila([cajita(true), 'Byron Estuardo Chávez Ajú', '4', '1 h 00 <small>(1 h)</small>']), fila([cajita(true), 'Edwin Alberto Son Quiché', '12', '2 h 30 <small>(2.5 h)</small>']), fila([cajita(true), 'José Manuel Xicará Tum', '—', '4 h 00 <small>(4 h)</small>']), fila([cajita(true), 'María José García Velásquez', '19', '—'])], 'tablaPasar')}`, botones([btn('Cancelar'), btn('Pasar lo marcado', 'pasarSi', true)]));
  return {
    titulo: 'Cómo se trabaja Asistencia', pantalla: { titulo: 'Asistencia', menu: 8 },
    para: 'Las entradas y salidas contra el horario de cada persona: llegadas tarde, horas extra y días sin marca. Se anotan a mano o se importan del reloj, y se pasan a la planilla.',
    caps: [
      { k: 'mes', t: '1 · El mes', e0: { h3: 'Asistencia', area: area('dic') }, tomas: [
        { t: 'Arriba se elige el mes con las flechas.', en: 'mes', clic: true, luego: { area: area('nov') } },
        { t: 'En otro mes sale «Este mes» para volver al de hoy.', en: 'esteMes' },
        { t: 'Cuántas personas marcaron, las llegadas tarde de más de 5 minutos, las horas extra y los días sin marca.', en: 'kpis', ms: 5200 },
        { t: 'Cada persona con su horario: marcas de los días hábiles, llegadas tarde, horas extra y horas trabajadas.', en: 'lista', ms: 5000 },
        { t: 'Si no tiene ninguna marca en el mes dice «No marca»: no usa el reloj o falta importar sus marcas.', en: 'noMarca', ms: 4800 }
      ] },
      { k: 'dia', t: '2 · Día por día', e0: { h3: 'Asistencia', area: area('nov') }, tomas: [
        { t: 'Al tocar a una persona se abre su mes día por día.', en: 'filaByron', clic: true, luego: { hoja: hojaDet, hojaAncha: true } },
        { t: 'Entrada, salida, horas, minutos tarde, horas extra y de dónde vino la marca: reloj, celular, QR o a mano.', en: 'dias', ms: 5200 },
        { t: 'Los días hábiles sin marca salen en rojo.', en: 'diaSin' },
        { t: 'El lápiz corrige la marca de ese día.', en: 'lapizDia', clic: true, luego: { hoja: hojaMarca, hojaAncha: false } },
        { t: 'Se escribe la entrada, la salida y una nota. «Guardar» la deja como marca a mano.', en: 'guardarMarca', clic: true, luego: { hoja: null, arriba: ok('Marca guardada.') }, ms: 4400 }
      ] },
      { k: 'traer', t: '3 · Traer las marcas', e0: { h3: 'Asistencia', area: area('nov') }, tomas: [
        { t: '«Importar reloj» trae el Excel o CSV que saca el reloj marcador.', en: 'importar', clic: true, luego: { hoja: hojaImportar, hojaAncha: true } },
        { t: 'Antes de importar dice cuántos días y personas trae, cuáles se reemplazan y qué códigos no se encontraron.', en: 'resultado', ms: 5200 },
        { t: '«Importar» guarda las marcas. Nada se duplica.', en: 'importarSi', clic: true, luego: { hoja: null, arriba: ok('212 días importados.') } },
        { t: '«Anotar marcas» anota a mano la entrada y la salida de todos en un día.', en: 'anotarM', clic: true, luego: { hoja: hojaAnotar, hojaAncha: true, arriba: '' } },
        { t: '«Llenar con su horario» completa las vacías con la entrada y la salida de su horario, a quienes trabajan ese día.', en: 'llenar', ms: 5000 },
        { t: '«Guardar» deja solo lo que cambió.', en: 'guardarA', clic: true, luego: { hoja: null, arriba: ok('3 marcas guardadas.') } }
      ] },
      { k: 'pasar', t: '4 · Pasar a la planilla', e0: { h3: 'Asistencia', area: area('nov') }, tomas: [
        { t: '«Pasar a la planilla» reúne las faltas y las horas extra del mes.', en: 'pasar', clic: true, luego: { hoja: hojaPasar, hojaAncha: true } },
        { t: 'Se desmarca lo que no se confirma. Las faltas se pintan «0» en su calendario y las horas extra reemplazan las anotadas del mes.', en: 'tablaPasar', ms: 5600 },
        { t: '«Pasar lo marcado» lo lleva a la planilla del mes. Si ya está cerrada, primero hay que reabrirla.', en: 'pasarSi', clic: true, luego: { hoja: null, arriba: ok('Pasado a la planilla de noviembre 2026: 4 personas.') }, ms: 4800 }
      ] }
    ],
    pasos: [
      { t: 'Arriba eliges el <b>mes</b>; <b>«Este mes»</b> te regresa al de hoy.', ir: { ruta: '#/e/{eid}/asistencia', foco: '.rh-barra-mes-tol' }, irTxt: 'Ir al mes' },
      { t: 'Cada persona contra su horario: marcas, llegadas tarde de más de 5 minutos, horas extra desde media hora después de su salida y días sin marca.', ir: { ruta: '#/e/{eid}/asistencia', foco: '.rh-kpis-4' }, irTxt: 'Ir a los totales' },
      { t: 'Toca a una persona para verla <b>día por día</b>; con el lápiz corriges la marca de un día.', ir: { ruta: '#/e/{eid}/asistencia', foco: '[data-asis]' }, irTxt: 'Ir a la lista' },
      { t: '<b>«Importar reloj»</b> trae el Excel o CSV del reloj marcador: la primera marca del día es la entrada y la última la salida, sin duplicar.', ir: { ruta: '#/e/{eid}/asistencia', foco: '#importarReloj' }, irTxt: 'Ir a «Importar reloj»' },
      { t: '<b>«Anotar marcas»</b> anota a mano la entrada y la salida de todos en un día; <b>«Llenar con su horario»</b> completa las vacías.', ir: { ruta: '#/e/{eid}/asistencia', foco: '#anotarDia' }, irTxt: 'Ir a «Anotar marcas»' },
      { t: '<b>«Pasar a la planilla»</b> lleva al calendario de la planilla del mes las faltas y las horas extra que confirmes.', ir: { ruta: '#/e/{eid}/asistencia', foco: '#pasarPlanilla' }, irTxt: 'Ir a «Pasar a la planilla»' }
    ]
  };
});
