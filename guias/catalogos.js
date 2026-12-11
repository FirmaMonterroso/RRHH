Guia.registrar('catalogos', ({ btn, chip, chips, fila, tabla, d, hoja, campo, botones, ok, suave }) => {
  const TABS = [['departamentos', 'Departamentos', 'departamento', 4], ['puestos', 'Puestos', 'puesto', 9], ['sucursales', 'Sucursales', 'sucursal', 2], ['centros_costo', 'Centros de costo', 'centro de costo', 4], ['horarios', 'Horarios', 'horario', 3]];
  const G = { departamentos: 'tDepartamentos', sucursales: 'tSucursales', horarios: 'tHorarios' };
  const FILAS = {
    departamentos: [['Administración', '', 3], ['Logística', '', 2], ['Producción', '', 3], ['Ventas', '', 3]],
    sucursales: [['Planta Mixco', '12 avenida 4-25, zona 1, Mixco · marca a menos de 150 m', 9], ['Tienda zona 1', '6a avenida 10-40, zona 1, Guatemala · marca a menos de 80 m', 2]],
    horarios: [['Oficina', '08:00 a 17:00 · Lunes a viernes', 5], ['Planta de madrugada', '04:00 a 12:00 · Lunes a sábado', 4], ['Tienda', '09:00 a 18:00 · Lunes a sábado', 2]]
  };
  const tab = k => TABS.find(t => t[0] === k);
  const arriba = (k, extra) => `${botones([btn('Agregar ' + tab(k)[2], 'agregar', true)])}${extra || ''}`;
  const lista = (k, nuevo) => {
    const filas = FILAS[k].concat(nuevo ? [nuevo] : []).sort((a, b) => a[0].localeCompare(b[0], 'es'));
    return `${chips(TABS.map(([c, t, , n]) => chip(`${t} · ${c === 'departamentos' && nuevo ? n + 1 : n}`, c === k ? 'on' : '', G[c] || '')), 'pestanas')}
      ${tabla(['Nombre', 'Personas', d('')], filas.map(([n, x, u], i) => fila([`<b>${n}</b>${x ? `<br><small>${x}</small>` : ''}`, `${u} ${u === 1 ? 'persona' : 'personas'}`, d(`${btn('✎', i === 0 ? 'lapiz' : '')} ${btn('Quitar', i === 0 ? 'quitar' : '')}`)], i === 0 ? 'fila1' : '')), 'lista')}`;
  };
  const base = { et: 'Panificadora La Espiga, S. A.', h3: 'Catálogos' };
  const est = (k, extra) => Object.assign({ arriba: arriba(k, extra), area: lista(k) }, base);
  const hojaAgregar = () => hoja('Agregar departamento', `${campo('Nombre', 'Mantenimiento', 'nombreCat')}${suave('Si ya existe uno con el mismo nombre, avisa y no lo repite.')}`, botones([btn('Cancelar'), btn('Guardar', 'guardar', true)]));
  const hojaSucursal = () => hoja('Cambiar sucursal', `${campo('Nombre', 'Planta Mixco')}${campo('Dirección', '12 avenida 4-25, zona 1, Mixco')}
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="ubicacionCampos">${campo('Distancia para marcar (metros)', '150', 'radio')}${campo('Latitud', '14.6302')}${campo('Longitud', '-90.6066')}</div>
    ${chips([chip('Usar mi ubicación actual', '', 'ubicacion')])}`, botones([btn('Cancelar', 'cancelarSuc'), btn('Guardar')]));
  return {
    titulo: 'Cómo se trabaja Catálogos', pantalla: { titulo: 'Catálogos', menu: 6 },
    para: 'Las listas que se eligen en la ficha de cada persona: departamentos, puestos, sucursales, centros de costo y horarios.',
    caps: [
      { k: 'listas', t: '1 · Las listas', e0: est('departamentos'), tomas: [
        { t: 'Cinco listas: departamentos, puestos, sucursales, centros de costo y horarios. El número dice cuántos tiene cada una.', en: 'pestanas', ms: 5200 },
        { t: 'Cada renglón dice cuántas personas activas lo tienen puesto en su ficha.', en: 'lista', ms: 4600 },
        { t: 'Al tocar otra lista, se ven sus renglones.', en: 'tHorarios', clic: true, luego: { area: lista('horarios'), arriba: arriba('horarios') } },
        { t: 'En «Horarios» sale la entrada, la salida y los días. En «Sucursales», la dirección y la distancia para marcar.', en: 'fila1', ms: 5000 }
      ] },
      { k: 'agregar', t: '2 · Agregar y cambiar', e0: est('departamentos'), tomas: [
        { t: 'El botón de arriba agrega a la lista que está abierta: aquí, «Agregar departamento».', en: 'agregar', clic: true, luego: { hoja: hojaAgregar() } },
        { t: 'Se escribe el nombre. Si ya existe uno igual, avisa y no lo repite.', en: 'nombreCat' },
        { t: '«Guardar» lo deja en la lista, listo para elegirlo en la ficha.', en: 'guardar', clic: true, luego: { hoja: null, arriba: arriba('departamentos', ok('Guardado.')), area: lista('departamentos', ['Mantenimiento', '', 0]) } },
        { t: 'El lápiz cambia el nombre. La ficha de cada persona ya sale con el nombre nuevo.', en: 'lapiz', ms: 4400 }
      ] },
      { k: 'sucursales', t: '3 · Sucursales y quitar', e0: est('departamentos'), tomas: [
        { t: '«Sucursales» guarda la dirección y dónde queda cada una.', en: 'tSucursales', clic: true, luego: { area: lista('sucursales'), arriba: arriba('sucursales') } },
        { t: 'El lápiz de la sucursal abre su dirección, la distancia para marcar, la latitud y la longitud.', en: 'lapiz', clic: true, luego: { hoja: hojaSucursal() } },
        { t: 'La distancia para marcar sirve para la asistencia con ubicación: solo se marca estando cerca.', en: 'radio', ms: 4400 },
        { t: '«Usar mi ubicación actual» pone la de este aparato. Úselo estando en la sucursal.', en: 'ubicacion', ms: 4400 },
        { t: '«Cancelar» cierra sin cambiar nada.', en: 'cancelarSuc', clic: true, luego: { hoja: null } },
        { t: '«Quitar» pregunta antes. Si alguien lo usa, avisa cuántas personas se quedan sin él hasta ponerles otro.', en: 'quitar', ms: 5000 }
      ] }
    ],
    pasos: [
      { t: 'Arriba están las cinco listas: <b>Departamentos</b>, <b>Puestos</b>, <b>Sucursales</b>, <b>Centros de costo</b> y <b>Horarios</b>.', ir: { ruta: '#/e/{eid}/catalogos', foco: '.rh-pestanas' }, irTxt: 'Ir a las listas' },
      { t: 'Cada renglón dice <b>cuántas personas activas</b> lo usan.', ir: { ruta: '#/e/{eid}/catalogos', foco: '.rh-cat' }, irTxt: 'Ir a los renglones' },
      { t: 'El botón <b>«Agregar…»</b> agrega a la lista abierta. No deja repetir un nombre.', ir: { ruta: '#/e/{eid}/catalogos', foco: '#agregarCat' }, irTxt: 'Ir a «Agregar»' },
      { t: 'El <b>lápiz</b> cambia un renglón y el <b>bote de basura</b> lo quita, avisando cuántas personas lo usan.', ir: { ruta: '#/e/{eid}/catalogos', foco: '[data-lapiz-cat]' }, irTxt: 'Ir al lápiz' },
      { t: 'En <b>Sucursales</b> va la dirección, la distancia para marcar y la ubicación. <b>«Usar mi ubicación actual»</b> se usa estando en la sucursal.', ir: { ruta: '#/e/{eid}/catalogos/sucursales', foco: '.rh-cat' }, irTxt: 'Ir a Sucursales' },
      { t: 'En <b>Horarios</b> va la entrada, la salida y los días de cada horario.', ir: { ruta: '#/e/{eid}/catalogos/horarios', foco: '.rh-cat' }, irTxt: 'Ir a Horarios' }
    ]
  };
});
