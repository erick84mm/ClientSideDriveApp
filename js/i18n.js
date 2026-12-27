(function () {
  const TRANSLATIONS = {
    es: {
      page_title: 'VerifyCR — UVIE OI-059 | Sistema de Verificación Eléctrica',
      nav_overview: 'Resumen',
      nav_use_cases: 'Módulos',
      nav_about: 'Nosotros',
      nav_contact: 'Contacto',
      login_eyebrow: 'UVIE OI-059 · VERIFICACIÓN ELÉCTRICA',
      login_title: 'Acceso de Verificador / Auditor',
      login_subtitle: 'Inicia sesión con tu cuenta autorizada de Google para gestionar expedientes R01, R02 y R03 directamente en Drive.',
      login_btn: 'Iniciar sesión con Google',
      connected_btn: 'Conectado',
      login_status_default: 'Conecta tu cuenta autorizada de Google para abrir tu espacio <strong>ontrack</strong>.',
      scroll_cue: 'Desliza para explorar',
      banner_eyebrow: 'PLATAFORMA VERIFYCR · UVIE OI-059',
      banner_title: 'Sistema de Verificación Eléctrica y Trazabilidad en Drive',
      banner_lead: 'VerifyCR centraliza listas de chequeo DI-PP-15-R01, certificados R02, boletas R03 y bitácoras de auditoría sin servidores intermedios—manteniendo cada expediente bajo tu control en Google Drive.',
      banner_cta_primary: 'Acceder al Sistema',
      banner_cta_secondary: 'Ver Módulos',
      uc_eyebrow: 'MÓDULOS DEL SISTEMA',
      uc_title: 'Flujo Completo de Inspección y Auditoría',
      uc_1_title: 'Expedientes e Inspección Activa',
      uc_1_desc: 'Captura datos generales, parámetros eléctricos, profesionales CFIA/CAPDEE y emite formatos R01, R02 y R03 en campo.',
      uc_2_title: 'Plantillas y Control de Versiones',
      uc_2_desc: 'Administra ítems con resaltado oficial amarillo y publica nuevas versiones con registro histórico de auditoría.',
      uc_3_title: 'Bitácora, Inspectores y Logos ECA',
      uc_3_desc: 'Controla permisos por rol (Inspector, Auditor, Admin), trazabilidad de acciones y encabezados institucionales para PDF.',
      about_eyebrow: 'NOSOTROS',
      about_title: 'Privacidad por Arquitectura, No Solo por Política',
      about_lead: 'En <strong>verifycr.com</strong> tus expedientes técnicos y reportes de verificación nunca pasan por bases de datos externas. Toda la aplicación opera directo en tu navegador y sincroniza con tu Google Drive.',
      metric_1: 'Formatos Técnicos Oficiales',
      metric_2_val: 'Cero',
      metric_2: 'Servidores Externos',
      metric_3_val: '100%',
      metric_3: 'Trazabilidad en Google Drive',
      contact_eyebrow: 'CONTACTO',
      contact_title: 'Contacto y Soporte VerifyCR',
      contact_lead: '¿Consultas sobre acreditación, alta de inspectores o configuración de espacio en Google Drive? Escríbenos.',
      contact_name_ph: 'Tu Nombre',
      contact_email_ph: 'tu@verifycr.com',
      contact_msg_ph: 'Describe tu consulta o requerimiento...',
      contact_submit: 'Enviar Mensaje',
      contact_sent: 'Mensaje Enviado ✓',
      footer_tagline: 'Sistema de verificación eléctrica y gestión documental privada en <strong>verifycr.com</strong>.',
      footer_signin: 'Acceso',
      footer_platform: 'Plataforma',
      footer_use_cases: 'Módulos',
      footer_about: 'Nosotros',
      footer_contact: 'Contacto',
      footer_copy: '© 2026 VerifyCR · UVIE OI-059 (verifycr.com). Todos los derechos reservados.',
      ws_new: '+ Nuevo',
      ws_edit: 'Editar',
      ws_delete: 'Eliminar',
      ws_history: 'Historial ▾',
      ws_save: 'Guardar',
      ws_cancel: 'Cancelar',
      ws_close_pdf: 'Cerrar PDF',
      ws_editor_ph: 'Escribe HTML o Markdown aquí...',
      ws_preview: 'Vista Previa',
      ws_live_preview: 'Vista Previa en Vivo',
      modal_new_file_title: 'Crear Nueva Página',
      modal_creating_inside: 'Creando dentro de',
      modal_file_name: 'Nombre del Archivo',
      modal_create_edit: 'Crear y Editar',
      modal_new_folder_title: 'Crear Nueva Carpeta',
      modal_adding_inside: 'Agregando subcarpeta dentro de',
      modal_folder_name: 'Nombre de la Carpeta',
      modal_folder_desc: 'Descripción Breve',
      modal_create_folder: 'Crear Carpeta'
    },
    en: {
      page_title: 'VerifyCR — UVIE OI-059 | Electrical Verification System',
      nav_overview: 'Overview',
      nav_use_cases: 'Modules',
      nav_about: 'About',
      nav_contact: 'Contact',
      login_eyebrow: 'UVIE OI-059 · ELECTRICAL VERIFICATION',
      login_title: 'Verifier / Auditor Sign In',
      login_subtitle: 'Sign in with your authorized Google account to manage R01, R02, and R03 verification dossiers directly in Google Drive.',
      login_btn: 'Sign in with Google',
      connected_btn: 'Connected',
      login_status_default: 'Connect your authorized Google account to open your <strong>ontrack</strong> workspace.',
      scroll_cue: 'Scroll to explore',
      banner_eyebrow: 'VERIFYCR PLATFORM · UVIE OI-059',
      banner_title: 'Electrical Verification & Audit Traceability on Drive',
      banner_lead: 'VerifyCR centralizes DI-PP-15-R01 checklists, R02 certificates, R03 inspection slips, and audit logs without third-party servers—keeping every record under your ownership in Google Drive.',
      banner_cta_primary: 'Sign In to System',
      banner_cta_secondary: 'Explore Modules',
      uc_eyebrow: 'SYSTEM MODULES',
      uc_title: 'End-to-End Inspection & Audit Workflow',
      uc_1_title: 'Dossiers & Active Field Inspection',
      uc_1_desc: 'Capture general facility data, electrical parameters, CFIA/CAPDEE professionals, and issue R01, R02, and R03 forms on site.',
      uc_2_title: 'Templates & Version Control',
      uc_2_desc: 'Manage checklist items with official yellow highlights and publish new revisions with full audit history.',
      uc_3_title: 'Audit Log, Inspectors & ECA Logos',
      uc_3_desc: 'Manage role-based permissions (Inspector, Auditor, Admin), action logs, and official PDF header logos.',
      about_eyebrow: 'ABOUT US',
      about_title: 'Privacy by Architecture, Not Policy',
      about_lead: 'At <strong>verifycr.com</strong>, your technical dossiers and verification reports never pass through external databases. Everything runs client-side in your browser and syncs directly with Google Drive.',
      metric_1: 'Official Technical Forms',
      metric_2_val: 'Zero',
      metric_2: 'External Servers',
      metric_3_val: '100%',
      metric_3: 'Google Drive Traceability',
      contact_eyebrow: 'CONTACT',
      contact_title: 'VerifyCR Contact & Support',
      contact_lead: 'Questions about accreditation setup, inspector onboarding, or Google Drive workspace permissions? Reach out to us.',
      contact_name_ph: 'Your Name',
      contact_email_ph: 'you@verifycr.com',
      contact_msg_ph: 'Describe your inquiry or workflow...',
      contact_submit: 'Send Message',
      contact_sent: 'Message Sent ✓',
      footer_tagline: 'Electrical verification system & private Drive document workspace at <strong>verifycr.com</strong>.',
      footer_signin: 'Sign In',
      footer_platform: 'Platform',
      footer_use_cases: 'Modules',
      footer_about: 'About Us',
      footer_contact: 'Contact',
      footer_copy: '© 2026 VerifyCR · UVIE OI-059 (verifycr.com). All rights reserved.',
      ws_new: '+ New',
      ws_edit: 'Edit',
      ws_delete: 'Delete',
      ws_history: 'History ▾',
      ws_save: 'Save',
      ws_cancel: 'Cancel',
      ws_close_pdf: 'Close PDF',
      ws_editor_ph: 'Write HTML or Markdown here...',
      ws_preview: 'Preview',
      ws_live_preview: 'Live Preview',
      modal_new_file_title: 'Create New Page',
      modal_creating_inside: 'Creating inside',
      modal_file_name: 'File Name',
      modal_create_edit: 'Create & Edit',
      modal_new_folder_title: 'Create New Folder',
      modal_adding_inside: 'Adding subfolder inside',
      modal_folder_name: 'Folder Name',
      modal_folder_desc: 'Short Description',
      modal_create_folder: 'Create Folder'
    }
  };

  function getSavedLang() {
    const saved = localStorage.getItem('verifycr_lang');
    return saved === 'en' ? 'en' : 'es';
  }

  function applyLanguage(lang) {
    const activeLang = lang === 'en' ? 'en' : 'es';
    const dict = TRANSLATIONS[activeLang];
    localStorage.setItem('verifycr_lang', activeLang);
    document.documentElement.lang = activeLang;
    document.title = dict.page_title;

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.lang === activeLang);
    });

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (key === 'login_btn' && typeof accessToken !== 'undefined' && accessToken) {
        el.textContent = dict.connected_btn;
        return;
      }
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-html');
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    ['viewer-frame', 'live-preview-frame'].forEach(function (frameId) {
      const frame = document.getElementById(frameId);
      if (frame && frame.contentWindow) {
        frame.contentWindow.postMessage({ type: 'SET_LANG', lang: activeLang }, '*');
      }
    });
  }

  window.VerifyLang = {
    current: getSavedLang,
    set: applyLanguage,
    t: function (key) {
      const dict = TRANSLATIONS[getSavedLang()];
      return dict[key] || key;
    }
  };

  window.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLanguage(btn.dataset.lang);
      });
    });

    applyLanguage(getSavedLang());
  });
})();

