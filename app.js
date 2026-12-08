(function () {
  var nav = document.querySelector('.nav');
  var hero = document.querySelector('.hero');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > hero.offsetHeight - 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var form = document.getElementById('formular');
  var osobne = document.getElementById('osobne');
  var polia = document.getElementById('osobne-polia');
  var chyba = document.getElementById('chyba');
  var hotovo = document.getElementById('hotovo');
  var hotovoText = document.getElementById('hotovo-text');

  osobne.addEventListener('change', function () {
    polia.hidden = !osobne.checked;
    polia.querySelectorAll('input[name=firma], input[name=pozicia], select').forEach(function (el) {
      el.required = osobne.checked;
    });
  });

  function ukazChybu(text, pole) {
    chyba.textContent = text;
    chyba.hidden = false;
    if (pole) { pole.classList.add('chybne'); pole.focus(); }
  }

  form.addEventListener('input', function (e) {
    e.target.classList && e.target.classList.remove('chybne');
    chyba.hidden = true;
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    chyba.hidden = true;
    var d = new FormData(form);
    if (d.get('web')) return; // medovy hrniec pre botov

    var meno = (d.get('meno') || '').trim();
    var email = (d.get('email') || '').trim();
    if (meno.length < 2) return ukazChybu('Napíšte, prosím, meno a priezvisko.', form.meno);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return ukazChybu('Skontrolujte, prosím, e-mail.', form.email);
    var jeOsobne = osobne.checked;
    if (jeOsobne) {
      if (!(d.get('firma') || '').trim()) return ukazChybu('Pri osobnej účasti doplňte, prosím, firmu.', form.firma);
      if (!(d.get('pozicia') || '').trim()) return ukazChybu('Pri osobnej účasti doplňte, prosím, pozíciu.', form.pozicia);
      if (!d.get('velkost_firmy')) return ukazChybu('Vyberte, prosím, veľkosť firmy.', form.velkost_firmy);
    }
    if (!form.suhlas.checked) return ukazChybu('Bez súhlasu so spracovaním údajov vás nevieme zaregistrovať.', form.suhlas);

    var utm = {};
    new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_|^fbclid$|^gclid$/.test(k)) utm[k] = v; });

    var telo = {
      meno: meno,
      email: email,
      osobne: jeOsobne,
      firma: jeOsobne ? (d.get('firma') || '').trim() : null,
      pozicia: jeOsobne ? (d.get('pozicia') || '').trim() : null,
      velkost_firmy: jeOsobne ? d.get('velkost_firmy') : null,
      ciel: jeOsobne ? ((d.get('ciel') || '').trim() || null) : null,
      utm: Object.keys(utm).length ? utm : null,
      suhlas: true
    };

    var btn = form.querySelector('button');
    btn.disabled = true;
    try {
      var r = await fetch(window.AIMIND.url + '/rest/v1/aimind_registracie', {
        method: 'POST',
        headers: {
          'apikey': window.AIMIND.key,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(telo)
      });
      if (r.status === 409) {
        btn.disabled = false;
        return ukazChybu('Tento e-mail už je zaregistrovaný. Ak chcete niečo zmeniť, odpovedzte na potvrdzovací e-mail.', form.email);
      }
      if (!r.ok) throw new Error(r.status);
      form.hidden = true;
      hotovoText.textContent = jeOsobne
        ? 'Online účasť máte istú. O mieste v sále AlmaCareer vám napíšeme e-mailom. Odkaz na vysielanie pošleme deň vopred.'
        : 'Odkaz na online vysielanie vám pošleme e-mailom deň vopred a ešte raz ráno pred začiatkom.';
      hotovo.hidden = false;
      hotovo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      btn.disabled = false;
      ukazChybu('Registrácia sa nepodarila. Skúste to, prosím, o chvíľu znova.');
    }
  });
})();

// logo Kamil Aujesky: striedanie A (A, goticke A, A, ciapka, kazde 2,4 s)
(function(){
  function fit(){document.querySelectorAll('.slot').forEach(function(s){
    var a=s.querySelector('.va'); s.style.removeProperty('--aw');
    var fs=parseFloat(getComputedStyle(s).fontSize);
    s.style.setProperty('--aw',(a.getBoundingClientRect().width/fs).toFixed(3)+'em');});}
  document.fonts.ready.then(fit); addEventListener('resize',fit);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var sloty=[].slice.call(document.querySelectorAll('.wm .slot'));
  var seq=['a','g','a','c'], i=0;
  sloty.forEach(function(s){
    var w=s.closest('.wm'), alt='g';
    w.addEventListener('mouseenter',function(){s._hover=true; s.dataset.s=alt; alt=alt==='g'?'c':'g';});
    w.addEventListener('mouseleave',function(){s._hover=false; s.dataset.s='a';});
  });
  setInterval(function(){ i=(i+1)%seq.length; sloty.forEach(function(s){ if(!s._hover) s.dataset.s=seq[i]; }); },2400);
})();
