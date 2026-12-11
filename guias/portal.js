Guia.registrar('portal', ({ svg, IC, btn, chip, chips, fila, tabla, hoja, campo, botones, ok, ojo, suave, barra }) => {
  const candado = svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>');
  const n = (i, listo) => listo ? `<span class="gv-chip verde">${svg(IC.check)}</span>` : `<span class="gv-chip"><b>${i}</b></span>`;
  const panel = tabla(['', 'Cómo funciona', btn('Esconder', 'esconder')], [
    fila([n(1, true), '<b>Código de la empresa</b><br><small>Los empleados escriben <b>DEMO-01</b>.</small>', btn('Cambiar')], 'p1'),
    fila([n(2), '<b>Dar el PIN en «Accesos»</b><br><small>9 de 11 personas tienen PIN. Al darlo sale una hojita con los pasos para entregársela.</small>', btn('Ir a Accesos')], 'p2'),
    fila([n(3), '<b>Cada persona entra en su celular</b><br><small>Toca «Soy empleado», escribe el código, los primeros 9 números de su DPI y su PIN. La primera vez escoge su propio PIN. Ya entraron 7 de 9.</small>', ''], 'p3'),
    fila([n(4), '<b>Lo que piden llega a «Solicitudes»</b><br><small>Vacaciones, permisos, constancias y cambios de datos. <b>2 por resolver.</b></small>', btn('Ver solicitudes')], 'p4'),
    fila([n(5, true), '<b>Un QR en cada sucursal</b><br><small>Imprima el de cada sucursal y péguelo en la entrada: con la cámara marcan su entrada y salida.</small>', btn('Códigos QR')], 'p5')
  ], 'pasosPortal');
  const mini = `<div class="gv-barra-t" data-g="mini"><span>Faltan pasos para que el portal funcione.</span>${btn('Cómo funciona', 'comoFunciona')}</div>`;
  const barraTabs = (on, pend) => barra(chips([chip(`Solicitudes${pend ? ' · ' + pend : ''}`, on === 0 ? 'on' : '', 'cSol'), chip('Accesos', on === 1 ? 'on' : '', 'cAcc'), chip('Códigos QR', on === 2 ? 'on' : '', 'cQr')], 'tabs'), '<span class="gv-suave" data-g="codigo">Código de la empresa: <b>DEMO-01</b></span>');
  const SOL = {
    datos: ['José Manuel Xicará Tum', 'Cambio de datos · pedido el 24/11/2026 · Cambié de número', 'Teléfono: <s>41785520</s> → <b>55123344</b> · Teléfono de emergencia: <s>34442103</s> → <b>44221100</b>'],
    constancia: ['José Manuel Xicará Tum', 'Constancia de ingresos · pedido el 24/11/2026 · Para un préstamo en el banco', ''],
    gloria: ['Gloria Esperanza Tuyuc Mendoza', 'Constancia de trabajo · pedido el 12/11/2026', '']
  };
  const filaSol = (k, aprobada) => {
    const [p, t, c] = SOL[k];
    return fila([`<b>${p}</b><br><small>${t}</small>${c ? `<br><small${k === 'datos' ? ' data-g="cambios"' : ''}>${c}</small>` : ''}${aprobada ? '<br><small>Aprobada por Marco Pineda</small>' : ''}`, aprobada ? chip('Aprobada', 'verde') : chip('Pendiente', 'ambar'), aprobada ? '' : `<span style="display:inline-flex;gap:6px">${btn('Aprobar', k === 'datos' ? 'aprobarDatos' : 'aprobarConst')}${btn('Rechazar', k === 'constancia' ? 'rechazar' : '')}</span>`], k === 'datos' ? 'filaDatos' : '');
  };
  const solicitudes = paso => {
    const datosOk = paso >= 1, constOk = paso >= 2;
    const pend = (datosOk ? 0 : 1) + (constOk ? 0 : 1);
    const pendientes = [!datosOk && filaSol('datos'), !constOk && filaSol('constancia')].filter(Boolean);
    const hechas = [constOk && filaSol('constancia', true), datosOk && filaSol('datos', true), filaSol('gloria', true)].filter(Boolean);
    return `${mini}${barraTabs(0, pend)}${tabla(['Persona y solicitud', 'Estado', ''], pendientes.concat(hechas), 'lista')}`;
  };
  const ACC = [
    ['Andrea Paola Hernández Gómez', 'EMP-011 · DPI 3012457890101', chip('Sin acceso', 'gris'), btn('Dar PIN', 'darPin'), ''],
    ['Byron Estuardo Chávez Ajú', 'EMP-005 · DPI 2457813690101 · entró el 02/12/2026', chip('Activo', 'verde'), btn('PIN nuevo'), btn(candado, 'candado')],
    ['José Manuel Xicará Tum', 'EMP-004 · DPI 1984562370101 · entró el 24/11/2026', chip('Activo', 'verde'), btn('PIN nuevo'), btn(candado)],
    ['Kevin Josué López Sicán', 'EMP-006 · DPI 3254789610101', chip('PIN temporal', 'ambar'), btn('PIN nuevo'), btn(candado)]
  ];
  const accesos = `${mini}${barraTabs(1, 2)}${tabla(['Persona', 'Acceso', ''], ACC.map(([p, s, e, b1, b2]) => fila([`<b>${p}</b><br><small>${s}</small>`, e, `<span style="display:inline-flex;gap:6px">${b1}${b2}</span>`])), 'accesos')}`;
  const qr = `<span style="display:block;width:88px;height:88px;margin:0 auto 6px;border-radius:4px;background:repeating-conic-gradient(var(--text) 0 25%, var(--card) 0 50%) 0 0/16px 16px"></span>`;
  const qrs = `${mini}${barraTabs(2, 2)}${ojo('Imprima el código de cada sucursal y péguelo en la entrada. Para la marca con celular sin QR, la sucursal necesita su ubicación (Catálogos › Sucursales › «Usar mi ubicación actual»).', 'notaQr')}
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="tarjetasQr">
      <div class="gv-cif" style="text-align:center">${qr}<b>Planta Mixco</b><small>Ubicación puesta · radio de 150 m</small>${btn('Imprimir', 'imprimirQr')}</div>
      <div class="gv-cif" style="text-align:center">${qr}<b>Tienda zona 1</b><small>Ubicación puesta · radio de 80 m</small>${btn('Imprimir')}</div>
    </div>`;
  const hojaDatos = hoja('Aprobar el cambio', '<p>Se cambian en la ficha de José Manuel Xicará Tum: Teléfono, Teléfono de emergencia. Queda en su historia.</p>', botones([btn('Cancelar'), btn('Aprobar y cambiar', 'aprobarDatosSi', true)]));
  const hojaPin = hoja('PIN de Andrea Paola Hernández Gómez', `${suave('Entréguele este PIN temporal. Al entrar escoge el suyo. Este PIN no se vuelve a mostrar.')}
    <div class="gv-sinmov" data-g="hojita" style="flex-direction:column;align-items:flex-start"><b>La Espiga · Su acceso al portal</b><span>1. Abra la dirección del portal en su celular. 2. Toque «Soy empleado: entrar con DPI y PIN». 3. Escriba el código de la empresa <b>DEMO-01</b>, los primeros 9 números de su DPI y este PIN:</span><b style="font-size:22px;letter-spacing:.12em">482 913</b><small>Al entrar la primera vez escoge su propio PIN. No se lo diga a nadie.</small></div>`, botones([btn('Imprimir', 'imprimirPin'), btn('Listo', 'listo', true)]));
  return {
    titulo: 'Cómo se trabaja Portal del empleado', pantalla: { titulo: 'Portal del empleado', menu: 8 },
    para: 'Lo que la empresa ve del portal del empleado: las solicitudes que llegan desde el celular de cada persona, quién tiene acceso y los códigos QR de las sucursales.',
    caps: [
      { k: 'como', t: '1 · Cómo funciona', e0: { h3: 'Portal del empleado', area: `${panel}${barraTabs(0, 2)}` }, tomas: [
        { t: 'Cada persona entra desde su celular con el código de la empresa, los primeros 9 números de su DPI y su PIN. Estos son los pasos para que funcione.', en: 'pasosPortal', ms: 5600 },
        { t: 'Sin el código de la empresa nadie entra y los QR no sirven. Lo que ya está listo lleva su visto.', en: 'p1', ms: 4600 },
        { t: 'A cada persona se le da un PIN en «Accesos». Aquí se ve cuántos lo tienen y cuántos ya entraron.', en: 'p2', ms: 4800 },
        { t: 'Lo que piden desde el portal llega a la empresa para resolverlo.', en: 'p4' },
        { t: '«Esconder» deja solo una línea; «Cómo funciona» los vuelve a mostrar.', en: 'esconder', clic: true, luego: { area: solicitudes(0) } }
      ] },
      { k: 'solicitudes', t: '2 · Las solicitudes', e0: { h3: 'Portal del empleado', area: solicitudes(0) }, tomas: [
        { t: 'En «Solicitudes» llegan las constancias y los cambios de datos que piden desde el portal. Lo pendiente sale primero.', en: 'lista', ms: 5000 },
        { t: 'Un cambio de datos muestra lo que tenía y lo que pide poner.', en: 'cambios', ms: 4400 },
        { t: '«Aprobar» un cambio de datos pregunta antes, con los campos que se cambian.', en: 'aprobarDatos', clic: true, luego: { hoja: hojaDatos } },
        { t: 'Al aprobarlo se cambian en su ficha y queda en su historia.', en: 'aprobarDatosSi', clic: true, luego: { hoja: null, arriba: ok('Datos cambiados en su ficha.'), area: solicitudes(1) } },
        { t: '«Aprobar» una constancia la hace con número y sello, y la persona ya la ve en su portal. «Rechazar» pide un motivo, que también ve la persona.', en: 'aprobarConst', clic: true, luego: { arriba: ok('Constancia de ingresos No. 2026-014 hecha; José Manuel Xicará Tum ya la ve en su portal.'), area: solicitudes(2) }, ms: 6200 }
      ] },
      { k: 'accesos', t: '3 · Accesos', e0: { h3: 'Portal del empleado', area: solicitudes(0) }, tomas: [
        { t: '«Accesos» muestra a cada persona activa y si puede entrar al portal.', en: 'cAcc', clic: true, luego: { area: accesos } },
        { t: '«Sin acceso», «PIN temporal» si todavía no ha entrado, o «Activo» con la fecha en que entró. Sin DPI no puede entrar.', en: 'accesos', ms: 5400 },
        { t: '«Dar PIN» le da un PIN temporal y saca la hojita con los pasos para entregársela.', en: 'darPin', clic: true, luego: { hoja: hojaPin } },
        { t: 'El PIN no se vuelve a mostrar: se imprime y se le entrega. Al entrar escoge el suyo.', en: 'hojita', ms: 4800 },
        { t: 'El candado de la fila le quita el acceso; se le puede volver a dar un PIN.', en: 'candado', e: { hoja: null }, ms: 4400 }
      ] },
      { k: 'qr', t: '4 · Códigos QR', e0: { h3: 'Portal del empleado', area: solicitudes(0) }, tomas: [
        { t: '«Códigos QR» tiene el código de cada sucursal.', en: 'cQr', clic: true, luego: { area: qrs } },
        { t: 'Se imprime y se pega en la entrada: con la cámara del celular marcan su entrada y su salida.', en: 'imprimirQr', ms: 4600 },
        { t: 'Para marcar con el celular sin QR, la sucursal necesita su ubicación en Catálogos.', en: 'notaQr', ms: 4600 }
      ] }
    ],
    pasos: [
      { t: 'Revisa <b>«Cómo funciona»</b>: los cinco pasos para que el portal sirva, con un visto en los que ya están listos.', ir: { ruta: '#/e/{eid}/portal', foco: '[data-pasos]' }, irTxt: 'Ir a «Cómo funciona»' },
      { t: 'Sin el <b>código de la empresa</b> nadie entra y los QR no sirven: los empleados lo escriben al entrar.', ir: { ruta: '#/e/{eid}/portal', foco: '.rh-barra-planilla' }, irTxt: 'Ir al código' },
      { t: 'En <b>«Solicitudes»</b> llegan las constancias y los cambios de datos. <b>«Aprobar»</b> hace la constancia con número y sello, o cambia sus datos en la ficha; <b>«Rechazar»</b> pide un motivo que ve la persona.', ir: { ruta: '#/e/{eid}/portal', foco: '[data-padm="solicitudes"]', clic: true }, irTxt: 'Ir a «Solicitudes»' },
      { t: 'Las vacaciones y los permisos que piden desde el portal se aprueban en <b>«Vacaciones y permisos»</b>.', ir: { ruta: '#/e/{eid}/vacaciones', foco: '#nuevaAus' }, irTxt: 'Ir a Vacaciones y permisos' },
      { t: 'En <b>«Accesos»</b>, <b>«Dar PIN»</b> le da a cada persona un PIN temporal y saca la hojita para entregársela; el candado le quita el acceso.', ir: { ruta: '#/e/{eid}/portal', foco: '[data-padm="accesos"]', clic: true }, irTxt: 'Ir a «Accesos»' },
      { t: 'En <b>«Códigos QR»</b> se imprime el código de cada sucursal para pegarlo en la entrada.', ir: { ruta: '#/e/{eid}/portal', foco: '[data-padm="qr"]', clic: true }, irTxt: 'Ir a «Códigos QR»' }
    ]
  };
});
