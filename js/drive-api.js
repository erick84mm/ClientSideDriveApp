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
    const safeName = String(name || '').replace(/'/g, "\\'");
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
    const metadata = { name: name, description: description, mimeType: 'application/vnd.google-apps.folder' };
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
    const fileBlob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
    form.append('file', fileBlob);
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

  async ensureDossierFolders(folderLabel, existingDossierFolderId, existingImagesFolderId) {
    const expRootId = this.getTargetFolderId('Expedientes');
    if (!expRootId) throw new Error('Carpeta Expedientes no conectada en Drive.');

    const cleanFolderName = String(folderLabel || ('UVIE_OI059_' + Date.now()))
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, '_')
      .trim() || ('UVIE_OI059_' + Date.now());

    let dossierFolderId = existingDossierFolderId || '';
    if (dossierFolderId) {
      try {
        await DriveAPI.renameFolder(dossierFolderId, cleanFolderName);
      } catch (e) {
        dossierFolderId = '';
      }
    }

    if (!dossierFolderId) {
      let folder = await DriveAPI.findFolder(cleanFolderName, expRootId);
      if (!folder) {
        folder = await DriveAPI.createFolder(cleanFolderName, 'Expediente UVIE OI-059', expRootId);
      }
      dossierFolderId = folder.id;
    }

    let imagesFolderId = existingImagesFolderId || '';
    if (!imagesFolderId) {
      let imgFolder = await DriveAPI.findFolder('images', dossierFolderId);
      if (!imgFolder) {
        imgFolder = await DriveAPI.createFolder('images', 'Evidencias fotográficas del expediente', dossierFolderId);
      }
      imagesFolderId = imgFolder.id;
    }

    return {
      dossierFolderId: dossierFolderId,
      imagesFolderId: imagesFolderId,
      folderName: cleanFolderName
    };
  },

  async uploadImageBlob(imagesFolderId, fileName, blob, existingFileId) {
    if (!imagesFolderId) throw new Error('Carpeta images no disponible.');
    if (existingFileId) {
      await DriveAPI.updateFile(existingFileId, 'image/jpeg', blob);
      return existingFileId;
    }
    const existing = await this.findFileInFolder(imagesFolderId, fileName);
    if (existing) {
      await DriveAPI.updateFile(existing.id, 'image/jpeg', blob);
      return existing.id;
    }
    const created = await DriveAPI.createFile(imagesFolderId, fileName, 'image/jpeg', blob);
    return created.id;
  },

  async downloadImageBlob(fileId) {
    if (!fileId) return null;
    return await DriveAPI.getFileBlob(fileId);
  },

  async saveDossierInFolder(dossierFolderId, dossierObj) {
    if (!dossierFolderId) throw new Error('Carpeta del expediente no disponible.');
    const jsonStr = JSON.stringify(dossierObj, null, 2);
    const existing = await this.findFileInFolder(dossierFolderId, 'expediente.json');
    if (existing) {
      await DriveAPI.updateFile(existing.id, 'application/json', jsonStr);
      return existing.id;
    }
    const created = await DriveAPI.createFile(dossierFolderId, 'expediente.json', 'application/json', jsonStr);
    return created.id;
  },

  async readDossierFromFolder(folderOrFileId) {
    if (!folderOrFileId) return null;
    const metaRes = await driveFetch(FILES_API + '/' + folderOrFileId + '?fields=id,name,mimeType');
    const meta = await metaRes.json();

    if (meta.mimeType === 'application/vnd.google-apps.folder') {
      const jsonFile = await this.findFileInFolder(meta.id, 'expediente.json');
      if (!jsonFile) return null;
      const r = await driveFetch(FILES_API + '/' + jsonFile.id + '?alt=media');
      const obj = await r.json();
      const imgFolder = await DriveAPI.findFolder('images', meta.id);
      obj.driveFolderId = meta.id;
      obj.driveImagesFolderId = imgFolder ? imgFolder.id : (obj.driveImagesFolderId || '');
      obj.driveFileId = jsonFile.id;
      return obj;
    }

    const r = await driveFetch(FILES_API + '/' + folderOrFileId + '?alt=media');
    const obj = await r.json();
    obj.driveFileId = folderOrFileId;
    return obj;
  },

  async readDossierById(driveId) {
    return await this.readDossierFromFolder(driveId);
  },

  async listDossiers() {
    const folderId = this.getTargetFolderId('Expedientes');
    if (!folderId) return [];

    const [subfolders, legacyJsonFiles] = await Promise.all([
      DriveAPI.listSubfolders(folderId),
      (async () => {
        const q = "'" + folderId + "' in parents and name contains '.json' and trashed = false";
        const r = await driveFetch(FILES_API + '?q=' + encodeURIComponent(q) + '&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc');
        const d = await r.json();
        return Array.isArray(d.files) ? d.files : [];
      })()
    ]);

    const fromFolders = await Promise.all(subfolders.map(async (sf) => {
      try {
        return await this.readDossierFromFolder(sf.id);
      } catch (e) {
        return null;
      }
    }));

    const fromLegacy = await Promise.all(legacyJsonFiles.map(async (f) => {
      try {
        const r = await driveFetch(FILES_API + '/' + f.id + '?alt=media');
        const obj = await r.json();
        obj.driveFileId = f.id;
        return obj;
      } catch (e) {
        return null;
      }
    }));

    return [...fromFolders, ...fromLegacy].filter(Boolean);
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

