Guia.registrar('inicio', ({ btn, chip, cif, cifs, fila, tabla, d, hoja, campo, botones, ok, suave, h4 }) => {
  const dg = g => g ? ` data-g="${g}"` : '';
  const dos = (a, b) => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${a}${b}</div>`;
  const bloque = (t, cuerpo, g) => `<div${dg(g)}>${h4(t)}<div style="margin-top:4px">${cuerpo}</div></div>`;
  const persona = (n, sub) => `<b>${n}</b><br><small>${sub}</small>`;
  const resumen = () => `<div style="display:grid;grid-template-columns:1fr 170px;gap:16px;align-items:center;margin-bottom:12px">
      <div data-g="resumen"><p style="margin:0 0 10px;font-size:13px">Panificadora La Espiga, S. A. tiene <b>11 empleados activos</b> y <b>3 cosas vencen</b> en los próximos 60 días.</p>${botones([btn('Nuevo empleado', 'nuevo', true), btn('Ver empleados', 'ver')])}</div>
      ${cif('Perfiles completos', '86%', 'en promedio', 'anillo')}</div>
    ${cifs([cif('Empleados activos', '11', '1 de baja', 'kActivos'), cif('Perfiles por completar', '3', '8 de 11 ya completos', 'kPerfiles'), cif('Vence en 60 días', '2', 'documentos · 1 ya vencido', 'kVence'), cif('Contratos por terminar', '1', 'a plazo o por obra', 'kContratos')], 'kpis')}`;
  const cola = bloque('En cola', tabla(['Qué espera', d('')], [
    fila(['<b>2</b> · Vacaciones y permisos por aprobar', d('Abrir ›')], 'cola1'),
    fila(['<b>1</b> · Constancia pedida en el portal', d('Abrir ›')]),
    fila(['<b>1</b> · Liquidación sin aprobar', d('Abrir ›')])
  ]), 'cola');
  const perfiles = bloque('Perfiles por completar', tabla(['Persona', d('Perfil')], [
    fila([persona('Kevin Josué López Sicán', 'NIT · Afiliación al IGSS · Código de ocupación (IGSS) y 1 más'), d(chip('64%', 'ambar'))], 'perfil1'),
    fila([persona('Gloria Esperanza Tuyuc Mendoza', 'NIT · Afiliación al IGSS · Código de ocupación (IGSS)'), d(chip('88%', 'ambar'))]),
    fila([persona('Andrea Paola Hernández Gómez', 'Documento: Contrato de trabajo'), d(chip('96%', 'verde'))])
  ]), 'perfiles');
  const vence = bloque('Por vencer', tabla(['Persona', d('Cuándo')], [
    fila([persona('Edwin Alberto Son Quiché', 'Antecedentes penales · 01/12/2026'), d(chip('Venció hace 9 días', 'rojo'))], 'vence1'),
    fila([persona('María José García Velásquez', 'Tarjeta de salud · 20/12/2026'), d(chip('En 10 días', 'ambar'))]),
    fila([persona('Kevin Josué López Sicán', 'Fin del contrato · 02/02/2027'), d(chip('En 54 días'))])
  ]), 'vence');
  const fechas = hecho => bloque('Cumpleaños y aniversarios', `${suave('De la semana pasada a los próximos 30 días.')}${tabla(['Persona', 'Cuándo', d('')], [
    fila([persona('Kevin Josué López Sicán', 'Cumpleaños · 12/12/2026'), chip('En 2 días', 'ambar'), d(btn(hecho ? 'Felicitado' : 'Felicitar', 'felicitar'))], 'fecha1'),
    fila([persona('Andrea Paola Hernández Gómez', 'Cumpleaños · 28/12/2026'), chip('En 18 días', 'ambar'), d(btn('Felicitar'))]),
    fila([persona('Edwin Alberto Son Quiché', '4 años en la empresa · 07/12/2026'), chip('Hace 3 días'), d(btn('Felicitado'))])
  ])}`, 'fechas');
  const op = (t, s, hecho, g) => `<div class="gv-cif"${dg(g)}><b style="font-size:13px">${t}</b>${hecho ? ` ${chip('Hecho', 'verde')}` : ''}<small>${s}</small></div>`;
  const hojaFelicitar = hecho => hoja('Felicitar a Kevin', `<p class="gv-suave">Cumpleaños · 12/12/2026 · en 2 días</p>
    ${campo('Mensaje', '¡Feliz cumpleaños, Kevin! De parte de todos en La Espiga, le deseamos un día muy bonito junto a los suyos. Gracias por ser parte del equipo.', 'mensaje')}
    ${suave('Puede cambiarlo antes de mandarlo. Nada se manda solo.')}
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="canales">${op('WhatsApp', 'Abre WhatsApp con 5512 3478 y el mensaje listo', hecho, 'oWhats')}${op('Correo', 'No tiene correo en su ficha')}${op('Aviso en su portal', 'Le sale desde el 12/12/2026, por una semana')}${op('Tarjeta para imprimir', 'Con la marca de la empresa, para imprimir o guardar en PDF')}</div>`, botones([btn('Cerrar', 'cerrar')]));
  const hojaNuevo = () => hoja('Nuevo empleado', `<p class="gv-suave">Lo básico para empezar. Lo demás se completa en su ficha.</p>
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="camposNuevo">${campo('Primer nombre', 'Wendy')}${campo('Otros nombres', 'Carolina')}${campo('Primer apellido', 'Ajanel')}${campo('Segundo apellido', 'Sic')}${campo('DPI', '2987 45612 0108', 'dpi')}${campo('Fecha de ingreso', '10/12/2026')}${campo('Departamento', 'Ventas')}${campo('Puesto', 'Vendedora de mostrador')}${campo('Tipo de contrato', 'Por tiempo indefinido')}${campo('Salario mensual', 'Q 4,100.00')}</div>`, botones([btn('Cancelar'), btn('Guardar y abrir la ficha', 'guardarNuevo', true)]));
  const e0 = { et: 'Jueves, 10 de diciembre de 2026', h3: 'Buenos días, Marco', area: resumen() };
  return {
    titulo: 'Cómo se trabaja Inicio', pantalla: { titulo: 'Inicio', menu: 0 },
    para: 'Lo primero que se ve al entrar a una empresa: cuántas personas hay, qué espera respuesta, qué vence pronto y a quién felicitar.',
    caps: [
      { k: 'resumen', t: '1 · Lo de hoy', e0, tomas: [
        { t: 'El saludo dice cuántos empleados activos tiene la empresa y cuántas cosas vencen en los próximos 60 días.', en: 'resumen', ms: 4800 },
        { t: 'El anillo es el promedio de perfiles completos: datos personales, IGSS, trabajo, salario y los documentos mínimos.', en: 'anillo', ms: 4800 },
        { t: 'Cuatro cifras: empleados activos, perfiles por completar, documentos que vencen en 60 días y contratos por terminar.', en: 'kpis', ms: 5200 },
        { t: '«Vence en 60 días» cuenta los documentos con fecha de vencimiento y dice cuántos ya vencieron.', en: 'kVence' }
      ] },
      { k: 'espera', t: '2 · Lo que espera', e0: { area: `${dos(cola, perfiles)}<div style="margin-top:10px">${vence}</div>` }, tomas: [
        { t: '«En cola» junta lo que espera su respuesta: vacaciones y permisos, constancias del portal, liquidaciones y lo del asistente.', en: 'cola', ms: 5200 },
        { t: 'Cada renglón abre la pantalla donde se atiende, sin buscarla en el menú.', en: 'cola1', clic: true },
        { t: '«Perfiles por completar» muestra a quién le falta más y qué le falta. Toque a la persona para abrir su ficha.', en: 'perfil1', ms: 4800 },
        { t: '«Por vencer»: documentos y contratos a plazo que vencen en 60 días, del más urgente al menos urgente.', en: 'vence', ms: 4800 }
      ] },
      { k: 'felicitar', t: '3 · Cumpleaños y aniversarios', e0: { area: fechas(false) }, tomas: [
        { t: 'Los cumpleaños y aniversarios de la semana pasada a los próximos 30 días, con cuántos días faltan.', en: 'fechas', ms: 4600 },
        { t: '«Felicitar» abre el mensaje listo para mandarlo.', en: 'felicitar', clic: true, luego: { hoja: hojaFelicitar(false) } },
        { t: 'El mensaje se puede cambiar antes de mandarlo. Nada se manda solo.', en: 'mensaje' },
        { t: 'Se manda por WhatsApp, correo, aviso en su portal o una tarjeta para imprimir. Cada forma usada queda marcada «Hecho».', en: 'oWhats', clic: true, luego: { hoja: hojaFelicitar(true) }, ms: 5200 },
        { t: '«Cerrar» y la fila queda como «Felicitado».', en: 'cerrar', clic: true, luego: { hoja: null, area: fechas(true) } }
      ] },
      { k: 'nuevo', t: '4 · Agregar a alguien', e0, tomas: [
        { t: '«Ver empleados» abre la lista completa del expediente.', en: 'ver' },
        { t: '«Nuevo empleado» pide solo lo básico para empezar.', en: 'nuevo', clic: true, luego: { hoja: hojaNuevo(), hojaAncha: true } },
        { t: 'Si el DPI es de alguien que ya trabajó aquí, pregunta si se registra su reingreso en su misma ficha, con su historia y su código.', en: 'dpi', ms: 5200 },
        { t: '«Guardar y abrir la ficha» le da su código y abre su ficha para completar lo demás.', en: 'guardarNuevo', clic: true, luego: { hoja: null, arriba: ok('Wendy Carolina Ajanel Sic quedó en el expediente como EMP-013.') } }
      ] }
    ],
    pasos: [
      { t: 'Arriba, el saludo con los <b>empleados activos</b> y lo que <b>vence</b> en 60 días, y cuatro cifras del día.', ir: { ruta: '#/e/{eid}/inicio', foco: '.m-kpis' }, irTxt: 'Ir a las cifras' },
      { t: '<b>«En cola»</b>: lo que espera su respuesta. Cada renglón abre la pantalla donde se atiende.', ir: { ruta: '#/e/{eid}/inicio', foco: '.rh-cola' }, irTxt: 'Ir a «En cola»' },
      { t: '<b>«Perfiles por completar»</b> y <b>«Por vencer»</b>: toque a la persona para abrir su ficha.', ir: { ruta: '#/e/{eid}/inicio', foco: '.rh-inicio-rejilla' }, irTxt: 'Ir a las listas' },
      { t: 'En <b>«Cumpleaños y aniversarios»</b>, <b>«Felicitar»</b> abre el mensaje listo para WhatsApp, correo, su portal o una tarjeta.', ir: { ruta: '#/e/{eid}/inicio', foco: '.rh-fechas' }, irTxt: 'Ir a los cumpleaños' },
      { t: 'Para agregar a una persona, <b>«Nuevo empleado»</b>: lo básico y luego se completa su ficha.', ir: { ruta: '#/e/{eid}/inicio', foco: '#nuevoEmpleado' }, irTxt: 'Ir a «Nuevo empleado»' }
    ]
  };
});
