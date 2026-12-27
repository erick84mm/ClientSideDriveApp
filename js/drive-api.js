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
    const parentClause = parentId ? "'" + parentId + "' in parents" : "'root' in parents";
    const query =
      "name = '" + name + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false and " +
      parentClause;
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,description)');
    const data = await res.json();
    return Array.isArray(data.files) && data.files.length > 0 ? data.files[0] : null;
  },

  async listSubfolders(parentId) {
    const query = "'" + parentId + "' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,description)&orderBy=name');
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
    form.append('file', new Blob([content], { type: mimeType }));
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
    const folderId = this.getTargetFolderId('Expedientes');
    if (!folderId) return [];
    const query = "'" + folderId + "' in parents and name contains '.json' and trashed = false";
    const res = await driveFetch(FILES_API + '?q=' + encodeURIComponent(query) + '&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc');
    const data = await res.json();
    const files = Array.isArray(data.files) ? data.files : [];
    const dossiers = await Promise.all(files.map(async function (f) {
      try {
        const r = await driveFetch(FILES_API + '/' + f.id + '?alt=media');
        const obj = await r.json();
        obj.driveFileId = f.id;
        return obj;
      } catch (e) {
        return null;
      }
    }));
    return dossiers.filter(Boolean);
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

