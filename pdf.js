(function () {
  'use strict';
  const A = window.RRHHApp;
  const { S, D, esc, Q, aviso, falla, ventana } = A;
  const VINO = [122, 46, 59], VINO_OSC = [62, 18, 28], LATON = [176, 141, 87], LATON_TXT = [128, 96, 47], TEXTO = [42, 26, 29], SUAVE = [107, 85, 88], LINEA = [226, 214, 196], MARFIL = [247, 242, 234], TINTE = [242, 232, 230];
  const FUENTES = [
    ['cormorant-garamond-latin-600-normal', 'Cormorant', 'normal'],
    ['cormorant-garamond-latin-700-normal', 'Cormorant', 'bold'],
    ['ibm-plex-sans-latin-400-normal', 'Plex', 'normal'],
    ['ibm-plex-sans-latin-600-normal', 'Plex', 'bold'],
    ['ibm-plex-mono-latin-400-normal', 'PlexMono', 'normal'],
    ['ibm-plex-mono-latin-500-normal', 'PlexMono', 'bold']
  ];
  let listo = null;

  const script = src => new Promise((ok, mal) => {
    if (document.querySelector(`script[data-lib="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src; s.dataset.lib = src;
    s.onload = () => ok();
    s.onerror = () => { s.remove(); mal(new Error('No se pudo abrir ' + src + '. Revise la conexión y vuelva a intentar.')); };
    document.head.appendChild(s);
  });
  function base64(buf) {
    const b = new Uint8Array(buf); let t = '';
    for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(t);
  }
  function cargar() {
    if (listo) return listo;
    listo = (async () => {
      if (!(window.jspdf && window.jspdf.jsPDF)) await script('lib/jspdf.umd.min.js');
      if (!(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable)) await script('lib/jspdf.plugin.autotable.min.js');
      const datos = await Promise.all(FUENTES.map(async ([a]) => {
        const r = await fetch(`marca/fuentes/pdf/${a}.ttf`);
        if (!r.ok) throw new Error('No se pudo abrir la letra ' + a + '.');
        return base64(await r.arrayBuffer());
      }));
      return datos;
    })().catch(e => { listo = null; throw e; });
    return listo;
  }
  function fuentes(doc, datos) {
    FUENTES.forEach(([a, fam, est], i) => { doc.addFileToVFS(a + '.ttf', datos[i]); doc.addFont(a + '.ttf', fam, est); });
  }

  async function logoEmpresa() {
    const k = S.emp && S.emp.logo_archivo_id;
    if (!k) return null;
    try {
      const a = await D.verArchivo(k); if (!a) return null;
      const blob = await fetch(a.url).then(r => r.blob());
      URL.revokeObjectURL(a.url);
      const url = await new Promise((ok, mal) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = mal; fr.readAsDataURL(blob); });
      const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = url; });
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      return { url: c.toDataURL('image/png'), w: img.naturalWidth, h: img.naturalHeight };
    } catch (e) { return null; }
  }

  const sinQ = v => Q(v).replace(/^Q\s*/, '');
  const ahora = () => { const d = new Date(); return `${A.fecha(A.hoyISO())} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

  function generar(m, datos, logo) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter', compress: true });
    fuentes(doc, datos);
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 12;
    const emp = S.emp || {};
    const nombreEmp = emp.nombre || emp.comercial || '';
    const datosEmp = [emp.nit ? 'NIT ' + emp.nit : '', emp.patronal_igss ? 'Patronal IGSS ' + emp.patronal_igss : '', emp.direccion || ''].filter(Boolean).join('   ·   ');
    doc.setProperties({ title: m.archivo.replace(/\.pdf$/, ''), subject: m.titulo, author: nombreEmp, creator: 'Monterroso RRHH' });

    function encabezado(primera) {
      doc.setFillColor(...VINO); doc.rect(0, 0, W, 2.2, 'F');
      doc.setFillColor(...LATON); doc.rect(0, 2.2, W, 0.6, 'F');
      let x = M;
      const top = primera ? 9 : 7;
      if (logo) {
        const h = primera ? 15 : 9, w = Math.min(36, h * logo.w / logo.h);
        doc.addImage(logo.url, 'PNG', x, top, w, h, undefined, 'FAST');
        x += w + 4;
      } else {
        const r = primera ? 7.5 : 4.5;
        doc.setFillColor(...VINO); doc.circle(x + r, top + r, r, 'F');
        doc.setFont('Cormorant', 'bold'); doc.setFontSize(primera ? 15 : 9); doc.setTextColor(255, 253, 249);
        const ini = nombreEmp.replace(/[,.]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(s|a|de|del|la|las|los|y)$/i.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'E';
        doc.text(ini, x + r, top + r + (primera ? 1.9 : 1.2), { align: 'center' });
        x += r * 2 + 4;
      }
      doc.setTextColor(...TEXTO);
      if (primera) {
        doc.setFont('Cormorant', 'bold'); doc.setFontSize(17);
        doc.text(nombreEmp, x, top + 6);
        doc.setFont('Plex', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...SUAVE);
        doc.text(doc.splitTextToSize(datosEmp, 135), x, top + 11);
        doc.setFont('Plex', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...LATON_TXT);
        const tit = m.titulo.toUpperCase(); doc.text(tit, W - M - doc.getTextWidth(tit) - 0.6 * (tit.length - 1), top + 2.5, { charSpace: 0.6 });
        doc.setFont('Cormorant', 'bold'); doc.setFontSize(20); doc.setTextColor(...VINO);
        doc.text(m.periodo, W - M, top + 10, { align: 'right' });
        doc.setFont('Plex', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...SUAVE);
        doc.text(m.detalle, W - M, top + 14.5, { align: 'right' });
        if (m.estado) {
          doc.setFont('Plex', 'bold'); doc.setFontSize(6.8);
          const et = m.estado.toUpperCase(), tw = doc.getTextWidth(et) + 0.3 * (et.length - 1) + 6, ty = top + 17.2;
          doc.setFillColor(...(m.cerrada ? [232, 240, 232] : [248, 236, 218]));
          doc.roundedRect(W - M - tw, ty, tw, 4.6, 2.3, 2.3, 'F');
          doc.setTextColor(...(m.cerrada ? [46, 94, 62] : [138, 90, 20]));
          doc.text(et, W - M - tw + 3, ty + 3.15, { charSpace: 0.3 });
        }
        doc.setDrawColor(...LINEA); doc.setLineWidth(0.3); doc.line(M, top + 24.5, W - M, top + 24.5);
        return top + 27;
      }
      doc.setFont('Cormorant', 'bold'); doc.setFontSize(11); doc.setTextColor(...TEXTO);
      doc.text(nombreEmp, x, top + 4.2);
      doc.setFont('Plex', 'normal'); doc.setFontSize(7); doc.setTextColor(...SUAVE);
      doc.text(`${m.titulo} · ${m.periodo}`, W - M, top + 4.2, { align: 'right' });
      doc.setDrawColor(...LINEA); doc.setLineWidth(0.3); doc.line(M, top + 8, W - M, top + 8);
      return top + 11;
    }

    let y = encabezado(true);
    if (m.resumen && m.resumen.length) {
      const gap = 3, n = m.resumen.length, w = (W - 2 * M - gap * (n - 1)) / n;
      m.resumen.forEach(([t, v, sub, fuerte], i) => {
        const x = M + i * (w + gap);
        doc.setFillColor(...(fuerte ? TINTE : MARFIL)); doc.roundedRect(x, y, w, 15, 2, 2, 'F');
        if (fuerte) { doc.setFillColor(...VINO); doc.rect(x, y + 2, 0.9, 11, 'F'); }
        doc.setFont('Plex', 'bold'); doc.setFontSize(6.2); doc.setTextColor(...SUAVE);
        doc.text(t.toUpperCase(), x + 4, y + 4.8, { charSpace: 0.3 });
        doc.setFont('PlexMono', 'bold'); doc.setFontSize(11); doc.setTextColor(...(fuerte ? VINO : TEXTO));
        doc.text(v, x + 4, y + 10.6);
        if (sub) { doc.setFont('Plex', 'normal'); doc.setFontSize(6.2); doc.setTextColor(...SUAVE); doc.text(sub, x + 4, y + 13.4); }
      });
      y += 19;
    }

    const cols = m.columnas;
    const cuerpo = m.filas.map(f => cols.map(c => {
      const v = f[c.k];
      if (c.tipo === 'q') return v == null || v === '' ? '' : Number(v) ? sinQ(v) : '—';
      if (c.tipo === 'nombre') return { content: f.nombre + (f.sub ? '\n' + f.sub : ''), sub: f.sub };
      return v == null ? '' : String(v);
    }));
    const k0 = Math.max(1, cols.findIndex(x => x.tipo === 'q' || x.tipo === 'num'));
    const pie = m.totales ? [[{ content: m.totales.etiqueta || 'Totales', colSpan: k0 }].concat(cols.slice(k0).map(c => { const v = m.totales[c.k]; return c.tipo === 'q' ? (v == null ? '' : sinQ(v)) : v == null ? '' : String(v); }))] : null;
    const estilosCol = {};
    cols.forEach((c, i) => {
      const s = {};
      if (c.ancho) s.cellWidth = c.ancho;
      if (c.tipo === 'q' || c.tipo === 'num') { s.halign = 'right'; s.font = 'PlexMono'; }
      if (c.tipo === 'centro') s.halign = 'center';
      if (c.fuerte) { s.fontStyle = 'bold'; s.textColor = VINO; }
      if (c.tipo === 'firma') s.cellWidth = c.ancho || 24;
      estilosCol[i] = s;
    });
    doc.autoTable({
      startY: y,
      margin: { left: M, right: M, top: 26, bottom: 16 },
      head: [cols.map(c => ({ content: c.t, styles: { halign: c.tipo === 'q' || c.tipo === 'num' ? 'right' : c.tipo === 'centro' ? 'center' : 'left' } }))],
      body: cuerpo,
      foot: pie || undefined,
      showFoot: 'lastPage',
      theme: 'plain',
      styles: { font: 'Plex', fontSize: m.letra || 7, textColor: TEXTO, cellPadding: { top: 1.25, bottom: 1.25, left: 1.6, right: 1.6 }, lineColor: LINEA, lineWidth: 0, overflow: 'linebreak', valign: 'middle', minCellHeight: 7.6 },
      headStyles: { font: 'Plex', fontStyle: 'bold', fontSize: 6.2, textColor: [255, 253, 249], fillColor: VINO, cellPadding: { top: 2.4, bottom: 2.4, left: 1.6, right: 1.6 }, minCellHeight: 0 },
      footStyles: { font: 'PlexMono', fontStyle: 'bold', fontSize: (m.letra || 7) + 0.2, textColor: VINO_OSC, fillColor: TINTE, halign: 'right', minCellHeight: 0, cellPadding: { top: 2.6, bottom: 2.6, left: 1.6, right: 1.6 } },
      alternateRowStyles: { fillColor: [252, 249, 244] },
      columnStyles: estilosCol,
      didParseCell: h => {
        if (h.section === 'foot' && h.column.index === 0) { h.cell.styles.halign = 'left'; h.cell.styles.font = 'Plex'; }
        if (h.section === 'body' && cols[h.column.index] && cols[h.column.index].tipo === 'nombre') { h.cell.styles.fontStyle = 'bold'; }
      },
      willDrawCell: h => {
        if (h.section === 'body' && cols[h.column.index] && cols[h.column.index].tipo === 'nombre' && h.cell.raw && h.cell.raw.sub) {
          h.cell.text = [h.cell.text[0]].concat(h.cell.text.slice(1).map(() => ''));
        }
      },
      didDrawCell: h => {
        if (h.section === 'body') {
          doc.setDrawColor(...LINEA); doc.setLineWidth(0.2); doc.line(h.cell.x, h.cell.y + h.cell.height, h.cell.x + h.cell.width, h.cell.y + h.cell.height);
          const c = cols[h.column.index];
          if (c && c.tipo === 'nombre' && h.cell.raw && h.cell.raw.sub) {
            doc.setFont('Plex', 'normal'); doc.setFontSize((m.letra || 7) - 0.9); doc.setTextColor(...SUAVE);
            const lineas = doc.splitTextToSize(h.cell.raw.sub, h.cell.width - 3.2);
            const nNom = doc.splitTextToSize(String(h.cell.raw.content).split('\n')[0], h.cell.width - 3.2).length;
            const yy = h.cell.y + h.cell.padding('top') + nNom * ((m.letra || 7) * 0.3528 * 1.15) + 2.2;
            doc.text(lineas, h.cell.x + 1.6, yy);
          }
          if (c && c.tipo === 'firma') { doc.setDrawColor(...LINEA); doc.setLineWidth(0.25); doc.line(h.cell.x + 2, h.cell.y + h.cell.height - 2.2, h.cell.x + h.cell.width - 2, h.cell.y + h.cell.height - 2.2); }
        }
      },
      didDrawPage: d => { if (d.pageNumber > 1) encabezado(false); }
    });
    y = doc.lastAutoTable.finalY + 5.5;

    const espacio = (alto) => { if (y + alto > H - 12) { doc.addPage(); y = encabezado(false) + 2; } };
    if (m.enLetras) {
      espacio(10);
      doc.setFont('Plex', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...SUAVE);
      doc.text('Total a pagar en letras:', M, y);
      doc.setFont('Plex', 'bold'); doc.setTextColor(...TEXTO);
      doc.text(doc.splitTextToSize(m.enLetras, W - 2 * M - 34), M + 33, y);
      y += 7;
    }
    if (m.notas && m.notas.length) {
      espacio(4 + m.notas.length * 4);
      doc.setFont('Plex', 'normal'); doc.setFontSize(6.8); doc.setTextColor(...SUAVE);
      m.notas.forEach(t => { const l = doc.splitTextToSize(t, W - 2 * M); doc.text(l, M, y); y += l.length * 3.2 + 0.8; });
      y += 2;
    }
    if (m.firmas && m.firmas.length) {
      espacio(20);
      y += 10.5;
      const n = m.firmas.length, gap = 18, w = (W - 2 * M - gap * (n - 1)) / n;
      m.firmas.forEach(([rol, nombre, cargo], i) => {
        const x = M + i * (w + gap);
        doc.setDrawColor(...TEXTO); doc.setLineWidth(0.3); doc.line(x, y, x + w, y);
        doc.setFont('Plex', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...TEXTO);
        doc.text(nombre || ' ', x + w / 2, y + 4.2, { align: 'center' });
        doc.setFont('Plex', 'normal'); doc.setFontSize(6.8); doc.setTextColor(...SUAVE);
        doc.text([rol, cargo].filter(Boolean).join(' · '), x + w / 2, y + 7.8, { align: 'center' });
      });
      y += 12;
    }

    const total = doc.internal.getNumberOfPages();
    for (let i = 1; i <= total; i++) {
      doc.setPage(i);
      doc.setDrawColor(...LINEA); doc.setLineWidth(0.3); doc.line(M, H - 10, W - M, H - 10);
      doc.setFont('Plex', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...SUAVE);
      doc.text(`${nombreEmp} · ${m.titulo} · ${m.periodo}`, M, H - 6.3);
      doc.text(`Generado el ${ahora()} con Monterroso RRHH`, W / 2, H - 6.3, { align: 'center' });
      doc.setFont('Plex', 'bold'); doc.setTextColor(...VINO);
      doc.text(`Página ${i} de ${total}`, W - M, H - 6.3, { align: 'right' });
    }
    return doc;
  }

  async function vista(m) {
    const v = ventana({
      titulo: 'Vista previa del PDF', sub: esc(`${m.titulo} · ${m.periodo}`), ancho: 1100,
      cuerpo: '<div class="rh-pdf-vista" aria-busy="true"><div class="rh-pdf-cargando"><span class="rh-pdf-giro" aria-hidden="true"></span>Armando el PDF…</div></div>',
      botones: [
        { txt: 'Cerrar' },
        { txt: 'Abrir en otra pestaña', clase: 'm-btn-secundario rh-salida', ico: 'documento', titulo: 'Abre el PDF en una pestaña nueva para verlo en grande o imprimirlo', accion: () => { if (url) window.open(url, '_blank', 'noopener'); return false; } },
        { txt: 'Descargar PDF', clase: 'm-btn-primario', ico: 'bajar', titulo: 'Baja el archivo ' + m.archivo, accion: () => { if (!doc) return false; doc.save(m.archivo); aviso('PDF descargado: ' + m.archivo, 'exito', 3000); return false; } }
      ]
    });
    let url = null, doc = null;
    v.alCerrar = () => { if (url) URL.revokeObjectURL(url); };
    const caja = v.cuerpo.querySelector('.rh-pdf-vista');
    try {
      const [datos, logo] = await Promise.all([cargar(), logoEmpresa()]);
      doc = generar(m, datos, logo);
      url = URL.createObjectURL(doc.output('blob'));
      if (!caja.isConnected) { URL.revokeObjectURL(url); return; }
      caja.removeAttribute('aria-busy');
      caja.innerHTML = `<iframe class="rh-pdf-marco" src="${url}#view=FitH&toolbar=1" title="${esc(m.titulo + ' · ' + m.periodo)}"></iframe>`;
    } catch (e) {
      caja.innerHTML = `<div class="rh-pdf-cargando">No se pudo armar el PDF: ${esc(e.message || String(e))}</div>`;
      falla(e);
    }
  }

  window.RRHHPdf = { vista, cargar, sinQ };
})();
