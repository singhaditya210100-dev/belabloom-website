// Short enquiry form on the pest control landing pages (form.lp-form).
// The enquiry is emailed through Web3Forms, the same way the contact page does it. When it has been sent,
// the lead conversion from track.js is counted. If sending fails, the visitor gets a ready-written
// WhatsApp message instead, so the enquiry is not lost.
(function () {
  var WHATSAPP = '919930362961';

  function send(e) {
    e.preventDefault();
    var form = e.target;
    var btn = form.querySelector('.btn-submit');
    var fields = {};
    new FormData(form).forEach(function (value, key) { if (value) fields[key] = value; }); // optional fields left empty are not sent
    fields.page = location.pathname;
    btn.textContent = 'Sending…';
    btn.disabled = true;

    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(fields),
    })
      .then(function (res) { return res.json(); })
      .then(function (data) { return data.success === true; }, function () { return false; })
      .then(function (sent) {
        var box = form.parentNode;
        form.style.display = 'none';
        if (sent) {
          if (window.bbLead) window.bbLead();
          box.querySelector('.lp-sent').classList.add('show');
          return;
        }
        var text = [
          'Pest control enquiry from belabloom.com',
          'Name: ' + fields.name + ' (' + fields.company + ')',
          'Phone: ' + fields.phone + (fields.email ? ' | Email: ' + fields.email : ''),
          'Premises: ' + (fields.premises || '-'),
          '',
          fields.message || '',
        ].join('\n');
        box.querySelector('.lp-wa-link').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
        box.querySelector('.lp-failed').classList.add('show');
      });
  }

  var forms = document.querySelectorAll('form.lp-form-fields');
  for (var i = 0; i < forms.length; i++) forms[i].addEventListener('submit', send);
})();
