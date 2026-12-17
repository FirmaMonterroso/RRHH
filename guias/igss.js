Guia.registrar('igss', ({ svg, IC, btn, chip, chips, cif, d, hoja, campo, botones, ok, ojo, suave }) => {
  const fl = (cols, t, g) => `<div class="gv-fila" style="grid-template-columns:${t}"${g ? ` data-g="${g}"` : ''}>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  const COL = '2.4fr 1.3fr 1fr';
  const GENTE = [
    ['Trabajadora Ejemplo 1', '198765432', '7512', 'Mes completo', 'Q 4,200.00'],
    ['Trabajador Ejemplo 2', '201456789', '8322', 'Mes completo', 'Q 3,942.50'],
    ['Trabajador Ejemplo 3', '187654321', '7512', 'Mes completo', 'Q 3,900.00'],
    ['Trabajadora Ejemplo 4', '176543210', '1221', 'Mes completo', 'Q 12,000.00'],
    ['Trabajadora Ejemplo 5', '204567891', '4211', 'Mes completo', 'Q 3,600.00'],
    ['Trabajador Ejemplo 6', '193456782', '1232', 'Mes completo', 'Q 6,500.00'],
    ['Trabajadora Ejemplo 7', '209876543', '', 'Mes completo', 'Q 4,200.00']
  ];
  const TXT = '2.2.0|10/12/2026|284519|11|2026|Panificadora La Espiga|48219371|gerencia@laespiga.demo|0\n[centros]\n1|Panificadora La Espiga|4a. calle 5-20|1|77654321||Administrador Ejemplo|gerencia@laespiga.demo|9|1|1071|\n[empleados]\n1|198765432|Trabajadora||Ejemplo|1||4200|||1|56473829|7512|P||1||TC||\n…\n[juramento]\nBAJO MI EXCLUSIVA Y ABSOLUTA RESPONSABILIDAD, DECLARO…\n[finplanilla]';
  const vista = op => {
    const o = op || {}, lleno = !!o.lleno;
    const filas = GENTE.map(([n, af, oc, mov, sal], i) => fl([`<b>${n}</b><br><small>Afiliación ${af} · ocupación ${oc || (lleno ? '5220' : '—')}</small>`, mov, d(`<b>${sal}</b>`)], COL, i === 0 ? 'fila1' : ''));
    const err = lleno ? '' : `<div class="gv-aviso" data-g="errores" style="background:var(--peligro-fondo);color:var(--peligro)">${svg(IC.alerta)} <span>Un error · el IGSS puede rechazar el archivo. Trabajadora Ejemplo 7: falta el código de ocupación del IGSS (4 números).</span>${btn('Llenar', 'llenar')}</div>`;
    const ver = `<div class="gv-barra-t" data-g="vertxt"><span>${o.txt ? '▾' : '▸'} Ver el archivo · IGSS Panificadora La Espiga Nov26.txt</span></div>${o.txt ? `<div class="gv-barra-t"><span>Codificación del archivo:</span>${chips([chip('ANSI', 'on', 'ansi'), chip('UTF-8')])}</div><pre style="margin:0;padding:8px;border-radius:6px;background:var(--bg3);font-size:9.5px;white-space:pre-wrap">${TXT}</pre>` : ''}`;
    return `<div class="gv-barra-t"><span data-g="mes">‹ <b>Noviembre 2026</b> ›</span>${botones([btn('Bajar el .txt', 'bajar', true), btn('Copiar', 'copiar')])}</div>
      <div class="gv-cifs" data-g="cifras" style="grid-template-columns:repeat(5,1fr)">${cif('Personas', '7', 'cotizan este mes')}${cif('Salarios', 'Q 38,342.50', 'base del IGSS')}${cif('Cuota laboral', 'Q 1,851.94', '4.83 %')}${cif('Patronal, IRTRA e INTECAP', 'Q 4,858.00', '10.67 % + 1 % + 1 %')}${cif('Total al IGSS', 'Q 6,709.94', 'a pagar del mes')}</div>
      ${o.txt ? '' : err + ojo('Un aviso · no detienen el archivo. La planilla de noviembre 2026 no está cerrada: los salarios pueden cambiar.', 'avisos')}
      ${o.txt ? ver : `<div class="gv-tabla" data-g="lista">${fl(['<b>Persona</b>', '<b>Movimiento</b>', '<b>Salario</b>'], COL)}${filas.slice(0, 5).join('')}</div>${ver}`}`;
  };
  const hojaLlenar = hoja('Editar · Trabajadora Ejemplo 7', `${suave('IGSS. Cada cambio queda en su historia.')}
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)">${campo('Afiliación al IGSS', '209876543')}${campo('Tipo de salario (IGSS)', '1 · Salario base mensual')}${campo('Código de ocupación (IGSS)', '5220 · CIUO-88 del IGSS; va en el archivo del mes', 'ocupacion')}${campo('Tiempo de contrato (IGSS)', 'Tiempo completo')}</div>
    ${campo('Cotiza al IGSS', 'Sí · se le descuenta el 4.83 %')}`, botones([btn('Cancelar'), btn('Guardar', 'guardar', true)]));
  return {
    titulo: 'Cómo se trabaja IGSS del mes', pantalla: { titulo: 'IGSS del mes', menu: 7, mes: 'Noviembre 2026', herm: [['IGSS del mes', 'ISR', 'Libro de salarios', 'Informe del Empleador'], 0] },
    para: 'El archivo .txt de la planilla electrónica del IGSS, armado con la planilla del mes: quién cotiza, con qué salario y sus altas, bajas, suspensiones y licencias.',
    caps: [
      { k: 'mes', t: '1 · Lo que se paga al IGSS', e0: { area: vista() }, tomas: [
        { t: 'Se elige el mes con las flechas. El archivo sale de la planilla de ese mes.', en: 'mes' },
        { t: 'Las cifras: cuántas personas cotizan, la base del IGSS, la cuota laboral, la patronal con IRTRA e INTECAP y el total a pagar del mes.', en: 'cifras', ms: 5200 },
        { t: 'Cada renglón es una persona: su afiliación, su ocupación, el movimiento del mes (alta, baja, suspensión o licencia) y su salario.', en: 'lista', ms: 5200 },
        { t: 'Tocar el renglón abre sus datos del IGSS para corregirlos.', en: 'fila1' }
      ] },
      { k: 'revisar', t: '2 · Errores y avisos', e0: { area: vista() }, tomas: [
        { t: 'En rojo, los errores: lo que el IGSS puede rechazar, como una afiliación o un código de ocupación que falta.', en: 'errores', ms: 4800 },
        { t: '«Llenar» abre justo los datos que faltan, sin salir de la pantalla.', en: 'llenar', clic: true, luego: { hoja: hojaLlenar, hojaAncha: true } },
        { t: 'Se escribe el código de ocupación de 4 números y se guarda.', en: 'ocupacion' },
        { t: '«Guardar» y el error desaparece de la lista.', en: 'guardar', clic: true, luego: { hoja: null, area: vista({ lleno: true }), arriba: ok('Guardado.') } },
        { t: 'Los avisos no detienen el archivo: dicen, por ejemplo, que la planilla del mes todavía no está cerrada.', en: 'avisos', ms: 4600 }
      ] },
      { k: 'archivo', t: '3 · Bajar el archivo', e0: { area: vista({ lleno: true }) }, tomas: [
        { t: '«Ver el archivo» muestra el texto tal como se baja.', en: 'vertxt', clic: true, luego: { area: vista({ lleno: true, txt: true }) } },
        { t: 'La codificación va en ANSI, como la plantilla del IGSS. UTF-8 solo si el IGSS lo pide así.', en: 'ansi', ms: 4600 },
        { t: '«Copiar» copia el texto del archivo.', en: 'copiar' },
        { t: '«Bajar el .txt» baja el archivo para subirlo a la planilla electrónica del IGSS. Si quedan errores, antes pregunta si se baja igual.', en: 'bajar', clic: true, luego: { arriba: ok('Archivo bajado: IGSS Panificadora La Espiga Nov26.txt') }, ms: 5200 }
      ] }
    ],
    pasos: [
      { t: 'Elige el <b>mes</b> con las flechas. El archivo sale de la planilla de ese mes.', ir: { ruta: '#/e/{eid}/igss', foco: '.rh-barra-planilla' }, irTxt: 'Ir al mes' },
      { t: 'Revisa los <b>errores</b> (lo que el IGSS puede rechazar) y usa <b>«Llenar»</b> para completar lo que falta.' },
      { t: 'Para corregir los datos del IGSS de una persona, toca su <b>renglón</b>.', ir: { ruta: '#/e/{eid}/igss', foco: '[data-ig-fila]' }, irTxt: 'Ir a la lista' },
      { t: 'Abre <b>«Ver el archivo»</b> para revisar el texto. La codificación va en <b>ANSI</b>, salvo que el IGSS pida UTF-8.', ir: { ruta: '#/e/{eid}/igss', foco: '#igVerTxt' }, irTxt: 'Ir al archivo' },
      { t: 'Toca <b>«Bajar el .txt»</b> y súbelo a la planilla electrónica del IGSS.', ir: { ruta: '#/e/{eid}/igss', foco: '#igBajar' }, irTxt: 'Ir a «Bajar el .txt»' }
    ]
  };
});
