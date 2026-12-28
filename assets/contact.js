/* The "Contact me" popup on the website pages.
   This site has no server, so Send hands the message to the visitor's own email app, addressed to us.
   Nothing typed here is stored or sent anywhere by the page itself. */
(function () {
  'use strict';
  var TO = 'eyetrials@atomicmail.io';
  var box = null;

  var CSS =
    '.ct{width:min(440px,calc(100vw - 32px));padding:0;border:1.5px solid rgba(31,209,122,.45);border-radius:18px;background:#0b2415;color:#ecfff2;' +
    'font:400 15px/1.5 Sora,system-ui,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.8)}' +
    '.ct::backdrop{background:rgba(3,8,6,.78)}' +
    '.ct form,.ct .done{padding:22px}' +
    '.ct h2{margin:0 0 4px;font:700 22px/1.2 Sora,system-ui,sans-serif;color:#ecfff2}' +
    '.ct label{display:block;margin-top:14px;font-weight:600;font-size:14px}' +
    '.ct input,.ct textarea{display:block;width:100%;margin-top:6px;padding:11px 12px;border-radius:10px;border:1.5px solid rgba(236,255,242,.3);' +
    'background:#030806;color:#ecfff2;font:400 16px/1.4 Sora,system-ui,sans-serif}' +
    '.ct textarea{min-height:110px;resize:vertical}' +
    '.ct input:focus-visible,.ct textarea:focus-visible,.ct button:focus-visible{outline:3px solid #ffc531;outline-offset:2px}' +
    '.ct p{margin:12px 0 0;font-size:13px;color:#a9c9b6}.ct .done p{font-size:15px;color:#cfe6d8}.ct a{color:#ffc531;overflow-wrap:anywhere}' +
    '.ct .row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}' +
    '.ct button{min-height:46px;padding:10px 12px;border-radius:999px;cursor:pointer;font:700 15px/1.2 Sora,system-ui,sans-serif;' +
    'color:#ecfff2;background:#030806;border:1.5px solid #ecfff2}' +
    '.ct button.send{color:#06140c;background:#ffc531;border-color:#ffc531}';

  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement('dialog');
    box.className = 'ct';
    box.setAttribute('aria-labelledby', 'ctTitle');
    box.innerHTML =
      '<form method="dialog" novalidate>' +
        '<h2 id="ctTitle">Contact me</h2>' +
        '<label for="ctWho">Your name or email address</label>' +
        '<input id="ctWho" name="who" type="text" maxlength="120" autocomplete="name" required>' +
        '<label for="ctMsg">Brief message</label>' +
        '<textarea id="ctMsg" name="msg" maxlength="1000" required></textarea>' +
        '<p id="ctNote">Send opens your email app with this message ready to go.</p>' +
        '<div class="row"><button type="button" data-ct="cancel">Cancel</button><button type="submit" class="send">Send</button></div>' +
      '</form>' +
      '<div class="done" hidden>' +
        '<h2>Almost there</h2>' +
        '<p>Your email app should now be open with the message. Press send there to finish.</p>' +
        '<p>Nothing opened? Write to <a href="mailto:' + TO + '">' + TO + '</a>.</p>' +
        '<div class="row"><span></span><button type="button" data-ct="cancel">Close</button></div>' +
      '</div>';
    document.body.appendChild(box);

    var form = box.querySelector('form'), done = box.querySelector('.done'), note = box.querySelector('#ctNote');
    box.addEventListener('click', function (e) {
      if (e.target.getAttribute('data-ct') === 'cancel') box.close();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var who = form.who.value.trim(), msg = form.msg.value.trim();
      if (!who || !msg) {
        note.textContent = 'Please fill in both boxes.';
        (who ? form.msg : form.who).focus();
        return;
      }
      var a = document.createElement('a');
      a.href = 'mailto:' + TO +
        '?subject=' + encodeURIComponent('Dodge the Walls: message from ' + who) +
        '&body=' + encodeURIComponent(msg + '\n\nFrom: ' + who);
      box.appendChild(a); a.click(); a.remove();
      form.hidden = true; done.hidden = false;
      done.querySelector('button').focus();
    });
    box.addEventListener('close', function () {
      form.hidden = false; done.hidden = true;
      note.textContent = 'Send opens your email app with this message ready to go.';
    });
  }

  function open() {
    if (!window.HTMLDialogElement) { location.href = 'mailto:' + TO; return; }   // very old browsers: plain email link
    if (!box) build();
    box.showModal();
    box.querySelector('input').focus();
  }

  function start() {
    [].forEach.call(document.querySelectorAll('[data-contact]'), function (b) { b.addEventListener('click', open); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
