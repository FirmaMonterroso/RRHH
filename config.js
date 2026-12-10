window.RRHH_CONFIG = {
  nombre: 'Monterroso RRHH',
  corto: 'RRHH',
  firma: 'Firma Monterroso',
  modo: 'demo',
  supabase: { url: 'https://wimdzikymrnashmllupk.supabase.co', llave: 'sb_publishable_iyX8TlYhJ1U3eIwcBO1gng_9qz7SoCm' },
  tema: 'vino',
  modoColor: 'claro',
  colores: null,
  logoCompleto: 'marca/logo-firma-hd.png',
  logoCompletoOscuro: 'marca/logo-firma-hd-oscuro.png',
  conFirma: true,
  version: '0.13.0'
};
if (/[?&]real(=|&|$)/.test(location.search)) window.RRHH_CONFIG.modo = 'real';
if (location.hostname === 'rrhh.monterroso.com.gt' && !/[?&]demo(=|&|$)/.test(location.search)) window.RRHH_CONFIG.modo = 'real';
(() => {
  try {
    if (!localStorage.getItem('monterroso.modo')) {
      localStorage.setItem('monterroso.tema', window.RRHH_CONFIG.tema);
      localStorage.setItem('monterroso.modo', window.RRHH_CONFIG.modoColor);
    }
  } catch (e) {
    return;
  }
})();
