/* ================= PLANTILLA BASE EXACTA (DI-PP-15-R01 V05) ================= */
const DEFAULT_TEMPLATE = {
  versiones: { R01: "05", R02: "02", R03: "02" },
  logoDataUrl: "",
  logoEcaDataUrl: "",
  secciones: [
    { id: "2", titulo: "2. Documentación", items: [
      { codigo: "2.1", ref: "RTCR 458:2011", desc: "Se cuenta con planos actualizados de la instalación eléctrica (incluye planos unifilares, planos de alarmas, etc)", amarillo: false },
      { codigo: "2.2", ref: "RTCR 458:2011", desc: "Se cuenta con documentación adicional como memoria de cálculos, especificaciones, manuales de equipos, certificaciones de equipos, bitácora de mantenimiento, etc.", amarillo: false }
    ]},
    { id: "3", titulo: "3. Transformadores principales y Acometida", items: [
      { codigo: "3.1", ref: "NFPA 70 450.11", desc: "Se cuenta con placa de datos en su lugar y tiene los datos completos y visibles", amarillo: false },
      { codigo: "3.2", ref: "RTCR 458:2011", desc: "El transformador, componentes y conexiones están debidamente rotulados", amarillo: false },
      { codigo: "3.3", ref: "RTCR 458:2011", desc: "El estado físico del transformador es adecuado, no presenta fugas, corrosión o daño físico", amarillo: false },
      { codigo: "3.4", ref: "NFPA 70 450.6 450.10 450.41", desc: "El tranformador cumple con los requisitos de instalación establecidos en la normativa técnica", amarillo: false },
      { codigo: "3.5", ref: "AR-NT-SUINAC", desc: "Los componentes de la acometida son Certificados según lo establecido por NFPA", amarillo: false },
      { codigo: "3.6", ref: "AR-NT-SUINAC", desc: "La acometida cumple las disposiciones de altura y distanciamiento", amarillo: false },
      { codigo: "3.7", ref: "AR-NT-SUINAC", desc: "Se cuenta con un medio de desconexión apropiado, ubicado adecuadamente y protegido contra la intemperie", amarillo: false },
      { codigo: "3.8", ref: "AR-NT-SUINAC", desc: "El sistema de puesta a tierra es accesible para inspección, pruebas y mantenimiento.", amarillo: false }
    ]},
    { id: "4", titulo: "4. Sistema de puesta a Tierra", items: [
      { codigo: "4.1", ref: "NFPA 70 250.52 AR-NT-SUINAC", desc: "El sistema de puesta a tierra cumple con los requisitos de la instalación establecidos en la normativa técnica", amarillo: false },
      { codigo: "4.2", ref: "NFPA 70 250.66 250.64", desc: "El estado físico del sistema de puesta a tierra es el adecuado (no presenta evidencia de daño físico, corrosión o falso contacto)", amarillo: false },
      { codigo: "4.3", ref: "NFPA 70 250.64 AR-NT-SUINAC", desc: "Los registros cumplen con las dimensiones y requerimientos constructivos y buen estado de conservación", amarillo: false },
      { codigo: "4.4", ref: "NFPA 70 250.53 (A)(2) excepción", desc: "Cumple la medición de la puesta a tierra con el rango aceptable para este tipo de instalación", amarillo: false },
      { codigo: "4.5", ref: "NFPA 70 250.4", desc: "Se cumple con que la intensidad de corriente en el conductor de puesta a tierra sea cero en cada conductor", amarillo: false },
      { codigo: "4.6", ref: "NFPA 70 250.7", desc: "Se presenta continuidad entre los conductores de tierras y conexiones equipotenciales", amarillo: false }
    ]},
    { id: "5", titulo: "5. Sistemas contra descargas atmosféricas directas", items: [
      { codigo: "5.1", ref: "RTCR 458:2011", desc: "Cumple la edificación con el requerimiento de contar con un sistema contra descargas atmosféricas.", amarillo: false },
      { codigo: "5.2", ref: "RTCR 458:2011", desc: "Las condiciones, conexión y el estado de la instalación cumplen los requisitos", amarillo: false },
      { codigo: "5.3", ref: "RTCR 458:2011", desc: "Cumple la malla de tierras con los valores requeridos para el correcto funcionamiento del sistema de descargas atmosféricas instalado", amarillo: false }
    ]},
    { id: "6", titulo: "6. Espacios físicos para los equipos y cuartos eléctricos", items: [
      { codigo: "6.1", ref: "NFPA 70 110.26 (a), (e) y (f)", desc: "Se cumplen con los volúmenes de espacio de trabajo y espacios dedicados a equipos eléctricos", amarillo: false },
      { codigo: "6.2", ref: "NFPA 70 110.26 (d)", desc: "Se cumplen los requisitos de acceso e iluminación para los cuartos eléctricos", amarillo: false }
    ]},
    { id: "7", titulo: "7. Transformadores de baja tensión", items: [
      { codigo: "7.1", ref: "NFPA 70 450.2 450.11", desc: "La placa de datos se encuentra en su lugar y tiene los datos completos y visibles", amarillo: false },
      { codigo: "7.2", ref: "NFPA 70 450.12", desc: "El transformador, componentes y conexiones están debidamente rotulados", amarillo: false },
      { codigo: "7.3", ref: "NFPA 70 450.8", desc: "El estado físico del transformador es el adecuado, no presenta evidencia de corrosión o daño físico", amarillo: false },
      { codigo: "7.4", ref: "NFPA 70 450.9 550.21", desc: "Cumple con los requisitos de montaje y ventilación", amarillo: false },
      { codigo: "7.5", ref: "NFPA 70 240.3 240.21 450.3", desc: "El transformador cuenta con las protecciones y cables alimentadores adecuados", amarillo: false }
    ]},
    { id: "8", titulo: "8. Tableros y protecciones", items: [
      { codigo: "8.1", ref: "NFPA 70 110.28 408.58", desc: "Las placas de datos del tablero se encuentran en su lugar y tienen los datos completos y visibles", amarillo: false },
      { codigo: "8.2", ref: "NFPA 70 110.16 110.22 408.4", desc: "Cumple la rotulación del tablero con la información necesaria y suficiente para su operación segura", amarillo: false },
      { codigo: "8.3", ref: "RTCR 458:2011", desc: "El estado físico exterior del tablero se encuentra en condiciones óptimas de seguridad y su correcta operación para las personas", amarillo: false },
      { codigo: "8.4", ref: "RTCR 458:2011", desc: "El estado físico interior del tablero se encuentra en condiciones óptimas de seguridad y su correcta operación para las personas", amarillo: false },
      { codigo: "8.5", ref: "NFPA 70 110.26 408.18", desc: "Cumple con los requisitos de montaje y ubicación", amarillo: false },
      { codigo: "8.6", ref: "NFPA 70 310.120", desc: "Están los circuitos y tuberías correctamente identificados y rotulados", amarillo: false },
      { codigo: "8.7", ref: "NFPA 70 250.4 250.8 408.22", desc: "Se cumple con el requisito de protección por falla a tierra en la instalación", amarillo: false },
      { codigo: "8.8", ref: "NFPA 70 230.95 408.37", desc: "Se cumple con el requisito de instalar interruptores con protección de falla a tierra (GFCI) en zonas húmedas", amarillo: false },
      { codigo: "8.9", ref: "NFPA 70 408.30", desc: "Los interruptores cumplen con la capacidad nominal de acuerdo a los cables. Es coincidente con la carga", amarillo: false },
      { codigo: "8.10", ref: "NFPA 70 240.12 517.19", desc: "Se cumple con los requisitos de coordinación de protecciones", amarillo: false },
      { codigo: "8.11", ref: "NFPA 70 250", desc: "Se presenta continuidad eléctrica entre barra de neutro y barra de tierra", amarillo: false },
      { codigo: "8.12", ref: "NFPA 70 110.12(A) 408.7", desc: "Las aberturas no utilizadas se encuentran cerradas adecuadamente", amarillo: false },
      { codigo: "8.13", ref: "NFPA 70 110.14", desc: "Los conductores se encuentran conectados en las terminales y empalmes de manera adecuada", amarillo: false }
    ]},
    { id: "9", titulo: "9. Conductores", items: [
      { codigo: "9.1", ref: "NFPA 70 300.4", desc: "Se encuentran los conductores en buen estado de conservación", amarillo: false },
      { codigo: "9.2", ref: "NFPA 70 210.5 215.12", desc: "Existen rotulación para identificación de conductores de fases, neutro y de tierras, clara y evidente", amarillo: false },
      { codigo: "9.3", ref: "NFPA 70 300.3", desc: "Cumple la medición de resistencia de aislamiento de bajo voltaje en los de conductores de alimentadores y subalimentadores", amarillo: false },
      { codigo: "9.4", ref: "NFPA 70 215 230 310", desc: "Los conductores están dimensionados de acuerdo a la carga", amarillo: false },
      { codigo: "9.5", ref: "NFPA 70 400", desc: "Se usan las extensiones de manera correcta y son certificadas", amarillo: false }
    ]},
    { id: "10", titulo: "10. Canalizaciones, cajas de registro y de conexiones", items: [
      { codigo: "10.1", ref: "NFPA 70 300.7", desc: "Cumplen los requisitos de accesibilidad y conservación las canalizaciones y registros de la instalación", amarillo: false },
      { codigo: "10.2", ref: "NFPA 70 300.11", desc: "Están los soportes instalados y conservados de manera correcta", amarillo: false },
      { codigo: "10.3", ref: "NFPA 70 300.4 300.5 300.10", desc: "Están las canalizaciones, conexiones y cajas de registro protegidas de daños mecánicos en los pasos de muros y suelos", amarillo: false },
      { codigo: "10.4", ref: "NFPA 70 300.17", desc: "Cumplen las canalizaciones, cajas de registro y conexiones los requerimientos de dimensionado y llenado", amarillo: false },
      { codigo: "10.5", ref: "NFPA 70 300.15", desc: "Cuenta con terminaciones adecuadas en las cajas de distribución", amarillo: false }
    ]},
    { id: "11", titulo: "11. Receptáculos y apagadores", items: [
      { codigo: "11.1", ref: "NFPA 70 404 406", desc: "Las condiciones y el estado de la instalación cumple los requisitos", amarillo: false },
      { codigo: "11.2", ref: "NFPA 70 404 406", desc: "El montaje de los accesorios eléctricos permite su operación de manera segura", amarillo: false },
      { codigo: "11.3", ref: "NFPA 70 404 406", desc: "Corresponden los accesorios eléctricos al uso final que se les está dando", amarillo: false },
      { codigo: "11.4", ref: "NFPA 70 210.8(B)", desc: "Los receptáculos cuentan con protección GFCI en lugares húmedos", amarillo: false }
    ]},
    { id: "12", titulo: "12. Motores", items: [
      { codigo: "12.1", ref: "NFPA 70 430.6(A)(2)", desc: "Está la placa de datos legible y disponible en el equipo", amarillo: false },
      { codigo: "12.2", ref: "NFPA 70 430.7", desc: "Cumple con los requisitos de rotulación mínima requerida", amarillo: false },
      { codigo: "12.3", ref: "NFPA 70 430.10 430.11 430.12", desc: "El estado físico del equipo es tal que no representa un riesgo para el personal que lo opera o lo rodea", amarillo: false },
      { codigo: "12.4", ref: "NFPA 70 430.14", desc: "Es el montaje y ventilación segura", amarillo: false },
      { codigo: "12.5", ref: "NFPA 70 430.6", desc: "Cuenta con las protecciones, controles y cables acordes con sus características eléctricas", amarillo: false }
    ]},
    { id: "13", titulo: "13. UPS", items: [
      { codigo: "13.1", ref: "RTCR 458:2011", desc: "Está la placa de datos legible y disponible en el equipo", amarillo: false },
      { codigo: "13.2", ref: "RTCR 458:2011", desc: "Cumple con los requisitos de rotulación mínima requerida", amarillo: false },
      { codigo: "13.3", ref: "RTCR 458:2011", desc: "El estado físico del equipo es tal que no representa un riesgo para el personal que lo opera o lo rodea", amarillo: false },
      { codigo: "13.4", ref: "RTCR 458:2011", desc: "Es el montaje y ventilación segura", amarillo: false },
      { codigo: "13.5", ref: "RTCR 458:2011", desc: "Cuenta con las protecciones, controles y cables acordes con sus características eléctricas", amarillo: false }
    ]},
    { id: "14", titulo: "14. Equipos de aire acondicionado y ventilación", items: [
      { codigo: "14.1", ref: "NFPA 70 440.4", desc: "Está la placa de datos legible y disponible en el equipo", amarillo: false },
      { codigo: "14.2", ref: "NFPA 70 440.5", desc: "Cumple con los requisitos de rotulación mínima requerida", amarillo: false },
      { codigo: "14.3", ref: "NFPA 70 440", desc: "El estado físico del equipo es tal que no representa un riesgo para el personal que lo opera o lo rodea", amarillo: false },
      { codigo: "14.4", ref: "NFPA 70 440", desc: "Es el montaje y ventilación segura", amarillo: false },
      { codigo: "14.5", ref: "NFPA 70 440.31 440.51 440.21", desc: "Cuenta con las protecciones, controles y cables acordes con sus características eléctricas", amarillo: false }
    ]},
    { id: "15", titulo: "15. Generador de emergencia", items: [
      { codigo: "15.1", ref: "NFPA 70 445.11", desc: "Está la placa de datos legible y disponible en el equipo", amarillo: false },
      { codigo: "15.2", ref: "NFPA 70 700.5", desc: "Cumple con los requisitos de rotulación mínima requerida", amarillo: false },
      { codigo: "15.3", ref: "NFPA 70 445.12 445.14 445.15", desc: "El estado físico del equipo es tal que no representa un riesgo para el personal que lo opera o lo rodea", amarillo: false },
      { codigo: "15.4", ref: "NFPA 70 445.10", desc: "Es el montaje y ventilación segura", amarillo: false },
      { codigo: "15.5", ref: "NFPA 70 700.6 445.12 445.13", desc: "Cuenta con las protecciones, controles y cables acordes con sus características eléctricas", amarillo: false },
      { codigo: "15.6", ref: "NFPA 70 700.12", desc: "Cuenta con un sistema de corte automático de alimentación de combustible", amarillo: false }
    ]},
    { id: "16", titulo: "16. Sistemas de emergencia", items: [
      { codigo: "16.1", ref: "RNPCIB", desc: "La instalación requiere de un sistema de incendios. En caso positivo, cuenta con este sistema", amarillo: false },
      { codigo: "16.2", ref: "RNPCIB", desc: "La instalación requiere de un sistema de iluminación de emergencia. En caso positivo, cuenta con este sistema", amarillo: false },
      { codigo: "16.3", ref: "RNPCIB", desc: "La instalación requiere de un sistema de rótulos de salida. En caso positivo, cuenta con este sistema", amarillo: false }
    ]},
    { id: "17", titulo: "17. Estaciones de servicio", items: [
      { codigo: "17.1", ref: "NFPA 70 514.3 500.1", desc: "Confirme la aplicación del artículo 514 y la clasificación del área, clase, división o zona y grupo. Indíquelo en comentarios", amarillo: false },
      { codigo: "17.2", ref: "NFPA 70 501.10 514.4 514.7 514.8", desc: "Verifique los métodos de cableado. Indique en comentarios", amarillo: false },
      { codigo: "17.3", ref: "NFPA 70 501.15 514.9", desc: "Verifique que los sellos estén adecuadamente instalados. Indique en comentarios", amarillo: false },
      { codigo: "17.4", ref: "NFPA 70 501.10", desc: "Verifique que las conexiones flexibles deben ser listadas y aprobadas para su uso según la clase.", amarillo: false },
      { codigo: "17.5", ref: "NFPA 70 501.30", desc: "Verifique la puesta a tierra y unión según la clase", amarillo: false },
      { codigo: "17.6", ref: "NFPA 70 514.11", desc: "Verifique que el circuito de emergencia y el desconectador principal desconecte todos los conductores", amarillo: false },
      { codigo: "17.7", ref: "NFPA 70 501.140", desc: "Los cordones flexibles y tomacorrientes están aprobados", amarillo: false },
      { codigo: "17.8", ref: "NFPA 70 501.150", desc: "Los sistemas de señalización, alarma, comunicación y control remoto cumplen la instalación", amarillo: false },
      { codigo: "17.9", ref: "NFPA 70 501.130", desc: "Las luminarias son certificadas y cumplen para la clase y división donde se encuentran instaladas", amarillo: false }
    ]}
  ]
};

const DEFAULT_INSPECTORES = [
  { Inspector_ID: "INSP-01", Nombre: "Carlos Alberto Molina Chacón", Carne: "IMI-14208", CAPDEE: "94", Rol: "Admin", PIN: "1234", Activo: "SI" }
];

/* ================= ESTADO & INDEXEDDB ================= */
const LS_CFG = "uvie_cfg_v1";
const LS_TPL = "uvie_tpl_v1";
const LS_USERS = "uvie_users_v1";
const LS_VERS = "uvie_vers_v1";
const LS_DRIVE_INDEX = "uvie_drive_idx_v1";

let state = {
  cfg: JSON.parse(localStorage.getItem(LS_CFG) || '{"url":"","key":""}'),
  template: JSON.parse(localStorage.getItem(LS_TPL) || "null") || structuredClone(DEFAULT_TEMPLATE),
  inspectores: JSON.parse(localStorage.getItem(LS_USERS) || "null") || structuredClone(DEFAULT_INSPECTORES),
  versiones: JSON.parse(localStorage.getItem(LS_VERS) || "[]"),
  driveInspecciones: JSON.parse(localStorage.getItem(LS_DRIVE_INDEX) || "[]"),
  localInspecciones: [],
  currentUser: null,
  activeInsp: null
};

function ensureCurrentUser() {
  if (!state.currentUser) {
    state.currentUser = state.inspectores[0] || DEFAULT_INSPECTORES[0];
  }
  return state.currentUser;
}

let dbPromise = null;
function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open("UVIE_OI059_DB", 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("inspecciones")) {
        db.createObjectStore("inspecciones", { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function idbGetAll() {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction("inspecciones", "readonly");
    const req = tx.objectStore("inspecciones").getAll();
    req.onsuccess = () => res(req.result || []);
    req.onerror = () => rej(req.error);
  });
}

async function idbPut(obj) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction("inspecciones", "readwrite");
    tx.objectStore("inspecciones").put(obj);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

async function idbGet(id) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction("inspecciones", "readonly");
    const req = tx.objectStore("inspecciones").get(id);
    req.onsuccess = () => res(req.result || null);
    req.onerror = () => rej(req.error);
  });
}

/* ================= UTILIDADES ================= */
function toast(msg, ms = 3200) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.style.display = "none"; }, ms);
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function fmtDateCR(iso) {
  if (!iso) return "";
  if (iso.includes("/")) return iso;
  const p = iso.split("-");
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0].slice(-2)}` : iso;
}

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function compressImage(file, maxW = 1000, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* ================= CONEXIÓN GOOGLE DRIVE (APPS SCRIPT) ================= */
async function apiGet(params) {
  if (!state.cfg.url || !state.cfg.key) throw new Error("Falta configurar URL y API_KEY de Google Drive.");
  const qs = new URLSearchParams({ ...params, key: state.cfg.key });
  const r = await fetch(`${state.cfg.url}?${qs.toString()}`);
  const data = await r.json();
  if (!data.ok) throw new Error(data.error || "Error en Drive");
  return data;
}

async function apiPost(payload) {
  if (!state.cfg.url || !state.cfg.key) throw new Error("Falta configurar URL y API_KEY de Google Drive.");
  const r = await fetch(state.cfg.url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...payload, key: state.cfg.key })
  });
  const data = await r.json();
  if (!data.ok) throw new Error(data.error || "Error guardando en Drive");
  return data;
}

async function syncAll(silent = false) {
  ensureCurrentUser();
  const pill = document.getElementById("sync-status");
  if (!state.cfg.url || !state.cfg.key) {
    if (pill) { pill.textContent = "Sin Drive"; pill.className = "badge b-warn"; }
    if (!silent) toast("Configura primero la URL y API_KEY en Configuracion-Logos");
    return;
  }
  try {
    if (pill) { pill.textContent = "Sincronizando..."; pill.className = "badge b-muted"; }
    state.localInspecciones = await idbGetAll();
    for (const insp of state.localInspecciones) {
      if (insp.pendienteSync) {
        const res = await apiPost({
          action: "saveInspeccion",
          inspeccion: insp,
          usuario: state.currentUser.Nombre,
          rol: state.currentUser.Rol
        });
        insp.driveFileId = res.fileId;
        insp.pendienteSync = false;
        await idbPut(insp);
      }
    }
    const data = await apiGet({
      action: "initData",
      rol: state.currentUser.Rol,
      inspectorId: state.currentUser.Inspector_ID
    });
    if (data.inspectores) {
      state.inspectores = data.inspectores;
      localStorage.setItem(LS_USERS, JSON.stringify(state.inspectores));
    }
    if (data.inspecciones) {
      state.driveInspecciones = data.inspecciones;
      localStorage.setItem(LS_DRIVE_INDEX, JSON.stringify(state.driveInspecciones));
    }
    if (data.versiones) {
      state.versiones = data.versiones;
      localStorage.setItem(LS_VERS, JSON.stringify(state.versiones));
    }
    if (data.plantillaVigente) {
      state.template = data.plantillaVigente;
      localStorage.setItem(LS_TPL, JSON.stringify(state.template));
    }
    if (pill) { pill.textContent = "Drive OK"; pill.className = "badge b-ok"; }
    if (!silent) toast("Sincronizado con Google Drive");
  } catch (e) {
    if (pill) { pill.textContent = "Offline"; pill.className = "badge b-warn"; }
    if (!silent) toast("Error de sincronización: " + e.message, 4500);
  }
}

/* ================= GENERACIÓN DE PDF (R01, R02, R03) ================= */
function abrirPreviewPDF(tipo) {
  if (typeof leerCamposGeneralesAlEstado === "function") {
    leerCamposGeneralesAlEstado();
  }
  const insp = state.activeInsp;
  if (!insp) return;
  if (tipo === "R02" && insp.resultado !== "Aprobado") {
    return toast("R02 (Certificado) solo aplica cuando el resultado es Aprobado.");
  }
  if (tipo === "R03" && insp.resultado !== "Condicionado" && insp.resultado !== "No Aprobado") {
    return toast("R03 (Boleta) solo aplica cuando el resultado es Condicionado o No Aprobado.");
  }

  const area = document.getElementById("print-area");
  if (tipo === "R01") area.innerHTML = renderHTML_R01(insp);
  if (tipo === "R02") area.innerHTML = renderHTML_R02(insp);
  if (tipo === "R03") area.innerHTML = renderHTML_R03(insp);

  document.getElementById("preview-title").textContent = `Vista Previa ${tipo} - ${insp.general.consecutivo || ""}`;
  document.getElementById("preview-modal").classList.remove("hidden");
}

function cerrarPreview() {
  document.getElementById("preview-modal").classList.add("hidden");
}

function pdfHeaderHTML(titulo, codigo, version) {
  const snap = (state.activeInsp && state.activeInsp.plantillaSnapshot) || {};
  const logoEmp = snap.logoDataUrl || state.template.logoDataUrl || "";
  const logoEca = snap.logoEcaDataUrl || state.template.logoEcaDataUrl || "";
  const ecaCell = logoEca ? `<td class="pdf-logo-cell"><img src="${logoEca}" alt="Logo ECA"></td>` : "";

  return `<table class="pdf-header">
    <tr>
      <td class="pdf-logo-cell">${logoEmp ? `<img src="${logoEmp}" alt="Logo Empresa">` : `<span style="color:#9ca3af;">LOGO</span>`}</td>
      <td class="pdf-title-cell">${esc(titulo)}<br>Decreto Ejecutivo N° 36979 MEIC - RTCR 458:2011</td>
      ${ecaCell}
      <td class="pdf-meta-cell"><strong>Versión:</strong> ${esc(version)}<br><strong>Código:</strong> ${esc(codigo)}</td>
    </tr>
  </table>`;
}

function renderHTML_R01(insp) {
  const g = insp.general;
  const tpl = insp.plantillaSnapshot || state.template;
  const v = insp.versionesUsadas.R01 || tpl.versiones.R01;

  let html = pdfHeaderHTML("Informe de la condición de la instalación eléctrica", "DI-PP-15-R01", v);
  html += `<div class="pdf-sec-title">1. Datos Generales</div>
  <table class="pdf-table">
    <tr><td><strong>Consecutivo:</strong></td><td colspan="3">${esc(g.consecutivo)}</td></tr>
    <tr><td><strong>Fecha verificación:</strong></td><td>${esc(fmtDateCR(g.fechaVerificacion))}</td><td><strong>Fecha emisión:</strong></td><td>${esc(fmtDateCR(g.fechaEmision))}</td></tr>
    <tr><td><strong>Nombre del verificador:</strong></td><td colspan="3">${esc(insp.inspector.nombre)}</td></tr>
    <tr><td><strong>Nombre establecimiento:</strong></td><td colspan="3">${esc(g.nombreEstablecimiento)}</td></tr>
    <tr><td><strong>Razón Social:</strong></td><td>${esc(g.razonSocial)}</td><td><strong>Cédula jurídica:</strong></td><td>${esc(g.cedulaJuridica)}</td></tr>
    <tr><td><strong>Representante legal:</strong></td><td>${esc(g.representanteLegal)}</td><td><strong>Cédula identidad:</strong></td><td>${esc(g.cedulaIdentidad)}</td></tr>
    <tr><td><strong>Teléfono:</strong></td><td>${esc(g.telefono)}</td><td><strong>Correo electrónico:</strong></td><td>${esc(g.correo)}</td></tr>
    <tr><td><strong>N° de catastro:</strong></td><td>${esc(g.catastro)}</td><td><strong>Tipo de actividad:</strong></td><td>${esc(g.tipoActividad)}</td></tr>
    <tr><td><strong>Tipo de Uso:</strong></td><td>${esc(g.tipoUso)}</td><td><strong>Tamaño Empresa (Ley 8262):</strong></td><td>${esc(g.tamanoEmpresa)}</td></tr>
    <tr><td><strong>Coordenadas Geográficas:</strong></td><td colspan="3">Norte: ${esc(g.coordNorte)} &nbsp;&nbsp;|&nbsp;&nbsp; Este: ${esc(g.coordEste)}</td></tr>
    <tr><td><strong>Provincia / Cantón / Distrito:</strong></td><td colspan="3">${esc(g.provincia)} / ${esc(g.canton)} / ${esc(g.distrito)}</td></tr>
    <tr><td><strong>Dirección exacta:</strong></td><td colspan="3">${esc(g.direccionExacta)}</td></tr>
    <tr><td><strong>Año construcción/remodelación:</strong></td><td>${esc(g.anioConstruccion)}</td><td><strong>Capacidad instalada (kVA):</strong></td><td>${esc(g.capacidadKVA)}</td></tr>
    <tr><td><strong>Tensión de servicio (kV):</strong></td><td>${esc(g.tensionServicio)}</td><td><strong>Tensión utilizada (V):</strong></td><td>${esc(g.tensionUtilizada)}</td></tr>
  </table>
  <table class="pdf-table">
    <tr><th colspan="4">Detalle del permiso de funcionamiento del Ministerio de Salud</th></tr>
    <tr><td><strong>N° Permiso:</strong></td><td>${esc(g.numPermisoMS)}</td><td><strong>Código CIIU (M.S.):</strong></td><td>${esc(g.ciiu)}</td></tr>
    <tr><td><strong>Clasificación de riesgo:</strong></td><td>${esc(g.riesgoMS)}</td><td><strong>Reunión >=100 / Áreas Pelig.:</strong></td><td>100+: ${esc(g.sitio100)} | Pelig.: ${esc(g.areasPeligrosas)}</td></tr>
    <tr><th colspan="4">Detalle de Profesionales registrados en la obra eléctrica</th></tr>
    <tr><td><strong>Última verificación (${esc(g.fechaUltVer)}):</strong></td><td>${esc(g.profUltVer)}</td><td><strong>Carné:</strong></td><td>${esc(g.carneUltVer)}</td></tr>
    <tr><td><strong>Profesional de diseño:</strong></td><td>${esc(g.profDiseno)}</td><td><strong>Carné:</strong></td><td>${esc(g.carneDiseno)}</td></tr>
    <tr><td><strong>Profesional de construcción:</strong></td><td>${esc(g.profConstruccion)}</td><td><strong>Carné:</strong></td><td>${esc(g.carneConstruccion)}</td></tr>
    <tr><td><strong>Comentarios:</strong></td><td colspan="3">${esc(g.comentariosProf)}</td></tr>
    <tr><th colspan="4">EPP, Equipos de medición y Procedimiento</th></tr>
    <tr><td><strong>EPP:</strong></td><td>${esc(g.epp)}</td><td><strong>Otras medidas:</strong></td><td>${esc(g.otrasMedidas)}</td></tr>
    <tr><td><strong>Equipos:</strong></td><td colspan="3">${esc(g.equiposMedicion)}</td></tr>
    <tr><td><strong>Herramientas:</strong></td><td colspan="3">${esc(g.herramientas)}</td></tr>
    <tr><td><strong>Req. reglamentación empresa:</strong></td><td>${esc(g.reqEmpresa)}</td><td><strong>Persona que acompañó:</strong></td><td>${esc(g.acompanante)}</td></tr>
    <tr><td><strong>Desviaciones o hallazgos:</strong></td><td colspan="3">${esc(g.desviaciones)}</td></tr>
    <tr><td><strong>Métodos y Procedimientos:</strong></td><td colspan="3">${esc(g.procedimiento)}</td></tr>
  </table>`;

  tpl.secciones.forEach(sec => {
    html += `<div class="pdf-sec-title">${esc(sec.titulo)}</div>
    <table class="pdf-table">
      <thead><tr><th style="width:36px;">Ítem</th><th style="width:105px;">Artículo de decreto</th><th>Aspectos a evaluar</th><th style="width:42px;text-align:center;">Cumple</th><th style="width:48px;text-align:center;">NO Cumple</th><th style="width:36px;text-align:center;">N/A</th></tr></thead>
      <tbody>`;
    sec.items.forEach(it => {
      const st = insp.items[it.codigo] || { estado: "", evidencias: [] };
      const rowCls = it.amarillo ? (st.estado === "NO Cumple" ? "pdf-row-yellow-red" : "pdf-row-yellow") : "";
      html += `<tr class="${rowCls}">
        <td><strong>${esc(it.codigo)}</strong></td>
        <td>${esc(it.ref)}</td>
        <td>${esc(it.desc)}</td>
        <td style="text-align:center;"><strong>${st.estado==='Cumple'?'X':''}</strong></td>
        <td style="text-align:center;"><strong>${st.estado==='NO Cumple'?'X':''}</strong></td>
        <td style="text-align:center;"><strong>${st.estado==='N/A'?'X':''}</strong></td>
      </tr>`;
      if (st.evidencias && st.evidencias.length) {
        html += `<tr class="pdf-ev-row"><td colspan="6">
          <strong>Evidencia Ítem ${esc(it.codigo)}:</strong>
          <div class="pdf-ev-grid" style="margin-top:4px;">
            ${st.evidencias.map((ev, i) => `<div class="pdf-ev-item">
              ${ev.dataUrl ? `<img src="${ev.dataUrl}">` : ""}
              <div><strong>Evidencia ${i+1}:</strong> ${esc(ev.texto || "Sin descripción")}</div>
            </div>`).join("")}
          </div>
        </td></tr>`;
      }
    });
    html += `<tr><td colspan="6"><strong>Observaciones:</strong> ${esc(insp.seccionesObs[sec.id] || "")}</td></tr>
    </tbody></table>`;
  });

  html += `<div class="avoid-break" style="margin-top:8px;">
    <table class="pdf-table">
      <tr>
        <th style="width:130px;">RESULTADO</th>
        <td style="text-align:center;">Aprobado: <strong>[${insp.resultado==='Aprobado'?'X':' '}]</strong></td>
        <td style="text-align:center;">Condicionado: <strong>[${insp.resultado==='Condicionado'?'X':' '}]</strong></td>
        <td style="text-align:center;">No Aprobado: <strong>[${insp.resultado==='No Aprobado'?'X':' '}]</strong></td>
      </tr>
      <tr><td><strong>Nombre del Verificador</strong></td><td colspan="3">${esc(insp.inspector.nombre)}</td></tr>
      <tr><td><strong>Carné del profesional</strong></td><td>${esc(insp.inspector.carne)}</td><td><strong>Número de CAPDEE</strong></td><td>${esc(insp.inspector.capdee)}</td></tr>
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
}

function renderHTML_R02(insp) {
  const g = insp.general;
  const v = insp.versionesUsadas.R02 || "02";
  const ff = (g.fechaFinalizacion || "").split("-");
  const dia = ff[2] || "", mes = ff[1] || "", anio = ff[0] || "";

  return pdfHeaderHTML("Certificado de conformidad de la verificación de la instalación eléctrica", "DI-PP-15-R02", v) + `
  <div class="pdf-sec-title">Datos del establecimiento</div>
  <table class="pdf-table">
    <tr><td><strong>Consecutivo:</strong></td><td colspan="3">${esc(g.consecutivo)}</td></tr>
    <tr><td><strong>Fecha de verificación:</strong></td><td>${esc(fmtDateCR(g.fechaVerificacion))}</td><td><strong>Fecha de emisión:</strong></td><td>${esc(fmtDateCR(g.fechaEmision))}</td></tr>
    <tr><td><strong>Nombre establecimiento:</strong></td><td colspan="3">${esc(g.nombreEstablecimiento)}</td></tr>
    <tr><td><strong>Razón Social:</strong></td><td>${esc(g.razonSocial)}</td><td><strong>Cédula jurídica:</strong></td><td>${esc(g.cedulaJuridica)}</td></tr>
    <tr><td><strong>Código CIIU:</strong></td><td>${esc(g.ciiu)}</td><td><strong>Tamaño empresa (ley 8262):</strong></td><td>Grande [${g.tamanoEmpresa==='Grande'?'X':' '}] &nbsp; Mediana [${g.tamanoEmpresa==='Mediana'?'X':' '}] &nbsp; Pequeña [${g.tamanoEmpresa==='Pequeña'?'X':' '}]</td></tr>
  </table>
  <div class="pdf-sec-title">Resultado de la verificación de la instalación eléctrica</div>
  <table class="pdf-table">
    <tr>
      <td style="width:95px;text-align:center;vertical-align:middle;font-weight:700;background:#dcfce7;">[X] Aprobado</td>
      <td>Esta Unidad de Verificación (UVIE) a cargo de la verificación de las instalaciones eléctricas valida con seguridad razonable que la instalación eléctrica, materiales y equipos no presentan un riesgo para las personas ni para la propiedad conforme a lo establecido en el decreto mencionado. Por lo tanto, da como APROBADO el informe de verificación de la instalación eléctrica. Este Organismo de Inspección debidamente acreditado emite este certificado de conformidad en cumplimiento a lo estipulado en el artículo 5.2.4.2 del Decreto Ejecutivo No. 36979-MEIC con sus reformas y la norma INTE/ISO 17020.</td>
    </tr>
  </table>
  <table class="pdf-table">
    <tr><th colspan="2">Datos de la instalación</th><th colspan="2">Datos del permiso sanitario de funcionamiento</th></tr>
    <tr><td><strong>Empresa distribuidora:</strong></td><td>${esc(g.empresaDistribuidora)}</td><td><strong>Número de permiso sanitario:</strong></td><td>${esc(g.numPermisoMS)}</td></tr>
    <tr><td><strong>NISE/Contrato:</strong></td><td>${esc(g.nise)}</td><td><strong>Sitio de reunión para 100 o más personas:</strong></td><td>Sí: [${g.sitio100==='Si'?'X':' '}] &nbsp;&nbsp; No: [${g.sitio100==='No'?'X':' '}]</td></tr>
    <tr><td><strong>Número medidor:</strong></td><td>${esc(g.numMedidor)}</td><td><strong>Contiene áreas peligrosas:</strong></td><td>Sí: [${g.areasPeligrosas==='Si'?'X':' '}] &nbsp;&nbsp; No: [${g.areasPeligrosas==='No'?'X':' '}]</td></tr>
    <tr><td colspan="4"><strong>Capacidad instalada (kVA):</strong> ${esc(g.capacidadKVA)} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Tensión de servicio (kV):</strong> ${esc(g.tensionServicio)} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Tensión utilizada (V):</strong> ${esc(g.tensionUtilizada)}</td></tr>
    <tr><td><strong>Fecha de finalización de la verificación:</strong></td><td colspan="3">Día: ${esc(dia)} &nbsp;&nbsp; Mes: ${esc(mes)} &nbsp;&nbsp; Año: ${esc(anio)}</td></tr>
    <tr><td><strong>Nombre de la unidad de verificación eléctrica:</strong></td><td colspan="3">Organismo de inspección de la Cámara de Empresarios del Combustible</td></tr>
    <tr><td><strong>Identificación del Organismo de inspección:</strong></td><td>OI-059</td><td><strong>Consecutivo del proyecto (UVIE):</strong></td><td>${esc(g.consecutivo)}</td></tr>
    <tr><td><strong>Nombre del profesional responsable:</strong></td><td colspan="3">${esc(insp.inspector.nombre)}</td></tr>
    <tr><td><strong>Número de carné:</strong></td><td>${esc(insp.inspector.carne)}</td><td><strong>Número CAPDEE:</strong></td><td>${esc(insp.inspector.capdee)}</td></tr>
    <tr><td><strong>Firma del profesional responsable (después del sello CFIA):</strong></td><td colspan="3"><div class="pdf-sign-box"></div></td></tr>
  </table>`;
}

function renderHTML_R03(insp) {
  const g = insp.general;
  const v = insp.versionesUsadas.R03 || "02";
  const isCond = insp.resultado === "Condicionado";
  const isNoAp = insp.resultado === "No Aprobado";

  return pdfHeaderHTML("Informe de la verificación de la instalación eléctrica", "DI-PP-15-R03", v) + `
  <div class="pdf-sec-title">Datos del establecimiento</div>
  <table class="pdf-table">
    <tr><td><strong>Consecutivo:</strong></td><td colspan="3">${esc(g.consecutivo)}</td></tr>
    <tr><td><strong>Fecha de verificación:</strong></td><td>${esc(fmtDateCR(g.fechaVerificacion))}</td><td><strong>Fecha de emisión:</strong></td><td>${esc(fmtDateCR(g.fechaEmision))}</td></tr>
    <tr><td><strong>Nombre establecimiento:</strong></td><td colspan="3">${esc(g.nombreEstablecimiento)}</td></tr>
    <tr><td><strong>Razón Social:</strong></td><td>${esc(g.razonSocial)}</td><td><strong>Cédula jurídica:</strong></td><td>${esc(g.cedulaJuridica)}</td></tr>
    <tr><td><strong>Código CIIU:</strong></td><td>${esc(g.ciiu)}</td><td><strong>Tamaño empresa (ley 8262):</strong></td><td>Grande [${g.tamanoEmpresa==='Grande'?'X':' '}] &nbsp; Mediana [${g.tamanoEmpresa==='Mediana'?'X':' '}] &nbsp; Pequeña [${g.tamanoEmpresa==='Pequeña'?'X':' '}]</td></tr>
  </table>
  <div class="pdf-sec-title">Resultado de la verificación de la instalación eléctrica</div>
  <table class="pdf-table">
    <tr>
      <td style="width:105px;text-align:center;vertical-align:middle;font-weight:700;${isCond?'background:#fef9c3;':''}">[${isCond?'X':' '}] Condicionada</td>
      <td>Esta UVIE a cargo de la verificación de las instalaciones eléctricas valida con seguridad razonable que las instalaciones eléctricas, materiales y equipos presentan algún riesgo subsanable para las personas o para la propiedad conforme con lo establecido en el decreto mencionado. Por lo tanto, da como CONDICIONADO el informe de verificación de la instalación eléctrica en el cual el propietario se compromete a realizar modificaciones correspondientes en un plazo de implementación de acuerdo con el artículo 5.2.8 del Decreto Ejecutivo 36979-MEIC.</td>
    </tr>
    <tr>
      <td style="width:105px;text-align:center;vertical-align:middle;font-weight:700;${isNoAp?'background:#fee2e2;':''}">[${isNoAp?'X':' '}] No aprobada</td>
      <td>El profesional a cargo de la verificación de las instalaciones eléctricas determina que las instalaciones eléctricas, materiales y equipos incumplen alguno de los numerales señalados en el artículo 5.2.3, 5.2.5.2 o 5.2.6.2 según corresponda del Anexo C o presentan un “Peligro inminente” o “Alto riesgo” para la vida y la seguridad de las personas conforme a lo establecido en el Anexo B del Decreto mencionado. Por lo tanto, da como NO APROBADO el informe de verificación de la instalación eléctrica.</td>
    </tr>
  </table>
  <table class="pdf-table">
    <tr><th colspan="2">Datos de la instalación</th><th colspan="2">Datos del permiso sanitario de funcionamiento</th></tr>
    <tr><td><strong>Empresa distribuidora:</strong></td><td>${esc(g.empresaDistribuidora)}</td><td><strong>Número de permiso sanitario:</strong></td><td>${esc(g.numPermisoMS)}</td></tr>
    <tr><td><strong>NISE/Contrato:</strong></td><td>${esc(g.nise)}</td><td><strong>Sitio de reunión para 100 o más personas:</strong></td><td>Sí: [${g.sitio100==='Si'?'X':' '}] &nbsp;&nbsp; No: [${g.sitio100==='No'?'X':' '}]</td></tr>
    <tr><td><strong>Número medidor:</strong></td><td>${esc(g.numMedidor)}</td><td><strong>Contiene áreas peligrosas:</strong></td><td>Sí: [${g.areasPeligrosas==='Si'?'X':' '}] &nbsp;&nbsp; No: [${g.areasPeligrosas==='No'?'X':' '}]</td></tr>
    <tr><td colspan="4"><strong>Capacidad instalada (kVA):</strong> ${esc(g.capacidadKVA)} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Tensión de servicio (kV):</strong> ${esc(g.tensionServicio)} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Tensión utilizada (V):</strong> ${esc(g.tensionUtilizada)}</td></tr>
    <tr><td><strong>Nombre de la unidad de verificación eléctrica:</strong></td><td colspan="3">Organismo de inspección de la Cámara de Empresarios del Combustible</td></tr>
    <tr><td><strong>Identificación del Organismo de inspección:</strong></td><td>OI-059</td><td><strong>Consecutivo del proyecto (UVIE):</strong></td><td>${esc(g.consecutivo)}</td></tr>
    <tr><td><strong>Nombre del profesional responsable:</strong></td><td colspan="3">${esc(insp.inspector.nombre)}</td></tr>
    <tr><td><strong>Número de carné:</strong></td><td>${esc(insp.inspector.carne)}</td><td><strong>Número CAPDEE:</strong></td><td>${esc(insp.inspector.capdee)}</td></tr>
    <tr><td><strong>Firma del profesional responsable (después del sello CFIA):</strong></td><td colspan="3"><div class="pdf-sign-box"></div></td></tr>
  </table>`;
}

