const CLIENT_ID = ['645990564697-2g3llvjuhd3qmdvi3cnbj6v2e5hgps22', 'apps', 'googleusercontent', 'com'].join('.');
const GOOGLE_APIS = 'https://' + ['www', 'googleapis', 'com'].join('.');
const SCOPES = [
  GOOGLE_APIS + '/auth/drive',
  GOOGLE_APIS + '/auth/userinfo.profile',
  GOOGLE_APIS + '/auth/userinfo.email'
].join(' ');
const FILES_API = GOOGLE_APIS + '/drive/v3/files';
const UPLOAD_API = GOOGLE_APIS + '/upload/drive/v3/files?uploadType=multipart';
const USERINFO_API = GOOGLE_APIS + '/oauth2/v3/userinfo';

window.currentGoogleUser = null;

async function driveFetch(url, options) {
  const opts = options || {};
  const headers = Object.assign({ Authorization: 'Bearer ' + accessToken }, opts.headers || {});
  const res = await fetch(url, Object.assign({}, opts, { headers: headers }));
  if (res.status === 401) {
    accessToken = null;
    window.currentGoogleUser = null;
    localStorage.removeItem('ontrack_token');
    localStorage.removeItem('ontrack_token_exp');
    localStorage.removeItem('ontrack_user_profile');
    if (typeof setConnectionStatus === 'function') {
      setConnectionStatus(false);
    }
    throw new Error('Session expired. Click the red status circle to reconnect.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Drive API error (' + res.status + '): ' + errText);
  }
  return res;
}

const DriveAPI = {
  async getUserProfile() {
    const res = await driveFetch(USERINFO_API);
    const profile = await res.json();
    const firstName = (profile.given_name || '').trim();
    const lastName = (profile.family_name || '').trim();
    const fullName = [firstName, lastName].filter(Boolean).join(' ') || (profile.name || '').trim();
    const email = (profile.email || '').trim();

    return {
      firstName: firstName,
      lastName: lastName,
      fullName: fullName,
      email: email,
      displayName: fullName || email || ''
    };
  },

  async findFolder(name, parentId) {
    const safeName = String(name).replace(/'/g, "\\'");
    const parentClause = parentId ? "'" + parentId + "' in parents" : "'root' in parents";
    const query =
      "name = '" + safeName + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false and " +
      parentClause;
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,description)');
    const data = await res.json();
    return Array.isArray(data.files) && data.files.length > 0 ? data.files[0] : null;
  },

  async listSubfolders(parentId) {
    const query = "'" + parentId + "' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,description,modifiedTime)&orderBy=modifiedTime desc');
    const data = await res.json();
    return Array.isArray(data.files) ? data.files : [];
  },

  async listFiles(folderId) {
    const query = "'" + folderId + "' in parents and mimeType != 'application/vnd.google-apps.folder' and trashed = false";
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,mimeType,modifiedTime)&orderBy=name');
    const data = await res.json();
    return Array.isArray(data.files) ? data.files : [];
  },

  async getFileText(fileId) {
    const res = await driveFetch(FILES_API + '/' + fileId + '?alt=media');
    return await res.text();
  },

  async getFileBlob(fileId) {
    const res = await driveFetch(FILES_API + '/' + fileId + '?alt=media');
    return await res.blob();
  },

  async createFolder(name, description, parentId) {
    const metadata = { name: name, description: description || '', mimeType: 'application/vnd.google-apps.folder' };
    if (parentId) {
      metadata.parents = [parentId];
    }
    const res = await driveFetch(FILES_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metadata)
    });
    return await res.json();
  },

  async renameFolder(folderId, newName) {
    const res = await driveFetch(FILES_API + '/' + folderId, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName })
    });
    return await res.json();
  },

  async createFile(folderId, fileName, mimeType, content) {
    const metadata = { name: fileName, mimeType: mimeType, parents: [folderId] };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', content instanceof Blob ? content : new Blob([content], { type: mimeType }));
    const res = await driveFetch(UPLOAD_API, { method: 'POST', body: form });
    return await res.json();
  },

  async updateFile(fileId, mimeType, content) {
    const res = await driveFetch(
      GOOGLE_APIS + '/upload/drive/v3/files/' + fileId + '?uploadType=media',
      {
        method: 'PATCH',
        headers: { 'Content-Type': mimeType },
        body: content
      }
    );
    return await res.json();
  },

  async trashFile(fileId) {
    const res = await driveFetch(FILES_API + '/' + fileId, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true })
    });
    return await res.json();
  }
};

/* =========================================================
   UVIE OI-059 NATIVE GOOGLE DRIVE STORAGE BRIDGE
   ========================================================= */
window.UvieDrive = {
  getTargetFolderId(folderName) {
    if (!DriveManager || !DriveManager.rootFolderId) return null;
    if (folderName) {
      const target = (workspaceFolders || []).find(f => f.name.toLowerCase() === folderName.toLowerCase());
      if (target) return target.id;
    }
    return DriveManager.rootFolderId;
  },

  async findFileInFolder(folderId, fileName) {
    const query = "'" + folderId + "' in parents and name = '" + fileName.replace(/'/g, "\\'") + "' and trashed = false";
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,modifiedTime)');
    const data = await res.json();
    return (data.files && data.files.length > 0) ? data.files[0] : null;
  },

  async readJsonFile(folderName, fileName, fallbackValue) {
    const folderId = this.getTargetFolderId(folderName);
    if (!folderId) return fallbackValue;
    const file = await this.findFileInFolder(folderId, fileName);
    if (!file) return fallbackValue;
    const res = await driveFetch(FILES_API + '/' + file.id + '?alt=media');
    return await res.json();
  },

  async writeJsonFile(folderName, fileName, dataObj) {
    const folderId = this.getTargetFolderId(folderName);
    if (!folderId) throw new Error('Carpeta ontrack no conectada.');
    const jsonStr = JSON.stringify(dataObj, null, 2);
    const existing = await this.findFileInFolder(folderId, fileName);
    if (existing) {
      await DriveAPI.updateFile(existing.id, 'application/json', jsonStr);
      return existing.id;
    } else {
      const created = await DriveAPI.createFile(folderId, fileName, 'application/json', jsonStr);
      return created.id;
    }
  },

  sanitizeCaseFolderName(insp) {
    const raw = (insp.general && insp.general.consecutivo ? insp.general.consecutivo : '').trim();
    const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
    if (cleaned && cleaned !== 'UVIE-OI-059' && cleaned !== 'UVIE_OI_059') {
      return cleaned;
    }
    return String(insp.id || ('INSP_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '_');
  },

  async ensureCaseFolders(insp) {
    const expRootId = this.getTargetFolderId('Expedientes');
    if (!expRootId) throw new Error('Carpeta Expedientes no encontrada en Drive.');

    const desiredName = this.sanitizeCaseFolderName(insp);
    let caseFolder = null;

    if (insp.driveFolderId) {
      caseFolder = { id: insp.driveFolderId, name: insp.driveFolderName || desiredName };
      if (insp.driveFolderName && insp.driveFolderName !== desiredName) {
        try {
          await DriveAPI.renameFolder(insp.driveFolderId, desiredName);
          caseFolder.name = desiredName;
        } catch (e) { /* keep existing folder name if rename skipped */ }
      }
    } else {
      caseFolder = await DriveAPI.findFolder(desiredName, expRootId);
      if (!caseFolder) {
        caseFolder = await DriveAPI.createFolder(desiredName, 'Expediente UVIE OI-059: ' + desiredName, expRootId);
      }
    }

    let imagesFolder = null;
    if (insp.driveImagesFolderId) {
      imagesFolder = { id: insp.driveImagesFolderId, name: 'images' };
    } else {
      imagesFolder = await DriveAPI.findFolder('images', caseFolder.id);
      if (!imagesFolder) {
        imagesFolder = await DriveAPI.createFolder('images', 'Evidencias fotográficas del expediente', caseFolder.id);
      }
    }

    insp.driveFolderId = caseFolder.id;
    insp.driveFolderName = caseFolder.name;
    insp.driveImagesFolderId = imagesFolder.id;
    return { caseFolderId: caseFolder.id, imagesFolderId: imagesFolder.id, caseFolderName: caseFolder.name };
  },

  async saveInspectionBundle(insp, getBlobFn, onProgress) {
    const folders = await this.ensureCaseFolders(insp);

    // Collect only unsynced image evidences
    const pendingUploads = [];
    const items = insp.items || {};
    Object.keys(items).forEach(codigo => {
      const evList = items[codigo]?.evidencias || [];
      evList.forEach((ev, idx) => {
        if ((ev.blobKey || ev.dataUrl) && !ev.driveSaved) {
          pendingUploads.push({ codigo, idx, ev });
        }
      });
    });

    for (let i = 0; i < pendingUploads.length; i++) {
      const { codigo, idx, ev } = pendingUploads[i];
      if (typeof onProgress === 'function') {
        onProgress(`Subiendo foto ${i + 1} de ${pendingUploads.length} (ítem ${codigo})...`);
      }

      let blob = null;
      if (ev.blobKey && typeof getBlobFn === 'function') {
        blob = await getBlobFn(ev.blobKey);
      }
      if (!blob && ev.dataUrl) {
        const resp = await fetch(ev.dataUrl);
        blob = await resp.blob();
      }

      if (blob) {
        const safeCode = String(codigo).replace(/[^a-zA-Z0-9_-]/g, '_');
        const fileName = ev.fileName || `${safeCode}_${Date.now()}_${String(idx + 1).padStart(2, '0')}.jpg`;
        const uploaded = await DriveAPI.createFile(folders.imagesFolderId, fileName, blob.type || 'image/jpeg', blob);
        ev.fileName = fileName;
        ev.driveFileId = uploaded.id;
        ev.driveSaved = true;
        delete ev.dataUrl;
      }
    }

    if (typeof onProgress === 'function') {
      onProgress('Guardando expediente.json en Google Drive...');
    }

    // Build clean JSON payload (strip any transient objectUrls or inline Base64)
    const cleanPayload = structuredClone(insp);
    cleanPayload.pendienteSync = false;
    Object.keys(cleanPayload.items || {}).forEach(codigo => {
      (cleanPayload.items[codigo]?.evidencias || []).forEach(ev => {
        delete ev.objectUrl;
        if (ev.driveSaved) delete ev.dataUrl;
      });
    });

    const jsonStr = JSON.stringify(cleanPayload, null, 2);
    if (insp.driveFileId) {
      await DriveAPI.updateFile(insp.driveFileId, 'application/json', jsonStr);
    } else {
      const existingJson = await this.findFileInFolder(folders.caseFolderId, 'expediente.json');
      if (existingJson) {
        await DriveAPI.updateFile(existingJson.id, 'application/json', jsonStr);
        insp.driveFileId = existingJson.id;
      } else {
        const createdJson = await DriveAPI.createFile(folders.caseFolderId, 'expediente.json', 'application/json', jsonStr);
        insp.driveFileId = createdJson.id;
      }
    }

    insp.pendienteSync = false;
    return {
      driveFileId: insp.driveFileId,
      driveFolderId: folders.caseFolderId,
      driveImagesFolderId: folders.imagesFolderId
    };
  },

  async readDossierById(driveFileId) {
    if (!driveFileId) return null;
    const res = await driveFetch(FILES_API + '/' + driveFileId + '?alt=media');
    const obj = await res.json();
    if (obj && typeof obj === 'object') {
      obj.driveFileId = driveFileId;
    }
    return obj;
  },

  async listDossiers() {
    const expFolderId = this.getTargetFolderId('Expedientes');
    if (!expFolderId) return [];

    // 1. Read new folder-per-inspection structure: Expedientes/<CaseFolder>/expediente.json
    const subfolders = await DriveAPI.listSubfolders(expFolderId);
    const folderDossiers = await Promise.all(subfolders.map(async function (sub) {
      try {
        const jsonFile = await window.UvieDrive.findFileInFolder(sub.id, 'expediente.json');
        if (!jsonFile) return null;
        const r = await driveFetch(FILES_API + '/' + jsonFile.id + '?alt=media');
        const obj = await r.json();
        obj.driveFileId = jsonFile.id;
        obj.driveFolderId = sub.id;
        obj.driveFolderName = sub.name;
        return obj;
      } catch (e) {
        return null;
      }
    }));

    // 2. Also include any legacy flat .json files directly inside Expedientes/
    const query = "'" + expFolderId + "' in parents and name contains '.json' and trashed = false";
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc');
    const data = await res.json();
    const legacyFiles = Array.isArray(data.files) ? data.files : [];
    const legacyDossiers = await Promise.all(legacyFiles.map(async function (f) {
      try {
        const r = await driveFetch(FILES_API + '/' + f.id + '?alt=media');
        const obj = await r.json();
        obj.driveFileId = f.id;
        return obj;
      } catch (e) {
        return null;
      }
    }));

    return [...folderDossiers, ...legacyDossiers].filter(Boolean);
  },

  async logAudit(usuario, rol, accion, objetivoId, detalle) {
    try {
      const defaultUser = (window.currentGoogleUser && window.currentGoogleUser.displayName) || 'Verificador';
      const logs = await this.readJsonFile('ontrack', 'auditoria.json', []);
      logs.unshift({
        Fecha_Hora: new Date().toLocaleString('es-CR'),
        Usuario: usuario || defaultUser,
        Rol: rol || 'Admin',
        Accion: accion,
        Objetivo_ID: objetivoId || '-',
        Detalle: detalle || ''
      });
      await this.writeJsonFile('ontrack', 'auditoria.json', logs.slice(0, 500));
    } catch (e) {
      console.warn('Audit log skipped:', e);
    }
  }
};

