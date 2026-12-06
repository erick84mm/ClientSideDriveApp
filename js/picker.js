const GAPI_URL = 'https://' + ['apis', 'google', 'com'].join('.') + '/js/api.js';

const PickerManager = {
  pickerApiLoaded: false,

  init() {
    const self = this;
    const script = document.createElement('script');
    script.src = GAPI_URL;
    script.async = true;
    script.defer = true;
    script.onload = function () {
      if (typeof gapi !== 'undefined') {
        gapi.load('picker', {
          callback: function () {
            self.pickerApiLoaded = true;
          }
        });
      }
    };
    document.head.appendChild(script);
  },

  waitForPickerReady(timeoutMs) {
    const self = this;
    const maxWait = timeoutMs || 5000;
    return new Promise(function (resolve, reject) {
      if (self.pickerApiLoaded && typeof google !== 'undefined' && google.picker) {
        resolve();
        return;
      }
      const start = Date.now();
      const timer = setInterval(function () {
        if (self.pickerApiLoaded && typeof google !== 'undefined' && google.picker) {
          clearInterval(timer);
          resolve();
        } else if (Date.now() - start > maxWait) {
          clearInterval(timer);
          reject(new Error('Google Picker script timed out while loading. Please refresh and try again.'));
        }
      }, 100);
    });
  },

  // Opens Google Picker restricted to folders so user selects their workspace folder once
  async selectWorkspaceFolder() {
    if (!accessToken) {
      throw new Error('Not signed in. Please click "Sign in with Google" first.');
    }
    await this.waitForPickerReady(6000);

    return new Promise(function (resolve, reject) {
      const folderView = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true)
        .setMimeTypes('application/vnd.google-apps.folder');

      const appId = CLIENT_ID.split('-')[0];

      const picker = new google.picker.PickerBuilder()
        .setAppId(appId)
        .setOAuthToken(accessToken)
        .setDeveloperKey(PICKER_API_KEY)
        .setTitle('Select your "ontrack" folder (or any folder) to grant workspace access')
        .addView(folderView)
        .setCallback(function (data) {
          if (data.action === google.picker.Action.PICKED) {
            const doc = data.docs[0];
            localStorage.setItem('ontrack_folder_id', doc.id);
            resolve({ id: doc.id, name: doc.name });
          } else if (data.action === google.picker.Action.CANCEL) {
            reject(new Error('Folder selection cancelled. Click "Switch Folder" or Sign in to select a folder.'));
          }
        })
        .build();

      picker.setVisible(true);
    });
  }
};

PickerManager.init();

