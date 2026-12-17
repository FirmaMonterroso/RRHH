Guia.registrar('empresas', ({ btn, chip, chips, fila, tabla, cajita, hoja, campo, botones, ok, suave, pestanas }) => {
  const EMP = [
    ['DEMO-01', 'Panificadora La Espiga, S. A.', '11', 'Hasta 30 empleados · Q 900.00', 'Acceso abierto'],
    ['DEMO-02', 'Transportes del Altiplano, S. A.', '—', 'Hasta 10 empleados · Q 450.00', 'Acceso cerrado'],
    ['AUD-003', 'Comercial Zeta', '0', 'Hasta 10 empleados · Q 450.00', 'Acceso abierto'],
    ['AUD-010', 'Ferretería El Clavo, S. A.', '0', 'Hasta 30 empleados · Q 900.00', 'Acceso abierto']
  ];
  const lista = (marcadas, baja) => {
    const m = marcadas || [];
    const barra = `<div class="gv-arch" data-g="marcar">${cajita(m.length === 3)}<span>${m.length ? `${m.length} marcadas` : 'Marcar todas · 3'}</span>${m.length ? `<span>${botones([btn('Dar de baja · ' + m.length, 'baja'), btn('Desmarcar')])}</span>` : '<span></span>'}</div>`;
    return `${chips([chip('Activas · 3', baja ? '' : 'on', 'activas'), chip('De baja · 1', baja ? 'on' : ''), chip('Todas · 4')], 'grupos')}${barra}
      ${tabla(['', 'Empresa', 'Empleados', 'Paquete', 'Acceso', ''], EMP.map(([c, n, e, p, a], i) => fila([i === 1 ? '' : cajita(m.includes(i)), `<b>${n}</b><br><small>${c}</small>`, e, p, chip(a, a === 'Acceso abierto' ? 'ok' : ''), botones([btn('✎', i === 0 ? 'lapiz' : i === 1 ? 'lapiz-apagado' : ''), btn('Entrar ›', i === 0 ? 'entrar' : '')])], i === 0 ? 'fila1' : i === 1 ? 'fila2' : '')), 'lista')}`;
  };
  const hojaEditar = pest => hoja('Editar · La Espiga', `${pestanas([['Datos', 'pDatos'], ['Administrador y usuarios', 'pUsuarios'], ['Logo y sello', 'pMarca']], pest)}
    ${pest === 0 ? `<div class="gv-cifs" data-g="campos" style="grid-template-columns:repeat(3,1fr)">${campo('Razón social', 'Panificadora La Espiga, S. A.')}${campo('NIT', '4821937-1')}${campo('Código del portal', 'DEMO-01')}${campo('Número patronal (IGSS)', '284519')}${campo('Frecuencia de pago', 'Mensual')}${campo('Estado del cliente', 'Activa', 'estado')}</div>${suave('El paquete se cambia en el ERP › Planes y accesos.', 'paqNota')}` : ''}
    ${pest === 1 ? `${tabla(['Persona', 'Rol', 'Estado', ''], [fila(['<b>Administrador Ejemplo</b><br><small>gerencia@laespiga.demo</small>', chip('Administrador'), chip('Activo', 'ok'), btn('✎')]), fila(['<b>RRHH Ejemplo</b><br><small>rrhh@laespiga.demo</small>', chip('Encargado de RRHH'), chip('Activo', 'ok'), btn('✎')])], 'usuarios')}${botones([btn('Invitar', 'invitar')])}${suave('Lo de esta pestaña se guarda al momento.')}` : ''}
    ${pest === 2 ? `<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="marca">${campo('Logo para documentos', 'Sin logo · Subir logo')}${campo('Sello para documentos', 'El que dibuja el sistema · Subir sello')}</div>${suave('Lo de esta pestaña se guarda al momento.')}` : ''}`, botones([btn('Cancelar'), btn('Guardar', 'guardar', true)]));
  return {
    titulo: 'Cómo se trabaja Empresas', pantalla: { titulo: 'Empresas', menu: 0, firma: true },
    para: 'Las empresas que usan RRHH, en orden de su código: se editan con su lápiz, se marcan varias y se dan de baja sin borrar nada.',
    caps: [
      { k: 'lista', t: '1 · La lista', e0: { h3: 'Empresas · en orden de su código', area: lista() }, tomas: [
        { t: 'Cada empresa en su renglón, en orden de su código: el número de empleados activos, su paquete y si el acceso de la firma está abierto.', en: 'lista', ms: 5200 },
        { t: 'Arriba, «Activas», «De baja» y «Todas»: las de baja no se borran, solo salen aparte.', en: 'grupos' },
        { t: '«Entrar» abre la empresa para trabajar su personal, su planilla y sus prestaciones.', en: 'entrar' },
        { t: 'Si el cliente cerró el acceso de la firma, su lápiz sale apagado: solo su administrador lo vuelve a abrir.', en: 'lapiz-apagado', ms: 4600 }
      ] },
      { k: 'editar', t: '2 · Editar con el lápiz', e0: { h3: 'Empresas · en orden de su código', area: lista() }, tomas: [
        { t: 'El lápiz de la fila abre todo lo de esa empresa en una sola ventana, sin tener que entrar.', en: 'lapiz', clic: true, luego: { hoja: hojaEditar(0), hojaAncha: true } },
        { t: '«Datos»: razón social, NIT, código del portal, IGSS, documentos y si está activa o de baja.', en: 'campos', ms: 4800 },
        { t: 'El paquete ya no se cambia aquí: se cambia en el ERP › Planes y accesos.', en: 'paqNota' },
        { t: '«Estado del cliente» en «De baja» la saca de la lista de activas. No se borra nada y se vuelve a activar aquí mismo.', en: 'estado', ms: 4800 },
        { t: '«Administrador y usuarios»: quién entra y con qué rol. «Invitar» da acceso con el correo de la persona.', en: 'pUsuarios', clic: true, luego: { hoja: hojaEditar(1), hojaAncha: true }, ms: 4600 },
        { t: '«Logo y sello»: lo que sale en el finiquito, las cartas y los demás documentos.', en: 'pMarca', clic: true, luego: { hoja: hojaEditar(2), hojaAncha: true } },
        { t: '«Guardar» guarda los datos. Lo de usuarios, logo y sello se guarda al momento.', en: 'guardar', clic: true, luego: { hoja: null, arriba: ok('Guardado.') } }
      ] },
      { k: 'varias', t: '3 · Varias a la vez', e0: { h3: 'Empresas · en orden de su código', area: lista() }, tomas: [
        { t: '«Marcar todas» marca las que se ven; también se marcan una por una con su casilla.', en: 'marcar', clic: true, luego: { area: lista([0, 2, 3]) } },
        { t: '«Dar de baja» pregunta antes, con los nombres de las marcadas. No se borra nada.', en: 'baja', ms: 4000 }
      ] }
    ],
    pasos: [
      { t: 'Las empresas salen <b>en orden de su código</b>. Arriba, <b>«Activas»</b>, <b>«De baja»</b> y <b>«Todas»</b>.', ir: { ruta: '#/empresas', foco: '.rh-empresas' }, irTxt: 'Ir a la lista' },
      { t: 'Para cambiar algo de una empresa, toca su <b>lápiz</b>: datos, usuarios, logo, sello y si está activa. El paquete se cambia en el ERP › Planes y accesos.', ir: { ruta: '#/empresas', foco: '[data-editar-emp]' }, irTxt: 'Ir al lápiz' },
      { t: 'En la ventana, <b>«Guardar»</b> guarda los datos. Usuarios, logo y sello se guardan al momento.' },
      { t: 'Para varias a la vez: márcalas y usa <b>«Dar de baja»</b> o <b>«Volver a activar»</b>.', ir: { ruta: '#/empresas', foco: '#empMarcarTodas' }, irTxt: 'Ir a marcar' },
      { t: 'Una empresa nueva se da de alta con <b>«Nueva empresa»</b>.', ir: { ruta: '#/empresas', foco: '#nuevaEmpresa' }, irTxt: 'Ir a «Nueva empresa»' }
    ]
  };
});
