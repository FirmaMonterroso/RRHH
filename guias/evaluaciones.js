Guia.registrar('evaluaciones', ({ btn, chip, chips, cif, cifs, fila, tabla, d, cajita, hoja, campo, botones, ok, suave, h4, barra }) => {
  const cabeza = (extra) => `${botones([btn('Competencias por puesto', 'compPuesto'), btn('Abrir ciclo', 'abrirCiclo', true)], 'acciones')}${extra || ''}`;
  const barraCiclo = barra('<b>Evaluación anual 2026</b> <small>Del 01/01/2026 al 31/12/2026 · límite 15/12/2026</small>', `<span>${btn('Excel', 'excel')} ${btn('Cerrar ciclo', 'cerrarCiclo')}</span>`, 'ciclo');
  const kpis = (cal, cer, prom) => cifs([cif('Autoevaluadas', '4 / 11', 'en el portal'), cif('Calificadas', `${cal} / 11`, 'por el jefe o RRHH', 'kCal'), cif('Cerradas', `${cer} / 11`, 'el empleado ya ve su nota', 'kCer'), cif('Promedio', prom, 'de las cerradas')], 'kpis');
  const PERS = [
    ['Trabajador Ejemplo 1', 'Ayudante de panadería · Producción · se autoevaluó', 'personaUno'],
    ['Trabajador Ejemplo 4', 'Maestro panadero · Producción · se autoevaluó', 'personaCatorce'],
    ['Trabajadora Ejemplo 4', 'Vendedora de mostrador · Ventas · sin autoevaluación', 'personaSiete'],
    ['Trabajadora Ejemplo 5', 'Contadora · Administración · se autoevaluó', 'personaTres']
  ];
  const estado = (k, paso) => {
    if (k === 'personaTres') return ['91.0 %', chip('Cerrada', 'verde'), [btn('Ver', 'verPersonaTres')]];
    if (k === 'personaUno' && paso >= 1) return paso >= 2 ? ['84.0 %', chip('Cerrada', 'verde'), [btn('Ver')]] : ['84.0 %', chip('Calificada, falta cerrar', 'ambar'), [btn('✎ Cambiar'), btn('Cerrar', 'cerrarPersonaUno'), btn('Ver')]];
    if (k === 'personaCatorce') return ['', chip('Autoevaluada', 'gris'), [btn('✎ Calificar')]];
    if (k === 'personaUno') return ['', chip('Autoevaluada', 'gris'), [btn('✎ Calificar', 'calificarPersonaUno')]];
    return ['', chip('Pendiente', 'gris'), [btn('✎ Calificar')]];
  };
  const lista = (paso, fil) => `${chips([chip(`Todas · 11`, fil === 0 ? 'on' : '', 'fTodas'), chip(`Por calificar · ${paso >= 1 ? 9 : 10}`, fil === 1 ? 'on' : '', 'fCalificar'), chip(`Por cerrar · ${paso === 1 ? 1 : 0}`, fil === 2 ? 'on' : '', 'fCerrar'), chip(`Cerradas · ${paso >= 2 ? 2 : 1}`, fil === 3 ? 'on' : '')], 'filtros')}
    ${tabla(['Persona', 'Nota', 'Estado', ''], PERS.map(([n, s, k]) => { const [p, c, b] = estado(k, paso); return fila([`<b>${n}</b><br><small>${s}</small>`, d(p), c, botones(b)], 'f' + k); }), 'lista')}`;
  const pantalla = (paso, fil, prom) => `${barraCiclo}${kpis(paso >= 1 ? 3 : 2, paso >= 2 ? 2 : 1, prom || '91.0 %')}${lista(paso, fil)}`;
  const abrir = hoja('Abrir ciclo de evaluación', `<div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="datosCiclo">${campo('Nombre', 'Evaluación anual 2026')}${campo('Tipo', 'Anual')}${campo('Fecha límite', '15/12/2026')}${campo('Período evaluado: desde', '01/01/2026')}${campo('Hasta', '31/12/2026')}${campo('Peso de las metas', '40 % metas y 60 % competencias', 'peso')}</div>
    <div class="gv-arch" data-g="auto">${cajita(true)}<span>El empleado se autoevalúa en su portal</span><span></span></div>
    ${h4('Personas · 11 de 11 marcadas')}${chips([chip('Todas', 'on'), chip('Ninguna'), chip('Solo Administración'), chip('Solo Producción'), chip('Solo Ventas'), chip('Solo Logística')], 'personas')}`, botones([btn('Cancelar'), btn('Abrir ciclo', 'confirmarCiclo', true)]));
  const comps = hoja('Competencias por puesto', `${campo('Puesto', 'Ayudante de panadería · generales', 'puesto')}${tabla(['Competencia', 'Qué se espera'], [fila(['Calidad del trabajo', 'Hace su trabajo bien, completo y sin errores.']), fila(['Responsabilidad', 'Cumple lo que se le pide a tiempo y cuida lo que se le confía.']), fila(['Puntualidad y asistencia', 'Llega a tiempo y no falta sin motivo.']), fila(['Trabajo en equipo', 'Colabora con sus compañeros y comparte lo que sabe.']), fila(['Actitud y servicio', 'Trata bien a clientes y compañeros.'])], 'compLista')}${botones([btn('Agregar'), btn('Usar las generales')])}${suave('De 4 a 6 competencias funciona bien. Las evaluaciones ya abiertas no cambian.')}`, botones([btn('Cerrar'), btn('Guardar este puesto', 'guardarComp', true)]));
  const escala = (sel, suyo) => `<span style="display:inline-flex;gap:4px">${[1, 2, 3, 4, 5].map(n => `<span style="display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font-size:11px;border:1.5px solid ${n === suyo ? 'var(--aviso)' : 'var(--border)'};${n === sel ? 'background:var(--primary);color:var(--sobre-primary);border-color:var(--primary)' : ''}">${n}</span>`).join('')}</span>`;
  const COMPS = [['Calidad del trabajo', 4, 4], ['Responsabilidad', 4, 5], ['Puntualidad y asistencia', 5, 5], ['Trabajo en equipo', 3, 4], ['Actitud y servicio', 4, 4]];
  const calificar = hoja('Calificar a Trabajador', `${suave('Evaluación anual 2026 · Ayudante de panadería · ya se autoevaluó: su nota sale marcada.')}${suave('1 Muy por debajo · 2 Por debajo · 3 Cumple · 4 Supera · 5 Sobresaliente', 'escala')}
    ${tabla(['Competencia', 'Calificación'], COMPS.map(([t, j, a], i) => fila([`<b>${t}</b><br><small>Se calificó: ${a}</small>`, escala(j, a)], i === 0 ? 'comp1' : '')), 'comps')}
    ${h4('Metas del período (40 % de la nota)')}${tabla(['Meta', 'Peso %', 'Logró %'], [fila(['Bajar la merma del pan dulce', d('100'), d('90')])], 'metas')}
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="comentarios">${campo('Fortalezas', 'Puntual y ordenado.')}${campo('Qué debe mejorar', 'Pedir ayuda a tiempo.')}${campo('Comentario general', 'Buen año.')}</div>`, botones([btn('Cancelar'), btn('Guardar calificación', 'guardarCal', true)]));
  const cerrar = conPlan => hoja('Cerrar la evaluación de Trabajador', `<div data-g="nota" style="display:flex;align-items:center;gap:10px;margin-bottom:8px">${chip('Supera lo esperado', 'verde')}<b style="font-size:20px">84.0 %</b><small>Competencias 80.0 % · metas 90.0 % (40 % de la nota)</small></div>
    ${tabla(['Competencia', 'Autoevaluación', 'Jefe'], COMPS.slice(0, 4).map(([t, j, a]) => fila([t, d(String(a)), d(`<b>${j}</b>`)])), 'tablaComp')}
    ${campo('Plan de mejora', conPlan ? 'Para el siguiente período, Trabajador y su jefe acuerdan: 1. Trabajo en equipo: darle una tarea en pareja con un compañero con experiencia…' : '—', 'plan')}
    ${botones([btn('Proponer con IA', 'planIA')])}`, botones([btn('Cancelar'), btn('Cerrar evaluación', 'confirmarCerrar', true)]));
  const verHoja = hoja('Evaluación de Trabajadora', `<div data-g="hojaEv" style="padding:10px;border:1px solid var(--border);border-radius:8px;font-size:11px"><b>La Espiga</b><p style="text-align:center;font-weight:700;margin:8px 0">EVALUACIÓN DE DESEMPEÑO</p><p><b>Trabajadora Ejemplo 5</b> · Contadora · Administración<br>Evaluación anual 2026: del 01/01/2026 al 31/12/2026</p><p><b>Resultado: 91.0 % · Sobresaliente</b></p><p style="display:flex;justify-content:space-around;margin-top:16px"><span>______________<br>Evaluado</span><span>______________<br>Evaluador</span></p></div>`, botones([btn('Cerrar'), btn('Imprimir', 'imprimirEv', true)]));
  const sub = 'Competencias de 1 a 5 y metas del período. El empleado se autoevalúa, el jefe califica y RRHH cierra.';
  return {
    titulo: 'Cómo se trabaja Evaluaciones', pantalla: { titulo: 'Evaluaciones', menu: 8 },
    para: 'Las evaluaciones de desempeño por ciclo: competencias de 1 a 5 y metas del período; el empleado se autoevalúa, el jefe califica y RRHH cierra.',
    caps: [
      { k: 'ciclo', t: '1 · Abrir un ciclo', e0: { arriba: cabeza(), et: sub, h3: 'Evaluaciones', area: pantalla(0, 0) }, tomas: [
        { t: '«Competencias por puesto» dice qué se califica en cada puesto. Si un puesto no tiene, lleva las cinco generales.', en: 'compPuesto', clic: true, luego: { hoja: comps, hojaAncha: true }, ms: 5000 },
        { t: 'Se escoge el puesto, se cambian o se agregan competencias y se guarda. Las evaluaciones ya abiertas no cambian.', en: 'guardarComp', clic: true, luego: { hoja: null }, ms: 4800 },
        { t: '«Abrir ciclo» crea una evaluación anual, semestral, trimestral o de fin del período de prueba.', en: 'abrirCiclo', clic: true, luego: { hoja: abrir, hojaAncha: true } },
        { t: 'Nombre, período, fecha límite y cuánto pesan las metas en la nota.', en: 'datosCiclo', ms: 4400 },
        { t: 'Con la autoevaluación marcada, a cada persona le sale en su portal para calificarse.', en: 'auto', ms: 4400 },
        { t: 'Se marca a quién incluye: todas, ninguna o solo un departamento. «Abrir ciclo» crea la evaluación de cada persona marcada.', en: 'confirmarCiclo', clic: true, luego: { hoja: null }, ms: 5200 }
      ] },
      { k: 'calificar', t: '2 · Calificar', e0: { arriba: cabeza(), et: sub, h3: 'Evaluaciones', area: pantalla(0, 0) }, tomas: [
        { t: 'Arriba, el ciclo con su período y su fecha límite. Debajo, cuántas van autoevaluadas, calificadas y cerradas.', en: 'kpis', ms: 4800 },
        { t: 'Los filtros separan a quienes faltan por calificar, por cerrar y las ya cerradas.', en: 'filtros', ms: 4000 },
        { t: '«Calificar» abre las competencias de su puesto.', en: 'calificarPersonaUno', clic: true, luego: { hoja: calificar, hojaAncha: true } },
        { t: 'Cada competencia se califica de 1 a 5. Si se autoevaluó, su propia nota sale marcada para comparar.', en: 'comp1', ms: 5000 },
        { t: 'Si el ciclo lleva metas, se anota el peso de cada una y cuánto logró. Después, fortalezas, qué debe mejorar y un comentario.', en: 'metas', ms: 5200 },
        { t: '«Guardar calificación» la deja lista para que RRHH la cierre.', en: 'guardarCal', clic: true, luego: { hoja: null, area: pantalla(1, 0) } }
      ] },
      { k: 'cerrar', t: '3 · Cerrar y ver', e0: { arriba: cabeza(), et: sub, h3: 'Evaluaciones', area: pantalla(1, 0) }, tomas: [
        { t: '«Cerrar» muestra la nota final, que junta competencias y metas, con su categoría.', en: 'cerrarPersonaUno', clic: true, luego: { hoja: cerrar(false), hojaAncha: true } },
        { t: 'Se compara lo que la persona se puso con lo que le puso su jefe.', en: 'tablaComp', ms: 4400 },
        { t: '«Proponer con IA» escribe un plan de mejora según las competencias más bajas. Se cambia si hace falta.', en: 'planIA', clic: true, luego: { hoja: cerrar(true), hojaAncha: true }, ms: 4800 },
        { t: '«Cerrar evaluación»: el empleado ve su nota y su plan en su portal.', en: 'confirmarCerrar', clic: true, luego: { hoja: null, area: pantalla(2, 0, '87.5 %') } },
        { t: 'El ojo abre la evaluación para imprimirla y firmarla.', en: 'verPersonaTres', clic: true, luego: { hoja: verHoja } },
        { t: 'Cuando ya no se califica más, «Cerrar ciclo». «Excel» baja las calificaciones del ciclo.', en: 'ciclo', e: { hoja: null }, ms: 4800 }
      ] }
    ],
    pasos: [
      { t: 'Revisa qué se califica en cada puesto con <b>«Competencias por puesto»</b>.', ir: { ruta: '#/e/{eid}/evaluaciones', foco: '#compPuesto' }, irTxt: 'Ir a «Competencias por puesto»' },
      { t: 'Toca <b>«Abrir ciclo»</b>: nombre, período, fecha límite, peso de las metas, autoevaluación y a quién incluye.', ir: { ruta: '#/e/{eid}/evaluaciones', foco: '#abrirCiclo' }, irTxt: 'Ir a «Abrir ciclo»' },
      { t: 'Usa los filtros <b>«Por calificar»</b>, <b>«Por cerrar»</b> y <b>«Cerradas»</b> para ver qué falta.', ir: { ruta: '#/e/{eid}/evaluaciones', foco: '.rh-ev-fil' }, irTxt: 'Ir a los filtros' },
      { t: 'En cada persona, <b>«Calificar»</b>: competencias de 1 a 5, metas y comentarios; luego <b>«Guardar calificación»</b>.', ir: { ruta: '#/e/{eid}/evaluaciones', foco: '.rh-ev-lista' }, irTxt: 'Ir a la lista' },
      { t: 'RRHH toca <b>«Cerrar»</b>, revisa la nota, escribe el plan de mejora y toca <b>«Cerrar evaluación»</b>. El empleado lo ve en su portal.' },
      { t: 'Con el <b>ojo</b> se imprime la evaluación para firmarla.' },
      { t: 'Al terminar, <b>«Cerrar ciclo»</b>; <b>«Excel»</b> baja las calificaciones.', ir: { ruta: '#/e/{eid}/evaluaciones', foco: '#excelCiclo' }, irTxt: 'Ir a «Excel»' }
    ]
  };
});
