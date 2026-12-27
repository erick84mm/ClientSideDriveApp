// Paste your Part 4 `nuevaInspeccion()`, `cargarFormularioInspeccion()`, `leerCamposGeneralesAlEstado()`,
// `actualizarBotonesResultado()`, `renderChecklist()`, `setItemState()`, `addFotosItem()`,
// `addNotaEv()`, `updEvText()`, `delEv()`, and `guardarInspeccionActual()` here, plus:

(async function startInspeccion() {
  ensureCurrentUser();
  state.localInspecciones = await idbGetAll();
  const pendingId = localStorage.getItem('uvie_open_insp_id');
  const pendingDriveId = localStorage.getItem('uvie_open_insp_drive');

  if (pendingId) {
    let insp = await idbGet(pendingId);
    if (!insp && pendingDriveId && state.cfg.url && state.cfg.key) {
      const res = await apiGet({ action: 'getInspeccion', fileId: pendingDriveId, usuario: state.currentUser.Nombre, rol: state.currentUser.Rol });
      insp = res.inspeccion;
      await idbPut(insp);
    }
    if (insp) {
      state.activeInsp = insp;
      cargarFormularioInspeccion();
      return;
    }
  }
  nuevaInspeccion();
})();

