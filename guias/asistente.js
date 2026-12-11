Guia.registrar('asistente', ({ btn, chip, chips, fila, tabla, hoja, campo, botones, ok, ojo, suave, h4, barra }) => {
  const partes = (on, nRev, nBor) => chips([
    chip(`Revisión antes del cierre${nRev ? ' · ' + nRev : ''}`, on === 0 ? 'on' : '', 'tRevision'),
    chip('Redactar', on === 1 ? 'on' : '', 'tRedactar'),
    chip(`Borradores${nBor ? ' · ' + nBor : ''}`, on === 2 ? 'on' : '', 'tBorradores'),
    chip('Preguntar', on === 3 ? 'on' : '', 'tPreguntar')
  ], 'partes');
  const arriba = (on, nRev, nBor, extra) => `${suave('Consultas con IA hoy: 2', 'uso')}${partes(on, nRev == null ? 4 : nRev, nBor == null ? 1 : nBor)}${extra || ''}`;
  const item = (n, que, det, acc, g) => fila([`<b>${n}</b><br><small>${que}</small><br><small>${det}</small>`, botones([btn(acc, g ? g + 'Arreglar' : ''), btn('Explicar', g ? g + 'Explicar' : ''), btn('✓', g ? g + 'Visto' : '')])], g || '');
  const revision = (sin) => `${barra('<b>‹ Diciembre 2026 ›</b>', `<span>${chip(sin ? '3 por revisar' : '4 por revisar', 'rojo', 'resumen')} ${btn('Excel', 'excelRev')}</span>`, 'mes')}
    ${suave('Revisión con reglas fijas: no gasta IA, solo avisa y nunca bloquea. Salario mínimo que se usa: no agrícola, departamento de Guatemala, Q 4,002.28 al mes.')}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <div data-g="catSalario">${h4(`Salario e IGSS · ${sin ? 1 : 2}`)}${tabla(['Persona y lo que sale', ''], [
        sin ? '' : item('Kevin Josué López Sicán', 'Salario bajo el mínimo: Q 4,000.00', 'Le faltan Q 2.28 para el mínimo.', 'Arreglar', 'kevin'),
        item('Gloria Esperanza Tuyuc Mendoza', 'Cotiza al IGSS y no tiene número de afiliación', 'Sin el número no sale bien en el archivo del IGSS.', 'Arreglar')
      ].filter(Boolean))}</div>
      <div data-g="catVac">${h4('Vacaciones y contratos · 1')}${tabla(['Persona y lo que sale', ''], [item('Kevin Josué López Sicán', 'Su contrato a plazo fijo vence el 15/12/2026', 'Faltan 5 días. Decida antes si se renueva o termina.', 'Arreglar')])}</div>
      <div data-g="catFichas">${h4('Fichas incompletas · 1')}${tabla(['Persona y lo que sale', ''], [item('Gloria Esperanza Tuyuc Mendoza', 'Le falta: NIT', 'Con la ficha completa salen bien la planilla y los documentos.', 'Arreglar')])}</div>
      <div data-g="catPlanilla">${h4('Planilla rara · Bien')}${suave('Nada que revisar.')}</div>
    </div>${sin ? `<div data-g="revisados">${h4('› Ya revisados (1)')}</div>` : ''}`;
  const explicar = hoja('Por qué sale · Kevin Josué López Sicán', `<p><b>Salario bajo el mínimo: Q 4,000.00</b></p><p>El salario mínimo no agrícola del departamento de Guatemala es de Q 4,002.28 al mes, sin la bonificación incentivo. Para arreglarlo, suba su salario en la ficha, en «Salario y pago».</p>${suave('Respuesta de ejemplo: en la demo la IA no está conectada.')}`, botones([btn('Cerrar', 'cerrarExp', true)]));
  const TIPOS = [['Llamada de atención', 'Verbal, por escrito o memorándum, con los hechos que usted escriba.', 'llamada'], ['Descripción de puesto', 'Funciones, requisitos y a quién reporta. Queda guardada en el puesto.', ''], ['Aviso o comunicado', 'Asueto, cambio de horario, aguinaldo, listo para WhatsApp, correo o el portal.', 'comunicado'], ['Respuesta al empleado', 'Contesta una solicitud del portal en tono formal y le llega a su portal.', '']];
  const redactar = `<div data-g="tipos" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${TIPOS.map(([t, s, g]) => `<div${g ? ` data-g="${g}"` : ''} style="padding:10px;border:1px solid var(--border);border-radius:8px;font-size:11px"><b style="font-size:12.5px">${t}</b><br><small>${s}</small></div>`).join('')}</div>
    ${ojo('Todo sale como borrador. La llamada de atención pasa a Documentos con número, la descripción se guarda en el puesto, el comunicado se manda por donde usted escoja y la respuesta le llega a su portal.', 'notaRed')}`;
  const ventana = conTexto => hoja('Llamada de atención', `<div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="datosLl">${campo('Persona', 'Edwin Alberto Son Quiché')}${campo('Qué documento', 'Amonestación por escrito')}${campo('Fecha del hecho', '08/12/2026')}${campo('Tono', 'Firme')}</div>
    ${campo('Qué pasó', 'Llegó 40 minutos tarde tres días seguidos sin avisar.')}
    ${botones([btn(conTexto ? 'Redactar otra vez' : 'Redactar con IA', 'redactarIA')])}
    ${conTexto ? campo('Texto', 'Por este medio se le amonesta por escrito porque los días 4, 5 y 8 de diciembre de 2026 se presentó a trabajar 40 minutos tarde sin avisar…', 'borrador') : suave('Usted lo revisa, lo cambia si quiere y lo aprueba. Nada se manda ni se guarda solo.')}`, botones([btn('Cancelar'), btn('Guardar borrador', 'guardarBor'), btn('Aprobar y hacer documento', 'aprobarDoc', true)]));
  const borradores = vista => `${chips([chip('Por aprobar · 2', vista === 0 ? 'on' : '', 'fPor'), chip('Aprobados · 3', vista === 1 ? 'on' : ''), chip('Todos · 5', vista === 2 ? 'on' : '')], 'filtrosBor')}
    ${tabla(['Borrador', 'Estado', ''], [
      fila(['<b>Amonestación por escrito · Edwin Alberto Son Quiché</b><br><small>Llamada de atención · Marco Pineda · 10/12/2026</small>', chip('Borrador', 'ambar'), botones([btn('Revisar', 'revisarB'), btn('Aprobar', 'aprobarB'), btn('Descartar', 'descartarB')])], 'filaB'),
      fila(['<b>Asueto del 24 de diciembre</b><br><small>Aviso o comunicado · Marco Pineda · 09/12/2026</small>', chip('Borrador', 'ambar'), botones([btn('Revisar'), btn('Aprobar'), btn('Imprimir')])]),
      fila(['<b>Descripción de puesto · Piloto repartidor</b><br><small>Descripción de puesto · Marco Pineda · 02/12/2026</small>', chip('Aprobado', 'verde'), botones([btn('Imprimir'), btn('Ver')])])
    ], 'listaBor')}`;
  const chat = conResp => `<div data-g="chat" style="display:flex;flex-direction:column;gap:8px;font-size:12px">
      <div style="align-self:flex-start;max-width:75%;padding:8px 12px;border-radius:12px;background:var(--bg3)">Hola, Marco. Pregúnteme sobre su gente, la planilla o la ley laboral. Yo preparo la información; usted decide y aprueba.</div>
      ${conResp ? `<div style="align-self:flex-end;max-width:75%;padding:8px 12px;border-radius:12px;background:var(--primary);color:var(--sobre-primary)">¿Cómo se calcula el aguinaldo?</div><div data-g="respuesta" style="align-self:flex-start;max-width:75%;padding:8px 12px;border-radius:12px;background:var(--bg3)">Es un salario mensual completo por año trabajado, del 1 de diciembre al 30 de noviembre. Se paga la mitad en diciembre y la otra mitad en enero, o todo en diciembre.<br><small>Respuesta de ejemplo</small></div>` : ''}
    </div>
    ${chips([chip('¿Qué falta revisar antes del cierre?', '', 'sug1'), chip('¿Cuál es el salario mínimo?'), chip('¿Cómo se calcula la indemnización?')], 'sugerencias')}
    ${barra('<span style="flex:1;padding:7px 10px;border:1px solid var(--border);border-radius:8px;color:var(--text-muted)">Escriba su pregunta</span>', btn('Preguntar', 'preguntar', true), 'escribir')}`;
  const sub = 'Revisa antes del cierre, redacta y responde preguntas. Usted aprueba siempre: el asistente no cambia nada solo.';
  return {
    titulo: 'Cómo se trabaja Asistente', pantalla: { titulo: 'Asistente', menu: 4 },
    para: 'Revisa la planilla del mes antes del cierre, redacta borradores y responde preguntas; nada cambia hasta que usted lo aprueba.',
    caps: [
      { k: 'revision', t: '1 · Revisión antes del cierre', e0: { arriba: arriba(0), et: sub, h3: 'Revisión antes del cierre', area: revision(false) }, tomas: [
        { t: '«Revisión antes del cierre» busca, con reglas fijas, lo que conviene arreglar antes de cerrar la planilla. No gasta IA y nunca bloquea.', en: 'resumen', ms: 5200 },
        { t: 'Sale por grupos: salario e IGSS, vacaciones y contratos, fichas incompletas y planilla rara.', en: 'catSalario', ms: 4400 },
        { t: '«Arreglar» abre la parte de la ficha que hay que corregir, ahí mismo.', en: 'kevinArreglar', ms: 4000 },
        { t: '«Explicar» pide al asistente por qué sale y cómo se arregla.', en: 'kevinExplicar', clic: true, luego: { hoja: explicar } },
        { t: 'Con el visto bueno deja de salir este mes; queda en «Ya revisados», con quién lo revisó y cuándo.', en: 'kevinVisto', clic: true, e: { hoja: null }, luego: { arriba: arriba(0, 3), area: revision(true) }, ms: 4800 },
        { t: 'Las flechas cambian de mes y «Excel» baja la revisión del mes.', en: 'mes', ms: 4000 }
      ] },
      { k: 'redactar', t: '2 · Redactar', e0: { arriba: arriba(0), et: sub, h3: 'Revisión antes del cierre', area: revision(false) }, tomas: [
        { t: '«Redactar» prepara cuatro clases de escritos.', en: 'tRedactar', clic: true, luego: { arriba: arriba(1), h3: 'Redactar', area: redactar } },
        { t: 'Llamada de atención, descripción de puesto, aviso o comunicado y respuesta al empleado.', en: 'tipos', ms: 4400 },
        { t: 'Por ejemplo, la llamada de atención: se escoge a la persona, el documento, la fecha, el tono y qué pasó.', en: 'llamada', clic: true, luego: { hoja: ventana(false), hojaAncha: true }, ms: 4600 },
        { t: '«Redactar con IA» escribe el borrador con lo que se puso arriba.', en: 'redactarIA', clic: true, luego: { hoja: ventana(true), hojaAncha: true } },
        { t: 'El texto se lee y se cambia si hace falta. Nada se manda ni se guarda solo.', en: 'borrador', ms: 4400 },
        { t: '«Guardar borrador» lo deja para aprobarlo después; «Aprobar y hacer documento» lo pasa a Documentos con número.', en: 'guardarBor', clic: true, luego: { hoja: null, arriba: arriba(1, 4, 2, ok('Borrador guardado. Lo aprueba en Asistente › Borradores.')) }, ms: 5200 }
      ] },
      { k: 'borradores', t: '3 · Borradores', e0: { arriba: arriba(2, 4, 2), et: sub, h3: 'Borradores', area: borradores(0) }, tomas: [
        { t: '«Borradores» junta lo que se redactó: por aprobar, aprobados y todos.', en: 'filtrosBor', ms: 4000 },
        { t: '«Revisar» abre el borrador para leerlo o cambiarlo.', en: 'revisarB' },
        { t: '«Aprobar» sigue el paso que toca: hace el documento, lo guarda en el puesto, lo manda o lo deja en el portal.', en: 'aprobarB', clic: true, luego: { arriba: arriba(2, 4, 1, ok('Aprobado: la amonestación pasó a Documentos con su número.')) }, ms: 5200 },
        { t: '«Descartar» lo quita de los pendientes; queda en «Todos» por si se necesita.', en: 'descartarB', ms: 4200 }
      ] },
      { k: 'preguntar', t: '4 · Preguntar', e0: { arriba: arriba(3), et: sub, h3: 'Preguntar', area: chat(false) }, tomas: [
        { t: '«Preguntar» es la conversación con el asistente: sobre su gente, la planilla o la ley laboral.', en: 'chat', ms: 4400 },
        { t: 'Abajo salen preguntas sugeridas; se tocan para preguntar sin escribir.', en: 'sugerencias' },
        { t: 'También se escribe la pregunta y se toca «Preguntar».', en: 'preguntar', clic: true, luego: { area: chat(true) } },
        { t: 'La respuesta sale en la conversación. El asistente prepara la información; usted decide.', en: 'respuesta', ms: 4400 },
        { t: 'Arriba se ve cuántas consultas con IA van hoy. La revisión antes del cierre no cuenta.', en: 'uso', ms: 4000 }
      ] }
    ],
    pasos: [
      { t: 'En <b>«Revisión antes del cierre»</b>, revisa lo que sale en cada grupo antes de cerrar la planilla del mes.', ir: { ruta: '#/e/{eid}/asistente', foco: '[data-atab="revision"]' }, irTxt: 'Ir a la revisión' },
      { t: 'En cada renglón: <b>«Arreglar»</b> abre la ficha, el asistente explica por qué sale y el <b>visto bueno</b> lo quita de la lista de este mes.' },
      { t: 'Para escribir una llamada de atención, una descripción de puesto, un aviso o una respuesta, entra a <b>«Redactar»</b> y toca <b>«Redactar con IA»</b>.', ir: { ruta: '#/e/{eid}/asistente', foco: '[data-atab="redactar"]' }, irTxt: 'Ir a «Redactar»' },
      { t: 'Lo guardado queda en <b>«Borradores»</b>: <b>«Revisar»</b>, <b>«Aprobar»</b> o descartar.', ir: { ruta: '#/e/{eid}/asistente', foco: '[data-atab="borradores"]' }, irTxt: 'Ir a «Borradores»' },
      { t: 'Para una consulta, entra a <b>«Preguntar»</b>, escribe la pregunta o toca una sugerida.', ir: { ruta: '#/e/{eid}/asistente', foco: '[data-atab="preguntar"]' }, irTxt: 'Ir a «Preguntar»' },
      { t: 'En las demás pantallas, el botón <b>«Asistente»</b> de la esquina abre la misma conversación sin salir de ahí.' }
    ]
  };
});
