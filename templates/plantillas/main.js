function renderEditorPlantilla() {
  const tpl = state.template;
  document.getElementById("ver-r01").value = tpl.versiones.R01 || "05";
  document.getElementById("ver-r02").value = tpl.versiones.R02 || "02";
  document.getElementById("ver-r03").value = tpl.versiones.R03 || "02";

  const list = document.getElementById("plantilla-editor-list");
  list.innerHTML = tpl.secciones.map((sec, sIdx) => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <input type="text" value="${esc(sec.titulo)}" oninput="state.template.secciones[${sIdx}].titulo=this.value" style="font-weight:700;">
        <button class="btn btn-sm btn-ok" type="button" onclick="agregarItemPlantilla(${sIdx})">+ Ítem</button>
      </div>
      ${sec.items.map((it, iIdx) => `
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px;border:1px solid var(--border);border-radius:6px;margin-bottom:6px;${it.amarillo?'background:#fefce8;border-color:#eab308;':''}">
          <input type="text" value="${esc(it.codigo)}" style="width:65px;font-weight:700;" oninput="state.template.secciones[${sIdx}].items[${iIdx}].codigo=this.value">
          <input type="text" value="${esc(it.ref)}" style="width:180px;" oninput="state.template.secciones[${sIdx}].items[${iIdx}].ref=this.value">
          <input type="text" value="${esc(it.desc)}" style="flex:1 1 260px;" oninput="state.template.secciones[${sIdx}].items[${iIdx}].desc=this.value">
          <button class="btn btn-sm ${it.amarillo?'btn-warn':''}" type="button" onclick="toggleAmarillo(${sIdx},${iIdx})">${it.amarillo?'Amarillo: SÍ':'Amarillo: NO'}</button>
          <button class="btn btn-sm btn-bad" type="button" onclick="eliminarItemPlantilla(${sIdx},${iIdx})">X</button>
        </div>
      `).join("")}
    </div>
  `).join("");

  const tbv = document.getElementById("tbody-versiones");
  tbv.innerHTML = (state.versiones || []).slice().reverse().map(v => `
    <tr>
      <td>${esc(v.ID_Version)}</td><td>${esc(v.Fecha)}</td><td>${esc(v.Documento)}</td>
      <td>${esc(v.Version_Anterior)}</td><td>${esc(v.Version_Nueva)}</td>
      <td>${esc(v.Autor)}</td><td>${esc(v.Motivo_Cambio)}</td>
    </tr>
  `).join("") || `<tr><td colspan="7" style="text-align:center;color:var(--muted);">Sin cambios registrados aún.</td></tr>`;
}

function toggleAmarillo(sIdx, iIdx) {
  const it = state.template.secciones[sIdx].items[iIdx];
  it.amarillo = !it.amarillo;
  renderEditorPlantilla();
}

function agregarSeccionPlantilla() {
  const n = state.template.secciones.length + 2;
  state.template.secciones.push({ id: String(n), titulo: `${n}. Nueva sección`, items: [] });
  renderEditorPlantilla();
}

function agregarItemPlantilla(sIdx) {
  const sec = state.template.secciones[sIdx];
  const cod = `${sec.id}.${sec.items.length + 1}`;
  sec.items.push({ codigo: cod, ref: "RTCR 458:2011", desc: "Nuevo aspecto a evaluar", amarillo: false });
  renderEditorPlantilla();
}

function eliminarItemPlantilla(sIdx, iIdx) {
  state.template.secciones[sIdx].items.splice(iIdx, 1);
  renderEditorPlantilla();
}

async function guardarNuevaVersionPlantilla() {
  ensureCurrentUser();
  const motivo = document.getElementById("ver-motivo").value.trim();
  if (!motivo) return toast("Escribe el motivo del cambio para el registro de versiones.");
  const doc = document.getElementById("ver-doc").value;
  const vAnt = doc === "DI-PP-15-R02" ? state.template.versiones.R02 : (doc === "DI-PP-15-R03" ? state.template.versiones.R03 : state.template.versiones.R01);

  state.template.versiones.R01 = document.getElementById("ver-r01").value.trim() || "05";
  state.template.versiones.R02 = document.getElementById("ver-r02").value.trim() || "02";
  state.template.versiones.R03 = document.getElementById("ver-r03").value.trim() || "02";
  const vNue = doc === "DI-PP-15-R02" ? state.template.versiones.R02 : (doc === "DI-PP-15-R03" ? state.template.versiones.R03 : state.template.versiones.R01);

  localStorage.setItem(LS_TPL, JSON.stringify(state.template));
  if (!state.cfg.url || !state.cfg.key) {
    return toast("Guardado localmente (falta Drive para registrar historial global).");
  }
  try {
    await apiPost({
      action: "saveTemplateVersion",
      rol: state.currentUser.Rol,
      versionData: {
        documento: doc,
        versionAnterior: vAnt,
        versionNueva: vNue,
        autor: state.currentUser.Nombre,
        motivo,
        plantilla: state.template,
        versionesConfig: state.template.versiones
      }
    });
    document.getElementById("ver-motivo").value = "";
    await syncAll(true);
    renderEditorPlantilla();
    toast("Nueva versión publicada y registrada en Google Drive.");
  } catch (e) {
    toast("Error guardando versión en Drive: " + e.message, 4500);
  }
}

(function startPlantillas() {
  ensureCurrentUser();
  renderEditorPlantilla();
})();

