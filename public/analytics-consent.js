(function () {
  const measurementId = 'G-789M0YX32C';
  const key = 'rhenivo-analytics-consent';
  const lang = (document.documentElement.lang || 'de').slice(0, 2);
  const copy = {
    de: ['Analyse erlauben?', 'Wir nutzen Google Analytics, um die Nutzung der Website zu verstehen. Dabei werden erst nach Ihrer Zustimmung Daten verarbeitet.', 'Akzeptieren', 'Ablehnen', 'Datenschutz'],
    en: ['Allow analytics?', 'We use Google Analytics to understand how this website is used. Data is processed only after your consent.', 'Accept', 'Decline', 'Privacy'],
    fr: ['Autoriser les statistiques ?', 'Nous utilisons Google Analytics pour comprendre l’utilisation du site. Les données ne sont traitées qu’après votre consentement.', 'Accepter', 'Refuser', 'Confidentialité'],
    es: ['¿Permitir analítica?', 'Usamos Google Analytics para comprender el uso del sitio. Los datos solo se procesan con su consentimiento.', 'Aceptar', 'Rechazar', 'Privacidad'],
    it: ['Consentire le statistiche?', 'Usiamo Google Analytics per capire come viene utilizzato il sito. I dati vengono trattati solo dopo il consenso.', 'Accetta', 'Rifiuta', 'Privacy']
  }[lang] || null;
  const t = copy;
  if (!t) return;
  const privacyPage = lang === 'de' ? 'datenschutz.html' : 'datenschutz-' + lang + '.html';
  function loadAnalytics() {
    if (window.__rhenivoAnalyticsLoaded) return;
    window.__rhenivoAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { anonymize_ip: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
  }
  function save(value) {
    localStorage.setItem(key, value);
    document.querySelector('.consent-banner')?.remove();
    if (value === 'granted') loadAnalytics();
  }
  if (localStorage.getItem(key) === 'granted') loadAnalytics();
  if (localStorage.getItem(key)) return;
  const banner = document.createElement('aside');
  banner.className = 'consent-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-labelledby', 'consent-title');
  banner.innerHTML = '<div><strong id="consent-title">' + t[0] + '</strong><p>' + t[1] + ' <a href="' + privacyPage + '">' + t[4] + '</a></p></div><div class="consent-actions"><button type="button" data-consent="declined" class="consent-secondary">' + t[3] + '</button><button type="button" data-consent="granted" class="button button-primary">' + t[2] + '</button></div>';
  document.body.appendChild(banner);
  banner.addEventListener('click', function (event) {
    const button = event.target.closest('[data-consent]');
    if (button) save(button.dataset.consent);
  });
})();
