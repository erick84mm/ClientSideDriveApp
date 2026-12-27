window.UviePdf = {
  esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, function (m) {
      if (m === "&") return "&amp;";
      if (m === "<") return "&lt;";
      if (m === ">") return "&gt;";
      if (m === '"') return "&quot;";
      return "\x27";
    });
  },

  fmtDateCR(iso) {
    if (!iso) return "";
    if (iso.includes("/")) return iso;
    const p = iso.split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0].slice(-2)}` : iso;
  },

  headerHTML(titulo, codigo, version, insp, fallbackTpl) {
    const snap = insp.plantillaSnapshot || {};
    const tpl = fallbackTpl || {};
    const logoEmp = snap.logoDataUrl || tpl.logoDataUrl || "";
    const logoEca = snap.logoEcaDataUrl || tpl.logoEcaDataUrl || "";
    const ecaCell = logoEca ? `<td class="pdf-logo-cell"><img src="${logoEca}" alt="Logo ECA"></td>` : "";

    return `<table class="pdf-header">
      <tr>
        <td class="pdf-logo-cell">${logoEmp ? `<img src="${logoEmp}" alt="Logo Empresa">` : `<span style="color:#9ca3af;">LOGO</span>`}</td>
        <td class="pdf-title-cell">${this.esc(titulo)}<br>Decreto Ejecutivo N° 36979 MEIC - RTCR 458:2011</td>
        ${ecaCell}
        <td class="pdf-meta-cell"><strong>Versión:</strong> ${this.esc(version)}<br><strong>Código:</strong> ${this.esc(codigo)}</td>
      </tr>
    </table>`;
  },

  render(tipo, insp, fallbackTemplate) {
    if (tipo === "R01") return this.renderR01(insp, fallbackTemplate);
    if (tipo === "R02") return this.renderR02(insp, fallbackTemplate);
    if (tipo === "R03") return this.renderR03(insp, fallbackTemplate);
    return "";
  },

  renderR01(insp, fallbackTemplate) {
    const e = this.esc.bind(this);
    const d = this.fmtDateCR.bind(this);
    const g = insp.general;
    const tpl = (insp.plantillaSnapshot && insp.plantillaSnapshot.secciones && insp.plantillaSnapshot.secciones.length)
      ? insp.plantillaSnapshot
      : fallbackTemplate;
    const v = insp.versionesUsadas?.R01 || tpl.versiones?.R01 || "05";

    let html = this.headerHTML("Informe de la condición de la instalación eléctrica", "DI-PP-15-R01", v, insp, fallbackTemplate);
    html += `<div class="pdf-sec-title">1. Datos Generales</div>
    <table class="pdf-table">
      <tr><td><strong>Consecutivo:</strong></td><td colspan="3">${e(g.consecutivo)}</td></tr>
      <tr><td><strong>Fecha verificación:</strong></td><td>${e(d(g.fechaVerificacion))}</td><td><strong>Fecha emisión:</strong></td><td>${e(d(g.fechaEmision))}</td></tr>
      <tr><td><strong>Nombre del verificador:</strong></td><td colspan="3">${e(insp.inspector.nombre)}</td></tr>
      <tr><td><strong>Nombre establecimiento:</strong></td><td colspan="3">${e(g.nombreEstablecimiento)}</td></tr>
      <tr><td><strong>Razón Social:</strong></td><td>${e(g.razonSocial)}</td><td><strong>Cédula jurídica:</strong></td><td>${e(g.cedulaJuridica)}</td></tr>
      <tr><td><strong>Representante legal:</strong></td><td>${e(g.representanteLegal)}</td><td><strong>Cédula identidad:</strong></td><td>${e(g.cedulaIdentidad)}</td></tr>
      <tr><td><strong>Teléfono:</strong></td><td>${e(g.telefono)}</td><td><strong>Correo electrónico:</strong></td><td>${e(g.correo)}</td></tr>
      <tr><td><strong>N° de catastro:</strong></td><td>${e(g.catastro)}</td><td><strong>Tipo de actividad:</strong></td><td>${e(g.tipoActividad)}</td></tr>
      <tr><td><strong>Tipo de Uso:</strong></td><td>${e(g.tipoUso)}</td><td><strong>Tamaño Empresa (Ley 8262):</strong></td><td>${e(g.tamanoEmpresa)}</td></tr>
      <tr><td><strong>Coordenadas Geográficas:</strong></td><td colspan="3">Norte: ${e(g.coordNorte)} &nbsp;&nbsp;|&nbsp;&nbsp; Este: ${e(g.coordEste)}</td></tr>
      <tr><td><strong>Provincia / Cantón / Distrito:</strong></td><td colspan="3">${e(g.provincia)} / ${e(g.canton)} / ${e(g.distrito)}</td></tr>
      <tr><td><strong>Dirección exacta:</strong></td><td colspan="3">${e(g.direccionExacta)}</td></tr>
      <tr><td><strong>Año construcción/remodelación:</strong></td><td>${e(g.anioConstruccion)}</td><td><strong>Capacidad instalada (kVA):</strong></td><td>${e(g.capacidadKVA)}</td></tr>
      <tr><td><strong>Tensión de servicio (kV):</strong></td><td>${e(g.tensionServicio)}</td><td><strong>Tensión utilizada (V):</strong></td><td>${e(g.tensionUtilizada)}</td></tr>
    </table>
    <table class="pdf-table">
      <tr><th colspan="4">Detalle del permiso de funcionamiento del Ministerio de Salud</th></tr>
      <tr><td><strong>N° Permiso:</strong></td><td>${e(g.numPermisoMS)}</td><td><strong>Código CIIU (M.S.):</strong></td><td>${e(g.ciiu)}</td></tr>
      <tr><td><strong>Clasificación de riesgo:</strong></td><td>${e(g.riesgoMS)}</td><td><strong>Reunión >=100 / Áreas Pelig.:</strong></td><td>100+: ${e(g.sitio100)} | Pelig.: ${e(g.areasPeligrosas)}</td></tr>
      <tr><th colspan="4">Detalle de Profesionales registrados en la obra eléctrica</th></tr>
      <tr><td><strong>Última verificación (${e(g.fechaUltVer)}):</strong></td><td>${e(g.profUltVer)}</td><td><strong>Carné:</strong></td><td>${e(g.carneUltVer)}</td></tr>
      <tr><td><strong>Profesional de diseño:</strong></td><td>${e(g.profDiseno)}</td><td><strong>Carné:</strong></td><td>${e(g.carneDiseno)}</td></tr>
      <tr><td><strong>Profesional de construcción:</strong></td><td>${e(g.profConstruccion)}</td><td><strong>Carné:</strong></td><td>${e(g.carneConstruccion)}</td></tr>
      <tr><td><strong>Comentarios:</strong></td><td colspan="3">${e(g.comentariosProf)}</td></tr>
      <tr><th colspan="4">EPP, Equipos de medición y Procedimiento</th></tr>
      <tr><td><strong>EPP:</strong></td><td>${e(g.epp)}</td><td><strong>Otras medidas:</strong></td><td>${e(g.otrasMedidas)}</td></tr>
      <tr><td><strong>Equipos:</strong></td><td colspan="3">${e(g.equiposMedicion)}</td></tr>
      <tr><td><strong>Herramientas:</strong></td><td colspan="3">${e(g.herramientas)}</td></tr>
      <tr><td><strong>Req. reglamentación empresa:</strong></td><td>${e(g.reqEmpresa)}</td><td><strong>Persona que acompañó:</strong></td><td>${e(g.acompanante)}</td></tr>
      <tr><td><strong>Desviaciones o hallazgos:</strong></td><td colspan="3">${e(g.desviaciones)}</td></tr>
      <tr><td><strong>Métodos y Procedimientos:</strong></td><td colspan="3">${e(g.procedimiento)}</td></tr>
    </table>`;

    (tpl.secciones || []).forEach(sec => {
      html += `<div class="pdf-sec-title">${e(sec.titulo)}</div>
      <table class="pdf-table">
        <thead><tr><th style="width:36px;">Ítem</th><th style="width:105px;">Artículo de decreto</th><th>Aspectos a evaluar</th><th style="width:42px;text-align:center;">Cumple</th><th style="width:48px;text-align:center;">NO Cumple</th><th style="width:36px;text-align:center;">N/A</th></tr></thead>
        <tbody>`;
      sec.items.forEach(it => {
        const st = insp.items[it.codigo] || { estado: "", evidencias: [] };
        const rowCls = it.amarillo ? (st.estado === "NO Cumple" ? "pdf-row-yellow-red" : "pdf-row-yellow") : "";
        html += `<tr class="${rowCls}">
          <td><strong>${e(it.codigo)}</strong></td>
          <td>${e(it.ref)}</td>
          <td>${e(it.desc)}</td>
          <td style="text-align:center;"><strong>${st.estado === 'Cumple' ? 'X' : ''}</strong></td>
          <td style="text-align:center;"><strong>${st.estado === 'NO Cumple' ? 'X' : ''}</strong></td>
          <td style="text-align:center;"><strong>${st.estado === 'N/A' ? 'X' : ''}</strong></td>
        </tr>`;
        if (st.evidencias && st.evidencias.length) {
          html += `<tr class="pdf-ev-row"><td colspan="6">
            <strong>Evidencia Ítem ${e(it.codigo)}:</strong>
            <div class="pdf-ev-grid" style="margin-top:4px;">
              ${st.evidencias.map((ev, i) => `<div class="pdf-ev-item">
                ${ev.dataUrl ? `<img src="${ev.dataUrl}">` : ""}
                <div><strong>Evidencia ${i + 1}:</strong> ${e(ev.texto || "Sin descripción")}</div>
              </div>`).join("")}
            </div>
          </td></tr>`;
        }
      });
      html += `<tr><td colspan="6"><strong>Observaciones:</strong> ${e(insp.seccionesObs[sec.id] || "")}</td></tr>
      </tbody></table>`;
    });

    html += `<div class="avoid-break" style="margin-top:8px;">
      <table class="pdf-table">
        <tr>
          <th style="width:130px;">RESULTADO</th>
          <td style="text-align:center;">Aprobado: <strong>[${insp.resultado === 'Aprobado' ? 'X' : ' '}]</strong></td>
          <td style="text-align:center;">Condicionado: <strong>[${insp.resultado === 'Condicionado' ? 'X' : ' '}]</strong></td>
          <td style="text-align:center;">No Aprobado: <strong>[${insp.resultado === 'No Aprobado' ? 'X' : ' '}]</strong></td>
        </tr>
        <tr><td><strong>Nombre del Verificador</strong></td><td colspan="3">${e(insp.inspector.nombre)}</td></tr>
        <tr><td><strong>Carné del profesional</strong></td><td>${e(insp.inspector.carne)}</td><td><strong>Número de CAPDEE</strong></td><td>${e(insp.inspector.capdee)}</td></tr>
        <tr><td><strong>Firma</strong></td><td colspan="3"><div class="pdf-sign-box"></div></td></tr>
      </table>
      <p style="font-size:8.5px;margin:4px 0;"><strong>Nota:</strong> 1- Los items marcados de color amarillo son numerales del RTCR 458:2011 los cuales al marcar en la verificación "NO Cumple" automáticamente condiciona la inspección como "NO APROBADA". Si marca con una x la casilla de "No Cumple" automáticamente se cambia a color rojo. 2- En caso de que la verificación de las instalaciones eléctricas de como resultado "NO Aprobado", significa que no podrá renovar su Permiso Sanitario de Funcionamiento, hasta tanto no corrija dichos incumplimientos.</p>
    </div>
    <div class="pdf-glossary">
      <strong>Glosario</strong>
      <p><strong>1. Planos de eléctricos actualizados:</strong> Son los planos actualizados usados para el diseño y construcción de la instalación eléctrica del inmueble. Considera plantas de distribución de tomacorrientes, salidas especiales, áreas clasificadas, telecomunicaciones, iluminación normal, iluminación de emergencia, alarma de incendio, sistema de control, puesta a tierra, protección contra descargas atmosféricas, entre otros.</p>
      <p><strong>2. Diagramas unifilares:</strong> Es una representación de los componentes y sus interacciones de un determinado sistema, donde se muestran características relevantes y la identificación en forma única de sus componentes.</p>
      <p><strong>3. Verificación:</strong> Entiéndase verificación como la constatación ocular o comprobación mediante muestreo, medición, prueba de laboratorio o análisis de documentos, que se lleva a cabo para evaluar la conformidad de la instalación eléctrica con el Código Eléctrico de Costa Rica para la seguridad de la vida y la propiedad.</p>
      <p><strong>4. Memoria de cálculo:</strong> Documento que muestra los criterios básicos de dimensionamiento de equipos, tableros, conductores, canalizaciones, cuarto de eléctricos, longitud de circuitos, etc., siguiendo las disposiciones del Código Eléctrico.</p>
      <p><strong>5. Instalación eléctrica de “Peligro inminente” o de “Alto riesgo”:</strong> Con base al Anexo B del Decreto Ejecutivo 36979-MEIC y sus reformas, cuando carezca de las medidas de protección frente a condiciones tales como ausencia de electricidad en instalación de atención médica, arco eléctrico, contacto directo e indirecto, cortocircuitos, tensión de paso y contacto, rayo o sobrecarga, entre otros.</p>
      <p><strong>6. Norma vigente:</strong> Basada en la norma NFPA 70 NEC vigente al momento de la construcción de la obra eléctrica según el Artículo 1 del Decreto Ejecutivo 36979-MEIC.</p>
      <p><strong>7. Resultado aprobado:</strong> El profesional valida con seguridad razonable que la instalación eléctrica, materiales y equipos no presentan un riesgo para las personas ni para la propiedad.</p>
      <p><strong>8. Resultado condicionado:</strong> Las instalaciones eléctricas, materiales y equipos presentan algún riesgo subsanable en un plazo de implementación de acuerdo con el artículo 5.2.8 del Decreto Ejecutivo 36979-MEIC.</p>
      <p><strong>9. Resultado no aprobado:</strong> Incumple alguno de los numerales señalados en el artículo 5.2.3, 5.2.5.2 o 5.2.6.2 del Anexo C o presentan un “Peligro inminente” o “Alto riesgo” conforme al Anexo B del Decreto mencionado.</p>
    </div>`;
    return html;
  },

  sharedSummaryRows(insp) {
    const e = this.esc.bind(this);
    const d = this.fmtDateCR.bind(this);
    const g = insp.general;
    return `
    <div class="pdf-sec-title">Datos del establecimiento</div>
    <table class="pdf-table">
      <tr><td><strong>Consecutivo:</strong></td><td colspan="3">${e(g.consecutivo)}</td></tr>
      <tr><td><strong>Fecha de verificación:</strong></td><td>${e(d(g.fechaVerificacion))}</td><td><strong>Fecha de emisión:</strong></td><td>${e(d(g.fechaEmision))}</td></tr>
      <tr><td><strong>Nombre establecimiento:</strong></td><td colspan="3">${e(g.nombreEstablecimiento)}</td></tr>
      <tr><td><strong>Razón Social:</strong></td><td>${e(g.razonSocial)}</td><td><strong>Cédula jurídica:</strong></td><td>${e(g.cedulaJuridica)}</td></tr>
      <tr><td><strong>Código CIIU:</strong></td><td>${e(g.ciiu)}</td><td><strong>Tamaño empresa (ley 8262):</strong></td><td>Grande [${g.tamanoEmpresa === 'Grande' ? 'X' : ' '}] &nbsp; Mediana [${g.tamanoEmpresa === 'Mediana' ? 'X' : ' '}] &nbsp; Pequeña [${g.tamanoEmpresa === 'Pequeña' ? 'X' : ' '}]</td></tr>
    </table>`;
  },

  sharedFooterRows(insp, includeCompletionDate) {
    const e = this.esc.bind(this);
    const g = insp.general;
    const ff = (g.fechaFinalizacion || "").split("-");
    const dateRow = includeCompletionDate
      ? `<tr><td><strong>Fecha de finalización de la verificación:</strong></td><td colspan="3">Día: ${e(ff[2] || "")} &nbsp;&nbsp; Mes: ${e(ff[1] || "")} &nbsp;&nbsp; Año: ${e(ff[0] || "")}</td></tr>`
      : "";

    return `
    <table class="pdf-table">
      <tr><th colspan="2">Datos de la instalación</th><th colspan="2">Datos del permiso sanitario de funcionamiento</th></tr>
      <tr><td><strong>Empresa distribuidora:</strong></td><td>${e(g.empresaDistribuidora)}</td><td><strong>Número de permiso sanitario:</strong></td><td>${e(g.numPermisoMS)}</td></tr>
      <tr><td><strong>NISE/Contrato:</strong></td><td>${e(g.nise)}</td><td><strong>Sitio de reunión para 100 o más personas:</strong></td><td>Sí: [${g.sitio100 === 'Si' ? 'X' : ' '}] &nbsp;&nbsp; No: [${g.sitio100 === 'No' ? 'X' : ' '}]</td></tr>
      <tr><td><strong>Número medidor:</strong></td><td>${e(g.numMedidor)}</td><td><strong>Contiene áreas peligrosas:</strong></td><td>Sí: [${g.areasPeligrosas === 'Si' ? 'X' : ' '}] &nbsp;&nbsp; No: [${g.areasPeligrosas === 'No' ? 'X' : ' '}]</td></tr>
      <tr><td colspan="4"><strong>Capacidad instalada (kVA):</strong> ${e(g.capacidadKVA)} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Tensión de servicio (kV):</strong> ${e(g.tensionServicio)} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Tensión utilizada (V):</strong> ${e(g.tensionUtilizada)}</td></tr>
      ${dateRow}
      <tr><td><strong>Nombre de la unidad de verificación eléctrica:</strong></td><td colspan="3">Organismo de inspección de la Cámara de Empresarios del Combustible</td></tr>
      <tr><td><strong>Identificación del Organismo de inspección:</strong></td><td>OI-059</td><td><strong>Consecutivo del proyecto (UVIE):</strong></td><td>${e(g.consecutivo)}</td></tr>
      <tr><td><strong>Nombre del profesional responsable:</strong></td><td colspan="3">${e(insp.inspector.nombre)}</td></tr>
      <tr><td><strong>Número de carné:</strong></td><td>${e(insp.inspector.carne)}</td><td><strong>Número CAPDEE:</strong></td><td>${e(insp.inspector.capdee)}</td></tr>
      <tr><td><strong>Firma del profesional responsable (después del sello CFIA):</strong></td><td colspan="3"><div class="pdf-sign-box"></div></td></tr>
    </table>`;
  },

  renderR02(insp, fallbackTemplate) {
    const v = insp.versionesUsadas?.R02 || "02";
    return this.headerHTML("Certificado de conformidad de la verificación de la instalación eléctrica", "DI-PP-15-R02", v, insp, fallbackTemplate) +
      this.sharedSummaryRows(insp) + `
      <div class="pdf-sec-title">Resultado de la verificación de la instalación eléctrica</div>
      <table class="pdf-table">
        <tr>
          <td style="width:95px;text-align:center;vertical-align:middle;font-weight:700;background:#dcfce7;">[X] Aprobado</td>
          <td>Esta Unidad de Verificación (UVIE) a cargo de la verificación de las instalaciones eléctricas valida con seguridad razonable que la instalación eléctrica, materiales y equipos no presentan un riesgo para las personas ni para la propiedad conforme a lo establecido en el decreto mencionado. Por lo tanto, da como APROBADO el informe de verificación de la instalación eléctrica. Este Organismo de Inspección debidamente acreditado emite este certificado de conformidad en cumplimiento a lo estipulado en el artículo 5.2.4.2 del Decreto Ejecutivo No. 36979-MEIC con sus reformas y la norma INTE/ISO 17020.</td>
        </tr>
      </table>` +
      this.sharedFooterRows(insp, true);
  },

  renderR03(insp, fallbackTemplate) {
    const v = insp.versionesUsadas?.R03 || "02";
    const isCond = insp.resultado === "Condicionado";
    const isNoAp = insp.resultado === "No Aprobado";
    return this.headerHTML("Informe de la verificación de la instalación eléctrica", "DI-PP-15-R03", v, insp, fallbackTemplate) +
      this.sharedSummaryRows(insp) + `
      <div class="pdf-sec-title">Resultado de la verificación de la instalación eléctrica</div>
      <table class="pdf-table">
        <tr>
          <td style="width:105px;text-align:center;vertical-align:middle;font-weight:700;${isCond ? 'background:#fef9c3;' : ''}">[${isCond ? 'X' : ' '}] Condicionada</td>
          <td>Esta UVIE a cargo de la verificación de las instalaciones eléctricas valida con seguridad razonable que las instalaciones eléctricas, materiales y equipos presentan algún riesgo subsanable para las personas o para la propiedad conforme con lo establecido en el decreto mencionado. Por lo tanto, da como CONDICIONADO el informe de verificación de la instalación eléctrica en el cual el propietario se compromete a realizar modificaciones correspondientes en un plazo de implementación de acuerdo con el artículo 5.2.8 del Decreto Ejecutivo 36979-MEIC.</td>
        </tr>
        <tr>
          <td style="width:105px;text-align:center;vertical-align:middle;font-weight:700;${isNoAp ? 'background:#fee2e2;' : ''}">[${isNoAp ? 'X' : ' '}] No aprobada</td>
          <td>El profesional a cargo de la verificación de las instalaciones eléctricas determina que las instalaciones eléctricas, materiales y equipos incumplen alguno de los numerales señalados en el artículo 5.2.3, 5.2.5.2 o 5.2.6.2 según corresponda del Anexo C o presentan un “Peligro inminente” o “Alto riesgo” para la vida y la seguridad de las personas conforme a lo establecido en el Anexo B del Decreto mencionado. Por lo tanto, da como NO APROBADO el informe de verificación de la instalación eléctrica.</td>
        </tr>
      </table>` +
      this.sharedFooterRows(insp, false);
  }
};

