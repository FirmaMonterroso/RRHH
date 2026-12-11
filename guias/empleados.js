Guia.registrar('empleados', ({ btn, chip, chips, fila, tabla, d, cajita, hoja, campo, botones, ok, suave, busca }) => {
  const ACT = [
    ['EMP-001', 'Ana Lucía Morales Pérez', 'Gerente general', 'Administración', '01/02/2016', 'Q 14,500.00', 100],
    ['EMP-002', 'Sofía Alejandra Ramírez Coj', 'Contadora', 'Administración', '02/05/2019', 'Q 8,200.00', 100],
    ['EMP-003', 'Marco Antonio Pineda Rivas', 'Encargado de RRHH', 'Administración', '11/01/2021', 'Q 7,200.00', 100],
    ['EMP-004', 'José Manuel Xicará Tum', 'Maestro panadero', 'Producción', '18/06/2012', 'Q 6,100.00', 92],
    ['EMP-005', 'Byron Estuardo Chávez Ajú', 'Ayudante de panadería', 'Producción', '01/03/2023', 'Q 4,100.00', 96],
    ['EMP-006', 'Kevin Josué López Sicán', 'Ayudante de panadería', 'Producción', '03/08/2026', 'Q 4,000.00', 64]
  ];
  const BAJA = [['EMP-012', 'Luis Fernando Cabrera Solís', 'Maestro panadero', 'Producción', '05/02/2024', 'Q 5,900.00', 100]];
  const arriba = extra => `${botones([btn('Importar Excel', 'importar'), btn('Nuevo empleado', 'nuevo', true), btn('Excel', 'excel')], 'botonesArriba')}${extra || ''}`;
  const lista = op => {
    op = op || {};
    const baja = !!op.baja, m = op.marcados || [];
    const filas = baja ? BAJA : ACT;
    const filtros = `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:6px">${busca(op.q || 'Buscar por nombre, código, DPI, puesto o teléfono', 'buscar')}${chips([chip('Activos', baja ? '' : 'on', 'activos'), chip('De baja', baja ? 'on' : '', 'deBaja'), chip('Todos')], 'estados')}${chip('Todos los departamentos', '', 'depto')}<span class="gv-suave" data-g="cuenta">${baja ? '1 persona' : '11 personas'}</span></div>`;
    const barra = `<div class="gv-arch" data-g="marcar">${cajita(m.length === filas.length)}<span>${m.length ? `${m.length} marcados` : 'Marcar todos'}</span>${m.length ? botones([btn('Excel', 'mExcel'), btn('Cambiar departamento', 'mDepto'), btn('Cambiar centro de costo', 'mCentro'), btn('Desmarcar')]) : '<span></span>'}</div>`;
    return `${filtros}${barra}${tabla(['', 'Persona', 'Departamento', 'Ingreso', d('Salario'), 'Perfil', 'Estado'], filas.map(([c, n, p, dep, ing, sal, pct], i) => fila([
      cajita(m.includes(i)),
      `<b>${n}</b><br><small>${baja ? 'Reingreso · ' : ''}${c} · ${p}</small>`,
      dep, ing, d(sal),
      chip(pct + '%', pct === 100 ? 'verde' : 'ambar', i === 5 ? 'perfil' : ''),
      chip(baja ? 'De baja' : 'Activo', baja ? 'rojo' : 'verde')
    ], i === 0 ? 'fila1' : '')), 'lista')}`;
  };
  const hojaDepto = () => hoja('Cambiar departamento', `<p class="gv-suave">A 3 personas marcadas. Queda en la historia de cada una.</p>${campo('Departamento', 'Logística', 'campoDepto')}`, botones([btn('Cancelar'), btn('Cambiar a los marcados', 'cambiarM', true)]));
  const paso = (t, sub, b, g) => `<div class="gv-cif"${g ? ` data-g="${g}"` : ''}><b style="font-size:13px">${t}</b><small>${sub}</small>${b ? `<div style="margin-top:6px">${b}</div>` : ''}</div>`;
  const hojaImportar = vista => hoja('Importar empleados desde Excel', `<p class="gv-suave">Usa la plantilla. Si alguien ya está (mismo DPI) solo se llenan sus datos vacíos: nunca se duplica.</p>
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)">${paso('1 · La plantilla', 'Una fila por persona. Departamento, puesto y los demás catálogos se escriben con su nombre; si no existen, se crean.', btn('Bajar plantilla', 'plantilla'), 'pPlantilla')}${paso('2 · Tu archivo', 'Excel (.xlsx o .xls) o CSV.', btn(vista ? 'nuevos-diciembre.xlsx' : 'Elegir archivo', 'archivo'))}</div>
    ${vista ? `${chips([chip('2 nuevos', 'verde'), chip('1 ya están'), chip('1 por revisar (no se importan)', 'rojo')], 'resumenImp')}${tabla(['Fila', 'Nombre', 'Qué pasa'], [fila(['2', 'Wendy Carolina Ajanel Sic', chip('Nuevo', 'verde')]), fila(['3', 'Héctor Rolando Batz Cumes', `${chip('Nuevo', 'verde')} <small>Se crea puesto «Panadero de turno»</small>`]), fila(['4', 'Kevin Josué López Sicán', `${chip('Ya está')} <small>Ya está: se llenan 2 datos vacíos</small>`]), fila(['5', '—', `${chip('Revisar', 'rojo')} <small>Sin nombre</small>`])])}` : ''}`, botones([btn('Cancelar'), btn('Importar', 'importarOk', true)]));
  return {
    titulo: 'Cómo se trabaja Empleados', pantalla: { titulo: 'Empleados', menu: 1 },
    para: 'El expediente de cada persona de la empresa: se busca, se filtra, se marcan varias para cambiarlas juntas y se toca un nombre para abrir su ficha.',
    caps: [
      { k: 'lista', t: '1 · La lista', e0: { arriba: arriba(), et: 'Panificadora La Espiga, S. A.', h3: 'Empleados', area: lista() }, tomas: [
        { t: 'Una persona por renglón: código, puesto, departamento, fecha de ingreso, salario, perfil y si está activa o de baja.', en: 'lista', ms: 5400 },
        { t: 'El perfil dice qué tan completo está su expediente. Al pasar el mouse dice qué le falta.', en: 'perfil', ms: 4600 },
        { t: 'Tocar el nombre abre su ficha con todos sus datos, documentos e historia.', en: 'fila1', clic: true }
      ] },
      { k: 'buscar', t: '2 · Buscar y filtrar', e0: { arriba: arriba(), et: 'Panificadora La Espiga, S. A.', h3: 'Empleados', area: lista() }, tomas: [
        { t: 'El buscador encuentra por nombre, código, DPI, NIT, afiliación al IGSS, puesto, departamento o teléfono.', en: 'buscar', ms: 5000 },
        { t: '«Activos», «De baja» y «Todos»: los de baja no se borran, solo salen aparte.', en: 'deBaja', clic: true, luego: { area: lista({ baja: true }) } },
        { t: 'Quien volvió a trabajar después de salir lleva la marca «Reingreso» junto a su código.', en: 'fila1', ms: 4400 },
        { t: 'Con varios departamentos, también se filtra por departamento.', en: 'depto' },
        { t: 'Al lado se ve cuántas personas coinciden con lo que se buscó.', en: 'cuenta' }
      ] },
      { k: 'varios', t: '3 · Varios a la vez', e0: { arriba: arriba(), et: 'Panificadora La Espiga, S. A.', h3: 'Empleados', area: lista() }, tomas: [
        { t: '«Marcar todos» marca a los que se ven; también se marcan uno por uno con su casilla.', en: 'marcar', clic: true, luego: { area: lista({ marcados: [3, 4, 5] }) } },
        { t: '«Excel» baja solo a los marcados.', en: 'mExcel' },
        { t: '«Cambiar departamento» les pone el mismo departamento a todos los marcados.', en: 'mDepto', clic: true, luego: { hoja: hojaDepto() } },
        { t: 'El cambio queda en la historia de cada persona.', en: 'campoDepto' },
        { t: '«Cambiar a los marcados» lo aplica a todos de una vez. «Cambiar centro de costo» funciona igual.', en: 'cambiarM', clic: true, luego: { hoja: null, arriba: arriba(ok('Listo: 3 personas quedaron en Logística.')), area: lista() } }
      ] },
      { k: 'agregar', t: '4 · Agregar y bajar', e0: { arriba: arriba(), et: 'Panificadora La Espiga, S. A.', h3: 'Empleados', area: lista() }, tomas: [
        { t: '«Nuevo empleado» pide lo básico; lo demás se completa en su ficha.', en: 'nuevo' },
        { t: '«Importar Excel» trae a muchas personas de una vez con la plantilla.', en: 'importar', clic: true, luego: { hoja: hojaImportar(false), hojaAncha: true } },
        { t: 'Primero se baja la plantilla y se llena una fila por persona. Después se elige el archivo.', en: 'pPlantilla', ms: 4400 },
        { t: 'Antes de guardar muestra qué pasa con cada fila: nuevos, los que ya están y los que hay que revisar. Nunca se duplica.', en: 'archivo', clic: true, luego: { hoja: hojaImportar(true), hojaAncha: true }, ms: 5400 },
        { t: '«Importar» guarda las filas listas. Arriba, «Excel» baja la lista tal como se ve.', en: 'importarOk', clic: true, luego: { hoja: null } }
      ] }
    ],
    pasos: [
      { t: 'Cada persona sale en su renglón. <b>Toque el nombre</b> para abrir su ficha.', ir: { ruta: '#/e/{eid}/empleados', foco: '.rh-empleado-abrir' }, irTxt: 'Ir a la lista' },
      { t: 'Use el <b>buscador</b> por nombre, código, DPI, puesto o teléfono.', ir: { ruta: '#/e/{eid}/empleados', foco: '#buscarEmpleados' }, irTxt: 'Ir al buscador' },
      { t: '<b>«Activos»</b>, <b>«De baja»</b> y <b>«Todos»</b> cambian a quiénes se ven; también se filtra por departamento.', ir: { ruta: '#/e/{eid}/empleados', foco: '.rh-filtros' }, irTxt: 'Ir a los filtros' },
      { t: 'Para varios a la vez, márquelos y use <b>«Excel»</b>, <b>«Cambiar departamento»</b> o <b>«Cambiar centro de costo»</b>.', ir: { ruta: '#/e/{eid}/empleados', foco: '.rh-masa' }, irTxt: 'Ir a marcar' },
      { t: '<b>«Nuevo empleado»</b> agrega a una persona; <b>«Importar Excel»</b> trae a varias con la plantilla.', ir: { ruta: '#/e/{eid}/empleados', foco: '#importarExcel' }, irTxt: 'Ir a «Importar Excel»' },
      { t: '<b>«Excel»</b> baja la lista tal como se ve, con el filtro que tenga puesto.', ir: { ruta: '#/e/{eid}/empleados', foco: '#exportarExcel' }, irTxt: 'Ir a «Excel»' }
    ]
  };
});
