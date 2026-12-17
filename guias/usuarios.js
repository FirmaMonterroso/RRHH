Guia.registrar('usuarios', ({ btn, chip, fila, tabla, d, hoja, campo, botones, ok, ojo, suave }) => {
  const US = [
    ['Administrador Ejemplo', ' <small>(tú)</small>', 'gerencia@laespiga.demo', 'Administrador', '', 'Activo'],
    ['RRHH Ejemplo', '', 'rrhh@laespiga.demo', 'Encargado de RRHH', '', 'Activo'],
    ['Jefe Ejemplo', '', 'produccion@laespiga.demo', 'Jefe de área', 'Producción', 'Activo']
  ];
  const NUEVO = ['Usuario Ejemplo', '', 'planilla@laespiga.demo', 'Encargado de RRHH', '', 'Invitado'];
  const lista = nueva => {
    const filas = US.concat(nueva ? [NUEVO] : []).sort((a, b) => a[0].localeCompare(b[0], 'es'));
    return `${tabla(['Persona', 'Rol', 'Estado', d('')], filas.map(([n, tu, c, r, a, e]) => fila([
      `<b>${n}${tu}</b><br><small>${c}</small>`,
      `${chip(r, '', r === 'Jefe de área' ? 'rolJefe' : '')}${a ? `<br><small>${a}</small>` : ''}`,
      chip(e, e === 'Invitado' ? 'ambar' : 'verde', e === 'Invitado' ? 'invitado' : ''),
      d(`${btn('✎', n === 'Jefe Ejemplo' ? 'lapiz' : '')} ${btn('Quitar', n === 'Jefe Ejemplo' ? 'quitar' : '')}`)
    ], n === 'Usuario Ejemplo' ? 'filaNueva' : '')), 'lista')}
    ${ojo('<b>Qué ve cada rol.</b> Administrador: todo, usuarios y el acceso de la firma. Encargado de RRHH: empleados, documentos y catálogos. Jefe de área: solo su gente, sin salarios ni documentos. Firma Monterroso: entra mientras el acceso de la firma esté abierto.', 'nota')}`;
  };
  const arriba = extra => `${botones([btn('Invitar', 'invitar', true)])}${extra || ''}`;
  const base = { et: 'Panificadora La Espiga, S. A.', h3: 'Usuarios' };
  const est = () => Object.assign({ arriba: arriba(), area: lista(false) }, base);
  const hojaInvitar = () => hoja('Invitar a La Espiga', `<p class="gv-suave">Le sale un código de invitación para entregárselo. Con él crea su contraseña.</p>
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="camposInv">${campo('Nombre', 'Usuario Ejemplo')}${campo('Correo', 'planilla@laespiga.demo')}${campo('Rol', 'Encargado de RRHH', 'rolInv')}${campo('Área del jefe', '—')}</div>${suave('«Área del jefe» solo se llena para el rol Jefe de área.')}`, botones([btn('Cancelar'), btn('Invitar', 'enviar', true)]));
  const hojaCodigo = () => hoja('Código de invitación', `<p class="gv-suave">Para Usuario Ejemplo. Entrégueselo: no se vuelve a mostrar.</p>
    <div data-g="codigo" style="text-align:center;padding:14px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px"><b style="font-size:24px;letter-spacing:.12em">7K4P-29QD</b><br><small class="gv-suave">Para planilla@laespiga.demo · vence en 14 días</small></div>
    ${suave('Entra con «Tengo un código de invitación» y crea su contraseña. Si se pierde, se invita otra vez y el código anterior deja de servir.')}`, botones([btn('Cerrar', 'cerrarCod'), btn('WhatsApp', 'whats'), btn('Copiar', 'copiar', true)]));
  const hojaRol = () => hoja('Rol de Jefe Ejemplo', `<div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)">${campo('Rol', 'Jefe de área')}${campo('Área del jefe', 'Producción', 'areaJefe')}</div>${suave('Solo para jefe de área.')}`, botones([btn('Cancelar'), btn('Guardar', 'guardarRol', true)]));
  return {
    titulo: 'Cómo se trabaja Usuarios', pantalla: { titulo: 'Usuarios', menu: 7 },
    para: 'Quién entra a esta empresa y qué puede hacer: se invita con el correo, se cambia el rol con el lápiz y se quita el acceso sin borrar a la persona.',
    caps: [
      { k: 'quien', t: '1 · Quién entra', e0: est(), tomas: [
        { t: 'Cada persona con acceso: su nombre, su correo, su rol y si ya entró o sigue invitada.', en: 'lista', ms: 4800 },
        { t: 'El jefe de área lleva debajo el área que le toca: solo ve a esa gente.', en: 'rolJefe' },
        { t: '«Qué ve cada rol»: el administrador ve todo; el encargado de RRHH, empleados, documentos y catálogos; el jefe, solo su gente, sin salarios.', en: 'nota', ms: 6000 }
      ] },
      { k: 'invitar', t: '2 · Invitar', e0: est(), tomas: [
        { t: '«Invitar» da acceso a una persona con su correo.', en: 'invitar', clic: true, luego: { hoja: hojaInvitar() } },
        { t: 'Se escribe el nombre, el correo y el rol. Para jefe de área se escoge también su área.', en: 'rolInv', ms: 4400 },
        { t: '«Invitar» guarda y muestra su código de invitación.', en: 'enviar', clic: true, luego: { hoja: hojaCodigo() } },
        { t: 'El código vence en 14 días y no se vuelve a mostrar: entrégueselo por WhatsApp o cópielo.', en: 'codigo', ms: 4800 },
        { t: '«Copiar» copia las instrucciones con el código, listas para mandar.', en: 'copiar' },
        { t: 'Al cerrar, la persona sale como «Invitado» hasta que crea su contraseña.', en: 'cerrarCod', clic: true, luego: { hoja: null, arriba: arriba(ok('Usuario Ejemplo quedó invitado como Encargado de RRHH.')), area: lista(true) } }
      ] },
      { k: 'rol', t: '3 · Cambiar rol o quitar', e0: est(), tomas: [
        { t: 'El lápiz cambia el rol de la persona.', en: 'lapiz', clic: true, luego: { hoja: hojaRol() } },
        { t: 'Si el rol es jefe de área, se escoge su área; sin área no se guarda.', en: 'areaJefe' },
        { t: '«Guardar» cambia el rol al momento.', en: 'guardarRol', clic: true, luego: { hoja: null, arriba: arriba(ok('Rol cambiado.')) } },
        { t: '«Quitar» pregunta antes y le quita el acceso a esta empresa. El único administrador no se puede quitar: primero se nombra a otro.', en: 'quitar', ms: 5600 }
      ] }
    ],
    pasos: [
      { t: 'La lista dice quién entra a la empresa, con qué <b>rol</b> y si sigue <b>«Invitado»</b> o ya está <b>«Activo»</b>.', ir: { ruta: '#/e/{eid}/usuarios', foco: '.rh-usuarios' }, irTxt: 'Ir a la lista' },
      { t: 'Para dar acceso, <b>«Invitar»</b>: nombre, correo y rol. Para jefe de área, también su área.', ir: { ruta: '#/e/{eid}/usuarios', foco: '#invitar' }, irTxt: 'Ir a «Invitar»' },
      { t: 'Sale un <b>código de invitación</b> que vence en 14 días. Entrégueselo con <b>«WhatsApp»</b> o <b>«Copiar»</b>: no se vuelve a mostrar.' },
      { t: 'El <b>lápiz</b> cambia el rol de una persona.', ir: { ruta: '#/e/{eid}/usuarios', foco: '[data-lapiz-m]' }, irTxt: 'Ir al lápiz' },
      { t: 'El <b>bote de basura</b> le quita el acceso, preguntando antes. El único administrador no se puede quitar.', ir: { ruta: '#/e/{eid}/usuarios', foco: '[data-quitar-m]' }, irTxt: 'Ir a quitar acceso' },
      { t: 'Abajo, <b>«Qué ve cada rol»</b> explica lo que puede hacer cada uno.', ir: { ruta: '#/e/{eid}/usuarios', foco: '.rh-nota' }, irTxt: 'Ir a «Qué ve cada rol»' }
    ]
  };
});
