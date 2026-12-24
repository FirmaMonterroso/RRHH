(() => {
  const A = window.RRHHApp, K = window.RRHHCalculo, D = A.D;
  const { S, esc, svg, MESES, ventana, aviso } = A;
  const Q = n => A.Q(n).replace(' ', '\u00a0');
  const { mover, nombrePer, hoyPer, diasDelMes, iso, salarioEn, r2 } = K;
  const PRIMERO = 2022;
  const clave = y => 'salario_' + y;
  const num = v => { const x = parseFloat(String(v == null ? '' : v).replace(/[^\d.]/g, '')); return x > 0 ? r2(x) : 0; };
  const mil = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const mesTxt = m => MESES[Number(m.slice(5)) - 1].toLowerCase();
  const mesAnio = m => nombrePer(m).toLowerCase();
  const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  const rangos = ms => { const r = []; ms.forEach(m => { const u = r[r.length - 1]; if (u && mover(u[1], 1) === m) u[1] = m; else r.push([m, m]); }); return lista(r.map(([a, b]) => a === b ? mesTxt(a) : `${mesTxt(a)} a ${mesTxt(b)}`)); };
  const hoyAnio = () => Number(hoyPer().slice(0, 4));
  const trabajo = (e, m) => A.diasContratadoEntre(e, iso(m, 1), iso(m, diasDelMes(m))) > 0;
  const mesesDe = (e, y) => Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`).filter(m => m <= hoyPer() && trabajo(e, m));
  const anios = e => { const r = []; for (let y = hoyAnio(); y >= PRIMERO; y--) if (mesesDe(e, y).length) r.push(y); return r; };
  const sinAnio = (e, y) => ({ ...e, [clave(y)]: '' });
  const tramos = (e, ms) => { const r = []; ms.forEach(m => { const s = salarioEn(e, m), u = r[r.length - 1]; if (u && u.s === s) u.l.push(m); else r.push({ s, l: [m] }); }); return r; };
  const tramosTxt = ts => ts.map(t => `${Q(t.s)} de ${rangos(t.l)}`).join('; ');
  const planillas = (e, y, cerradas) => [...new Set(K.P.planillas.filter(p => p.liquida && (!p.tipo || p.tipo === 'ordinaria') && String(p.periodo).startsWith(y + '-') && (p.estado === 'cerrada') === cerradas && K.P.lineas.some(l => l.planilla_id === p.id && l.empleado_id === e.id && l.incluido !== false)).map(p => p.periodo))].sort();
  const minimo = y => { const mn = window.RRHHAsistente.minimoDe(`${y}-12`); return mn.anio === String(y) ? mn : { ...mn, m: 0 }; };
  const parcial = e => e.jornada === 'parcial' || e.tiempo_contrato_igss === 'TP';
  const minTxt = y => { const mn = minimo(y); return mn.m ? `Mínimo ${Q(mn.m)}` : `Mínimo de ${y} sin cargar`; };
  const bajo = (e, y, v) => { const mn = minimo(y); return mn.m && v && v < mn.m ? (parcial(e) ? 'Tiempo parcial: el mínimo va en proporción a sus horas.' : `<b class="rh-sa-bajo">${Q(r2(mn.m - v))} menos que el mínimo.</b>`) : ''; };
  const cerradasTxt = (e, y) => { const c = planillas(e, y, true); return c.length ? `${c.length === 1 ? 'Planilla cerrada' : 'Planillas cerradas'} de ${rangos(c)}: no ${c.length === 1 ? 'cambia' : 'cambian'}.` : ''; };

  function datos(e, y) {
    const act = y === hoyAnio(), v = num(e[clave(y)]), ts = tramos(e, mesesDe(e, y)), ult = ts[ts.length - 1].s;
    return { act, v, ts, varios: !v && ts.length > 1, vale: v || ult };
  }
  function tarjeta(e) {
    const ys = anios(e); if (e._recortado || ys.length < 2 && ys[0] === hoyAnio() || !ys.length) return '';
    const mn = minimo(hoyAnio()), ed = A.puedeTrabajar();
    A.luego(() => { const b = document.getElementById('salAnioEditar'); if (b) b.onclick = () => editar(e); });
    return `<section class="m-tarjeta rh-seccion rh-sa" id="salAnio"><div class="rh-seccion-cabeza"><h2 class="m-seccion-titulo">Salario por año</h2>${ed ? `<button type="button" class="m-icono-btn" id="salAnioEditar" title="Escribir el salario de los años anteriores" aria-label="Escribir el salario de los años anteriores">${svg('lapiz')}</button>` : ''}</div>
      <div class="rh-sa-lista">${ys.map(y => {
        const d = datos(e, y), n = [];
        if (d.act) { if (d.ts.length > 1) n.push(`Antes: ${tramosTxt(d.ts.slice(0, -1))}.`); }
        else if (d.varios) n.push(`${tramosTxt(d.ts)}.`);
        else if (!d.v) n.push(d.vale === Number(e.salario) ? 'Sin escribir: usa el de hoy.' : 'Sin escribir: usa el que tenía antes del cambio.');
        n.push(bajo(e, y, d.vale));
        return `<div class="rh-sa-fila${!d.act && !d.v && !d.varios ? ' vacia' : ''}"><b class="rh-sa-anio">${y}</b><span class="rh-sa-monto m-cifra">${Q(d.vale)}</span><span class="rh-sa-min m-cifra">${minTxt(y)}</span>${n.filter(Boolean).length ? `<small class="rh-sa-nota">${n.filter(Boolean).join(' ')}</small>` : ''}</div>`;
      }).join('')}</div>
      <p class="rh-sa-pie">${esc(mn.t)}${mn.supuesto ? ', sugerido por la dirección de la empresa' : ''}. Sin la bonificación incentivo.</p></section>`;
  }

  function editar(e) {
    const ys = anios(e).filter(y => y < hoyAnio()), V = {}, uno = {};
    ys.forEach(y => { V[y] = num(e[clave(y)]); });
    const orig = { ...V };
    const nuevo = () => { const o = { ...e }; ys.forEach(y => { o[clave(y)] = V[y] || ''; }); return o; };
    const quedaria = y => tramos(sinAnio(e, y), mesesDe(e, y));
    const fijo = y => !V[y] && !uno[y] && quedaria(y).length > 1;
    const nota = y => {
      const n = [], ts = quedaria(y);
      if (fijo(y)) n.push(`Cambió dentro del año: ${tramosTxt(ts)}. Se conserva.`);
      else if (!V[y]) n.push(ts.length > 1 ? `Vacío: se conserva ${tramosTxt(ts)}.` : `Vacío: usa ${Q(ts[0].s)}, ${ts[0].s === Number(e.salario) ? 'el de hoy' : 'el que tenía antes del cambio'}.`);
      n.push(bajo(e, y, V[y] || ts[ts.length - 1].s));
      const ab = planillas(e, y, false);
      if (V[y] !== orig[y] && ab.length) n.push(`${ab.length === 1 ? 'La planilla sin cerrar' : 'Las planillas sin cerrar'} de ${rangos(ab)} se ${ab.length === 1 ? 'calcula' : 'calculan'} con el nuevo.`);
      n.push(cerradasTxt(e, y));
      return n.filter(Boolean).join(' ');
    };
    const boton = y => fijo(y) ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-uno="${y}" title="Escribir un solo salario para todo ${y}">Cambiar</button>` : minimo(y).m && V[y] !== minimo(y).m ? `<button type="button" class="m-btn m-btn-secundario m-btn-sm" data-min="${y}" title="Pone el mínimo de ${y}: ${Q(minimo(y).m)}">Usar mínimo</button>` : '';
    const fila = y => `<div class="rh-sa-ed" data-fila="${y}"><label class="rh-sa-anio" for="sa${y}">${y}</label>${fijo(y) ? `<span class="rh-sa-monto m-cifra">${quedaria(y).map(t => Q(t.s)).join('<br>')}</span>` : `<input class="m-entrada m-num" id="sa${y}" data-y="${y}" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${V[y] ? mil(V[y]) : ''}" title="Salario mensual de ${y}, sin la bonificación">`}<span class="rh-sa-min"><span class="m-cifra">${minTxt(y)}</span><small>${esc(minimo(y).m ? minimo(y).acuerdo || 'Acuerdo sin anotar' : 'Se carga en M ONE. Puedes escribir el salario a mano.')}</small></span><span class="rh-sa-acc">${boton(y)}</span><small class="rh-sa-nota" data-nota>${nota(y)}</small></div>`;
    const resumen = () => {
      const c = ys.filter(y => V[y] !== orig[y]).reverse();
      return c.length ? `Al guardar: ${c.map(y => V[y] ? `${y} queda en ${Q(V[y])}` : `${y} vuelve a ${lista(quedaria(y).map(t => Q(t.s)))}`).join('; ')}. El salario de hoy y las planillas cerradas no cambian.` : 'Todavía no has cambiado nada.';
    };
    ventana({
      titulo: 'Salario por año · ' + A.nombreDe(e), sub: 'Lo que ganaba cada año, para trabajar planillas de años anteriores. Sin la bonificación incentivo.', ancho: 720,
      cuerpo: `<div class="rh-sa-eds">${ys.map(fila).join('')}</div><p class="rh-sa-res" aria-live="polite">${resumen()}</p>`,
      alAbrir: v => {
        const c = v.cuerpo;
        const ref = y => { const f = c.querySelector(`[data-fila="${y}"]`); f.querySelector('[data-nota]').innerHTML = nota(y); f.querySelector('.rh-sa-acc').innerHTML = boton(y); c.querySelector('.rh-sa-res').textContent = resumen(); };
        c.addEventListener('input', x => { const y = x.target.dataset.y; if (y) { V[y] = num(x.target.value); ref(y); } });
        c.addEventListener('focusout', x => { const y = x.target.dataset && x.target.dataset.y; if (y) x.target.value = V[y] ? mil(V[y]) : ''; });
        c.addEventListener('click', x => {
          const b = x.target.closest('button'); if (!b) return;
          const y = b.dataset.min || b.dataset.uno; if (!y) return;
          if (b.dataset.min) { V[y] = minimo(y).m; c.querySelector(`#sa${y}`).value = mil(V[y]); ref(y); v.sucio = true; }
          else { uno[y] = true; c.querySelector(`[data-fila="${y}"]`).outerHTML = fila(y); }
          c.querySelector(`#sa${y}`).focus({ preventScroll: true });
        });
      },
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', titulo: 'Guarda el salario de los años que cambiaste', accion: async () => {
        const f = {}; ys.filter(y => V[y] !== orig[y]).forEach(y => { f[clave(y)] = V[y] || ''; });
        if (!Object.keys(f).length) return;
        await D.guardar('empleados', { id: e.id, empresa_id: e.empresa_id, ...f });
        aviso('Guardado. Quedó anotado en su historia.', 'exito', 2600);
      } }]
    });
  }

  function desde(v, e) {
    const s = v.cuerpo.querySelector('[name=salario]'); if (!s || !(Number(e.salario) > 0)) return;
    const caja = s.closest('.m-campo'), min = [String(e.fecha_ingreso || '').slice(0, 7), mover(hoyPer(), -12)].concat(Object.keys(e).filter(k => /^salario_\d{4}$/.test(k) && num(e[k])).map(k => `${Number(k.slice(8)) + 1}-01`)).sort().pop();
    const pinta = () => {
      const n = num(s.value), hay = n > 0 && n !== Number(e.salario); let c = v.cuerpo.querySelector('#salDesdeC');
      if (!hay) { if (c) c.remove(); return; }
      if (!c) {
        c = document.createElement('div'); c.className = 'm-campo'; c.id = 'salDesdeC';
        c.innerHTML = `<label for="salDesde">El salario nuevo vale desde</label><input class="m-entrada" id="salDesde" type="month" min="${min}" max="${mover(hoyPer(), 12)}" value="${hoyPer()}" title="Los meses anteriores conservan el salario que tenían"><span class="m-ayuda"></span>`;
        caja.after(c); c.querySelector('input').addEventListener('change', pinta);
      }
      const m = c.querySelector('input').value || hoyPer(); c.querySelector('.m-ayuda').textContent = `Antes de ${mesAnio(m)} sigue con ${Q(salarioEn(e, mover(m, -1)))}.`;
    };
    s.addEventListener('input', pinta);
  }
  function alGuardar(v, e, f) {
    const i = v.cuerpo.querySelector('#salDesde'); if (!i || !(Number(f.salario) > 0) || Number(f.salario) === Number(e.salario)) return {};
    return { _salario_desde: i.value || hoyPer() };
  }
  function deERP(t, ps) {
    const c = (Array.isArray(t.salario_historial) ? t.salario_historial : []).filter(x => x && /^\d{4}-\d{2}$/.test(x.desde || '') && Number(x.antes) > 0 && Number(x.monto) > 0).map(x => ({ desde: x.desde, antes: r2(x.antes), monto: r2(x.monto) }));
    const hoy = r2(t.salario), datosE = {}, partidos = [];
    if (!c.length || !(hoy > 0)) return null;
    const trabajado = m => !ps.length || ps.some(p => p.inicio <= iso(m, diasDelMes(m)) && (!p.fin || p.fin >= iso(m, 1)));
    const delAnio = y => Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`).filter(m => m <= hoyPer() && trabajado(m));
    for (let y = PRIMERO; y <= hoyAnio(); y++) {
      const v = [...new Set(delAnio(y).map(m => K.salarioSegun(c, hoy, m)))];
      if (v.length > 1) partidos.push(y);
      else if (v.length && y < hoyAnio() && v[0] !== hoy) datosE[clave(y)] = v[0];
    }
    if (partidos.length || c.some(x => x.desde > hoyPer())) datosE.salario_tramos = c;
    return { datos: datosE, partidos, sueltos: [], distintos: ya => { const u = { ...ya }; Object.keys(datosE).forEach(k => { if (/^salario_\d{4}$/.test(k) && !num(u[k])) u[k] = datosE[k]; }); return partidos.filter(y => delAnio(y).some(m => salarioEn(u, m) !== K.salarioSegun(c, hoy, m))); }, notas(ya) {
      const n = [], l = Object.keys(datosE).filter(k => /^salario_\d{4}$/.test(k) && !(ya && num(ya[k])));
      if (l.length) n.push(`Salario por año: ${lista(l.map(k => `${k.slice(8)} en ${Q(datosE[k])}`))}`);
      if (this.sueltos.length) n.push(`Su salario cambió dentro de ${lista(this.sueltos.map(String))} en el ERP, pero aquí ya tiene su historia: revísalo en su ficha`);
      else if (partidos.length && !ya) n.push(`Con el cambio de salario de ${lista(partidos.map(String))}`);
      return n;
    } };
  }
  window.RRHHSalarios = { tarjeta, editar, desde, alGuardar, deERP, anios, minimo };
})();
