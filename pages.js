/* Seguro Insurance Center: coverage pages (menu + quote form) */
(function () {
  'use strict';

  var WEB3FORMS_ACCESS_KEY = '8d3f79bb-68c3-428b-966e-adf925560724';
  var lang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2);
  var es = lang === 'es';

  // ---------- Mobile menu ----------
  var toggle = document.getElementById('menuToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = toggle.classList.toggle('open');
      links.classList.toggle('open', open);
      document.body.classList.toggle('no-scroll', open);
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.classList.remove('open');
        links.classList.remove('open');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  // ---------- Nav shadow on scroll ----------
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 20); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---------- Year ----------
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ---------- Quote form (Web3Forms) ----------
  document.querySelectorAll('form.page-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var required = form.querySelectorAll('[required]');
      for (var i = 0; i < required.length; i++) {
        if (!required[i].value.trim()) {
          required[i].focus();
          required[i].classList.add('field-error');
          (function (f) { setTimeout(function () { f.classList.remove('field-error'); }, 2500); })(required[i]);
          return;
        }
      }

      var btn = form.querySelector('button[type="submit"]');
      var original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span>' + (es ? 'Enviando...' : 'Sending...') + '</span>';

      var service = form.getAttribute('data-service') || 'Coverage page';
      var data = new FormData(form);
      var lines = [];
      data.forEach(function (value, key) {
        if (['botcheck', 'access_key', 'subject', 'from_name', 'message'].indexOf(key) === -1 && String(value).trim()) {
          lines.push(key.charAt(0).toUpperCase() + key.slice(1) + ': ' + value);
        }
      });
      var details = (data.get('details') || '').toString().trim();
      lines.push('Page: ' + window.location.pathname);
      lines.push('Language: ' + (es ? 'Spanish' : 'English'));

      data.append('access_key', WEB3FORMS_ACCESS_KEY);
      data.append('subject', 'New Quote Request (' + service + ') - Seguro Insurance Center');
      data.append('from_name', 'Seguro Insurance Website');
      data.set('message', lines.join('\r\n'));
      if (details) data.delete('details');

      fetch('https://api.web3forms.com/submit', { method: 'POST', body: data })
        .then(function (r) { return r.json(); })
        .then(function (result) {
          if (!result.success) throw new Error(result.message || 'Submission failed');
          if (window.seguroTrack) window.seguroTrack('generate_lead', { form_name: 'Quote Request', service: service });
          form.innerHTML =
            '<div class="page-form-success">' +
            '<div class="page-form-success-icon">&#10003;</div>' +
            '<div class="page-form-success-title">' + (es ? '¡Recibido!' : 'Got it!') + '</div>' +
            '<p>' + (es
              ? 'Te llamamos o te escribimos pronto, normalmente el mismo día hábil. ¿Tienes prisa? Llama al 757-703-9595.'
              : 'We will call or text you soon, usually the same business day. In a hurry? Call 757-703-9595.') + '</p>' +
            '</div>';
        })
        .catch(function (err) {
          console.error('Form error:', err);
          btn.innerHTML = '<span>' + (es ? 'Error. Llámanos al 757-703-9595' : 'Error. Please call 757-703-9595') + '</span>';
          setTimeout(function () { btn.disabled = false; btn.innerHTML = original; }, 3400);
        });
    });
  });
})();
