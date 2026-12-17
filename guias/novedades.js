Guia.registrar('novedades', ({ svg, btn, chip, chips, cif, cifs, d, cajita, hoja, campo, botones, ok, ojo, suave }) => {
  const basura = `<span style="display:inline-flex;width:14px;height:14px">${svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')}</span>`;
  const fl = (cols, t, g) => `<div class="gv-fila" style="grid-template-columns:${t}"${g ? ` data-g="${g}"` : ''}>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  const COL = '2.6fr 1fr 1fr 150px';
  const lista = (vista, saldo) => {
    const v = vista || 'mes', s = saldo || 'Q 600.00';
    const N = [
      ['Trabajadora Ejemplo 7', 'Bono por ventas · Solo noviembre 2026', chip('Bono o premio', 'verde'), '+ Q 500.00<br><small>cotiza IGSS</small>', false, 'n1'],
      ['Trabajador Ejemplo 3', `Préstamo para útiles · 6 cuotas de Q 300.00: ago 2026 a ene 2027 · cuota 4 de 6 · saldo ${s} de Q 1,800.00`, chip('Préstamo en cuotas', 'ambar'), '− Q 300.00', true, 'n2'],
      ['Trabajadora Ejemplo 5', 'Anticipo de salario · Solo noviembre 2026', chip('Anticipo de salario'), '− Q 500.00', false, ''],
      ['Trabajadora Ejemplo 4', 'Retención de ISR (proyección) · Solo noviembre 2026', chip('Retención de ISR', 'ambar'), '− Q 370.92', false, ''],
      ['Trabajador Ejemplo 6', 'Retención de ISR (proyección) · Solo noviembre 2026', chip('Retención de ISR', 'ambar'), '− Q 109.22', false, '']
    ];
    if (v === 'todas') N.push(['Trabajador Ejemplo 2', 'Comisión de septiembre · Solo septiembre 2026', chip('Comisión', 'verde'), '+ Q 350.00<br><small>cotiza IGSS</small>', false, '']);
    const filas = N.map(([n, sub, tipo, monto, abono, g], i) => fl([`<b>${n}</b><br><small>${sub}</small>`, tipo, d(monto), botones((abono ? [btn('+ Abono', 'abono')] : []).concat([btn('✎', i === 0 ? 'lapiz' : ''), btn(basura, i === 0 ? 'quitar' : '')]))], COL, g));
    return `<div class="gv-barra-t"><span data-g="mes">‹ <b>Noviembre 2026</b> ›</span>${btn('Agregar', 'agregar', true)}</div>
      ${chips([chip('Las de noviembre', v === 'mes' ? 'on' : '', 'delmes'), chip('Todas', v === 'todas' ? 'on' : '', 'todas')], 'vistas')}
      <div class="gv-tabla" data-g="lista">${fl(['<b>Persona y concepto</b>', '<b>Tipo</b>', '<b>Monto</b>', ''], COL)}${filas.join('')}</div>`;
  };
  const grid = (c, g) => `<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)"${g ? ` data-g="${g}"` : ''}>${c.join('')}</div>`;
  const hojaBono = hoja('Bono, descuento o anticipo', `${suave('Entra solo en la planilla que liquida el mes.')}
    ${grid([campo('Persona *', 'Trabajadora Ejemplo 7'), campo('Tipo *', 'Bono o premio'), campo('Concepto', 'Bono por ventas'), campo('Monto *', 'Q 500.00')], 'campos')}
    ${grid([campo('Cuándo', 'Solo un mes', 'cuando'), campo('Mes', 'noviembre de 2026')])}
    <div class="gv-arch" data-g="cotiza">${cajita(true)}<span>Cotiza al IGSS (forma parte del salario)</span><span></span></div>
    ${campo('Nota', 'Meta de ventas de octubre cumplida')}`, botones([btn('Cancelar'), btn('Guardar', 'guardar', true)]));
  const hojaCuotas = hoja('Bono, descuento o anticipo', `${suave('Entra solo en la planilla que liquida el mes.')}
    ${grid([campo('Persona *', 'Trabajador Ejemplo 3'), campo('Tipo *', 'Préstamo en cuotas'), campo('Concepto', 'Préstamo para útiles'), campo('Cuándo', 'En cuotas'), campo('Total *', 'Q 1,800.00'), campo('Forma de pago', 'Descuento en planilla', 'forma'), campo('Desde', 'agosto de 2026'), campo('Número de cuotas', '6'), campo('Cada cuota', 'Q 300.00')], 'campos')}
    <div class="gv-cif" data-g="resumen"><b>6 cuotas de Q 300.00</b><small>Total Q 1,800.00. Se descuenta en la planilla ago 2026 a ene 2027.</small></div>`, botones([btn('Cancelar'), btn('Guardar', 'guardarC', true)]));
  const hojaAbono = hoja('Anotar un abono', `${suave('Trabajador Ejemplo 3 · Préstamo para útiles')}
    ${cifs([cif('Total', 'Q 1,800.00'), cif('Descontado a nov 2026', 'Q 1,200.00'), cif('Abonado', 'Q 0.00'), cif('Saldo', 'Q 600.00')], 'saldo')}
    ${grid([campo('Fecha', '10/12/2026'), campo('Monto', 'Q 300.00', 'abMonto')])}${campo('Nota', 'Pagó en efectivo, recibo 0045')}`, botones([btn('Cancelar'), btn('Anotar abono', 'anotar', true)]));
  return {
    titulo: 'Cómo se trabaja Bonos y descuentos', pantalla: { titulo: 'Bonos y descuentos', menu: 5, mes: 'Noviembre 2026', herm: [['Del período', 'Bonos y descuentos'], 1] },
    para: 'Bonos, comisiones, descuentos, préstamos, retenciones de ISR y anticipos de cada persona: se anotan una vez y la planilla los toma sola en el mes que les toca.',
    caps: [
      { k: 'lista', t: '1 · La lista del mes', e0: { area: lista() }, tomas: [
        { t: 'Aquí se anota lo que suma o resta en la planilla de cada persona. La planilla lo toma sola en el mes que le toca.', en: 'lista', ms: 4800 },
        { t: 'Las flechas cambian de mes. «Las de noviembre» muestra lo que entra en ese mes.', en: 'mes' },
        { t: '«Todas» muestra todo lo anotado, también lo de otros meses.', en: 'todas', clic: true, luego: { area: lista('todas') } },
        { t: 'Cada renglón dice la persona, el concepto, cuándo entra y el monto: con «+» lo que suma y con «−» lo que se descuenta.', en: 'n1', ms: 4800 },
        { t: 'El lápiz lo cambia y el basurero lo quita. Las planillas ya cerradas no cambian.', en: 'lapiz' }
      ] },
      { k: 'agregar', t: '2 · Anotar un bono o un descuento', e0: { area: lista() }, tomas: [
        { t: '«Agregar» abre la ventana para anotar uno nuevo.', en: 'agregar', clic: true, luego: { hoja: hojaBono } },
        { t: 'Se elige la persona y el tipo: bono, comisión, otro ingreso, descuento, préstamo, retención de ISR o anticipo. Luego el concepto y el monto.', en: 'campos', ms: 5200 },
        { t: '«Cuándo»: solo un mes, cada mes (con «Desde» y «Hasta») o en cuotas.', en: 'cuando' },
        { t: 'En bonos y comisiones se marca si cotiza al IGSS, es decir, si forma parte del salario.', en: 'cotiza' },
        { t: '«Guardar» lo deja anotado: la planilla del mes lo toma sola.', en: 'guardar', clic: true, luego: { hoja: null, arriba: ok('Guardado.') } }
      ] },
      { k: 'cuotas', t: '3 · Préstamos y abonos', e0: { area: lista() }, tomas: [
        { t: 'Un préstamo va «En cuotas»: se escribe el total y el número de cuotas, y la cuota sale sola.', en: 'agregar', clic: true, luego: { hoja: hojaCuotas }, ms: 4600 },
        { t: '«Forma de pago»: descuento en planilla, pago directo, del aguinaldo o del Bono 14.', en: 'forma' },
        { t: 'Abajo, el resumen: cuántas cuotas, de cuánto y en qué meses. Si algo choca con el Código de Trabajo, avisa ahí mismo.', en: 'resumen', ms: 5000 },
        { t: 'En la lista, el préstamo muestra su cuota y su saldo. «Abono» anota un pago que la persona hizo por su cuenta.', e: { hoja: null }, en: 'abono', clic: true, luego: { hoja: hojaAbono }, ms: 4800 },
        { t: 'Arriba, el total, lo descontado, lo abonado y el saldo. Se escribe la fecha y el monto del abono.', en: 'saldo' },
        { t: '«Anotar abono» lo guarda y el saldo baja solo.', en: 'anotar', clic: true, luego: { hoja: null, area: lista('mes', 'Q 300.00'), arriba: ok('Anotado. Queda un saldo de Q 300.00.') } }
      ] }
    ],
    pasos: [
      { t: 'Elige el <b>mes</b> con las flechas. <b>«Las de …»</b> muestra lo que entra en ese mes y <b>«Todas»</b>, todo lo anotado.', ir: { ruta: '#/e/{eid}/novedades', foco: '.rh-barra-planilla' }, irTxt: 'Ir al mes' },
      { t: 'Toca <b>«Agregar»</b>, elige la persona, el tipo y el monto, y en <b>«Cuándo»</b>: solo un mes, cada mes o en cuotas.', ir: { ruta: '#/e/{eid}/novedades', foco: '#agregarNov' }, irTxt: 'Ir a «Agregar»' },
      { t: 'En bonos y comisiones marca si <b>cotiza al IGSS</b>. Luego <b>«Guardar»</b>.' },
      { t: 'Para un préstamo escribe el <b>total</b> y el <b>número de cuotas</b>, y elige si se descuenta en planilla, se paga directo o sale del aguinaldo o del Bono 14.' },
      { t: 'Si la persona paga por su cuenta, usa <b>«Abono»</b> en su renglón: el saldo baja solo.', ir: { ruta: '#/e/{eid}/novedades', foco: '[data-abono-nov]' }, irTxt: 'Ir a «Abono»' },
      { t: 'Para cambiar o quitar algo, usa su <b>lápiz</b> o su <b>basurero</b>. Las planillas ya cerradas no cambian.', ir: { ruta: '#/e/{eid}/novedades', foco: '.rh-novedades' }, irTxt: 'Ir a la lista' }
    ]
  };
});
