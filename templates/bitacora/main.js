function renderTabAuditoria() {
  ensureCurrentUser();
  document.getElementById("tbody-inspectores").innerHTML = state.inspectores.map(u => `
    <tr>
      <td>${esc(u.Inspector_ID)}</td>
      <td>${esc(u.Nombre)}</td>
      <td>${esc(u.Carne)}</td>
      <td>${esc(u.CAPDEE)}</td>
      <td>${esc(u.Rol)}</td>
      <td>${esc(u.Activo)}</td>
    </tr>
  `).join("");
  cargarBitacoraDrive();
}

async function guardarInspector() {
  ensureCurrentUser();
  const u = {
    id: document.getElementById("u-id").value.trim(),
    nombre: document.getElementById("u-nombre").value.trim(),
    carne: document.getElementById("u-carne").value.trim(),
    capdee: document.getElementById("u-capdee").value.trim(),
    rol: document.getElementById("u-rol").value,
    pin: document.getElementById("u-pin").value.trim(),
    activo: "SI"
  };
  if (!u.id || !u.nombre || !u.pin) return toast("Completa ID, Nombre y PIN");
  try {
    await apiPost({ action: "saveInspector", inspector: u, usuario: state.currentUser.Nombre, rol: state.currentUser.Rol });
    await syncAll(true);
    renderTabAuditoria();
    toast("Inspector guardado en Google Drive");
  } catch (e) {
    toast("Error: " + e.message);
  }
}

async function cargarBitacoraDrive() {
  ensureCurrentUser();
  if (!state.cfg.url || !state.cfg.key) return;
  try {
    const res = await apiGet({ action: "getAuditoria", rol: state.currentUser.Rol });
    document.getElementById("tbody-bitacora").innerHTML = (res.logs || []).map(l => `
      <tr>
        <td>${esc(l.Fecha_Hora)}</td>
        <td>${esc(l.Usuario)}</td>
        <td>${esc(l.Rol)}</td>
        <td>${esc(l.Accion)}</td>
        <td>${esc(l.Objetivo_ID)}</td>
        <td>${esc(l.Detalle)}</td>
      </tr>
    `).join("") || `<tr><td colspan="6" style="text-align:center;color:var(--muted);">No hay eventos en bitácora.</td></tr>`;
  } catch (e) {
    toast("No se pudo cargar bitácora: " + e.message);
  }
}

(function startBitacora() {
  renderTabAuditoria();
})();

