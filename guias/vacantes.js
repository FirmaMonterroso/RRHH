Guia.registrar('vacantes', ({ btn, chip, chips, fila, tabla, cajita, hoja, campo, botones, ok, ojo, suave, h4, barra, pestanas }) => {
  const filtros = chips([chip('Abiertas · 1', 'on', 'fAbiertas'), chip('Cerradas · 1'), chip('Todas · 2')], 'filtros');
  const tarjeta = (g, t, est, sub, cuentas, donde, nuevos) => `<div data-g="${g}" style="padding:12px;border:1px solid var(--border);border-radius:10px;font-size:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13.5px">${t}</b>${chip(est, est === 'Abierta' ? 'verde' : 'gris')}</div><small>${sub}</small><div style="margin:8px 0;display:flex;gap:10px;flex-wrap:wrap">${cuentas}${nuevos ? chip(nuevos, 'ambar') : ''}</div><small>${donde}</small></div>`;
  const lista = () => `${filtros}<div data-g="tarjetas" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${tarjeta('vacante', 'Se busca ayudante de panadería', 'Abierta', 'Ayudante de panadería · Planta Mixco · 1 plaza · hasta el 20/12/2026', '<span><b>2</b> recibido</span><span><b>1</b> entrevista</span>', 'Publicada en la página pública y en el portal', '2 nuevos')}</div>`;
  const nueva = hoja('Nueva vacante', `<div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="datosVac">${campo('Puesto', 'Ayudante de panadería')}${campo('Título del anuncio', 'Se busca ayudante de panadería')}${campo('Lugar de trabajo', 'Planta Mixco')}${campo('Plazas', '1')}${campo('Recibe solicitudes hasta', '20/12/2026')}${campo('Salario', 'Q 4,100.00 a Q 4,300.00')}</div>
    ${suave('La descripción del puesto se llena sola si el puesto ya tiene una aprobada. Debajo van los requisitos y qué ofrecemos.')}
    <div data-g="donde">${h4('Dónde se publica')}<div class="gv-arch">${cajita(true)}<span>Página pública para postularse (un enlace para Facebook o WhatsApp)</span><span></span></div><div class="gv-arch">${cajita(true)}<span>En el portal de los empleados, para que recomienden a alguien</span><span></span></div></div>`, botones([btn('Cancelar'), btn('Guardar como borrador'), btn('Publicar vacante', 'publicar', true)]));
  const ETAPAS = [['En proceso · 3', 'eProceso'], ['Recibido · 2', 'eRecibido'], ['Entrevista · 1', ''], ['Prueba · 0', ''], ['Oferta · 0', ''], ['Contratado · 0', ''], ['Descartado · 0', '']];
  const CAND = [
    ['Candidato Ejemplo 1', 'Se postuló en la página · 24/11/2026 · con hoja de vida', 'Recibido', 'entrevista', 'personaOcho', true],
    ['Candidato Ejemplo 3', 'Lo recomendó Trabajador Ejemplo 4 · 23/11/2026', 'Recibido', 'entrevista', 'personaDiez', true],
    ['Candidata Ejemplo 2', 'Lo anotó RRHH · 20/11/2026 · ★★★★', 'Entrevista', 'prueba', 'personaNueve', false]
  ];
  const detalle = (paso, etapa) => {
    const cs = CAND.map(c => c.slice());
    if (paso >= 1) { cs[0][2] = 'Entrevista'; cs[0][3] = 'prueba'; cs[0][5] = false; }
    return `${botones([btn('‹ Vacantes', 'volver'), btn('✎ Editar', 'editar'), btn('Compartir', 'compartir'), btn('Más', 'mas'), btn('Anotar candidato', 'anotar', true)], 'acciones')}
    ${pestanas(ETAPAS.map(([t, g], i) => [i === 1 && paso >= 1 ? 'Recibido · 1' : i === 2 && paso >= 1 ? 'Entrevista · 2' : t, g]), etapa || 0, 'etapas')}
    ${tabla(['Candidato', 'Etapa', ''], cs.map(([n, s, e, sig, g, nuevo]) => fila([`<b>${n}</b>${nuevo ? ' ' + chip('Nuevo', 'ambar') : ''}<br><small>${s}</small>`, chip(e, e === 'Recibido' ? 'gris' : 'ambar'), botones([btn('Pasar a ' + sig, g === 'personaOcho' ? 'pasarPersonaOcho' : ''), btn('Ver', g === 'personaNueve' ? 'verPersonaNueve' : '')])], 'f' + g)), 'candidatos')}`;
  };
  const compartir = hoja('Compartir la vacante', `${campo('Enlace para postularse', 'https://…/#/postular/k7m2qv9hx', 'enlace')}${botones([btn('Copiar', 'copiar')])}
    <div class="gv-cifs" style="grid-template-columns:repeat(2,1fr)" data-g="medios">${campo('WhatsApp', 'Para mandar a grupos o contactos')}${campo('Facebook', 'Publica el enlace en la página de la empresa')}${campo('Cartel con QR', 'Para la puerta o la cartelera', 'cartel')}${campo('Ver la página', 'Como la ve el candidato')}</div>`, botones([btn('Cerrar', 'cerrarComp', true)]));
  const ficha = hoja('Candidata Ejemplo 2', `${suave('Se busca ayudante de panadería · Lo anotó RRHH · 20/11/2026')}
    <div class="gv-barra-t" data-g="estrellas"><span>${chip('Entrevista', 'ambar')}</span><span>★★★★☆</span></div>
    ${chips([chip('Recibido'), chip('Entrevista', 'on'), chip('Prueba'), chip('Oferta')], 'moverEtapa')}
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)">${campo('Teléfono', '4211 5566')}${campo('Escolaridad', 'Diversificado')}${campo('Experiencia', 'Pastelería en Antigua')}</div>
    ${h4('Notas')}${tabla(['Nota', 'Quién · cuándo'], [fila(['Trajo su CV a la planta. Entrevista el viernes a las 10:00.', 'RRHH Ejemplo · 20/11/2026'])], 'notas')}`, botones([btn('Cerrar'), btn('Descartar', 'descartar'), btn('Contratar', 'contratar', true)]));
  const contratar = hoja('Contratar a Candidata Ejemplo 2', `${suave('Pasa a empleado con sus datos, el puesto de la vacante y su hoja de vida en el expediente. Lo que falte se completa en su ficha.')}
    <div class="gv-cifs" style="grid-template-columns:repeat(3,1fr)" data-g="datosContrato">${campo('Fecha de ingreso', '10/12/2026')}${campo('Salario mensual', 'Q 4,100.00')}${campo('Tipo de contrato', 'Por tiempo indefinido')}${campo('Fin del contrato', '—')}${campo('Horario', 'Planta de madrugada')}${campo('Puesto', 'Ayudante de panadería')}</div>`, botones([btn('Cancelar'), btn('Contratar', 'confirmarContratar', true)]));
  const sub = 'Publique la vacante, comparta el enlace y siga a cada candidato hasta contratarlo. El contratado pasa a empleado con su ficha llena.';
  const subV = 'Abierta · Ayudante de panadería · Planta Mixco · 1 plaza · Q 4,100.00 a Q 4,300.00';
  return {
    titulo: 'Cómo se trabaja Vacantes', pantalla: { titulo: 'Vacantes', menu: 8 },
    para: 'Las plazas abiertas de la empresa: se publican, se comparte el enlace para postularse y se sigue a cada candidato hasta contratarlo.',
    caps: [
      { k: 'publicar', t: '1 · Publicar una vacante', e0: { arriba: botones([btn('Nueva vacante', 'nueva', true)]), et: sub, h3: 'Vacantes', area: lista() }, tomas: [
        { t: 'Cada vacante sale en su tarjeta: el puesto, las plazas, hasta cuándo recibe y cuántos candidatos hay en cada etapa.', en: 'vacante', ms: 5000 },
        { t: 'Arriba, «Abiertas», «Cerradas» y «Todas».', en: 'filtros' },
        { t: '«Nueva vacante» abre el anuncio.', en: 'nueva', clic: true, luego: { hoja: nueva, hojaAncha: true } },
        { t: 'Se escoge el puesto, el título del anuncio, el lugar, las plazas, hasta cuándo recibe y el salario.', en: 'datosVac', ms: 4800 },
        { t: 'Se marca dónde se publica: la página pública para postularse y el portal de los empleados, para que recomienden a alguien.', en: 'donde', ms: 5000 },
        { t: '«Publicar vacante» la deja abierta y lista para compartir.', en: 'publicar', clic: true, luego: { hoja: null, arriba: botones([btn('Nueva vacante', 'nueva', true)]) + ok('Vacante publicada.') } }
      ] },
      { k: 'compartir', t: '2 · Compartir y recibir', e0: { arriba: '', et: sub, h3: 'Vacantes', area: lista() }, tomas: [
        { t: 'Al tocar la tarjeta se abre la vacante con sus candidatos.', en: 'vacante', clic: true, luego: { et: subV, h3: 'Se busca ayudante de panadería', area: detalle(0) } },
        { t: '«Compartir» da el enlace para Facebook o WhatsApp y un cartel con código QR.', en: 'compartir', clic: true, luego: { hoja: compartir, hojaAncha: false } },
        { t: 'Quien abre el enlace llena su solicitud y sube su hoja de vida. El cartel se pone en la puerta o la cartelera.', en: 'medios', ms: 5000 },
        { t: 'Las solicitudes llegan solas y salen como «Nuevo». A quien trae su CV o llama, se le anota con «Anotar candidato».', en: 'anotar', e: { hoja: null }, ms: 5200 },
        { t: '«Más» pausa o cierra la vacante; los candidatos quedan guardados.', en: 'mas', ms: 4000 }
      ] },
      { k: 'seguir', t: '3 · Seguir y contratar', e0: { arriba: '', et: subV, h3: 'Se busca ayudante de panadería', area: detalle(0) }, tomas: [
        { t: 'Las pestañas separan a los candidatos por etapa: recibido, entrevista, prueba, oferta, contratado y descartado.', en: 'etapas', ms: 4800 },
        { t: '«Pasar a entrevista» lo mueve a la etapa siguiente y lo anota en su historia.', en: 'pasarPersonaOcho', clic: true, luego: { area: detalle(1) } },
        { t: 'El ojo abre al candidato: sus datos, su hoja de vida, la calificación con estrellas y las notas.', en: 'verPersonaNueve', clic: true, luego: { hoja: ficha, hojaAncha: true }, ms: 4800 },
        { t: '«Descartar» pide el motivo y lo saca del proceso sin borrarlo.', en: 'descartar', ms: 4000 },
        { t: '«Contratar» lo pasa a empleado con el puesto de la vacante y su hoja de vida en el expediente.', en: 'contratar', clic: true, luego: { hoja: contratar, hojaAncha: false } },
        { t: 'Se pone la fecha de ingreso, el salario y el contrato. Si se llenaron las plazas, pregunta si se cierra la vacante.', en: 'confirmarContratar', clic: true, luego: { hoja: null, arriba: ok('Candidata Ejemplo 2 ya es empleado (EMP-013). Complete su ficha: NIT, afiliación al IGSS, cuenta y contactos.') }, ms: 5400 }
      ] }
    ],
    pasos: [
      { t: 'Toca <b>«Nueva vacante»</b>: puesto, título del anuncio, plazas, salario y dónde se publica. Luego <b>«Publicar vacante»</b>.', ir: { ruta: '#/e/{eid}/vacantes', foco: '#nuevaVacante' }, irTxt: 'Ir a «Nueva vacante»' },
      { t: 'Arriba, <b>«Abiertas»</b>, <b>«Cerradas»</b> y <b>«Todas»</b>. Toca la tarjeta de la vacante para abrirla.', ir: { ruta: '#/e/{eid}/vacantes', foco: '[data-vvis="abiertas"]' }, irTxt: 'Ir a las vacantes' },
      { t: 'Dentro de la vacante, <b>«Compartir»</b> da el enlace para Facebook o WhatsApp y el cartel con QR.' },
      { t: 'A quien trae su hoja de vida o llama, anótalo con <b>«Anotar candidato»</b>.' },
      { t: 'Mueve a cada candidato con <b>«Pasar a…»</b>; con el ojo ves sus datos, su hoja de vida y sus notas.' },
      { t: '<b>«Contratar»</b> lo pasa a empleado con su ficha llena; <b>«Descartar»</b> lo saca del proceso con su motivo.' }
    ]
  };
});
