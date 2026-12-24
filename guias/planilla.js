Guia.registrar('planilla', ({ svg, IC, btn, chip, chips, cif, cifs, d, cajita, hoja, campo, botones, ok, ojo, suave, h4 }) => {
  const ico = p => `<span style="display:inline-flex;width:14px;height:14px">${svg(p)}</span>`;
  const fl = (cols, t, g) => `<div class="gv-fila" style="grid-template-columns:${t}"${g ? ` data-g="${g}"` : ''}>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  const tb = (cab, filas, t, g) => `<div class="gv-tabla"${g ? ` data-g="${g}"` : ''}>${fl(cab.map(c => `<b>${c}</b>`), t)}${filas.join('')}</div>`;
  const COL = '22px 2.2fr 1fr 1fr 1fr 1fr 40px';
  const GENTE = [
    ['Trabajadora Ejemplo 1', 'Panadera', '30 / 30', 'Q 4,450.00', 'Q 202.86', 'Q 4,247.14'],
    ['Trabajador Ejemplo 2', 'Repartidor', '30 / 30 <small>+6 h</small>', 'Q 4,192.50', 'Q 190.42', 'Q 4,002.08'],
    ['Trabajador Ejemplo 3', 'Hornero', '30 / 30', 'Q 4,150.00', 'Q 488.37', 'Q 3,661.63'],
    ['Trabajadora Ejemplo 4', 'Gerente general', '30 / 30', 'Q 12,250.00', 'Q 950.52', 'Q 11,299.48'],
    ['Trabajadora Ejemplo 5', 'Cajera', '30 / 30', 'Q 3,850.00', 'Q 673.88', 'Q 3,176.12'],
    ['Trabajador Ejemplo 6', 'Encargado de RRHH', '30 / 30', 'Q 6,750.00', 'Q 423.17', 'Q 6,326.83'],
    ['Trabajadora Ejemplo 7', 'Vendedora', '30 / 30', 'Q 4,450.00', 'Q 202.86', 'Q 4,247.14']
  ];
  const ESTADO = {
    preparacion: [chip('En preparación', 'ambar'), 'Se puede cambiar: días, horas extra, bonos y descuentos.'],
    por_aprobar: [chip('Por aprobar', 'ambar'), 'La envió RRHH Ejemplo; falta que el administrador la apruebe.'],
    cerrada: [chip('Aprobada y cerrada', 'verde'), 'Aprobada por Administrador Ejemplo el 30/11/2026.']
  };
  const mesSel = `<div class="gv-barra-t"><span data-g="mes">‹ <b>Noviembre 2026</b> ›</span>${btn('Planillas de la empresa', 'grupos')}</div>`;
  const vista = op => {
    const o = op || {}, est = o.estado || 'preparacion', admin = !!o.admin, cerrada = est === 'cerrada';
    const acc = [];
    if (est === 'preparacion' && !admin) acc.push(btn('Enviar a aprobar', 'enviar', true));
    if (!cerrada && admin) acc.push(btn('Aprobar y cerrar', 'aprobar', true));
    if (est === 'por_aprobar' && admin) acc.push(btn('Devolver', 'devolver'));
    if (cerrada && admin) acc.push(btn('Reabrir', 'reabrir'));
    acc.push(btn('PDF', 'pdf'), btn('Boletas', 'boletas'), btn('Excel', 'excel'));
    if (est === 'preparacion') acc.push(btn('Quitar'));
    const estado = `<div class="gv-barra-t" data-g="estado"><span>${ESTADO[est][0]} ${ESTADO[est][1]}</span>${botones(acc, 'acciones')}</div>`;
    const cifras = cifs([cif('Personas', '7', 'en la planilla'), cif('Devengado', 'Q 40,092.50', 'Bonificación Q 1,750.00'), cif('Descuentos', 'Q 3,132.08', 'IGSS laboral Q 1,851.94'), cif('Líquido a pagar', 'Q 36,960.42')], 'cifras');
    const costo = `<div class="gv-barra-t" data-g="costo"><span>${o.costo ? '▾' : '▸'} Costo para la empresa</span><b>Q 44,950.50</b></div>${o.costo ? `<div class="gv-cifs" style="grid-template-columns:repeat(5,1fr)">${cif('Cuota patronal IGSS (10.67 %)', 'Q 4,091.14')}${cif('IRTRA (1 %)', 'Q 383.43')}${cif('INTECAP (1 %)', 'Q 383.43')}${cif('Total al IGSS del mes', 'Q 6,709.94')}${cif('Costo de la planilla', 'Q 44,950.50')}</div>` : ''}`;
    const aviso = cerrada ? '' : ojo('Un aviso · no detienen la planilla. Trabajadora Ejemplo 4: se le deposita, pero le falta el banco o la cuenta.', 'avisos');
    const m = !!o.marcadas, edit = !cerrada;
    const masa = `<div class="gv-arch" data-g="marcar">${cajita(m)}<span>${m ? '7 marcadas' : 'Marcar todas'}</span>${m ? `<span>${botones([btn('Boletas', 'bolMarc')].concat(edit ? [btn('Sacar de la planilla', 'sacar'), btn('Volver a incluir', 'incluir')] : []).concat([btn('Desmarcar')]))}</span>` : '<span></span>'}</div>`;
    const filas = GENTE.map(([n, p, di, dv, ds, lq], i) => fl([cajita(m), `<b>${n}</b><br><small>${p}</small>`, di, d(dv), d(ds), d(`<b>${lq}</b>`), btn(ico(IC.ojo), i === 1 ? 'ojo' : '')], COL, i === 1 ? 'personaSeis' : ''));
    return `${mesSel}${estado}${cifras}${cerrada ? costo : aviso}${masa}${tb(['', 'Persona', 'Días', 'Devengado', 'Descuentos', 'Líquido', ''], filas, COL, 'lista')}`;
  };
  const vacio = `${mesSel}<div data-g="vacio" style="display:grid;justify-items:center;gap:8px;padding:56px 0;text-align:center"><b>La planilla de noviembre 2026 no se ha preparado</b>${suave('7 personas trabajan en este período. Se toman sus días, horas extra, bonos, descuentos y anticipos.')}${btn('Preparar planilla', 'preparar', true)}</div>`;
  const cal = () => {
    const celdas = Array.from({ length: 6 }, () => '<span></span>').concat(Array.from({ length: 30 }, (_, i) => {
      const dia = i + 1, desc = (dia - 1) % 7 === 0;
      return `<span style="display:flex;justify-content:space-between;padding:2px 4px;border-radius:4px;font-size:10px;background:${desc ? 'var(--bg3)' : 'var(--exito-fondo)'}"><small>${dia}</small><b>1</b></span>`;
    }));
    return `<div data-g="cal" style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin:6px 0 8px">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<small style="text-align:center">${x}</small>`).join('')}${celdas.join('')}</div>`;
  };
  const DET = 'minmax(0,1fr) 100px';
  const hojaDetalle = hoja('Trabajador Ejemplo 2 · Noviembre 2026', `<div style="display:grid;grid-template-columns:1.1fr 1fr;gap:14px">
    <div>${h4('Días de noviembre')}${chips([chip('<b>1</b> Trabajó', 'on'), chip('<b>0</b> Faltó'), chip('<b>V</b> Vacaciones'), chip('<b>S</b> Suspendido (IGSS)'), chip('<b>L</b> Licencia sin goce'), chip('Todo en 1')], 'pinceles')}${cal()}${campo('Horas extra del mes', '6 · hora = salario ÷ 30 ÷ 8 h (Diurna) × 1.5', 'horas')}</div>
    <div>${h4('Detalle')}${tb(['Concepto', 'Quetzales'], [fl(['Salario ordinario', d('Q 3,800.00')], DET), fl(['Horas extra (6 × Q 23.75)', d('Q 142.50')], DET), fl(['Bonificación incentivo (Decreto 37-2001)', d('Q 250.00')], DET), fl(['<b>Total ingresos</b>', d('<b>Q 4,192.50</b>')], DET), fl(['IGSS laboral (4.83 %)', d('− Q 190.42')], DET), fl(['<b>Líquido a recibir</b>', d('<b>Q 4,002.08</b>')], DET)], DET, 'desglose')}${suave('30 días pagados de 30. Base del IGSS: Q 3,942.50.')}${btn('+ Bono o descuento', 'bonoDet')}</div></div>`,
    botones([btn('Cancelar'), btn('Ver boleta'), btn('Guardar', 'guardarDet', true)]));
  const hojaAprobar = hoja('Aprobar y cerrar · Noviembre 2026', `${cifs([cif('Personas', '7'), cif('Devengado', 'Q 40,092.50'), cif('Descuentos', 'Q 3,132.08'), cif('Líquido a pagar', 'Q 36,960.42')], 'resumen')}${ojo('Tiene un aviso. Puedes aprobarla igual.')}${suave('Al cerrarla se guardan las cifras de cada persona tal como están hoy; las boletas salen con ellas aunque después cambie el salario. Para corregirla hay que reabrirla con un motivo.')}`,
    botones([btn('Cancelar'), btn('Aprobar y cerrar', 'confirmar', true)]));
  const hojaBoleta = hoja('Boleta de pago', `<div class="gv-barra-t"><span><b>Panificadora La Espiga, S. A.</b><br><small>NIT 4821937-1 · Patronal IGSS 284519</small></span><span><b>Boleta de pago</b><br><small>Del 1 al 30 de noviembre de 2026</small></span></div>
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)">${campo('Nombre', 'Trabajador Ejemplo 2')}${campo('Puesto', 'Repartidor')}${campo('Días pagados', '30')}</div>
    ${cifs([cif('Total ingresos', 'Q 4,192.50'), cif('Total descuentos', 'Q 190.42'), cif('Líquido a recibir', 'Q 4,002.08')], 'boleta')}${suave('Son: cuatro mil dos quetzales con 08/100. Forma de pago: Depósito Banrural · cuenta 3045012874.')}${suave('Recibí conforme la cantidad anotada por mi trabajo en este período.')}`,
    botones([btn('Imprimir', 'imprimirBol'), btn('Cerrar', '', true)]));
  return {
    titulo: 'Cómo se trabaja Planilla', pantalla: { titulo: 'Planilla', menu: 5, mes: 'Noviembre 2026', herm: [['Del período', 'Bonos y descuentos'], 0] },
    para: 'La planilla del período: se prepara con la gente que trabaja en él, se revisa persona por persona, el administrador la aprueba y sale en PDF, boletas y Excel.',
    caps: [
      { k: 'preparar', t: '1 · Preparar la planilla', e0: { area: vacio }, tomas: [
        { t: 'Arriba, el mes: las flechas pasan al anterior o al siguiente, y «Este mes» regresa al de hoy.', en: 'mes' },
        { t: '«Planillas de la empresa» separa a la gente en varias planillas, por ejemplo Granja y Administración, cada una con su título y su frecuencia de pago.', en: 'grupos', ms: 4800 },
        { t: 'Si el pago es quincenal o semanal, salen las quincenas o semanas del mes: las primeras son anticipo y la última liquida el mes.', en: 'vacio', ms: 4800 },
        { t: '«Preparar planilla» la arma con las personas que trabajan en el período, con sus días, horas extra, bonos, descuentos y anticipos.', en: 'preparar', clic: true, luego: { area: vista(), arriba: ok('Planilla preparada con 7 personas.') }, ms: 4800 }
      ] },
      { k: 'revisar', t: '2 · Revisar a cada persona', e0: { area: vista() }, tomas: [
        { t: 'Arriba, las cifras de la planilla: personas, devengado, descuentos y el líquido a pagar.', en: 'cifras' },
        { t: 'Los avisos señalan lo que conviene revisar, como un banco o una cuenta que falta. No detienen la planilla.', en: 'avisos' },
        { t: 'Cada renglón es una persona: días pagados, devengado, descuentos y líquido. Tocarlo abre su detalle.', en: 'personaSeis', clic: true, luego: { hoja: hojaDetalle, hojaAncha: true } },
        { t: 'Se elige qué pintar (1 trabajó, 0 faltó, V vacaciones, S suspendido, L licencia) y se toca o arrastra sobre los días. El descanso se paga aunque esté en 0.', en: 'pinceles', ms: 5200 },
        { t: 'Las horas extra del mes se pagan solas al 1.5; el detalle de la derecha cambia al momento. «Bono o descuento» anota algo solo para esta persona.', en: 'desglose', ms: 5200 },
        { t: '«Guardar» guarda los días y las horas extra.', en: 'guardarDet', clic: true, luego: { hoja: null, arriba: ok('Guardado.') } }
      ] },
      { k: 'aprobar', t: '3 · Aprobar y cerrar', e0: { area: vista() }, tomas: [
        { t: 'Cuando está lista, RRHH la manda con «Enviar a aprobar». Se puede seguir corrigiendo mientras tanto.', en: 'enviar', clic: true, luego: { area: vista({ estado: 'por_aprobar' }), arriba: ok('Enviada al administrador.') } },
        { t: 'El administrador ve «Aprobar y cerrar» y «Devolver»: «Devolver» la regresa a preparación con lo que hay que corregir.', e: { area: vista({ estado: 'por_aprobar', admin: true }), arriba: '' }, en: 'devolver', ms: 4800 },
        { t: '«Aprobar y cerrar» muestra el resumen antes de cerrarla.', en: 'aprobar', clic: true, luego: { hoja: hojaAprobar } },
        { t: 'Al cerrarla se guardan las cifras de cada persona: las boletas salen con ellas aunque después cambie el salario.', en: 'confirmar', clic: true, luego: { hoja: null, area: vista({ estado: 'cerrada', admin: true }), arriba: ok('Planilla aprobada y cerrada. Las boletas están listas.') }, ms: 4800 },
        { t: '«Reabrir» la regresa a preparación para corregirla. El motivo queda en su historia.', en: 'reabrir' },
        { t: '«Costo para la empresa» abre la cuota patronal, el IRTRA, el INTECAP y el total al IGSS del mes.', en: 'costo', clic: true, luego: { area: vista({ estado: 'cerrada', admin: true, costo: true }), arriba: '' }, ms: 4600 }
      ] },
      { k: 'salida', t: '4 · PDF, boletas y Excel', e0: { area: vista({ estado: 'cerrada', admin: true }) }, tomas: [
        { t: '«PDF» muestra la planilla completa, con firmas, para verla y bajarla. «Excel» la baja para trabajarla aparte.', en: 'pdf', ms: 4600 },
        { t: 'El ojo de cada renglón abre la boleta de pago de esa persona.', en: 'ojo', clic: true, luego: { hoja: hojaBoleta, hojaAncha: true } },
        { t: '«Imprimir» imprime esa boleta.', en: 'imprimirBol', clic: true, luego: { hoja: null } },
        { t: '«Boletas» imprime las de toda la planilla. Si hay marcadas, solo las de las marcadas.', en: 'marcar', clic: true, luego: { area: vista({ estado: 'cerrada', admin: true, marcadas: true }) }, ms: 4600 },
        { t: 'Mientras está en preparación, las marcadas también se sacan de la planilla o se vuelven a incluir.', e: { area: vista({ marcadas: true }) }, en: 'sacar', ms: 4600 }
      ] }
    ],
    pasos: [
      { t: 'Elige el <b>mes</b> con las flechas. Si la empresa lleva varias planillas o paga por quincena, elige la que vas a trabajar.', ir: { ruta: '#/e/{eid}/planilla', foco: '.rh-barra-planilla' }, irTxt: 'Ir al mes' },
      { t: 'Si todavía no está, toca <b>«Preparar planilla»</b>: entra la gente que trabaja en el período, con el salario que tenía en ese mes.', ir: { ruta: '#/e/{eid}/planilla', foco: '#preparar' }, irTxt: 'Ir a «Preparar planilla»' },
      { t: 'Toca el renglón de una persona para cambiar sus <b>días</b> y sus <b>horas extra</b>; <b>«Guardar»</b> los guarda.', ir: { ruta: '#/e/{eid}/planilla', foco: '.rh-planilla' }, irTxt: 'Ir a la lista' },
      { t: 'Revisa los <b>avisos</b>: no detienen la planilla, pero conviene corregirlos antes de cerrarla.' },
      { t: 'RRHH la manda con <b>«Enviar a aprobar»</b>. El administrador la cierra con <b>«Aprobar y cerrar»</b> o la regresa con <b>«Devolver»</b>.', ir: { ruta: '#/e/{eid}/planilla', foco: '.rh-pl-estado' }, irTxt: 'Ir al estado' },
      { t: 'Ya cerrada, saca el <b>PDF</b>, las <b>Boletas</b> o el <b>Excel</b>. Para corregirla, el administrador la <b>reabre</b> con un motivo.', ir: { ruta: '#/e/{eid}/planilla', foco: '#pdfPlanilla' }, irTxt: 'Ir a PDF y boletas' }
    ]
  };
});
