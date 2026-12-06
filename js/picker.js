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

  // Opens Google Picker restricted to folders so user selects 'ontrack' once
  selectOntrackFolder() {
    const self = this;
    return new Promise(function (resolve, reject) {
      if (!self.pickerApiLoaded || typeof google === 'undefined' || !google.picker) {
        reject(new Error('Google Picker script is still loading. Please try again in a second.'));
        return;
      }

      const folderView = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true)
        .setMimeTypes('application/vnd.google-apps.folder');

      const appId = CLIENT_ID.split('-')[0];

      const picker = new google.picker.PickerBuilder()
        .setAppId(appId)
        .setOAuthToken(accessToken)
        .setDeveloperKey(PICKER_API_KEY)
        .setTitle('Select your "ontrack" folder to grant workspace access')
        .addView(folderView)
        .setCallback(function (data) {
          if (data.action === google.picker.Action.PICKED) {
            const doc = data.docs[0];
            if (doc.name.toLowerCase() !== 'ontrack') {
              alert('Please select the folder named "ontrack" (you selected "' + doc.name + '").');
              self.selectOntrackFolder().then(resolve).catch(reject);
              return;
            }
            localStorage.setItem('ontrack_folder_id', doc.id);
            resolve({ id: doc.id, name: doc.name });
          } else if (data.action === google.picker.Action.CANCEL) {
            reject(new Error('Folder selection cancelled. Click Sign in / status dot to link your "ontrack" folder.'));
          }
        })
        .build();

      picker.setVisible(true);
    });
  }
};

PickerManager.init();

