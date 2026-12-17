Guia.registrar('empresa', ({ btn, chip, hoja, campo, botones, ok, suave, h4, pestanas }) => {
  const dg = g => g ? ` data-g="${g}"` : '';
  const caja = (cuerpo, g) => `<div${dg(g)} style="padding:8px 12px;border:1px solid var(--border);border-radius:8px">${cuerpo}</div>`;
  const dato = (et, v, g) => `<div${dg(g)} style="font-size:12px"><small style="display:block;color:var(--text-muted);font-size:10.5px">${et}</small>${v}</div>`;
  const DATOS = [['Razón social', 'Panificadora La Espiga, S. A.'], ['Nombre comercial', 'La Espiga'], ['NIT', '4821937-1'], ['Código del portal', 'DEMO-01', 'codigo'], ['Número patronal (IGSS)', '284519'], ['Teléfono', '2440 1180'], ['Dirección', '12 avenida 4-25, zona 1, Mixco, Guatemala'], ['Frecuencia de pago', 'Quincenal'], ['Representante legal', 'Representante Ejemplo'], ['Lugar de los documentos', 'Mixco'], ['Pago del aguinaldo', 'Todo en diciembre'], ['Salario mínimo que le aplica', 'No agrícola · departamento de Guatemala']];
  const empresa = caja(`<b style="font-size:13px">Empresa</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;margin-top:6px">${DATOS.map(([a, b, g]) => dato(a, b, g)).join('')}</div>`, 'datos');
  const acceso = abierto => caja(`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">Acceso de la firma</b>${chip(abierto ? 'Abierto' : 'Cerrado', abierto ? 'verde' : 'ambar', 'estadoAcceso')}</div>
    <p style="margin:6px 0 8px;font-size:12px">${abierto ? 'La Firma Monterroso puede ver y trabajar la información de su personal para llevarle la planilla, el IGSS y las prestaciones.' : 'La Firma Monterroso no ve la información de su personal.'}</p>${btn(abierto ? 'Cerrar acceso' : 'Abrir acceso', abierto ? 'cerrarAcceso' : 'abrirAcceso')}`, 'acceso');
  const paquete = caja(`<b style="font-size:13px">Paquete</b><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px">${dato('Contratado', 'Hasta 30 empleados')}${dato('Cuota', 'Q 900.00 al mes')}${dato('Empleados activos', '11')}</div>`, 'paquete');
  const vista = abierto => `<div style="display:grid;grid-template-columns:1.25fr 1fr;gap:12px"><div>${empresa}</div><div style="display:flex;flex-direction:column;gap:10px">${acceso(abierto)}${paquete}</div></div>`;
  const sello = `<div style="width:92px;height:92px;margin:6px auto;border:2px solid var(--primary);border-radius:50%;display:grid;place-items:center;text-align:center;color:var(--primary);font-size:9px;font-weight:700;line-height:1.2">PANIFICADORA<br>LA ESPIGA, S. A.<br>MIXCO</div>`;
  const logo = subido => caja(`<b style="font-size:13px">Logo para documentos</b>
    <div style="min-height:92px;display:grid;place-items:center;margin:6px 0">${subido ? '<div style="padding:16px 24px;border-radius:8px;background:var(--bg3);font-weight:800;letter-spacing:.06em">LA ESPIGA</div>' : '<span class="gv-suave">Sin logo: el finiquito y los documentos salen con el nombre de la empresa.</span>'}</div>
    ${botones(subido ? [btn('Cambiar logo'), btn('Quitar', 'quitarLogo')] : [btn('Subir logo', 'subirLogo')])}`, 'logo');
  const selloCaja = caja(`<b style="font-size:13px">Sello para documentos</b>${sello}${suave('Sin imagen: los documentos llevan este sello que dibuja el sistema.')}${botones([btn('Subir sello', 'subirSello')])}`, 'sello');
  const marca = subido => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${logo(subido)}${selloCaja}</div>`;
  const arriba = extra => `${botones([btn('Editar', 'editar')])}${extra || ''}`;
  const hojaEditar = () => hoja('Editar · La Espiga', `${pestanas([['Datos', 'pDatos'], ['Administrador y usuarios', 'pUsuarios'], ['Logo y sello', 'pMarca']], 0)}
    <div class="gv-cifs" data-g="campos" style="grid-template-columns:repeat(3,1fr)">${campo('Razón social', 'Panificadora La Espiga, S. A.')}${campo('NIT', '4821937-1')}${campo('Código del portal', 'DEMO-01')}${campo('Número patronal (IGSS)', '284519')}${campo('Representante legal', 'Representante Ejemplo')}${campo('Lugar de los documentos', 'Mixco')}</div>
    ${suave('El paquete y si está activa o de baja los cambia la firma.')}`, botones([btn('Cancelar'), btn('Guardar', 'guardar', true)]));
  const hojaCerrar = () => hoja('Cerrar el acceso de la firma', '<p>La Firma Monterroso deja de ver la información de Panificadora La Espiga, S. A. Lo puedes volver a abrir cuando quieras.</p>', botones([btn('Cancelar'), btn('Cerrar acceso', 'confirmar', true)]));
  const base = { et: 'Panificadora La Espiga, S. A.', h3: 'Datos de la empresa' };
  const est = (area, extra) => Object.assign({ arriba: arriba(extra), area }, base);
  return {
    titulo: 'Cómo se trabaja Datos de la empresa', pantalla: { titulo: 'Datos de la empresa', menu: 8 },
    para: 'Los datos de la empresa que salen en los documentos y en los archivos del IGSS, el acceso de la firma, el logo, el sello y el paquete contratado.',
    caps: [
      { k: 'datos', t: '1 · Los datos', e0: est(vista(true)), tomas: [
        { t: '«Empresa»: razón social, NIT, IGSS, quién firma, dónde se fechan los documentos y cómo se paga el aguinaldo.', en: 'datos', ms: 5200 },
        { t: '«Código del portal» es el que escriben los empleados para entrar a su portal; también va en los QR.', en: 'codigo', ms: 4600 },
        { t: '«Paquete»: lo contratado, la cuota y los empleados activos. Si ya no le corresponde, avisa cuál le toca. El paquete se cambia en el ERP › Planes y accesos.', en: 'paquete', ms: 5600 },
        { t: '«Editar» abre los datos en una ventana con tres partes.', en: 'editar', clic: true, luego: { hoja: hojaEditar(), hojaAncha: true } },
        { t: '«Administrador y usuarios» y «Logo y sello» se guardan al momento. El paquete y si está activa los cambia la firma.', en: 'pUsuarios', ms: 5200 },
        { t: '«Guardar» guarda los datos. Si el NIT no pasa la verificación de su dígito, se guarda igual y avisa.', en: 'guardar', clic: true, luego: { hoja: null, arriba: arriba(ok('Guardado.')) }, ms: 4600 }
      ] },
      { k: 'acceso', t: '2 · Acceso de la firma', e0: est(vista(true)), tomas: [
        { t: 'Mientras está abierto, la firma ve y trabaja la información del personal para llevar la planilla, el IGSS y las prestaciones.', en: 'acceso', ms: 5200 },
        { t: 'Solo el administrador de la empresa lo cierra o lo abre.', en: 'cerrarAcceso', clic: true, luego: { hoja: hojaCerrar() } },
        { t: 'Pregunta antes de cerrar. Se puede volver a abrir cuando quiera.', en: 'confirmar', clic: true, luego: { hoja: null, area: vista(false), arriba: arriba(ok('Acceso de la firma cerrado.')) } },
        { t: 'Cerrado, la firma deja de ver la información. «Abrir acceso» la vuelve a dejar entrar.', en: 'abrirAcceso', ms: 4600 }
      ] },
      { k: 'marca', t: '3 · Logo y sello', e0: est(marca(false)), tomas: [
        { t: 'El logo sale en el finiquito, las cartas y los demás documentos. Sin logo, salen con el nombre de la empresa.', en: 'logo', ms: 5000 },
        { t: '«Subir logo» pide una imagen PNG, JPG o WEBP y queda guardada al momento.', en: 'subirLogo', clic: true, luego: { area: marca(true), arriba: arriba(ok('Logo guardado.')) } },
        { t: '«Quitar» vuelve a los documentos solo con el nombre, preguntando antes.', en: 'quitarLogo' },
        { t: 'Sin imagen, los documentos llevan el sello que dibuja el sistema.', en: 'sello', ms: 4400 },
        { t: '«Subir sello» cambia ese sello por una imagen; de preferencia PNG con fondo transparente.', en: 'subirSello', ms: 4600 }
      ] }
    ],
    pasos: [
      { t: 'En <b>«Empresa»</b> están la razón social, el NIT, el IGSS, quién firma y lo demás que sale en los documentos.', ir: { ruta: '#/e/{eid}/empresa', foco: '.rh-datos' }, irTxt: 'Ir a los datos' },
      { t: 'Para cambiarlos, <b>«Editar»</b> y luego <b>«Guardar»</b>. Usuarios, logo y sello se guardan al momento.', ir: { ruta: '#/e/{eid}/empresa', foco: '#editarEmpresa' }, irTxt: 'Ir a «Editar»' },
      { t: '<b>«Acceso de la firma»</b>: abierto, la firma lleva la planilla, el IGSS y las prestaciones. Solo el administrador lo cierra o lo abre.', ir: { ruta: '#/e/{eid}/empresa', foco: '.rh-acceso-firma' }, irTxt: 'Ir al acceso de la firma' },
      { t: '<b>«Subir logo»</b>: la imagen que sale en el finiquito y los demás documentos.', ir: { ruta: '#/e/{eid}/empresa', foco: '#subirLogo' }, irTxt: 'Ir al logo' },
      { t: '<b>«Subir sello»</b>: sin imagen, los documentos llevan el sello que dibuja el sistema.', ir: { ruta: '#/e/{eid}/empresa', foco: '#subirSello' }, irTxt: 'Ir al sello' },
      { t: 'En <b>«Paquete»</b> se ve lo contratado, la cuota y los empleados activos. Si ya no le corresponde, lo avisa. Se cambia en el ERP › Planes y accesos.' }
    ]
  };
});
