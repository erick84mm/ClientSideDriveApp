const CLIENT_ID = ['645990564697-2g3llvjuhd3qmdvi3cnbj6v2e5hgps22', 'apps', 'googleusercontent', 'com'].join('.');
const PICKER_API_KEY = 'AIzaSyCFDf3bCpsKG6T9KfWHQ-lEB17W6mLmAaE';
const GOOGLE_APIS = 'https://' + ['www', 'googleapis', 'com'].join('.');
const SCOPES = [
  GOOGLE_APIS + '/auth/drive.file',
  GOOGLE_APIS + '/auth/drive.item'
].join(' ');
const FILES_API = GOOGLE_APIS + '/drive/v3/files';
const UPLOAD_API = GOOGLE_APIS + '/upload/drive/v3/files?uploadType=multipart';

async function driveFetch(url, options) {
  const opts = options || {};
  const headers = Object.assign({ Authorization: 'Bearer ' + accessToken }, opts.headers || {});
  const res = await fetch(url, Object.assign({}, opts, { headers: headers }));
  if (res.status === 401) {
    accessToken = null;
    localStorage.removeItem('ontrack_token');
    localStorage.removeItem('ontrack_token_exp');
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
  async getFileMetadata(fileId) {
    const res = await driveFetch(FILES_API + '/' + fileId + '?fields=id,name,mimeType,trashed');
    return await res.json();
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

