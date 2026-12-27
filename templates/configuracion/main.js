function renderLogoUI() {
  const logoEmp = state.template.logoDataUrl || "";
  const logoEca = state.template.logoEcaDataUrl || "";

  const prevEmp = document.getElementById("cfg-logo-preview");
  const emptyEmp = document.getElementById("cfg-logo-empty");
  if (logoEmp) {
    prevEmp.src = logoEmp;
    prevEmp.classList.remove("hidden");
    emptyEmp.classList.add("hidden");
  } else {
    prevEmp.classList.add("hidden");
    emptyEmp.classList.remove("hidden");
  }

  const prevEca = document.getElementById("cfg-logo-eca-preview");
  const emptyEca = document.getElementById("cfg-logo-eca-empty");
  if (logoEca) {
    prevEca.src = logoEca;
    prevEca.classList.remove("hidden");
    emptyEca.classList.add("hidden");
  } else {
    prevEca.classList.add("hidden");
    emptyEca.classList.remove("hidden");
  }
}

async function guardarConfiguracionDrive() {
  state.cfg.url = document.getElementById("cfg-url").value.trim();
  state.cfg.key = document.getElementById("cfg-key").value.trim();
  localStorage.setItem(LS_CFG, JSON.stringify(state.cfg));
  try {
    await apiGet({ action: "ping" });
    toast("Conexión exitosa con Google Drive");
    await syncAll(true);
  } catch (e) {
    toast("Error de conexión: " + e.message, 5000);
  }
}

async function cargarLogo(input, tipo) {
  if (!input.files || !input.files[0]) return;
  const dataUrl = await compressImage(input.files[0], 450, 0.85);
  if (tipo === "eca") {
    state.template.logoEcaDataUrl = dataUrl;
  } else {
    state.template.logoDataUrl = dataUrl;
  }
  localStorage.setItem(LS_TPL, JSON.stringify(state.template));
  renderLogoUI();
  toast("Logo cargado. Si eres Admin, publica una versión en 'Plantilla-Versiones' para compartirlo con todos.");
}

function quitarLogo(tipo) {
  if (tipo === "eca") {
    state.template.logoEcaDataUrl = "";
  } else {
    state.template.logoDataUrl = "";
  }
  localStorage.setItem(LS_TPL, JSON.stringify(state.template));
  renderLogoUI();
}

(function startConfiguracion() {
  ensureCurrentUser();
  document.getElementById("cfg-url").value = state.cfg.url || "";
  document.getElementById("cfg-key").value = state.cfg.key || "";
  renderLogoUI();
})();

