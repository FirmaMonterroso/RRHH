(() => {
  const A = window.RRHHApp;
  const { S, D, C, svg, esc, Q, hoyISO, fecha, iniciales, nombreDe, catNombre, aviso, falla, ventana, confirmar, encabezado, btn, luego, ir, sinTildes, puedeTrabajar, txtOp, OP } = A;
  const R = { eid: null, vacantes: [], candidatos: [], vista: 'abiertas', etapa: 'todas', q: '' };
  if (!A.ICO.puntos) A.ICO.puntos = '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>';
  document.addEventListener('click', ev => { document.querySelectorAll('details.rh-mas[open]').forEach(d => { if (!d.contains(ev.target)) d.open = false; }); });
  document.addEventListener('keydown', ev => { if (ev.key !== 'Escape') return; document.querySelectorAll('details.rh-mas[open]').forEach(d => { d.open = false; d.querySelector('summary').focus({ preventScroll: true }); }); });
  const PO = () => window.RRHHPortal, AS = () => window.RRHHAsistente;
  const app = document.getElementById('app');
  const ahora = () => new Date().toISOString();
  const eidURL = () => encodeURIComponent(S.eid);
  const ETAPAS = [['recibido', 'Recibido', 'rh-sin'], ['entrevista', 'Entrevista', 'pendiente'], ['prueba', 'Prueba', 'pendiente'], ['oferta', 'Oferta', 'en-proceso'], ['contratado', 'Contratado', 'aprobado'], ['descartado', 'Descartado', 'error']];
  const ET = Object.fromEntries(ETAPAS.map(([k, t, c]) => [k, { t, c }]));
  const ESTADOS_V = { borrador: ['Borrador', 'rh-sin'], abierta: ['Abierta', 'aprobado'], pausada: ['Pausada', 'pendiente'], cerrada: ['Cerrada', 'rh-sin'] };
  const nombreC = c => `${c.nombres || ''} ${c.apellidos || ''}`.trim() || 'Sin nombre';
  const vacDe = id => R.vacantes.find(v => v.id === id);
  const deVac = id => R.candidatos.filter(c => c.vacante_id === id);
  const token = () => Array.from(crypto.getRandomValues(new Uint8Array(9))).map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const enlacePublico = v => `${location.origin}${location.pathname}#/postular/${v.token}`;
  const parrafos = t => esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>`).join('');
  const origenTxt = c => c.origen === 'web' ? 'Se postuló en la página' : c.origen === 'referido' ? `Lo recomendó ${c.referido_nombre || 'un empleado'}` : 'Lo anotó RRHH';
  const sueldoTxt = v => v.salario_desde && v.salario_hasta ? `${Q(v.salario_desde)} a ${Q(v.salario_hasta)}` : v.salario_desde ? `Desde ${Q(v.salario_desde)}` : '';

  function editarVacante(v0) {
    const v = v0 || { estado: 'abierta', plazas: 1, publica: true, en_portal: true, mostrar_salario: false };
    const puestos = (S.cat.puestos || []).filter(p => p.activo !== false).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const opt = (lista, sel, vacio) => `<option value="">${vacio}</option>` + lista.filter(x => x.activo !== false).map(x => `<option value="${esc(x.id)}" ${x.id === sel ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('');
    const w = ventana({
      titulo: v0 ? 'Editar vacante' : 'Nueva vacante', sub: 'Lo que escriba aquí lo ve el candidato en la página para postularse.', ancho: 820,
      cuerpo: `<div class="rh-form">
        <div class="m-campo"><label for="vaPuesto">Puesto</label><select class="m-entrada" id="vaPuesto" data-buscar data-buscar-cuenta="puesto|puestos">${opt(puestos, v.puesto_id, 'Escoja el puesto')}</select></div>
        <div class="m-campo"><label for="vaTitulo">Título del anuncio</label><input class="m-entrada" id="vaTitulo" value="${esc(v.titulo || '')}" placeholder="Se busca piloto repartidor"></div>
        <div class="m-campo"><label for="vaDep">Departamento</label><select class="m-entrada" id="vaDep" data-buscar data-buscar-cuenta="departamento|departamentos">${opt(S.cat.departamentos || [], v.departamento_id, 'Sin departamento')}</select></div>
        <div class="m-campo"><label for="vaSuc">Lugar de trabajo</label><select class="m-entrada" id="vaSuc" data-buscar data-buscar-cuenta="sucursal|sucursales">${opt(S.cat.sucursales || [], v.sucursal_id, 'Sin sucursal')}</select></div>
        <div class="m-campo"><label for="vaPlazas">Plazas</label><input class="m-entrada" id="vaPlazas" inputmode="numeric" value="${esc(v.plazas || 1)}"></div>
        <div class="m-campo"><label for="vaCierra">Recibe solicitudes hasta</label><input class="m-entrada" type="date" id="vaCierra" value="${esc(v.cierra || '')}"><span class="m-ayuda">Vacío: hasta que la cierre</span></div>
        <div class="m-campo"><label for="vaJornada">Jornada y horario</label><input class="m-entrada" id="vaJornada" value="${esc(v.jornada || '')}" placeholder="Lunes a sábado de 4:00 a 12:00"></div>
        <div class="m-campo"><label for="vaDesde">Salario desde</label><input class="m-entrada" id="vaDesde" inputmode="decimal" value="${esc(v.salario_desde || '')}" placeholder="Q 4,100.00"></div>
        <div class="m-campo"><label for="vaHasta">Salario hasta</label><input class="m-entrada" id="vaHasta" inputmode="decimal" value="${esc(v.salario_hasta || '')}"></div>
        <div class="m-campo"><span class="rh-etiqueta-campo">Salario en el anuncio</span><label class="rh-check"><input type="checkbox" id="vaMostrar" ${v.mostrar_salario ? 'checked' : ''}><span>Mostrar el salario al candidato</span></label></div>
        <div class="m-campo rh-ancho"><label for="vaDesc">Descripción del puesto</label><textarea class="m-entrada" id="vaDesc" rows="7">${esc(v.descripcion || '')}</textarea><span class="m-ayuda" id="vaDescAyuda">**texto** sale en negrita.</span></div>
        <div class="m-campo rh-ancho"><label for="vaReq">Requisitos</label><textarea class="m-entrada" id="vaReq" rows="3" placeholder="Uno por renglón">${esc(v.requisitos || '')}</textarea></div>
        <div class="m-campo rh-ancho"><label for="vaOfr">Qué ofrecemos</label><textarea class="m-entrada" id="vaOfr" rows="3" placeholder="Prestaciones de ley, IGSS, bonificación…">${esc(v.ofrecemos || 'Todas las prestaciones de ley: IGSS, aguinaldo, Bono 14, vacaciones y bonificación incentivo.')}</textarea></div>
        <div class="m-campo rh-ancho"><span class="rh-etiqueta-campo">Dónde se publica</span><label class="rh-check"><input type="checkbox" id="vaPublica" ${v.publica ? 'checked' : ''}><span>Página pública para postularse (un enlace para Facebook o WhatsApp)</span></label><label class="rh-check"><input type="checkbox" id="vaPortal" ${v.en_portal ? 'checked' : ''}><span>En el portal de los empleados, para que recomienden a alguien</span></label></div>
      </div>`,
      botones: [{ txt: 'Cancelar' }].concat(v0 ? [] : [{ txt: 'Guardar como borrador', titulo: 'Queda guardada sin publicar', accion: vv => guardar(vv, 'borrador') }]).concat([{ txt: v0 ? 'Guardar' : 'Publicar vacante', clase: 'm-btn-primario', titulo: v0 ? 'Guarda los cambios' : 'Queda abierta y lista para compartir', accion: vv => guardar(vv, v0 ? v.estado : 'abierta') }])
    });
    const puesto = w.cuerpo.querySelector('#vaPuesto');
    const ayudaDesc = () => {
      const p = puestos.find(x => x.id === puesto.value);
      const ay = w.cuerpo.querySelector('#vaDescAyuda');
      ay.innerHTML = p && p.descripcion ? `Tomada de la descripción aprobada del puesto. **texto** sale en negrita.` : p ? `El puesto no tiene descripción aprobada. <button type="button" class="m-chip-accion" id="vaRedactar" title="El asistente redacta la descripción del puesto; al aprobarla vuelva aquí">${svg('asistente')}Redactarla con el asistente</button>` : '**texto** sale en negrita.';
      const rb = w.cuerpo.querySelector('#vaRedactar'); if (rb && AS()) rb.onclick = () => AS().redactar('puesto', { puesto: p.id });
    };
    puesto.onchange = () => {
      const p = puestos.find(x => x.id === puesto.value);
      if (p) {
        const t = w.cuerpo.querySelector('#vaTitulo'); if (!t.value.trim()) t.value = `Se busca ${p.nombre.toLowerCase()}`;
        const d = w.cuerpo.querySelector('#vaDesc'); if (!d.value.trim() && p.descripcion) d.value = p.descripcion;
        const gente = S.empleados.filter(e => e.puesto_id === p.id && e.estado !== 'baja');
        const dep = w.cuerpo.querySelector('#vaDep'); if (!dep.value && gente[0]) dep.value = gente[0].departamento_id || '';
        const suc = w.cuerpo.querySelector('#vaSuc'); if (!suc.value && gente[0]) suc.value = gente[0].sucursal_id || '';
        const de = w.cuerpo.querySelector('#vaDesde'); if (!de.value && gente.length) de.value = Math.min(...gente.map(e => Number(e.salario) || 0).filter(Boolean)) || '';
      }
      ayudaDesc();
    };
    ayudaDesc();
    async function guardar(vv, estado) {
      const val = id => vv.cuerpo.querySelector('#' + id).value.trim();
      const num = id => val(id).replace(/[Qq,\s]/g, '');
      if (!val('vaPuesto')) { aviso('Escoja el puesto.', 'aviso'); return false; }
      if (!val('vaTitulo')) { aviso('Escriba el título del anuncio.', 'aviso'); return false; }
      if (num('vaDesde') && isNaN(Number(num('vaDesde'))) || num('vaHasta') && isNaN(Number(num('vaHasta')))) { aviso('El salario no es un número.', 'aviso'); return false; }
      const fila = { id: v0 ? v0.id : undefined, empresa_id: S.eid, puesto_id: val('vaPuesto'), titulo: val('vaTitulo'), departamento_id: val('vaDep'), sucursal_id: val('vaSuc'), plazas: Math.max(1, Number(val('vaPlazas')) || 1), cierra: val('vaCierra'), jornada: val('vaJornada'), salario_desde: num('vaDesde') ? Number(num('vaDesde')) : '', salario_hasta: num('vaHasta') ? Number(num('vaHasta')) : '', mostrar_salario: vv.cuerpo.querySelector('#vaMostrar').checked, descripcion: val('vaDesc'), requisitos: val('vaReq'), ofrecemos: val('vaOfr'), publica: vv.cuerpo.querySelector('#vaPublica').checked, en_portal: vv.cuerpo.querySelector('#vaPortal').checked, estado };
      if (!v0) { fila.token = token(); fila.por_nombre = S.yo.nombre; }
      try {
        const g = await D.guardar('vacantes', fila);
        R.vacantes = R.vacantes.filter(x => x.id !== g.id).concat(g);
        aviso(estado === 'borrador' ? 'Vacante guardada como borrador.' : v0 ? 'Vacante guardada.' : 'Vacante publicada. Compártala con el botón «Compartir».', 'exito');
        if (!v0) ir(`#/e/${eidURL()}/vacantes/${encodeURIComponent(g.id)}`); else A.pintar(false);
      } catch (err) { falla(err); return false; }
    }
  }

  function compartir(v) {
    const url = enlacePublico(v);
    const texto = `${v.titulo} en ${S.emp.comercial || S.emp.nombre}. Postúlese aquí: ${url}`;
    const w = ventana({
      titulo: 'Compartir la vacante', sub: esc(v.titulo), ancho: 620,
      cuerpo: `${v.publica ? '' : `<div class="m-tarjeta rh-nota rh-nota-aviso">${svg('aviso')}<span>La página pública está apagada para esta vacante: el enlace no recibe solicitudes. Enciéndala en «Editar».</span></div>`}
        <div class="m-campo"><label for="vaUrl">Enlace para postularse</label><div class="rh-va-url"><input class="m-entrada" id="vaUrl" readonly value="${esc(url)}"><button type="button" class="m-btn m-btn-secundario" id="vaCopiar" title="Copiar el enlace">${svg('documento')}<span>Copiar</span></button></div><span class="m-ayuda">En la demo el enlace solo abre en este navegador. Con la base real (F9) abre en cualquier celular.</span></div>
        <div class="rh-felic-ops">
          <button type="button" class="rh-felic-op" data-comp="whatsapp" title="Abre WhatsApp con el anuncio y el enlace">${svg('telefono')}<span><b>WhatsApp</b><small>Para mandar a grupos o contactos</small></span></button>
          <button type="button" class="rh-felic-op" data-comp="facebook" title="Abre Facebook para publicar el enlace">${svg('personas')}<span><b>Facebook</b><small>Publica el enlace en la página de la empresa</small></span></button>
          <button type="button" class="rh-felic-op" data-comp="cartel" title="Imprime un cartel con el código QR">${svg('imprimir')}<span><b>Cartel con QR</b><small>Para la puerta o la cartelera: lo escanean con el celular</small></span></button>
          <button type="button" class="rh-felic-op" data-comp="abrir" title="Ver la página como la ve el candidato">${svg('ojo')}<span><b>Ver la página</b><small>Como la ve el candidato</small></span></button>
        </div>`,
      botones: [{ txt: 'Cerrar' }]
    });
    w.cuerpo.querySelector('#vaCopiar').onclick = async () => { try { await navigator.clipboard.writeText(url); aviso('Enlace copiado.', 'exito'); } catch (e) { const i = w.cuerpo.querySelector('#vaUrl'); i.select(); aviso('Seleccioné el enlace: cópielo con Ctrl+C o Cmd+C.', 'info'); } };
    w.cuerpo.querySelectorAll('[data-comp]').forEach(b => { b.onclick = async () => {
      const k = b.dataset.comp;
      if (k === 'whatsapp') window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      else if (k === 'facebook') window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener');
      else if (k === 'abrir') window.open(url, '_blank', 'noopener');
      else if (k === 'cartel') {
        try {
          const qr = PO() ? await PO().qrSVG(url) : '';
          window.RRHHDocumentos.imprimirDocs([`<article class="rh-documento rh-hoja-qr"><header class="d-cabeza"><b class="d-emp">${esc(S.emp.comercial || S.emp.nombre)}</b><div class="d-emp-datos"><b>Estamos contratando</b><small>${esc(catNombre('sucursal_id', v.sucursal_id) || S.emp.direccion || '')}</small></div></header><h1 class="d-titulo">${esc(v.titulo)}</h1><div class="rh-qr-img">${qr}</div><div class="d-cuerpo"><p>Abra la cámara de su celular, apunte a este código y llene su solicitud. Puede subir su hoja de vida en PDF o con una foto.</p>${v.mostrar_salario && sueldoTxt(v) ? `<p><b>Salario:</b> ${esc(sueldoTxt(v))}</p>` : ''}</div><footer class="d-pie">${esc(S.emp.nombre)}</footer></article>`]);
        } catch (err) { falla(err); }
      }
    }; });
  }

  function anotarCandidato(v, c0) {
    const c = c0 || {};
    const esc0 = OP.escolaridad || [];
    const w = ventana({
      titulo: c0 ? 'Editar candidato' : 'Anotar candidato', sub: esc(v.titulo), ancho: 760,
      cuerpo: `<div class="rh-form">
        <div class="m-campo"><label for="caNom">Nombres</label><input class="m-entrada" id="caNom" value="${esc(c.nombres || '')}"></div>
        <div class="m-campo"><label for="caApe">Apellidos</label><input class="m-entrada" id="caApe" value="${esc(c.apellidos || '')}"></div>
        <div class="m-campo"><label for="caDpi">DPI</label><input class="m-entrada" id="caDpi" inputmode="numeric" value="${esc(c.dpi || '')}" placeholder="13 números"></div>
        <div class="m-campo"><label for="caTel">Teléfono</label><input class="m-entrada" id="caTel" inputmode="numeric" value="${esc(c.telefono || '')}"></div>
        <div class="m-campo"><label for="caCor">Correo</label><input class="m-entrada" id="caCor" type="email" value="${esc(c.correo || '')}"></div>
        <div class="m-campo"><label for="caNac">Fecha de nacimiento</label><input class="m-entrada" type="date" id="caNac" value="${esc(c.fecha_nacimiento || '')}"></div>
        <div class="m-campo rh-ancho"><label for="caDir">Dirección</label><input class="m-entrada" id="caDir" value="${esc(c.direccion || '')}"></div>
        <div class="m-campo"><label for="caEsc">Escolaridad</label><select class="m-entrada" id="caEsc"><option value="">—</option>${esc0.map(([k, t]) => `<option value="${esc(k)}" ${k === c.escolaridad ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
        <div class="m-campo"><label for="caPre">Pretensión salarial</label><input class="m-entrada" id="caPre" value="${esc(c.pretension || '')}"></div>
        <div class="m-campo rh-ancho"><label for="caExp">Experiencia</label><textarea class="m-entrada" id="caExp" rows="3">${esc(c.experiencia || '')}</textarea></div>
        ${c0 ? '' : `<div class="m-campo rh-ancho"><label for="caCv">Hoja de vida (PDF, Word o foto)</label><input class="m-entrada" type="file" id="caCv" accept=".pdf,.doc,.docx,image/jpeg,image/png"></div>`}
      </div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Guardar', clase: 'm-btn-primario', accion: async vv => {
        const val = id => vv.cuerpo.querySelector('#' + id).value.trim();
        if (!val('caNom') || !val('caApe')) { aviso('Escriba nombres y apellidos.', 'aviso'); return false; }
        if (val('caDpi') && !/^\d{13}$/.test(val('caDpi'))) { aviso('El DPI debe tener 13 números.', 'aviso'); return false; }
        if (val('caDpi') && R.candidatos.some(x => x.id !== c.id && x.vacante_id === v.id && x.dpi === val('caDpi'))) { aviso('Ya hay un candidato con ese DPI en esta vacante.', 'aviso'); return false; }
        try {
          let cv = c.cv_archivo_id || '';
          const f = vv.cuerpo.querySelector('#caCv');
          if (f && f.files[0]) { if (f.files[0].size > 5 * 1024 * 1024) { aviso('El archivo pasa de 5 MB.', 'aviso'); return false; } cv = await D.subirArchivo(S.eid, f.files[0]); }
          const fila = { id: c.id, empresa_id: S.eid, vacante_id: v.id, nombres: val('caNom'), apellidos: val('caApe'), dpi: val('caDpi'), telefono: val('caTel'), correo: val('caCor'), fecha_nacimiento: val('caNac'), direccion: val('caDir'), escolaridad: val('caEsc'), pretension: val('caPre'), experiencia: val('caExp'), cv_archivo_id: cv };
          if (!c0) Object.assign(fila, { origen: 'rrhh', etapa: 'recibido', notas: [], visto: true, anotado_por: S.yo.nombre });
          const g = await D.guardar('candidatos', fila);
          R.candidatos = R.candidatos.filter(x => x.id !== g.id).concat(g);
          A.pintar(false);
          if (c0) verCandidato(g.id);
        } catch (err) { falla(err); return false; }
      } }]
    });
    return w;
  }

  async function moverEtapa(c, etapa, extra) {
    const g = await D.guardar('candidatos', { id: c.id, empresa_id: S.eid, etapa, notas: (c.notas || []).concat({ t: `Pasó a «${ET[etapa].t}»${extra && extra.motivo ? ': ' + extra.motivo : ''}`, por: S.yo.nombre, cuando: ahora(), sistema: true }), ...(extra || {}) });
    R.candidatos = R.candidatos.filter(x => x.id !== g.id).concat(g);
    return g;
  }
  function verCandidato(id) {
    const c = R.candidatos.find(x => x.id === id); if (!c) return;
    const v = vacDe(c.vacante_id) || {};
    if (!c.visto) D.guardar('candidatos', { id: c.id, empresa_id: S.eid, visto: true }).then(g => { R.candidatos = R.candidatos.filter(x => x.id !== g.id).concat(g); }).catch(() => null);
    const dato = (t, x) => x ? `<div><dt>${t}</dt><dd>${esc(x)}</dd></div>` : '';
    const cerrado = c.etapa === 'contratado' || c.etapa === 'descartado';
    const w = ventana({
      titulo: nombreC(c), sub: esc(`${v.titulo || ''} · ${origenTxt(c)} · ${fecha(c.creado)}`), ancho: 820,
      cuerpo: `<div class="rh-va-cab"><span class="m-estado ${ET[c.etapa].c}">${ET[c.etapa].t}</span>
          <span class="rh-va-estrellas" role="radiogroup" aria-label="Calificación">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="rh-va-estrella${(c.calificacion || 0) >= n ? ' llena' : ''}" data-estrella="${n}" title="Calificar con ${n} de 5" aria-label="${n} de 5" aria-pressed="${(c.calificacion || 0) >= n}">${svg('estrella')}</button>`).join('')}</span></div>
        ${cerrado ? '' : `<div class="rh-va-etapas" role="group" aria-label="Mover a etapa">${ETAPAS.filter(([k]) => !['descartado', 'contratado'].includes(k)).map(([k, t]) => `<button type="button" class="m-chip" data-mover="${k}" aria-pressed="${c.etapa === k}" title="Pasar a ${t.toLowerCase()}">${t}</button>`).join('')}</div>`}
        <dl class="rh-datos">${dato('DPI', c.dpi)}${dato('Teléfono', c.telefono)}${dato('Correo', c.correo)}${dato('Nacimiento', c.fecha_nacimiento ? fecha(c.fecha_nacimiento) : '')}${dato('Dirección', c.direccion)}${dato('Escolaridad', c.escolaridad)}${dato('Pretensión salarial', c.pretension)}${c.comentario ? dato('Por qué lo recomiendan', c.comentario) : ''}</dl>
        ${c.experiencia ? `<div class="m-campo"><span class="rh-etiqueta-campo">Experiencia</span><p class="rh-va-texto">${esc(c.experiencia)}</p></div>` : ''}
        <div class="rh-botones">${c.cv_archivo_id ? `<button type="button" class="m-btn m-btn-secundario rh-salida" id="caVerCv" title="Abrir la hoja de vida">${svg('ojo')}<span>Ver hoja de vida</span></button>` : '<span class="m-texto-suave">Sin hoja de vida.</span>'}${c.telefono ? `<button type="button" class="m-btn m-btn-secundario" id="caWa" title="Escribirle por WhatsApp">${svg('telefono')}<span>WhatsApp</span></button>` : ''}<button type="button" class="m-btn m-btn-secundario" id="caEditar" title="Corregir sus datos">${svg('lapiz')}<span>Editar</span></button></div>
        <h3 class="m-seccion-titulo rh-ev-sub">Notas</h3>
        <ul class="rh-va-notas">${(c.notas || []).slice().reverse().map(n => `<li class="${n.sistema ? 'sistema' : ''}"><span>${esc(n.t)}</span><small>${esc(n.por || '')} · ${esc(fecha(n.cuando))}</small></li>`).join('') || '<li class="sistema"><span>Sin notas todavía.</span></li>'}</ul>
        <div class="rh-va-nota-nueva"><label class="rh-oculto" for="caNota">Nota nueva</label><textarea class="m-entrada" id="caNota" rows="2" placeholder="Cómo le fue en la entrevista, qué se acordó…"></textarea><button type="button" class="m-btn m-btn-secundario" id="caNotaMas" title="Agregar la nota">${svg('mas')}<span>Agregar</span></button></div>`,
      botones: [{ txt: 'Cerrar' }].concat(cerrado ? [] : [{ txt: 'Descartar', clase: 'm-btn-secundario', titulo: 'No sigue en el proceso', accion: () => { descartar(c); } }, { txt: 'Contratar', clase: 'm-btn-primario', titulo: 'Pasa a empleado con su ficha ya llena', accion: () => { contratar(c); } }])
    });
    const re = () => { w.cerrar(); A.pintar(false); verCandidato(c.id); };
    w.cuerpo.querySelectorAll('[data-mover]').forEach(b => { b.onclick = async () => { if (b.dataset.mover === c.etapa) return; try { await moverEtapa(c, b.dataset.mover); re(); } catch (err) { falla(err); } }; });
    w.cuerpo.querySelectorAll('[data-estrella]').forEach(b => { b.onclick = async () => { const n = Number(b.dataset.estrella); try { const g = await D.guardar('candidatos', { id: c.id, empresa_id: S.eid, calificacion: c.calificacion === n ? 0 : n }); R.candidatos = R.candidatos.filter(x => x.id !== g.id).concat(g); re(); } catch (err) { falla(err); } }; });
    const cv = w.cuerpo.querySelector('#caVerCv'); if (cv) cv.onclick = async () => { try { const a = await D.verArchivo(c.cv_archivo_id); if (!a) { aviso('No se encontró el archivo.', 'aviso'); return; } window.open(a.url, '_blank', 'noopener'); } catch (err) { falla(err); } };
    const wa = w.cuerpo.querySelector('#caWa'); if (wa) wa.onclick = () => { const t = String(c.telefono).replace(/\D/g, ''); window.open('https://wa.me/' + (t.length === 8 ? '502' + t : t) + '?text=' + encodeURIComponent(`Buen día, ${c.nombres.split(' ')[0]}. Le escribimos de ${S.emp.comercial || S.emp.nombre} por su solicitud para ${v.titulo || 'la vacante'}.`), '_blank', 'noopener'); };
    w.cuerpo.querySelector('#caEditar').onclick = () => { w.cerrar(); anotarCandidato(v, c); };
    w.cuerpo.querySelector('#caNotaMas').onclick = async () => { const t = w.cuerpo.querySelector('#caNota').value.trim(); if (!t) return; try { const g = await D.guardar('candidatos', { id: c.id, empresa_id: S.eid, notas: (c.notas || []).concat({ t, por: S.yo.nombre, cuando: ahora() }) }); R.candidatos = R.candidatos.filter(x => x.id !== g.id).concat(g); re(); } catch (err) { falla(err); } };
  }
  function descartar(c) {
    ventana({ titulo: 'Descartar a ' + nombreC(c), sub: 'Deja de estar en el proceso. Queda guardado por si se necesita después.', ancho: 520, cuerpo: `<div class="m-campo"><label for="caMot">Motivo</label><textarea class="m-entrada" id="caMot" rows="3" placeholder="No tiene licencia del tipo que pide el puesto."></textarea></div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Descartar', clase: 'm-btn-peligro', accion: async vv => { const m = vv.cuerpo.querySelector('#caMot').value.trim(); if (!m) { aviso('Escriba el motivo.', 'aviso'); return false; } try { await moverEtapa(c, 'descartado', { motivo: m, motivo_descarte: m }); A.pintar(false); } catch (err) { falla(err); return false; } } }] });
  }
  function contratar(c) {
    const v = vacDe(c.vacante_id) || {};
    if (c.dpi && S.empleados.some(e => e.dpi === c.dpi)) { aviso(`Ya hay un empleado con el DPI ${esc(c.dpi)} en esta empresa.`, 'aviso', 7000); return; }
    const hor = (S.cat.horarios || []).filter(h => h.activo !== false);
    ventana({
      titulo: 'Contratar a ' + nombreC(c), sub: 'Pasa a empleado con sus datos, el puesto de la vacante y su hoja de vida en el expediente. Lo que falte se completa en su ficha.', ancho: 640,
      cuerpo: `<div class="rh-form">
        <div class="m-campo"><label for="coIng">Fecha de ingreso</label><input class="m-entrada" type="date" id="coIng" value="${hoyISO()}"></div>
        <div class="m-campo"><label for="coSal">Salario mensual</label><input class="m-entrada" id="coSal" inputmode="decimal" value="${esc(v.salario_desde || '')}"></div>
        <div class="m-campo"><label for="coTipo">Tipo de contrato</label><select class="m-entrada" id="coTipo">${(OP.tipo_contrato || []).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select></div>
        <div class="m-campo"><label for="coFin">Fin del contrato</label><input class="m-entrada" type="date" id="coFin"><span class="m-ayuda">Solo si es a plazo fijo o por obra</span></div>
        <div class="m-campo"><label for="coHor">Horario</label><select class="m-entrada" id="coHor" data-buscar data-buscar-cuenta="horario|horarios"><option value="">—</option>${hor.map(h => `<option value="${esc(h.id)}">${esc(h.nombre)}</option>`).join('')}</select></div>
        <div class="m-campo"><label for="coPue">Puesto</label><input class="m-entrada" id="coPue" value="${esc(catNombre('puesto_id', v.puesto_id) || '')}" disabled></div>
      </div>`,
      botones: [{ txt: 'Cancelar' }, { txt: 'Contratar', clase: 'm-btn-primario', titulo: 'Crea su ficha de empleado', accion: async vv => {
        const val = id => vv.cuerpo.querySelector('#' + id).value.trim();
        const sal = val('coSal').replace(/[Qq,\s]/g, '');
        if (!val('coIng')) { aviso('Escriba la fecha de ingreso.', 'aviso'); return false; }
        if (sal && isNaN(Number(sal))) { aviso('El salario no es un número.', 'aviso'); return false; }
        if ((val('coTipo') === 'plazo_fijo' || val('coTipo') === 'obra') && !val('coFin')) { aviso('Falta la fecha de fin del contrato.', 'aviso'); return false; }
        try {
          const emp = await D.guardar('empleados', { empresa_id: S.eid, nombres: c.nombres, apellidos: c.apellidos, dpi: c.dpi || '', telefono: c.telefono || '', correo: c.correo || '', fecha_nacimiento: c.fecha_nacimiento || '', direccion: c.direccion || '', escolaridad: c.escolaridad || '', fecha_ingreso: val('coIng'), salario: sal ? Number(sal) : '', bonificacion: 250, tipo_contrato: val('coTipo'), fecha_fin_contrato: val('coFin'), horario_id: val('coHor'), puesto_id: v.puesto_id || '', departamento_id: v.departamento_id || '', sucursal_id: v.sucursal_id || '', estado: 'activo', cotiza_igss: true, nacionalidad: 'Guatemalteca', dia_descanso: '0', jornada: 'diurna', forma_pago: 'deposito', candidato_id: c.id });
          if (c.cv_archivo_id) await D.guardar('empleado_documentos', { empresa_id: S.eid, empleado_id: emp.id, tipo: 'Otro', nombre: `Hoja de vida de ${nombreC(c)}`, archivo_id: c.cv_archivo_id, vence: '', subido_por: S.yo.id, subido: ahora() });
          await moverEtapa(c, 'contratado', { empleado_id: emp.id });
          const contratados = deVac(v.id).filter(x => x.etapa === 'contratado').length;
          aviso(`${esc(nombreC(c))} ya es empleado (${esc(emp.codigo || '')}). Complete su ficha: NIT, afiliación al IGSS, cuenta y contactos.`, 'exito', 8000);
          if (v.estado === 'abierta' && contratados >= (Number(v.plazas) || 1) && await confirmar(`${(Number(v.plazas) || 1) === 1 ? 'Ya se llenó la plaza' : `Ya se llenaron las ${v.plazas} plazas`} de «${esc(v.titulo)}». ¿La cierra? Deja de recibir solicitudes.`, { si: 'Cerrar vacante', titulo: 'Vacante llena' })) {
            const g = await D.guardar('vacantes', { id: v.id, empresa_id: S.eid, estado: 'cerrada', cerrada_cuando: ahora() }); R.vacantes = R.vacantes.filter(x => x.id !== g.id).concat(g);
          }
          ir(`#/e/${eidURL()}/empleado/${encodeURIComponent(emp.id)}`);
        } catch (err) { falla(err); return false; }
      } }]
    });
  }

  function pantallaVacantes(p) {
    const vid = p[3];
    if (vid) { const v = vacDe(vid); return v ? pantallaVacante(v) : A.encabezado(esc(S.emp.nombre), 'Vacante', 'Esa vacante ya no está.'); }
    const FIL = { abiertas: ['Abiertas', v => v.estado === 'abierta' || v.estado === 'pausada' || v.estado === 'borrador'], cerradas: ['Cerradas', v => v.estado === 'cerrada'], todas: ['Todas', () => true] };
    const lista = R.vacantes.filter(FIL[R.vista][1]).sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
    luego(() => {
      const n = document.getElementById('nuevaVacante'); if (n) n.onclick = () => editarVacante();
      document.querySelectorAll('[data-vvis]').forEach(b => { b.onclick = () => { R.vista = b.dataset.vvis; A.pintar(false); }; });
      document.querySelectorAll('[data-vac]').forEach(b => { b.onclick = () => { R.etapa = 'todas'; R.q = ''; ir(`#/e/${eidURL()}/vacantes/${encodeURIComponent(b.dataset.vac)}`); }; });
    });
    const cab = encabezado(esc(S.emp.nombre), 'Vacantes', 'Publique la vacante, comparta el enlace y siga a cada candidato hasta contratarlo. El contratado pasa a empleado con su ficha llena.', btn('nuevaVacante', 'Nueva vacante', 'mas', 'm-btn-primario', 'Abrir una vacante nueva'));
    const chips = `<div class="m-tarjeta rh-barra-planilla"><div class="rh-chips" role="group" aria-label="Vacantes">${Object.entries(FIL).map(([k, [t, fn]]) => `<button type="button" class="m-chip" data-vvis="${k}" aria-pressed="${R.vista === k}" title="Ver ${t.toLowerCase()}">${t} <span class="m-cuenta">${R.vacantes.filter(fn).length}</span></button>`).join('')}</div></div>`;
    if (!R.vacantes.length) return cab + `<div class="m-tarjeta m-vacio"><span class="m-logo" aria-hidden="true"></span><b>Todavía no hay vacantes</b><span>Abra una: escoja el puesto y se llena con su descripción aprobada.</span>${btn('nuevaVacante', 'Nueva vacante', 'mas', 'm-btn-primario')}</div>`;
    const tarjeta = v => {
      const cs = deVac(v.id), st = ESTADOS_V[v.estado] || ESTADOS_V.abierta;
      const nuevos = cs.filter(c => !c.visto && c.etapa === 'recibido').length;
      return `<button type="button" class="m-tarjeta rh-va-tarjeta" data-vac="${esc(v.id)}" title="Abrir ${esc(v.titulo)}">
        <span class="rh-va-tit"><b>${esc(v.titulo)}</b><span class="m-estado ${st[1]}">${st[0]}</span></span>
        <small>${esc(catNombre('puesto_id', v.puesto_id) || '')}${v.sucursal_id ? ' · ' + esc(catNombre('sucursal_id', v.sucursal_id)) : ''} · ${v.plazas || 1} ${Number(v.plazas) === 1 ? 'plaza' : 'plazas'}${v.cierra ? ' · hasta el ' + esc(fecha(v.cierra)) : ''}</small>
        <span class="rh-va-cuentas">${ETAPAS.map(([k, t]) => { const n = cs.filter(c => c.etapa === k).length; return n ? `<span><b class="m-cifra">${n}</b> ${t.toLowerCase()}</span>` : ''; }).join('') || '<span>Sin candidatos todavía</span>'}${nuevos ? `<span class="m-estado pendiente">${nuevos} ${nuevos === 1 ? 'nuevo' : 'nuevos'}</span>` : ''}</span>
        <span class="rh-va-donde">${v.publica && v.en_portal ? 'Publicada en la página pública y en el portal' : v.publica ? 'Publicada en la página pública' : v.en_portal ? 'Publicada en el portal de los empleados' : 'Sin publicar: solo se anotan candidatos a mano'}</span>
      </button>`;
    };
    return cab + chips + (lista.length ? `<div class="rh-va-rejilla">${lista.map(tarjeta).join('')}</div>` : '<div class="m-tarjeta"><p class="m-texto-suave">Nada en este filtro.</p></div>');
  }

  function pantallaVacante(v) {
    const cs = deVac(v.id);
    const q = sinTildes(R.q);
    const enProceso = c => c.etapa !== 'descartado' && c.etapa !== 'contratado';
    const lista = cs.filter(c => R.etapa === 'todas' ? enProceso(c) : c.etapa === R.etapa).filter(c => !q || sinTildes(nombreC(c) + ' ' + (c.telefono || '') + ' ' + (c.correo || '')).includes(q)).sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
    const st = ESTADOS_V[v.estado] || ESTADOS_V.abierta;
    luego(() => {
      document.getElementById('vaVolver').onclick = () => ir(`#/e/${eidURL()}/vacantes`);
      document.getElementById('vaEditar').onclick = () => editarVacante(v);
      document.getElementById('vaCompartir').onclick = () => compartir(v);
      const an = document.getElementById('vaAnotar'); if (an) an.onclick = () => anotarCandidato(v);
      document.querySelectorAll('[data-vaestado]').forEach(b => { b.onclick = async () => { const e = b.dataset.vaestado; if (e === 'cerrada' && !(await confirmar(`«${esc(v.titulo)}» deja de recibir solicitudes. Los candidatos quedan guardados.`, { si: 'Cerrar vacante', titulo: 'Cerrar vacante' }))) return; try { const g = await D.guardar('vacantes', { id: v.id, empresa_id: S.eid, estado: e }); R.vacantes = R.vacantes.filter(x => x.id !== g.id).concat(g); A.pintar(false); } catch (err) { falla(err); } }; });
      document.querySelectorAll('[data-vetapa]').forEach(b => { b.onclick = () => { R.etapa = b.dataset.vetapa; A.pintar(false); }; });
      const bq = document.getElementById('buscarCand'); if (bq) bq.oninput = () => { R.q = bq.value; const pos = bq.selectionStart; A.pintar(false).then(() => { const x = document.getElementById('buscarCand'); if (x) { x.focus({ preventScroll: true }); x.setSelectionRange(pos, pos); } }); };
      document.querySelectorAll('[data-vercand]').forEach(b => { b.onclick = () => verCandidato(b.dataset.vercand); });
      document.querySelectorAll('[data-sigue]').forEach(b => { b.onclick = async () => { const c = R.candidatos.find(x => x.id === b.dataset.sigue); if (!c) return; try { await moverEtapa(c, b.dataset.a); A.pintar(false); } catch (err) { falla(err); } }; });
    });
    const est = v.estado === 'abierta' ? `<details class="rh-mas"><summary class="m-btn m-btn-secundario" title="Pausar o cerrar la vacante">${svg('puntos')}<span>Más</span></summary><div class="rh-mas-menu">${btn('pausa', 'Pausar', 'reloj', 'm-btn-secundario', 'Deja de recibir solicitudes por un tiempo', 'data-vaestado="pausada"') + btn('cierra', 'Cerrar', 'candado', 'm-btn-secundario', 'Ya no recibe solicitudes', 'data-vaestado="cerrada"')}</div></details>` : btn('abre', v.estado === 'borrador' ? 'Publicar' : 'Volver a abrir', 'abierto', 'm-btn-secundario', 'Vuelve a recibir solicitudes', 'data-vaestado="abierta"');
    const cab = `<div class="rh-cabeza"><div class="rh-cabeza-txt"><button type="button" class="m-chip-accion rh-va-volver" id="vaVolver" title="Volver a la lista de vacantes">${svg('atras')}Vacantes</button><div class="rh-titulo-fila"><h1 class="m-titulo-pantalla">${esc(v.titulo)}</h1>${A.recargarBtn('esta vacante')}</div><p class="m-texto-suave"><span class="m-estado ${st[1]}">${st[0]}</span> ${esc(catNombre('puesto_id', v.puesto_id) || '')}${v.sucursal_id ? ' · ' + esc(catNombre('sucursal_id', v.sucursal_id)) : ''} · ${v.plazas || 1} ${Number(v.plazas) === 1 ? 'plaza' : 'plazas'}${sueldoTxt(v) ? ' · ' + esc(sueldoTxt(v)) : ''}</p></div>
      <div class="rh-botones">${btn('vaEditar', 'Editar', 'lapiz')}${btn('vaCompartir', 'Compartir', 'subir', 'm-btn-secundario rh-salida', 'Enlace para Facebook o WhatsApp y cartel con QR')}${est}${v.estado !== 'cerrada' ? btn('vaAnotar', 'Anotar candidato', 'mas', 'm-btn-primario', 'Anotar a alguien que trajo su CV o llamó') : ''}</div></div>`;
    const chips = `<nav class="rh-area rh-area-local" aria-label="Etapa"><span class="rh-area-tabs">${[['todas', 'En proceso']].concat(ETAPAS.map(([k, t]) => [k, t])).map(([k, t]) => { const n = k === 'todas' ? cs.filter(enProceso).length : cs.filter(c => c.etapa === k).length; return `<button type="button" class="rh-area-tab${n ? '' : ' rh-cero'}" data-vetapa="${k}" ${R.etapa === k ? 'aria-current="true"' : ''} title="${R.etapa === k ? 'Estás en ' : 'Ver '}${t.toLowerCase()}">${t}<span class="rh-chip-n">${n}</span></button>`; }).join('')}</span></nav>`;
    const sig = { recibido: 'entrevista', entrevista: 'prueba', prueba: 'oferta' };
    const fila = c => `<li${!c.visto && c.etapa === 'recibido' ? ' class="rh-va-nuevo"' : ''}><button type="button" class="rh-fila-btn" data-vercand="${esc(c.id)}" title="Ver a ${esc(nombreC(c))}"><span class="m-avatar rh-avatar">${esc(iniciales(nombreC(c)))}</span><span class="rh-fila-txt"><b>${esc(nombreC(c))}${!c.visto && c.etapa === 'recibido' ? ' <span class="m-estado pendiente">Nuevo</span>' : ''}</b><small>${esc(origenTxt(c))} · ${esc(fecha(c.creado))}${c.calificacion ? ' · ' + '★'.repeat(c.calificacion) : ''}${c.cv_archivo_id ? ' · con hoja de vida' : ''}</small></span></button>
      <span class="rh-ev-der"><span class="m-estado ${ET[c.etapa].c}">${ET[c.etapa].t}</span><span class="rh-botones rh-botones-fila">${sig[c.etapa] ? `<button type="button" class="m-chip-accion" data-sigue="${esc(c.id)}" data-a="${sig[c.etapa]}" title="Pasar a ${esc(nombreC(c))} a ${ET[sig[c.etapa]].t.toLowerCase()}">${svg('derecha')}Pasar a ${ET[sig[c.etapa]].t.toLowerCase()}</button>` : ''}<button type="button" class="m-icono-btn" data-vercand="${esc(c.id)}" title="Ver sus datos, su hoja de vida y las notas" aria-label="Ver">${svg('ojo')}</button></span></span></li>`;
    return cab + chips + `<div class="m-tarjeta rh-lista">${cs.length > 10 ? `<div class="rh-buscador">${svg('buscar')}<input class="m-entrada" id="buscarCand" type="search" placeholder="Buscar por nombre, teléfono o correo" value="${esc(R.q)}" aria-label="Buscar candidatos"></div>` : ''}
      ${lista.length ? `<ul class="rh-filas rh-ev-lista rh-va-fija">${lista.map(fila).join('')}</ul>` : `<p class="m-texto-suave">${cs.length ? 'Nadie en esta etapa.' : 'Todavía no hay candidatos. Comparta el enlace o anote a alguien.'}</p>`}</div>`;
  }

  async function postular(p) {
    const tk = decodeURIComponent(p[1] || '');
    const v = tk ? await D.vacantePublica(tk) : null;
    document.title = v ? `${v.titulo} · ${v.empresa}` : 'Vacante';
    const marco = cuerpo => { app.innerHTML = `<div class="rh-pub"><header class="rh-pub-cab">${v && v.logo ? `<img src="${esc(v.logo)}" alt="${esc(v.empresa)}">` : `<b>${esc(v ? v.empresa : C.nombre)}</b>`}</header><main class="rh-pub-cuerpo">${cuerpo}</main><footer class="rh-pub-pie">${v ? esc(v.empresa_razon) + ' · ' : ''}Con ${esc(C.nombre)}</footer></div>`; };
    if (!v) { marco('<section class="m-tarjeta rh-pub-tarjeta"><h1>No encontramos esta vacante</h1><p>Revise el enlace o pídalo otra vez a la empresa.</p></section>'); return; }
    if (!v.abierta) { marco(`<section class="m-tarjeta rh-pub-tarjeta"><small class="rh-pub-eti">${esc(v.empresa)}</small><h1>${esc(v.titulo)}</h1><p>Esta vacante ya no recibe solicitudes. Gracias por su interés.</p></section>`); return; }
    const lineas = t => String(t || '').split('\n').map(x => x.trim().replace(/^[-•*]\s*/, '')).filter(Boolean);
    const campo = (id, l, html, ancho) => `<div class="m-campo${ancho ? ' rh-ancho' : ''}"><label for="${id}">${l}</label>${html}</div>`;
    marco(`<section class="m-tarjeta rh-pub-tarjeta">
        <small class="rh-pub-eti">${esc(v.empresa)} está contratando</small>
        <h1>${esc(v.titulo)}</h1>
        <ul class="rh-pub-datos">${v.puesto ? `<li><span>Puesto</span><b>${esc(v.puesto)}</b></li>` : ''}${v.sucursal ? `<li><span>Lugar</span><b>${esc(v.sucursal)}</b></li>` : ''}${v.jornada ? `<li><span>Horario</span><b>${esc(v.jornada)}</b></li>` : ''}${v.salario_desde ? `<li><span>Salario</span><b>${esc(v.salario_hasta ? `${Q(v.salario_desde)} a ${Q(v.salario_hasta)}` : 'Desde ' + Q(v.salario_desde))}</b></li>` : ''}${v.cierra ? `<li><span>Recibimos hasta</span><b>${esc(fecha(v.cierra))}</b></li>` : ''}</ul>
        ${v.descripcion ? `<div class="rh-pub-texto">${parrafos(v.descripcion)}</div>` : ''}
        ${v.requisitos ? `<h2>Requisitos</h2><ul class="rh-pub-lista">${lineas(v.requisitos).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${v.ofrecemos ? `<h2>Le ofrecemos</h2><div class="rh-pub-texto">${parrafos(v.ofrecemos)}</div>` : ''}
      </section>
      <form class="m-tarjeta rh-pub-tarjeta" id="pubForm" novalidate>
        <h2>Envíe su solicitud</h2>
        <div class="rh-form">
          ${campo('puNom', 'Nombres', '<input class="m-entrada" id="puNom" autocomplete="given-name" required>')}
          ${campo('puApe', 'Apellidos', '<input class="m-entrada" id="puApe" autocomplete="family-name" required>')}
          ${campo('puTel', 'Teléfono', '<input class="m-entrada" id="puTel" inputmode="numeric" autocomplete="tel">')}
          ${campo('puCor', 'Correo', '<input class="m-entrada" id="puCor" type="email" autocomplete="email">')}
          ${campo('puDpi', 'DPI', '<input class="m-entrada" id="puDpi" inputmode="numeric" placeholder="13 números">')}
          ${campo('puNac', 'Fecha de nacimiento', '<input class="m-entrada" id="puNac" type="date">')}
          ${campo('puDir', 'Dirección', '<input class="m-entrada" id="puDir" autocomplete="street-address">', true)}
          ${campo('puEsc', 'Escolaridad', `<select class="m-entrada" id="puEsc"><option value="">—</option>${(OP.escolaridad || []).map(([k, t]) => `<option value="${esc(k)}">${esc(t)}</option>`).join('')}</select>`)}
          ${campo('puPre', 'Pretensión salarial', '<input class="m-entrada" id="puPre" placeholder="Opcional">')}
          ${campo('puExp', 'Su experiencia', '<textarea class="m-entrada" id="puExp" rows="4" placeholder="Dónde ha trabajado, cuánto tiempo y qué hacía"></textarea>', true)}
          ${campo('puCv', 'Hoja de vida (PDF, Word o foto, hasta 5 MB)', '<input class="m-entrada" id="puCv" type="file" accept=".pdf,.doc,.docx,image/jpeg,image/png">', true)}
        </div>
        <label class="rh-check"><input type="checkbox" id="puOk"><span>Autorizo a ${esc(v.empresa)} a guardar mis datos para este proceso de contratación.</span></label>
        <button type="submit" class="m-btn m-btn-primario rh-pub-enviar" title="Mandar su solicitud">${svg('enviar')}<span>Enviar solicitud</span></button>
        <p class="m-ayuda">Necesitamos un teléfono o un correo para contactarle.</p>
      </form>`);
    const f = document.getElementById('pubForm');
    f.onsubmit = async ev => {
      ev.preventDefault();
      const b = f.querySelector('button[type=submit]'); if (b.disabled) return;
      const val = id => f.querySelector('#' + id).value.trim();
      if (!f.querySelector('#puOk').checked) { aviso('Marque la autorización para guardar sus datos.', 'aviso'); return; }
      b.disabled = true;
      try {
        await D.postular(tk, { nombres: val('puNom'), apellidos: val('puApe'), telefono: val('puTel'), correo: val('puCor'), dpi: val('puDpi'), fecha_nacimiento: val('puNac'), direccion: val('puDir'), escolaridad: val('puEsc'), pretension: val('puPre'), experiencia: val('puExp') }, f.querySelector('#puCv').files[0] || null);
        marco(`<section class="m-tarjeta rh-pub-tarjeta rh-pub-gracias"><span class="rh-pub-ok" aria-hidden="true">${svg('alta')}</span><h1>¡Gracias, ${esc(val('puNom').split(' ')[0])}!</h1><p>Recibimos su solicitud para <b>${esc(v.titulo)}</b>. Si su perfil encaja, ${esc(v.empresa)} le contactará.</p></section>`);
        window.scrollTo(0, 0);
      } catch (err) { aviso(esc(err.message), 'aviso', 6500); b.disabled = false; }
    };
  }

  function portalCard(X) {
    const vs = X.vacantes || [];
    if (!vs.length) return '';
    return `<section class="m-tarjeta rh-pt-tarjeta"><small class="rh-pt-eti">${svg('personas')}Vacantes en ${esc(X.emp.comercial || X.emp.nombre)}</small>
      <ul class="rh-pt-lista">${vs.map(v => `<li><span><b>${esc(v.titulo)}</b><small>${esc(catNombre('sucursal_id', v.sucursal_id) || catNombre('puesto_id', v.puesto_id) || '')}</small></span><button type="button" class="m-chip-accion" data-recomendar="${esc(v.id)}" title="Recomendar a alguien para ${esc(v.titulo)}">Recomendar</button></li>`).join('')}</ul>
      ${(X.referidos || []).length ? `<small class="rh-pt-eti">Mis recomendados</small><ul class="rh-pt-lista">${X.referidos.map(c => `<li><span><b>${esc(nombreC(c))}</b><small>${esc((vs.find(v => v.id === c.vacante_id) || {}).titulo || 'Vacante cerrada')}</small></span><span class="m-estado ${c.etapa === 'Contratado' ? 'aprobado' : c.etapa === 'No siguió' ? 'rh-sin' : 'pendiente'}">${esc(c.etapa)}</span></li>`).join('')}</ul>` : ''}
    </section>`;
  }
  function portalEnlazar(X) {
    document.querySelectorAll('[data-recomendar]').forEach(b => { b.onclick = () => {
      const v = (X.vacantes || []).find(x => x.id === b.dataset.recomendar); if (!v) return;
      ventana({ titulo: 'Recomendar a alguien', sub: esc(v.titulo), ancho: 560,
        cuerpo: `${v.descripcion ? `<div class="rh-pub-texto rh-pt-vac">${parrafos(v.descripcion.length > 700 ? v.descripcion.slice(0, 700) + '…' : v.descripcion)}</div>` : ''}<div class="rh-form">
          <div class="m-campo"><label for="reNom">Nombres</label><input class="m-entrada" id="reNom"></div>
          <div class="m-campo"><label for="reApe">Apellidos</label><input class="m-entrada" id="reApe"></div>
          <div class="m-campo"><label for="reTel">Teléfono</label><input class="m-entrada" id="reTel" inputmode="numeric"></div>
          <div class="m-campo"><label for="reCor">Correo</label><input class="m-entrada" id="reCor" type="email"></div>
          <div class="m-campo rh-ancho"><label for="reCom">¿Por qué lo recomienda?</label><textarea class="m-entrada" id="reCom" rows="3"></textarea></div></div>
          <p class="m-ayuda">RRHH le contacta. Usted ve aquí si sigue en proceso.</p>`,
        botones: [{ txt: 'Cancelar' }, { txt: 'Recomendar', clase: 'm-btn-primario', accion: async vv => {
          const val = id => vv.cuerpo.querySelector('#' + id).value.trim();
          try { await D.guardar('candidatos', { empresa_id: X.emp.id, vacante_id: v.id, nombres: val('reNom'), apellidos: val('reApe'), telefono: val('reTel'), correo: val('reCor'), comentario: val('reCom') }); aviso('Gracias: su recomendación le llegó a RRHH.', 'exito'); if (PO() && PO().recargar) await PO().recargar(); } catch (err) { aviso(esc(err.message), 'aviso'); return false; }
        } }]
      });
    }; });
  }

  function colaRec() {
    if (!puedeTrabajar()) return [];
    const n = R.candidatos.filter(c => !c.visto && c.etapa === 'recibido').length;
    return n ? [{ n, txt: n === 1 ? 'Candidato nuevo por ver' : 'Candidatos nuevos por ver', ir: 'vacantes', ico: 'personas' }] : [];
  }

  A.EXT.postular = postular;
  A.EXT.cargar.push(async eid => {
    if (R.eid !== eid) { R.eid = eid; R.vista = 'abiertas'; R.etapa = 'todas'; R.q = ''; }
    if (!puedeTrabajar()) { R.vacantes = []; R.candidatos = []; return; }
    const [v, c] = await Promise.all([D.listar('vacantes', { empresa_id: eid }).catch(() => []), D.listar('candidatos', { empresa_id: eid }).catch(() => [])]);
    R.vacantes = v; R.candidatos = c;
  });
  A.EXT.portalCargar.push(async (eid, X) => { const [v, c] = await Promise.all([D.listar('vacantes', { empresa_id: eid }).catch(() => []), D.listar('candidatos', { empresa_id: eid }).catch(() => [])]); X.vacantes = v; X.referidos = c; });
  A.EXT.portalInicio.push({ html: portalCard, enlazar: portalEnlazar });
  A.EXT.cola.push(colaRec);
  A.EXT.menu.push({ sec: 'vacantes', ico: 'personas', txt: 'Vacantes', grupo: 'Desempeño y contratación', puede: puedeTrabajar, cuenta: () => { const n = R.candidatos.filter(c => !c.visto && c.etapa === 'recibido').length; return n || null; } });
  A.EXT.pantallas.vacantes = { puede: puedeTrabajar, pintar: async p => pantallaVacantes(p) };
  window.RRHHReclutamiento = { R, ETAPAS };
})();
