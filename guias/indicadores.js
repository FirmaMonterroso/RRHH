Guia.registrar('indicadores', ({ btn, chip, chips, cif, cifs, fila, tabla, d, botones, ok, suave, h4, barra }) => {
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const COSTO = [74, 74, 75, 75, 76, 76, 76, 78, 78, 78, 79, 80];
  const ANT = [70, 70, 71, 71, 72, 72, 72, 72, 73, 73, 73, 80];
  const graf = (g, punto) => `<div data-g="${g}" style="display:flex;align-items:flex-end;gap:6px;height:96px;padding:6px 4px;border-bottom:1px solid var(--border)">${MES.map((m, i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;height:100%;justify-content:flex-end"><div style="display:flex;align-items:flex-end;gap:2px;height:78px;width:100%;justify-content:center"><span style="width:6px;height:${ANT[i] - 10}px;border-radius:2px;background:var(--bg3)"></span>${COSTO[i] ? `<span${i === punto ? ' data-g="barra"' : ''} style="width:10px;height:${COSTO[i] - 10}px;border-radius:2px;background:${i === 11 ? 'color-mix(in srgb, var(--primary) 45%, var(--card))' : 'var(--primary)'}"></span>` : ''}</div><small style="font-size:9.5px;color:var(--text-muted)">${m}</small></div>`).join('')}</div>`;
  const barras = (l, g) => `<div data-g="${g}">${l.map(([t, v, w]) => `<div style="display:grid;grid-template-columns:110px 1fr 70px;gap:8px;align-items:center;font-size:11px;margin:4px 0"><span>${t}</span><span style="height:8px;border-radius:4px;background:var(--bg3)"><span style="display:block;height:8px;width:${w}%;border-radius:4px;background:var(--primary)"></span></span><span style="text-align:right">${v}</span></div>`).join('')}</div>`;
  const controles = (anio, tablaOn) => botones([btn('‹', 'anioAtras'), `<b style="align-self:center">${anio}</b>`, btn('›'), btn(tablaOn ? 'Ver gráficas' : 'Ver como tabla', 'verTabla'), btn('Excel', 'excel')], 'controles');
  const kpis = anio => cifs(anio === 2026 ? [
    cif('Plantilla hoy', '11', '11.2 en promedio · 11 al cierre de 2025', 'kPlantilla'),
    cif('Rotación', '8.9 %', '1 baja · 1 alta · +2.3 puntos vs. 2025', 'kRotacion'),
    cif('Antigüedad promedio', '7.0 años', 'de la plantilla', 'kAntig'),
    cif('Costo en lo que va del año', 'Q 849,475.20', '+Q 42,310.80 vs. 2025 (mismos meses)', 'kCosto')
  ] : [
    cif('Plantilla al cierre', '11', '10.6 en promedio'),
    cif('Rotación', '6.6 %', '1 baja · 2 altas'),
    cif('Antigüedad promedio', '6.6 años', 'de la plantilla'),
    cif('Costo del año', 'Q 868,120.40', 'de planillas cerradas')
  ], 'kpis');
  const graficas = () => `${kpis(2026)}${barra('<b>Costo de la planilla por mes</b>', `<span>${chip('2026 cerrada', 'on')} ${chip('2026 estimada con la ficha')} ${chip('2025', 'gris')}</span>`)}${graf('costoMes', 11)}${suave('Devengado más la cuota patronal del IGSS, IRTRA e INTECAP, como en la planilla.')}`;
  const otras = () => `${kpis(2026)}<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      <div data-g="rotacion">${h4('Plantilla, altas y bajas')}${tabla(['Bajas de 2026', 'Tipo · fecha'], [fila(['<b>Luis Fernando Cabrera Solís</b>', 'Renuncia · 30/09/2026'], 'baja')])}${suave('Cada mes dice cuántas personas había al cierre, con sus altas (+) y sus bajas (−).')}</div>
      <div>${h4('Costo por departamento')}${barras([['Administración', 'Q 384,258.60', 100], ['Producción', 'Q 182,489.00', 47], ['Ventas', 'Q 169,640.60', 44], ['Logística', 'Q 113,087.00', 29]], 'porDepto')}</div>
      <div>${h4('Género')}${barras([['Hombres', '6 · 54.5 %', 100], ['Mujeres', '5 · 45.5 %', 83]], 'genero')}</div>
      <div>${h4('Antigüedad')}${barras([['Menos de 1 año', '1 · 9.1 %', 25], ['De 1 a 3 años', '1 · 9.1 %', 25], ['De 3 a 5 años', '2 · 18.2 %', 50], ['De 5 a 10 años', '4 · 36.4 %', 100], ['10 años o más', '3 · 27.3 %', 75]], 'antig')}</div></div>`;
  const comoTabla = `${kpis(2026)}${h4('Costo de la planilla por mes')}${tabla(['Mes', '2026', '2025', 'Cómo salió'], [
    fila(['Septiembre', d('Q 78,120.40'), d('Q 73,410.20'), 'Planilla cerrada']),
    fila(['Octubre', d('Q 78,120.40'), d('Q 73,410.20'), 'Planilla cerrada']),
    fila(['Noviembre', d('Q 78,460.10'), d('Q 73,850.60'), 'Planilla cerrada']),
    fila(['Diciembre', d('Q 79,210.30'), d('Q 80,960.10'), 'Estimado'])
  ], 'tabla')}`;
  const sub = 'De enero a hoy (10/12/2026). Se compara con 2025.';
  return {
    titulo: 'Cómo se trabaja Indicadores', pantalla: { titulo: 'Indicadores', menu: 3 },
    para: 'Las cifras del año de la empresa: plantilla, rotación, antigüedad y costo de la planilla, comparadas con el año anterior, en gráficas o en tablas.',
    caps: [
      { k: 'cifras', t: '1 · Las cifras del año', e0: { arriba: controles(2026), et: sub, h3: 'Indicadores', area: graficas() }, tomas: [
        { t: 'Arriba, las cuatro cifras del año: plantilla, rotación, antigüedad promedio y costo de la planilla.', en: 'kpis', ms: 4800 },
        { t: '«Plantilla hoy» cuenta a las personas activas, con el promedio del año y las que había al cierre del año anterior.', en: 'kPlantilla', ms: 4800 },
        { t: '«Rotación» son las bajas del año entre la plantilla promedio de cada mes, y se compara con el año anterior.', en: 'kRotacion', ms: 5000 },
        { t: 'El costo suma lo que lleva el año y lo compara con los mismos meses del año anterior.', en: 'kCosto', ms: 4600 }
      ] },
      { k: 'graficas', t: '2 · Las gráficas', e0: { arriba: controles(2026), et: sub, h3: 'Indicadores', area: graficas() }, tomas: [
        { t: '«Costo de la planilla por mes»: las barras de este año, al lado de las del año anterior en gris.', en: 'costoMes', ms: 4800 },
        { t: 'Los meses con planilla cerrada salen llenos; los que no, se estiman con el salario de la ficha y salen más claros.', en: 'barra', ms: 5200 },
        { t: 'Al poner el cursor sobre una barra sale el detalle del mes: cuánto fue y cuánto fue el año anterior.', en: 'barra', ms: 4400, luego: { area: otras() } },
        { t: '«Plantilla, altas y bajas» lista a quienes salieron en el año; al tocar un nombre se abre su ficha.', en: 'baja', ms: 4800 },
        { t: 'Después, el costo por departamento y cómo se reparte la plantilla: por departamento, género, tipo de contrato y antigüedad.', en: 'porDepto', ms: 5200 }
      ] },
      { k: 'tabla', t: '3 · Otro año, tabla y Excel', e0: { arriba: controles(2026), et: sub, h3: 'Indicadores', area: graficas() }, tomas: [
        { t: 'Las flechas junto al año cambian de año. Este año va de enero a hoy; los anteriores, de enero a diciembre.', en: 'anioAtras', clic: true, luego: { arriba: controles(2025), et: 'Enero a diciembre de 2025. Se compara con 2024.', area: `${kpis(2025)}${suave('Las mismas gráficas, con los números de 2025.')}` } },
        { t: 'De vuelta en el año de hoy, «Ver como tabla» pone los mismos números en tablas.', en: 'verTabla', clic: true, e: { arriba: controles(2026), et: sub, area: graficas() }, luego: { arriba: controles(2026, true), area: comoTabla }, ms: 4400 },
        { t: 'En la tabla, la última columna dice si el mes salió de la planilla cerrada o si es estimado.', en: 'tabla', ms: 4400 },
        { t: '«Excel» baja los indicadores del año en hojas: resumen, por mes, costo por departamento, plantilla y bajas.', en: 'excel', clic: true, luego: { arriba: controles(2026, true) + ok('Indicadores La Espiga 2026.xlsx') }, ms: 5000 }
      ] }
    ],
    pasos: [
      { t: 'Arriba están las cifras del año: <b>plantilla</b>, <b>rotación</b>, <b>antigüedad promedio</b> y <b>costo de la planilla</b>, comparadas con el año anterior.', ir: { ruta: '#/e/{eid}/indicadores', foco: '.rh-kpis-ind' }, irTxt: 'Ir a las cifras' },
      { t: 'Abajo, las gráficas. Pon el cursor sobre una barra para ver el detalle; los meses sin planilla cerrada se estiman con la ficha.', ir: { ruta: '#/e/{eid}/indicadores', foco: '.rh-ind-rejilla' }, irTxt: 'Ir a las gráficas' },
      { t: 'En <b>«Plantilla, altas y bajas»</b>, toca un nombre para abrir su ficha.' },
      { t: 'Para ver otro año, usa las <b>flechas</b> junto al año.', ir: { ruta: '#/e/{eid}/indicadores', foco: '#anioAtras' }, irTxt: 'Ir al año' },
      { t: '<b>«Ver como tabla»</b> pone los mismos números en tablas.', ir: { ruta: '#/e/{eid}/indicadores', foco: '#verTabla' }, irTxt: 'Ir a «Ver como tabla»' },
      { t: '<b>«Excel»</b> baja los indicadores del año.', ir: { ruta: '#/e/{eid}/indicadores', foco: '#excelInd' }, irTxt: 'Ir a «Excel»' }
    ]
  };
});
