window.RRHHDatos = (() => {
  const NOMBRE_BD = 'monterroso-rrhh-demo';
  const VERSION_BD = 12;
  const SEMILLA = 15;
  const TABLAS = ['empresas', 'usuarios', 'firma_usuarios', 'membresias', 'departamentos', 'puestos', 'sucursales', 'centros_costo', 'horarios', 'empleados', 'empleado_periodos', 'empleado_cambios', 'empleado_documentos', 'archivos', 'bitacora', 'ajustes', 'planillas', 'planilla_lineas', 'dias_mes', 'novedades', 'liquidaciones', 'isr_empleados', 'informe_empleador', 'plantillas', 'documentos_generados', 'ausencias', 'marcas', 'solicitudes', 'felicitaciones', 'asistente_borradores', 'asistente_revisados', 'asistente_uso', 'comunicados', 'eval_ciclos', 'evaluaciones', 'vacantes', 'candidatos'];
  const PLANILLA = ['planillas', 'planilla_lineas', 'dias_mes', 'novedades', 'liquidaciones', 'isr_empleados', 'informe_empleador'];
  const CATALOGOS = ['departamentos', 'puestos', 'sucursales', 'centros_costo', 'horarios'];
  const ASISTENTE = ['asistente_borradores', 'asistente_revisados', 'asistente_uso', 'comunicados'];
  const RECLUTA = ['vacantes', 'candidatos'];
  const ETAPA_SIMPLE = { recibido: 'Recibido', entrevista: 'En proceso', prueba: 'En proceso', oferta: 'En proceso', contratado: 'Contratado', descartado: 'No siguió' };
  const ROLES = { admin: 'Administrador', rrhh: 'Encargado de RRHH', jefe: 'Jefe de área', empleado: 'Empleado', firma: 'Firma Monterroso' };
  const PRIVADOS_JEFE = ['salario', 'bonificacion', 'forma_pago', 'banco', 'cuenta', 'tipo_cuenta', 'nit', 'afiliacion_igss'];
  const CLAVE_SESION = 'monterroso-rrhh.sesion';

  const CFG = window.RRHH_CONFIG || {};
  const REAL = CFG.modo === 'real';
  const SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  const SB_SRI = 'sha384-GFr3yTh5lJznCbZfpTtXnwboFsxqtTQoeTZCRHhE0579KrRmlCzen5AA8ohaB5ug';
  let sb = null;
  let recupera = false;
  let enlaceMalo = '';
  const RRHH_URL = 'https://rrhh.monterroso.com.gt/';
  const canales = {};
  let ctxCache = null;
  let ctxGen = 0;
  const cache = new Map();
  const CACHE_MS = 60000;
  const precargadas = new Set();
  const olvidarCtx = () => { ctxCache = null; ctxGen++; cache.clear(); precargadas.clear(); };
  const olvidarTabla = t => { for (const k of [...cache.keys()]) if (k.startsWith(t + '|') || k.startsWith(t + '#')) cache.delete(k); };
  const vigente = e => e && Date.now() - e.t < CACHE_MS;
  function deCache(k, pedir) {
    const c = cache.get(k);
    if (vigente(c)) return c.p;
    const e = { t: Date.now(), p: pedir() };
    cache.set(k, e);
    e.p.catch(() => { if (cache.get(k) === e) cache.delete(k); });
    return e.p;
  }
  const SIN_EMPRESA = ['empresas', 'usuarios', 'firma_usuarios'];
  const NO_PRECARGAR = ['ajustes', 'bitacora', 'archivos'];
  function precargar(empresa) {
    if (precargadas.has(empresa)) return;
    precargadas.add(empresa);
    TABLAS.filter(t => !SIN_EMPRESA.includes(t) && !NO_PRECARGAR.includes(t)).forEach(t => { deCache(t + '|' + empresa, () => leerNube(t, empresa)).catch(() => null); });
  }
  async function leerTabla(t, empresa) {
    if (empresa) precargar(empresa);
    if (empresa && !SIN_EMPRESA.includes(t) && vigente(cache.get(t + '|'))) {
      const filas = await cache.get(t + '|').p.catch(() => null);
      if (filas) return structuredClone(filas.filter(f => f.empresa_id === empresa));
    }
    return structuredClone(await deCache(t + '|' + (empresa || ''), () => leerNube(t, empresa)));
  }
  async function leerUno(t, k) {
    if (!k) return undefined;
    for (const [key, e] of [...cache]) {
      if (!key.startsWith(t + '|') || !vigente(e)) continue;
      const filas = await e.p.catch(() => null);
      const f = filas && filas.find(x => x.id === k);
      if (f) return structuredClone(f);
    }
    const filas = await deCache(t + '#' + k, () => leerNube(t, null, [k]));
    return filas[0] ? structuredClone(filas[0]) : undefined;
  }
  let enCurso = 0, escribiendo = 0, tBarra = null, tAviso = null, nodoCarga = null;
  function pintarCarga() {
    const raiz = document.documentElement;
    if (!enCurso) {
      clearTimeout(tBarra); clearTimeout(tAviso); tBarra = tAviso = null;
      raiz.classList.remove('rh-cargando', 'rh-cargando-lento');
      return;
    }
    if (!nodoCarga && document.body) {
      nodoCarga = document.createElement('div');
      nodoCarga.innerHTML = '<div class="rh-carga" aria-hidden="true"><i></i></div><div class="rh-carga-aviso" role="status" aria-live="polite"></div>';
      document.body.appendChild(nodoCarga);
    }
    if (nodoCarga) nodoCarga.querySelector('.rh-carga-aviso').textContent = escribiendo ? 'Guardando…' : 'Cargando…';
    if (!tBarra) tBarra = setTimeout(() => { if (enCurso) raiz.classList.add('rh-cargando'); }, 150);
    if (!tAviso) tAviso = setTimeout(() => { if (enCurso) raiz.classList.add('rh-cargando-lento'); }, 1000);
  }
  async function conCarga(pedir, escribe) {
    enCurso++; if (escribe) escribiendo++;
    pintarCarga();
    try { return await pedir(); } finally { enCurso--; if (escribe) escribiendo--; pintarCarga(); }
  }
  let bd = null;
  const mem = {};
  let yoId = null;
  const oyentes = new Set();
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel('monterroso-rrhh-demo') : null;

  const id = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2));
  const ahora = () => new Date().toISOString();
  const leerLocal = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ponerLocal = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };

  const req = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
  const errNube = e => new Error(e && e.message ? String(e.message).replace(/^.*?ERROR:\s*/, '') : 'No se pudo hablar con la base. Revise su internet.');
  async function leerNube(t, empresa, ids) {
    const { data, error } = await conCarga(() => sb.rpc('rrhh_leer', { p_tabla: t, p_empresa: empresa || null, p_ids: ids || null }));
    if (error) throw errNube(error);
    return data || [];
  }
  async function ponerNube(t, f) {
    const c = { ...f }; delete c.blob; delete c._recortado;
    const { data, error } = await conCarga(() => sb.rpc('rrhh_poner', { p_tabla: t, p_fila: c }), true);
    olvidarTabla(t);
    if (error) throw errNube(error);
    if (['membresias', 'empresas', 'firma_usuarios', 'usuarios'].includes(t)) olvidarCtx();
    return data;
  }
  async function quitarNube(t, k) {
    const { error } = await conCarga(() => sb.rpc('rrhh_quitar', { p_tabla: t, p_id: k }), true);
    olvidarTabla(t);
    if (error) throw errNube(error);
  }
  const todosDemo = async t => bd ? req(bd.transaction(t).objectStore(t).getAll()) : Object.values(mem[t] || {}).map(x => structuredClone(x));
  const unoDemo = async (t, k) => bd ? req(bd.transaction(t).objectStore(t).get(k)) : (mem[t] && mem[t][k] ? structuredClone(mem[t][k]) : undefined);
  const ponerDemo = async (t, f) => { if (bd) return req(bd.transaction(t, 'readwrite').objectStore(t).put(f)); (mem[t] = mem[t] || {})[f.id] = structuredClone(f); };
  const quitarDemo = async (t, k) => { if (bd) return req(bd.transaction(t, 'readwrite').objectStore(t).delete(k)); if (mem[t]) delete mem[t][k]; };
  const todos = (t, empresa) => REAL ? leerTabla(t, empresa) : todosDemo(t);
  const uno = async (t, k) => REAL ? leerUno(t, k) : unoDemo(t, k);
  const poner = (t, f) => REAL ? ponerNube(t, f) : ponerDemo(t, f);
  const quitarFila = (t, k) => REAL ? quitarNube(t, k) : quitarDemo(t, k);
  const vaciar = async t => { if (bd) return req(bd.transaction(t, 'readwrite').objectStore(t).clear()); mem[t] = {}; };

  function abrir() {
    return new Promise(ok => {
      let r;
      try { r = indexedDB.open(NOMBRE_BD, VERSION_BD); } catch (e) { ok(null); return; }
      r.onupgradeneeded = () => { const d = r.result; TABLAS.forEach(t => { if (!d.objectStoreNames.contains(t)) d.createObjectStore(t, { keyPath: 'id' }); }); };
      let listo = false;
      const fin = v => { if (!listo) { listo = true; ok(v); } };
      r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); avisar({ tabla: '*', version: true }, false); }; fin(d); };
      r.onerror = () => fin(null);
      setTimeout(() => fin(null), 6000);
    });
  }

  function avisar(cambio, propio) {
    if (REAL && cambio && (!propio || ['membresias', 'empresas', 'firma_usuarios', 'usuarios', '*'].includes(cambio.tabla))) olvidarCtx();
    oyentes.forEach(fn => { try { fn(cambio); } catch (e) { return; } });
    if (propio && canal) canal.postMessage(cambio);
    if (propio && REAL && cambio && cambio.empresa_id && canales[cambio.empresa_id]) canales[cambio.empresa_id].send({ type: 'broadcast', event: 'cambio', payload: { tabla: cambio.tabla, id: cambio.id, empresa_id: cambio.empresa_id } }).catch(() => null);
  }
  function escucharEmpresas(ids) {
    if (!REAL || !sb) return;
    Object.keys(canales).forEach(k => { if (!ids.includes(k)) { sb.removeChannel(canales[k]); delete canales[k]; } });
    ids.forEach(k => {
      if (canales[k]) return;
      canales[k] = sb.channel('rrhh-' + k, { config: { broadcast: { self: false } } }).on('broadcast', { event: 'cambio' }, m => avisar(m.payload || {}, false)).subscribe();
    });
  }
  function cargarSupabase() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((ok, mal) => { const sc = document.createElement('script'); sc.src = SB_JS; sc.integrity = SB_SRI; sc.crossOrigin = 'anonymous'; sc.onload = ok; sc.onerror = () => mal(new Error('No se pudo abrir la conexión con la base. Revise su internet.')); document.head.appendChild(sc); });
  }
  const soloDemo = que => { throw new Error(que + ' todavía no está en la versión real: llega en la siguiente parte de la F9.'); };
  if (canal) canal.onmessage = e => avisar(e.data, false);

  const azar = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  async function hashPin(pin, sal) {
    const datos = new TextEncoder().encode(sal + '|' + pin);
    if (crypto.subtle) { const h = await crypto.subtle.digest('SHA-256', datos); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
    let h = 0; for (const b of datos) h = (h * 31 + b) >>> 0; return 'x' + h.toString(16);
  }
  function digitoNit(base) {
    const d = String(base).replace(/\D/g, '').split('').map(Number);
    let s = 0;
    d.forEach((n, i) => { s += n * (d.length + 1 - i); });
    const v = (11 - (s % 11)) % 11;
    return v === 10 ? 'K' : String(v);
  }
  function nitValido(nit) {
    const t = String(nit || '').toUpperCase().replace(/[\s-]/g, '');
    if (t === 'CF') return true;
    const m = t.match(/^(\d+)([\dK])$/);
    if (!m) return false;
    return digitoNit(m[1]) === m[2];
  }
  const nitCon = base => base + '-' + digitoNit(base);
  const partir = t => { const p = String(t || '').trim().split(/\s+/).filter(Boolean); return [p[0] || '', p.slice(1).join(' ')]; };
  function nombresAlDia(f, antes) {
    const partes = ['primer_nombre', 'segundo_nombre', 'primer_apellido', 'segundo_apellido'];
    if (partes.some(k => k in f)) {
      const v = k => (k in f ? f[k] : (antes ? antes[k] : '')) || '';
      f.nombres = [v('primer_nombre'), v('segundo_nombre')].filter(Boolean).join(' ');
      f.apellidos = [v('primer_apellido'), v('segundo_apellido')].filter(Boolean).join(' ');
    } else if ('nombres' in f || 'apellidos' in f) {
      const [pn, sn] = partir('nombres' in f ? f.nombres : antes && antes.nombres), [pa, sa] = partir('apellidos' in f ? f.apellidos : antes && antes.apellidos);
      Object.assign(f, { primer_nombre: pn, segundo_nombre: sn, primer_apellido: pa, segundo_apellido: sa });
    }
    return f;
  }

  async function sembrar() {
    for (const t of TABLAS) await vaciar(t);
    const E1 = 'emp-la-espiga', E2 = 'emp-altiplano';
    const empresas = [
      { id: E1, nombre: 'Panificadora La Espiga, S. A.', comercial: 'La Espiga', nit: nitCon('4821937'), patronal_igss: '284519', direccion: '12 avenida 4-25, zona 1, Mixco, Guatemala', telefono: '2440 1180', correo: 'gerencia@laespiga.demo', contacto_igss: 'Administrador Ejemplo', zona_igss: '1', departamento_igss: '1', municipio_igss: '8', actividad_igss: '154100', representante_legal: 'Representante Ejemplo', cargo_representante: 'Gerente General y Representante Legal', ciudad_documentos: 'Mixco', libro_autorizacion: 'Demo 0451-2026', libro_folio_inicial: '1', frecuencia_pago: 'quincenal', aguinaldo_pago: 'diciembre', paquete: 'hasta30', acceso_firma: true, estado: 'activa', codigo_firma: 'DEMO-01', creada: '2026-10-01T15:00:00.000Z' },
      { id: E2, nombre: 'Transportes del Altiplano, S. A.', comercial: 'Altiplano', nit: nitCon('7350218'), patronal_igss: '311402', direccion: '4a calle 7-10, zona 3, Quetzaltenango', telefono: '7761 2290', correo: 'admin@altiplano.demo', contacto_igss: 'Administrador Ejemplo', zona_igss: '3', departamento_igss: '9', municipio_igss: '1', actividad_igss: '602102', representante_legal: 'Representante Ejemplo', cargo_representante: 'Gerente General', ciudad_documentos: 'Quetzaltenango', frecuencia_pago: 'mensual', aguinaldo_pago: 'mitad', paquete: 'hasta10', acceso_firma: false, estado: 'activa', codigo_firma: 'DEMO-02', creada: '2026-10-15T15:00:00.000Z' }
    ];
    for (const e of empresas) await poner('empresas', e);
    const usuarios = [
      { id: 'u-firma', correo: 'firma@monterroso.demo', nombre: 'Equipo de la firma', clave: 'demo', estado: 'activo' },
      { id: 'u-admin1', correo: 'gerencia@laespiga.demo', nombre: 'Administrador Ejemplo', clave: 'demo', estado: 'activo' },
      { id: 'u-rrhh1', correo: 'rrhh@laespiga.demo', nombre: 'RRHH Ejemplo', clave: 'demo', estado: 'activo' },
      { id: 'u-jefe1', correo: 'produccion@laespiga.demo', nombre: 'Jefe Ejemplo', clave: 'demo', estado: 'activo' },
      { id: 'u-admin2', correo: 'admin@altiplano.demo', nombre: 'Administrador Ejemplo', clave: 'demo', estado: 'activo' }
    ];
    for (const u of usuarios) await poner('usuarios', u);
    await poner('firma_usuarios', { id: 'f-1', usuario_id: 'u-firma', rol: 'admin_firma', activo: true });
    const cat = async (t, empresa_id, filas) => { const out = {}; for (const f of filas) { const fila = { id: id(), empresa_id, activo: true, ...f }; await poner(t, fila); out[f.nombre] = fila.id; } return out; };
    const d1 = await cat('departamentos', E1, [{ nombre: 'Administración' }, { nombre: 'Producción' }, { nombre: 'Ventas' }, { nombre: 'Logística' }]);
    const p1 = await cat('puestos', E1, [{ nombre: 'Gerente general' }, { nombre: 'Contadora' }, { nombre: 'Encargado de RRHH' }, { nombre: 'Maestro panadero' }, { nombre: 'Ayudante de panadería' }, { nombre: 'Vendedora de mostrador' }, { nombre: 'Vendedor de ruta' }, { nombre: 'Piloto repartidor' }, { nombre: 'Bodeguero' }]);
    const s1 = await cat('sucursales', E1, [{ nombre: 'Planta Mixco', direccion: '12 avenida 4-25, zona 1, Mixco', radio: 150, lat: 14.6302, lng: -90.6066, qr_token: 'qr-mixco-' + id().slice(0, 8) }, { nombre: 'Tienda zona 1', direccion: '6a avenida 10-40, zona 1, Guatemala', radio: 80, lat: 14.6407, lng: -90.5133, qr_token: 'qr-z1-' + id().slice(0, 8) }]);
    const c1 = await cat('centros_costo', E1, [{ nombre: 'Administración' }, { nombre: 'Planta' }, { nombre: 'Tiendas' }, { nombre: 'Distribución' }]);
    const h1 = await cat('horarios', E1, [{ nombre: 'Oficina', entrada: '08:00', salida: '17:00', dias: 'Lunes a viernes' }, { nombre: 'Planta de madrugada', entrada: '04:00', salida: '12:00', dias: 'Lunes a sábado' }, { nombre: 'Tienda', entrada: '09:00', salida: '18:00', dias: 'Lunes a sábado' }]);
    const d2 = await cat('departamentos', E2, [{ nombre: 'Administración' }, { nombre: 'Operaciones' }]);
    const p2 = await cat('puestos', E2, [{ nombre: 'Gerente' }, { nombre: 'Piloto de bus' }, { nombre: 'Mecánico' }, { nombre: 'Secretaria' }]);
    const s2 = await cat('sucursales', E2, [{ nombre: 'Predio Quetzaltenango', direccion: '4a calle 7-10, zona 3, Quetzaltenango', radio: 200, lat: 14.8347, lng: -91.518, qr_token: 'qr-xela-' + id().slice(0, 8) }]);
    const c2 = await cat('centros_costo', E2, [{ nombre: 'Administración' }, { nombre: 'Flota' }]);
    const h2 = await cat('horarios', E2, [{ nombre: 'Oficina', entrada: '08:00', salida: '17:00', dias: 'Lunes a viernes' }, { nombre: 'Ruta', entrada: '05:00', salida: '14:00', dias: 'Lunes a sábado' }]);
    await poner('membresias', { id: id(), usuario_id: 'u-admin1', empresa_id: E1, rol: 'admin', activo: true, desde: '2026-10-01' });
    await poner('membresias', { id: id(), usuario_id: 'u-rrhh1', empresa_id: E1, rol: 'rrhh', activo: true, desde: '2026-10-01' });
    await poner('membresias', { id: id(), usuario_id: 'u-jefe1', empresa_id: E1, rol: 'jefe', departamento_id: d1['Producción'], activo: true, desde: '2026-10-02' });
    await poner('membresias', { id: id(), usuario_id: 'u-admin2', empresa_id: E2, rol: 'admin', activo: true, desde: '2026-10-15' });

    const base = { dia_descanso: '0', cotiza_igss: true, nacionalidad: 'Guatemalteca', tipo_contrato: 'indefinido', jornada: 'diurna', tipo_salario_igss: '1', tiempo_contrato_igss: 'TC', forma_pago: 'deposito', banco: 'Banco Industrial', tipo_cuenta: 'monetaria', bonificacion: 250, estado: 'activo', puesto_confianza: false };
    const gente1 = [
      ['Trabajadora', 'Ejemplo 1', 'F', '1985-03-14', 'Casada', '2016-02-01', 'Administración', 'Gerente general', 'Planta Mixco', 'Administración', 'Oficina', 14500, { puesto_confianza: true, escolaridad: 'Universitaria', ocupacion: 'Gerente general', ocupacion_igss: 'Directores generales y gerentes generales' }],
      ['Trabajadora', 'Ejemplo 5', 'F', '1990-07-22', 'Soltera', '2019-05-02', 'Administración', 'Contadora', 'Planta Mixco', 'Administración', 'Oficina', 8200, { escolaridad: 'Universitaria', ocupacion: 'Contadora', ocupacion_igss: 'Contables' }],
      ['Trabajador', 'Ejemplo 7', 'M', '1988-11-02', 'Casado', '2021-01-11', 'Administración', 'Encargado de RRHH', 'Planta Mixco', 'Administración', 'Oficina', 7200, { escolaridad: 'Universitaria', ocupacion: 'Encargado de recursos humanos', ocupacion_igss: 'Profesionales de recursos humanos' }],
      ['Trabajador', 'Ejemplo 4', 'M', '1979-09-30', 'Casado', '2012-06-18', 'Producción', 'Maestro panadero', 'Planta Mixco', 'Planta', 'Planta de madrugada', 6100, { escolaridad: 'Primaria', ocupacion: 'Maestro panadero', ocupacion_igss: 'Panaderos, pasteleros y confiteros' }],
      ['Trabajador', 'Ejemplo 1', 'M', '1996-04-05', 'Soltero', '2023-03-01', 'Producción', 'Ayudante de panadería', 'Planta Mixco', 'Planta', 'Planta de madrugada', 4100, { escolaridad: 'Básicos', ocupacion: 'Ayudante de panadería', ocupacion_igss: 'Panaderos, pasteleros y confiteros' }],
      ['Trabajador', 'Ejemplo 5', 'M', '2001-12-12', 'Soltero', '2026-08-03', 'Producción', 'Ayudante de panadería', 'Planta Mixco', 'Planta', 'Planta de madrugada', 4000, { tipo_contrato: 'plazo_fijo', fecha_fin_contrato: '2026-12-15', escolaridad: 'Diversificado', ocupacion_igss: '', contacto_nombre: '', contacto_telefono: '' }],
      ['Trabajadora', 'Ejemplo 4', 'F', '1994-01-19', 'Unida', '2020-09-14', 'Ventas', 'Vendedora de mostrador', 'Tienda zona 1', 'Tiendas', 'Tienda', 4300, { escolaridad: 'Diversificado', ocupacion: 'Vendedora', ocupacion_igss: 'Vendedores y demostradores de tiendas y almacenes' }],
      ['Trabajador', 'Ejemplo 2', 'M', '1987-06-08', 'Casado', '2017-11-20', 'Ventas', 'Vendedor de ruta', 'Planta Mixco', 'Distribución', 'Oficina', 4800, { escolaridad: 'Diversificado', ocupacion: 'Vendedor de ruta', ocupacion_igss: 'Vendedores ambulantes' }],
      ['Trabajador', 'Ejemplo 3', 'M', '1992-10-27', 'Casado', '2022-02-07', 'Logística', 'Piloto repartidor', 'Planta Mixco', 'Distribución', 'Planta de madrugada', 4600, { escolaridad: 'Básicos', ocupacion: 'Piloto', ocupacion_igss: 'Conductores de camiones pesados' }],
      ['Trabajadora', 'Ejemplo 3', 'F', '1983-05-03', 'Viuda', '2014-08-25', 'Logística', 'Bodeguero', 'Planta Mixco', 'Planta', 'Oficina', 4200, { escolaridad: 'Primaria', ocupacion: 'Bodeguera', ocupacion_igss: '' , ocupacion_igss_codigo: '', afiliacion_igss: '', nit: '' }],
      ['Trabajadora', 'Ejemplo 2', 'F', '1999-08-16', 'Soltera', '2025-06-02', 'Ventas', 'Vendedora de mostrador', 'Tienda zona 1', 'Tiendas', 'Tienda', 4100, { escolaridad: 'Diversificado', ocupacion: 'Vendedora', ocupacion_igss: 'Vendedores y demostradores de tiendas y almacenes', forma_pago: 'efectivo', banco: '', tipo_cuenta: '' }],
      ['Trabajador', 'Ejemplo 6', 'M', '1990-02-21', 'Soltero', '2018-04-09', 'Producción', 'Maestro panadero', 'Planta Mixco', 'Planta', 'Planta de madrugada', 5900, { estado: 'baja', fecha_reingreso: '2024-02-01', fecha_baja: '2026-09-30', tipo_baja: 'renuncia', motivo_baja: 'Se mudó a Escuintla', escolaridad: 'Básicos', ocupacion_igss: 'Panaderos, pasteleros y confiteros' }]
    ];
    const gente2 = [
      ['Trabajador', 'Ejemplo 1', 'M', '1980-01-09', 'Casado', '2015-03-02', 'Administración', 'Gerente', 'Predio Quetzaltenango', 'Administración', 'Oficina', 11000, { puesto_confianza: true, escolaridad: 'Universitaria' }],
      ['Trabajadora', 'Ejemplo 1', 'F', '1993-09-11', 'Soltera', '2019-07-01', 'Administración', 'Secretaria', 'Predio Quetzaltenango', 'Administración', 'Oficina', 4300, { escolaridad: 'Diversificado' }],
      ['Trabajador', 'Ejemplo 2', 'M', '1984-12-24', 'Casado', '2013-10-14', 'Operaciones', 'Piloto de bus', 'Predio Quetzaltenango', 'Flota', 'Ruta', 5200, { escolaridad: 'Primaria' }],
      ['Trabajador', 'Ejemplo 3', 'M', '1977-06-30', 'Casado', '2010-05-03', 'Operaciones', 'Mecánico', 'Predio Quetzaltenango', 'Flota', 'Oficina', 5600, { escolaridad: 'Básicos' }],
      ['Trabajador', 'Ejemplo 4', 'M', '1998-03-17', 'Soltero', '2024-01-15', 'Operaciones', 'Piloto de bus', 'Predio Quetzaltenango', 'Flota', 'Ruta', 5000, { escolaridad: 'Diversificado' }]
    ];
    const munis = { 'Guatemala': ['Guatemala', 'Mixco', 'Villa Nueva', 'San Juan Sacatepéquez'], 'Chimaltenango': ['Chimaltenango', 'Tecpán Guatemala'], 'Sacatepéquez': ['Antigua Guatemala'], 'Quetzaltenango': ['Quetzaltenango', 'Salcajá'], 'Totonicapán': ['Totonicapán'], 'Escuintla': ['Escuintla'] };
    const deps = Object.keys(munis);
    const crear = async (E, lista, d, p, s, c, h) => {
      let n = 0;
      for (const g of lista) {
        n += 1;
        const [nombres, apellidos, genero, nac, civil, ingreso, dep, pue, suc, cc, hor, salario, extra] = g;
        const dn = deps[(n * 3) % deps.length];
        const ms = munis[dn];
        const dpi = String(2000000000000 + n * 7919 * 131 + (E === E1 ? 0 : 500000000)).slice(0, 13);
        const fila = {
          ...base, id: id(), empresa_id: E, codigo: 'EMP-' + String(n).padStart(3, '0'), nombres, apellidos, genero, fecha_nacimiento: nac, estado_civil: civil,
          dpi, nit: nitCon(String(3000000 + n * 104729 + (E === E1 ? 0 : 17)).slice(0, 7)), afiliacion_igss: String(1000000000 + n * 86453 + (E === E1 ? 0 : 9)),
          depto_nacimiento: dn, muni_nacimiento: ms[n % ms.length], direccion: E === E1 ? 'Zona ' + ((n % 7) + 1) + ', Mixco' : 'Zona ' + ((n % 5) + 1) + ', Quetzaltenango',
          telefono: (E === E1 ? '5' : '4') + String(1200000 + n * 37511).slice(0, 7), correo: '',
          contacto_nombre: 'Familiar Ejemplo', contacto_parentesco: n % 2 ? 'Esposo(a)' : 'Madre', contacto_telefono: '3' + String(4400000 + n * 21031).slice(0, 7),
          fecha_ingreso: ingreso, departamento_id: d[dep], puesto_id: p[pue], sucursal_id: s[suc], centro_costo_id: c[cc], horario_id: h[hor],
          salario, cuenta: '0' + String(13000000 + n * 51713).slice(0, 8), escolaridad: '', ocupacion: pue, ocupacion_igss: '', creado: ahora(), ...extra
        };
        if (fila.forma_pago !== 'deposito') fila.cuenta = '';
        fila.ocupacion_igss_codigo = fila.ocupacion_igss_codigo != null ? fila.ocupacion_igss_codigo : ({ 'Gerente general': '1210', 'Contadora': '3433', 'Encargado de RRHH': '2412', 'Maestro panadero': '7412', 'Ayudante de panadería': '7412', 'Vendedora de mostrador': '5220', 'Vendedor de ruta': '9111', 'Piloto repartidor': '8324', 'Gerente': '1210', 'Piloto de bus': '8323', 'Mecánico': '7231', 'Secretaria': '4115' }[pue] || '');
        nombresAlDia(fila, null);
        const maya = { '1|4': '11', '1|9': '10', '1|10': '11', '1|5': '10', '2|3': '12', '2|4': '12', '2|5': '10' }[(E === E1 ? '1|' : '2|') + n];
        Object.assign(fila, { pueblo: maya ? '1' : '5', comunidad_linguistica: maya || '99', hijos: String((n * 7) % 4), discapacidad: '1', doc_tipo: '1', contrato_forma: '2', nivel_academico: { Universitaria: '10', Diversificado: '7', 'Básicos': '5', Primaria: '3' }[fila.escolaridad] || '' });
        fila.estado_civil = { Casado: 'Casado(a)', Casada: 'Casado(a)', Soltero: 'Soltero(a)', Soltera: 'Soltero(a)', Unido: 'Unido(a)', Unida: 'Unido(a)', Viudo: 'Viudo(a)', Viuda: 'Viudo(a)' }[fila.estado_civil] || fila.estado_civil;
        await poner('empleados', fila);
      }
    };
    await crear(E1, gente1, d1, p1, s1, c1, h1);
    await crear(E2, gente2, d2, p2, s2, c2, h2);
    const emps = await todos('empleados');
    const porNombre = (n, E = E1) => emps.find(e => e.empresa_id === E && nombreDeFila(e) === n);
    const doc = async (emp, tipo, nombre, vence, contenido) => {
      const blob = new Blob([contenido], { type: 'text/plain' });
      const a = { id: id(), empresa_id: emp.empresa_id, nombre, tipo_mime: 'text/plain', tam: blob.size, blob };
      await poner('archivos', a);
      await poner('empleado_documentos', { id: id(), empresa_id: emp.empresa_id, empleado_id: emp.id, tipo, nombre, archivo_id: a.id, vence: vence || '', subido_por: 'u-rrhh1', subido: '2026-10-05T16:00:00.000Z' });
    };
    const tf1 = porNombre('Trabajadora Ejemplo 1'), tm4 = porNombre('Trabajador Ejemplo 4'), tm5 = porNombre('Trabajador Ejemplo 5'), tm3 = porNombre('Trabajador Ejemplo 3');
    await doc(tf1, 'DPI', 'DPI Trabajadora Ejemplo 1.txt', '2027-03-14', 'Archivo de ejemplo de la demo: copia del DPI.');
    await doc(tf1, 'Contrato de trabajo', 'Contrato Trabajadora Ejemplo 1.txt', '', 'Archivo de ejemplo de la demo: contrato de trabajo.');
    await doc(tm4, 'DPI', 'DPI Trabajador Ejemplo 4.txt', '2026-12-10', 'Archivo de ejemplo de la demo: copia del DPI.');
    await doc(tm4, 'Tarjeta de salud', 'Tarjeta de salud Trabajador Ejemplo 4.txt', '2026-12-01', 'Archivo de ejemplo de la demo: tarjeta de salud.');
    await doc(tm5, 'Contrato de trabajo', 'Contrato a plazo Trabajador Ejemplo 5.txt', '2026-12-15', 'Archivo de ejemplo de la demo: contrato a plazo fijo.');
    await doc(tm3, 'Licencia de conducir', 'Licencia Trabajador Ejemplo 3.txt', '2026-12-20', 'Archivo de ejemplo de la demo: licencia de conducir.');
    const tm6 = porNombre('Trabajador Ejemplo 6');
    await poner('empleado_periodos', { id: id(), empresa_id: tm6.empresa_id, empleado_id: tm6.id, departamento_id: tm6.departamento_id, inicio: '2018-04-09', fin: '2023-06-30', liquidado: true, motivo: 'renuncia', liquidacion_id: '', nota: 'Se fue a trabajar a otra panadería', creado: '2023-06-30T15:00:00.000Z' });
    await poner('empleado_periodos', { id: id(), empresa_id: tm6.empresa_id, empleado_id: tm6.id, departamento_id: tm6.departamento_id, inicio: '2024-02-01', fin: '2026-09-30', liquidado: false, motivo: 'renuncia', liquidacion_id: '', nota: 'Se mudó a Escuintla', creado: '2026-09-30T15:00:00.000Z' });
    const tf5 = porNombre('Trabajadora Ejemplo 5');
    await poner('empleado_cambios', { id: id(), empresa_id: E1, empleado_id: tf5.id, campo: 'salario', etiqueta: 'Salario', antes: 7800, despues: 8200, por: 'u-rrhh1', por_nombre: 'RRHH Ejemplo', cuando: '2026-07-01T15:00:00.000Z' });
    const tf4 = porNombre('Trabajadora Ejemplo 4'), tm2 = porNombre('Trabajador Ejemplo 2'), tm8 = porNombre('Trabajador Ejemplo 2', E2);
    const nov = async (emp, f) => poner('novedades', { id: id(), empresa_id: emp.empresa_id, empleado_id: emp.id, creado: '2026-10-01T15:00:00.000Z', creado_por: 'u-rrhh1', ...f });
    await nov(tm4, { tipo: 'prestamo', concepto: 'Préstamo personal', monto: 300, modo: 'cuotas', desde: '2026-09', cuotas: 6, nota: 'Q 1,800.00 en 6 cuotas' });
    await nov(tf1, { tipo: 'isr', concepto: 'Retención de ISR', monto: 354.75, modo: 'fija', desde: '2026-01', hasta: '' });
    await nov(tf4, { tipo: 'comision', concepto: 'Comisión por ventas', monto: 450, modo: 'una', periodo: '2026-11', cotiza_igss: true });
    await nov(tm2, { tipo: 'descuento', concepto: 'Almuerzos del comedor', monto: 120, modo: 'una', periodo: '2026-11' });
    await nov(tm3, { tipo: 'bono', concepto: 'Bono por puntualidad', monto: 200, modo: 'fija', desde: '2026-10', hasta: '', cotiza_igss: true });
    await nov(tm8, { tipo: 'anticipo', concepto: 'Adelanto pedido el 10 de noviembre', monto: 500, modo: 'una', periodo: '2026-11' });
    const aus = async (emp, f) => poner('ausencias', { id: id(), empresa_id: emp.empresa_id, empleado_id: emp.id, departamento_id: emp.departamento_id, creado: '2026-11-02T15:00:00.000Z', creado_por: 'u-rrhh1', creado_por_nombre: 'RRHH Ejemplo', ...f });
    const diasPlan = (per, ds, c) => ({ [per]: Object.fromEntries(ds.map(d => [d, c])) });
    const tm1 = porNombre('Trabajador Ejemplo 1'), tm7 = porNombre('Trabajador Ejemplo 7');
    const julPlan = diasPlan('2026-07', [13, 14, 15, 16, 17, 20, 21, 22, 23, 24], 'V');
    await aus(tf1, { tipo: 'vacaciones', desde: '2026-07-13', hasta: '2026-07-24', dias: 10, motivo: 'Vacaciones de medio año', estado: 'aprobada', plan_dias: julPlan, pintado: { '2026-07': Object.fromEntries(Object.keys(julPlan['2026-07']).map(d => [d, ''])) }, resuelta_por_nombre: 'Administrador Ejemplo', resuelta: '2026-07-01T15:00:00.000Z', creado: '2026-06-28T15:00:00.000Z' });
    await poner('dias_mes', { id: tf1.id + '|2026-07', empresa_id: E1, empleado_id: tf1.id, periodo: '2026-07', grupo_id: 'principal', dias: { ...julPlan['2026-07'] }, horas_extra: 0 });
    await aus(tm3, { tipo: 'falta', desde: '2026-11-18', hasta: '2026-11-18', dias: 1, motivo: 'No se presentó ni avisó', estado: 'aprobada', plan_dias: diasPlan('2026-11', [18], '0'), pintado: { '2026-11': { 18: '' } }, resuelta_por_nombre: 'RRHH Ejemplo', resuelta: '2026-11-19T15:00:00.000Z' });
    await poner('dias_mes', { id: tm3.id + '|2026-11', empresa_id: E1, empleado_id: tm3.id, periodo: '2026-11', grupo_id: 'principal', dias: { 18: '0' }, horas_extra: 0 });
    await aus(tm1, { tipo: 'sin_goce', desde: '2026-11-27', hasta: '2026-11-27', dias: 1, motivo: 'Trámite personal en Chimaltenango', estado: 'pendiente', plan_dias: diasPlan('2026-11', [27], 'L') });
    await aus(tm4, { tipo: 'suspension_igss', subtipo: 'enfermedad', desde: '2026-11-30', hasta: '2026-12-04', dias: 5, motivo: 'Suspensión por enfermedad, certificado del IGSS', estado: 'pendiente', plan_dias: { '2026-11': { 30: 'S' }, '2026-12': { 1: 'S', 2: 'S', 3: 'S', 4: 'S' } } });
    await aus(tm7, { tipo: 'vacaciones', desde: '2026-12-21', hasta: '2026-12-31', dias: 8, motivo: 'Fin de año', estado: 'pendiente', plan_dias: diasPlan('2026-12', [21, 22, 23, 24, 28, 29, 30, 31], 'V') });
    await poner('empleados', { ...tf1, vac_arranque_fecha: '2026-02-01', vac_arranque_saldo: 20 });
    const hor = {}; (await todos('horarios')).forEach(h => { hor[h.id] = h; });
    const marcar = [['Trabajador Ejemplo 4', 0], ['Trabajador Ejemplo 1', 1], ['Trabajador Ejemplo 5', 2], ['Trabajador Ejemplo 2', 3], ['Trabajadora Ejemplo 4', 4], ['Trabajadora Ejemplo 5', 5]];
    const hm = (t, min) => { const [h, m] = t.split(':').map(Number); const x = h * 60 + m + min; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
    for (const [nom, n] of marcar) {
      const emp = porNombre(nom), h = hor[emp.horario_id];
      if (!h) continue;
      const sab = /s[aá]bado/i.test(h.dias || '');
      for (let d = 2; d <= 24; d++) {
        const dow = new Date(2026, 10, d).getDay();
        if (dow === 0 || (dow === 6 && !sab)) continue;
        if (nom === 'Trabajador Ejemplo 1' && d === 11) continue;
        let ent = ((n * 7 + d * 3) % 9) - 5, sal = ((n * 5 + d) % 6);
        if (nom === 'Trabajador Ejemplo 5' && d % 5 === 0) ent = 18;
        if (nom === 'Trabajador Ejemplo 2' && dow === 2) sal = 90;
        const fecha = '2026-11-' + String(d).padStart(2, '0');
        await poner('marcas', { id: emp.id + '|' + fecha, empresa_id: emp.empresa_id, empleado_id: emp.id, departamento_id: emp.departamento_id, fecha, entrada: hm(h.entrada, ent), salida: hm(h.salida, sal), origen: 'reloj' });
      }
    }
    const portal = async (emp, pin, temporal) => {
      const sal = id().slice(0, 12), uid = 'u-e-' + emp.id;
      await poner('usuarios', { id: uid, correo: '', nombre: nombreDeFila(emp), tipo: 'empleado', empleado_id: emp.id, empresa_id: emp.empresa_id, pin_sal: sal, pin_hash: await hashPin(pin, sal), pin_temporal: temporal, intentos: 0, estado: 'activo' });
      await poner('membresias', { id: id(), usuario_id: uid, empresa_id: emp.empresa_id, rol: 'empleado', empleado_id: emp.id, departamento_id: emp.departamento_id, activo: true, desde: '2026-11-20' });
    };
    await portal(tm4, '123456', false);
    await portal(tm5, '111111', true);
    await poner('solicitudes', { id: id(), empresa_id: E1, empleado_id: tm4.id, departamento_id: tm4.departamento_id, tipo: 'constancia', plantilla_id: 'b-ingresos', plantilla: 'Constancia de ingresos', motivo: 'Para un préstamo en el banco', estado: 'pendiente', creado: '2026-11-24T14:00:00.000Z' });
    await poner('solicitudes', { id: id(), empresa_id: E1, empleado_id: tm4.id, departamento_id: tm4.departamento_id, tipo: 'datos', cambios: { telefono: { antes: tm4.telefono, despues: '55123344' }, contacto_telefono: { antes: tm4.contacto_telefono, despues: '44221100' } }, motivo: 'Cambié de número', estado: 'pendiente', creado: '2026-11-24T15:00:00.000Z' });
    const cicloId = id();
    const activos1 = (await todos('empleados')).filter(e => e.empresa_id === E1 && e.estado !== 'baja');
    const COMP = [['calidad', 'Calidad del trabajo', 'Hace su trabajo bien, completo y sin errores.'], ['responsabilidad', 'Responsabilidad', 'Cumple lo que se le pide a tiempo y cuida lo que se le confía.'], ['puntualidad', 'Puntualidad y asistencia', 'Llega a tiempo y no falta sin motivo.'], ['equipo', 'Trabajo en equipo', 'Colabora con sus compañeros y comparte lo que sabe.'], ['servicio', 'Actitud y servicio', 'Trata bien a clientes y compañeros y tiene buena disposición.']].map(([i, t, d]) => ({ id: i, t, d }));
    await poner('eval_ciclos', { id: cicloId, empresa_id: E1, nombre: 'Evaluación anual 2026', tipo: 'anual', desde: '2026-01-01', hasta: '2026-12-31', limite: '2026-12-15', peso_metas: 40, auto: true, empleados: activos1.map(e => e.id), estado: 'abierto', por_nombre: 'RRHH Ejemplo', creado: '2026-11-18T15:00:00.000Z' });
    const notas = arr => Object.fromEntries(COMP.map((c, i) => [c.id, arr[i]]));
    for (const e of activos1) {
      const ev = { id: `${cicloId}|${e.id}`, empresa_id: E1, ciclo_id: cicloId, empleado_id: e.id, departamento_id: e.departamento_id, competencias: COMP.map(c => ({ ...c })), metas: [], cerrada: false, creado: '2026-11-18T15:00:00.000Z' };
      if (nombreDeFila(e) === 'Trabajadora Ejemplo 5') Object.assign(ev, { auto: { notas: notas([5, 5, 4, 4, 5]), logros: 'Cerré todos los meses a tiempo y ordené el archivo de compras.', cuando: '2026-11-19T15:00:00.000Z' }, jefe: { notas: notas([5, 4, 5, 4, 4]), fortalezas: 'Ordenada y muy puntual con los cierres.', mejorar: 'Explicar mejor los reportes a gerencia.', comentario: '', por_nombre: 'Administrador Ejemplo', cuando: '2026-11-20T15:00:00.000Z' }, metas: [{ t: 'Cerrar cada mes antes del día 10', peso: 100, avance: 90 }], cerrada: true, cerrada_por: 'RRHH Ejemplo', cerrada_cuando: '2026-11-21T15:00:00.000Z', final: { nota: 88.8, comp: 88, metas: 90, categoria: 'Supera lo esperado', plan: 'Para el siguiente período, Trabajadora Ejemplo 5 y su jefe acuerdan:\n1. Preparar un resumen de una página de cada cierre para gerencia.\n2. Revisar el avance en una plática corta cada mes.' } });
      if (nombreDeFila(e) === 'Trabajadora Ejemplo 4') Object.assign(ev, { auto: { notas: notas([4, 4, 3, 5, 5]), logros: 'Atendí la tienda sola en temporada alta.', apoyo: 'Manejo de la caja nueva.', cuando: '2026-11-20T15:00:00.000Z' }, jefe: { notas: notas([4, 4, 3, 4, 5]), fortalezas: 'Excelente trato con los clientes.', mejorar: 'Llegar a tiempo los lunes.', comentario: '', por_nombre: 'Administrador Ejemplo', cuando: '2026-11-22T15:00:00.000Z' } });
      if (nombreDeFila(e) === 'Trabajador Ejemplo 1') Object.assign(ev, { auto: { notas: notas([4, 4, 4, 5, 4]), logros: 'Aprendí a manejar el horno grande.', cuando: '2026-11-21T15:00:00.000Z' } });
      await poner('evaluaciones', ev);
    }
    const p1n = Object.fromEntries(Object.entries(p1));
    const vacId = id();
    await poner('vacantes', { id: vacId, empresa_id: E1, puesto_id: p1n['Ayudante de panadería'], titulo: 'Se busca ayudante de panadería', departamento_id: d1['Producción'], sucursal_id: s1['Planta Mixco'], plazas: 1, cierra: '2026-12-20', jornada: 'Lunes a sábado de 4:00 a 12:00', salario_desde: 4100, salario_hasta: 4300, mostrar_salario: true, descripcion: 'Buscamos una persona con ganas de aprender el oficio de panadería para apoyar al maestro panadero en la producción de madrugada.\n\n**Lo que hará:** preparar masas, hornear, mantener limpia el área y apoyar en el empaque.', requisitos: 'Mayor de 18 años\nTarjeta de salud vigente (o sacarla al entrar)\nDisponibilidad para el horario de madrugada\nVivir cerca de Mixco (deseable)', ofrecemos: 'Todas las prestaciones de ley: IGSS, aguinaldo, Bono 14, vacaciones y bonificación incentivo. Pan del día para llevar.', publica: true, en_portal: true, estado: 'abierta', token: 'ayudante2026', por_nombre: 'RRHH Ejemplo', creado: '2026-11-15T15:00:00.000Z' });
    const cand = (f, cuando) => poner('candidatos', { id: id(), empresa_id: E1, vacante_id: vacId, notas: [], creado: cuando, modificado: cuando, ...f });
    await cand({ nombres: 'Candidato', apellidos: 'Ejemplo 1', dpi: '2987456123010', telefono: '55418877', correo: 'candidato1@correo.demo', fecha_nacimiento: '2002-03-11', direccion: 'Zona 6, Mixco', escolaridad: 'Básicos', experiencia: 'Un año en una panadería de barrio, haciendo pan francés y dulce.', pretension: 'Q 4,200.00', origen: 'web', etapa: 'recibido' }, '2026-11-24T14:00:00.000Z');
    await cand({ nombres: 'Candidata', apellidos: 'Ejemplo 2', telefono: '42115566', escolaridad: 'Diversificado', experiencia: 'Trabajó en una pastelería en Antigua.', origen: 'rrhh', etapa: 'entrevista', visto: true, calificacion: 4, anotado_por: 'RRHH Ejemplo', notas: [{ t: 'Trajo su CV a la planta. Entrevista el viernes a las 10:00.', por: 'RRHH Ejemplo', cuando: '2026-11-20T15:00:00.000Z' }] }, '2026-11-19T15:00:00.000Z');
    await cand({ nombres: 'Candidato', apellidos: 'Ejemplo 3', telefono: '31447788', comentario: 'Es mi sobrino, es muy trabajador y vive cerca.', origen: 'referido', referido_por: tm4.id, referido_nombre: 'Trabajador Ejemplo 4', etapa: 'recibido' }, '2026-11-23T15:00:00.000Z');
    await poner('ajustes', { id: 'semilla', version: SEMILLA, cuando: ahora() });
  }

  const nombreDeFila = e => `${e.nombres || ''} ${e.apellidos || ''}`.trim();
  async function iniciar() {
    if (REAL) {
      if (!CFG.supabase || !CFG.supabase.url || !CFG.supabase.llave) throw new Error('Falta la dirección de la base en config.js.');
      await cargarSupabase();
      const qh = new URLSearchParams((location.hash || '').replace(/^#\/?/, ''));
      const qs = new URLSearchParams(location.search || '');
      const malo = qh.get('error_code') || qs.get('error_code') || ((qh.get('error') || qs.get('error')) && !qh.get('access_token') ? 'error' : '');
      recupera = qh.get('type') === 'recovery' && !!qh.get('access_token');
      if (malo) {
        enlaceMalo = malo === 'otp_expired' ? 'El enlace del correo ya venció o ya se usó. Pida otro en «¿Olvidaste tu contraseña?».' : 'El enlace del correo no funcionó. Pida otro en «¿Olvidaste tu contraseña?».';
        history.replaceState(null, '', location.pathname);
      }
      sb = window.supabase.createClient(CFG.supabase.url, CFG.supabase.llave, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'monterroso-rrhh-auth' } });
      const { data } = await sb.auth.getSession();
      yoId = data && data.session ? data.session.user.id : null;
      if (recupera && !yoId) { recupera = false; enlaceMalo = 'El enlace del correo ya venció o ya se usó. Pida otro en «¿Olvidaste tu contraseña?».'; }
      sb.auth.onAuthStateChange((ev, ses) => { if (ev === 'PASSWORD_RECOVERY') recupera = true; const nuevo = ses ? ses.user.id : null; if (nuevo !== yoId) { yoId = nuevo; olvidarCtx(); avisar({ tabla: '*' }, false); } });
      document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('[data-recargar]')) olvidarCtx(); }, true);
      return { guardaEnNavegador: true, real: true };
    }
    bd = await abrir();
    const revisar = async () => { const s = await uno('ajustes', 'semilla'); if (!s || s.version !== SEMILLA) await sembrar(); };
    if (bd && navigator.locks) await navigator.locks.request('monterroso-rrhh-semilla', revisar); else await revisar();
    yoId = leerLocal(CLAVE_SESION);
    if (yoId && !(await uno('usuarios', yoId))) { yoId = null; ponerLocal(CLAVE_SESION, null); }
    return { guardaEnNavegador: !!bd };
  }

  async function contexto() {
    if (!yoId) throw new Error('No hay sesión abierta.');
    if (REAL) {
      if (ctxCache && ctxCache.uid === yoId && Date.now() - ctxCache.t < 8000) return ctxCache.v;
      const g = ctxGen, u = yoId;
      const v = await contextoBase();
      if (g === ctxGen && u === yoId) ctxCache = { uid: u, t: Date.now(), v };
      escucharEmpresas([...new Set(v.mem.map(m => m.empresa_id).concat(v.firma ? Object.keys(v.empresas) : []))]);
      return v;
    }
    return contextoBase();
  }
  async function contextoBase() {
    const [u, fus, mems, empresas] = await Promise.all([uno('usuarios', yoId), todos('firma_usuarios'), todos('membresias'), todos('empresas')]);
    if (!u) throw new Error('No hay sesión abierta.');
    const firma = fus.some(x => x.usuario_id === u.id && x.activo !== false);
    const mem = mems.filter(m => m.usuario_id === u.id && m.activo !== false);
    const porId = {};
    empresas.forEach(e => { porId[e.id] = e; });
    return { u, firma, mem, empresas: porId };
  }
  const miembro = (ctx, eid) => ctx.mem.find(m => m.empresa_id === eid);
  function rolEn(ctx, eid) {
    const m = miembro(ctx, eid);
    if (m) return m.rol;
    const e = ctx.empresas[eid];
    if (ctx.firma && e && e.acceso_firma) return 'firma';
    return null;
  }
  const veDatos = (ctx, eid) => !!rolEn(ctx, eid);
  const veEmpresa = (ctx, eid) => ctx.firma || !!miembro(ctx, eid);
  const puedeTrabajar = (ctx, eid) => ['admin', 'rrhh', 'firma'].includes(rolEn(ctx, eid));
  const puedeAdministrar = (ctx, eid) => ['admin', 'firma'].includes(rolEn(ctx, eid));

  function filtrar(ctx, t, filas) {
    if (t === 'empresas') return filas.filter(e => veEmpresa(ctx, e.id));
    if (t === 'firma_usuarios') return ctx.firma ? filas : [];
    if (t === 'usuarios') return filas;
    return filas.filter(f => {
      if (!veDatos(ctx, f.empresa_id)) return false;
      const rol = rolEn(ctx, f.empresa_id);
      if (rol === 'empleado') {
        const me = miembro(ctx, f.empresa_id).empleado_id;
        if (t === 'empleados') return f.id === me;
        if (t === 'planillas') return f.estado === 'cerrada';
        if (t === 'planilla_lineas') return f.empleado_id === me && !!f.calc;
        if (['empleado_periodos', 'empleado_documentos', 'ausencias', 'marcas', 'documentos_generados', 'solicitudes'].includes(t)) return f.empleado_id === me;
        if (t === 'felicitaciones') return f.empleado_id === me && !!f.portal;
        if (t === 'comunicados') return !!f.portal && (f.empleados || []).includes(me);
        if (t === 'eval_ciclos') return (f.empleados || []).includes(me) && f.estado !== 'anulado';
        if (t === 'evaluaciones') return f.empleado_id === me;
        if (t === 'vacantes') return !!f.en_portal && f.estado === 'abierta';
        if (t === 'candidatos') return f.referido_por === me;
        if (CATALOGOS.includes(t)) return true;
        if (t === 'membresias') return f.usuario_id === ctx.u.id;
        return false;
      }
      if (rol !== 'jefe') return true;
      const m = miembro(ctx, f.empresa_id);
      if (t === 'empleados' || t === 'empleado_periodos' || t === 'ausencias' || t === 'marcas' || t === 'felicitaciones' || t === 'evaluaciones') return f.departamento_id === m.departamento_id;
      if (t === 'empleado_documentos' || t === 'archivos' || t === 'empleado_cambios' || t === 'bitacora' || t === 'documentos_generados' || PLANILLA.includes(t) || ASISTENTE.includes(t) || RECLUTA.includes(t)) return false;
      if (t === 'membresias') return f.usuario_id === ctx.u.id;
      return true;
    }).map(f => {
      if (t === 'planillas' && rolEn(ctx, f.empresa_id) === 'empleado') { const c = { ...f }; delete c.totales; delete c.historia; return c; }
      if (t === 'empleados' && rolEn(ctx, f.empresa_id) === 'empleado') { const c = { ...f }; delete c.vac_arranque_fecha; delete c.vac_arranque_saldo; return c; }
      if (rolEn(ctx, f.empresa_id) === 'empleado') {
        if (t === 'evaluaciones' && !f.cerrada) { const c = { ...f }; delete c.jefe; delete c.final; return c; }
        if (t === 'vacantes') { const c = { ...f }; delete c.token; delete c.notas; if (!c.mostrar_salario) { delete c.salario_desde; delete c.salario_hasta; } return c; }
        if (t === 'candidatos') return { id: f.id, empresa_id: f.empresa_id, vacante_id: f.vacante_id, nombres: f.nombres, apellidos: f.apellidos, referido_por: f.referido_por, etapa: ETAPA_SIMPLE[f.etapa] || 'Recibido', creado: f.creado };
        if (t === 'eval_ciclos') { const c = { ...f }; delete c.empleados; return c; }
      }
      if (t !== 'empleados' || rolEn(ctx, f.empresa_id) !== 'jefe') return f;
      const c = { ...f };
      PRIVADOS_JEFE.forEach(k => { delete c[k]; });
      Object.keys(c).filter(k => k.startsWith('salario_')).forEach(k => { delete c[k]; });
      c._recortado = true;
      return c;
    });
  }

  async function listar(t, filtro) {
    const ctx = await contexto();
    let filas = filtrar(ctx, t, await todos(t, filtro && filtro.empresa_id));
    if (t === 'usuarios') {
      const visibles = new Set([ctx.u.id]);
      (await todos('membresias')).forEach(m => { if (puedeAdministrar(ctx, m.empresa_id)) visibles.add(m.usuario_id); });
      filas = filas.filter(u => visibles.has(u.id)).map(u => { const c = { ...u }; delete c.clave; delete c.pin_hash; delete c.pin_sal; return c; });
    }
    if (filtro) filas = filas.filter(f => Object.keys(filtro).every(k => f[k] === filtro[k]));
    return filas;
  }
  async function obtener(t, k) {
    if (t === 'usuarios') return (await listar('usuarios')).find(u => u.id === k) || null;
    const f = await uno(t, k);
    if (!f) return null;
    const ctx = await contexto();
    const r = filtrar(ctx, t, [f]);
    return r[0] || null;
  }

  const ETIQUETAS = {
    nombres: 'Nombres', apellidos: 'Apellidos', primer_nombre: 'Primer nombre', segundo_nombre: 'Otros nombres', primer_apellido: 'Primer apellido', segundo_apellido: 'Segundo apellido', ocupacion_igss_codigo: 'Código de ocupación (IGSS)', vac_arranque_fecha: 'Saldo de vacaciones: fecha', vac_arranque_saldo: 'Saldo de vacaciones: días', tiempo_contrato_igss: 'Tiempo de contrato (IGSS)', horas_mes_igss: 'Horas al mes', apellido_casada: 'Apellido de casada', dpi: 'DPI', nit: 'NIT', afiliacion_igss: 'Afiliación al IGSS', fecha_nacimiento: 'Fecha de nacimiento',
    genero: 'Género', estado_civil: 'Estado civil', nacionalidad: 'Nacionalidad', depto_nacimiento: 'Departamento de nacimiento', muni_nacimiento: 'Municipio de nacimiento',
    escolaridad: 'Escolaridad', direccion: 'Dirección', telefono: 'Teléfono', correo: 'Correo', contacto_nombre: 'Contacto de emergencia', contacto_parentesco: 'Parentesco',
    contacto_telefono: 'Teléfono de emergencia', pueblo: 'Pueblo de pertenencia', comunidad_linguistica: 'Comunidad lingüística', hijos: 'Cantidad de hijos', discapacidad: 'Discapacidad', nivel_academico: 'Nivel académico', titulo: 'Título o diploma', doc_tipo: 'Documento de identificación', contrato_forma: 'Contrato', sucursal_mintrab: 'Sucursal (MINTRAB)', nacionalidad_mintrab: 'Nacionalidad (MINTRAB)', municipio_mintrab: 'Municipio (MINTRAB)', ocupacion_mintrab: 'Ocupación (MINTRAB)', pais_origen_mintrab: 'País de origen', expediente_extranjero: 'Expediente de extranjero', fecha_ingreso: 'Fecha de ingreso', fecha_reingreso: 'Fecha de reingreso', departamento_id: 'Departamento', puesto_id: 'Puesto', sucursal_id: 'Sucursal',
    centro_costo_id: 'Centro de costo', horario_id: 'Horario', puesto_confianza: 'Puesto de confianza', tipo_contrato: 'Tipo de contrato', fecha_fin_contrato: 'Fin del contrato',
    jornada: 'Jornada', tipo_salario_igss: 'Tipo de salario (IGSS)', ocupacion: 'Ocupación', ocupacion_igss: 'Ocupación (IGSS)', salario: 'Salario', bonificacion: 'Bonificación incentivo',
    forma_pago: 'Forma de pago', banco: 'Banco', cuenta: 'Cuenta', tipo_cuenta: 'Tipo de cuenta', dia_descanso: 'Día de descanso', cotiza_igss: 'Cotiza al IGSS', planilla_grupo: 'Planilla', estado: 'Estado', fecha_baja: 'Fecha de baja', tipo_baja: 'Tipo de baja', motivo_baja: 'Motivo de la baja'
  };
  const IGNORAR = new Set(['id', 'empresa_id', 'creado', 'modificado', 'modificado_por', '_recortado', 'nombres', 'apellidos', 'salario_tramos']);

  async function guardar(t, fila) {
    const ctx = await contexto();
    const antes = fila.id ? await uno(t, fila.id) : null;
    const eid = t === 'empresas' ? (antes ? antes.id : null) : (fila.empresa_id || (antes && antes.empresa_id));
    if (t !== 'empresas' && t !== 'usuarios' && eid && rolEn(ctx, eid) === 'empleado') {
      await reglasEmpleado(ctx, t, fila, antes, eid);
    } else if (t === 'empresas') {
      if (!antes) { if (!ctx.firma) throw new Error('Solo la firma da de alta empresas.'); }
      else {
        const rol = rolEn(ctx, antes.id);
        if (!rol && ctx.firma) throw new Error('El administrador de la empresa cerró el acceso de la firma. Solo él lo vuelve a abrir.');
        if (rol !== 'admin' && rol !== 'firma') throw new Error('Solo el administrador de la empresa o la firma pueden cambiar sus datos.');
        if (rol === 'firma' && 'acceso_firma' in fila && fila.acceso_firma !== antes.acceso_firma) throw new Error('El acceso de la firma lo enciende o apaga el administrador de la empresa.');
        if (('paquete' in fila && fila.paquete !== antes.paquete) || ('plan_erp' in fila && JSON.stringify(fila.plan_erp) !== JSON.stringify(antes.plan_erp))) throw new Error('El paquete se cambia en el ERP › Planes y accesos.');
      }
    } else if (t === 'membresias' || t === 'usuarios') {
      if (t === 'membresias' && !puedeAdministrar(ctx, eid)) throw new Error('Solo el administrador de la empresa o la firma manejan los usuarios.');
      if (t === 'usuarios' && fila.id !== ctx.u.id && !ctx.firma) throw new Error('Cada persona cambia solo sus propios datos.');
      if (t === 'usuarios') delete fila.clave;
    } else if (CATALOGOS.includes(t) || t === 'empleados' || t === 'empleado_periodos' || t === 'empleado_documentos' || t === 'plantillas' || t === 'documentos_generados' || t === 'solicitudes') {
      if (!puedeTrabajar(ctx, eid)) throw new Error('Tu rol solo puede ver esta información.');
    } else if (PLANILLA.includes(t)) {
      if (!puedeTrabajar(ctx, eid)) throw new Error('Tu rol no trabaja la planilla.');
      await reglasPlanilla(ctx, t, fila, antes);
    } else if (t === 'felicitaciones') {
      const rol = rolEn(ctx, eid);
      const emp = await uno('empleados', fila.empleado_id || (antes && antes.empleado_id));
      if (!emp || emp.empresa_id !== eid) throw new Error('Esa persona no está en esta empresa.');
      if (rol === 'jefe') { if (emp.departamento_id !== miembro(ctx, eid).departamento_id) throw new Error('Solo felicita a la gente de su área.'); }
      else if (!puedeTrabajar(ctx, eid)) throw new Error('Tu rol solo puede ver esta información.');
      fila.departamento_id = emp.departamento_id;
      fila.por_nombre = ctx.u.nombre;
    } else if (t === 'ausencias' || t === 'marcas') {
      await reglasTiempo(ctx, t, fila, antes, eid);
    } else if (t === 'eval_ciclos' || RECLUTA.includes(t)) {
      if (!puedeTrabajar(ctx, eid)) throw new Error('Tu rol solo puede ver esta información.');
      if (t === 'eval_ciclos' && !antes) fila.por_nombre = ctx.u.nombre;
    } else if (t === 'evaluaciones') {
      const rol = rolEn(ctx, eid);
      const f = { ...(antes || {}), ...fila };
      if (rol === 'jefe') {
        if (!antes || f.departamento_id !== miembro(ctx, eid).departamento_id) throw new Error('Solo califica a la gente de su área.');
        if (antes.cerrada) throw new Error('Esta evaluación ya está cerrada.');
        if (Object.keys(fila).some(k => !['id', 'empresa_id', 'jefe', 'metas'].includes(k))) throw new Error('El jefe califica; RRHH cierra la evaluación.');
      } else if (!puedeTrabajar(ctx, eid)) throw new Error('Tu rol solo puede ver esta información.');
      else if (antes && antes.cerrada && fila.cerrada !== false) throw new Error('Esta evaluación ya está cerrada. El administrador la puede reabrir.');
      else if (antes && antes.cerrada && fila.cerrada === false && !puedeAdministrar(ctx, eid)) throw new Error('Solo el administrador reabre una evaluación cerrada.');
      if (fila.jefe) fila.jefe = { ...fila.jefe, por_nombre: ctx.u.nombre, cuando: ahora() };
      if (fila.cerrada === true && !(antes && antes.cerrada)) { fila.cerrada_por = ctx.u.nombre; fila.cerrada_cuando = ahora(); }
      if (fila.cerrada === false) { fila.reabierta_por = ctx.u.nombre; fila.reabierta_cuando = ahora(); }
      if (!antes && fila.empleado_id) fila.departamento_id = (await uno('empleados', fila.empleado_id) || {}).departamento_id;
    } else if (ASISTENTE.includes(t)) {
      if (!puedeTrabajar(ctx, eid)) throw new Error('El asistente lo usan el administrador y RRHH.');
      if (t === 'asistente_borradores') { if (!antes) fila.por_nombre = ctx.u.nombre; if (fila.estado === 'aprobado' && (!antes || antes.estado !== 'aprobado')) fila.aprobado_por_nombre = ctx.u.nombre; }
      if (t === 'asistente_revisados') fila.por_nombre = ctx.u.nombre;
    } else throw new Error('Esa tabla no se guarda desde aquí.');
    if (t === 'empleados') nombresAlDia(fila, antes);
    if (t === 'empleado_periodos') {
      const emp = await uno('empleados', fila.empleado_id || (antes && antes.empleado_id));
      if (!emp || emp.empresa_id !== eid) throw new Error('Esa persona no está en esta empresa.');
      fila.departamento_id = emp.departamento_id;
    }
    const valeDesde = t === 'empleados' && /^\d{4}-\d{2}$/.test(fila._salario_desde || '') ? fila._salario_desde : '';
    if (t === 'empleados') { fila = { ...fila }; delete fila._salario_desde; }
    const nueva = { ...(antes || {}), ...fila };
    delete nueva._recortado;
    if (!nueva.id) { nueva.id = id(); nueva.creado = ahora(); nueva.creado_por = ctx.u.id; }
    if (t === 'empleados' && !nueva.codigo) {
      const otros = (await todos('empleados')).filter(e => e.empresa_id === nueva.empresa_id);
      const max = otros.reduce((m, e) => Math.max(m, Number(String(e.codigo || '').replace(/\D/g, '')) || 0), 0);
      nueva.codigo = 'EMP-' + String(max + 1).padStart(3, '0');
    }
    nueva.modificado = ahora();
    nueva.modificado_por = ctx.u.id;
    await poner(t, nueva);
    if (t === 'empleados' && antes && nueva.departamento_id !== antes.departamento_id) {
      for (const pe of (await todos('empleado_periodos', nueva.empresa_id)).filter(x => x.empleado_id === nueva.id)) await poner('empleado_periodos', { ...pe, departamento_id: nueva.departamento_id });
    }
    if (t === 'empleados') {
      const cuando = ahora();
      if (!antes) await poner('empleado_cambios', { id: id(), empresa_id: nueva.empresa_id, empleado_id: nueva.id, campo: '_alta', antes: '', despues: 'Alta en el expediente', por: ctx.u.id, por_nombre: ctx.u.nombre, cuando });
      else for (const k of Object.keys(fila)) {
        if (IGNORAR.has(k)) continue;
        const a = antes[k] == null ? '' : antes[k], d = nueva[k] == null ? '' : nueva[k];
        if (String(a) === String(d)) continue;
        await poner('empleado_cambios', { id: id(), empresa_id: nueva.empresa_id, empleado_id: nueva.id, campo: k, etiqueta: ETIQUETAS[k] || (/^salario_\d{4}$/.test(k) ? 'Salario de ' + k.slice(8) : k), antes: a, despues: d, por: ctx.u.id, por_nombre: ctx.u.nombre, cuando, ...(k === 'salario' && valeDesde ? { desde: valeDesde } : {}) });
      }
    }
    const eidBit = t === 'empresas' ? nueva.id : nueva.empresa_id;
    if (eidBit) await poner('bitacora', { id: id(), empresa_id: eidBit, tabla: t, fila_id: nueva.id, accion: antes ? 'cambio' : 'alta', por: ctx.u.id, cuando: ahora() });
    avisar({ tabla: t, id: nueva.id, empresa_id: t === 'empresas' ? nueva.id : nueva.empresa_id }, true);
    return nueva;
  }

  async function planillaCerradaDelMes(empresa_id, periodo, grupo) {
    return (await todos('planillas')).find(p => p.empresa_id === empresa_id && p.periodo === periodo && p.liquida && p.estado === 'cerrada' && (grupo == null || (p.grupo_id || '') === (grupo || '')));
  }
  async function reglasPlanilla(ctx, t, fila, antes) {
    if (t === 'planillas' || t === 'liquidaciones') {
      const la = t === 'planillas' ? 'la planilla' : 'la liquidación';
      const La = la.charAt(0).toUpperCase() + la.slice(1);
      const de = antes ? antes.estado : null, a = fila.estado || de || 'preparacion';
      if (de === 'cerrada' && a === 'cerrada' && Object.keys(fila).some(k => !['id', 'empresa_id'].includes(k))) throw new Error(La + ' está cerrada. Para cambiarla, el administrador la reabre con un motivo.');
      if (a === 'cerrada' && de !== 'cerrada' && rolEn(ctx, fila.empresa_id || antes.empresa_id) !== 'admin') throw new Error('Solo el administrador de la empresa aprueba y cierra ' + la + '.');
      if (de === 'cerrada' && a !== 'cerrada') {
        if (rolEn(ctx, antes.empresa_id) !== 'admin') throw new Error('Solo el administrador de la empresa reabre ' + la + ' cerrada.');
        if (!String(fila.motivo || '').trim()) throw new Error('Para reabrirla escribe el motivo.');
      }
      if (de !== a) {
        const h = (antes && antes.historia) || [];
        fila.historia = [...h, { de: de || '', a, por: ctx.u.id, por_nombre: ctx.u.nombre, cuando: ahora(), motivo: fila.motivo || '' }];
        if (a === 'cerrada') { fila.aprobada_por = ctx.u.id; fila.aprobada_por_nombre = ctx.u.nombre; fila.aprobada = ahora(); }
      }
      delete fila.motivo;
      return;
    }
    if (t === 'planilla_lineas') {
      const pid = fila.planilla_id || (antes && antes.planilla_id);
      const p = await uno('planillas', pid);
      if (p && p.estado === 'cerrada') throw new Error('La planilla está cerrada. Para cambiarla, el administrador la reabre con un motivo.');
      return;
    }
    if (t === 'dias_mes') {
      const f = { ...(antes || {}), ...fila };
      const c = await planillaCerradaDelMes(f.empresa_id, f.periodo, f.grupo_id == null ? null : f.grupo_id);
      if (c) throw new Error('La planilla de ese mes ya está cerrada. El administrador la reabre con un motivo para cambiar los días.');
    }
  }

  async function reglasEmpleado(ctx, t, fila, antes, eid) {
    const me = miembro(ctx, eid).empleado_id;
    const f = { ...(antes || {}), ...fila };
    if (!['solicitudes', 'ausencias', 'marcas', 'evaluaciones', 'candidatos'].includes(t)) throw new Error('Desde el portal no se cambia eso: pida el cambio a RRHH.');
    if (t === 'candidatos') {
      if (antes) throw new Error('Su recomendación ya la tiene RRHH.');
      const v = await uno('vacantes', fila.vacante_id);
      if (!v || v.empresa_id !== eid || !v.en_portal || v.estado !== 'abierta') throw new Error('Esa vacante ya no está abierta.');
      const ok = ['empresa_id', 'vacante_id', 'nombres', 'apellidos', 'telefono', 'correo', 'comentario'];
      Object.keys(fila).forEach(k => { if (!ok.includes(k)) delete fila[k]; });
      if (!String(fila.nombres || '').trim() || !String(fila.apellidos || '').trim()) throw new Error('Escriba el nombre y el apellido.');
      if (!String(fila.telefono || '').trim() && !String(fila.correo || '').trim()) throw new Error('Escriba un teléfono o un correo.');
      Object.assign(fila, { origen: 'referido', referido_por: me, referido_nombre: ctx.u.nombre, etapa: 'recibido', notas: [] });
      return;
    }
    if (f.empleado_id !== me) throw new Error('Solo puede anotar lo suyo.');
    if (t === 'evaluaciones') {
      if (!antes) throw new Error('La evaluación la abre RRHH.');
      if (antes.cerrada) throw new Error('Su evaluación ya está cerrada.');
      const ci = await uno('eval_ciclos', antes.ciclo_id);
      if (!ci || ci.estado !== 'abierto') throw new Error('El ciclo de evaluación ya no está abierto.');
      if (Object.keys(fila).some(k => !['id', 'empresa_id', 'empleado_id', 'auto'].includes(k))) throw new Error('Desde el portal solo se llena la autoevaluación.');
      fila.auto = { ...(fila.auto || {}), cuando: ahora() };
      return;
    }
    if (t === 'solicitudes' || t === 'ausencias') {
      if (antes && antes.estado !== 'pendiente') throw new Error('Ya está resuelta.');
      if ((f.estado || 'pendiente') !== 'pendiente' && f.estado !== 'cancelada') throw new Error('RRHH o su jefe la resuelven.');
      if (antes && f.estado === 'pendiente' && Object.keys(fila).some(k => !['id', 'empresa_id'].includes(k))) throw new Error('Para cambiarla, cancélela y pida otra.');
      fila.departamento_id = (await uno('empleados', me) || {}).departamento_id;
      return;
    }
    if (t === 'marcas') {
      const d = new Date(), hoy = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      if (f.fecha !== hoy) throw new Error('Solo se marca el día de hoy.');
      if (!['celular', 'qr'].includes(f.origen)) throw new Error('Marca desde el portal.');
      fila.departamento_id = (await uno('empleados', me) || {}).departamento_id;
      return;
    }
    throw new Error('Desde el portal no se cambia eso.');
  }
  async function reglasTiempo(ctx, t, fila, antes, eid) {
    const rol = rolEn(ctx, eid);
    const f = { ...(antes || {}), ...fila };
    if (rol === 'jefe') {
      const m = miembro(ctx, eid);
      if (t === 'marcas') throw new Error('Las marcas las anota RRHH.');
      if (f.departamento_id !== m.departamento_id) throw new Error('Solo puede anotar lo de su área.');
    } else if (!puedeTrabajar(ctx, eid)) throw new Error('Tu rol solo puede ver esta información.');
    if (t !== 'ausencias') return;
    const de = antes ? antes.estado : null, a = f.estado || 'pendiente';
    if (de === a) {
      if (de && de !== 'pendiente' && Object.keys(fila).some(k => !['id', 'empresa_id', 'nota', 'documento_id', 'respuesta', 'respuesta_por_nombre', 'respuesta_cuando'].includes(k))) throw new Error('Ya está resuelta. Para cambiarla, anúlala y anota otra.');
      return;
    }
    if (a === 'aprobada' || a === 'rechazada') {
      if (de && de !== 'pendiente') throw new Error('Solo se aprueba o rechaza una solicitud pendiente.');
      const jefes = (await todos('membresias')).filter(m => m.empresa_id === eid && m.rol === 'jefe' && m.activo !== false && m.departamento_id === f.departamento_id);
      const ok = rol === 'admin' || rol === 'jefe' || ((rol === 'rrhh' || rol === 'firma') && !jefes.length);
      if (!ok) throw new Error('Esta solicitud la aprueba el jefe del área o el administrador de la empresa.');
      fila.resuelta_por = ctx.u.id; fila.resuelta_por_nombre = ctx.u.nombre; fila.resuelta = ahora();
      if (a === 'aprobada' && f.plan_dias && Object.keys(f.plan_dias).length) { const r = await pintarDias(eid, f.empleado_id, f.plan_dias); fila.pintado = r.pintado; fila.no_pintado = r.no_pintado; }
      return;
    }
    if (a === 'anulada') {
      if (de === 'aprobada' && antes.pintado) fila.no_despintado = (await pintarDias(eid, f.empleado_id, antes.pintado, true)).no_pintado;
      fila.anulada_por_nombre = ctx.u.nombre; fila.anulada = ahora();
      return;
    }
    if (a === 'pendiente' && de) throw new Error('Una solicitud resuelta no vuelve a pendiente.');
  }
  async function pintarDias(eid, empleado_id, plan, deshacer) {
    const emp = await uno('empleados', empleado_id);
    const pintado = {}, no_pintado = [];
    for (const per of Object.keys(plan)) {
      if (await planillaCerradaDelMes(eid, per, null)) { no_pintado.push(per); continue; }
      const k = empleado_id + '|' + per;
      const rec = (await uno('dias_mes', k)) || { id: k, empresa_id: eid, empleado_id, periodo: per, grupo_id: (emp && emp.planilla_grupo) || 'principal', dias: {}, horas_extra: 0 };
      rec.dias = rec.dias || {};
      const prev = {};
      Object.entries(plan[per]).forEach(([d, c]) => { prev[d] = rec.dias[d] || ''; if (!c || c === '1') delete rec.dias[d]; else rec.dias[d] = c; });
      rec.modificado = ahora();
      await poner('dias_mes', rec);
      pintado[per] = prev;
      avisar({ tabla: 'dias_mes', id: k, empresa_id: eid }, true);
    }
    return { pintado: deshacer ? null : pintado, no_pintado };
  }

  async function borrar(t, k) {
    const ctx = await contexto();
    const f = await uno(t, k);
    if (!f) return;
    if (rolEn(ctx, f.empresa_id) === 'empleado') throw new Error('Desde el portal no se borra nada.');
    if (t === 'empleado_documentos') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Tu rol solo puede ver esta información.');
      if (f.archivo_id) await quitarFila('archivos', f.archivo_id);
    } else if (CATALOGOS.includes(t) || t === 'plantillas') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Tu rol solo puede ver esta información.');
    } else if (t === 'membresias') {
      if (!puedeAdministrar(ctx, f.empresa_id)) throw new Error('Solo el administrador de la empresa o la firma manejan los usuarios.');
    } else if (t === 'empleado_periodos') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Los períodos los maneja RRHH.');
    } else if (t === 'marcas') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Las marcas las quita RRHH.');
    } else if (t === 'vacantes') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Tu rol solo puede ver esta información.');
      if ((await todos('candidatos')).some(c => c.vacante_id === k)) throw new Error('La vacante ya tiene candidatos: ciérrela en lugar de borrarla.');
    } else if (t === 'asistente_revisados') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('El asistente lo usan el administrador y RRHH.');
    } else if (t === 'ausencias') {
      if (f.estado !== 'pendiente') throw new Error('Ya está resuelta: anúlala en lugar de borrarla.');
      if (!puedeTrabajar(ctx, f.empresa_id) && rolEn(ctx, f.empresa_id) !== 'jefe') throw new Error('Tu rol solo puede ver esta información.');
    } else if (t === 'novedades') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Tu rol no trabaja la planilla.');
    } else if (t === 'liquidaciones') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Tu rol no trabaja la planilla.');
      if (f.estado === 'cerrada') throw new Error('La liquidación está cerrada.');
    } else if (t === 'planillas' || t === 'planilla_lineas') {
      if (!puedeTrabajar(ctx, f.empresa_id)) throw new Error('Tu rol no trabaja la planilla.');
      const p = t === 'planillas' ? f : await uno('planillas', f.planilla_id);
      if (p && p.estado === 'cerrada') throw new Error('La planilla está cerrada.');
      if (t === 'planillas') for (const l of (await todos('planilla_lineas')).filter(x => x.planilla_id === k)) await quitarFila('planilla_lineas', l.id);
    } else throw new Error('Eso no se borra.');
    await quitarFila(t, k);
    await poner('bitacora', { id: id(), empresa_id: f.empresa_id, tabla: t, fila_id: k, accion: 'quitado', por: ctx.u.id, cuando: ahora() });
    avisar({ tabla: t, id: k, empresa_id: f.empresa_id }, true);
  }

  async function subirArchivo(empresa_id, archivo) {
    if (REAL) soloDemo('Subir archivos');
    const ctx = await contexto();
    if (!puedeTrabajar(ctx, empresa_id)) throw new Error('Tu rol solo puede ver esta información.');
    const a = { id: id(), empresa_id, nombre: archivo.name, tipo_mime: archivo.type || 'application/octet-stream', tam: archivo.size, blob: archivo, subido: ahora() };
    await poner('archivos', a);
    return a.id;
  }
  async function verArchivo(k) {
    if (REAL) return null;
    const ctx = await contexto();
    const a = await uno('archivos', k);
    if (!a) return null;
    if (rolEn(ctx, a.empresa_id) === 'empleado') {
      const me = miembro(ctx, a.empresa_id).empleado_id;
      if (!(await todos('empleado_documentos')).some(d => d.archivo_id === k && d.empleado_id === me)) return null;
    } else if (!filtrar(ctx, 'archivos', [a]).length) return null;
    return { nombre: a.nombre, tipo: a.tipo_mime, url: URL.createObjectURL(a.blob) };
  }

  async function entrar(correo, clave) {
    const c = String(correo || '').trim().toLowerCase();
    if (REAL) {
      const { data, error } = await sb.auth.signInWithPassword({ email: c, password: String(clave || '') });
      if (error) throw new Error(/invalid/i.test(error.message) ? 'El correo o la contraseña no coinciden.' : error.message);
      yoId = data.user.id; olvidarCtx();
      const { error: e2 } = await sb.rpc('rrhh_hola'); if (e2) throw errNube(e2);
      return yo();
    }
    const u = (await todos('usuarios')).find(x => x.correo.toLowerCase() === c);
    if (!u || u.clave !== clave) throw new Error('El correo o la contraseña no coinciden.');
    if (u.estado === 'invitado') { u.estado = 'activo'; u.activado = ahora(); await poner('usuarios', u); }
    yoId = u.id;
    ponerLocal(CLAVE_SESION, u.id);
    return yo();
  }
  async function pedirClave(correo) {
    const c = String(correo || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) throw new Error('Escriba su correo completo.');
    if (!REAL) return;
    const { error } = await sb.auth.resetPasswordForEmail(c, { redirectTo: RRHH_URL });
    if (error && (error.status === 0 || /fetch|network/i.test(error.name + ' ' + error.message))) throw new Error('No hay conexión con la base. Revise su internet e intente otra vez.');
  }
  const enRecuperacion = () => recupera;
  function enlaceFallido() { const m = enlaceMalo; enlaceMalo = ''; return m; }
  async function claveNueva(clave) {
    if (!REAL || !sb) throw new Error('En la demo no se cambian contraseñas.');
    if (String(clave || '').length < 8) throw new Error('La contraseña debe tener por lo menos 8 letras o números.');
    const { error } = await sb.auth.updateUser({ password: String(clave) });
    if (error) throw new Error(/different|same/i.test(error.message) ? 'Escriba una contraseña distinta de la que tenía.' : /weak|short|least|characters/i.test(error.message) ? 'Esa contraseña es muy sencilla. Use una más larga, con letras y números.' : /session|expired|jwt|token/i.test(error.message) ? 'El enlace ya venció. Pida otro en «¿Olvidaste tu contraseña?».' : error.message);
    recupera = false;
    olvidarCtx();
    await sb.rpc('rrhh_hola').then(() => null, () => null);
    return true;
  }
  function salir() { recupera = false; yoId = null; olvidarCtx(); ponerLocal(CLAVE_SESION, null); if (REAL && sb) { escucharEmpresas([]); sb.auth.signOut().catch(() => null); } }
  async function aceptarInvitacion(correo, codigo, clave, nombre) {
    if (!REAL) throw new Error('En la demo no hay invitaciones: use un usuario de prueba.');
    const c = String(correo || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) throw new Error('Escriba su correo.');
    if (!String(codigo || '').trim()) throw new Error('Escriba el código que le dieron.');
    if (String(clave || '').length < 8) throw new Error('La contraseña debe tener por lo menos 8 letras o números.');
    let r = await sb.auth.signInWithPassword({ email: c, password: clave });
    if (r.error) {
      r = await sb.auth.signUp({ email: c, password: clave, options: { data: { nombre: String(nombre || '').trim() } } });
      if (r.error) throw new Error(/registered|exists/i.test(r.error.message) ? 'Ese correo ya tiene cuenta: escriba su contraseña de siempre.' : r.error.message);
      if (!r.data.session) throw new Error('La cuenta se creó, pero la base pide confirmar el correo. Avísele a la firma.');
    }
    yoId = r.data.user.id; olvidarCtx();
    const { error } = await sb.rpc('rrhh_aceptar', { p_codigo: String(codigo).trim() });
    if (error) throw errNube(error);
    return yo();
  }
  async function yo() {
    if (!yoId) return null;
    const ctx = await contexto();
    const u = { ...ctx.u };
    delete u.clave; delete u.pin_hash; delete u.pin_sal;
    return { ...u, firma: ctx.firma, membresias: ctx.mem };
  }
  async function rol(empresa_id) { const ctx = await contexto(); return rolEn(ctx, empresa_id); }

  async function invitar(empresa_id, datos) {
    if (REAL) {
      const { data, error } = await sb.rpc('rrhh_invitar', { p_empresa: empresa_id, p_correo: datos.correo || '', p_nombre: datos.nombre || '', p_rol: datos.rol, p_departamento: datos.departamento_id || null });
      if (error) throw errNube(error);
      avisar({ tabla: 'membresias', empresa_id }, true);
      return { usuario: { correo: String(datos.correo || '').trim().toLowerCase(), nombre: datos.nombre || datos.correo }, membresia: null, codigo: data };
    }
    const ctx = await contexto();
    if (!puedeAdministrar(ctx, empresa_id)) throw new Error('Solo el administrador de la empresa o la firma invitan usuarios.');
    const correo = String(datos.correo || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw new Error('Escribe un correo válido.');
    let u = (await todos('usuarios')).find(x => x.correo.toLowerCase() === correo);
    if (!u) { u = { id: id(), correo, nombre: datos.nombre || correo, clave: 'demo', estado: 'invitado', invitado: ahora(), invitado_por: ctx.u.id }; await poner('usuarios', u); }
    const ya = (await todos('membresias')).find(m => m.usuario_id === u.id && m.empresa_id === empresa_id);
    if (ya && ya.activo !== false) throw new Error(u.nombre + ' ya tiene acceso a esta empresa como ' + ROLES[ya.rol] + '.');
    const m = { ...(ya || {}), id: ya ? ya.id : id(), usuario_id: u.id, empresa_id, rol: datos.rol, departamento_id: datos.rol === 'jefe' ? datos.departamento_id || '' : '', activo: true, desde: ahora().slice(0, 10), invitado_por: ctx.u.id };
    await poner('membresias', m);
    await poner('bitacora', { id: id(), empresa_id, tabla: 'membresias', fila_id: m.id, accion: 'invitado', por: ctx.u.id, cuando: ahora() });
    avisar({ tabla: 'membresias', id: m.id, empresa_id }, true);
    return { usuario: { ...u, clave: undefined }, membresia: m };
  }

  async function altaEmpresa(datos, admin) {
    const ctx = await contexto();
    if (!ctx.firma) throw new Error('Solo la firma da de alta empresas.');
    const e = await guardar('empresas', { ...datos, estado: 'activa', acceso_firma: true, creada: ahora() });
    for (const [t, filas] of Object.entries({ departamentos: [{ nombre: 'Administración' }], centros_costo: [{ nombre: 'Administración' }], horarios: [{ nombre: 'Oficina', entrada: '08:00', salida: '17:00', dias: 'Lunes a viernes' }] })) {
      for (const f of filas) await poner(t, { id: id(), empresa_id: e.id, activo: true, ...f });
    }
    if (admin && admin.correo) { const r = await invitar(e.id, { ...admin, rol: 'admin' }); if (r && r.codigo) e._codigo = r.codigo; }
    return e;
  }

  async function dpiDemo(nombres) { const e = (await todos('empleados')).find(x => x.empresa_id === 'emp-la-espiga' && nombreDeFila(x) === nombres); return e ? e.dpi : ''; }
  async function generarPin(empleado_id) {
    if (REAL) {
      const e = await uno('empleados', empleado_id);
      const { data, error } = await sb.rpc('rrhh_dar_pin', { p_empleado: empleado_id });
      if (error) throw errNube(error);
      avisar({ tabla: 'membresias', empresa_id: e ? e.empresa_id : null }, true);
      return String(data);
    }
    const ctx = await contexto();
    const e = await uno('empleados', empleado_id);
    if (!e || !puedeTrabajar(ctx, e.empresa_id)) throw new Error('Solo RRHH o el administrador dan el PIN.');
    if (e.estado === 'baja') throw new Error('Está de baja: no entra al portal.');
    const pin = String(100000 + azar(900000));
    const sal = id().slice(0, 12), uid = 'u-e-' + e.id;
    const antes = await uno('usuarios', uid);
    await poner('usuarios', { ...(antes || {}), id: uid, correo: (antes && antes.correo) || '', nombre: nombreDeFila(e), tipo: 'empleado', empleado_id: e.id, empresa_id: e.empresa_id, pin_sal: sal, pin_hash: await hashPin(pin, sal), pin_temporal: true, intentos: 0, bloqueado_hasta: '', estado: 'activo', pin_dado_por: ctx.u.nombre, pin_dado: ahora() });
    const ms = (await todos('membresias')).find(m => m.usuario_id === uid && m.empresa_id === e.empresa_id);
    await poner('membresias', { ...(ms || {}), id: ms ? ms.id : id(), usuario_id: uid, empresa_id: e.empresa_id, rol: 'empleado', empleado_id: e.id, departamento_id: e.departamento_id, activo: true, desde: ms ? ms.desde : ahora().slice(0, 10) });
    await poner('bitacora', { id: id(), empresa_id: e.empresa_id, tabla: 'usuarios', fila_id: uid, accion: 'pin', por: ctx.u.id, cuando: ahora() });
    avisar({ tabla: 'membresias', empresa_id: e.empresa_id }, true);
    return pin;
  }
  async function quitarPortal(empleado_id) {
    if (REAL) {
      const e = await uno('empleados', empleado_id);
      const { error } = await sb.rpc('rrhh_quitar_portal', { p_empleado: empleado_id });
      if (error) throw errNube(error);
      avisar({ tabla: 'membresias', empresa_id: e ? e.empresa_id : null }, true);
      return;
    }
    const ctx = await contexto();
    const e = await uno('empleados', empleado_id);
    if (!e || !puedeTrabajar(ctx, e.empresa_id)) throw new Error('Solo RRHH o el administrador.');
    const uid = 'u-e-' + e.id, ms = (await todos('membresias')).find(m => m.usuario_id === uid && m.empresa_id === e.empresa_id);
    if (ms) await poner('membresias', { ...ms, activo: false });
    avisar({ tabla: 'membresias', empresa_id: e.empresa_id }, true);
  }
  async function portalDe(empresa_id) {
    if (REAL) {
      const { data, error } = await sb.rpc('rrhh_portal_de', { p_empresa: empresa_id });
      if (error) throw errNube(error);
      return (data || []).map(x => ({ empleado_id: x.empleado_id, activo: x.activo !== false, temporal: !!x.temporal, dado: x.dado || '', ultima: x.ultima || '', bloqueado: !!x.bloqueado }));
    }
    const ctx = await contexto();
    if (!puedeTrabajar(ctx, empresa_id)) return [];
    const us = await todos('usuarios');
    return (await todos('membresias')).filter(m => m.empresa_id === empresa_id && m.rol === 'empleado').map(m => { const u = us.find(x => x.id === m.usuario_id) || {}; return { empleado_id: m.empleado_id, activo: m.activo !== false, temporal: !!u.pin_temporal, dado: u.pin_dado || m.desde, ultima: u.ultima_entrada || '' }; });
  }
  async function entrarEmpleado(codigo, dpi, pin) {
    const c = String(codigo || '').replace(/\s+/g, '').toUpperCase(), d = String(dpi || '').replace(/\D/g, ''), p = String(pin || '').trim();
    if (!c) throw new Error('Escriba el código de la empresa. Está en la hojita que le dio RRHH.');
    if (d.length !== 9 && d.length !== 13) throw new Error('Escriba los primeros 9 números de su DPI.');
    if (!/^\d{6}$/.test(p)) throw new Error('El PIN lleva 6 números.');
    if (REAL) return entrarEmpleadoNube(c, d, p);
    const emp = (await todos('empresas')).find(x => String(x.codigo_firma || '').toUpperCase() === c);
    if (!emp) throw new Error('No hay una empresa con ese código. Revíselo en su hojita.');
    const dpiDe = x => String(x.dpi || '').replace(/\D/g, '');
    const hay = (await todos('empleados')).filter(x => x.empresa_id === emp.id && x.estado !== 'baja' && dpiDe(x).slice(0, 9) === d.slice(0, 9) && (d.length === 9 || dpiDe(x) === d));
    if (hay.length > 1) throw new Error('Escriba su DPI completo (los 13 números).');
    const e = hay[0];
    const u = e ? await uno('usuarios', 'u-e-' + e.id) : null;
    const ms = u ? (await todos('membresias')).find(m => m.usuario_id === u.id && m.empresa_id === emp.id && m.activo !== false) : null;
    if (!e || !u || !ms) throw new Error('El DPI o el PIN no coinciden, o todavía no tiene acceso al portal. Pídale su PIN a RRHH.');
    if (u.bloqueado_hasta && u.bloqueado_hasta > ahora()) throw new Error('Demasiados intentos. Espere 5 minutos o pídale un PIN nuevo a RRHH.');
    if ((await hashPin(p, u.pin_sal)) !== u.pin_hash) {
      u.intentos = (u.intentos || 0) + 1;
      if (u.intentos >= 5) { u.bloqueado_hasta = new Date(Date.now() + 5 * 60000).toISOString(); u.intentos = 0; }
      await poner('usuarios', u);
      throw new Error('El DPI o el PIN no coinciden.');
    }
    u.intentos = 0; u.bloqueado_hasta = ''; u.ultima_entrada = ahora();
    await poner('usuarios', u);
    yoId = u.id;
    ponerLocal(CLAVE_SESION, u.id);
    return yo();
  }
  const ERR_PORTAL = {
    empresa: 'No hay una empresa con ese código. Revíselo en su hojita.',
    dpi: 'Escriba los primeros 9 números de su DPI.',
    varios: 'Escriba su DPI completo (los 13 números).',
    pin: 'El DPI o el PIN no coinciden, o todavía no tiene acceso al portal. Pídale su PIN a RRHH.',
    sin_acceso: 'El DPI o el PIN no coinciden, o todavía no tiene acceso al portal. Pídale su PIN a RRHH.',
    bloqueado: 'Demasiados intentos. Espere 5 minutos o pídale un PIN nuevo a RRHH.',
    datos: 'Escriba el código de la empresa, su DPI y su PIN de 6 números.'
  };
  async function entrarEmpleadoNube(c, d, p) {
    let r;
    try { r = await sb.functions.invoke('rrhh_portal', { body: { codigo: c, dpi: d, pin: p } }); } catch (err) { r = { error: err }; }
    const x = r && r.data;
    if (x && x.error) throw new Error(ERR_PORTAL[x.error] || 'No se pudo entrar. Intente otra vez en un momento.');
    if (!x || !x.access_token) throw new Error(r && r.error && /fetch|network|Failed/i.test(String(r.error.message || r.error)) ? 'No hay conexión con la base. Revise su internet e intente otra vez.' : 'No se pudo entrar. Intente otra vez en un momento.');
    const s = await sb.auth.setSession({ access_token: x.access_token, refresh_token: x.refresh_token });
    if (s.error || !s.data.user) throw new Error('No se pudo abrir la sesión. Intente otra vez.');
    yoId = s.data.user.id; olvidarCtx();
    const { error } = await sb.rpc('rrhh_hola'); if (error) throw errNube(error);
    return yo();
  }
  async function cambiarPin(actual, nuevo) {
    if (REAL) {
      const { error } = await sb.rpc('rrhh_cambiar_pin', { p_actual: String(actual || ''), p_nuevo: String(nuevo || '') });
      if (error) throw errNube(error);
      olvidarCtx();
      return true;
    }
    const ctx = await contexto();
    const u = await uno('usuarios', ctx.u.id);
    if (!u || u.tipo !== 'empleado') throw new Error('Solo para el portal del empleado.');
    if (!/^\d{6}$/.test(String(nuevo))) throw new Error('El PIN nuevo lleva 6 números.');
    if (/^(\d)\1{5}$/.test(nuevo) || '0123456789'.includes(nuevo) || '9876543210'.includes(nuevo)) throw new Error('Ese PIN es muy fácil de adivinar. Escoja otro.');
    if ((await hashPin(String(actual), u.pin_sal)) !== u.pin_hash) throw new Error('El PIN actual no coincide.');
    const sal = id().slice(0, 12);
    u.pin_sal = sal; u.pin_hash = await hashPin(String(nuevo), sal); u.pin_temporal = false;
    await poner('usuarios', u);
    return true;
  }

  async function vacantePublica(token) {
    if (REAL) return null;
    const v = (await todos('vacantes')).find(x => x.token && x.token === token);
    if (!v) return null;
    const e = await uno('empresas', v.empresa_id);
    const nom = async (t, k) => { const f = k ? await uno(t, k) : null; return f ? f.nombre : ''; };
    let logo = '';
    if (e && e.logo_archivo_id) { const a = await uno('archivos', e.logo_archivo_id); if (a && /^image\//.test(a.tipo_mime)) logo = URL.createObjectURL(a.blob); }
    return { abierta: v.estado === 'abierta' && !!v.publica && (!v.cierra || v.cierra >= new Date().toISOString().slice(0, 10)), titulo: v.titulo, puesto: await nom('puestos', v.puesto_id), sucursal: await nom('sucursales', v.sucursal_id), departamento: await nom('departamentos', v.departamento_id), descripcion: v.descripcion || '', requisitos: v.requisitos || '', ofrecemos: v.ofrecemos || '', jornada: v.jornada || '', plazas: v.plazas || 1, cierra: v.cierra || '', salario_desde: v.mostrar_salario ? v.salario_desde : '', salario_hasta: v.mostrar_salario ? v.salario_hasta : '', empresa: e ? (e.comercial || e.nombre) : '', empresa_razon: e ? e.nombre : '', logo };
  }
  async function postular(token, datos, archivo) {
    if (REAL) soloDemo('La página para postularse');
    const v = (await todos('vacantes')).find(x => x.token && x.token === token);
    if (!v || v.estado !== 'abierta' || !v.publica || (v.cierra && v.cierra < new Date().toISOString().slice(0, 10))) throw new Error('Esta vacante ya no recibe solicitudes.');
    const t = k => String(datos[k] || '').trim();
    if (!t('nombres') || !t('apellidos')) throw new Error('Escriba sus nombres y apellidos.');
    if (!t('telefono') && !t('correo')) throw new Error('Escriba un teléfono o un correo para contactarle.');
    if (t('dpi') && !/^\d{13}$/.test(t('dpi'))) throw new Error('El DPI debe tener 13 números.');
    if (t('correo') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t('correo'))) throw new Error('Revise su correo.');
    const ya = (await todos('candidatos')).filter(c => c.vacante_id === v.id).some(c => (t('dpi') && c.dpi === t('dpi')) || (t('correo') && String(c.correo || '').toLowerCase() === t('correo').toLowerCase()));
    if (ya) throw new Error('Ya recibimos su solicitud para esta vacante. Gracias.');
    let cv = '';
    if (archivo) {
      if (archivo.size > 5 * 1024 * 1024) throw new Error('El archivo pasa de 5 MB.');
      if (!/pdf|word|officedocument|image\/(jpeg|png)/.test(archivo.type || '') && !/\.(pdf|docx?|jpe?g|png)$/i.test(archivo.name || '')) throw new Error('Suba su hoja de vida en PDF, Word o foto.');
      const a = { id: id(), empresa_id: v.empresa_id, nombre: archivo.name, tipo_mime: archivo.type || 'application/octet-stream', tam: archivo.size, blob: archivo, subido: ahora(), publico: true };
      await poner('archivos', a);
      cv = a.id;
    }
    const c = { id: id(), empresa_id: v.empresa_id, vacante_id: v.id, nombres: t('nombres'), apellidos: t('apellidos'), dpi: t('dpi'), telefono: t('telefono'), correo: t('correo'), fecha_nacimiento: t('fecha_nacimiento'), direccion: t('direccion'), escolaridad: t('escolaridad'), experiencia: t('experiencia'), pretension: t('pretension'), cv_archivo_id: cv, origen: 'web', etapa: 'recibido', notas: [], creado: ahora(), modificado: ahora() };
    await poner('candidatos', c);
    avisar({ tabla: 'candidatos', id: c.id, empresa_id: v.empresa_id }, true);
    return true;
  }

  async function reiniciar() { if (REAL) soloDemo('Reiniciar'); await sembrar(); salir(); avisar({ tabla: '*' }, true); }
  function escuchar(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

  const DEMO = [
    { correo: 'firma@monterroso.demo', titulo: 'Firma Monterroso', sub: 'Ve todas las empresas con acceso abierto' },
    { correo: 'gerencia@laespiga.demo', titulo: 'Administrador', sub: 'La Espiga · todo de su empresa' },
    { correo: 'rrhh@laespiga.demo', titulo: 'Encargado de RRHH', sub: 'La Espiga · empleados y catálogos' },
    { correo: 'produccion@laespiga.demo', titulo: 'Jefe de Producción', sub: 'La Espiga · solo su área, sin salarios' },
    { correo: 'admin@altiplano.demo', titulo: 'Administrador', sub: 'Altiplano · acceso de la firma cerrado' },
    { empleado: true, codigo: 'DEMO-01', nombres: 'Trabajador Ejemplo 4', pin: '123456', titulo: 'Empleado: Trabajador Ejemplo 4', sub: 'La Espiga · portal del empleado' },
    { empleado: true, codigo: 'DEMO-01', nombres: 'Trabajador Ejemplo 5', pin: '111111', titulo: 'Empleado: Trabajador Ejemplo 5 (PIN temporal)', sub: 'La Espiga · cambia su PIN al entrar' }
  ];

  async function salariosMinimos() {
    if (!REAL || !sb) return null;
    const { data, error } = await sb.rpc('rrhh_salarios_minimos');
    return error ? null : (data || []);
  }
  return { salariosMinimos, vacantePublica, postular, iniciar, entrar, entrarEmpleado, pedirClave, enRecuperacion, enlaceFallido, claveNueva, dpiDemo, cambiarPin, generarPin, quitarPortal, portalDe, salir, yo, rol, listar, obtener, guardar, borrar, subirArchivo, verArchivo, invitar, altaEmpresa, reiniciar, escuchar, nitValido, ROLES, ETIQUETAS, CATALOGOS, PLANILLA, DEMO, demo: !REAL, real: REAL, aceptarInvitacion, urlPortal: () => REAL ? RRHH_URL : location.origin + location.pathname };
})();
