/* ---------------------------------------------
   Seguro Insurance Center: Google Analytics 4
   ---------------------------------------------
   Paste the GA4 Measurement ID below (looks like G-AB12CD34EF).
   Until a real ID is set, nothing loads and nothing is sent.

   Events sent:
     generate_lead   a quote or contact form was successfully sent
     click_call      someone tapped a phone number
     click_text      someone tapped a text (SMS) link
     click_whatsapp  someone tapped a WhatsApp link
     click_get_quote     someone tapped a Get a Quote button (EN or ES)
     click_client_login  someone tapped a Client Login link (EN or ES)
     Note: what happens inside the EZLynx quote and login windows is
     tracked in EZLynx, not here.
--------------------------------------------- */
(function () {
  'use strict';

  var GA_ID = 'G-H9Z7Y2Y0R2';

  var enabled = /^G-[A-Z0-9]{6,}$/.test(GA_ID) && GA_ID !== 'G-XXXXXXXXXX';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  if (enabled) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  function pageLang() {
    return (document.documentElement.getAttribute('lang') || 'en').slice(0, 2);
  }

  // Global helper other scripts call, e.g. seguroTrack('generate_lead', { form_name: 'Quote Request' })
  window.seguroTrack = function (name, params) {
    params = params || {};
    params.page_language = params.page_language || pageLang();
    if (enabled) gtag('event', name, params);
  };

  // Track taps on call, text and WhatsApp links anywhere on the page
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var section = a.closest('[id]');
    var params = {
      link_url: href,
      link_location: section ? section.id : 'page'
    };
    if (href.indexOf('tel:') === 0) {
      window.seguroTrack('click_call', params);
    } else if (href.indexOf('sms:') === 0) {
      window.seguroTrack('click_text', params);
    } else if (/wa\.me|whatsapp\.com/i.test(href)) {
      window.seguroTrack('click_whatsapp', params);
    } else if (/^\/(quote|es\/cotizacion)\/?$/.test(href) || /quote\.aspx/i.test(href)) {
      window.seguroTrack('click_get_quote', params);
    } else if (/^\/(client-login|es\/portal-clientes)\/?$/.test(href) || /EzlynxCustomerService/i.test(href)) {
      window.seguroTrack('click_client_login', params);
    }
  }, true);
})();
