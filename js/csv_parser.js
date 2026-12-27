window.CsvParser = {
  escape(val) {
    const str = String(val ?? "");
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  },

  detectDelimiter(csvText) {
    const firstLine = (csvText.split(/\r?\n/)[0] || "");
    const semicolons = (firstLine.match(/;/g) || []).length;
    const commas = (firstLine.match(/,/g) || []).length;
    return semicolons > commas ? ";" : ",";
  },

  parseRows(csvText) {
    const cleanText = String(csvText || "").replace(/^\uFEFF/, "");
    const delimiter = this.detectDelimiter(cleanText);
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < cleanText.length; i++) {
      const ch = cleanText[i];
      const next = cleanText[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          row.push(field);
          field = "";
        } else if (ch === "\r" && next === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    return rows.filter(r => r.some(cell => String(cell).trim() !== ""));
  },

  toSecciones(csvText) {
    const rows = this.parseRows(csvText);
    if (rows.length === 0) return [];

    const firstCol = (rows[0][0] || "").trim().toLowerCase();
    const startIndex = (firstCol === "seccion_id" || firstCol === "seccion" || firstCol === "id") ? 1 : 0;

    const secMap = new Map();
    for (let i = startIndex; i < rows.length; i++) {
      const r = rows[i];
      const secId = (r[0] || "").trim();
      const secTitulo = (r[1] || "").trim();
      const codigo = (r[2] || "").trim();
      const ref = (r[3] || "").trim();
      const desc = (r[4] || "").trim();
      const amarilloRaw = (r[5] || "NO").trim().toUpperCase();
      const amarillo = amarilloRaw === "SI" || amarilloRaw === "SÍ" || amarilloRaw === "TRUE" || amarilloRaw === "1";

      if (!secId && !secTitulo && !codigo && !desc) continue;
      const key = secId || secTitulo;
      if (!secMap.has(key)) {
        secMap.set(key, {
          id: secId || String(secMap.size + 2),
          titulo: secTitulo || `${secId}. Sección`,
          items: []
        });
      }
      if (codigo || desc) {
        secMap.get(key).items.push({ codigo, ref, desc, amarillo });
      }
    }
    return Array.from(secMap.values());
  },

  fromSecciones(secciones) {
    const self = this;
    const lines = ["seccion_id,seccion_titulo,codigo,referencia,descripcion,amarillo"];
    (secciones || []).forEach(sec => {
      if (!sec.items || sec.items.length === 0) {
        lines.push([self.escape(sec.id), self.escape(sec.titulo), "", "", "", "NO"].join(","));
        return;
      }
      sec.items.forEach(it => {
        lines.push([
          self.escape(sec.id),
          self.escape(sec.titulo),
          self.escape(it.codigo),
          self.escape(it.ref),
          self.escape(it.desc),
          it.amarillo ? "SI" : "NO"
        ].join(","));
      });
    });
    return lines.join("\n");
  },

  fromVersiones(versList) {
    const self = this;
    const lines = ["ID_Version,Fecha,Documento,Version_Anterior,Version_Nueva,Autor,Motivo_Cambio"];
    (versList || []).forEach(v => {
      lines.push([
        self.escape(v.ID_Version),
        self.escape(v.Fecha),
        self.escape(v.Documento),
        self.escape(v.Version_Anterior),
        self.escape(v.Version_Nueva),
        self.escape(v.Autor),
        self.escape(v.Motivo_Cambio)
      ].join(","));
    });
    return lines.join("\n");
  },

  toVersiones(csvText) {
    const rows = this.parseRows(csvText);
    if (rows.length <= 1) return [];
    const list = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[0]) continue;
      list.push({
        ID_Version: r[0] || "",
        Fecha: r[1] || "",
        Documento: r[2] || "",
        Version_Anterior: r[3] || "",
        Version_Nueva: r[4] || "",
        Autor: r[5] || "",
        Motivo_Cambio: r[6] || ""
      });
    }
    return list;
  },

  async loadTemplateFromDriveOrLocal(currentTemplate, localCsvPath = "plantillas.csv") {
    const tpl = Object.assign({
      versiones: { R01: "05", R02: "02", R03: "02" },
      logoDataUrl: "",
      logoEcaDataUrl: "",
      secciones: []
    }, currentTemplate || {});

    const parentWin = (window.parent && window.parent !== window) ? window.parent : window;
    const api = parentWin.DriveAPI;
    const bridge = parentWin.UvieDrive;
    const dm = parentWin.DriveManager;

    if (api && bridge && dm && dm.rootFolderId) {
      try {
        const [plantillasFolder, remoteLogos, legacyTpl] = await Promise.all([
          api.findFolder("plantillas", dm.rootFolderId),
          bridge.readJsonFile("Configuracion-Logos", "logos.json", null),
          bridge.readJsonFile("Plantilla-Versiones", "plantilla-vigente.json", null)
        ]);

        if (plantillasFolder) {
          const [remoteCsv, remoteMeta] = await Promise.all([
            bridge.findFileInFolder(plantillasFolder.id, "plantillas.csv"),
            bridge.findFileInFolder(plantillasFolder.id, "versiones-meta.json")
          ]);

          if (remoteCsv) {
            const csvText = await api.getFileText(remoteCsv.id);
            const parsed = this.toSecciones(csvText);
            if (parsed.length > 0) tpl.secciones = parsed;
          }
          if (remoteMeta) {
            const meta = JSON.parse(await api.getFileText(remoteMeta.id));
            if (meta && typeof meta === "object") {
              tpl.versiones = Object.assign({}, tpl.versiones, meta);
            }
          }
        } else if (legacyTpl && Array.isArray(legacyTpl.secciones) && legacyTpl.secciones.length > 0) {
          Object.assign(tpl, legacyTpl);
        }

        if (remoteLogos) {
          tpl.logoDataUrl = remoteLogos.logoDataUrl || "";
          tpl.logoEcaDataUrl = remoteLogos.logoEcaDataUrl || "";
        }
      } catch (e) {
        console.warn("Error cargando plantilla CSV desde Drive:", e);
      }
    }

    if (!tpl.secciones || tpl.secciones.length === 0) {
      try {
        const res = await fetch(localCsvPath);
        if (res.ok) {
          const csvText = await res.text();
          const parsed = this.toSecciones(csvText);
          if (parsed.length > 0) tpl.secciones = parsed;
        }
      } catch (e) {
        console.warn("No se pudo cargar CSV local:", e);
      }
    }

    return tpl;
  }
};

