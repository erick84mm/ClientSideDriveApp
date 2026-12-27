// Paste your Part 4 `renderInspectorFilter()` and `renderListaInspecciones()` here, plus:
function irANuevaVerificacion() {
  localStorage.removeItem('uvie_open_insp_id');
  localStorage.removeItem('uvie_open_insp_drive');
  if (window.parent && window.parent.DriveManager) {
    const folders = window.parent.workspaceFolders || [];
    const target = folders.find(f => f.name === 'Inspeccion-Activa');
    if (target) window.parent.DriveManager.openWorkspaceFolder(target, null);
  }
}

function abrirInspeccion(id, driveFileId) {
  localStorage.setItem('uvie_open_insp_id', id);
  localStorage.setItem('uvie_open_insp_drive', driveFileId || '');
  if (window.parent && window.parent.DriveManager) {
    const folders = window.parent.workspaceFolders || [];
    const target = folders.find(f => f.name === 'Inspeccion-Activa');
    if (target) window.parent.DriveManager.openWorkspaceFolder(target, null);
  }
}

async function actualizarListaDrive() {
  ensureCurrentUser();
  if (!state.cfg.url || !state.cfg.key) return toast('Configura URL y API_KEY en Configuracion-Logos');
  const data = await apiGet({ action: 'initData', rol: state.currentUser.Rol, inspectorId: state.currentUser.Inspector_ID });
  if (data.inspecciones) {
    state.driveInspecciones = data.inspecciones;
    localStorage.setItem(LS_DRIVE_INDEX, JSON.stringify(state.driveInspecciones));
  }
  renderInspectorFilter();
  renderListaInspecciones();
  toast('Lista actualizada desde Google Drive');
}

(async function startExpedientes() {
  ensureCurrentUser();
  state.localInspecciones = await idbGetAll();
  renderInspectorFilter();
  renderListaInspecciones();
})();

