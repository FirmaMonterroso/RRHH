(() => {
  const D = window.RRHHDatos;
  const C = window.RRHH_CONFIG;
  const T = window.MonterrosoTema;
  const app = document.getElementById('app');
  const EN_ERP = /[?&]erp(=|&|$)/.test(location.search) && window.parent !== window;
  if (EN_ERP) document.documentElement.classList.add('rh-en-erp');
  if (EN_ERP) {
    const temaDelERP = () => {
      try {
        const p = window.parent.document.documentElement, r = document.documentElement;
        [...r.style].filter(k => k.startsWith('--') && !p.style.getPropertyValue(k)).forEach(k => r.style.removeProperty(k));
        [...p.style].filter(k => k.startsWith('--')).forEach(k => { const v = p.style.getPropertyValue(k); if (r.style.getPropertyValue(k) !== v) r.style.setProperty(k, v); });
        ['tema', 'modo', 'modoElegido', 'letra'].forEach(d => { if (p.dataset[d]) { if (r.dataset[d] !== p.dataset[d]) r.dataset[d] = p.dataset[d]; } else delete r.dataset[d]; });
        if (r.style.colorScheme !== p.style.colorScheme) r.style.colorScheme = p.style.colorScheme;
      } catch (e) { return; }
    };
    temaDelERP();
    document.addEventListener('monterroso:tema', temaDelERP);
    try { new MutationObserver(temaDelERP).observe(window.parent.document.documentElement, { attributes: true, attributeFilter: ['style', 'data-tema', 'data-modo', 'data-letra'] }); } catch (e) { temaDelERP(); }
  }
  const alERP = m => { if (!EN_ERP) return; try { window.parent.postMessage(Object.assign({ rrhh: true }, m), location.origin); } catch (e) { return; } };
  let empresasERP = null;
  const IGSS_CAT = new Promise(res => { if (window.RRHH_IGSS) { res(); return; } const sc = document.createElement('script'); sc.src = 'catalogos-igss.js'; sc.onload = sc.onerror = () => res(); document.head.appendChild(sc); });
  const igssMismo = (a, b) => { const x = String(a == null ? '' : a).trim(), y = String(b == null ? '' : b).trim(); return x !== '' && (x === y || (/^\d+$/.test(x) && /^\d+$/.test(y) && Number(x) === Number(y))); };
  function igssLista(cat, dep) {
    const K = window.RRHH_IGSS;
    if (!K) return [];
    if (cat === 'dep') return K.dep;
    if (cat === 'act') return K.act;
    const d = K.dep.find(x => igssMismo(x[0], dep));
    return d ? (K.mun[d[0]] || []) : [];
  }
  function igssTexto(cat, val, dep) {
    if (val == null || String(val).trim() === '') return '';
    const f = igssLista(cat, dep).find(x => igssMismo(x[0], val));
    return f ? `${f[0]} · ${f[1]}` : String(val);
  }
  const IGSS_SIN_DEP = 'Elija el departamento';
  const IGSS_PH = { dep: 'Código o nombre', mun: 'Código o nombre', act: 'Código o parte de la actividad' };
  function igssOpciones(cat, val, dep) {
    const lista = igssLista(cat, dep);
    const hay = lista.some(x => igssMismo(x[0], val));
    const otro = val != null && String(val).trim() !== '' && !hay ? `<option value="${esc(val)}" selected>${esc(val)} (no está en el catálogo del IGSS)</option>` : '';
    return `<option value="">—</option>${otro}${lista.map(x => `<option value="${esc(x[0])}" data-clave="${esc(x[0] + (/quezaltenango/i.test(x[1]) ? ' Quetzaltenango Xela' : ''))}"${igssMismo(x[0], val) ? ' selected' : ''}>${esc(x[0] + ' · ' + x[1])}</option>`).join('')}`;
  }
  document.addEventListener('change', ev => {
    const t = ev.target;
    if (!t || !t.matches || !t.matches('select[name="departamento_igss"]')) return;
    const raiz = t.closest('.rh-form') || document;
    const m = raiz.querySelector('select[name="municipio_igss"]');
    if (!m) return;
    const previo = m.value;
    const sigue = igssLista('mun', t.value).some(x => igssMismo(x[0], previo));
    m.disabled = !t.value;
    m.dataset.buscarPh = t.value ? IGSS_PH.mun : IGSS_SIN_DEP;
    m.title = t.value ? 'Municipios del departamento escogido' : 'Primero escoja el departamento';
    m.innerHTML = igssOpciones('mun', sigue ? previo : '', t.value);
    m.dispatchEvent(new Event('change'));
  });
  async function avisarERP() {
    if (!EN_ERP || !S.yo) return;
    if (!empresasERP) { try { empresasERP = (await D.listar('empresas')).sort((a, b) => ordenEmp(a, b)).map(e => ({ id: e.id, nombre: e.comercial || e.nombre || '', nit: e.nit || '' })); } catch (e) { empresasERP = []; } }
    alERP({ estado: true, ruta: location.hash, eid: S.eid || null, empresas: empresasERP, correo: S.yo.correo || '' });
  }

  const S = {
    yo: null, eid: null, emp: null, rol: null, cat: {}, empleados: [], periodos: [], docs: [], cambios: [], miembros: [], usuarios: [], empresas: [], conteos: {},
    filtro: { q: '', estado: 'activo', dep: '' }, marcados: new Set(), empMarc: new Set(), empEst: 'activa', catTab: 'departamentos', catQ: '', empQ: '', menuAbierto: false, verHistoria: false
  };

  const ICO = {
    recargar: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>',
    birrete: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
    personas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.5c2.2.6 3.5 2.6 3.5 5.5"/>',
    catalogo: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 9h10M7 13h10M7 17h6"/>',
    usuarios: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    empresa: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-5h6v5"/><path d="M9 10h.01M15 10h.01"/>',
    empresas: '<rect x="3" y="7" width="7" height="14" rx="1.5"/><rect x="14" y="3" width="7" height="18" rx="1.5"/><path d="M6 11h1M6 15h1M17 7h1M17 11h1M17 15h1"/>',
    salir: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>',
    lapiz: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    subir: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    excel: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/><path d="m9 12 5 6M14 12l-5 6"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
    candado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    abierto: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
    documento: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h6"/>',
    historia: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    baja: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
    alta: '<path d="M20 6 9 17l-5-5"/>',
    flecha: '<path d="m9 6 6 6-6 6"/>',
    atras: '<path d="m15 6-6 6 6 6"/>',
    luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    basura: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    bajar: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pastel: '<path d="M4 21h16"/><path d="M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7"/><path d="M12 12V8"/><path d="M12 5.5c.8 0 1.2-.7 1.2-1.3 0-.8-1.2-2.2-1.2-2.2s-1.2 1.4-1.2 2.2c0 .6.4 1.3 1.2 1.3Z"/>',
    aviso: '<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17h.01"/>',
    cambiar: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
    reiniciar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
  };
  const svg = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n] || ''}</svg>`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const Q = n => (n === '' || n == null || isNaN(Number(n))) ? '—' : 'Q ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const hoyISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const fecha = d => { if (!d) return '—'; if (String(d).length > 10 && String(d).includes('T')) { const x = new Date(d); if (!isNaN(x)) return `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`; } const p = String(d).slice(0, 10).split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : esc(d); };
  const fechaLarga = d => { const x = new Date(String(d).slice(0, 10) + 'T12:00:00'); return `${DIAS[x.getDay()]} ${x.getDate()} de ${MESES[x.getMonth()]} de ${x.getFullYear()}`; };
  const diasHasta = d => Math.round((new Date(String(d).slice(0, 10) + 'T12:00:00') - new Date(hoyISO() + 'T12:00:00')) / 864e5);
  const iniciales = n => String(n || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('');
  const nombreDe = e => `${e.nombres || ''} ${e.apellidos || ''}`.trim() || 'Sin nombre';
  function antiguedad(d) {
    if (!d) return '';
    const a = new Date(d + 'T12:00:00'), h = new Date(hoyISO() + 'T12:00:00');
    let m = (h.getFullYear() - a.getFullYear()) * 12 + h.getMonth() - a.getMonth();
    if (h.getDate() < a.getDate()) m -= 1;
    if (m < 1) return 'menos de un mes';
    const anos = Math.floor(m / 12), meses = m % 12;
    return [anos ? anos + (anos === 1 ? ' año' : ' años') : '', meses ? meses + (meses === 1 ? ' mes' : ' meses') : ''].filter(Boolean).join(' y ');
  }
  const isoMas = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const diasEntreISO = (a, z) => Math.max(0, Math.round((new Date(z + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5) + 1);
  function textoDias(d) {
    if (d < 31) return d + (d === 1 ? ' día' : ' días');
    const anos = Math.floor(d / 365), meses = Math.floor((d % 365) / 30.42);
    return [anos ? anos + (anos === 1 ? ' año' : ' años') : '', meses ? meses + (meses === 1 ? ' mes' : ' meses') : ''].filter(Boolean).join(' y ') || 'menos de un mes';
  }
  function periodosDerivados(e) {
    const ini = e.fecha_ingreso, rei = e.fecha_reingreso, fin = e.estado === 'baja' ? (e.fecha_baja || '') : '';
    if (!ini) return [];
    const out = [], corta = rei && rei > ini && (!fin || fin >= rei), cierraUlt = fin && (!rei || rei <= ini || fin >= rei);
    if (!fin || fin >= ini) out.push({ inicio: ini, fin: corta ? isoMas(rei, -1) : (fin || null), liquidado: false, motivo: !corta && fin ? e.tipo_baja || '' : '', nota: !corta && fin ? e.motivo_baja || '' : '' });
    if (rei && rei > ini) out.push({ inicio: rei, fin: cierraUlt ? fin : null, liquidado: false, motivo: cierraUlt ? e.tipo_baja || '' : '', nota: cierraUlt ? e.motivo_baja || '' : '' });
    return out;
  }
  const periodosGuardados = e => (S.periodos || []).filter(x => x.empleado_id === e.id).sort((a, b) => a.inicio.localeCompare(b.inicio));
  function periodosDe(e) { if (!e) return []; const l = periodosGuardados(e); return l.length ? l : periodosDerivados(e); }
  const contratadoEl = (e, iso) => periodosDe(e).some(x => x.inicio <= iso && (!x.fin || x.fin >= iso));
  const periodosEntre = (e, desde, hasta) => periodosDe(e).filter(x => x.inicio <= hasta && (!x.fin || x.fin >= desde));
  function diasContratadoEntre(e, desde, hasta) {
    if (!desde || !hasta || desde > hasta) return 0;
    return periodosDe(e).reduce((n, x) => { const a = x.inicio > desde ? x.inicio : desde, z = x.fin && x.fin < hasta ? x.fin : hasta; return a > z ? n : n + diasEntreISO(a, z); }, 0);
  }
  function inicioTras(e, hasta, cond) {
    const ps = periodosDe(e).filter(x => x.inicio <= hasta);
    if (!ps.length) return e.fecha_ingreso || null;
    let k = 0;
    ps.forEach((x, i) => { if (i < ps.length - 1 && cond(x)) k = i + 1; });
    return ps[k].inicio;
  }
  const inicioAntiguedad = (e, hasta) => inicioTras(e, hasta || hoyISO(), x => x.liquidado);
  const inicioTrasLiquidacion = (e, hasta) => inicioTras(e, hasta || hoyISO(), x => x.liquidado || x.liquidacion_id);
  function diasAntiguedad(e, hasta) { const h = hasta || hoyISO(), i = inicioAntiguedad(e, h); return i ? diasContratadoEntre(e, i, h) : 0; }
  async function guardarPeriodos(e, lista, cambiosEmp = {}) {
    const ord = lista.filter(p => p.inicio).map(p => ({ ...p })).sort((a, b) => a.inicio.localeCompare(b.inicio));
    if (!ord.length) throw new Error('Debe quedar al menos un período de trabajo.');
    for (let i = 0; i < ord.length; i++) {
      const p = ord[i];
      if (p.fin && p.fin < p.inicio) throw new Error(`El período que empieza el ${fecha(p.inicio)} termina antes de empezar.`);
      if (i < ord.length - 1 && (!p.fin || p.fin >= ord[i + 1].inicio)) throw new Error(`El período del ${fecha(p.inicio)} se cruza con el del ${fecha(ord[i + 1].inicio)}. Uno tiene que terminar antes de que empiece el otro.`);
    }
    const viejos = periodosGuardados(e), dep = cambiosEmp.departamento_id !== undefined ? cambiosEmp.departamento_id : e.departamento_id;
    for (const p of ord) {
      const fila = { empresa_id: e.empresa_id, empleado_id: e.id, departamento_id: dep || '', inicio: p.inicio, fin: p.fin || null, liquidado: !!p.liquidado, motivo: p.fin ? p.motivo || '' : '', liquidacion_id: p.liquidacion_id || null, nota: p.fin ? p.nota || '' : '' };
      if (p.id) fila.id = p.id;
      await D.guardar('empleado_periodos', fila);
    }
    for (const v of viejos) if (!ord.some(p => p.id === v.id)) await D.borrar('empleado_periodos', v.id);
    const u = ord[ord.length - 1];
    await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, fecha_ingreso: ord[0].inicio, fecha_reingreso: ord.length > 1 ? u.inicio : '', fecha_baja: u.fin || '', estado: u.fin ? 'baja' : 'activo', tipo_baja: u.fin ? u.motivo || '' : '', motivo_baja: u.fin ? u.nota || '' : '', ...cambiosEmp });
  }
  async function marcarLiquidado(e, liqId, conIndemnizacion) {
    const ps = periodosDe(e).map(p => ({ ...p }));
    const p = ps.filter(x => x.fin).find(x => x.fin === e.fecha_baja) || ps.filter(x => x.fin).pop();
    if (!p) return;
    p.liquidacion_id = liqId || p.liquidacion_id || null;
    p.liquidado = !!conIndemnizacion;
    await guardarPeriodos(e, ps);
  }

  const OP = {
    genero: [['F', 'Femenino'], ['M', 'Masculino']],
    estado_civil: [['Soltero(a)', 'Soltero(a)'], ['Casado(a)', 'Casado(a)'], ['Unido(a)', 'Unido(a)'], ['Divorciado(a)', 'Divorciado(a)'], ['Viudo(a)', 'Viudo(a)']],
    escolaridad: [['Sin estudios', 'Sin estudios'], ['Primaria', 'Primaria'], ['Básicos', 'Básicos'], ['Diversificado', 'Diversificado'], ['Universitaria', 'Universitaria'], ['Posgrado', 'Posgrado']],
    tipo_contrato: [['indefinido', 'Por tiempo indefinido'], ['plazo_fijo', 'A plazo fijo'], ['obra', 'Para obra determinada']],
    jornada: [['diurna', 'Diurna'], ['nocturna', 'Nocturna'], ['mixta', 'Mixta'], ['parcial', 'Tiempo parcial']],
    tipo_salario_igss: [['1', '1 · Salario base mensual'], ['2', '2 · Base mensual + extraordinario'], ['3', '3 · Salario por día'], ['4', '4 · Por período + extraordinario'], ['5', '5 · A destajo'], ['6', '6 · Por producción'], ['7', '7 · Por comisión'], ['8', '8 · Base mensual + comisiones (mixto)'], ['9', '9 · Por período + comisiones']],
    tiempo_contrato_igss: [['TC', 'Tiempo completo'], ['TP', 'Tiempo parcial']],
    discapacidad: [['1', 'Ninguna'], ['2', 'Discapacidad auditiva'], ['3', 'Discapacidad visual'], ['4', 'Discapacidad múltiple'], ['5', 'Discapacidad física o motora'], ['6', 'Discapacidad intelectual'], ['7', 'Otra']],
    doc_tipo: [['1', 'DPI'], ['2', 'Certificado de nacimiento'], ['3', 'Pasaporte']],
    nivel_academico: [['1', 'Ninguno'], ['2', 'Primaria incompleta'], ['3', 'Primaria completa'], ['4', 'Básico incompleto'], ['5', 'Básico completo'], ['6', 'Diversificado incompleto'], ['7', 'Diversificado completo'], ['8', 'Estudiante universitario'], ['9', 'Técnico universitario'], ['10', 'Licenciatura'], ['11', 'Postgrado'], ['12', 'Maestría'], ['13', 'Doctorado']],
    pueblo: [['1', 'Maya'], ['2', 'Garífuna'], ['3', 'Xinka'], ['4', 'Afrodescendiente / creole / afromestizo'], ['5', 'Ladino'], ['6', 'Extranjero']],
    comunidad_linguistica: [['1', 'Achi´'], ['2', 'Akateka'], ['3', 'Awakateka'], ['4', 'Ch´orti´'], ['5', 'Chalchiteka'], ['6', 'Chuj'], ['7', 'Itza´'], ['8', 'Ixil'], ['9', 'Jakalteka'], ['10', 'K´iche´'], ['11', 'Kaqchikel'], ['12', 'Mam'], ['13', 'Mopan'], ['14', 'Poqomam'], ['15', 'Poqomchi´'], ['16', 'Q´anjob´al'], ['17', 'Q´eqchi´'], ['18', 'Sakapulteka'], ['19', 'Sipakapense'], ['20', 'Tektiteka'], ['21', 'Tz´utujil'], ['22', 'Uspanteka'], ['99', 'No aplica']],
    contrato_forma: [['2', 'Escrito'], ['1', 'Verbal']],
    forma_pago: [['deposito', 'Depósito a cuenta'], ['cheque', 'Cheque'], ['efectivo', 'Efectivo']],
    tipo_cuenta: [['monetaria', 'Monetaria'], ['ahorro', 'Ahorro']],
    tipo_baja: [['renuncia', 'Renuncia'], ['despido_justificado', 'Despido justificado'], ['despido_injustificado', 'Despido injustificado'], ['despido_indirecto', 'Despido indirecto'], ['mutuo_acuerdo', 'Mutuo acuerdo'], ['fin_contrato', 'Fin del contrato'], ['fallecimiento', 'Fallecimiento']],
    aguinaldo_pago: [['diciembre', 'Todo en diciembre'], ['mitad', 'Mitad en diciembre y mitad en enero']],
    frecuencia_pago: [['mensual', 'Mensual'], ['quincenal', 'Quincenal'], ['semanal', 'Semanal']],
    dia_descanso: [['0', 'Domingo'], ['1', 'Lunes'], ['2', 'Martes'], ['3', 'Miércoles'], ['4', 'Jueves'], ['5', 'Viernes'], ['6', 'Sábado']],
    salario_minimo: [['na_ce1', 'No agrícola · departamento de Guatemala'], ['ag_ce1', 'Agrícola · departamento de Guatemala'], ['mq_ce1', 'Exportadora y de maquila · departamento de Guatemala'], ['na_ce2', 'No agrícola · resto del país'], ['ag_ce2', 'Agrícola · resto del país'], ['mq_ce2', 'Exportadora y de maquila · resto del país']],
    paquete: [['hasta10', 'Hasta 10 empleados'], ['hasta30', 'Hasta 30 empleados'], ['hasta75', 'Hasta 75 empleados'], ['mas75', 'Más de 75 empleados']]
  };
  const PRECIO = { hasta10: 450, hasta30: 900, hasta75: 1800, mas75: 3000 };
  const cuotaPlanTxt = e => { const p = e && e.plan_erp && typeof e.plan_erp === 'object' ? e.plan_erp : null; if (!p) return e && PRECIO[e.paquete] != null ? Q(PRECIO[e.paquete]) + ' al mes' : '—'; const c = Number(p.cuota) || 0; if (!(c > 0)) return 'Incluido en sus honorarios'; return p.cada === 'anio' ? Q(c * 11) + ' al año' : Q(c) + ' al mes'; };
  const planCancelado = e => !!(e && e.plan_erp && typeof e.plan_erp === 'object' && e.plan_erp.estado === 'cancelada');
  const chipCancelado = e => planCancelado(e) ? '<span class="m-estado rh-sin" title="El plan de RRHH se canceló en Planes y accesos del ERP">Plan cancelado</span>' : '';
  const paqueteDe = n => n <= 10 ? 'hasta10' : n <= 30 ? 'hasta30' : n <= 75 ? 'hasta75' : 'mas75';
  const txtOp = (k, v) => { const o = (OP[k] || []).find(x => x[0] === v); return o ? o[1] : (v || '—'); };
  const DEPTOS_GT = ['Alta Verapaz', 'Baja Verapaz', 'Chimaltenango', 'Chiquimula', 'El Progreso', 'Escuintla', 'Guatemala', 'Huehuetenango', 'Izabal', 'Jalapa', 'Jutiapa', 'Petén', 'Quetzaltenango', 'Quiché', 'Retalhuleu', 'Sacatepéquez', 'San Marcos', 'Santa Rosa', 'Sololá', 'Suchitepéquez', 'Totonicapán', 'Zacapa'];
  const BANCOS = ['Banco Industrial', 'Banrural', 'BAM', 'G&T Continental', 'Banco Promerica', 'BAC Credomatic', 'Banco Internacional', 'Bantrab', 'Banco Ficohsa', 'Vivibanco', 'Banco Inmobiliario', 'Banco de Antigua'];
  const TIPOS_DOC = ['DPI', 'Contrato de trabajo', 'Constancia de estudios', 'Antecedentes penales', 'Antecedentes policíacos', 'Tarjeta de salud', 'Tarjeta de pulmones', 'Licencia de conducir', 'Carné del IGSS', 'Recibo de servicio (dirección)', 'Fotografía', 'Otro'];
  const DOCS_PERFIL = ['DPI', 'Contrato de trabajo'];
  const CAT_TXT = { departamentos: ['Departamentos', 'departamento'], puestos: ['Puestos', 'puesto'], sucursales: ['Sucursales', 'sucursal'], centros_costo: ['Centros de costo', 'centro de costo'], horarios: ['Horarios', 'horario'] };
  const CAT_DE = { departamento_id: 'departamentos', puesto_id: 'puestos', sucursal_id: 'sucursales', centro_costo_id: 'centros_costo', horario_id: 'horarios' };

  const SECCIONES = [
    { id: 'personales', titulo: 'Datos personales', campos: [
      { k: 'primer_nombre', l: 'Primer nombre', req: 1 }, { k: 'segundo_nombre', l: 'Otros nombres' }, { k: 'primer_apellido', l: 'Primer apellido', req: 1 }, { k: 'segundo_apellido', l: 'Segundo apellido' }, { k: 'apellido_casada', l: 'Apellido de casada' },
      { k: 'dpi', l: 'DPI', num: 1, ph: '13 números' }, { k: 'nit', l: 'NIT', ph: '1234567-8', privado: 1 }, { k: 'fecha_nacimiento', l: 'Fecha de nacimiento', tipo: 'fecha' },
      { k: 'genero', l: 'Género', tipo: 'select' }, { k: 'estado_civil', l: 'Estado civil', tipo: 'select' }, { k: 'nacionalidad', l: 'Nacionalidad', lista: ['Guatemalteca', 'Salvadoreña', 'Hondureña', 'Nicaragüense', 'Mexicana', 'Costarricense'] },
      { k: 'escolaridad', l: 'Escolaridad', tipo: 'select' }, { k: 'depto_nacimiento', l: 'Departamento de nacimiento', lista: DEPTOS_GT, ph: 'Escribe y elige' }, { k: 'muni_nacimiento', l: 'Municipio de nacimiento' }
    ] },
    { id: 'contacto', titulo: 'Contacto', campos: [
      { k: 'direccion', l: 'Dirección', ancho: 1 }, { k: 'telefono', l: 'Teléfono', num: 1 }, { k: 'correo', l: 'Correo', tipo: 'correo' },
      { k: 'contacto_nombre', l: 'Contacto de emergencia' }, { k: 'contacto_parentesco', l: 'Parentesco', lista: ['Esposo(a)', 'Madre', 'Padre', 'Hijo(a)', 'Hermano(a)', 'Otro'] }, { k: 'contacto_telefono', l: 'Teléfono de emergencia', num: 1 }
    ] },
    { id: 'laboral', titulo: 'Trabajo', campos: [
      { k: 'fecha_ingreso', l: 'Fecha de ingreso', tipo: 'fecha', req: 1 }, { k: 'departamento_id', l: 'Departamento', tipo: 'cat' }, { k: 'puesto_id', l: 'Puesto', tipo: 'cat' },
      { k: 'sucursal_id', l: 'Sucursal', tipo: 'cat' }, { k: 'centro_costo_id', l: 'Centro de costo', tipo: 'cat' }, { k: 'horario_id', l: 'Horario', tipo: 'cat' },
      { k: 'tipo_contrato', l: 'Tipo de contrato', tipo: 'select' }, { k: 'fecha_fin_contrato', l: 'Fin del contrato', tipo: 'fecha', ayuda: 'Solo si es a plazo fijo o por obra' }, { k: 'jornada', l: 'Jornada (MINTRAB)', tipo: 'select' },
      { k: 'dia_descanso', l: 'Día de descanso', tipo: 'select', ayuda: 'Se paga aunque no trabaje' }, { k: 'planilla_grupo', l: 'Planilla', tipo: 'grupo', ayuda: 'Solo si la empresa lleva varias planillas' },
      { k: 'puesto_confianza', l: 'Puesto de confianza', tipo: 'check', txtCheck: 'Puesto de confianza: no genera horas extra' }
    ] },
    { id: 'igss', titulo: 'IGSS', campos: [
      { k: 'afiliacion_igss', l: 'Afiliación al IGSS', num: 1, privado: 1 }, { k: 'tipo_salario_igss', l: 'Tipo de salario (IGSS)', tipo: 'select' }, { k: 'ocupacion_igss_codigo', l: 'Código de ocupación (IGSS)', num: 1, ph: '4 números', ayuda: 'CIUO-88 del IGSS; va en el archivo del mes' },
      { k: 'tiempo_contrato_igss', l: 'Tiempo de contrato (IGSS)', tipo: 'select' }, { k: 'horas_mes_igss', l: 'Horas al mes', num: 1, ayuda: 'Solo si es de tiempo parcial' },
      { k: 'cotiza_igss', l: 'Cotiza al IGSS', tipo: 'check', txtCheck: 'Cotiza al IGSS (se le descuenta el 4.83 %)', privado: 1 },
      { k: 'ocupacion', l: 'Ocupación' }, { k: 'ocupacion_igss', l: 'Ocupación (IGSS)', ayuda: 'El nombre de la ocupación; el catálogo del IGSS llega con la base real' }
    ] },
    { id: 'mintrab', titulo: 'Datos para el MINTRAB', campos: [
      { k: 'pueblo', l: 'Pueblo de pertenencia', tipo: 'select' }, { k: 'comunidad_linguistica', l: 'Comunidad lingüística', tipo: 'select' }, { k: 'hijos', l: 'Cantidad de hijos', num: 1 },
      { k: 'discapacidad', l: 'Discapacidad', tipo: 'select' }, { k: 'nivel_academico', l: 'Nivel académico (MINTRAB)', tipo: 'select' }, { k: 'titulo', l: 'Título o diploma' },
      { k: 'doc_tipo', l: 'Documento de identificación', tipo: 'select' }, { k: 'contrato_forma', l: 'Contrato', tipo: 'select' }, { k: 'sucursal_mintrab', l: 'Sucursal (número en el MINTRAB)', num: 1 },
      { k: 'nacionalidad_mintrab', l: 'Nacionalidad (código MINTRAB)', ayuda: 'Del catálogo «Nacionalidad_país» de la plantilla' }, { k: 'municipio_mintrab', l: 'Municipio de nacimiento (código MINTRAB)', num: 1 }, { k: 'ocupacion_mintrab', l: 'Ocupación (código MINTRAB)', num: 1 },
      { k: 'pais_origen_mintrab', l: 'País de origen (si es extranjero)' }, { k: 'expediente_extranjero', l: 'Expediente del permiso de extranjero' }
    ] },
    { id: 'pago', titulo: 'Salario y pago', privado: 1, campos: [
      { k: 'salario', l: 'Salario mensual', tipo: 'dinero', privado: 1 }, { k: 'bonificacion', l: 'Bonificación incentivo', tipo: 'dinero', privado: 1, ayuda: 'Decreto 37-2001' },
      { k: 'forma_pago', l: 'Forma de pago', tipo: 'select', privado: 1 }, { k: 'banco', l: 'Banco', lista: BANCOS, privado: 1 }, { k: 'tipo_cuenta', l: 'Tipo de cuenta', tipo: 'select', privado: 1 }, { k: 'cuenta', l: 'Número de cuenta', num: 1, privado: 1 }
    ] }
  ];
  const TODOS_CAMPOS = SECCIONES.flatMap(s => s.campos);
  const REQ_PERFIL = ['primer_nombre', 'primer_apellido', 'dpi', 'nit', 'afiliacion_igss', 'fecha_nacimiento', 'genero', 'estado_civil', 'escolaridad', 'depto_nacimiento', 'muni_nacimiento', 'direccion', 'telefono', 'contacto_nombre', 'contacto_telefono', 'fecha_ingreso', 'departamento_id', 'puesto_id', 'centro_costo_id', 'horario_id', 'tipo_contrato', 'jornada', 'tipo_salario_igss', 'ocupacion_igss_codigo', 'salario'];
  const PRIV = new Set(['nit', 'afiliacion_igss', 'salario']);

  const verCampo = c => c.tipo !== 'grupo' || ((S.emp && S.emp.planillas) || []).length > 1;
  const puedeTrabajar = () => ['admin', 'rrhh', 'firma'].includes(S.rol);
  const puedeAdministrar = () => ['admin', 'firma'].includes(S.rol);
  const esJefe = () => S.rol === 'jefe';
  const catNombre = (k, v) => { const t = CAT_DE[k]; const f = (S.cat[t] || []).find(x => x.id === v); return f ? f.nombre : ''; };
  const docsDe = eid => S.docs.filter(d => d.empleado_id === eid);

  function perfil(e) {
    const faltan = [];
    const req = REQ_PERFIL.filter(k => !(e._recortado && PRIV.has(k)));
    req.forEach(k => { if (e[k] === '' || e[k] == null) faltan.push(D.ETIQUETAS[k]); });
    let total = req.length;
    if (e.tipo_contrato === 'plazo_fijo' || e.tipo_contrato === 'obra') { total += 1; if (!e.fecha_fin_contrato) faltan.push('Fin del contrato'); }
    if (!e._recortado && e.forma_pago === 'deposito') { total += 1; if (!e.banco || !e.cuenta) faltan.push('Banco y cuenta'); }
    if (!e._recortado) {
      const tipos = new Set(docsDe(e.id).map(d => d.tipo));
      DOCS_PERFIL.forEach(t => { total += 1; if (!tipos.has(t)) faltan.push('Documento: ' + t); });
    }
    return { pct: Math.round(100 * (total - faltan.length) / total), faltan };
  }

  function aviso(txt, tipo = 'info', ms = 4500) {
    const c = document.getElementById('avisos');
    const d = document.createElement('div');
    d.className = 'rh-aviso ' + tipo;
    d.innerHTML = `<span class="rh-aviso-punto"></span><span class="rh-aviso-txt">${txt}</span><button type="button" class="rh-aviso-x" title="Cerrar este aviso" aria-label="Cerrar aviso">${svg('cerrar')}</button>`;
    d.querySelector('button').onclick = () => d.remove();
    c.appendChild(d);
    requestAnimationFrame(() => d.classList.add('visible'));
    if (ms) setTimeout(() => { d.classList.remove('visible'); setTimeout(() => d.remove(), 260); }, ms);
  }
  const falla = e => aviso(esc(e && e.message ? e.message : String(e)), 'peligro', 6500);

  const pila = [];
  let avisoAfuera = false;
  function ventana({ titulo, sub, cuerpo, botones = [], ancho = 560, alAbrir }) {
    const n = pila.length + 1;
    const fondo = document.createElement('div');
    fondo.className = 'rh-ventana-fondo';
    fondo.style.zIndex = String(40 + n * 2);
    fondo.innerHTML = `<section class="rh-ventana" role="dialog" aria-modal="true" aria-labelledby="vt${n}" style="--ancho:${ancho}px">
      <header class="rh-ventana-cabeza"><div><h2 id="vt${n}">${esc(titulo)}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="m-icono-btn" data-cerrar title="Cerrar sin guardar (Esc)" aria-label="Cerrar">${svg('cerrar')}</button></header>
      <div class="rh-ventana-cuerpo">${cuerpo}</div>
      ${botones.length ? `<footer class="rh-ventana-pie">${botones.map((b, i) => `<button type="button" class="m-btn ${b.clase || 'm-btn-secundario'}" data-b="${i}" title="${esc(b.titulo || b.txt)}">${b.ico ? svg(b.ico) : ''}<span>${esc(b.txt)}</span></button>`).join('')}</footer>` : ''}
    </section>`;
    document.getElementById('ventanas').appendChild(fondo);
    const v = { el: fondo, cuerpo: fondo.querySelector('.rh-ventana-cuerpo'), cerrar: () => cerrarVentana(v), alCerrar: null, sucio: false };
    fondo.querySelector('[data-cerrar]').onclick = () => v.cerrar();
    fondo.addEventListener('input', e => { const t = e.target; if (t && t.matches && t.matches('textarea, select, input:not([type=checkbox]):not([type=radio]):not([type=search]):not([data-filtrar])')) v.sucio = true; });
    fondo.addEventListener('click', e => { if (e.target !== fondo || pila[pila.length - 1] !== v || avisoAfuera) return; avisoAfuera = true; aviso('Para cerrar esta ventana: doble clic afuera, la X o Esc.', 'info', 4000); });
    fondo.addEventListener('dblclick', e => { if (e.target === fondo && pila[pila.length - 1] === v) salirVentana(v); });
    botones.forEach((b, i) => {
      fondo.querySelector(`[data-b="${i}"]`).onclick = async ev => {
        const btn = ev.currentTarget;
        if (btn.dataset.ocupado) return;
        btn.dataset.ocupado = '1';
        try { const r = b.accion ? await b.accion(v) : undefined; if (r !== false) v.cerrar(); } catch (err) { falla(err); } finally { delete btn.dataset.ocupado; }
      };
    });
    fondo.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.defaultPrevented || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON' || e.target.type === 'checkbox') return;
      const p = fondo.querySelector('.rh-ventana-pie .m-btn-primario');
      if (p) { e.preventDefault(); p.click(); }
    });
    pila.push(v);
    document.documentElement.classList.add('rh-con-ventana');
    requestAnimationFrame(() => {
      fondo.classList.add('abierta');
      const f = fondo.querySelector('.rh-ventana-cuerpo input:not([type=hidden]):not([type=checkbox]):not([disabled]), .rh-ventana-cuerpo select, .rh-ventana-cuerpo textarea');
      if (f) f.focus({ preventScroll: true });
    });
    if (alAbrir) alAbrir(v);
    return v;
  }
  function cerrarVentana(v) {
    const i = pila.indexOf(v);
    if (i < 0) return;
    pila.splice(i, 1);
    v.el.remove();
    if (v.alCerrar) v.alCerrar();
    if (!pila.length) document.documentElement.classList.remove('rh-con-ventana');
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pila.length && !(e.target && e.target.getAttribute && e.target.getAttribute('aria-expanded') === 'true')) { e.preventDefault(); e.stopPropagation(); salirVentana(pila[pila.length - 1]); } }, true);
  async function salirVentana(v) {
    if (!v.sucio) { v.cerrar(); return; }
    if (await confirmar('Lo que escribiste en esta ventana todavía no se ha guardado.', { titulo: '¿Salir sin guardar?', si: 'Salir sin guardar', no: 'Seguir aquí', peligro: true })) v.cerrar();
  }
  function confirmar(html, { si = 'Sí', no = 'Cancelar', peligro = false, titulo = '¿Seguro?' } = {}) {
    return new Promise(ok => {
      let r = false;
      const v = ventana({ titulo, cuerpo: `<div class="rh-txt">${html}</div>`, ancho: 460, botones: [{ txt: no, titulo: 'No hace nada' }, { txt: si, clase: peligro ? 'm-btn-peligro' : 'm-btn-primario', accion: () => { r = true; } }] });
      v.alCerrar = () => ok(r);
    });
  }

  function opciones(c) {
    if (c.tipo === 'cat') return (S.cat[CAT_DE[c.k]] || []).filter(x => x.activo !== false).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(x => [x.id, x.nombre]);
    if (c.tipo === 'grupo') return ((S.emp && S.emp.planillas) || []).map(g => [g.id, g.nombre]);
    return OP[c.k] || c.op || [];
  }
  const caja = (id, ph, n) => window.RRHHBuscador ? window.RRHHBuscador.caja(id, ph, n) : '';
  function campoHTML(c, val, obj) {
    const idc = 'c_' + c.k;
    const req = c.req ? ' <span class="rh-req" title="Necesario">*</span>' : '';
    let ctl;
    if (c.tipo === 'igss') {
      const dep = obj ? obj.departamento_igss : '';
      const sinDep = c.cat === 'mun' && !String(dep || '').trim();
      ctl = `<select class="m-entrada" id="${idc}" name="${c.k}" data-buscar data-buscar-cuenta="${c.cuenta}" data-buscar-ph="${sinDep ? IGSS_SIN_DEP : IGSS_PH[c.cat]}" title="${sinDep ? 'Primero escoja el departamento' : esc(c.l)}"${sinDep ? ' disabled' : ''}>${igssOpciones(c.cat, val, dep)}</select>`;
    } else if (c.tipo === 'select' || c.tipo === 'cat' || c.tipo === 'grupo') {
      const cuenta = { departamento_id: 'departamento|departamentos', puesto_id: 'puesto|puestos', sucursal_id: 'sucursal|sucursales', centro_costo_id: 'centro de costo|centros de costo', horario_id: 'horario|horarios', planilla_grupo: 'planilla|planillas' }[c.k] || 'opción|opciones';
      const busca = c.tipo === 'cat' || c.tipo === 'grupo' ? ` data-buscar data-buscar-cuenta="${cuenta}"` : '';
      ctl = `<select class="m-entrada" id="${idc}" name="${c.k}"${busca}><option value="">—</option>${opciones(c).map(([v, t]) => `<option value="${esc(v)}" ${String(val == null ? '' : val) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    } else if (c.tipo === 'check') {
      ctl = `<label class="rh-check"><input type="checkbox" id="${idc}" name="${c.k}" ${val ? 'checked' : ''}><span>${esc(c.txtCheck || c.l)}</span></label>`;
    } else if (c.tipo === 'area') {
      ctl = `<textarea class="m-entrada" id="${idc}" name="${c.k}" rows="3">${esc(val)}</textarea>`;
    } else {
      const t = c.tipo === 'fecha' ? 'date' : c.tipo === 'correo' ? 'email' : 'text';
      const v = c.tipo === 'dinero' && val !== '' && val != null && !isNaN(Number(val)) ? Number(val).toFixed(2) : (val == null ? '' : val);
      ctl = `<input class="m-entrada${c.tipo === 'dinero' ? ' m-num' : ''}" id="${idc}" name="${c.k}" type="${t}" value="${esc(v)}" ${c.lista ? `list="l_${c.k}"` : ''} ${c.ph ? `placeholder="${esc(c.ph)}"` : ''} inputmode="${c.tipo === 'dinero' ? 'decimal' : c.num ? 'numeric' : c.tipo === 'correo' ? 'email' : 'text'}" autocomplete="off">${c.lista ? `<datalist id="l_${c.k}">${c.lista.map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}`;
    }
    return `<div class="m-campo${c.ancho ? ' rh-ancho' : ''}${c.tipo === 'check' ? ' rh-campo-check' : ''}">${c.tipo === 'check' ? '' : `<label for="${idc}">${esc(c.l)}${req}</label>`}${ctl}${c.ayuda ? `<span class="m-ayuda">${esc(c.ayuda)}</span>` : ''}</div>`;
  }
  function leerForm(raiz, campos) {
    const o = {};
    campos.forEach(c => {
      const el = raiz.querySelector(`[name="${c.k}"]`);
      if (!el) return;
      if (c.tipo === 'check') o[c.k] = el.checked;
      else if (c.tipo === 'dinero') { const t = el.value.replace(/[Qq,\s]/g, ''); o[c.k] = t === '' ? '' : (isNaN(Number(t)) ? t : Number(t)); }
      else if (c.k === 'dpi' || c.k === 'afiliacion_igss' || c.k === 'cuenta') o[c.k] = el.value.replace(/[\s-]/g, '');
      else if (c.k === 'nit') o[c.k] = el.value.trim().toUpperCase();
      else if (c.k === 'depto_nacimiento') { const t = el.value.trim(); const m = DEPTOS_GT.find(x => sinTildes(x) === sinTildes(t)) || DEPTOS_GT.filter(x => sinTildes(x).startsWith(sinTildes(t)))[t.length > 2 ? 0 : -1]; o[c.k] = m || t; }
      else o[c.k] = el.value.trim();
    });
    return o;
  }

  function revisarEmpleado(f, idActual) {
    const a = [];
    if (f.dpi && !/^\d{13}$/.test(f.dpi)) a.push('El DPI debe tener 13 números.');
    if (f.nit && !D.nitValido(f.nit)) a.push('El NIT no pasa la verificación de su dígito.');
    if (f.fecha_ingreso && f.fecha_ingreso > hoyISO()) a.push('La fecha de ingreso es futura.');
    if (f.dpi && S.empleados.some(x => x.id !== idActual && x.dpi === f.dpi)) a.push('Otro empleado de esta empresa ya tiene ese DPI.');
    if ((f.tipo_contrato === 'plazo_fijo' || f.tipo_contrato === 'obra') && !f.fecha_fin_contrato) a.push('Falta la fecha de fin del contrato.');
    if (f.salario !== undefined && f.salario !== '' && isNaN(Number(f.salario))) a.push('El salario no es un número.');
    if (f.depto_nacimiento && !DEPTOS_GT.includes(f.depto_nacimiento)) a.push('El departamento de nacimiento no está en la lista de Guatemala.');
    return a;
  }

  function ir(h) { if (location.hash === h) pintar(); else location.hash = h; }
  function partesRuta() { return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); }

  async function cargarEmpresas() {
    S.empresas = await D.listar('empresas');
    const emps = await D.listar('empleados');
    S.conteos = {};
    emps.forEach(e => { if (e.estado !== 'baja') S.conteos[e.empresa_id] = (S.conteos[e.empresa_id] || 0) + 1; });
  }
  async function cargarEmpresa(eid) {
    S.eid = eid;
    S.emp = await D.obtener('empresas', eid);
    S.rol = S.emp ? await D.rol(eid) : null;
    if (!S.emp || !S.rol) { S.empleados = []; S.docs = []; S.cat = {}; S.periodos = []; return; }
    const [emps, docs, cambios, ...cats] = await Promise.all([
      D.listar('empleados', { empresa_id: eid }), D.listar('empleado_documentos', { empresa_id: eid }), D.listar('empleado_cambios', { empresa_id: eid }),
      ...D.CATALOGOS.map(t => D.listar(t, { empresa_id: eid }))
    ]);
    S.empleados = emps.sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    S.docs = docs;
    S.cambios = cambios;
    S.cat = {};
    D.CATALOGOS.forEach((t, i) => { S.cat[t] = cats[i]; });
    S.periodos = await D.listar('empleado_periodos', { empresa_id: eid }).catch(() => []);
    if (puedeAdministrar()) {
      S.miembros = (await D.listar('membresias', { empresa_id: eid })).filter(m => m.activo !== false && m.rol !== 'empleado');
      S.usuarios = await D.listar('usuarios');
    } else { S.miembros = []; S.usuarios = []; }
    [...S.marcados].forEach(k => { if (!S.empleados.some(e => e.id === k)) S.marcados.delete(k); });
    for (const f of EXT.cargar) await f(eid);
  }

  async function arrancar() {
    try {
      const r = await D.iniciar();
      if (!r.guardaEnNavegador) aviso('Este navegador no deja guardar: la demo funciona, pero se borra al cerrar la pestaña.', 'aviso', 9000);
    } catch (e) { falla(e); }
    const malo = D.enlaceFallido ? D.enlaceFallido() : '';
    if (malo) aviso(esc(malo), 'aviso', 10000);
    if (D.enRecuperacion && D.enRecuperacion()) S.recuperando = true;
    if (C.colores) Object.entries(C.colores).forEach(([v, x]) => document.documentElement.style.setProperty(v, x));
    S.yo = await D.yo().catch(() => null);
    D.escuchar(alCambiar);
    window.addEventListener('hashchange', () => { S.menuAbierto = false; const quedarse = S.sinSubir; S.sinSubir = false; pintar(!quedarse); });
    if (EN_ERP) window.addEventListener('message', ev => { const m = ev.data; if (ev.origin !== location.origin || ev.source !== window.parent || !m || !m.rrhh) return; if (m.recargar) { S.yo = null; S.nombrePedido = false; empresasERP = null; pintar(false); return; } if ('nombreERP' in m) { ponerNombreERP(m.nombreERP); return; } if (m.trabajadoresERP) { if (pideTrab) pideTrab(m.trabajadoresERP); return; } if (m.clientes) { if (pideCli) pideCli(m.clientes); return; } if (m.ir) ir(m.ir); });
    let ultY = window.scrollY;
    window.addEventListener('scroll', () => {
      const y = window.scrollY, raiz = document.documentElement;
      const alFinal = y + window.innerHeight >= raiz.scrollHeight - 80;
      if (y < 120 || alFinal || y < ultY - 6) raiz.classList.remove('rh-bajando');
      else if (y > ultY + 6) raiz.classList.add('rh-bajando');
      if (Math.abs(y - ultY) > 6) ultY = y;
    }, { passive: true });
    document.addEventListener('click', ev => { const r = ev.target.closest && ev.target.closest('[data-recargar]'); if (r) { ev.preventDefault(); recargarPantalla(r); } });
    document.addEventListener('click', ev => { const g = ev.target.closest && ev.target.closest('[data-guia]'); if (g) { ev.preventDefault(); abrirGuia(g.dataset.guia); } });
    document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-area-tab]'); if (t && t.getAttribute('href') !== location.hash) S.sinSubir = true; }, true);
    pintar(true);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => null);
  }

  let tCambio = null;
  function alCambiar(c) {
    clearTimeout(tCambio);
    tCambio = setTimeout(async () => {
      if (/^#\/postular\//.test(location.hash)) return;
      if (c && c.version) { aviso('Hay una versión nueva de la demo. Vuelve a cargar la página.', 'aviso', 0); return; }
      if (c && c.tabla === '*') { S.yo = null; empresasERP = null; ir('#/entrar'); return; }
      if (c && c.tabla === 'empresas') empresasERP = null;
      if (!S.yo) return;
      S.yo = await D.yo().catch(() => null);
      if (!S.yo) { ir('#/entrar'); return; }
      pintar(false);
    }, 120);
  }

  async function pintar(navegacion) {
    const y = window.scrollY;
    const p = partesRuta();
    if (p[0] === 'postular' && EXT.postular) { try { await EXT.postular(p); } catch (e) { falla(e); } return; }
    if (document.title !== C.nombre) document.title = C.nombre;
    if (S.recuperando) { if (!document.getElementById('formEntrar')) pintarEntrada(); if (!S.ventanaClave) abrirClaveNueva(); return; }
    if (!S.yo) S.yo = await D.yo().catch(() => null);
    if (!S.yo && EN_ERP && D.demo) { try { await D.entrar('firma@monterroso.demo', 'demo'); } catch (e) { S.yo = null; } S.yo = await D.yo().catch(() => null); }
    if (!S.yo) { if (EN_ERP) { app.innerHTML = '<p class="rh-erp-espera">Abriendo tu sesión de RRHH…</p>'; alERP({ sinSesion: true }); return; } pintarEntrada(); return; }
    if (EN_ERP && D.real && !S.nombrePedido) { S.nombrePedido = true; alERP({ pedirNombre: true }); }
    if (!p.length || p[0] === 'entrar') { ir(await rutaInicial()); return; }
    const soloEmpleado = !S.yo.firma && S.yo.membresias.length && S.yo.membresias.every(x => x.rol === 'empleado');
    if (soloEmpleado && p[0] !== 'portal') { ir('#/portal'); return; }
    if (p[0] === 'portal') { if (!soloEmpleado || !EXT.portal) { ir(await rutaInicial()); return; } try { await EXT.portal(p); } catch (e) { falla(e); } return; }
    try {
      if (p[0] === 'empresas') { await cargarEmpresas(); S.eid = null; S.emp = null; S.rol = null; marco(pantallaEmpresas()); }
      else if (p[0] === 'e' && p[1]) {
        await cargarEmpresa(p[1]);
        if (!S.emp) { marco(pantallaNoExiste()); }
        else if (!S.rol) { marco(pantallaCerrada()); }
        else {
          const sec = p[2] || 'inicio';
          if (sec === 'inicio') marco(pantallaInicio());
          else if (sec === 'empleados') marco(pantallaEmpleados());
          else if (sec === 'empleado') { const emp = S.empleados.find(x => x.id === p[3]); marco(emp ? pantallaFicha(emp) : pantallaNoExiste('Ese empleado no está en esta empresa o tu rol no lo ve.')); }
          else if (sec === 'catalogos') { if (p[3] && CAT_TXT[p[3]]) S.catTab = p[3]; marco(pantallaCatalogos()); }
          else if (sec === 'usuarios' && puedeAdministrar()) marco(pantallaUsuarios());
          else if (sec === 'empresa') marco(pantallaDatosEmpresa());
          else if (EXT.pantallas[sec] && EXT.pantallas[sec].puede()) {
            const armado = EXT.pantallas[sec].pintar(p);
            const suyos = enlaces.splice(0);
            const contenido = await armado;
            enlaces.unshift(...suyos);
            marco(contenido);
          }
          else marco(pantallaNoExiste());
        }
      } else { ir(await rutaInicial()); return; }
    } catch (e) { falla(e); }
    ponerBirrete(p);
    if (navegacion) window.scrollTo(0, 0); else window.scrollTo(0, y);
    avisarERP();
  }

  async function rutaInicial() {
    if (S.yo.firma) return '#/empresas';
    const m = S.yo.membresias;
    if (m.length && m.every(x => x.rol === 'empleado')) return '#/portal';
    if (m.length === 1) return '#/e/' + encodeURIComponent(m[0].empresa_id);
    return '#/empresas';
  }

  function pintarEntrada() {
    const h = location.hash;
    if (/^#\/portal/.test(h)) { try { sessionStorage.setItem('rh.despues', h); } catch (e) { return; } }
    const qr = h.match(/^#\/portal\/qr\/([^/]+)\//);
    if (qr) S.modoEntrada = 'empleado';
    const emp = S.modoEntrada === 'empleado';
    const demo = D.demo ? `<details class="rh-demo-entrar"><summary title="Usuarios de prueba de la demo">Entrar con un usuario de prueba</summary><div class="rh-demo-lista">${D.DEMO.map((x, i) => `<button type="button" class="rh-demo-usuario" data-demo="${i}" title="Llena los datos de ${esc(x.titulo)}"><b>${esc(x.titulo)}</b><small>${esc(x.sub)}</small></button>`).join('')}</div></details>` : '';
    const campos = emp ? `
          <div class="m-campo"><label for="eCodigo">Código de la empresa</label><input class="m-entrada" id="eCodigo" autocomplete="organization" autocapitalize="characters" value="${esc(qr ? decodeURIComponent(qr[1]) : '')}" required></div>
          <div class="m-campo"><label for="eDpi">DPI: los primeros 9 números</label><input class="m-entrada" id="eDpi" inputmode="numeric" autocomplete="username" maxlength="16" placeholder="Sin el departamento ni el municipio" required></div>
          <div class="m-campo"><label for="ePin">PIN</label><div class="m-clave"><input class="m-entrada" id="ePin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" required><button type="button" id="verClave" title="Mostrar u ocultar el PIN" aria-label="Mostrar PIN">${svg('ojo')}</button></div><span class="m-ayuda">Los 6 números que le dio RRHH.</span></div>` : `
          <div class="m-campo"><label for="eCorreo">Correo</label><input class="m-entrada" id="eCorreo" type="email" autocomplete="username" required></div>
          <div class="m-campo"><label for="eClave">Contraseña</label><div class="m-clave"><input class="m-entrada" id="eClave" type="password" autocomplete="current-password" required><button type="button" id="verClave" title="Mostrar u ocultar la contraseña" aria-label="Mostrar contraseña">${svg('ojo')}</button></div></div>`;
    app.innerHTML = `<div class="m-acceso rh-acceso">
      <div class="m-acceso-marca" aria-hidden="true"></div>
      <div class="m-acceso-forma">
        <form class="m-tarjeta" id="formEntrar" autocomplete="on" novalidate>
          <img class="logo-completo" src="${esc(C.logoCompleto)}" alt="${esc(C.firma)}">
          <div><div class="m-etiqueta">${esc(C.nombre)}${emp ? ' · Portal del empleado' : ''}</div><h1 class="m-titulo-3">${emp ? (qr ? 'Entre para marcar' : 'Hola de nuevo') : 'Bienvenido de nuevo'}</h1></div>
          ${campos}
          <button class="m-btn m-btn-primario" type="submit" title="${emp ? 'Entrar al portal del empleado' : 'Entrar a ' + esc(C.nombre)}">Entrar</button>
          <button type="button" class="m-btn m-btn-secundario" id="cambiarModo" title="${emp ? 'Para administradores, RRHH y jefes' : 'Para ver sus boletas, pedir vacaciones y marcar'}">${emp ? 'Entrar con correo y contraseña' : 'Soy empleado: entrar con DPI y PIN'}</button>${D.real && !emp ? `<button type="button" class="m-btn m-btn-secundario" id="tengoCodigo" title="Para quien recibió un código de invitación">Tengo un código de invitación</button>` : ''}
          <p class="m-acceso-pie">Recursos Humanos · un servicio de la ${esc(C.firma)} · <button type="button" class="rh-olvide" id="olvide" title="${emp ? 'Qué hacer si olvidó su PIN' : 'Cómo recuperar la contraseña'}">${emp ? '¿Olvidó su PIN?' : '¿Olvidaste tu contraseña?'}</button></p>
          ${demo}
          ${D.demo ? `<p class="m-acceso-pie">Demo con datos inventados: lo que hagas se guarda solo en este navegador. <button type="button" class="rh-olvide" id="reiniciarDemo" title="Borra lo que hiciste y vuelve a los datos de ejemplo">Reiniciar demo</button></p>` : ''}
        </form>
      </div>
    </div>`;
    const f = document.getElementById('formEntrar');
    const despues = async () => { let d = null; try { d = sessionStorage.getItem('rh.despues'); sessionStorage.removeItem('rh.despues'); } catch (e) { d = null; } ir(d && (S.yo.membresias || []).some(m => m.rol === 'empleado') ? d : await rutaInicial()); };
    f.onsubmit = async ev => {
      ev.preventDefault();
      try {
        S.yo = S.modoEntrada === 'empleado'
          ? await D.entrarEmpleado(document.getElementById('eCodigo').value, document.getElementById('eDpi').value, document.getElementById('ePin').value)
          : await D.entrar(document.getElementById('eCorreo').value, document.getElementById('eClave').value);
        aviso('Hola, ' + esc(S.yo.nombre.split(' ')[0]) + '.', 'exito', 2500);
        await despues();
      } catch (e) { falla(e); }
    };
    document.getElementById('verClave').onclick = ev => { const i = document.getElementById(emp ? 'ePin' : 'eClave'); i.type = i.type === 'password' ? 'text' : 'password'; ev.currentTarget.setAttribute('aria-label', i.type === 'password' ? 'Mostrar' : 'Ocultar'); };
    const cm = document.getElementById('cambiarModo'); if (cm) cm.onclick = () => { S.modoEntrada = emp ? 'usuario' : 'empleado'; pintarEntrada(); };
    const tc = document.getElementById('tengoCodigo'); if (tc) tc.onclick = abrirAceptar;
    document.getElementById('olvide').onclick = () => !emp && D.real ? abrirOlvide() : aviso(emp ? 'Pídale a RRHH de su empresa un PIN nuevo. Al entrar con él, escoge el suyo.' : D.demo ? 'En la demo todas las contraseñas son <b>demo</b>. Con la base real llegará un correo para cambiarla.' : D.real ? 'Escríbale a la Firma Monterroso: le ayudan a cambiarla.' : 'Te mandamos un correo para cambiarla.', 'info', 7000);
    app.querySelectorAll('.rh-demo-usuario').forEach(b => { b.onclick = async () => {
      const x = D.DEMO[Number(b.dataset.demo)];
      if (x.empleado) { S.modoEntrada = 'empleado'; pintarEntrada(); document.getElementById('eCodigo').value = x.codigo; document.getElementById('eDpi').value = await D.dpiDemo(x.nombres); document.getElementById('ePin').value = x.pin; }
      else { if (S.modoEntrada === 'empleado') { S.modoEntrada = 'usuario'; pintarEntrada(); } document.getElementById('eCorreo').value = x.correo; document.getElementById('eClave').value = 'demo'; }
      document.getElementById('formEntrar').requestSubmit();
    }; });
    const rd = document.getElementById('reiniciarDemo');
    if (rd) rd.onclick = async () => { if (await confirmar('Se borra todo lo que hiciste en la demo y vuelven los datos de ejemplo.', { si: 'Reiniciar demo', peligro: true })) { await D.reiniciar(); aviso('La demo volvió a los datos de ejemplo.', 'exito'); } };
  }

  function enlace(href, ico, txt, actual, cuenta, titulo) {
    return `<a href="${href}" ${actual ? 'aria-current="page"' : ''} title="${esc(titulo || txt)}">${svg(ico)}<span class="m-txt">${esc(txt)}</span>${cuenta != null ? `<span class="m-cuenta">${cuenta}</span>` : ''}</a>`;
  }
  const ORDEN_GRUPOS = ['Empresa', 'Planilla', 'Tiempo', 'Desempeño y contratación'];
  const AREAS = {
    planilla: { grupo: 'Planilla', orden: 1, txt: 'Planilla', ico: 'planilla' },
    prestaciones: { grupo: 'Planilla', orden: 2, txt: 'Prestaciones', ico: 'regalo' },
    libros: { grupo: 'Planilla', orden: 3, txt: 'IGSS y libros', ico: 'igss' }
  };
  const MENU_DISENO = {
    documentos: { grupo: 'Empresa', orden: 1 },
    indicadores: { grupo: 'Empresa', orden: 2 },
    asistente: { grupo: 'Empresa', orden: 3 },
    planilla: { area: 'planilla', tab: 'Del período' },
    novedades: { area: 'planilla', tab: 'Bonos y descuentos' },
    prestaciones: { area: 'prestaciones', tab: 'Aguinaldo y Bono 14' },
    liquidaciones: { area: 'prestaciones', tab: 'Liquidaciones' },
    pasivo: { area: 'prestaciones', tab: 'A la fecha' },
    igss: { area: 'libros', tab: 'IGSS del mes' },
    isr: { area: 'libros', tab: 'ISR' },
    libro: { area: 'libros', tab: 'Libro de salarios' },
    informe: { area: 'libros', tab: 'Informe del Empleador' },
    vacaciones: { grupo: 'Tiempo', orden: 1 },
    asistencia: { grupo: 'Tiempo', orden: 2 },
    portal: { grupo: 'Tiempo', orden: 3, txt: 'Solicitudes del portal' },
    evaluaciones: { grupo: 'Desempeño y contratación', orden: 1 },
    vacantes: { grupo: 'Desempeño y contratación', orden: 2 }
  };
  const SEC_DE = { liquidacion: 'liquidaciones' };
  function pestanasDe(area) {
    return EXT.menu.filter(m => (MENU_DISENO[m.sec] || {}).area === area && m.puede()).map(m => ({ sec: m.sec, txt: MENU_DISENO[m.sec].tab || m.txt, nombre: m.txt, cuenta: m.cuenta ? m.cuenta() : null }));
  }
  function pestanasArea(sec) {
    const actual = SEC_DE[sec] || sec;
    const d = MENU_DISENO[actual];
    if (!S.emp || !S.rol || !d || !d.area) return '';
    const a = AREAS[d.area], tabs = pestanasDe(d.area);
    if (tabs.length < 2) return '';
    const eid = encodeURIComponent(S.eid);
    return `<nav class="rh-area" aria-label="${esc(a.txt)}"><span class="rh-area-nombre">${svg(a.ico)}${esc(a.txt)}</span><span class="rh-area-tabs">${tabs.map(t => `<a class="rh-area-tab" href="#/e/${eid}/${t.sec}" data-area-tab ${t.sec === actual ? 'aria-current="page"' : ''} title="${t.sec === actual ? 'Estás en ' : 'Abrir '}${esc(t.nombre)}">${esc(t.txt)}${t.cuenta ? `<span class="rh-chip-n">${t.cuenta}</span>` : ''}</a>`).join('')}</span></nav>`;
  }
  function marco(contenido) {
    const p = partesRuta();
    const sec = p[0] === 'e' ? (p[2] || 'inicio') : p[0];
    const eid = S.eid ? encodeURIComponent(S.eid) : '';
    const rolTxt = S.rol ? D.ROLES[S.rol] : (S.yo.firma ? D.ROLES.firma : 'Usuario');
    const variasEmpresas = S.yo.firma || S.yo.membresias.length > 1;
    const activos = S.empleados.filter(e => e.estado !== 'baja').length;
    let menu = '';
    if (S.emp) {
      menu += `<button type="button" class="m-lateral-cliente" id="cambiarEmpresa" ${variasEmpresas ? 'title="Cambiar de empresa"' : 'title="Tu empresa" disabled'}><span class="m-codigo">${esc(iniciales(S.emp.comercial || S.emp.nombre))}</span><span class="m-txt"><b>${esc(S.emp.comercial || S.emp.nombre)}</b><small>${esc(rolTxt)}</small></span>${variasEmpresas ? svg('cambiar') : ''}</button>`;
      if (S.rol) {
        const actual = SEC_DE[sec] || sec;
        const items = [
          { grupo: 'Empresa', orden: -2, html: enlace(`#/e/${eid}`, 'inicio', 'Inicio', sec === 'inicio', null, 'Abrir el inicio de la empresa') },
          { grupo: 'Empresa', orden: -1, html: enlace(`#/e/${eid}/empleados`, 'personas', esJefe() ? 'Mi equipo' : 'Empleados', sec === 'empleados' || sec === 'empleado', activos, esJefe() ? 'Abrir la lista de tu equipo' : 'Abrir la lista de empleados') }
        ];
        EXT.menu.forEach((m, i) => {
          const d = MENU_DISENO[m.sec] || {};
          if (d.area || !m.puede()) return;
          const txt = d.txt || m.txt;
          items.push({ grupo: d.grupo || m.grupo || 'Planilla', orden: d.orden != null ? d.orden : 100 + i, html: enlace(`#/e/${eid}/${m.sec}`, m.ico, txt, actual === m.sec, m.cuenta ? m.cuenta() : null, 'Abrir ' + txt) });
        });
        Object.keys(AREAS).forEach(k => {
          const a = AREAS[k], tabs = pestanasDe(k);
          if (!tabs.length) return;
          const n = tabs.reduce((s, t) => s + (Number(t.cuenta) || 0), 0);
          items.push({ grupo: a.grupo, orden: a.orden, html: enlace(`#/e/${eid}/${tabs[0].sec}`, a.ico, a.txt, tabs.some(t => t.sec === actual), n || null, 'Abrir ' + a.txt + ': ' + tabs.map(t => t.txt).join(', ')) });
        });
        const grupos = ORDEN_GRUPOS.concat(items.map(x => x.grupo)).filter((g, i, arr) => arr.indexOf(g) === i);
        grupos.forEach(g => {
          const xs = items.filter(x => x.grupo === g).sort((a, b) => a.orden - b.orden);
          if (xs.length) menu += `<div class="m-grupo">${esc(g)}</div>` + xs.map(x => x.html).join('');
        });
        if (!esJefe()) {
          menu += `<div class="m-grupo">Configuración</div>`;
          menu += enlace(`#/e/${eid}/catalogos`, 'catalogo', 'Catálogos', sec === 'catalogos', null, 'Abrir los catálogos');
          if (puedeAdministrar()) menu += enlace(`#/e/${eid}/usuarios`, 'usuarios', 'Usuarios', sec === 'usuarios', S.miembros.length, 'Abrir los usuarios de la empresa');
          menu += enlace(`#/e/${eid}/empresa`, 'empresa', 'Datos de la empresa', sec === 'empresa', null, 'Abrir los datos de la empresa');
        }
      }
    }
    if (S.yo.firma) { menu += `<div class="m-grupo">${esc(C.firma)}</div>` + enlace('#/empresas', 'empresas', 'Empresas', sec === 'empresas', null, 'Abrir la lista de empresas'); }
    else if (variasEmpresas) menu += `<div class="m-grupo">Mis empresas</div>` + enlace('#/empresas', 'empresas', 'Elegir empresa', sec === 'empresas', null, 'Elegir otra empresa');
    const modoOscuro = document.documentElement.dataset.modo === 'oscuro';
    app.innerHTML = `<div class="m-app rh-app${S.menuAbierto ? ' rh-menu-abierto' : ''}">
      <header class="rh-movil">
        <button type="button" class="m-icono-btn" id="abrirMenu" title="Abrir el menú" aria-label="Abrir el menú" aria-expanded="${S.menuAbierto}">${svg('menu')}</button>
        <span class="m-logo" aria-hidden="true"></span><b>${esc(S.emp ? (S.emp.comercial || S.emp.nombre) : C.nombre)}</b>
      </header>
      <div class="rh-velo" id="velo"></div>
      <nav class="m-lateral" aria-label="Menú de ${esc(C.nombre)}">
        <div class="m-lateral-marca"><span class="m-logo" aria-hidden="true"></span><span class="m-lateral-nombre"><span class="rh-marca-nombre">${esc(C.nombre).replace(/\s+(\S+)$/, ' <em>$1</em>')}</span><small>Recursos Humanos</small></span></div>
        ${menu}
        <div class="m-lateral-pie">
          ${S.yo.tipo === 'empleado' ? `<span class="m-avatar" aria-hidden="true">${esc(iniciales(S.yo.nombre))}</span>
          <span class="m-txt"><b>${esc(S.yo.nombre)}</b>${esc(S.yo.correo)}</span>` : `<button type="button" class="rh-mi-cuenta" id="miCuenta" title="Mi cuenta: cambiar su nombre y cómo le saludamos"><span class="m-avatar" aria-hidden="true">${esc(iniciales(S.yo.nombre))}</span>
          <span class="m-txt"><b>${esc(S.yo.nombre)}</b>${esc(S.yo.correo)}</span></button>`}
          <span class="rh-pie-botones">
            <button type="button" id="tema" title="${modoOscuro ? 'Pasar a colores claros' : 'Pasar a colores oscuros'}" aria-label="Cambiar colores">${svg(modoOscuro ? 'sol' : 'luna')}</button>
            <button type="button" id="salir" title="Cerrar la sesión" aria-label="Cerrar sesión">${svg('salir')}</button>
          </span>
        </div>
      </nav>
      <main class="m-contenido" id="contenido">
        ${D.demo ? `<div class="rh-demo-cinta"><span>${svg('aviso')}Demo con datos inventados: lo que hagas se guarda solo en este navegador.</span><button type="button" class="m-chip-accion" id="cintaReiniciar" title="Borra lo que hiciste y vuelve a los datos de ejemplo">Reiniciar demo</button></div>` : ''}
        ${pestanasArea(sec)}
        ${contenido}
      </main>
      ${EXT.flotante ? EXT.flotante(sec) : ''}
    </div>`;
    const ce = document.getElementById('cambiarEmpresa');
    if (ce && variasEmpresas) ce.onclick = () => ir('#/empresas');
    document.getElementById('abrirMenu').onclick = () => { S.menuAbierto = !S.menuAbierto; app.querySelector('.rh-app').classList.toggle('rh-menu-abierto', S.menuAbierto); };
    document.getElementById('velo').onclick = () => { S.menuAbierto = false; app.querySelector('.rh-app').classList.remove('rh-menu-abierto'); };
    document.getElementById('salir').onclick = async () => { if (await confirmar('Se cierra tu sesión en este navegador.', { si: 'Cerrar sesión', titulo: 'Cerrar sesión' })) { D.salir(); S.yo = null; S.eid = null; ir('#/entrar'); } };
    const mc = document.getElementById('miCuenta'); if (mc) mc.onclick = miCuenta;
    document.getElementById('tema').onclick = () => { if (T) T.alternarModo(); pintar(false); };
    const cr = document.getElementById('cintaReiniciar');
    if (cr) cr.onclick = async () => { if (await confirmar('Se borra todo lo que hiciste en la demo y vuelven los datos de ejemplo. Se cierra la sesión.', { si: 'Reiniciar demo', peligro: true })) { await D.reiniciar(); } };
    enlazar();
  }

  const EXT = { pantallas: {}, menu: [], cargar: [], inicio: [], ficha: [], cola: [], portalInicio: [], portalCargar: [] };
  const enlaces = [];
  function enlazar() { enlaces.splice(0).forEach(fn => { try { fn(); } catch (e) { falla(e); } }); }
  const luego = fn => enlaces.push(fn);

  const GUIA_V = '0.15.3';
  const GUIAS = new Set(['empresas', 'inicio', 'empleados', 'empleado', 'catalogos', 'usuarios', 'empresa', 'planilla', 'novedades', 'prestaciones', 'liquidaciones', 'pasivo', 'igss', 'isr', 'libro', 'informe', 'vacaciones', 'asistencia', 'portal', 'documentos', 'indicadores', 'asistente', 'evaluaciones', 'vacantes']);
  function guiaDeRuta(p) { if (p[0] === 'empresas') return 'empresas'; if (p[0] !== 'e' || !p[1]) return ''; const s = p[2] || 'inicio'; return SEC_DE[s] || s; }
  function ponerBirrete(p) {
    const id = guiaDeRuta(p || partesRuta());
    if (!GUIAS.has(id) || id !== 'empresas' && !(S.emp && S.rol) || app.querySelector('[data-guia]')) return;
    const h = app.querySelector('h1.m-titulo-pantalla') || app.querySelector('.rh-titulo-fila > :first-child') || app.querySelector('main h1, h1');
    if (!h) return;
    const b = `<button type="button" class="rh-birrete rh-birrete-guia" data-guia="${id}" title="Abre el video y los pasos de esta pantalla" aria-label="Ver el video y los pasos de esta pantalla"><span>${svg('birrete')}</span>Video y pasos</button>`;
    const f = h.closest('.rh-titulo-fila');
    if (f) f.insertAdjacentHTML('beforeend', b); else h.insertAdjacentHTML('afterend', `<div class="rh-titulo-fila rh-guia-sola">${b}</div>`);
  }
  let cargaGuia = null;
  async function abrirGuia(id) {
    try {
      window.RRHH_GUIAS_V = GUIA_V;
      if (!window.Guia) await (cargaGuia || (cargaGuia = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'guia.js?v=' + GUIA_V; s.onload = ok; s.onerror = () => mal(new Error('no cargó el reproductor')); document.head.appendChild(s); })));
      window.Guia.alIr = irGuia;
      await window.Guia.abrir(id);
    } catch (e) { cargaGuia = window.Guia ? cargaGuia : null; aviso('No se pudo abrir el video: ' + esc(e.message || String(e)), 'aviso', 7000); }
  }
  async function irGuia(d) {
    if (!d) return;
    if (d.ruta) { const r = d.ruta.replace('{eid}', encodeURIComponent(S.eid || '')); if (location.hash !== r) ir(r); }
    if (!d.foco) return;
    const t0 = Date.now(); let el = null;
    while (Date.now() - t0 < 4000) { el = document.querySelector(d.foco); if (el && el.getClientRects().length) break; el = null; await new Promise(r => setTimeout(r, 120)); }
    if (!el) return;
    for (let x = el.parentElement; x; x = x.parentElement) if (x.tagName === 'DETAILS' && !x.open) x.open = true;
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.classList.remove('rh-guia-foco'); void el.offsetWidth; el.classList.add('rh-guia-foco');
    setTimeout(() => el.classList.remove('rh-guia-foco'), 1700);
    if (d.clic) el.click();
  }
  function encabezado(etiqueta, titulo, sub, botones = '') {
    return `<div class="rh-cabeza"><div class="rh-cabeza-txt"><div class="m-etiqueta">${etiqueta}</div><div class="rh-titulo-fila"><h1 class="m-titulo-pantalla">${titulo}</h1>${recargarBtn()}</div>${sub ? `<p class="m-texto-suave">${sub}</p>` : ''}</div>${botones ? `<div class="rh-botones">${botones}</div>` : ''}</div>`;
  }
  function recargarBtn(que = 'esta pantalla') {
    return `<button type="button" class="rh-recargar" data-recargar title="${esc('Volver a leer ' + que + ' y confirmar que lo guardado quedó')}" aria-label="${esc('Volver a leer ' + que)}">${svg('recargar')}</button>`;
  }
  const HUELLA = [['empresa', 'los datos de la empresa'], ['empleados', 'los empleados'], ['periodos', 'los períodos de trabajo'], ['docs', 'los documentos'], ['cambios', 'la historia de cambios'], ['cat', 'los catálogos'], ['miembros', 'los usuarios'], ['empresas', 'las empresas']];
  function huella() {
    const h = {};
    HUELLA.forEach(([k]) => { h[k] = JSON.stringify(k === 'empresa' ? S.emp : S[k] || null); });
    const c = document.getElementById('contenido');
    h.pantalla = c ? [...c.children].filter(x => !x.classList.contains('rh-demo-cinta')).map(x => x.innerText).join('\n') : '';
    return h;
  }
  async function recargarPantalla(b) {
    if (b.classList.contains('girando')) return;
    b.classList.add('girando');
    b.disabled = true;
    const antes = huella();
    const espera = new Promise(r => setTimeout(r, 450));
    try {
      await espera;
      await pintar(false);
      const despues = huella();
      const cambio = HUELLA.filter(([k]) => antes[k] !== despues[k]).map(([, t]) => t);
      if (cambio.length) aviso('Se volvió a leer. Cambió: ' + esc(cambio.join(', ')) + '.', 'exito', 6000);
      else if (antes.pantalla !== despues.pantalla) aviso('Se volvió a leer. Cambió lo que se ve en esta pantalla.', 'exito', 6000);
      else aviso('Al día: lo guardado es lo que ves.', 'exito', 3000);
    } catch (e) { falla(e); }
    finally { b.classList.remove('girando'); b.disabled = false; }
  }
  const btn = (id, txt, ico, clase = 'm-btn-secundario', titulo = txt, extra = '') => `<button type="button" class="m-btn ${clase}" id="${id}" title="${esc(titulo)}" ${extra}>${ico ? svg(ico) : ''}<span>${esc(txt)}</span></button>`;

  function pantallaNoExiste(txt) {
    return `<div class="m-tarjeta m-vacio rh-vacio"><span class="m-logo" aria-hidden="true"></span><b>No se encontró</b><span>${esc(txt || 'Esa pantalla no existe o tu rol no la ve.')}</span><a class="m-btn m-btn-secundario" href="#/" title="Volver al inicio">Volver al inicio</a></div>`;
  }
  function pantallaCerrada() {
    luego(() => { const b = document.getElementById('volverEmpresas'); if (b) b.onclick = () => ir('#/empresas'); });
    return `<div class="m-tarjeta rh-cerrada m-con-marca">
      <span class="rh-candado">${svg('candado')}</span>
      <div><div class="m-etiqueta">Acceso de la firma cerrado</div><h1 class="m-titulo-pantalla">${esc(S.emp.nombre)}</h1>
      <p class="rh-txt">El administrador de la empresa cerró el acceso de la firma. Sus empleados, documentos y planilla no se ven desde aquí.</p>
      <p class="m-texto-suave">Solo su administrador lo vuelve a abrir, en «Datos de la empresa».</p>
      ${btn('volverEmpresas', 'Volver a Empresas', 'atras', 'm-btn-secundario', 'Regresa a la lista de empresas')}</div>
    </div>`;
  }

  const numCodigo = c => { const m = String(c || '').match(/(\d+)(?!.*\d)/); return m ? Number(m[1]) : Infinity; };
  const ordenEmp = (a, b) => (numCodigo(a.codigo_firma) - numCodigo(b.codigo_firma)) || String(a.codigo_firma || '').localeCompare(String(b.codigo_firma || ''), 'es') || String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es');
  function rolEmp(e) { const mio = S.yo.membresias.find(m => m.empresa_id === e.id); return mio ? mio.rol : (S.yo.firma && e.acceso_firma ? 'firma' : null); }
  const editaEmp = e => ['admin', 'firma'].includes(rolEmp(e));
  function pantallaEmpresas() {
    const esFirma = S.yo.firma;
    const todas = S.empresas.slice().sort(ordenEmp);
    const nBaja = todas.filter(e => e.estado === 'baja').length;
    const est = nBaja ? S.empEst : 'todas';
    const lista = todas.filter(e => est === 'todas' || (est === 'baja') === (e.estado === 'baja'));
    const q = sinTildes(S.empQ);
    const vis = lista.filter(e => !q || sinTildes([e.nombre, e.comercial, e.nit, e.codigo_firma, e.patronal_igss].join(' ')).includes(q));
    [...S.empMarc].forEach(k => { const e = todas.find(x => x.id === k); if (!e || !editaEmp(e)) S.empMarc.delete(k); });
    const marcables = esFirma ? vis.filter(editaEmp) : [];
    const marc = todas.filter(e => S.empMarc.has(e.id));
    const conMarca = marcables.length > 1 || marc.length > 0;
    const filtrado = !!q || (nBaja > 0 && est !== 'todas');
    const nomE = e => e.comercial || e.nombre;
    const volver = sel => pintar(false).then(() => { const x = sel && app.querySelector(sel); if (x) x.focus({ preventScroll: true }); });
    luego(() => {
      const n = document.getElementById('nuevaEmpresa');
      if (n) n.onclick = abrirAltaEmpresa;
      const b = document.getElementById('buscarEmpresas');
      if (b) b.oninput = () => { S.empQ = b.value; const pos = b.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarEmpresas'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      app.querySelectorAll('[data-emp-est]').forEach(x => { x.onclick = () => { S.empEst = x.dataset.empEst; volver(`[data-emp-est="${x.dataset.empEst}"]`); }; });
      app.querySelectorAll('[data-entrar]').forEach(x => { x.onclick = () => ir('#/e/' + encodeURIComponent(x.dataset.entrar)); });
      app.querySelectorAll('[data-editar-emp]').forEach(x => { x.onclick = () => editarCliente(todas.find(e => e.id === x.dataset.editarEmp)); });
      app.querySelectorAll('[data-cerrada-emp]').forEach(x => { x.onclick = () => { const e = todas.find(z => z.id === x.dataset.cerradaEmp); aviso(`${esc(nomE(e))} cerró el acceso de la firma. Solo su administrador lo vuelve a abrir; mientras tanto no se puede editar.`, 'aviso', 7000); }; });
      app.querySelectorAll('[data-marcar-emp]').forEach(c => { c.onchange = () => { c.checked ? S.empMarc.add(c.dataset.marcarEmp) : S.empMarc.delete(c.dataset.marcarEmp); volver(`[data-marcar-emp="${c.dataset.marcarEmp}"]`); }; });
      const mt = document.getElementById('empMarcarTodas');
      if (mt) mt.onchange = () => { marcables.forEach(e => mt.checked ? S.empMarc.add(e.id) : S.empMarc.delete(e.id)); volver('#empMarcarTodas'); };
      const mq = document.getElementById('empMasaQuitar'); if (mq) mq.onclick = () => { S.empMarc.clear(); volver('#empMarcarTodas'); };
      const mb = document.getElementById('empMasaBaja'); if (mb) mb.onclick = () => masaEstado(marc.filter(e => e.estado !== 'baja'), true);
      const ma = document.getElementById('empMasaActivar'); if (ma) ma.onclick = () => masaEstado(marc.filter(e => e.estado === 'baja'), false);
      app.querySelectorAll('[data-empresa]').forEach(li => {
        li.onclick = ev => {
          if (ev.target.closest('button, a, input, select, textarea, summary, label')) return;
          const sel = window.getSelection ? String(window.getSelection()) : '';
          if (sel.trim()) return;
          ir('#/e/' + encodeURIComponent(li.dataset.empresa));
        };
      });
    });
    const filas = vis.map(e => {
      const mio = S.yo.membresias.find(m => m.empresa_id === e.id);
      const abierta = !!mio || e.acceso_firma;
      const baja = e.estado === 'baja';
      const n = S.conteos[e.id];
      const paq = e.paquete ? `${esc(txtOp('paquete', e.paquete))} · <span class="rh-q1">${esc(cuotaPlanTxt(e))}</span>${planCancelado(e) ? ' ' + chipCancelado(e) : ''}` : '—';
      const que = abierta ? `Entrar a ${e.nombre}` : `Ver por qué no se puede entrar a ${e.nombre}`;
      const lapiz = editaEmp(e) ? `<button type="button" class="m-icono-btn" data-editar-emp="${esc(e.id)}" title="${esc(`Edita los datos, los usuarios, el logo y el sello de ${nomE(e)}${esFirma ? ', y si está activa o de baja' : ''}`)}" aria-label="${esc('Editar ' + nomE(e))}">${svg('lapiz')}</button>`
        : esFirma ? `<button type="button" class="m-icono-btn rh-apagado" data-cerrada-emp="${esc(e.id)}" aria-disabled="true" title="${esc(`${nomE(e)} cerró el acceso de la firma: solo su administrador lo vuelve a abrir`)}" aria-label="${esc('No se puede editar ' + nomE(e))}">${svg('lapiz')}</button>` : '';
      const casilla = !conMarca ? '' : marcables.includes(e) ? `<label class="rh-marca" title="${esc('Marcar ' + nomE(e))}"><input type="checkbox" data-marcar-emp="${esc(e.id)}" ${S.empMarc.has(e.id) ? 'checked' : ''} aria-label="${esc('Marcar ' + nomE(e))}"></label>` : `<span class="rh-marca" title="${esc(`${nomE(e)} cerró el acceso de la firma: no se puede marcar`)}"></span>`;
      return `<li class="rh-empresa${abierta ? '' : ' es-cerrada'}${baja ? ' rh-de-baja' : ''}${S.empMarc.has(e.id) ? ' marcado' : ''}" data-empresa="${esc(e.id)}" title="${esc(que)}">
        ${casilla}<span class="m-codigo rh-insignia">${esc(iniciales(e.comercial || e.nombre))}</span>
        <span class="rh-empresa-txt"><b>${esc(e.nombre)}</b><small>${e.codigo_firma ? esc(e.codigo_firma) + ' · ' : ''}NIT ${esc(e.nit || '—')} · Patronal ${esc(e.patronal_igss || '—')}</small></span>
        <span class="rh-empresa-dato"><small>Empleados activos</small><b>${abierta ? (n || 0) : '—'}</b></span>
        ${esFirma ? `<span class="rh-empresa-dato"><small>Paquete</small><b>${paq}</b></span>` : `<span class="rh-empresa-dato"><small>Tu rol</small><b>${esc(mio ? D.ROLES[mio.rol] : '—')}</b></span>`}
        <span class="rh-empresa-chips">${esFirma ? `<span class="m-estado ${e.acceso_firma ? 'aprobado' : 'pendiente'} rh-acceso-chip" title="${e.acceso_firma ? 'El cliente dejó abierto el acceso de la firma' : 'El cliente cerró el acceso de la firma'}">${svg(e.acceso_firma ? 'abierto' : 'candado')}${e.acceso_firma ? 'Acceso abierto' : 'Acceso cerrado'}</span>` : ''}${baja ? '<span class="m-estado error rh-acceso-chip" title="No se borró nada: se vuelve a activar con su lápiz">De baja</span>' : ''}</span>
        <span class="rh-empresa-acc">${lapiz}<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-entrar="${esc(e.id)}" title="${esc(que)}">${abierta ? 'Entrar' : 'Ver'}${svg('flecha')}</button></span>
      </li>`;
    }).join('');
    const nM = marc.length, nAct = marc.filter(e => e.estado !== 'baja').length, nBj = nM - nAct;
    const todasM = marcables.length > 0 && marcables.every(e => S.empMarc.has(e.id));
    const barra = conMarca ? `<div class="rh-masa${nM ? ' activa' : ''}">
      <label class="rh-check" title="${filtrado ? 'Marca o desmarca solo las empresas que se ven' : 'Marca o desmarca todas las empresas'}"><input type="checkbox" id="empMarcarTodas" ${todasM ? 'checked' : ''}><span>${nM ? `${nM} ${nM === 1 ? 'marcada' : 'marcadas'}` : `${filtrado ? 'Marcar todas las que se ven' : 'Marcar todas'} · ${marcables.length}`}</span></label>
      ${nM ? `<span class="rh-botones">
        ${nAct ? `<button type="button" class="m-chip-accion" id="empMasaBaja" title="${nAct === 1 ? 'La marcada queda' : `Las ${nAct} marcadas quedan`} de baja. No se borra nada">Dar de baja · ${nAct}</button>` : ''}
        ${nBj ? `<button type="button" class="m-chip-accion" id="empMasaActivar" title="${nBj === 1 ? 'La marcada de baja vuelve' : `Las ${nBj} marcadas de baja vuelven`} a quedar activas">Volver a activar · ${nBj}</button>` : ''}
        <button type="button" class="m-chip-accion" id="empMasaQuitar" title="Quita las marcas sin cambiar nada">Desmarcar</button></span>` : ''}
    </div>` : '';
    const chipsEst = nBaja ? `<div class="rh-chips" role="group" aria-label="Qué empresas ver">${[['activa', 'Activas', todas.length - nBaja, 'Ver solo las empresas activas'], ['baja', 'De baja', nBaja, 'Ver solo las empresas de baja'], ['todas', 'Todas', todas.length, 'Ver todas las empresas']].map(([k, t, c, ti]) => `<button type="button" class="m-chip" data-emp-est="${k}" aria-pressed="${est === k}" title="${ti}">${t} <span class="rh-chip-n">${c}</span></button>`).join('')}</div>` : '';
    return encabezado(esFirma ? esc(C.firma) : 'Mis empresas', esFirma ? 'Empresas' : 'Elige una empresa', esFirma ? `${todas.length} ${todas.length === 1 ? 'empresa usa' : 'empresas usan'} ${esc(C.nombre)}, en orden de su código. Las de acceso cerrado no muestran sus datos.` : '',
      esFirma ? btn('nuevaEmpresa', 'Nueva empresa', 'mas', 'm-btn-primario', 'Dar de alta una empresa e invitar a su administrador') : '') +
      `<div class="m-tarjeta rh-lista">
        ${chipsEst}
        ${lista.length > 6 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarEmpresas" type="search" placeholder="Buscar por nombre, NIT, patronal o código" value="${esc(S.empQ)}" aria-label="Buscar empresa"></div>` : ''}
        ${vis.length ? barra + `<ul class="rh-empresas${conMarca ? ' con-marca' : ''}">${filas}</ul>` : `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>${lista.length ? 'Ninguna coincide' : todas.length ? 'No hay empresas aquí' : 'Todavía no hay empresas'}</b><span>${lista.length ? 'Prueba con otra parte del nombre o el NIT.' : todas.length ? 'Cambia de grupo arriba.' : 'Da de alta la primera con «Nueva empresa».'}</span></div>`}
      </div>`;
  }
  async function masaEstado(lista, baja) {
    if (!lista.length) return;
    const nombres = lista.map(e => `<li>${esc(e.comercial || e.nombre)}</li>`).join('');
    const ok = await confirmar(`${baja ? 'Quedan de baja' : 'Vuelven a quedar activas'}:<ul class="rh-lista-corta">${nombres}</ul>${baja ? 'No se borra nada: salen aparte en la lista y se vuelven a activar cuando quiera.' : ''}`, { si: baja ? `Dar de baja · ${lista.length}` : `Activar · ${lista.length}`, titulo: baja ? 'Dar de baja' : 'Volver a activar', peligro: baja });
    if (!ok) return;
    let n = 0;
    for (const e of lista) { try { await D.guardar('empresas', { id: e.id, estado: baja ? 'baja' : 'activa' }); n++; } catch (err) { falla(err); } }
    S.empMarc.clear();
    aviso(baja ? `Listo: ${n} ${n === 1 ? 'empresa quedó' : 'empresas quedaron'} de baja. No se borró nada.` : `Listo: ${n} ${n === 1 ? 'empresa volvió' : 'empresas volvieron'} a quedar activas.`, 'exito');
    pintar(false);
  }

  const CAMPOS_EMPRESA = [
    { k: 'nombre', l: 'Razón social', req: 1, ancho: 1 }, { k: 'comercial', l: 'Nombre comercial' }, { k: 'nit', l: 'NIT', ph: '1234567-8' },
    { k: 'codigo_firma', l: 'Código del portal', ph: 'AUD-029', ayuda: 'Lo escriben los empleados para entrar a su portal; también va en los QR' },
    { k: 'patronal_igss', l: 'Número patronal (IGSS)', num: 1 }, { k: 'telefono', l: 'Teléfono', num: 1 }, { k: 'direccion', l: 'Dirección', ancho: 1 },
    { k: 'correo', l: 'Correo de la empresa', tipo: 'correo' }, { k: 'contacto_igss', l: 'Contacto para el IGSS', ayuda: 'Nombre de quien atiende en el centro de trabajo' },
    { k: 'zona_igss', l: 'Zona (IGSS)', num: 1, ayuda: 'Solo el número' }, { k: 'departamento_igss', l: 'Departamento (IGSS)', tipo: 'igss', cat: 'dep', cuenta: 'departamento|departamentos', ayuda: 'Escriba el código o el nombre' }, { k: 'municipio_igss', l: 'Municipio (IGSS)', tipo: 'igss', cat: 'mun', cuenta: 'municipio|municipios', ayuda: 'Solo los del departamento escogido' }, { k: 'actividad_igss', l: 'Actividad económica (IGSS)', tipo: 'igss', cat: 'act', cuenta: 'actividad|actividades', ayuda: 'Escriba el código o parte del nombre', ancho: 1 },
    { k: 'frecuencia_pago', l: 'Frecuencia de pago', tipo: 'select', ayuda: 'Se puede cambiar por grupo cuando llegue la planilla' }, { k: 'representante_legal', l: 'Representante legal', ayuda: 'Firma los contratos y las cartas' }, { k: 'cargo_representante', l: 'Cargo de quien firma', ph: 'Gerente General y Representante Legal' }, { k: 'ciudad_documentos', l: 'Lugar de los documentos', ph: 'Mixco', ayuda: 'Va antes de la fecha en las cartas' }, { k: 'libro_autorizacion', l: 'Autorización del libro de salarios', ayuda: 'El número de la resolución del MINTRAB' }, { k: 'libro_folio_inicial', l: 'Primer folio del libro', num: 1, ayuda: 'El número de la primera hoja autorizada' }, { k: 'aguinaldo_pago', l: 'Pago del aguinaldo', tipo: 'select', ayuda: 'La ley permite pagarlo todo en diciembre o la mitad en diciembre y la otra en enero' }, { k: 'salario_minimo', l: 'Salario mínimo que le aplica', tipo: 'select', ayuda: 'El asistente revisa que nadie gane menos (Acuerdo Gubernativo 256-2025)' }, { k: 'paquete', l: 'Paquete', tipo: 'select' }
  ];
  function mostrarCodigo(nombre, correo, codigo) {
    const url = location.origin + location.pathname;
    const texto = `Hola${nombre && nombre !== correo ? ' ' + String(nombre).split(' ')[0] : ''}. Le damos acceso a ${C.nombre}. Entre a ${url}, toque «Tengo un código de invitación» y escriba su correo (${correo}) y este código: ${codigo}. Ahí crea su contraseña. El código vence en 14 días.`;
    ventana({ titulo: 'Código de invitación', sub: esc(`Para ${nombre || correo}. Entrégueselo: no se vuelve a mostrar.`), ancho: 520,
      cuerpo: `<div class="rh-codigo-inv"><b class="m-cifra">${esc(codigo)}</b><small>Para ${esc(correo)} · vence en 14 días</small></div><p class="m-ayuda">Entra en ${esc(url)} con «Tengo un código de invitación» y crea su contraseña. Si se pierde, se invita otra vez y el código anterior deja de servir.</p>`,
      botones: [{ txt: 'Cerrar' }, { txt: 'WhatsApp', ico: 'telefono', clase: 'm-btn-secundario', titulo: 'Abre WhatsApp con las instrucciones y el código', accion: () => { window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener'); return false; } }, { txt: 'Copiar', ico: 'documento', clase: 'm-btn-primario', titulo: 'Copia las instrucciones con el código', accion: async () => { try { await navigator.clipboard.writeText(texto); aviso('Copiado.', 'exito', 2000); } catch (e) { aviso('No se pudo copiar: anótelo a mano.', 'aviso'); } return false; } }] });
  }
  function abrirOlvide() {
    const pre = (document.getElementById('eCorreo') || {}).value || '';
    ventana({ titulo: 'Cambiar la contraseña', sub: 'Le mandamos a su correo un enlace para escoger una contraseña nueva.', ancho: 460,
      cuerpo: `<div class="rh-form rh-form-1">
        <div class="m-campo"><label for="olCorreo">Su correo</label><input class="m-entrada" id="olCorreo" type="email" autocomplete="username" value="${esc(pre)}"><span class="m-ayuda">El mismo con el que entra a RRHH.</span></div>
      </div>`,
      botones: [{ txt: 'Cancelar', titulo: 'Cierra sin mandar nada' }, { txt: 'Mandar el enlace', clase: 'm-btn-primario', titulo: 'Manda a ese correo un enlace para cambiar la contraseña', accion: async v => {
        try { await D.pedirClave(v.cuerpo.querySelector('#olCorreo').value); } catch (e) { falla(e); return false; }
        aviso('Si ese correo tiene cuenta en RRHH, en unos minutos le llega un enlace para cambiar la contraseña. Revise también el correo no deseado.', 'exito', 10000);
      } }] });
  }
  function abrirClaveNueva() {
    const v = ventana({ titulo: 'Escoja su contraseña nueva', sub: 'Viene del enlace del correo. Al guardarla entra a RRHH.', ancho: 460,
      cuerpo: `<div class="rh-form rh-form-1">
        <div class="m-campo"><label for="cnClave">Contraseña nueva</label><div class="m-clave"><input class="m-entrada" id="cnClave" type="password" autocomplete="new-password"><button type="button" id="cnVer" title="Mostrar u ocultar la contraseña" aria-label="Mostrar contraseña">${svg('ojo')}</button></div><span class="m-ayuda">Por lo menos 8 letras o números.</span></div>
        <div class="m-campo"><label for="cnOtra">Escríbala otra vez</label><input class="m-entrada" id="cnOtra" type="password" autocomplete="new-password"></div>
      </div>`,
      botones: [{ txt: 'Cancelar', titulo: 'No cambia la contraseña y vuelve a la entrada' }, { txt: 'Guardar y entrar', clase: 'm-btn-primario', titulo: 'Guarda la contraseña nueva y entra a RRHH', accion: async v => {
        const a = v.cuerpo.querySelector('#cnClave').value, b = v.cuerpo.querySelector('#cnOtra').value;
        if (a.length < 8) { aviso('La contraseña debe tener por lo menos 8 letras o números.', 'aviso'); return false; }
        if (a !== b) { aviso('Las dos contraseñas no son iguales. Escríbalas otra vez.', 'aviso'); return false; }
        try { await D.claveNueva(a); } catch (e) { falla(e); return false; }
        S.recuperando = false;
        S.yo = await D.yo().catch(() => null);
        if (S.yo) { aviso('Listo, su contraseña quedó cambiada.', 'exito', 4500); ir(await rutaInicial()); return; }
        D.salir();
        aviso('Su contraseña quedó cambiada. Entre con su correo y la contraseña nueva.', 'exito', 8000);
        ir('#/entrar');
      } }],
      alAbrir: w => { w.cuerpo.querySelector('#cnVer').onclick = ev => { const t = w.cuerpo.querySelector('#cnClave').type === 'password' ? 'text' : 'password'; w.cuerpo.querySelectorAll('#cnClave, #cnOtra').forEach(i => { i.type = t; }); ev.currentTarget.setAttribute('aria-label', t === 'password' ? 'Mostrar contraseña' : 'Ocultar contraseña'); }; } });
    S.ventanaClave = v;
    v.alCerrar = () => {
      S.ventanaClave = null;
      if (!S.recuperando) return;
      S.recuperando = false;
      S.yo = null;
      D.salir();
      aviso('No se cambió la contraseña. Si la necesita, pida otro enlace en «¿Olvidaste tu contraseña?».', 'info', 7000);
      ir('#/entrar');
    };
  }
  function abrirAceptar() {
    ventana({ titulo: 'Tengo un código de invitación', sub: 'Con el código que le dio su empresa o la firma crea su contraseña.', ancho: 480,
      cuerpo: `<div class="rh-form rh-form-1">
        <div class="m-campo"><label for="acCorreo">Su correo</label><input class="m-entrada" id="acCorreo" type="email" autocomplete="username"></div>
        <div class="m-campo"><label for="acCodigo">Código</label><input class="m-entrada" id="acCodigo" autocapitalize="characters" autocomplete="one-time-code"></div>
        <div class="m-campo"><label for="acNombre">Su nombre</label><input class="m-entrada" id="acNombre" autocomplete="name"></div>
        <div class="m-campo"><label for="acClave">Contraseña nueva</label><input class="m-entrada" id="acClave" type="password" autocomplete="new-password"><span class="m-ayuda">Por lo menos 8 letras o números. Si ya tiene cuenta, escriba su contraseña de siempre.</span></div>
      </div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Entrar', clase: 'm-btn-primario', titulo: 'Crea su acceso y entra', accion: async v => {
        const val = id => v.cuerpo.querySelector('#' + id).value;
        try { S.yo = await D.aceptarInvitacion(val('acCorreo'), val('acCodigo'), val('acClave'), val('acNombre')); aviso('Bienvenido, ' + esc(S.yo.nombre.split(' ')[0]) + '.', 'exito', 3000); ir(await rutaInicial()); }
        catch (e) { falla(e); return false; }
      } }] });
  }

  let pideCli = null;
  function clientesFirma() {
    if (!EN_ERP) return Promise.resolve([]);
    return new Promise(res => {
      const t = setTimeout(() => { pideCli = null; res([]); }, 2500);
      pideCli = l => { clearTimeout(t); pideCli = null; res(Array.isArray(l) ? l : []); };
      alERP({ pedirClientes: true });
    });
  }
  const nitLimpio = v => String(v == null ? '' : v).replace(/[^0-9kK]/g, '').toUpperCase();
  const lugarPlano = v => String(v == null ? '' : v).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/quetzaltenango/g, 'quezaltenango').replace(/[^a-z0-9]+/g, ' ').trim();
  function igssPorNombre(cat, nombre, dep) {
    const n = lugarPlano(nombre); if (!n) return '';
    const f = igssLista(cat, dep).find(x => lugarPlano(x[1]) === n);
    return f ? f[0] : '';
  }
  function campoFirmaHTML(lista, enRRHH) {
    const ops = lista.slice().sort((a, b) => (numCodigo(a.codigo) - numCodigo(b.codigo)) || String(a.codigo || '').localeCompare(String(b.codigo || ''), 'es') || String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es')).map(c => {
      const ya = c.nit && enRRHH.has(nitLimpio(c.nit));
      const sub = [c.nit ? 'NIT ' + c.nit : '', c.telefono ? 'Tel. ' + c.telefono : '', ya ? 'Ya está en RRHH' : ''].filter(Boolean).join(' · ');
      const clave = [c.codigo, nitLimpio(c.nit), String(c.telefono || '').replace(/\D/g, ''), c.razon_social, c.individual, c.comercial].filter(Boolean).join(' ');
      return `<option value="${esc(c.id)}" data-clave="${esc(clave)}" data-sub="${esc(sub)}"${ya ? ' disabled' : ''}>${esc((c.codigo ? c.codigo + ' · ' : '') + (c.nombre || c.razon_social || 'Sin nombre'))}</option>`;
    }).join('');
    return `<div class="m-campo rh-ancho rh-cliente-firma"><label for="c_cliente_firma">Cliente de la firma</label><select class="m-entrada" id="c_cliente_firma" data-buscar data-buscar-cuenta="cliente|clientes" data-buscar-ph="NIT, nombre, código o teléfono" title="Escoja un cliente de la firma para llenar sus datos"><option value="">—</option>${ops}</select><span class="m-ayuda">Llena lo que la firma ya tiene de ese cliente. Revise y complete antes de dar de alta.</span></div>`;
  }
  function llenarDeFirma(raiz, c) {
    let n = 0;
    const pon = (k, v) => {
      const el = raiz.querySelector(`[name="${k}"]`);
      if (!el || v == null || String(v).trim() === '') return;
      const t = String(v).trim();
      if (el.tagName === 'SELECT' && ![...el.options].some(o => o.value === t)) return;
      el.value = t; n++;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const razon = c.razon_social || c.nombre || '';
    pon('nombre', razon);
    pon('comercial', c.comercial || (c.nombre && c.nombre !== razon ? c.nombre : ''));
    pon('nit', c.nit);
    pon('codigo_firma', c.codigo_firma);
    pon('patronal_igss', String(c.patronal || '').replace(/\D/g, ''));
    pon('telefono', c.telefono);
    pon('direccion', c.direccion);
    pon('correo', c.correo);
    const dep = igssPorNombre('dep', c.departamento);
    pon('departamento_igss', dep);
    if (dep) pon('municipio_igss', igssPorNombre('mun', c.municipio, dep));
    pon('actividad_igss', igssPorNombre('act', c.actividad));
    pon('representante_legal', c.representante);
    pon('cargo_representante', c.cargo);
    pon('ciudad_documentos', c.municipio);
    return n;
  }
  async function abrirAltaEmpresa() {
    await IGSS_CAT;
    const firma = await clientesFirma();
    const enRRHH = new Set();
    if (firma.length) { try { (await D.listar('empresas')).forEach(e => { if (e.nit) enRRHH.add(nitLimpio(e.nit)); }); } catch (e) { enRRHH.clear(); } }
    const admin = [{ k: 'admin_nombre', l: 'Nombre del administrador' }, { k: 'admin_correo', l: 'Correo del administrador', tipo: 'correo' }];
    ventana({
      titulo: 'Nueva empresa', sub: 'Queda con el acceso de la firma abierto. Su administrador lo puede cerrar.', ancho: 720,
      cuerpo: `<div class="rh-form">${firma.length ? campoFirmaHTML(firma, enRRHH) : ''}${CAMPOS_EMPRESA.map(c => campoHTML(c, c.k === 'frecuencia_pago' ? 'mensual' : c.k === 'paquete' ? 'hasta10' : '')).join('')}</div>
        <h3 class="m-seccion-titulo rh-sub">Administrador del cliente</h3>
        <div class="rh-form">${admin.map(c => campoHTML(c, '')).join('')}</div>
        <p class="m-ayuda">${D.demo ? 'En la demo no se manda correo: la persona entra con ese correo y la contraseña demo.' : 'Le sale un código de invitación para entregárselo. Con él crea su contraseña.'}</p>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Dar de alta', clase: 'm-btn-primario', ico: 'alta', titulo: 'Crea la empresa con sus catálogos básicos e invita al administrador', accion: async v => {
        const f = leerForm(v.cuerpo, CAMPOS_EMPRESA), a = leerForm(v.cuerpo, admin);
        if (f.codigo_firma != null) f.codigo_firma = String(f.codigo_firma).replace(/\s+/g, '').toUpperCase();
        if (!f.nombre) { aviso('Escribe la razón social.', 'aviso'); return false; }
        if (f.nit && !D.nitValido(f.nit)) aviso('El NIT no pasa la verificación de su dígito. Se guardó igual; revísalo.', 'aviso', 7000);
        const e = await D.altaEmpresa(f, a.admin_correo ? { nombre: a.admin_nombre, correo: a.admin_correo } : null);
        aviso(`Listo: ${esc(e.nombre)} quedó dada de alta${a.admin_correo ? ' y su administrador invitado' : ''}.`, 'exito');
        ir('#/e/' + encodeURIComponent(e.id));
        if (e._codigo) setTimeout(() => mostrarCodigo(a.admin_nombre || a.admin_correo, a.admin_correo, e._codigo), 300);
      } }],
      alAbrir: v => {
        const sel = v.cuerpo.querySelector('#c_cliente_firma'); if (!sel) return;
        sel.addEventListener('change', () => {
          const c = firma.find(x => String(x.id) === sel.value); if (!c) return;
          const n = llenarDeFirma(v.cuerpo, c);
          aviso(n ? `Se llenaron ${n} datos de «${esc(c.nombre || c.razon_social)}». Revíselos antes de dar de alta.` : `La firma no tiene datos guardados de «${esc(c.nombre || c.razon_social)}».`, n ? 'exito' : 'aviso');
        });
      }
    });
  }

  async function ponerNombreERP(n) {
    const nombre = String(n || '').replace(/\s+/g, ' ').trim();
    if (!nombre || !S.yo || nombre === String(S.yo.nombre || '').trim()) return;
    try { await D.guardar('usuarios', { id: S.yo.id, nombre }); S.yo = await D.yo().catch(() => S.yo); pintar(false); } catch (e) { return; }
  }
  const TITULO = /^(lic|licda|licenciad[oa]|ing|inga|dr|dra|arq|sr|sra|srta|pc|mba|msc|mtro|mtra)\.?$/i;
  const comoSaludo = () => { const ps = String(S.yo.nombre || '').trim().split(/\s+/).filter(Boolean); return String(S.yo.saludo || '').trim() || (TITULO.test(ps[0] || '') && ps[1] ? ps[0] + ' ' + ps[1] : ps[0] || ''); };
  const CAMPOS_CUENTA = [
    { k: 'nombre', l: 'Nombre completo', req: 1, ancho: 1, ayuda: 'Sale en Usuarios, en la bitácora y en las firmas' },
    { k: 'saludo', l: 'Cómo le saludamos', ph: 'Lic. Ejemplo', ayuda: 'Sale en el saludo de Inicio. Si lo deja vacío, va su primer nombre' }
  ];
  function miCuenta() {
    ventana({
      titulo: 'Mi cuenta', sub: esc(S.yo.correo || ''), ancho: 520,
      cuerpo: `<div class="rh-form">${CAMPOS_CUENTA.map(c => campoHTML(c, S.yo[c.k] || '')).join('')}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', ico: 'alta', titulo: 'Guarda su nombre y cómo le saludamos', accion: async v => {
        const f = leerForm(v.cuerpo, CAMPOS_CUENTA);
        const nombre = String(f.nombre || '').replace(/\s+/g, ' ').trim();
        if (!nombre) { aviso('Escriba su nombre.', 'aviso'); return false; }
        await D.guardar('usuarios', { id: S.yo.id, nombre, saludo: String(f.saludo || '').replace(/\s+/g, ' ').trim() });
        S.yo = await D.yo().catch(() => S.yo);
        aviso('Listo: se guardó su nombre.', 'exito', 3000);
        pintar(false);
      } }]
    });
  }

  function pantallaInicio() {
    const hoy = hoyISO();
    const activos = S.empleados.filter(e => e.estado !== 'baja');
    const perfiles = activos.map(e => ({ e, p: perfil(e) }));
    const prom = perfiles.length ? Math.round(perfiles.reduce((s, x) => s + x.p.pct, 0) / perfiles.length) : 0;
    const completos = perfiles.filter(x => x.p.pct === 100).length;
    const porVencer = [];
    S.docs.forEach(d => { if (d.vence) { const n = diasHasta(d.vence); if (n <= 60) { const e = S.empleados.find(x => x.id === d.empleado_id); if (e && e.estado !== 'baja') porVencer.push({ e, txt: d.tipo, n, fecha: d.vence }); } } });
    activos.forEach(e => { if ((e.tipo_contrato === 'plazo_fijo' || e.tipo_contrato === 'obra') && e.fecha_fin_contrato) { const n = diasHasta(e.fecha_fin_contrato); if (n <= 60) porVencer.push({ e, txt: 'Fin del contrato', n, fecha: e.fecha_fin_contrato, contrato: 1 }); } });
    porVencer.sort((a, b) => a.n - b.n);
    const mes = Number(hoy.slice(5, 7));
    const cumple = activos.filter(e => e.fecha_nacimiento && Number(e.fecha_nacimiento.slice(5, 7)) === mes).sort((a, b) => a.fecha_nacimiento.slice(8) - b.fecha_nacimiento.slice(8));
    const contratos = porVencer.filter(x => x.contrato).length;
    const h = new Date().getHours();
    const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
    const eid = encodeURIComponent(S.eid);
    luego(() => {
      const n = document.getElementById('nuevoEmpleado'); if (n) n.onclick = abrirNuevoEmpleado;
      const v = document.getElementById('verEmpleados'); if (v) v.onclick = () => ir(`#/e/${eid}/empleados`);
      app.querySelectorAll('[data-emp]').forEach(x => { x.onclick = () => ir(`#/e/${eid}/empleado/${encodeURIComponent(x.dataset.emp)}`); });
      if (EXT.inicioEnlazar) EXT.inicioEnlazar();
    });
    const kpi = (clase, etiqueta, ico, valor, pie, nota, barra) => `<div class="m-kpi-tarjeta ${clase}"><div class="m-kpi-cabeza"><span class="m-etiqueta">${etiqueta}</span><span class="m-kpi-icono">${svg(ico)}</span></div><span class="m-kpi-valor m-cifra">${valor}</span>${barra != null ? `<div class="m-avance-barra"><span style="transform: scaleX(${barra})"></span></div>` : ''}<div class="m-kpi-pie"><span>${pie}</span>${nota ? `<span class="m-kpi-nota">${nota}</span>` : ''}</div></div>`;
    const fila = (e, der, sub) => `<li><button type="button" class="rh-fila-btn" data-emp="${esc(e.id)}" title="Abrir la ficha de ${esc(nombreDe(e))}"><span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(e)))}</span><span class="rh-fila-txt"><b>${esc(nombreDe(e))}</b><small>${sub}</small></span><span class="rh-fila-der">${der}</span></button></li>`;
    const incompletos = perfiles.filter(x => x.p.pct < 100).sort((a, b) => a.p.pct - b.p.pct).slice(0, 6);
    return `<div class="m-inicio">
        <div>
          <div class="m-etiqueta rh-saludo-fecha">${esc(fechaLarga(hoy))}</div>
          <div class="rh-titulo-fila"><h3 class="rh-saludo">${saludo}, <em>${esc(comoSaludo())}</em></h3>${recargarBtn('el inicio de la empresa')}</div>
          <p>${esJefe() ? `Tu equipo de ${esc(catNombre('departamento_id', (S.yo.membresias.find(m => m.empresa_id === S.eid) || {}).departamento_id) || 'tu área')} tiene <b>${activos.length}</b> ${activos.length === 1 ? 'persona' : 'personas'}.` : `${esc(S.emp.nombre)} tiene <b>${activos.length} ${activos.length === 1 ? 'empleado activo' : 'empleados activos'}</b>${porVencer.length ? ` y <b>${porVencer.length} ${porVencer.length === 1 ? 'cosa vence' : 'cosas vencen'}</b> en los próximos 60 días` : ''}.`}</p>
          <div class="m-inicio-acciones">${puedeTrabajar() ? btn('nuevoEmpleado', 'Nuevo empleado', 'mas', 'm-btn-primario', 'Agregar una persona al expediente') : ''}${btn('verEmpleados', esJefe() ? 'Ver mi equipo' : 'Ver empleados', 'personas', 'm-btn-secundario', 'Abrir la lista de empleados')}</div>
        </div>
        <div class="m-anillo" style="--p: ${prom}" role="img" aria-label="Perfiles completos en promedio: ${prom} por ciento"><span><b>${prom}%</b>perfiles<br>completos</span></div>
      </div>
      <div class="m-kpis">
        ${kpi('', 'Empleados activos', 'personas', activos.length, `${S.empleados.length - activos.length} de baja`, '')}
        ${kpi('exito', 'Perfiles por completar', 'alta', activos.length - completos, `${completos} de ${activos.length} ya completos`, '', activos.length ? completos / activos.length : 0)}
        ${kpi('aviso', 'Vence en 60 días', 'reloj', porVencer.length - contratos, 'documentos', porVencer.filter(x => !x.contrato && x.n < 0).length ? porVencer.filter(x => !x.contrato && x.n < 0).length + ' ya vencidos' : '')}
        ${kpi('laton', 'Contratos por terminar', 'documento', contratos, 'a plazo o por obra', '')}
      </div>
      <div class="rh-rejilla-2 rh-inicio-rejilla">
        ${EXT.inicio.filter(x => x.pos === 'antes').map(x => x.html()).join('')}
        <div class="m-tarjeta"><h2 class="m-seccion-titulo">Perfiles por completar</h2>${incompletos.length ? `<ul class="rh-filas">${incompletos.map(x => fila(x.e, `<span class="rh-pct" style="--p:${x.p.pct}">${x.p.pct}%</span>`, esc(x.p.faltan.slice(0, 3).join(' · ') + (x.p.faltan.length > 3 ? ` y ${x.p.faltan.length - 3} más` : '')))).join('')}</ul>` : '<p class="m-texto-suave">Todos los perfiles están completos.</p>'}</div>
        <div class="m-tarjeta"><h2 class="m-seccion-titulo">Por vencer</h2>${porVencer.length ? `<ul class="rh-filas">${porVencer.slice(0, 8).map(x => fila(x.e, `<span class="m-estado ${x.n < 0 ? 'error' : x.n <= 15 ? 'pendiente' : 'en-proceso'}">${x.n < 0 ? 'Venció hace ' + -x.n + (x.n === -1 ? ' día' : ' días') : x.n === 0 ? 'Vence hoy' : 'En ' + x.n + (x.n === 1 ? ' día' : ' días')}</span>`, esc(x.txt) + ' · ' + fecha(x.fecha))).join('')}</ul>` : '<p class="m-texto-suave">Nada vence en los próximos 60 días.</p>'}</div>
        ${EXT.inicio.length ? EXT.inicio.filter(x => x.pos === 'despues').map(x => x.html()).join('') : `<div class="m-tarjeta rh-fechas"><h2 class="m-seccion-titulo">Cumpleaños de ${MESES[mes - 1]}</h2>${cumple.length ? `<ul class="rh-filas">${cumple.map(e => fila(e, `<span class="rh-dia">${svg('pastel')}${Number(e.fecha_nacimiento.slice(8))}</span>`, esc(catNombre('puesto_id', e.puesto_id) || '—'))).join('')}</ul>` : `<p class="m-texto-suave">Nadie cumple años en ${MESES[mes - 1]}.</p>`}</div>`}
      </div>`;
  }

  function empleadosFiltrados() {
    const q = sinTildes(S.filtro.q);
    return S.empleados.filter(e => {
      if (S.filtro.estado === 'activo' && e.estado === 'baja') return false;
      if (S.filtro.estado === 'baja' && e.estado !== 'baja') return false;
      if (S.filtro.dep && e.departamento_id !== S.filtro.dep) return false;
      if (!q) return true;
      return sinTildes([nombreDe(e), e.codigo, e.dpi, e.nit, e.afiliacion_igss, catNombre('puesto_id', e.puesto_id), catNombre('departamento_id', e.departamento_id), e.telefono].join(' ')).includes(q.replace(/[\s-]/g, '')) || sinTildes([nombreDe(e), catNombre('puesto_id', e.puesto_id)].join(' ')).includes(q);
    });
  }

  function htmlListaEmpleados() {
    const vis = empleadosFiltrados();
    const marcables = puedeTrabajar();
    const todosMarcados = vis.length && vis.every(e => S.marcados.has(e.id));
    const nMarc = [...S.marcados].length;
    const barra = marcables ? `<div class="rh-masa${nMarc ? ' activa' : ''}">
      <label class="rh-check" title="Marcar o desmarcar todos los que se ven"><input type="checkbox" id="marcarTodos" ${todosMarcados ? 'checked' : ''}><span>${nMarc ? `${nMarc} ${nMarc === 1 ? 'marcado' : 'marcados'}` : 'Marcar todos'}</span></label>
      ${nMarc ? `<span class="rh-botones">
        <button type="button" class="m-chip-accion rh-salida" id="masaExcel" title="Baja un Excel con los marcados">${svg('excel')}Excel</button>
        <button type="button" class="m-chip-accion" id="masaDepto" title="Pone el mismo departamento a los marcados">Cambiar departamento</button>
        <button type="button" class="m-chip-accion" id="masaCentro" title="Pone el mismo centro de costo a los marcados">Cambiar centro de costo</button>
        <button type="button" class="m-chip-accion" id="masaQuitar" title="Desmarca todos">Desmarcar</button></span>` : ''}
    </div>` : '';
    if (!vis.length) return barra + `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>${S.empleados.length ? 'Nadie coincide' : 'Todavía no hay empleados'}</b><span>${S.empleados.length ? 'Cambia el filtro o busca con otra palabra.' : 'Agrégalos uno por uno o impórtalos desde Excel.'}</span></div>`;
    return barra + `<ul class="rh-empleados">${vis.map(e => {
      const p = perfil(e);
      return `<li class="rh-empleado${e.estado === 'baja' ? ' rh-de-baja' : ''}${S.marcados.has(e.id) ? ' marcado' : ''}" data-fila="${esc(e.id)}">
        ${marcables ? `<label class="rh-marca" title="Marcar a ${esc(nombreDe(e))}"><input type="checkbox" data-marcar="${esc(e.id)}" ${S.marcados.has(e.id) ? 'checked' : ''} aria-label="Marcar a ${esc(nombreDe(e))}"></label>` : ''}
        <button type="button" class="rh-empleado-abrir" data-abrir="${esc(e.id)}" title="Abrir la ficha de ${esc(nombreDe(e))}">
          <span class="m-avatar rh-avatar">${esc(iniciales(nombreDe(e)))}</span>
          <span class="rh-empleado-nombre"><b>${esc(nombreDe(e))}</b><small>${marcaReingreso(e)}${esc(e.codigo || '')} · ${esc(catNombre('puesto_id', e.puesto_id) || 'Sin puesto')}</small></span>
          <span class="rh-col rh-col-dep"><small>Departamento</small>${esc(catNombre('departamento_id', e.departamento_id) || '—')}</span>
          <span class="rh-col rh-col-ing"><small>Ingreso</small>${ingresoLista(e)}</span>
          ${e._recortado ? '' : `<span class="rh-col rh-col-sal m-cifra"><small>Salario</small>${Q(e.salario)}</span>`}
          <span class="rh-col rh-col-per"><small>Perfil</small><span class="rh-pct" style="--p:${p.pct}" title="${esc(p.faltan.length ? 'Falta: ' + p.faltan.join(', ') : 'Perfil completo')}">${p.pct}%</span></span>
          <span class="rh-col rh-col-est"><span class="m-estado ${e.estado === 'baja' ? 'error' : 'aprobado'}">${e.estado === 'baja' ? 'De baja' : 'Activo'}</span></span>
        </button>
      </li>`;
    }).join('')}</ul>`;
  }
  function enlazarLista() {
    const eid = encodeURIComponent(S.eid);
    app.querySelectorAll('[data-abrir]').forEach(b => { b.onclick = () => ir(`#/e/${eid}/empleado/${encodeURIComponent(b.dataset.abrir)}`); });
    app.querySelectorAll('[data-marcar]').forEach(c => { c.onchange = () => { c.checked ? S.marcados.add(c.dataset.marcar) : S.marcados.delete(c.dataset.marcar); repintarLista(); }; });
    const mt = document.getElementById('marcarTodos');
    if (mt) mt.onchange = () => { const vis = empleadosFiltrados(); if (mt.checked) vis.forEach(e => S.marcados.add(e.id)); else vis.forEach(e => S.marcados.delete(e.id)); repintarLista(); };
    const mq = document.getElementById('masaQuitar'); if (mq) mq.onclick = () => { S.marcados.clear(); repintarLista(); };
    const me = document.getElementById('masaExcel'); if (me) me.onclick = () => exportarExcel(S.empleados.filter(e => S.marcados.has(e.id)));
    const md = document.getElementById('masaDepto'); if (md) md.onclick = () => cambioEnMasa('departamento_id');
    const mc = document.getElementById('masaCentro'); if (mc) mc.onclick = () => cambioEnMasa('centro_costo_id');
  }
  function repintarLista() {
    const c = document.getElementById('listaEmpleados');
    if (!c) return;
    c.innerHTML = htmlListaEmpleados();
    const n = document.getElementById('cuentaFiltro');
    if (n) n.textContent = cuentaTxt();
    enlazarLista();
  }
  const cuentaTxt = () => { const n = empleadosFiltrados().length; return `${n} ${n === 1 ? 'persona' : 'personas'}`; };

  function pantallaEmpleados() {
    const deps = (S.cat.departamentos || []).slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const chip = (v, t) => `<button type="button" class="m-chip" data-estado="${v}" aria-pressed="${S.filtro.estado === v}" title="Ver ${t.toLowerCase()}">${t}</button>`;
    luego(() => {
      const b = document.getElementById('buscarEmpleados');
      b.oninput = () => { S.filtro.q = b.value; repintarLista(); };
      app.querySelectorAll('[data-estado]').forEach(x => { x.onclick = () => { S.filtro.estado = x.dataset.estado; app.querySelectorAll('[data-estado]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); repintarLista(); }; });
      const d = document.getElementById('filtroDep'); if (d) d.onchange = () => { S.filtro.dep = d.value; repintarLista(); };
      const n = document.getElementById('nuevoEmpleado'); if (n) n.onclick = abrirNuevoEmpleado;
      const i = document.getElementById('importarExcel'); if (i) i.onclick = abrirImportar;
      const te = document.getElementById('traerERP'); if (te) te.onclick = abrirTraerERP;
      const x = document.getElementById('exportarExcel'); if (x) x.onclick = () => exportarExcel(empleadosFiltrados());
      enlazarLista();
    });
    return encabezado(esc(S.emp.nombre), esJefe() ? 'Mi equipo' : 'Empleados', esJefe() ? 'Ves a las personas de tu área, sin salarios ni documentos.' : 'El expediente de cada persona: toca un nombre para abrir su ficha.',
      (puedeTrabajar() && EN_ERP ? btn('traerERP', 'Traer de la planilla del ERP', 'bajar', 'm-btn-secundario', 'Traer a las personas que esta empresa ya tiene en Planillas del ERP') : '') +
      (puedeTrabajar() ? btn('importarExcel', 'Importar Excel', 'subir', 'm-btn-secundario', 'Traer empleados desde un Excel con la plantilla') + btn('nuevoEmpleado', 'Nuevo empleado', 'mas', 'm-btn-primario', 'Agregar una persona al expediente') : '') +
      (esJefe() ? '' : btn('exportarExcel', 'Excel', 'excel', 'm-btn-secundario rh-salida', 'Baja un Excel con los que se ven en la lista'))) +
      `<div class="m-tarjeta rh-lista">
        <div class="rh-filtros">
          <div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarEmpleados" type="search" placeholder="Buscar por nombre, código, DPI, puesto o teléfono" value="${esc(S.filtro.q)}" aria-label="Buscar empleado"></div>
          <div class="rh-chips">${chip('activo', 'Activos')}${chip('baja', 'De baja')}${chip('todos', 'Todos')}</div>
          ${deps.length > 1 && !esJefe() ? `<select class="m-entrada rh-select-filtro" id="filtroDep" data-buscar data-buscar-cuenta="departamento|departamentos" aria-label="Filtrar por departamento" title="Filtrar por departamento"><option value="">Todos los departamentos</option>${deps.map(d => `<option value="${esc(d.id)}" ${S.filtro.dep === d.id ? 'selected' : ''}>${esc(d.nombre)}</option>`).join('')}</select>` : ''}
          <span class="m-texto-suave rh-cuenta" id="cuentaFiltro">${cuentaTxt()}</span>
        </div>
        <div id="listaEmpleados">${htmlListaEmpleados()}</div>
      </div>`;
  }

  async function cambioEnMasa(k) {
    const t = CAT_DE[k];
    const ids = [...S.marcados];
    const c = { k, l: D.ETIQUETAS[k], tipo: 'cat' };
    ventana({
      titulo: 'Cambiar ' + D.ETIQUETAS[k].toLowerCase(), sub: `A ${ids.length} ${ids.length === 1 ? 'persona marcada' : 'personas marcadas'}. Queda en la historia de cada una.`, ancho: 460,
      cuerpo: `<div class="rh-form rh-form-1">${campoHTML(c, '')}</div>${(S.cat[t] || []).length ? '' : `<p class="m-ayuda">Todavía no hay ${CAT_TXT[t][0].toLowerCase()}: agrégalos en Catálogos.</p>`}`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Cambiar a los marcados', clase: 'm-btn-primario', accion: async v => {
        const val = v.cuerpo.querySelector(`[name="${k}"]`).value;
        if (!val) { aviso('Elige uno de la lista.', 'aviso'); return false; }
        for (const i of ids) { const e = S.empleados.find(x => x.id === i); if (e) await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, [k]: val }); }
        aviso(`Listo: ${ids.length} ${ids.length === 1 ? 'persona quedó' : 'personas quedaron'} en ${esc(catNombre(k, val))}.`, 'exito');
      } }]
    });
  }

  function ingresoLista(e) {
    const ps = periodosDe(e), u = ps[ps.length - 1];
    return fecha(u ? u.inicio : e.fecha_ingreso);
  }
  function marcaReingreso(e) {
    const ps = periodosDe(e), u = ps[ps.length - 1];
    return ps.length > 1 ? `<span class="rh-reingreso" title="${esc(`${u.fin ? 'Su último período empezó' : 'Volvió a trabajar'} el ${fecha(u.inicio)}. Es su ${ordinal(ps.length)} período; entró por primera vez el ${fecha(ps[0].inicio)}.`)}">Reingreso</span>` : '';
  }
  const ordinal = n => n === 1 ? '1.er' : n === 3 ? '3.er' : n + '.º';
  function abrirNuevoEmpleado() {
    const campos = ['primer_nombre', 'segundo_nombre', 'primer_apellido', 'segundo_apellido', 'dpi', 'fecha_ingreso', 'departamento_id', 'puesto_id', 'tipo_contrato', 'salario'].map(k => TODOS_CAMPOS.find(c => c.k === k));
    const val = { fecha_ingreso: hoyISO(), tipo_contrato: 'indefinido' };
    ventana({
      titulo: 'Nuevo empleado', sub: 'Lo básico para empezar. Lo demás se completa en su ficha.', ancho: 640,
      cuerpo: `<div class="rh-form">${campos.map(c => campoHTML(c, val[c.k] || '')).join('')}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar y abrir la ficha', clase: 'm-btn-primario', ico: 'alta', accion: async v => {
        const f = leerForm(v.cuerpo, campos);
        if (!f.primer_nombre && !f.primer_apellido) { aviso('Escribe al menos el nombre.', 'aviso'); return false; }
        const antes = f.dpi ? S.empleados.find(x => x.dpi === f.dpi && x.estado === 'baja') : null;
        if (antes) {
          const ps = periodosDe(antes), u = ps[ps.length - 1];
          if (await confirmar(`<b>${esc(nombreDe(antes))}</b> ya trabajó aquí (${esc(antes.codigo || '')}, de baja desde el ${fecha(antes.fecha_baja || (u && u.fin))}). Su reingreso se registra en su misma ficha, con su historia y su código; el tiempo fuera no cuenta.`, { si: 'Registrar su reingreso', titulo: 'Ya trabajó aquí' })) {
            abrirReingreso(antes, { fecha: f.fecha_ingreso, departamento_id: f.departamento_id, puesto_id: f.puesto_id, tipo_contrato: f.tipo_contrato, salario: f.salario });
            return true;
          }
          return false;
        }
        const avisos = revisarEmpleado(f, null);
        const e = await D.guardar('empleados', { ...f, empresa_id: S.eid, estado: 'activo', nacionalidad: 'Guatemalteca', jornada: 'diurna', tipo_salario_igss: '1', tiempo_contrato_igss: 'TC', bonificacion: 250, forma_pago: 'deposito', puesto_confianza: false, cotiza_igss: true, dia_descanso: '0' });
        aviso(`${esc(nombreDe(e))} quedó en el expediente como ${esc(e.codigo)}.`, 'exito');
        if (avisos.length) aviso('Revisa: ' + avisos.map(esc).join(' '), 'aviso', 9000);
        ir(`#/e/${encodeURIComponent(S.eid)}/empleado/${encodeURIComponent(e.id)}`);
      } }]
    });
  }

  function valorTexto(c, e) {
    let v = e[c.k];
    if (c.k === 'tipo_salario_igss' && !/^[1-9]$/.test(String(v || ''))) v = '1';
    if (c.k === 'tiempo_contrato_igss' && v !== 'TP') v = 'TC';
    if (c.tipo === 'cat') return esc(catNombre(c.k, v) || '—');
    if (c.tipo === 'select') return esc(v !== '' && v != null ? txtOp(c.k, String(v)) : (c.k === 'dia_descanso' ? 'Domingo' : '—'));
    if (c.tipo === 'grupo') { const g = ((S.emp && S.emp.planillas) || []).find(x => x.id === v); return esc(g ? g.nombre : (((S.emp && S.emp.planillas) || [])[0] || {}).nombre || '—'); }
    if (c.k === 'cotiza_igss') return v === false ? 'No' : 'Sí';
    if (c.tipo === 'check') return v ? 'Sí' : 'No';
    if (c.tipo === 'fecha') return v ? fecha(v) + (c.k === 'fecha_ingreso' ? ` <small class="m-texto-suave">(${periodosDe(e).length > 1 ? 'primer ingreso' : esc(antiguedad(v))})</small>` : c.k === 'fecha_nacimiento' ? ` <small class="m-texto-suave">(${Math.floor(diasHasta(v) / -365.25)} años)</small>` : '') : '—';
    if (c.tipo === 'dinero') return `<span class="m-cifra">${Q(v)}</span>`;
    if (c.k === 'nit' && v && !D.nitValido(v)) return `${esc(v)} <span class="m-estado error" title="El dígito del NIT no cuadra">Revisar</span>`;
    if (c.k === 'dpi' && v && !/^\d{13}$/.test(v)) return `${esc(v)} <span class="m-estado error" title="El DPI tiene 13 números">Revisar</span>`;
    return v === '' || v == null ? '<span class="rh-vacio-dato">—</span>' : esc(v);
  }

  function pantallaFicha(e) {
    const p = perfil(e);
    const eid = encodeURIComponent(S.eid);
    const docs = docsDe(e.id).sort((a, b) => a.tipo.localeCompare(b.tipo, 'es'));
    const cambios = S.cambios.filter(c => c.empleado_id === e.id).sort((a, b) => b.cuando.localeCompare(a.cuando));
    const editable = puedeTrabajar();
    const secciones = SECCIONES.filter(s => !(e._recortado && s.privado));
    luego(() => {
      app.querySelectorAll('[data-editar]').forEach(b => { b.onclick = () => editarSeccion(e, b.dataset.editar); });
      const v = document.getElementById('volver'); if (v) v.onclick = () => ir(`#/e/${eid}/empleados`);
      const s = document.getElementById('subirDoc'); if (s) s.onclick = () => abrirSubirDoc(e);
      const hd = document.getElementById('hacerDoc'); if (hd && EXT.hacerDocumento) hd.onclick = () => EXT.hacerDocumento(e);
      app.querySelectorAll('[data-ver-doc]').forEach(b => { b.onclick = () => verDocumento(b.dataset.verDoc); });
      app.querySelectorAll('[data-quitar-doc]').forEach(b => { b.onclick = async () => { const d = S.docs.find(x => x.id === b.dataset.quitarDoc); if (d && await confirmar(`Se quita «${esc(d.nombre)}» (${esc(d.tipo)}) del expediente de ${esc(nombreDe(e))}.`, { si: 'Quitar documento', peligro: true })) { await D.borrar('empleado_documentos', d.id); aviso('Documento quitado.', 'exito'); } }; });
      const b = document.getElementById('darBaja'); if (b) b.onclick = () => abrirBaja(e);
      const r = document.getElementById('reactivar'); if (r) r.onclick = async () => {
        const ps = periodosDe(e).map(p => ({ ...p })), u = ps[ps.length - 1];
        if (!(await confirmar(`La baja fue un error: ${esc(nombreDe(e))} sigue en el mismo período${u ? ', desde el ' + fecha(u.inicio) : ''}, como si no hubiera salido. Si se fue y volvió después, usa «Reingresar».`, { si: 'Deshacer la baja' }))) return;
        if (u) { Object.assign(u, { fin: null, motivo: '', nota: '', liquidado: false, liquidacion_id: null }); await guardarPeriodos(e, ps); }
        else await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, estado: 'activo', fecha_baja: '', tipo_baja: '', motivo_baja: '' });
        aviso('Quedó activo otra vez, en el mismo período.', 'exito');
      };
      const ri = document.getElementById('reingresar'); if (ri) ri.onclick = () => abrirReingreso(e);
      app.querySelectorAll('[data-per-editar]').forEach(x => { x.onclick = () => editarPeriodo(e, Number(x.dataset.perEditar)); });
      const h = document.getElementById('verHistoria'); if (h) h.onclick = () => { S.verHistoria = !S.verHistoria; pintar(false); };
      const lq = document.getElementById('liquidacion'); if (lq && EXT.liquidacion) lq.onclick = () => EXT.liquidacion(e);
      const pa = document.getElementById('portalAcceso'); if (pa && EXT.portalAcceso) pa.onclick = () => EXT.portalAcceso(e);
      app.querySelectorAll('[data-ir-campo]').forEach(x => { x.onclick = () => { const s = SECCIONES.find(z => z.campos.some(c => D.ETIQUETAS[c.k] === x.dataset.irCampo)); if (s && editable) editarSeccion(e, s.id); else if (x.dataset.irCampo.startsWith('Documento') && editable) abrirSubirDoc(e, x.dataset.irCampo.replace('Documento: ', '')); }; });
    });
    const tarjeta = s => `<section class="m-tarjeta rh-seccion"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">${esc(s.titulo)}</h2>${editable ? `<button type="button" class="m-icono-btn" data-editar="${s.id}" title="Editar ${esc(s.titulo.toLowerCase())}" aria-label="Editar ${esc(s.titulo.toLowerCase())}">${svg('lapiz')}</button>` : ''}</div>
      <dl class="rh-datos">${s.campos.filter(c => !(e._recortado && c.privado) && verCampo(c)).map(c => `<div class="${c.ancho ? 'rh-ancho' : ''}"><dt>${esc(c.l)}</dt><dd>${valorTexto(c, e)}</dd></div>`).join('')}</dl></section>`;
    const historia = (S.verHistoria ? cambios : cambios.slice(0, 6)).map(c => {
      const def = /^salario_\d{4}$/.test(c.campo) ? { k: c.campo, tipo: 'dinero' } : TODOS_CAMPOS.find(x => x.k === c.campo);
      const fmt = v => v === '' || v == null ? '—' : def ? (def.tipo === 'cat' ? (catNombre(def.k, v) || 'quitado del catálogo') : def.tipo === 'select' ? txtOp(def.k, v) : def.tipo === 'fecha' ? fecha(v) : def.tipo === 'dinero' ? Q(v) : def.tipo === 'check' ? (v === true || v === 'true' ? 'Sí' : 'No') : String(v)) : (OP[c.campo] ? txtOp(c.campo, v) : c.campo.startsWith('fecha') ? fecha(v) : String(v));
      const t = new Date(c.cuando);
      return `<li><span class="rh-historia-punto"></span><div><b>${c.campo === '_alta' ? 'Alta en el expediente' : esc(c.etiqueta || c.campo)}</b>${c.campo === '_alta' ? '' : `<span class="rh-historia-cambio"><s>${esc(fmt(c.antes))}</s> ${svg('flecha')} <span>${esc(fmt(c.despues))}</span></span>`}${c.campo === 'salario' && /^\d{4}-\d{2}$/.test(c.desde || '') && c.desde !== String(c.cuando).slice(0, 7) ? `<small>Vale desde ${MESES[Number(c.desde.slice(5)) - 1].toLowerCase()} de ${c.desde.slice(0, 4)}</small>` : ''}<small>${esc(c.por_nombre || '')} · ${fecha(c.cuando)} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}</small></div></li>`;
    }).join('');
    const avisosFicha = revisarEmpleado(e, e.id);
    return `<div class="rh-migas"><button type="button" class="m-btn m-btn-fantasma m-btn-sm" id="volver" title="Volver a la lista de empleados">${svg('atras')}<span>${esJefe() ? 'Mi equipo' : 'Empleados'}</span></button></div>
      <div class="m-tarjeta rh-ficha-cabeza m-con-marca">
        <span class="m-avatar rh-avatar-grande">${esc(iniciales(nombreDe(e)))}</span>
        <div class="rh-ficha-txt">
          <div class="m-etiqueta">${esc(e.codigo || '')} · ${esc(S.emp.comercial || S.emp.nombre)}</div>
          <div class="rh-titulo-fila"><h1 class="m-titulo-pantalla">${esc(nombreDe(e))}</h1>${recargarBtn('la ficha de ' + nombreDe(e))}</div>
          <p class="m-texto-suave">${esc(catNombre('puesto_id', e.puesto_id) || 'Sin puesto')} · ${esc(catNombre('departamento_id', e.departamento_id) || 'Sin departamento')}${e.fecha_ingreso ? ' · ' + esc(textoDias(diasAntiguedad(e))) + ' de antigüedad' : ''}</p>
          <div class="rh-chips">
            <span class="m-estado ${e.estado === 'baja' ? 'error' : 'aprobado'}">${e.estado === 'baja' ? `De baja desde el ${fecha(e.fecha_baja)}` : 'Activo'}</span>
            ${periodosDe(e).length > 1 ? `<span class="m-estado en-proceso" title="Entró por primera vez el ${fecha(periodosDe(e)[0].inicio)}">${ordinal(periodosDe(e).length)} período</span>` : ''}
            ${e.puesto_confianza ? '<span class="m-estado en-proceso" title="No genera horas extra">Puesto de confianza</span>' : ''}
            ${e.tipo_contrato && e.tipo_contrato !== 'indefinido' ? `<span class="m-estado pendiente">${esc(txtOp('tipo_contrato', e.tipo_contrato))}${e.fecha_fin_contrato ? ' hasta el ' + fecha(e.fecha_fin_contrato) : ''}</span>` : ''}
          </div>
        </div>
        <div class="rh-ficha-perfil">
          <div class="m-anillo rh-anillo-chico" style="--p: ${p.pct}" role="img" aria-label="Perfil completo al ${p.pct} por ciento"><span><b>${p.pct}%</b>perfil</span></div>
          ${editable ? `<div class="rh-botones">${e.estado === 'baja' ? (EXT.liquidacion ? btn('liquidacion', 'Liquidación', 'finiquito', 'm-btn-primario', 'Su liquidación de prestaciones y el finiquito para firmar') : '') + btn('reingresar', 'Reingresar', 'alta', 'm-btn-secundario', 'Volvió a trabajar: abre un período nuevo; el tiempo fuera no cuenta') + btn('reactivar', 'Deshacer la baja', 'atras', 'm-btn-secundario', 'La baja fue un error: vuelve a abrir el mismo período') : btn('darBaja', 'Dar de baja', 'baja', 'm-btn-secundario', 'Anota la fecha y el motivo de la salida') + (EXT.portalAcceso ? btn('portalAcceso', 'Portal', 'usuarios', 'm-btn-secundario', 'Dar o cambiar su PIN del portal del empleado') : '') + (EXT.liquidacion ? btn('liquidacion', 'Simular liquidación', 'finiquito', 'm-btn-secundario', 'Calcula cuánto le tocaría si saliera en una fecha, sin guardar nada') : '')}</div>` : ''}
        </div>
      </div>
      ${e.estado === 'baja' ? `<div class="m-tarjeta rh-nota">${svg('baja')}<span><b>${esc(txtOp('tipo_baja', e.tipo_baja))}</b> el ${fecha(e.fecha_baja)}${e.motivo_baja ? ' · ' + esc(e.motivo_baja) : ''}.${editable ? ' Su liquidación y el finiquito están en «Liquidación».' : ''}</span></div>` : ''}
      ${p.faltan.length ? `<div class="m-tarjeta rh-falta"><div><b>Falta para completar el perfil</b><span class="m-texto-suave"> · toca uno para llenarlo</span></div><div class="rh-chips">${p.faltan.map(f => `<button type="button" class="m-chip-accion" data-ir-campo="${esc(f)}" title="${editable ? 'Llenar ' + esc(f.toLowerCase()) : 'Tu rol solo puede ver'}" ${editable ? '' : 'disabled'}>${esc(f)}</button>`).join('')}</div></div>` : ''}
      ${avisosFicha.length && editable ? `<div class="m-tarjeta rh-nota rh-nota-aviso">${svg('aviso')}<span>${avisosFicha.map(esc).join(' ')}</span></div>` : ''}
      ${tarjetaPeriodos(e, editable)}
      <div class="rh-secciones">${secciones.map(s => tarjeta(s) + (s.id === 'pago' && window.RRHHSalarios ? window.RRHHSalarios.tarjeta(e) : '')).join('')}</div>
      ${e._recortado ? '' : `<div class="rh-rejilla-2 rh-rejilla-ficha">
        <section class="m-tarjeta"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Documentos</h2>${editable ? `<span class="rh-botones">${EXT.hacerDocumento ? btn('hacerDoc', 'Hacer documento', 'documento', 'm-btn-secundario m-btn-sm', 'Contrato, constancia o carta con sus datos, listo para imprimir y firmar') : ''}${btn('subirDoc', 'Subir documento', 'subir', 'm-btn-secundario m-btn-sm', 'Guardar un documento en su expediente')}</span>` : ''}</div>
          ${docs.length ? `${caja('buscarDocsFicha', 'Buscar documento', docs.length)}<ul class="rh-filas rh-docs">${docs.map(d => { const n = d.vence ? diasHasta(d.vence) : null; return `<li><span class="rh-doc-ico">${svg('documento')}</span><span class="rh-fila-txt"><b>${esc(d.tipo)}</b><small>${esc(d.nombre)}${d.vence ? ' · vence el ' + fecha(d.vence) : ''}</small></span>${n != null && n <= 60 ? `<span class="m-estado ${n < 0 ? 'error' : 'pendiente'}">${n < 0 ? 'Vencido' : 'En ' + n + (n === 1 ? ' día' : ' días')}</span>` : ''}<span class="rh-botones rh-botones-fila"><button type="button" class="m-icono-btn" data-ver-doc="${esc(d.id)}" title="Ver ${esc(d.nombre)}" aria-label="Ver documento">${svg('ojo')}</button>${editable ? `<button type="button" class="m-icono-btn" data-quitar-doc="${esc(d.id)}" title="Quitar este documento del expediente" aria-label="Quitar documento">${svg('basura')}</button>` : ''}</span></li>`; }).join('')}</ul>` : '<p class="m-texto-suave">Todavía no tiene documentos. Lo mínimo es el DPI y el contrato de trabajo.</p>'}
        </section>
        <section class="m-tarjeta"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Historia</h2>${cambios.length > 6 ? `<button type="button" class="m-btn m-btn-fantasma m-btn-sm" id="verHistoria" title="${S.verHistoria ? 'Ver solo lo último' : 'Ver todos los cambios'}">${S.verHistoria ? 'Ver menos' : `Ver los ${cambios.length}`}</button>` : ''}</div>
          ${cambios.length ? `<ul class="rh-historia">${historia}</ul>` : '<p class="m-texto-suave">Sin cambios todavía.</p>'}
        </section>
      </div>`}
      ${EXT.ficha.map(f => f(e)).join('')}`;
  }

  function editarSeccion(e, sid) {
    const s = SECCIONES.find(x => x.id === sid);
    const campos = s.campos.filter(c => !(e._recortado && c.privado) && verCampo(c));
    ventana({
      titulo: 'Editar · ' + nombreDe(e), sub: esc(s.titulo) + '. Cada cambio queda en su historia.', ancho: 720,
      cuerpo: `<div class="rh-form">${campos.map(c => campoHTML(c, c.k === 'cotiza_igss' ? e.cotiza_igss !== false : c.k === 'dia_descanso' ? (e.dia_descanso == null || e.dia_descanso === '' ? '0' : e.dia_descanso) : e[c.k])).join('')}</div>`,
      alAbrir: v => { if (sid === 'pago' && window.RRHHSalarios) window.RRHHSalarios.desde(v, e); },
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', titulo: 'Guarda los cambios de esta parte', accion: async v => {
        const f = leerForm(v.cuerpo, campos);
        if ('primer_nombre' in f && !f.primer_nombre && !f.primer_apellido) { aviso('El nombre no puede quedar vacío.', 'aviso'); return false; }
        const avisos = revisarEmpleado({ ...e, ...f }, e.id);
        await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, ...f, ...(sid === 'pago' && window.RRHHSalarios ? window.RRHHSalarios.alGuardar(v, e, f) : {}) });
        const guardados = periodosGuardados(e);
        if (guardados.length && ((f.fecha_ingreso && f.fecha_ingreso !== guardados[0].inicio) || (f.departamento_id !== undefined && f.departamento_id !== e.departamento_id))) {
          const ps = guardados.map(p => ({ ...p }));
          if (f.fecha_ingreso) ps[0].inicio = f.fecha_ingreso;
          await guardarPeriodos({ ...e, ...f }, ps);
        }
        aviso('Guardado.', 'exito', 2200);
        if (avisos.length) aviso('Revisa: ' + avisos.map(esc).join(' '), 'aviso', 9000);
      } }]
    });
  }

  function abrirBaja(e) {
    const campos = [{ k: 'fecha_baja', l: 'Fecha de baja', tipo: 'fecha', req: 1 }, { k: 'tipo_baja', l: 'Tipo de baja', tipo: 'select', req: 1 }, { k: 'motivo_baja', l: 'Motivo', tipo: 'area', ancho: 1 }];
    ventana({
      titulo: 'Dar de baja · ' + nombreDe(e), sub: 'Sale de la lista de activos y queda en «De baja». Después se prepara su liquidación con el botón «Liquidación» de su ficha.', ancho: 560,
      cuerpo: `<div class="rh-form">${campos.map(c => campoHTML(c, c.k === 'fecha_baja' ? hoyISO() : '')).join('')}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Dar de baja', clase: 'm-btn-peligro', ico: 'baja', accion: async v => {
        const f = leerForm(v.cuerpo, campos);
        if (!f.fecha_baja || !f.tipo_baja) { aviso('Escribe la fecha y el tipo de baja.', 'aviso'); return false; }
        const ps = periodosDe(e).map(p => ({ ...p })), u = ps[ps.length - 1];
        if (u && f.fecha_baja < u.inicio) { aviso(`La fecha de baja no puede ser antes del ${fecha(u.inicio)}, cuando empezó su período actual.`, 'aviso', 7000); return false; }
        if (u) { Object.assign(u, { fin: f.fecha_baja, motivo: f.tipo_baja, nota: f.motivo_baja || '' }); await guardarPeriodos(e, ps); }
        else await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, estado: 'baja', ...f });
        aviso(`${esc(nombreDe(e))} quedó de baja. Su período de trabajo se cerró el ${fecha(f.fecha_baja)}.`, 'exito');
      } }]
    });
  }

  function abrirReingreso(e, pre = {}) {
    const ps = periodosDe(e).map(p => ({ ...p })), u = ps[ps.length - 1];
    const campos = [{ k: 'fecha', l: 'Fecha de reingreso', tipo: 'fecha', req: 1, ayuda: u && u.fin ? `Después del ${fecha(u.fin)}, cuando salió` : '' }]
      .concat(['departamento_id', 'puesto_id', 'tipo_contrato', 'fecha_fin_contrato', 'salario'].map(k => TODOS_CAMPOS.find(c => c.k === k)).filter(Boolean).filter(c => !(e._recortado && c.privado)))
      .concat(u && u.fin ? [{ k: 'liquidado', l: 'Indemnización', tipo: 'check', ancho: 1, txtCheck: `Al salir el ${fecha(u.fin)} se le pagó la indemnización (su antigüedad vuelve a empezar)` }] : []);
    const val = { fecha: pre.fecha || hoyISO(), departamento_id: pre.departamento_id || e.departamento_id, puesto_id: pre.puesto_id || e.puesto_id, tipo_contrato: pre.tipo_contrato || e.tipo_contrato || 'indefinido', fecha_fin_contrato: '', salario: pre.salario !== undefined && pre.salario !== '' ? pre.salario : e.salario, liquidado: u ? !!u.liquidado : false };
    ventana({
      titulo: 'Reingreso · ' + nombreDe(e), sub: 'Se abre un período nuevo en su misma ficha. El tiempo que estuvo fuera no cuenta para nada. Viene lleno con lo que tenía; cambia solo lo distinto.', ancho: 640,
      cuerpo: `<div class="rh-form">${campos.map(c => campoHTML(c, val[c.k])).join('')}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Registrar el reingreso', clase: 'm-btn-primario', ico: 'alta', titulo: 'Abre su período nuevo desde esa fecha', accion: async v => {
        const f = leerForm(v.cuerpo, campos);
        if (!f.fecha) { aviso('Escribe la fecha de reingreso.', 'aviso'); return false; }
        if (u && !u.fin) { aviso(`${esc(nombreDe(e))} sigue activo: primero dale de baja.`, 'aviso'); return false; }
        if (u && f.fecha <= u.fin) { aviso(`La fecha de reingreso tiene que ser después del ${fecha(u.fin)}, cuando salió.`, 'aviso', 7000); return false; }
        if ((f.tipo_contrato === 'plazo_fijo' || f.tipo_contrato === 'obra') && !f.fecha_fin_contrato) { aviso('Falta la fecha de fin del contrato.', 'aviso'); return false; }
        if (u && 'liquidado' in f) u.liquidado = f.liquidado;
        ps.push({ inicio: f.fecha, fin: null, liquidado: false });
        const cam = {};
        ['departamento_id', 'puesto_id', 'tipo_contrato', 'fecha_fin_contrato', 'salario'].forEach(k => { if (k in f) cam[k] = f[k]; });
        if ('salario' in cam) cam._salario_desde = f.fecha.slice(0, 7);
        await guardarPeriodos(e, ps, cam);
        aviso(`${esc(nombreDe(e))} volvió a trabajar desde el ${fecha(f.fecha)}. Es su ${ordinal(ps.length)} período.`, 'exito');
        ir(`#/e/${encodeURIComponent(S.eid)}/empleado/${encodeURIComponent(e.id)}`);
      } }]
    });
  }
  function editarPeriodo(e, i) {
    const ps = periodosDe(e).map(p => ({ ...p })), p = ps[i], ultimo = i === ps.length - 1;
    const campos = [{ k: 'inicio', l: 'Entró el', tipo: 'fecha', req: 1 }, { k: 'fin', l: 'Salió el', tipo: 'fecha', ayuda: ultimo ? 'Vacío si sigue trabajando' : '' }, { k: 'motivo', l: 'Tipo de salida', tipo: 'select', op: OP.tipo_baja }, { k: 'nota', l: 'Motivo', tipo: 'area', ancho: 1 }, { k: 'liquidado', l: 'Indemnización', tipo: 'check', ancho: 1, txtCheck: 'Al salir se le pagó la indemnización (la antigüedad del período siguiente empieza de cero)' }];
    const botones = [{ txt: 'Cancelar' }];
    if (ps.length > 1) botones.push({ txt: 'Quitar este período', clase: 'm-btn-peligro', ico: 'basura', titulo: 'Quita este período de su historia de trabajo', accion: async () => {
      if (!(await confirmar(`Se quita el ${ordinal(i + 1)} período (${fecha(p.inicio)} – ${p.fin ? fecha(p.fin) : 'sigue'}). Los días de ese período dejan de contar.`, { si: 'Quitar período', peligro: true }))) return false;
      ps.splice(i, 1);
      await guardarPeriodos(e, ps);
      aviso('Período quitado.', 'exito');
    } });
    botones.push({ txt: 'Guardar', clase: 'm-btn-primario', titulo: 'Guarda este período', accion: async v => {
      const f = leerForm(v.cuerpo, campos);
      if (!f.inicio) { aviso('Escribe la fecha en que entró.', 'aviso'); return false; }
      if (!f.fin && !ultimo) { aviso('Solo el último período puede quedar sin fecha de salida.', 'aviso'); return false; }
      if (f.fin && !f.motivo) { aviso('Escoge el tipo de salida.', 'aviso'); return false; }
      Object.assign(p, { inicio: f.inicio, fin: f.fin || null, motivo: f.fin ? f.motivo : '', nota: f.fin ? f.nota : '', liquidado: !!f.fin && f.liquidado });
      await guardarPeriodos(e, ps);
      aviso('Período guardado.', 'exito', 2200);
    } });
    ventana({ titulo: `${ordinal(i + 1)} período · ${nombreDe(e)}`, sub: 'Cada cambio queda en su historia.', ancho: 600, cuerpo: `<div class="rh-form">${campos.map(c => campoHTML(c, p[c.k])).join('')}</div>`, botones });
  }
  function tarjetaPeriodos(e, editable) {
    const ps = periodosDe(e);
    if (!ps.length) return '';
    const hoy = hoyISO(), ini = inicioAntiguedad(e, hoy), dAnt = diasAntiguedad(e, hoy);
    const fuera = ps.slice(1).reduce((n, p, i) => n + Math.max(0, diasEntreISO(ps[i].fin, p.inicio) - 2), 0);
    const filas = ps.map((p, i) => `<li><span class="rh-periodo-n" aria-hidden="true">${i + 1}</span><span class="rh-fila-txt"><b>${fecha(p.inicio)} – ${p.fin ? fecha(p.fin) : 'sigue'}</b><small>${esc(textoDias(diasEntreISO(p.inicio, p.fin || hoy)))}${p.fin && p.motivo ? ' · ' + esc(txtOp('tipo_baja', p.motivo)) : ''}${p.fin && p.nota ? ' · ' + esc(p.nota) : ''}</small></span>${p.fin ? (p.liquidado ? '<span class="m-estado aprobado" title="Al salir se le pagó la indemnización">Indemnizado</span>' : '<span class="m-estado pendiente" title="Al salir no se le pagó indemnización: su tiempo se suma al siguiente período">Sin indemnización</span>') : '<span class="m-estado aprobado">Actual</span>'}${editable ? `<button type="button" class="m-icono-btn" data-per-editar="${i}" title="Cambiar el ${ordinal(i + 1)} período" aria-label="Cambiar el ${ordinal(i + 1)} período">${svg('lapiz')}</button>` : ''}</li>`).join('');
    const pie = `La antigüedad que cuenta es de <b>${esc(textoDias(dAnt))}</b>, desde el ${fecha(ini)}${ini !== ps[0].inicio ? ', porque al salir antes se le pagó la indemnización' : ps.length > 1 ? ', sumando solo los días trabajados' : ''}.${fuera ? ` Los ${fuera} días que estuvo fuera no cuentan.` : ''}`;
    return `<section class="m-tarjeta rh-periodos"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Períodos de trabajo</h2>${ps.length > 1 ? `<span class="m-estado en-proceso">${ps.length} períodos</span>` : ''}</div>
      ${caja('buscarPeriodos', 'Buscar período', ps.length)}<ul class="rh-filas">${filas}</ul>
      <p class="rh-periodos-pie m-texto-suave">${pie}</p></section>`;
  }

  function abrirSubirDoc(e, tipoInicial) {
    ventana({
      titulo: 'Subir documento · ' + nombreDe(e), ancho: 560,
      cuerpo: `<div class="rh-form">
        <div class="m-campo"><label for="docTipo">Tipo de documento <span class="rh-req">*</span></label><input class="m-entrada" id="docTipo" list="lTipos" value="${esc(tipoInicial || '')}" placeholder="Escribe o elige" autocomplete="off"><datalist id="lTipos">${TIPOS_DOC.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
        <div class="m-campo"><label for="docVence">Vence</label><input class="m-entrada" id="docVence" type="date"><span class="m-ayuda">Si tiene vencimiento, avisa 60 días antes</span></div>
        <div class="m-campo rh-ancho"><label for="docArchivo">Archivo <span class="rh-req">*</span></label><input class="m-entrada" id="docArchivo" type="file" accept=".pdf,.jpg,.jpeg,.png,.heic,.webp,.doc,.docx,.xls,.xlsx,.txt"><span class="m-ayuda">PDF, foto o documento. ${D.demo ? 'En la demo se guarda en este navegador.' : ''}</span></div>
      </div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Subir', clase: 'm-btn-primario', ico: 'subir', accion: async v => {
        const tipo = v.cuerpo.querySelector('#docTipo').value.trim(), vence = v.cuerpo.querySelector('#docVence').value, f = v.cuerpo.querySelector('#docArchivo').files[0];
        if (!tipo || !f) { aviso('Elige el tipo y el archivo.', 'aviso'); return false; }
        if (f.size > 15 * 1024 * 1024) { aviso('El archivo pesa más de 15 MB. Achícalo o escanéalo a menor resolución.', 'aviso', 7000); return false; }
        const repetido = docsDe(e.id).find(d => d.tipo === tipo);
        if (repetido && !(await confirmar(`${esc(nombreDe(e))} ya tiene «${esc(repetido.nombre)}» como ${esc(tipo)}. ¿Guardar este también?`, { si: 'Guardar los dos', titulo: 'Ya tiene uno' }))) return false;
        const archivo_id = await D.subirArchivo(e.empresa_id, f);
        await D.guardar('empleado_documentos', { empresa_id: e.empresa_id, empleado_id: e.id, tipo, nombre: f.name, archivo_id, vence, subido_por: S.yo.id, subido: new Date().toISOString() });
        aviso('Documento guardado en el expediente.', 'exito');
      } }]
    });
  }

  async function verDocumento(did) {
    const d = S.docs.find(x => x.id === did);
    if (!d) return;
    const a = await D.verArchivo(d.archivo_id).catch(falla);
    if (!a) { aviso('No se encontró el archivo.', 'aviso'); return; }
    let cuerpo;
    if (a.tipo.startsWith('image/')) cuerpo = `<img class="rh-visor-img" src="${a.url}" alt="${esc(d.tipo)} de ${esc(d.nombre)}">`;
    else if (a.tipo === 'application/pdf') cuerpo = `<iframe class="rh-visor-pdf" src="${a.url}" title="${esc(d.nombre)}"></iframe>`;
    else if (a.tipo === 'text/html') cuerpo = `<iframe class="rh-visor-pdf rh-visor-html" sandbox="allow-same-origin allow-modals" src="${a.url}" title="${esc(d.nombre)}"></iframe>`;
    else if (a.tipo.startsWith('text/')) { const t = await fetch(a.url).then(r => r.text()).catch(() => ''); cuerpo = `<pre class="rh-visor-txt">${esc(t)}</pre>`; }
    else cuerpo = `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>Este tipo de archivo no se ve aquí</b><span>Bájalo para abrirlo con su programa.</span></div>`;
    const v = ventana({ titulo: d.tipo, sub: esc(d.nombre) + (d.vence ? ' · vence el ' + fecha(d.vence) : ''), ancho: 860, cuerpo,
      botones: [...(a.tipo === 'text/html' ? [{ txt: 'Imprimir', ico: 'imprimir', clase: 'm-btn-secundario rh-salida', titulo: 'Imprime este documento', accion: vv => { const fr = vv.cuerpo.querySelector('iframe'); try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (err) { falla(err); } return false; } }] : []), { txt: 'Bajar', ico: 'bajar', clase: 'm-btn-secundario rh-salida', titulo: 'Guarda una copia en este equipo', accion: () => { const l = document.createElement('a'); l.href = a.url; l.download = a.nombre; document.body.appendChild(l); l.click(); l.remove(); return false; } }, { txt: 'Cerrar', clase: 'm-btn-primario' }] });
    v.alCerrar = () => setTimeout(() => URL.revokeObjectURL(a.url), 1000);
  }

  function cargarExcelJS() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'lib/exceljs.min.js'; s.onload = () => ok(window.ExcelJS); s.onerror = () => mal(new Error('No se pudo abrir el armador de Excel.')); document.head.appendChild(s); });
  }
  function cargarXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'lib/xlsx.full.min.js'; s.onload = () => ok(window.XLSX); s.onerror = () => mal(new Error('No se pudo abrir el lector de Excel.')); document.head.appendChild(s); });
  }
  const COLS_EXCEL = [
    ['codigo', 'Código'], ['nombres', 'Nombres'], ['apellidos', 'Apellidos'], ['apellido_casada', 'Apellido de casada'], ['dpi', 'DPI'], ['nit', 'NIT'], ['afiliacion_igss', 'Afiliación IGSS'],
    ['fecha_nacimiento', 'Fecha de nacimiento'], ['genero', 'Género (F/M)'], ['estado_civil', 'Estado civil'], ['escolaridad', 'Escolaridad'], ['depto_nacimiento', 'Departamento de nacimiento'], ['muni_nacimiento', 'Municipio de nacimiento'],
    ['direccion', 'Dirección'], ['telefono', 'Teléfono'], ['correo', 'Correo'], ['contacto_nombre', 'Contacto de emergencia'], ['contacto_telefono', 'Teléfono de emergencia'],
    ['fecha_ingreso', 'Fecha de ingreso'], ['departamento_id', 'Departamento'], ['puesto_id', 'Puesto'], ['sucursal_id', 'Sucursal'], ['centro_costo_id', 'Centro de costo'], ['horario_id', 'Horario'],
    ['tipo_contrato', 'Tipo de contrato'], ['jornada', 'Jornada'], ['ocupacion_igss', 'Ocupación IGSS'], ['salario', 'Salario'], ['bonificacion', 'Bonificación incentivo'], ['forma_pago', 'Forma de pago'], ['banco', 'Banco'], ['cuenta', 'Cuenta'],
    ['estado', 'Estado'], ['fecha_baja', 'Fecha de baja']
  ];
  async function exportarExcel(lista) {
    try {
      const X = await cargarXLSX();
      const filas = lista.map(e => COLS_EXCEL.filter(([k]) => !(e._recortado && PRIV.has(k))).reduce((o, [k, t]) => {
        let v = e[k];
        if (CAT_DE[k]) v = catNombre(k, v);
        else if (OP[k]) v = v ? txtOp(k, v) : '';
        else if (k === 'genero') v = v || '';
        else if (k === 'estado') v = v === 'baja' ? 'De baja' : 'Activo';
        else if (k.startsWith('fecha') && v) v = fecha(v);
        o[t] = v == null ? '' : v;
        return o;
      }, {}));
      const ws = X.utils.json_to_sheet(filas);
      ws['!cols'] = Object.keys(filas[0] || {}).map(k => ({ wch: Math.max(10, k.length + 2) }));
      const wb = X.utils.book_new();
      X.utils.book_append_sheet(wb, ws, 'Empleados');
      const d = new Date();
      X.writeFile(wb, `Empleados ${S.emp.comercial || S.emp.nombre} ${MESES[d.getMonth()].slice(0, 3)}${String(d.getFullYear()).slice(2)}.xlsx`);
      aviso(`Excel con ${lista.length} ${lista.length === 1 ? 'persona' : 'personas'}.`, 'exito', 2500);
    } catch (e) { falla(e); }
  }
  async function bajarPlantilla() {
    const X = await cargarXLSX();
    const enc = COLS_EXCEL.filter(([k]) => !['codigo', 'estado', 'fecha_baja'].includes(k)).map(x => x[1]);
    const ej = { 'Nombres': 'Trabajador', 'Apellidos': 'Ejemplo', 'DPI': '1234567890101', 'Fecha de nacimiento': '15/04/1990', 'Género (F/M)': 'M', 'Estado civil': 'Casado(a)', 'Fecha de ingreso': '01/02/2024', 'Departamento': 'Administración', 'Puesto': 'Contador', 'Tipo de contrato': 'Indefinido', 'Jornada': 'Diurna', 'Salario': 5000, 'Bonificación incentivo': 250, 'Forma de pago': 'Depósito', 'Banco': 'Banco Industrial' };
    const ws = X.utils.aoa_to_sheet([enc, enc.map(h => ej[h] == null ? '' : ej[h])]);
    ws['!cols'] = enc.map(h => ({ wch: Math.max(12, h.length + 2) }));
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'Empleados');
    X.writeFile(wb, 'Plantilla empleados Monterroso RRHH.xlsx');
  }
  const normal = s => sinTildes(s).replace(/[^a-z0-9]/g, '');
  function aFecha(v) {
    if (v == null || v === '') return '';
    if (v instanceof Date && !isNaN(v)) return new Date(v.getTime() - v.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const t = String(v).trim();
    let m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
    if (m) { const a = m[3].length === 2 ? '20' + m[3] : m[3]; return `${a}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
    m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : t;
  }
  function deOpcion(k, v) {
    const t = normal(v);
    if (!t) return '';
    const o = (OP[k] || []).find(([a, b]) => normal(a) === t || normal(b) === t || normal(b).startsWith(t) || t.startsWith(normal(a)));
    return o ? o[0] : String(v).trim();
  }
  async function guardarImportados(listas) {
    const nuevosCat = {};
    const idCat = async (k, nombre) => {
      const t = CAT_DE[k];
      if (!nombre) return '';
      const ya = (S.cat[t] || []).find(x => normal(x.nombre) === normal(nombre));
      if (ya) return ya.id;
      const clave = t + '|' + normal(nombre);
      if (!nuevosCat[clave]) nuevosCat[clave] = (await D.guardar(t, { empresa_id: S.eid, nombre: String(nombre).trim(), activo: true })).id;
      return nuevosCat[clave];
    };
    let nuevos = 0, completados = 0;
    for (const f of listas) {
      const datos = { ...f.datos };
      for (const k of Object.keys(CAT_DE)) if (datos[k]) datos[k] = await idCat(k, datos[k]);
      if (f.estado === 'nuevo') {
        const e = await D.guardar('empleados', { nacionalidad: 'Guatemalteca', tipo_salario_igss: '1', tiempo_contrato_igss: 'TC', puesto_confianza: false, cotiza_igss: true, dia_descanso: '0', bonificacion: 250, estado: 'activo', ...datos, ...(f.alta || {}), empresa_id: S.eid });
        if (f.periodos && f.periodos.length > 1 && e && e.id) await guardarPeriodos(e, f.periodos);
        nuevos += 1;
      } else {
        const e = S.empleados.find(x => x.id === f.existe);
        const vacios = {};
        Object.keys(datos).forEach(k => { if ((e[k] === '' || e[k] == null) && datos[k] !== '') vacios[k] = datos[k]; });
        Object.assign(vacios, f.forzar || {});
        if (Object.keys(vacios).length) { await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, ...vacios }); completados += 1; }
      }
    }
    aviso(`Listo: ${nuevos} ${nuevos === 1 ? 'nuevo' : 'nuevos'}${completados ? ` y ${completados} ${completados === 1 ? 'completado' : 'completados'}` : ''}${Object.keys(nuevosCat).length ? `. Se crearon ${Object.keys(nuevosCat).length} en los catálogos` : ''}.`, 'exito', 7000);
  }
  function abrirImportar() {
    let filas = [];
    const v = ventana({
      titulo: 'Importar empleados desde Excel', sub: 'Usa la plantilla. Si alguien ya está (mismo DPI) solo se llenan sus datos vacíos: nunca se duplica.', ancho: 880,
      cuerpo: `<div class="rh-importar-pasos">
          <div class="m-tarjeta rh-paso"><b>1 · La plantilla</b><span class="m-texto-suave">Una fila por persona. Departamento, puesto y los demás catálogos se escriben con su nombre; si no existen, se crean.</span><button type="button" class="m-btn m-btn-secundario rh-salida" id="bajarPlantilla" title="Baja la plantilla en Excel con una fila de ejemplo">${svg('bajar')}<span>Bajar plantilla</span></button></div>
          <div class="m-tarjeta rh-paso"><b>2 · Tu archivo</b><span class="m-texto-suave">Excel (.xlsx o .xls) o CSV.</span><input class="m-entrada" type="file" id="archivoExcel" accept=".xlsx,.xls,.csv" aria-label="Archivo de Excel"></div>
        </div>
        <div id="vistaImportar"></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Importar', clase: 'm-btn-primario', ico: 'subir', titulo: 'Guarda en el expediente las filas listas', accion: async () => {
        const listas = filas.filter(f => f.estado !== 'revisar');
        if (!listas.length) { aviso('Primero elige un archivo con filas listas.', 'aviso'); return false; }
        await guardarImportados(listas);
      } }]
    });
    v.cuerpo.querySelector('#bajarPlantilla').onclick = () => bajarPlantilla().catch(falla);
    v.cuerpo.querySelector('#archivoExcel').onchange = async ev => {
      const f = ev.target.files[0];
      if (!f) return;
      try {
        const X = await cargarXLSX();
        const wb = X.read(await f.arrayBuffer(), { cellDates: true });
        const hoja = wb.Sheets[wb.SheetNames[0]];
        const crudas = X.utils.sheet_to_json(hoja, { defval: '', raw: true });
        const mapa = {};
        COLS_EXCEL.forEach(([k, t]) => { mapa[normal(t)] = k; mapa[normal(D.ETIQUETAS[k] || t)] = k; });
        mapa.genero = 'genero'; mapa.sexo = 'genero'; mapa.nombre = 'nombres'; mapa.afiliacion = 'afiliacion_igss'; mapa.noafiliacion = 'afiliacion_igss'; mapa.sueldo = 'salario'; mapa.bonificacion = 'bonificacion'; mapa.ingreso = 'fecha_ingreso';
        const vistos = new Set();
        filas = crudas.map((r, i) => {
          const d = {};
          Object.keys(r).forEach(h => { const k = mapa[normal(h)]; if (k && k !== 'codigo' && k !== 'estado' && k !== 'fecha_baja') d[k] = typeof r[h] === 'string' ? r[h].trim() : r[h]; });
          if (d.dpi) d.dpi = String(d.dpi).replace(/[\s-]/g, '');
          if (d.afiliacion_igss) d.afiliacion_igss = String(d.afiliacion_igss).replace(/[\s-]/g, '');
          if (d.cuenta) d.cuenta = String(d.cuenta).replace(/[\s-]/g, '');
          if (d.telefono) d.telefono = String(d.telefono);
          ['fecha_nacimiento', 'fecha_ingreso'].forEach(k => { if (k in d) d[k] = aFecha(d[k]); });
          if (d.genero) { const g = normal(d.genero); d.genero = g.startsWith('f') ? 'F' : g.startsWith('m') ? 'M' : ''; }
          ['estado_civil', 'escolaridad', 'tipo_contrato', 'jornada', 'forma_pago'].forEach(k => { if (d[k]) d[k] = deOpcion(k, d[k]); });
          ['salario', 'bonificacion'].forEach(k => { if (d[k] !== undefined && d[k] !== '') { const n = Number(String(d[k]).replace(/[Qq,\s]/g, '')); d[k] = isNaN(n) ? '' : n; } });
          if (d.depto_nacimiento) { const m = DEPTOS_GT.find(x => normal(x) === normal(d.depto_nacimiento)); if (m) d.depto_nacimiento = m; }
          Object.keys(d).forEach(k => { if (d[k] === '' || d[k] == null) delete d[k]; });
          const notas = [];
          let estado = 'nuevo', existe = null;
          if (!d.nombres && !d.apellidos) { estado = 'revisar'; notas.push('Sin nombre'); }
          if (d.dpi && !/^\d{13}$/.test(d.dpi)) notas.push('DPI sin 13 números');
          if (d.dpi && vistos.has(d.dpi)) { estado = 'revisar'; notas.push('DPI repetido en el archivo'); }
          if (d.dpi) vistos.add(d.dpi);
          const ya = d.dpi ? S.empleados.find(x => x.dpi === d.dpi) : S.empleados.find(x => normal(nombreDe(x)) === normal(`${d.nombres || ''} ${d.apellidos || ''}`));
          if (ya && estado !== 'revisar') { estado = 'existe'; existe = ya.id; const n = Object.keys(d).filter(k => ya[k] === '' || ya[k] == null).length; notas.push(n ? `Ya está: se llenan ${n} ${n === 1 ? 'dato vacío' : 'datos vacíos'}` : 'Ya está completo: no cambia nada'); }
          Object.keys(CAT_DE).forEach(k => { if (d[k] && !(S.cat[CAT_DE[k]] || []).some(x => normal(x.nombre) === normal(d[k]))) notas.push(`Se crea ${CAT_TXT[CAT_DE[k]][1]} «${d[k]}»`); });
          return { fila: i + 2, datos: d, estado, existe, notas };
        }).filter(x => Object.keys(x.datos).length);
        const n = { nuevo: 0, existe: 0, revisar: 0 };
        filas.forEach(x => { n[x.estado] += 1; });
        v.cuerpo.querySelector('#vistaImportar').innerHTML = filas.length ? `<div class="rh-chips rh-resumen-imp"><span class="m-estado aprobado">${n.nuevo} ${n.nuevo === 1 ? 'nuevo' : 'nuevos'}</span><span class="m-estado en-proceso">${n.existe} ya están</span>${n.revisar ? `<span class="m-estado error">${n.revisar} por revisar (no se importan)</span>` : ''}</div>
          <div class="rh-lista rh-imp-lista">${caja('buscarImportar', 'Buscar en lo que se va a importar', filas.length)}<div class="m-tabla-envoltura rh-tabla-imp"><table class="m-tabla"><thead><tr><th>Fila</th><th>Nombre</th><th>DPI</th><th>Puesto</th><th>Qué pasa</th></tr></thead><tbody>${filas.map(x => `<tr><td class="m-num">${x.fila}</td><td>${esc(`${x.datos.nombres || ''} ${x.datos.apellidos || ''}`.trim() || '—')}</td><td class="m-num">${esc(x.datos.dpi || '—')}</td><td>${esc(x.datos.puesto_id || '—')}</td><td><span class="m-estado ${x.estado === 'nuevo' ? 'aprobado' : x.estado === 'existe' ? 'en-proceso' : 'error'}">${x.estado === 'nuevo' ? 'Nuevo' : x.estado === 'existe' ? 'Ya está' : 'Revisar'}</span> <small class="m-texto-suave">${esc(x.notas.join(' · '))}</small></td></tr>`).join('')}</tbody></table></div></div>` : '<p class="m-texto-suave">El archivo no trae filas con datos. Revisa que la primera fila tenga los títulos de la plantilla.</p>';
      } catch (e) { falla(e); }
    };
  }

  let pideTrab = null;
  function trabajadoresERP() {
    return new Promise((res, rej) => {
      const t = setTimeout(() => { pideTrab = null; rej(new Error('El ERP no contestó. Recarga el ERP y vuelve a intentar.')); }, 20000);
      pideTrab = r => { clearTimeout(t); pideTrab = null; if (r && r.error) rej(new Error(r.error)); else res(r || {}); };
      alERP({ pedirTrabajadores: { nit: S.emp.nit || '' } });
    });
  }
  const K0 = () => window.RRHHCalculo;
  function filaDeERP(t, vistos) {
    const d = {}, notas = [];
    const pon = (k, v) => { if (v === undefined || v === null) return; if (typeof v === 'string') { v = v.replace(/\s+/g, ' ').trim(); if (!v) return; } d[k] = v; };
    pon('nombres', t.nombres); pon('apellidos', t.apellidos); pon('apellido_casada', t.apellido_casada);
    const doc = String(t.documento || '').replace(/[\s-]/g, '');
    if (/^\d{13}$/.test(doc)) pon('dpi', doc);
    pon('nit', nitLimpio(t.nit));
    pon('afiliacion_igss', String(t.afiliacion || '').replace(/[\s-]/g, ''));
    pon('fecha_nacimiento', t.fecha_nacimiento);
    const g = normal(t.sexo || '');
    if (/^(f|mujer)/.test(g)) d.genero = 'F'; else if (/^(m|hombre)/.test(g)) d.genero = 'M';
    if (t.estado_civil) pon('estado_civil', deOpcion('estado_civil', t.estado_civil));
    if (t.escolaridad) pon('escolaridad', deOpcion('escolaridad', t.escolaridad));
    pon('muni_nacimiento', t.municipio);
    if (t.puesto && normal(t.puesto) !== normal('Sin puesto')) pon('puesto_id', t.puesto);
    pon('sucursal_id', t.sucursal);
    if (t.tipo_contrato) pon('tipo_contrato', deOpcion('tipo_contrato', t.tipo_contrato));
    if (t.jornada) pon('jornada', deOpcion('jornada', t.jornada));
    pon('ocupacion_igss', t.ocupacion_igss);
    if (Number(t.salario) > 0) d.salario = Number(t.salario);
    if (t.bonificacion !== undefined && t.bonificacion !== null && !isNaN(Number(t.bonificacion))) d.bonificacion = Math.round(Number(t.bonificacion) * 100) / 100;
    if (t.cotiza === false) d.cotiza_igss = false;
    let anios = null;
    if (t.dia_descanso !== null && t.dia_descanso !== undefined && t.dia_descanso !== '') d.dia_descanso = String(t.dia_descanso);
    if (t.tipo_salario_igss) d.tipo_salario_igss = String(t.tipo_salario_igss);
    if (t.tiempo_contrato_igss) d.tiempo_contrato_igss = t.tiempo_contrato_igss === 'TP' ? 'TP' : 'TC';
    const ps = (Array.isArray(t.periodos) ? t.periodos : []).filter(x => x && x.inicio).map(x => ({ inicio: String(x.inicio).slice(0, 10), fin: x.fin ? String(x.fin).slice(0, 10) : null })).sort((a, b) => a.inicio.localeCompare(b.inicio));
    if (!ps.length && t.inicio) { if (t.reinicio && t.reinicio > t.inicio) ps.push({ inicio: t.inicio, fin: null }, { inicio: t.reinicio, fin: t.fin || null }); else ps.push({ inicio: t.inicio, fin: t.fin || null }); }
    const baja = t.activo === false || !!(ps.length && ps[ps.length - 1].fin);
    if (ps.length) pon('fecha_ingreso', ps[0].inicio);
    if (window.RRHHSalarios) anios = window.RRHHSalarios.deERP(t, ps);
    if (anios) Object.assign(d, anios.datos);
    const ult = ps[ps.length - 1] || {};
    const alta = baja ? { estado: 'baja', fecha_baja: ult.fin || t.fin || '' } : {};
    if (ps.length === 2) alta.fecha_reingreso = ps[1].inicio;
    const periodos = ps.length > 2 ? ps.map((x, i) => ({ inicio: x.inicio, fin: x.fin || (i < ps.length - 1 ? x.inicio : null), motivo: '', nota: '', liquidado: false })) : null;
    if (periodos && baja && !periodos[periodos.length - 1].fin && alta.fecha_baja) periodos[periodos.length - 1].fin = alta.fecha_baja;
    let estado = 'nuevo', existe = null, cambia = 0;
    const forzar = {};
    if (!d.nombres && !d.apellidos) { estado = 'revisar'; notas.push('Sin nombre en el ERP'); }
    if (doc && !d.dpi) notas.push('El documento del ERP no es un DPI de 13 números');
    if (d.dpi && vistos.has(d.dpi)) { estado = 'revisar'; notas.push('DPI repetido en la planilla del ERP'); }
    if (d.dpi) vistos.add(d.dpi);
    if (baja && !alta.fecha_baja) notas.push('De baja sin fecha en el ERP');
    const af = d.afiliacion_igss;
    const ya = estado === 'revisar' ? null : (d.dpi && S.empleados.find(x => x.dpi === d.dpi)) || (af && S.empleados.find(x => String(x.afiliacion_igss || '').replace(/[\s-]/g, '') === af)) || S.empleados.find(x => normal(nombreDe(x)) === normal(`${d.nombres || ''} ${d.apellidos || ''}`));
    if (ya && d.salario_tramos && K0().cambiosSalario(ya).length) { delete d.salario_tramos; anios.sueltos = anios.distintos(ya); }
    if (ya) {
      estado = 'existe'; existe = ya.id;
      cambia = Object.keys(d).filter(k => (ya[k] === '' || ya[k] == null)).length;
      const bonoNuevo = 'bonificacion' in d && !(ya.bonificacion === '' || ya.bonificacion == null) && Math.abs(Number(ya.bonificacion) - d.bonificacion) > 0.004;
      if (bonoNuevo) forzar.bonificacion = d.bonificacion;
      notas.unshift(cambia ? `Ya está: se llenan ${cambia} ${cambia === 1 ? 'dato vacío' : 'datos vacíos'}` : bonoNuevo ? 'Ya está' : 'Ya está completo: no cambia nada');
      if (bonoNuevo) { notas.splice(1, 0, `Bonificación ${Q(ya.bonificacion)} → ${Q(d.bonificacion)}`); cambia += 1; }
    } else if (estado === 'nuevo') {
      Object.keys(CAT_DE).forEach(k => { if (d[k] && !(S.cat[CAT_DE[k]] || []).some(x => normal(x.nombre) === normal(d[k]))) notas.push(`Se crea ${CAT_TXT[CAT_DE[k]][1]} «${d[k]}»`); });
    }
    if (anios && estado !== 'revisar') notas.push(...anios.notas(ya));
    return { datos: d, alta, periodos, estado, existe, cambia, forzar, baja, notas, codigo: t.codigo || '', puesto: t.puesto || '', ingreso: ps.length ? ps[0].inicio : '' };
  }
  async function abrirTraerERP() {
    let filas = [];
    const marcadas = new Set();
    const v = ventana({
      titulo: 'Traer de la planilla del ERP', ancho: 820,
      sub: 'Trae a las personas que esta empresa ya tiene en la planilla del ERP, con la bonificación incentivo que tiene la empresa en el ERP. Si alguien ya está en RRHH (mismo DPI) solo se llenan sus datos vacíos y se pone esa bonificación: nunca se duplica.',
      cuerpo: '<div id="vistaTraer"><div class="rh-traer-espera"><div class="m-cargando-linea"></div><span>Leyendo la planilla del ERP…</span></div></div>',
      botones: [{ txt: 'Cancelar' }, { txt: 'Traer los marcados', clase: 'm-btn-primario', ico: 'bajar', titulo: 'Guarda en el expediente a las personas marcadas', accion: async () => {
        const listas = filas.filter((f, i) => marcadas.has(i) && f.estado !== 'revisar');
        if (!listas.length) { aviso('Marca al menos a una persona.', 'aviso'); return false; }
        await guardarImportados(listas);
      } }]
    });
    const zona = v.cuerpo.querySelector('#vistaTraer');
    const pintarLista = () => {
      const n = { nuevo: 0, existe: 0, revisar: 0 };
      filas.forEach(x => { n[x.estado] += 1; });
      const marcables = filas.map((f, i) => i).filter(i => filas[i].estado !== 'revisar');
      const todas = marcables.length && marcables.every(i => marcadas.has(i));
      zona.innerHTML = `<div class="rh-chips rh-resumen-imp"><span class="m-estado aprobado">${n.nuevo} ${n.nuevo === 1 ? 'nueva' : 'nuevas'}</span><span class="m-estado en-proceso">${n.existe} ya ${n.existe === 1 ? 'está' : 'están'}</span>${n.revisar ? `<span class="m-estado error">${n.revisar} por revisar en el ERP</span>` : ''}</div>
        <div class="rh-lista rh-traer">
          <div class="rh-masa${marcadas.size ? ' activa' : ''}"><label class="rh-check" title="Marcar o desmarcar a todos los que se ven"><input type="checkbox" id="traerTodos" ${todas ? 'checked' : ''}><span>${marcadas.size ? `${marcadas.size} ${marcadas.size === 1 ? 'marcada' : 'marcadas'}` : 'Marcar todos'}</span></label></div>
          ${caja('buscarTraer', 'Buscar por nombre, DPI o puesto', filas.length)}
          <ul class="rh-filas rh-traer-filas">${filas.map((f, i) => {
            const nom = `${f.datos.nombres || ''} ${f.datos.apellidos || ''}`.trim() || 'Sin nombre';
            const sub = [f.datos.dpi ? 'DPI ' + f.datos.dpi : 'Sin DPI', f.puesto || '', f.ingreso ? 'Ingreso ' + fecha(f.ingreso) : ''].filter(Boolean).join(' · ');
            return `<li data-clave="${esc([f.codigo, f.datos.afiliacion_igss || ''].join(' '))}"${f.estado === 'revisar' ? ' class="rh-traer-no"' : ''}>
              <label class="rh-marca" title="${f.estado === 'revisar' ? 'Corrígelo primero en la planilla del ERP' : 'Marcar a ' + esc(nom)}"><input type="checkbox" data-traer="${i}" ${marcadas.has(i) ? 'checked' : ''} ${f.estado === 'revisar' ? 'disabled' : ''} aria-label="Marcar a ${esc(nom)}"></label>
              <span class="m-avatar rh-avatar" aria-hidden="true">${esc(iniciales(nom))}</span>
              <span class="rh-fila-txt"><b>${esc(nom)}</b><small>${esc(sub)}</small>${f.notas.length ? `<small class="m-texto-suave">${esc(f.notas.join(' · '))}</small>` : ''}</span>
              <span class="rh-fila-der rh-traer-est"><span class="m-estado ${f.baja ? 'error' : 'aprobado'}">${f.baja ? 'De baja' : 'Activo'}</span><span class="m-estado ${f.estado === 'nuevo' ? 'aprobado' : f.estado === 'existe' ? 'en-proceso' : 'error'}">${f.estado === 'nuevo' ? 'Nuevo' : f.estado === 'existe' ? 'Ya está' : 'Revisar'}</span></span>
            </li>`;
          }).join('')}</ul>
        </div>`;
      const b = zona.querySelector('#buscarTraer');
      if (b && b.value && window.RRHHBuscador && window.RRHHBuscador.filtrar) window.RRHHBuscador.filtrar(b);
      zona.querySelectorAll('[data-traer]').forEach(c => { c.onchange = () => { const i = Number(c.dataset.traer); c.checked ? marcadas.add(i) : marcadas.delete(i); pintarLista(); }; });
      const tt = zona.querySelector('#traerTodos');
      tt.onchange = () => { zona.querySelectorAll('.rh-traer-filas > li:not([hidden]) [data-traer]:not([disabled])').forEach(c => { const i = Number(c.dataset.traer); tt.checked ? marcadas.add(i) : marcadas.delete(i); }); pintarLista(); };
    };
    try {
      const r = await trabajadoresERP();
      if (!v.el.isConnected) return;
      if (r.sinCliente) { zona.innerHTML = `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>Esta empresa no está en el ERP</b><span>No hay un cliente de la firma con el NIT ${esc(S.emp.nit || '(sin NIT)')}. Revisa el NIT en Datos de la empresa.</span></div>`; return; }
      const lista = Array.isArray(r.lista) ? r.lista : [];
      if (r.sinHistorial) aviso('No se pudo leer el salario por año en el ERP. Lo demás sí se trae; ese dato lo puedes escribir en cada ficha.', 'aviso', 9000);
      if (!lista.length) { zona.innerHTML = `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>La planilla del ERP no tiene personas</b><span>${esc(r.cliente || S.emp.nombre)} todavía no tiene trabajadores en Planillas del ERP.</span></div>`; return; }
      const vistos = new Set();
      filas = lista.map(t => filaDeERP(t, vistos)).sort((a, b) => ((a.estado === 'revisar') - (b.estado === 'revisar')) || (a.baja - b.baja) || `${a.datos.nombres || ''} ${a.datos.apellidos || ''}`.localeCompare(`${b.datos.nombres || ''} ${b.datos.apellidos || ''}`, 'es'));
      filas.forEach((f, i) => { if (f.estado === 'nuevo' || (f.estado === 'existe' && f.cambia)) marcadas.add(i); });
      pintarLista();
    } catch (e) {
      if (v.el.isConnected) zona.innerHTML = `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>No se pudo leer la planilla del ERP</b><span>${esc(e.message || String(e))}</span></div>`;
    }
  }

  function pantallaCatalogos() {
    const t = S.catTab;
    const filas = (S.cat[t] || []).slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const q = sinTildes(S.catQ);
    const vis = filas.filter(f => !q || sinTildes([f.nombre, f.direccion, f.dias].join(' ')).includes(q));
    const campoDe = Object.keys(CAT_DE).find(k => CAT_DE[k] === t);
    const uso = id => S.empleados.filter(e => e[campoDe] === id && e.estado !== 'baja').length;
    const editable = puedeTrabajar();
    luego(() => {
      app.querySelectorAll('[data-cat]').forEach(b => { b.onclick = () => { S.catQ = ''; ir(`#/e/${encodeURIComponent(S.eid)}/catalogos/${b.dataset.cat}`); }; });
      const a = document.getElementById('agregarCat'); if (a) a.onclick = () => editarCat(t, null);
      app.querySelectorAll('[data-lapiz-cat]').forEach(b => { b.onclick = () => editarCat(t, filas.find(f => f.id === b.dataset.lapizCat)); });
      app.querySelectorAll('[data-quitar-cat]').forEach(b => { b.onclick = async () => {
        const f = filas.find(x => x.id === b.dataset.quitarCat), n = uso(f.id);
        if (await confirmar(n ? `${n} ${n === 1 ? 'persona usa' : 'personas usan'} «${esc(f.nombre)}». Si lo quitas, ${n === 1 ? 'queda' : 'quedan'} sin ${CAT_TXT[t][1]} hasta que le pongas otro.` : `Se quita «${esc(f.nombre)}» de ${CAT_TXT[t][0].toLowerCase()}.`, { si: 'Quitar', peligro: true })) { await D.borrar(t, f.id); aviso('Quitado.', 'exito'); }
      }; });
      const b = document.getElementById('buscarCat'); if (b) b.oninput = () => { S.catQ = b.value; const pos = b.selectionStart; pintar(false).then(() => { const x = document.getElementById('buscarCat'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
    });
    const extra = f => t === 'sucursales' ? esc([f.direccion, f.radio ? `marca a menos de ${f.radio} m` : ''].filter(Boolean).join(' · ')) : t === 'horarios' ? esc([f.entrada && f.salida ? `${f.entrada} a ${f.salida}` : '', f.dias].filter(Boolean).join(' · ')) : '';
    return encabezado(esc(S.emp.nombre), 'Catálogos', 'Las listas que se eligen en la ficha de cada persona.', editable ? btn('agregarCat', 'Agregar ' + CAT_TXT[t][1], 'mas', 'm-btn-primario', 'Agregar a ' + CAT_TXT[t][0].toLowerCase()) : '') +
      `<div class="rh-chips rh-pestanas" role="tablist">${Object.keys(CAT_TXT).map(k => `<button type="button" class="m-chip" role="tab" data-cat="${k}" aria-pressed="${k === t}" aria-selected="${k === t}" title="Ver ${CAT_TXT[k][0].toLowerCase()}">${CAT_TXT[k][0]} <span class="rh-chip-n">${(S.cat[k] || []).length}</span></button>`).join('')}</div>
      <div class="m-tarjeta rh-lista">
        ${filas.length > 12 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarCat" type="search" placeholder="Buscar en ${CAT_TXT[t][0].toLowerCase()}" value="${esc(S.catQ)}" aria-label="Buscar en el catálogo"></div>` : ''}
        ${vis.length ? `<ul class="rh-filas rh-cat">${vis.map(f => `<li><span class="rh-fila-txt"><b>${esc(f.nombre)}</b>${extra(f) ? `<small>${extra(f)}</small>` : ''}</span><span class="rh-uso">${uso(f.id)} ${uso(f.id) === 1 ? 'persona' : 'personas'}</span>${editable ? `<span class="rh-botones rh-botones-fila"><button type="button" class="m-icono-btn" data-lapiz-cat="${esc(f.id)}" title="Cambiar «${esc(f.nombre)}»" aria-label="Cambiar">${svg('lapiz')}</button><button type="button" class="m-icono-btn" data-quitar-cat="${esc(f.id)}" title="Quitar «${esc(f.nombre)}»" aria-label="Quitar">${svg('basura')}</button></span>` : ''}</li>`).join('')}</ul>` : `<div class="m-vacio"><span class="m-logo" aria-hidden="true"></span><b>${filas.length ? 'Nada coincide' : 'Todavía no hay ' + CAT_TXT[t][0].toLowerCase()}</b><span>${editable && !filas.length ? 'Agrégalos con el botón de arriba o al importar el Excel.' : ''}</span></div>`}
      </div>`;
  }
  function editarCat(t, f) {
    const campos = [{ k: 'nombre', l: 'Nombre', req: 1, ancho: 1 }];
    if (t === 'sucursales') campos.push({ k: 'direccion', l: 'Dirección', ancho: 1 }, { k: 'radio', l: 'Distancia para marcar (metros)', num: 1, ayuda: 'Para la asistencia con ubicación' }, { k: 'lat', l: 'Latitud', ph: '14.6302' }, { k: 'lng', l: 'Longitud', ph: '-90.6066' });
    if (t === 'horarios') campos.push({ k: 'entrada', l: 'Entrada', ph: '08:00' }, { k: 'salida', l: 'Salida', ph: '17:00' }, { k: 'dias', l: 'Días', ancho: 1, lista: ['Lunes a viernes', 'Lunes a sábado', 'Lunes a domingo', 'Turnos rotativos'] });
    ventana({
      titulo: (f ? 'Cambiar ' : 'Agregar ') + CAT_TXT[t][1], ancho: 520,
      cuerpo: `<div class="rh-form">${campos.map(c => campoHTML(c, f ? f[c.k] : '')).join('')}</div>${t === 'sucursales' ? `<button type="button" class="m-chip-accion" id="usarUbicacion" title="Pone la ubicación de este aparato; úsalo estando en la sucursal">${svg('empresa')}Usar mi ubicación actual</button>` : ''}`,
      alAbrir: v => { const u = v.cuerpo.querySelector('#usarUbicacion'); if (u) u.onclick = () => { if (!navigator.geolocation) { aviso('Este aparato no da la ubicación.', 'aviso'); return; } navigator.geolocation.getCurrentPosition(pos => { v.cuerpo.querySelector('[name=lat]').value = pos.coords.latitude.toFixed(6); v.cuerpo.querySelector('[name=lng]').value = pos.coords.longitude.toFixed(6); aviso('Ubicación puesta.', 'exito', 2000); }, () => aviso('No se pudo leer la ubicación. Revisa el permiso del navegador.', 'aviso', 6000), { enableHighAccuracy: true, timeout: 10000 }); }; },
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async v => {
        const d = leerForm(v.cuerpo, campos);
        ['lat', 'lng'].forEach(k => { if (d[k] !== undefined) d[k] = d[k] === '' || isNaN(Number(d[k])) ? '' : Number(d[k]); });
        if (t === 'sucursales' && !(f && f.qr_token)) d.qr_token = 'qr-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        if (!d.nombre) { aviso('Escribe el nombre.', 'aviso'); return false; }
        const rep = (S.cat[t] || []).find(x => x.id !== (f && f.id) && normal(x.nombre) === normal(d.nombre));
        if (rep) { aviso(`Ya existe «${esc(rep.nombre)}».`, 'aviso'); return false; }
        if (d.radio !== undefined) d.radio = d.radio === '' ? '' : Number(d.radio) || '';
        await D.guardar(t, { ...(f || {}), ...d, empresa_id: S.eid, activo: true });
        aviso('Guardado.', 'exito', 2000);
      } }]
    });
  }

  function pantallaUsuarios() {
    const filas = S.miembros.map(m => ({ m, u: S.usuarios.find(u => u.id === m.usuario_id) || { nombre: '—', correo: '' } })).sort((a, b) => a.u.nombre.localeCompare(b.u.nombre, 'es'));
    luego(() => {
      document.getElementById('invitar').onclick = () => editarMiembro(null);
      app.querySelectorAll('[data-lapiz-m]').forEach(b => { b.onclick = () => editarMiembro(filas.find(x => x.m.id === b.dataset.lapizM)); });
      app.querySelectorAll('[data-quitar-m]').forEach(b => { b.onclick = async () => {
        const x = filas.find(z => z.m.id === b.dataset.quitarM);
        const admins = filas.filter(z => z.m.rol === 'admin').length;
        if (x.m.rol === 'admin' && admins === 1) { aviso('Es el único administrador. Primero nombra a otro.', 'aviso', 6000); return; }
        if (x.m.usuario_id === S.yo.id && !(await confirmar('Te vas a quitar tu propio acceso a esta empresa.', { si: 'Quitarme', peligro: true }))) return;
        if (x.m.usuario_id !== S.yo.id && !(await confirmar(`${esc(x.u.nombre)} ya no podrá entrar a ${esc(S.emp.nombre)}.`, { si: 'Quitar acceso', peligro: true }))) return;
        await D.guardar('membresias', { id: x.m.id, empresa_id: x.m.empresa_id, activo: false, hasta: hoyISO() });
        aviso('Acceso quitado.', 'exito');
      }; });
    });
    return encabezado(esc(S.emp.nombre), 'Usuarios', 'Quién entra a esta empresa y qué puede hacer. El rol de empleado llega con el portal.', btn('invitar', 'Invitar', 'mas', 'm-btn-primario', 'Dar acceso a una persona con su correo')) +
      `<div class="m-tarjeta rh-lista">${caja('buscarUsuarios', 'Buscar por nombre, correo o rol', filas.length)}<ul class="rh-filas rh-usuarios">${filas.map(({ m, u }) => `<li><span class="m-avatar rh-avatar">${esc(iniciales(u.nombre))}</span><span class="rh-fila-txt"><b>${esc(u.nombre)}${u.id === S.yo.id ? ' <small class="m-texto-suave">(tú)</small>' : ''}</b><small>${esc(u.correo)}</small></span><span class="rh-rol"><span class="m-estado en-proceso">${esc(D.ROLES[m.rol])}</span>${m.rol === 'jefe' ? `<small>${esc(catNombre('departamento_id', m.departamento_id) || 'Sin área')}</small>` : ''}</span><span class="m-estado ${u.estado === 'invitado' ? 'pendiente' : 'aprobado'}">${u.estado === 'invitado' ? 'Invitado' : 'Activo'}</span><span class="rh-botones rh-botones-fila"><button type="button" class="m-icono-btn" data-lapiz-m="${esc(m.id)}" title="Cambiar el rol de ${esc(u.nombre)}" aria-label="Cambiar rol">${svg('lapiz')}</button><button type="button" class="m-icono-btn" data-quitar-m="${esc(m.id)}" title="Quitarle el acceso a ${esc(u.nombre)}" aria-label="Quitar acceso">${svg('basura')}</button></span></li>`).join('')}</ul></div>
      <div class="m-tarjeta rh-nota">${svg('candado')}<span><b>Qué ve cada rol.</b> Administrador: todo, usuarios y el acceso de la firma. Encargado de RRHH: empleados, documentos y catálogos. Jefe de área: solo su gente, sin salarios ni documentos.${C.conFirma ? ` ${esc(C.firma)}: entra mientras el acceso de la firma esté abierto.` : ''}</span></div>`;
  }
  function editarMiembro(x, cx) {
    cx = cx || { emp: S.emp, eid: S.eid, miembros: S.miembros, deps: S.cat.departamentos || [] };
    const deps = cx.deps.map(d => [d.id, d.nombre]);
    const campos = x ? [] : [{ k: 'nombre', l: 'Nombre' }, { k: 'correo', l: 'Correo', tipo: 'correo', req: 1 }];
    campos.push({ k: 'rol', l: 'Rol', tipo: 'select', op: [['admin', 'Administrador'], ['rrhh', 'Encargado de RRHH'], ['jefe', 'Jefe de área']], req: 1 }, { k: 'departamento_id', l: 'Área del jefe', tipo: 'select', op: deps, ayuda: 'Solo para jefe de área' });
    ventana({
      titulo: x ? 'Rol de ' + x.u.nombre : 'Invitar a ' + (cx.emp.comercial || cx.emp.nombre), sub: x ? '' : (D.demo ? 'En la demo no se manda correo: entra con ese correo y la contraseña demo.' : 'Le sale un código de invitación para entregárselo. Con él crea su contraseña.'), ancho: 520,
      cuerpo: `<div class="rh-form">${campos.map(c => campoHTML(c, x ? x.m[c.k] : c.k === 'rol' ? (cx.miembros.some(m => m.rol === 'admin') ? 'rrhh' : 'admin') : '')).join('')}</div>`,
      botones: [{ txt: 'Cancelar' }, { txt: x ? 'Guardar' : 'Invitar', clase: 'm-btn-primario', accion: async v => {
        const f = leerForm(v.cuerpo, campos);
        if (f.rol === 'jefe' && !f.departamento_id) { aviso('Elige el área del jefe.', 'aviso'); return false; }
        if (x) {
          const admins = cx.miembros.filter(m => m.rol === 'admin').length;
          if (x.m.rol === 'admin' && f.rol !== 'admin' && admins === 1) { aviso('Es el único administrador. Primero nombra a otro.', 'aviso', 6000); return false; }
          await D.guardar('membresias', { id: x.m.id, empresa_id: x.m.empresa_id, rol: f.rol, departamento_id: f.rol === 'jefe' ? f.departamento_id : '' });
          aviso('Rol cambiado.', 'exito', 2200);
        } else {
          const r = await D.invitar(cx.eid, f);
          aviso(`${esc(r.usuario.nombre)} quedó invitado como ${esc(D.ROLES[f.rol])}.`, 'exito');
          if (r.codigo) setTimeout(() => mostrarCodigo(r.usuario.nombre, r.usuario.correo, r.codigo), 300);
        }
        if (cx.listo) cx.listo();
      } }]
    });
  }

  function pantallaDatosEmpresa() {
    const e = S.emp;
    const activos = S.empleados.filter(x => x.estado !== 'baja').length;
    const sugerido = paqueteDe(activos);
    const esAdmin = S.rol === 'admin';
    luego(() => {
      const l = document.getElementById('editarEmpresa'); if (l) l.onclick = editarEmpresa;
      const img = document.getElementById('logoEmpresa');
      if (img && e.logo_archivo_id) D.verArchivo(e.logo_archivo_id).then(a => { if (a) img.src = a.url; }).catch(() => null);
      const sl = document.getElementById('subirLogo'), al = document.getElementById('archivoLogo');
      if (sl && al) {
        sl.onclick = () => al.click();
        al.onchange = async () => {
          const f = al.files && al.files[0];
          if (!f) return;
          if (!/^image\//.test(f.type)) { aviso('Elige una imagen PNG, JPG o WEBP.', 'aviso'); return; }
          if (f.size > 2 * 1024 * 1024) aviso('La imagen pesa más de 2 MB. Se guardó igual; una más liviana carga más rápido.', 'aviso', 7000);
          try { const k = await D.subirArchivo(e.id, f); await D.guardar('empresas', { id: e.id, logo_archivo_id: k }); aviso('Logo guardado.', 'exito', 2500); } catch (err) { falla(err); }
        };
      }
      const imgS = document.getElementById('selloEmpresa');
      if (imgS && e.sello_archivo_id) D.verArchivo(e.sello_archivo_id).then(a => { if (a) imgS.src = a.url; }).catch(() => null);
      const ss = document.getElementById('subirSello'), as = document.getElementById('archivoSello');
      if (ss && as) {
        ss.onclick = () => as.click();
        as.onchange = async () => {
          const f = as.files && as.files[0];
          if (!f) return;
          if (!/^image\//.test(f.type)) { aviso('Elige una imagen PNG, JPG o WEBP.', 'aviso'); return; }
          try { const k = await D.subirArchivo(e.id, f); await D.guardar('empresas', { id: e.id, sello_archivo_id: k }); aviso('Sello guardado.', 'exito', 2500); } catch (err) { falla(err); }
        };
      }
      const qs = document.getElementById('quitarSello'); if (qs) qs.onclick = async () => { if (await confirmar('Los documentos salen con el sello que dibuja el sistema.', { si: 'Quitar sello', peligro: true, titulo: 'Quitar el sello' })) { await D.guardar('empresas', { id: e.id, sello_archivo_id: '' }).catch(falla); aviso('Sello quitado.', 'exito', 2500); } };
      const ql = document.getElementById('quitarLogo'); if (ql) ql.onclick = async () => { if (await confirmar('Los documentos salen solo con el nombre de la empresa.', { si: 'Quitar logo', peligro: true, titulo: 'Quitar el logo' })) { await D.guardar('empresas', { id: e.id, logo_archivo_id: '' }).catch(falla); aviso('Logo quitado.', 'exito', 2500); } };
      const a = document.getElementById('accesoFirma'); if (a) a.onclick = async () => {
        const abrir = !e.acceso_firma;
        if (await confirmar(abrir ? `La ${esc(C.firma)} podrá ver y trabajar los empleados, documentos y planilla de ${esc(e.nombre)}.` : `La ${esc(C.firma)} deja de ver la información de ${esc(e.nombre)}. Lo puedes volver a abrir cuando quieras.`, { si: abrir ? 'Abrir acceso' : 'Cerrar acceso', titulo: abrir ? 'Abrir el acceso de la firma' : 'Cerrar el acceso de la firma', peligro: !abrir })) {
          await D.guardar('empresas', { id: e.id, acceso_firma: abrir });
          aviso(abrir ? 'La firma ya puede entrar.' : 'Acceso de la firma cerrado.', 'exito');
        }
      };
    });
    return encabezado(esc(e.nombre), 'Datos de la empresa', '', puedeAdministrar() ? btn('editarEmpresa', 'Editar', 'lapiz', 'm-btn-secundario', 'Cambiar los datos de la empresa') : '') +
      `<div class="rh-rejilla-2">
        <section class="m-tarjeta"><h2 class="m-seccion-titulo">Empresa</h2><dl class="rh-datos">${CAMPOS_EMPRESA.map(c => `<div class="${c.ancho ? 'rh-ancho' : ''}"><dt>${esc(c.l)}</dt><dd>${c.tipo === 'igss' ? esc(igssTexto(c.cat, e[c.k], e.departamento_igss) || '—') : c.tipo === 'select' ? esc(txtOp(c.k, e[c.k])) : c.k === 'nit' && e.nit && !D.nitValido(e.nit) ? esc(e.nit) + ' <span class="m-estado error">Revisar</span>' : esc(e[c.k] || '—')}</dd></div>`).join('')}</dl></section>
        <div class="rh-columna">
          ${C.conFirma ? `<section class="m-tarjeta rh-acceso-firma ${e.acceso_firma ? 'abierto' : 'cerrado'}"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Acceso de la firma</h2><span class="m-estado ${e.acceso_firma ? 'aprobado' : 'pendiente'}">${e.acceso_firma ? 'Abierto' : 'Cerrado'}</span></div>
            <p class="rh-txt">${e.acceso_firma ? `La ${esc(C.firma)} puede ver y trabajar la información de su personal para llevarle la planilla, el IGSS y las prestaciones.` : `La ${esc(C.firma)} no ve la información de su personal.`}</p>
            ${esAdmin ? btn('accesoFirma', e.acceso_firma ? 'Cerrar acceso' : 'Abrir acceso', e.acceso_firma ? 'candado' : 'abierto', 'm-btn-secundario', e.acceso_firma ? 'La firma deja de ver la información' : 'La firma vuelve a ver la información') : '<p class="m-texto-suave">Solo el administrador de la empresa lo abre o lo cierra.</p>'}
          </section>` : ''}
          <section class="m-tarjeta"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Logo para documentos</h2></div>
            <div class="rh-logo-empresa">${e.logo_archivo_id ? `<img id="logoEmpresa" alt="Logo de ${esc(e.nombre)}">` : '<span class="m-texto-suave">Sin logo: el finiquito y los documentos salen con el nombre de la empresa.</span>'}</div>
            ${puedeAdministrar() ? `<div class="rh-botones">${btn('subirLogo', e.logo_archivo_id ? 'Cambiar logo' : 'Subir logo', 'subir', 'm-btn-secundario m-btn-sm', 'Imagen PNG, JPG o WEBP para el finiquito y otros documentos')}${e.logo_archivo_id ? btn('quitarLogo', 'Quitar', 'basura', 'm-btn-fantasma m-btn-sm', 'Los documentos salen solo con el nombre') : ''}</div><input type="file" id="archivoLogo" accept="image/png,image/jpeg,image/webp" hidden>` : ''}
          </section>
          <section class="m-tarjeta"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Sello para documentos</h2></div>
            <div class="rh-logo-empresa rh-sello-empresa">${e.sello_archivo_id ? `<img id="selloEmpresa" alt="Sello de ${esc(e.nombre)}">` : (EXT.selloSVG ? EXT.selloSVG(e) : '')}</div>
            <p class="m-ayuda">${e.sello_archivo_id ? 'Es la imagen que subieron.' : 'Sin imagen: los documentos llevan este sello que dibuja el sistema.'}</p>
            ${puedeAdministrar() ? `<div class="rh-botones">${btn('subirSello', e.sello_archivo_id ? 'Cambiar sello' : 'Subir sello', 'subir', 'm-btn-secundario m-btn-sm', 'Imagen PNG con fondo transparente, de preferencia')}${e.sello_archivo_id ? btn('quitarSello', 'Quitar', 'basura', 'm-btn-fantasma m-btn-sm', 'Vuelve al sello dibujado') : ''}</div><input type="file" id="archivoSello" accept="image/png,image/jpeg,image/webp" hidden>` : ''}
          </section>
          <section class="m-tarjeta"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Paquete</h2>${chipCancelado(e)}</div>
            <dl class="rh-datos"><div><dt>Contratado</dt><dd>${esc(txtOp('paquete', e.paquete))}</dd></div><div><dt>Cuota</dt><dd class="m-cifra">${esc(cuotaPlanTxt(e))}</dd></div><div><dt>Empleados activos</dt><dd>${activos}</dd></div></dl>
            ${sugerido !== e.paquete ? `<p class="rh-nota-chica">${svg('aviso')}Con ${activos} ${activos === 1 ? 'empleado activo' : 'empleados activos'} le corresponde «${esc(txtOp('paquete', sugerido))}» (${Q(PRECIO[sugerido])} al mes).</p>` : ''}
            <p class="m-ayuda rh-paq-nota">${S.yo.firma ? 'Se cambia en el ERP › Planes y accesos.' : 'El paquete lo cambia la firma.'}</p>
          </section>
        </div>
      </div>`;
  }
  function editarEmpresa() { return editarCliente(S.emp); }
  const CAMPO_ESTADO = { k: 'estado', l: 'Estado del cliente', tipo: 'select', op: [['activa', 'Activa'], ['baja', 'De baja']], req: 1, ayuda: 'De baja no borra nada: sale aparte en la lista de empresas y se vuelve a activar aquí mismo' };
  async function editarCliente(e0, tab) {
    if (!e0) return;
    await IGSS_CAT;
    const e = (await D.obtener('empresas', e0.id).catch(() => null)) || e0;
    const esFirma = S.yo.firma, nom = e.comercial || e.nombre;
    const campos = CAMPOS_EMPRESA.filter(c => c.k !== 'paquete').concat(esFirma ? [CAMPO_ESTADO] : []);
    const PEST = [['datos', 'Datos', 'Razón social, NIT, IGSS y documentos' + (esFirma ? ' y si está activa o de baja' : '')], ['usuarios', 'Administrador y usuarios', 'Quién entra a esta empresa y con qué rol'], ['marca', 'Logo y sello', 'Lo que sale en el finiquito, las cartas y los demás documentos']];
    const ab = PEST.some(p => p[0] === tab) ? tab : 'datos';
    const sub = [e.codigo_firma, e.nit ? 'NIT ' + e.nit : '', e.estado === 'baja' ? 'De baja' : ''].filter(Boolean).join(' · ');
    ventana({
      titulo: 'Editar · ' + nom, sub: esc(sub), ancho: 760,
      cuerpo: `<div class="rh-chips rh-ed-pest" role="tablist" aria-label="Partes de la empresa">${PEST.map(([k, t, ti]) => `<button type="button" class="m-chip" role="tab" data-ed-pest="${k}" aria-selected="${k === ab}" aria-pressed="${k === ab}" title="${esc(ti)}">${t}</button>`).join('')}</div>
        <div class="rh-ed-panel" data-ed-panel="datos"${ab === 'datos' ? '' : ' hidden'}><div class="rh-form">${campos.map(c => campoHTML(c, c.k === 'estado' ? (e.estado === 'baja' ? 'baja' : 'activa') : e[c.k], e)).join('')}</div><p class="m-ayuda rh-paq-nota">${esFirma ? 'El paquete se cambia en el ERP › Planes y accesos.' : 'El paquete y si está activa o de baja los cambia la firma.'}</p></div>
        <div class="rh-ed-panel" data-ed-panel="usuarios"${ab === 'usuarios' ? '' : ' hidden'}></div>
        <div class="rh-ed-panel" data-ed-panel="marca"${ab === 'marca' ? '' : ' hidden'}></div>`,
      botones: [{ txt: 'Cancelar', titulo: 'Cierra sin guardar lo que cambió en Datos' }, { txt: 'Guardar', clase: 'm-btn-primario', ico: 'alta', titulo: 'Guarda los datos de la empresa (lo de Usuarios y Logo y sello ya se guarda al momento)', accion: async v => {
        const f = leerForm(v.cuerpo.querySelector('[data-ed-panel="datos"]'), campos);
        if (f.codigo_firma != null) f.codigo_firma = String(f.codigo_firma).replace(/\s+/g, '').toUpperCase();
        if (!f.nombre) { if (v.mostrar) v.mostrar('datos'); aviso('La razón social no puede quedar vacía.', 'aviso'); return false; }
        if (f.nit && !D.nitValido(f.nit)) aviso('El NIT no pasa la verificación de su dígito. Se guardó igual; revísalo.', 'aviso', 7000);
        await D.guardar('empresas', { id: e.id, ...f });
        const cambioEst = esFirma && f.estado && (f.estado === 'baja') !== (e.estado === 'baja');
        aviso(cambioEst ? (f.estado === 'baja' ? `Guardado. ${esc(nom)} quedó de baja; no se borró nada.` : `Guardado. ${esc(nom)} volvió a quedar activa.`) : 'Guardado.', 'exito', 3500);
      } }],
      alAbrir: v => {
        const cargado = {};
        v.mostrar = k => {
          v.cuerpo.querySelectorAll('[data-ed-pest]').forEach(b => { const s = b.dataset.edPest === k; b.setAttribute('aria-selected', String(s)); b.setAttribute('aria-pressed', String(s)); });
          v.cuerpo.querySelectorAll('[data-ed-panel]').forEach(p => { p.hidden = p.dataset.edPanel !== k; });
          if (!cargado[k]) { cargado[k] = true; if (k === 'usuarios') panelUsuarios(v, e); if (k === 'marca') panelMarca(v, e); }
        };
        v.cuerpo.querySelectorAll('[data-ed-pest]').forEach(b => { b.onclick = () => v.mostrar(b.dataset.edPest); });
        v.mostrar(ab);
      }
    });
  }
  async function panelUsuarios(v, e) {
    const p = v.cuerpo.querySelector('[data-ed-panel="usuarios"]');
    if (!p) return;
    if (!p.firstElementChild) p.innerHTML = '<div class="m-cargando-linea"></div>';
    let mem = [], us = [], deps = [];
    try { [mem, us, deps] = await Promise.all([D.listar('membresias', { empresa_id: e.id }), D.listar('usuarios'), D.listar('departamentos', { empresa_id: e.id }).catch(() => [])]); }
    catch (err) { p.innerHTML = `<p class="m-ayuda">No se pudieron leer los usuarios: ${esc(err.message || String(err))}</p>`; return; }
    const miembros = mem.filter(m => m.activo !== false && m.rol !== 'empleado');
    const filas = miembros.map(m => ({ m, u: us.find(u => u.id === m.usuario_id) || { nombre: '—', correo: '' } })).sort((a, b) => ((a.m.rol === 'admin' ? 0 : 1) - (b.m.rol === 'admin' ? 0 : 1)) || a.u.nombre.localeCompare(b.u.nombre, 'es'));
    const dep = id => (deps.find(d => d.id === id) || {}).nombre || '';
    const cx = { emp: e, eid: e.id, miembros, deps, listo: () => panelUsuarios(v, e) };
    const nA = filas.filter(x => x.m.rol === 'admin').length;
    p.innerHTML = `<div class="rh-ed-cab"><p class="m-ayuda">${nA ? (nA === 1 ? 'Tiene 1 administrador.' : `Tiene ${nA} administradores.`) : 'Todavía no tiene administrador: invítelo y escoja el rol Administrador.'} Lo de esta pestaña se guarda al momento.</p>${btn('edInvitar', 'Invitar', 'mas', 'm-btn-secundario m-btn-sm', 'Da acceso a esta empresa a una persona con su correo')}</div>
      ${filas.length ? `${caja('edBuscarUsuarios', 'Buscar por nombre, correo o rol', filas.length)}<ul class="rh-filas rh-usuarios">${filas.map(({ m, u }) => `<li><span class="m-avatar rh-avatar">${esc(iniciales(u.nombre))}</span><span class="rh-fila-txt"><b>${esc(u.nombre)}${u.id === S.yo.id ? ' <small class="m-texto-suave">(tú)</small>' : ''}</b><small>${esc(u.correo)}</small></span><span class="rh-rol"><span class="m-estado en-proceso">${esc(D.ROLES[m.rol])}</span>${m.rol === 'jefe' ? `<small>${esc(dep(m.departamento_id) || 'Sin área')}</small>` : ''}</span><span class="m-estado ${u.estado === 'invitado' ? 'pendiente' : 'aprobado'}">${u.estado === 'invitado' ? 'Invitado' : 'Activo'}</span><span class="rh-botones rh-botones-fila"><button type="button" class="m-icono-btn" data-ed-lapiz-m="${esc(m.id)}" title="Cambia el rol de ${esc(u.nombre)}" aria-label="Cambiar rol de ${esc(u.nombre)}">${svg('lapiz')}</button><button type="button" class="m-icono-btn" data-ed-quitar-m="${esc(m.id)}" title="Le quita a ${esc(u.nombre)} el acceso a esta empresa" aria-label="Quitar acceso a ${esc(u.nombre)}">${svg('basura')}</button></span></li>`).join('')}</ul>` : ''}`;
    p.querySelector('#edInvitar').onclick = () => editarMiembro(null, cx);
    p.querySelectorAll('[data-ed-lapiz-m]').forEach(b => { b.onclick = () => editarMiembro(filas.find(x => x.m.id === b.dataset.edLapizM), cx); });
    p.querySelectorAll('[data-ed-quitar-m]').forEach(b => { b.onclick = async () => {
      const x = filas.find(z => z.m.id === b.dataset.edQuitarM);
      if (x.m.rol === 'admin' && nA === 1) { aviso('Es el único administrador. Primero nombre a otro.', 'aviso', 6000); return; }
      if (!(await confirmar(x.m.usuario_id === S.yo.id ? 'Se va a quitar su propio acceso a esta empresa.' : `${esc(x.u.nombre)} ya no podrá entrar a ${esc(e.nombre)}.`, { si: x.m.usuario_id === S.yo.id ? 'Quitarme' : 'Quitar acceso', peligro: true, titulo: 'Quitar el acceso' }))) return;
      try { await D.guardar('membresias', { id: x.m.id, empresa_id: x.m.empresa_id, activo: false, hasta: hoyISO() }); aviso('Acceso quitado.', 'exito'); } catch (err) { falla(err); }
      panelUsuarios(v, e);
    }; });
  }
  function panelMarca(v, e) {
    const p = v.cuerpo.querySelector('[data-ed-panel="marca"]');
    if (!p) return;
    p.innerHTML = `<div class="rh-rejilla-2 rh-ed-marca">
        <section class="rh-ed-caja"><h3 class="m-seccion-titulo">Logo para documentos</h3>
          <div class="rh-logo-empresa">${e.logo_archivo_id ? `<img data-ed-img="logo" alt="Logo de ${esc(e.nombre)}">` : '<span class="m-texto-suave">Sin logo: el finiquito y los documentos salen con el nombre de la empresa.</span>'}</div>
          <div class="rh-botones">${btn('edSubirLogo', e.logo_archivo_id ? 'Cambiar logo' : 'Subir logo', 'subir', 'm-btn-secundario m-btn-sm', 'Escoge una imagen PNG, JPG o WEBP para el finiquito y los demás documentos')}${e.logo_archivo_id ? btn('edQuitarLogo', 'Quitar', 'basura', 'm-btn-fantasma m-btn-sm', 'Los documentos salen solo con el nombre de la empresa') : ''}</div>
          <input type="file" id="edArchivoLogo" accept="image/png,image/jpeg,image/webp" data-filtrar hidden></section>
        <section class="rh-ed-caja"><h3 class="m-seccion-titulo">Sello para documentos</h3>
          <div class="rh-logo-empresa rh-sello-empresa">${e.sello_archivo_id ? `<img data-ed-img="sello" alt="Sello de ${esc(e.nombre)}">` : (EXT.selloSVG ? EXT.selloSVG(e) : '')}</div>
          <p class="m-ayuda">${e.sello_archivo_id ? 'Es la imagen que subieron.' : 'Sin imagen: los documentos llevan este sello que dibuja el sistema.'}</p>
          <div class="rh-botones">${btn('edSubirSello', e.sello_archivo_id ? 'Cambiar sello' : 'Subir sello', 'subir', 'm-btn-secundario m-btn-sm', 'Escoge una imagen PNG con fondo transparente, de preferencia')}${e.sello_archivo_id ? btn('edQuitarSello', 'Quitar', 'basura', 'm-btn-fantasma m-btn-sm', 'Vuelve al sello que dibuja el sistema') : ''}</div>
          <input type="file" id="edArchivoSello" accept="image/png,image/jpeg,image/webp" data-filtrar hidden></section>
      </div><p class="m-ayuda">Lo de esta pestaña se guarda al momento.</p>`;
    [['logo', e.logo_archivo_id], ['sello', e.sello_archivo_id]].forEach(([k, id]) => { const img = p.querySelector(`[data-ed-img="${k}"]`); if (img && id) D.verArchivo(id).then(a => { if (a) img.src = a.url; }).catch(() => null); });
    const poner = async (campo, valor, txt) => { try { await D.guardar('empresas', { id: e.id, [campo]: valor }); e[campo] = valor; aviso(txt, 'exito', 2500); } catch (err) { falla(err); } panelMarca(v, e); };
    [['Logo', 'logo_archivo_id', 'Logo guardado.'], ['Sello', 'sello_archivo_id', 'Sello guardado.']].forEach(([k, campo, txt]) => {
      const sb = p.querySelector('#edSubir' + k), ar = p.querySelector('#edArchivo' + k);
      sb.onclick = () => ar.click();
      ar.onchange = async () => {
        const f = ar.files && ar.files[0];
        if (!f) return;
        if (!/^image\//.test(f.type)) { aviso('Escoja una imagen PNG, JPG o WEBP.', 'aviso'); return; }
        if (f.size > 2 * 1024 * 1024) aviso('La imagen pesa más de 2 MB. Se guarda igual; una más liviana carga más rápido.', 'aviso', 7000);
        try { const id = await D.subirArchivo(e.id, f); await poner(campo, id, txt); } catch (err) { falla(err); }
      };
    });
    const ql = p.querySelector('#edQuitarLogo'); if (ql) ql.onclick = async () => { if (await confirmar('Los documentos salen solo con el nombre de la empresa.', { si: 'Quitar logo', peligro: true, titulo: 'Quitar el logo' })) poner('logo_archivo_id', '', 'Logo quitado.'); };
    const qs = p.querySelector('#edQuitarSello'); if (qs) qs.onclick = async () => { if (await confirmar('Los documentos salen con el sello que dibuja el sistema.', { si: 'Quitar sello', peligro: true, titulo: 'Quitar el sello' })) poner('sello_archivo_id', '', 'Sello quitado.'); };
  }

  Object.assign(ICO, {
    planilla: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M8 13h3M8 16.5h3M14 13h3M14 16.5h3"/>',
    novedad: '<path d="M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2 2.7 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3"/>',
    calendario: '<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/>',
    imprimir: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6Z"/>',
    devolver: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    finiquito: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/><path d="M8 17c1.5-2 2.5-2 3.5 0s2 2 4.5-1"/>',
    regalo: '<rect x="3" y="8" width="18" height="5" rx="1.5"/><path d="M5 13v8h14v-8"/><path d="M12 8v13"/><path d="M12 8c-1.5-3-5-3.5-5-1.2C7 8 9 8 12 8Zm0 0c1.5-3 5-3.5 5-1.2C17 8 15 8 12 8Z"/>',
    pasivo: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'
  });
  window.RRHHApp = { S, D, C, EXT, ICO, svg, esc, sinTildes, Q, MESES, DIAS, hoyISO, fecha, fechaLarga, diasHasta, iniciales, nombreDe, OP, txtOp, catNombre, aviso, falla, ventana, confirmar, campoHTML, leerForm, encabezado, recargarBtn, btn, luego, ir, pintar, puedeTrabajar, puedeAdministrar, esJefe, cargarXLSX, cargarExcelJS, editarSeccion, editarEmpresa, editarCliente, antiguedad, periodosDe, contratadoEl, periodosEntre, diasContratadoEntre, inicioAntiguedad, inicioTrasLiquidacion, diasAntiguedad, guardarPeriodos, marcarLiquidado, abrirReingreso, textoDias, diasEntreISO, clientesFirma, nitLimpio };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else setTimeout(arrancar);
})();
