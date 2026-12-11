Guia.registrar('documentos', ({ btn, chip, fila, tabla, cajita, hoja, campo, botones, ok, ojo, suave, h4, pestanas }) => {
  const tabs = on => pestanas([['Hacer', 'tHacer'], ['Hechos · 3', 'tHechos'], ['Carnés', 'tCarnes'], ['Plantillas', 'tPlantillas']], on, 'pestanas');
  const GENTE = [
    ['Ana Lucía Morales Pérez', 'EMP-001 · Gerente general'],
    ['Byron Estuardo Chávez Ajú', 'EMP-005 · Ayudante de panadería'],
    ['José Manuel Xicará Tum', 'EMP-004 · Maestro panadero'],
    ['Kevin Josué López Sicán', 'EMP-006 · Ayudante de panadería'],
    ['María José García Velásquez', 'EMP-007 · Vendedora de mostrador']
  ];
  const listaGente = () => `${suave('Elige a la persona y después el documento.')}${tabla(['Persona', 'Código · puesto', ''], GENTE.map(([n, s], i) => fila([`<b>${n}</b>`, s, btn('›', i === 1 ? 'byron' : '')], i === 1 ? 'filaByron' : '')), 'gente')}`;
  const elegir = hoja('Hacer documento · Byron Estuardo Chávez Ajú', `${h4('Contratos')}${botones([btn('Contrato de trabajo')])}${h4('Constancias')}${botones([btn('Constancia de trabajo', 'constancia'), btn('Constancia de ingresos')])}${h4('Cartas')}${botones([btn('Carta al IGSS'), btn('Carta al IRTRA')])}${h4('Del día a día')}${botones([btn('Amonestación'), btn('Carta de aumento'), btn('Solicitud de vacaciones'), btn('Carta libre')])}${suave('El carné se hace desde Documentos › Carnés, con varias personas a la vez.')}`, botones([btn('Cerrar')]));
  const armar = listo => hoja('Constancia de trabajo · Byron Estuardo Chávez Ajú', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      <div>${listo ? ok('Listo para firmar', 'estado') : ojo('Falta un dato: <b>Afiliación al IGSS</b>. Tócalo para abrir la ficha.', 'estado')}${campo('Texto del documento', 'Por este medio hacemos constar que <b>Byron Estuardo Chávez Ajú</b>, con DPI número 2541 87963 0101, labora en Panificadora La Espiga, S. A. desde el 1 de marzo de 2023…', 'texto')}${suave('Se arma solo con la ficha; lo que cambies aquí vale solo para este documento.')}</div>
      <div data-g="vista" style="padding:10px;border:1px solid var(--border);border-radius:8px;font-size:11px"><b>Panificadora La Espiga, S. A.</b><br><small>12 avenida 4-25, zona 1, Mixco</small><p style="text-align:center;font-weight:700;margin:10px 0">CONSTANCIA DE TRABAJO</p><p>Por este medio hacemos constar que <b>Byron Estuardo Chávez Ajú</b> labora en la empresa en el puesto de Ayudante de panadería…</p><p style="text-align:center;margin-top:18px">______________________<br>Ana Lucía Morales Pérez</p></div></div>`, botones([btn('Cancelar'), btn('Imprimir y guardar', 'imprimir', true)]));
  const HECHOS = [
    ['Constancia de trabajo · No. 0003-2026', 'Byron Estuardo Chávez Ajú · 10/12/2026 · Marco Pineda'],
    ['Contrato de trabajo · No. 0002-2026', 'Kevin Josué López Sicán · 03/08/2026 · Marco Pineda'],
    ['Carta al IRTRA · No. 0001-2026', 'Andrea Paola Hernández Gómez · 02/06/2026 · Marco Pineda']
  ];
  const listaHechos = tabla(['Documento y número', 'Persona · fecha · quién lo hizo', ''], HECHOS.map(([t, s], i) => fila([`<b>${t}</b>`, s, btn('Ver', i === 0 ? 'verHecho' : '')])), 'hechos');
  const verHecho = hoja('Constancia de trabajo · No. 0003-2026', `<div data-g="copia" style="padding:12px;border:1px solid var(--border);border-radius:8px;font-size:11px"><b>Panificadora La Espiga, S. A.</b><span style="float:right">No. 0003-2026</span><p style="text-align:center;font-weight:700;margin:10px 0">CONSTANCIA DE TRABAJO</p><p>Por este medio hacemos constar que <b>Byron Estuardo Chávez Ajú</b> labora en la empresa desde el 1 de marzo de 2023…</p></div>${suave('Es la copia que quedó en su expediente, con su número y el sello de la empresa.')}`, botones([btn('Imprimir', 'reimprimir'), btn('Cerrar', '', true)]));
  const CARNES = [['Ana Lucía Morales Pérez', 'EMP-001 · Gerente general', true], ['José Manuel Xicará Tum', 'EMP-004 · Maestro panadero', true], ['Byron Estuardo Chávez Ajú', 'EMP-005 · Ayudante de panadería', false], ['Kevin Josué López Sicán', 'EMP-006 · Ayudante de panadería', false]];
  const listaCarnes = marcadas => `<div class="gv-arch" data-g="marcarC">${cajita(marcadas)}<span>${marcadas ? '11 marcadas' : 'Marcar todas'}</span><span>${btn('Imprimir carnés', 'imprimirC', true)}</span></div>
    ${suave('Tamaño tarjeta (8.6 × 5.4 cm). Si la persona tiene un documento «Fotografía», sale su foto.')}
    ${tabla(['', 'Persona', 'Foto'], CARNES.map(([n, s, f], i) => fila([cajita(marcadas), `<b>${n}</b><br><small>${s}</small>`, chip(f ? 'Con foto' : 'Sin foto', f ? 'verde' : 'ambar', i === 2 ? 'sinFoto' : '')])), 'carnes')}`;
  const PLANT = [
    ['Constancia de trabajo', 'Versión de la empresa (copia de la de la firma) · firma solo la empresa', 'propia'],
    ['Contrato de trabajo', 'Firma el trabajador y la empresa', 'base'],
    ['Constancia de ingresos', 'Firma solo la empresa', 'base'],
    ['Amonestación', 'Firma el trabajador y la empresa', 'base']
  ];
  const listaPlant = tabla(['Plantilla', 'De quién es · quién firma', ''], PLANT.map(([n, s, k], i) => fila([`<b>${n}</b>`, s, botones(k === 'propia' ? [btn('Ver'), btn('✎', 'lapizP'), btn('Quitar', 'quitarP')] : [btn('Ver', i === 1 ? 'verP' : ''), btn('Copiar y cambiar', i === 1 ? 'copiarP' : '')])])), 'plantillas');
  const editor = hoja('Copiar y cambiar · Contrato de trabajo', `<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:14px">
      <div>${campo('Nombre', 'Contrato de trabajo')}${campo('Quién firma', 'El trabajador y la empresa')}${campo('Texto', 'Nosotros: <b>{representante}</b>, en mi calidad de {cargo_representante} de <b>{empresa}</b>… y <b>{nombre}</b>, con DPI {dpi}…', 'textoP')}</div>
      <div data-g="datosSolos">${h4('Datos que se llenan solos')}${botones([chip('Nombre completo'), chip('DPI'), chip('Puesto'), chip('Fecha de ingreso'), chip('Salario'), chip('Salario en letras'), chip('Razón social'), chip('Número patronal')])}${suave('Cualquier otro {nombre_de_dato} se pregunta al hacer el documento.')}</div></div>`, botones([btn('Cancelar'), btn('Guardar', 'guardarP', true)]));
  const pie = 'Contratos, constancias, cartas y carnés que se llenan con la ficha. Cada documento lleva número y sello.';
  return {
    titulo: 'Cómo se trabaja Documentos', pantalla: { titulo: 'Documentos', menu: 2 },
    para: 'Contratos, constancias, cartas y carnés que se llenan solos con la ficha de cada persona; cada uno lleva número y sello, y queda una copia en su expediente.',
    caps: [
      { k: 'hacer', t: '1 · Hacer un documento', e0: { arriba: tabs(0), et: pie, h3: 'Hacer', area: listaGente() }, tomas: [
        { t: 'En «Hacer» sale todo el personal. Primero se elige a la persona y después el documento.', en: 'gente', ms: 4400 },
        { t: 'Al tocar a la persona salen las plantillas por grupo: contratos, constancias, cartas y las del día a día.', en: 'filaByron', clic: true, luego: { hoja: elegir, hojaAncha: true }, ms: 4600 },
        { t: 'Se elige el documento; por ejemplo, la constancia de trabajo.', en: 'constancia', clic: true, luego: { hoja: armar(false), hojaAncha: true } },
        { t: 'A la derecha se ve como sale en papel. Si falta un dato de la ficha, sale arriba y se llena desde aquí mismo.', en: 'estado', ms: 5200, luego: { hoja: armar(true), hojaAncha: true } },
        { t: 'Con el dato completo dice «Listo para firmar». El texto se puede cambiar solo para este documento.', en: 'texto', ms: 4800 },
        { t: '«Imprimir y guardar» le da número, guarda una copia en su expediente y lo imprime.', en: 'imprimir', clic: true, luego: { hoja: null, arriba: tabs(0) + ok('Constancia de trabajo No. 0003-2026 guardada en el expediente de Byron Estuardo Chávez Ajú.') }, ms: 4600 }
      ] },
      { k: 'hechos', t: '2 · Los ya hechos', e0: { arriba: tabs(0), et: pie, h3: 'Hacer', area: listaGente() }, tomas: [
        { t: '«Hechos» guarda todos los documentos con su número, del más nuevo al más viejo.', en: 'tHechos', clic: true, luego: { arriba: tabs(1), h3: 'Hechos', area: listaHechos } },
        { t: 'Cada renglón dice a quién es, la fecha y quién lo hizo.', en: 'hechos', ms: 4000 },
        { t: '«Ver» abre la copia guardada, tal como se imprimió.', en: 'verHecho', clic: true, luego: { hoja: verHecho, hojaAncha: false } },
        { t: 'Desde ahí se vuelve a imprimir cuando haga falta.', en: 'reimprimir', clic: true, luego: { hoja: null } }
      ] },
      { k: 'carnes', t: '3 · Carnés', e0: { arriba: tabs(2), et: pie, h3: 'Carnés', area: listaCarnes(false) }, tomas: [
        { t: '«Carnés» trae al personal activo para hacer sus carnés de varios a la vez.', en: 'carnes', ms: 4000 },
        { t: '«Con foto» o «Sin foto»: si no tiene el documento «Fotografía» en su ficha, el carné sale con sus iniciales.', en: 'sinFoto', ms: 5000 },
        { t: '«Marcar todas» marca a todo el personal; también se marcan uno por uno.', en: 'marcarC', clic: true, luego: { area: listaCarnes(true) } },
        { t: '«Imprimir carnés» saca diez por hoja carta, listos para recortar.', en: 'imprimirC', clic: true }
      ] },
      { k: 'plantillas', t: '4 · Plantillas', e0: { arriba: tabs(3), et: pie, h3: 'Plantillas', area: `${botones([btn('Plantilla nueva', 'nuevaP', true)])}${listaPlant}` }, tomas: [
        { t: 'Las plantillas de la firma están para todas las empresas. «Ver» muestra cómo salen en papel.', en: 'verP', ms: 4400 },
        { t: '«Copiar y cambiar» hace una versión de la empresa; esa reemplaza a la de la firma al hacer documentos.', en: 'copiarP', clic: true, luego: { hoja: editor, hojaAncha: true }, ms: 4800 },
        { t: 'Los datos de la derecha se ponen en el texto donde está el cursor y se llenan solos con la ficha.', en: 'datosSolos', ms: 5000 },
        { t: '«Guardar» deja la versión de la empresa lista para usarse.', en: 'guardarP', clic: true, luego: { hoja: null } },
        { t: 'La versión de la empresa se cambia con su lápiz; «Quitar» vuelve a usar la de la firma. Lo ya hecho no cambia.', en: 'lapizP', ms: 5000 },
        { t: '«Plantilla nueva» crea una plantilla de la empresa desde cero.', en: 'nuevaP' }
      ] }
    ],
    pasos: [
      { t: 'En <b>«Hacer»</b>, toca a la persona y elige el documento.', ir: { ruta: '#/e/{eid}/documentos', foco: '[data-dtab="hacer"]' }, irTxt: 'Ir a «Hacer»' },
      { t: 'Revisa la vista en papel. Si falta un dato de la ficha, tócalo para llenarlo; el texto se puede cambiar solo para ese documento.' },
      { t: '<b>«Imprimir y guardar»</b> le da número, lo imprime y deja la copia en su expediente.' },
      { t: 'Los documentos ya hechos están en <b>«Hechos»</b>; con el ojo se ven y se vuelven a imprimir.', ir: { ruta: '#/e/{eid}/documentos', foco: '[data-dtab="hechos"]' }, irTxt: 'Ir a «Hechos»' },
      { t: 'Para los carnés, entra a <b>«Carnés»</b>, marca a las personas y toca <b>«Imprimir carnés»</b>.', ir: { ruta: '#/e/{eid}/documentos', foco: '[data-dtab="carnes"]' }, irTxt: 'Ir a «Carnés»' },
      { t: 'En <b>«Plantillas»</b>, <b>«Copiar y cambiar»</b> hace la versión de la empresa; <b>«Plantilla nueva»</b> crea una desde cero.', ir: { ruta: '#/e/{eid}/documentos', foco: '[data-dtab="plantillas"]' }, irTxt: 'Ir a «Plantillas»' }
    ]
  };
});
