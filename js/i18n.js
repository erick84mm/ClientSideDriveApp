(function () {
  const TRANSLATIONS = {
    en: {
      page_title: 'VerifyCR — Secure Verification & Drive Workspace',
      nav_overview: 'Overview',
      nav_use_cases: 'Use Cases',
      nav_about: 'About',
      nav_contact: 'Contact',
      login_title: 'Welcome to VerifyCR',
      login_subtitle: 'Access your private client-side workspace powered by Google Drive.',
      login_btn: 'Sign in with Google',
      connected_btn: 'Connected',
      login_status_default: 'Connect your authorized Google account to load your <strong>ontrack</strong> workspace.',
      scroll_cue: 'Scroll to explore',
      banner_eyebrow: 'VERIFYCR PLATFORM',
      banner_title: 'Zero-Server Verification & Private Document Control',
      banner_lead: 'VerifyCR combines client-side speed with your own Google Drive storage—keeping sensitive records, compliance logs, and structured notes completely under your ownership.',
      banner_cta_primary: 'Sign In Now',
      banner_cta_secondary: 'Explore Use Cases',
      uc_eyebrow: 'USE CASES',
      uc_title: 'Built for High-Trust Workflows',
      uc_1_title: 'Credential & Compliance Audits',
      uc_1_desc: 'Maintain verifiable checklists, Markdown SOPs, and side-by-side PDF evidence directly inside encrypted Drive folders.',
      uc_2_title: 'Client Onboarding & KYC',
      uc_2_desc: 'Review submitted PDFs alongside structured verification notes without uploading client documents to third-party servers.',
      uc_3_title: 'Private Team Knowledge Base',
      uc_3_desc: 'Organize role-based folders with instant browser editing, local version history, and zero infrastructure maintenance.',
      about_eyebrow: 'ABOUT US',
      about_title: 'Privacy by Architecture, Not Policy',
      about_lead: 'At <strong>verifycr.com</strong>, we believe your operational data shouldn\'t live on another vendor\'s database. Our client-side architecture runs directly in your browser and syncs straight to your Google Drive.',
      metric_1: 'Client-Side Execution',
      metric_2_val: 'Zero',
      metric_2: 'Third-Party Data Storage',
      metric_3_val: 'Instant',
      metric_3: 'Markdown & PDF Split View',
      contact_eyebrow: 'CONTACT',
      contact_title: 'Get in Touch with VerifyCR',
      contact_lead: 'Have questions about enterprise setup, custom domains, or Drive permissions? Send us a message.',
      contact_name_ph: 'Your Name',
      contact_email_ph: 'you@company.com',
      contact_msg_ph: 'Tell us about your verification workflow...',
      contact_submit: 'Send Message',
      contact_sent: 'Message Sent ✓',
      footer_tagline: 'Client-side verification & private Drive workspace at <strong>verifycr.com</strong>.',
      footer_signin: 'Sign In',
      footer_platform: 'Platform',
      footer_use_cases: 'Use Cases',
      footer_about: 'About Us',
      footer_contact: 'Contact',
      footer_copy: '© 2026 VerifyCR (verifycr.com). All rights reserved.',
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
    },
    es: {
      page_title: 'VerifyCR — Verificación Segura y Espacio Privado en Drive',
      nav_overview: 'Resumen',
      nav_use_cases: 'Casos de Uso',
      nav_about: 'Nosotros',
      nav_contact: 'Contacto',
      login_title: 'Bienvenido a VerifyCR',
      login_subtitle: 'Accede a tu espacio privado impulsado por Google Drive directamente desde tu navegador.',
      login_btn: 'Iniciar sesión con Google',
      connected_btn: 'Conectado',
      login_status_default: 'Conecta tu cuenta autorizada de Google para cargar tu espacio <strong>ontrack</strong>.',
      scroll_cue: 'Desliza para explorar',
      banner_eyebrow: 'PLATAFORMA VERIFYCR',
      banner_title: 'Verificación Sin Servidores y Control Total de Documentos',
      banner_lead: 'VerifyCR combina la velocidad del navegador con tu propio almacenamiento en Google Drive, manteniendo registros sensibles, auditorías y notas bajo tu control.',
      banner_cta_primary: 'Iniciar Sesión',
      banner_cta_secondary: 'Ver Casos de Uso',
      uc_eyebrow: 'CASOS DE USO',
      uc_title: 'Diseñado para Flujos de Alta Confianza',
      uc_1_title: 'Auditorías de Credenciales y Cumplimiento',
      uc_1_desc: 'Mantén listas de verificación, procedimientos en Markdown y evidencia PDF lado a lado dentro de carpetas cifradas en Drive.',
      uc_2_title: 'Onboarding de Clientes y KYC',
      uc_2_desc: 'Revisa documentos PDF junto con notas estructuradas de verificación sin subir archivos de clientes a servidores externos.',
      uc_3_title: 'Base de Conocimiento Privada',
      uc_3_desc: 'Organiza carpetas por roles con edición instantánea, historial local de versiones y cero mantenimiento de servidores.',
      about_eyebrow: 'NOSOTROS',
      about_title: 'Privacidad por Arquitectura, No Solo por Política',
      about_lead: 'En <strong>verifycr.com</strong> creemos que tus datos operativos no deben vivir en la base de datos de terceros. Nuestra arquitectura se ejecuta en tu navegador y sincroniza directo con tu Google Drive.',
      metric_1: 'Ejecución Local en Navegador',
      metric_2_val: 'Cero',
      metric_2: 'Almacenamiento en Terceros',
      metric_3_val: 'Vista Dual',
      metric_3: 'Markdown y PDF Simultáneo',
      contact_eyebrow: 'CONTACTO',
      contact_title: 'Ponte en Contacto con VerifyCR',
      contact_lead: '¿Tienes preguntas sobre configuración empresarial, dominios personalizados o permisos en Drive? Envíanos un mensaje.',
      contact_name_ph: 'Tu Nombre',
      contact_email_ph: 'tu@empresa.com',
      contact_msg_ph: 'Cuéntanos sobre tu flujo de verificación...',
      contact_submit: 'Enviar Mensaje',
      contact_sent: 'Mensaje Enviado ✓',
      footer_tagline: 'Verificación local y espacio privado en Drive en <strong>verifycr.com</strong>.',
      footer_signin: 'Iniciar Sesión',
      footer_platform: 'Plataforma',
      footer_use_cases: 'Casos de Uso',
      footer_about: 'Nosotros',
      footer_contact: 'Contacto',
      footer_copy: '© 2026 VerifyCR (verifycr.com). Todos los derechos reservados.',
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
    }
  };

  function getSavedLang() {
    const saved = localStorage.getItem('verifycr_lang');
    return saved === 'es' ? 'es' : 'en';
  }

  function applyLanguage(lang) {
    const activeLang = lang === 'es' ? 'es' : 'en';
    const dict = TRANSLATIONS[activeLang];
    localStorage.setItem('verifycr_lang', activeLang);
    document.documentElement.lang = activeLang;
    document.title = dict.page_title;

    // Update active state on all EN/ES toggle buttons
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.lang === activeLang);
    });

    // Plain text elements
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

    // Rich HTML elements
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-html');
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });

    // Form placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    // Sync language inside currently open iframe page if it supports bilingual attributes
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

