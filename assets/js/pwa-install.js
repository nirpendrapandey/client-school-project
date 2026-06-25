/* Rising Sun Public School — PWA Install Handler
   Premium bottom-sheet install experience */

(function () {
  'use strict';

  const DISMISSED_KEY = 'rsps-pwa-dismissed';
  const INSTALL_KEY   = 'rsps-pwa-installed';

  let deferredPrompt = null;

  const banner      = document.getElementById('pwa-banner');
  const installBtn  = document.getElementById('pwa-install-btn');
  const dismissBtn  = document.getElementById('pwa-dismiss-btn');

  // Don't show if already installed or dismissed
  if (!banner) return;
  if (localStorage.getItem(DISMISSED_KEY) || localStorage.getItem(INSTALL_KEY)) return;
  if (window.matchMedia('(display-mode: standalone)').matches) return;
  if (window.navigator.standalone === true) return;

  /* Capture install event */
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show banner after 4 seconds
    setTimeout(() => {
      banner.classList.add('is-visible');
    }, 4000);
  });

  /* Install button */
  installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;

    banner.classList.remove('is-visible');
    if (outcome === 'accepted') {
      localStorage.setItem(INSTALL_KEY, '1');
      // Brief success feedback
      if (navigator.vibrate) navigator.vibrate([10, 50, 10]);
    }
  });

  /* Dismiss button */
  dismissBtn?.addEventListener('click', () => {
    banner.classList.remove('is-visible');
    localStorage.setItem(DISMISSED_KEY, '1');
  });

  /* Installed event */
  window.addEventListener('appinstalled', () => {
    banner.classList.remove('is-visible');
    localStorage.setItem(INSTALL_KEY, '1');
    deferredPrompt = null;
  });

})();
