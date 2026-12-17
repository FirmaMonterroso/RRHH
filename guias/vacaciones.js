Guia.registrar('vacaciones', ({ svg, IC, btn, chip, chips, fila, tabla, d, hoja, campo, botones, ok, ojo, suave, barra, pestanas }) => {
  const icono = (ic, g) => btn(svg(IC[ic]), g);
  const cabeza = (tab, pend) => `${pestanas([[`Solicitudes${pend ? ' · ' + pend : ''}`, 'tSol'], ['Saldos de vacaciones', 'tSal']], tab, 'tabs')}
    ${barra(suave('Vacaciones, permisos, suspensiones del IGSS y faltas. Lo aprobado se pinta solo en el calendario de la planilla.'), btn('Anotar', 'anotar', true), 'cabeza')}`;
  const SOL = {
    personaSiete: ['Trabajadora Ejemplo 4', 'Vacaciones · 21 dic al 2 ene 2027 · 10 días · Fin de año con la familia'],
    personaSeis: ['Trabajador Ejemplo 2', 'Permiso sin goce · 18 dic · 1 día · Trámite del DPI'],
    personaCinco: ['Trabajador Ejemplo 3', 'Falta injustificada · 18 nov · 1 día · No se presentó ni avisó', 'Aprobada por RRHH Ejemplo'],
    gerente: ['Trabajadora Ejemplo 1', 'Vacaciones · 13 jul al 24 jul · 10 días · Vacaciones de medio año', 'Aprobada por Administrador Ejemplo']
  };
  const filaSol = (k, est, g) => {
    const [n, t, por] = SOL[k], vac = /^Vacaciones/.test(t);
    const pend = est === 'pendiente';
    const acc = pend ? [btn('Aprobar', k === 'personaSiete' ? 'aprobar' : ''), btn('Rechazar', k === 'personaSeis' ? 'rechazar' : '')] : [];
    if (vac) acc.push(icono('archivo', k === 'personaSiete' ? 'doc' : ''));
    if (!pend) acc.push(icono('otra', k === 'personaCinco' ? 'anular' : ''));
    if (pend) acc.push(btn('Quitar'));
    return fila([`<b>${n}</b><br><small>${t}</small>${!pend ? `<br><small>${por || 'Aprobada por RRHH Ejemplo'}</small>` : ''}`, pend ? chip('Pendiente', 'ambar') : chip('Aprobada', 'verde'), `<span style="display:inline-flex;gap:6px">${acc.join('')}</span>`], g);
  };
  const solicitudes = (vista, estado) => {
    const pend = estado === 'pend' ? 2 : 1;
    const filas = vista === 'aprobadas' ? [filaSol('personaCinco', 'aprobada', 'filaPersonaCinco'), filaSol('gerente', 'aprobada')]
      : estado === 'aprob' ? [filaSol('personaSeis', 'pendiente', 'filaPersonaSeis'), filaSol('personaSiete', 'aprobada', 'filaPersonaSiete'), filaSol('personaCinco', 'aprobada', 'filaPersonaCinco')]
      : estado === 'antes' ? [filaSol('personaSeis', 'pendiente', 'filaPersonaSeis')]
      : [filaSol('personaSiete', 'pendiente', 'filaPersonaSiete'), filaSol('personaSeis', 'pendiente', 'filaPersonaSeis')];
    return `${cabeza(0, pend)}${chips([chip(`Pendientes · ${pend}`, vista === 'pendientes' ? 'on' : '', 'cPend'), chip('Aprobadas', vista === 'aprobadas' ? 'on' : '', 'cAprob'), chip('Todas', vista === 'todas' ? 'on' : '')], 'vistas')}
      ${tabla(['Persona y solicitud', 'Estado', ''], filas, 'lista')}`;
  };
  const SALDOS = [
    ['Trabajadora Ejemplo 1', '10 años · próximo 01/02/2027', '15 días', '10 días', '—', '12.86 días', '5 días'],
    ['Trabajador Ejemplo 1', '3 años · próximo 01/03/2027 · sin arranque', '15 días', '15 días', '—', '11.71 días', '0 días'],
    ['Trabajador Ejemplo 4', '14 años · próximo 18/06/2027 · sin arranque', '15 días', '5 días', '—', '7.23 días', '10 días'],
    ['Trabajadora Ejemplo 4', '6 años · próximo 14/09/2027', '15 días', '15 días', '—', '3.62 días', '0 días']
  ];
  const saldos = arranque => `${cabeza(1, 2)}${ojo('15 días hábiles por cada año cumplido (Art. 130). Los días hábiles salen del horario de cada persona, sin su día de descanso ni los asuetos. Sin «saldo de arranque» se cuenta solo el último año cumplido.', 'nota')}
    ${tabla(['Persona', 'Ganados', 'Tomados', 'Pedidos', 'Año en curso', 'Saldo', ''], SALDOS.map((r, i) => {
      const personaCatorce = i === 2, x = personaCatorce && arranque ? [r[0], '14 años · próximo 18/06/2027', '25 días', '5 días', '—', '7.23 días', '20 días'] : r;
      return fila([`<b>${x[0]}</b><br><small>${x[1]}</small>`, d(x[2]), d(x[3]), d(x[4]), d(x[5]), d(`<b>${x[6]}</b>`), icono('lapiz', personaCatorce ? 'arranque' : '')], personaCatorce ? 'filaPersonaCatorce' : '');
    }), 'saldos')}`;
  const hojaAnotar = hoja('Anotar', `${suave('Vacaciones, permiso, suspensión o falta. Queda pendiente hasta que la aprueben.')}
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)">${campo('Persona', 'Trabajadora Ejemplo 4', 'persona')}${campo('Tipo', 'Vacaciones', 'tipo')}${campo('Desde', '21/12/2026')}${campo('Hasta', '02/01/2027')}</div>
    ${campo('Motivo o detalle', 'Fin de año con la familia')}
    <div class="gv-sinmov" data-g="resumen"><span><b>10 días</b> hábiles según su horario · se pinta «V» en el calendario de la planilla al aprobar</span><span>Saldo de vacaciones: 10 días</span></div>`, botones([btn('Cancelar'), btn('Anotar', 'anotarSi', true)]));
  const hojaConfirmar = hoja('Aprobar', `<p>¿La apruebas de una vez? Se pinta en el calendario de la planilla.</p>`, botones([btn('Cancelar', 'noAprobar'), btn('Aprobar', '', true)]));
  const hojaAprobar = hoja('Aprobar', `<p>Se aprueba vacaciones de Trabajadora Ejemplo 4 (21 dic al 2 ene 2027). Se pinta «V» en el calendario de la planilla; si el mes ya está cerrado, no se toca.</p>`, botones([btn('Cancelar'), btn('Aprobar', 'aprobarSi', true)]));
  const hojaArranque = hoja('Saldo de arranque', `${suave('Trabajador Ejemplo 4 · entró el 18/06/2012. Los días de vacaciones que tenía pendientes en una fecha (por ejemplo su último aniversario). Desde ahí el sistema suma 15 por año y resta lo tomado.')}
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="arrCampos">${campo('Fecha', '18/06/2026')}${campo('Días pendientes a esa fecha', '25')}</div>`, botones([btn('Cancelar'), btn('Guardar', 'guardarArr', true)]));
  return {
    titulo: 'Cómo se trabajan Vacaciones y permisos', pantalla: { titulo: 'Vacaciones y permisos', menu: 8 },
    para: 'Las vacaciones, los permisos, las suspensiones del IGSS y las faltas: se anotan, se aprueban y lo aprobado se pinta solo en el calendario de la planilla.',
    caps: [
      { k: 'lista', t: '1 · Las solicitudes', e0: { h3: 'Vacaciones y permisos', area: solicitudes('pendientes', 'pend') }, tomas: [
        { t: 'Arriba, «Solicitudes» con el número de pendientes y «Saldos de vacaciones».', en: 'tabs', ms: 4200 },
        { t: 'Cada solicitud con la persona, el tipo, las fechas, los días y el motivo. Lo pendiente sale primero.', en: 'lista', ms: 4800 },
        { t: '«Pendientes», «Aprobadas» y «Todas» filtran la lista.', en: 'cAprob', clic: true, luego: { area: solicitudes('aprobadas', 'pend') } },
        { t: 'Lo resuelto dice quién lo aprobó o lo rechazó, y el motivo.', en: 'filaPersonaCinco', ms: 4000 }
      ] },
      { k: 'anotar', t: '2 · Anotar', e0: { h3: 'Vacaciones y permisos', area: solicitudes('pendientes', 'antes') }, tomas: [
        { t: '«Anotar» registra vacaciones, un permiso, una suspensión del IGSS o una falta.', en: 'anotar', clic: true, luego: { hoja: hojaAnotar, hojaAncha: true }, ms: 4400 },
        { t: 'El tipo: vacaciones, permisos con goce, permiso sin goce, suspensión del IGSS con su certificado o falta injustificada.', en: 'tipo', ms: 5200 },
        { t: 'Abajo dice cuántos días hábiles son según su horario, qué se pinta en la planilla y su saldo de vacaciones.', en: 'resumen', ms: 5200 },
        { t: '«Anotar» la deja pendiente. Si puedes aprobarla, pregunta si la apruebas de una vez.', en: 'anotarSi', clic: true, luego: { hoja: hojaConfirmar, hojaAncha: false, arriba: ok('Anotada como pendiente.') }, ms: 4600 },
        { t: 'Con «Cancelar» queda pendiente para aprobarla después.', en: 'noAprobar', clic: true, luego: { hoja: null, area: solicitudes('pendientes', 'pend') } }
      ] },
      { k: 'aprobar', t: '3 · Aprobar o rechazar', e0: { h3: 'Vacaciones y permisos', area: solicitudes('pendientes', 'pend') }, tomas: [
        { t: '«Aprobar» dice qué se pinta en el calendario de la planilla. Si el mes ya está cerrado, no se toca.', en: 'aprobar', clic: true, luego: { hoja: hojaAprobar }, ms: 4600 },
        { t: 'Al aprobarla, los días se pintan solos en la planilla.', en: 'aprobarSi', clic: true, luego: { hoja: null, arriba: ok('Aprobada.'), area: solicitudes('pendientes', 'aprob') } },
        { t: '«Rechazar» pide un motivo. Si el área tiene jefe, la aprueba el jefe o el administrador.', en: 'rechazar', ms: 4600 },
        { t: 'En vacaciones, el documento hace la «Solicitud de vacaciones» para firmar.', en: 'doc' },
        { t: 'Lo aprobado se anula con su botón: se quita lo pintado en la planilla si el mes no está cerrado.', en: 'anular', ms: 4600 }
      ] },
      { k: 'saldos', t: '4 · Saldos de vacaciones', e0: { h3: 'Vacaciones y permisos', area: solicitudes('pendientes', 'pend') }, tomas: [
        { t: '«Saldos de vacaciones» muestra cuántos días tiene cada persona.', en: 'tSal', clic: true, luego: { area: saldos(false) } },
        { t: 'Son 15 días hábiles por cada año cumplido, contados con el horario de cada persona.', en: 'nota', ms: 4400 },
        { t: 'Ganados, tomados, pedidos, lo que lleva del año en curso y el saldo.', en: 'saldos', ms: 4400 },
        { t: 'Si alguien ya tenía días pendientes al empezar a usar el sistema, su lápiz pone el «saldo de arranque».', en: 'arranque', clic: true, luego: { hoja: hojaArranque }, ms: 4800 },
        { t: 'Desde esa fecha el sistema suma 15 por año y resta lo tomado.', en: 'guardarArr', clic: true, luego: { hoja: null, arriba: ok('Guardado.'), area: saldos(true) } }
      ] }
    ],
    pasos: [
      { t: '<b>«Solicitudes»</b> muestra lo pendiente primero. Arriba, <b>«Pendientes»</b>, <b>«Aprobadas»</b> y <b>«Todas»</b>.', ir: { ruta: '#/e/{eid}/vacaciones', foco: '[data-vtab="solicitudes"]', clic: true }, irTxt: 'Ir a «Solicitudes»' },
      { t: '<b>«Anotar»</b> registra vacaciones, un permiso, una suspensión del IGSS o una falta. Dice cuántos días hábiles son según el horario de la persona y su saldo.', ir: { ruta: '#/e/{eid}/vacaciones', foco: '#nuevaAus' }, irTxt: 'Ir a «Anotar»' },
      { t: 'Lo anotado queda <b>pendiente</b>. <b>«Aprobar»</b> lo pinta solo en el calendario de la planilla; <b>«Rechazar»</b> pide un motivo. Si el área tiene jefe, la aprueba el jefe o el administrador.', ir: { ruta: '#/e/{eid}/vacaciones', foco: '[data-aprobar]' }, irTxt: 'Ir a «Aprobar»' },
      { t: 'En vacaciones, el ícono de documento hace la <b>«Solicitud de vacaciones»</b> para firmar. Lo aprobado se anula con su botón y se quita lo pintado si el mes no está cerrado.', ir: { ruta: '#/e/{eid}/vacaciones', foco: '[data-doc-vac]' }, irTxt: 'Ir al documento' },
      { t: '<b>«Saldos de vacaciones»</b>: 15 días hábiles por año cumplido, lo tomado, lo pedido y lo del año en curso.', ir: { ruta: '#/e/{eid}/vacaciones', foco: '[data-vtab="saldos"]', clic: true }, irTxt: 'Ir a los saldos' },
      { t: 'Si alguien ya tenía días pendientes al empezar a usar el sistema, ponlos con el <b>lápiz</b> de su fila: es el <b>saldo de arranque</b>.' }
    ]
  };
});
