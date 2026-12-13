(function () {
  // navigacia: po hero prepne na papier
  var nav = document.querySelector('.nav');
  var hero = document.querySelector('.hero');
  var mobilCta = document.getElementById('mobil-cta');
  var reg = document.getElementById('registracia');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > hero.offsetHeight - 60);
    var r = reg.getBoundingClientRect();
    var vRegistracii = r.top < innerHeight && r.bottom > 0;
    mobilCta.classList.toggle('ukaz', window.scrollY > hero.offsetHeight * 0.8 && !vRegistracii);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // perforacia vstupenky na hrane kazdej sekcie vo farbe predoslej plochy
  var plochy = [].slice.call(document.querySelectorAll('main > section, main > .odpocet-pas, .pata'));
  for (var i = 1; i < plochy.length; i++) {
    var pred = getComputedStyle(plochy[i - 1]).backgroundColor;
    var teraz = getComputedStyle(plochy[i]).backgroundColor;
    if (pred !== teraz) { plochy[i].classList.add('perf'); plochy[i].style.setProperty('--pred', pred); }
  }

  // odpocet do 11. 2. 2027 9:30 (Bratislava)
  var start = new Date('2027-02-11T09:30:00+01:00').getTime();
  var odpocty = document.querySelectorAll('[data-odpocet]');
  function dvojmiestne(n) { return (n < 10 ? '0' : '') + n; }
  function tik() {
    var zost = Math.max(0, start - Date.now());
    var d = Math.floor(zost / 864e5), h = Math.floor(zost / 36e5) % 24, m = Math.floor(zost / 6e4) % 60, s = Math.floor(zost / 1e3) % 60;
    odpocty.forEach(function (o) {
      o.querySelector('[data-d]').textContent = d;
      o.querySelector('[data-h]').textContent = dvojmiestne(h);
      o.querySelector('[data-m]').textContent = dvojmiestne(m);
      o.querySelector('[data-s]').textContent = dvojmiestne(s);
    });
  }
  tik(); setInterval(tik, 1000);

  // kapacita sály: ukazujeme az od 40 ziadosti, aby nizke cislo neodradzalo
  var KAPACITA = 120, PRAH = 40;
  fetch(window.AIMIND.url + '/rest/v1/rpc/aimind_pocet', {
    method: 'POST',
    headers: { 'apikey': window.AIMIND.key, 'Content-Type': 'application/json' },
    body: '{}'
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
    if (!p || p.osobne < PRAH) return;
    var box = document.querySelector('[data-kapacita]');
    var pct = Math.min(100, Math.round(p.osobne / KAPACITA * 100));
    box.querySelector('[data-kapacita-text]').textContent = p.osobne >= KAPACITA
      ? 'Záujem o sálu už prevyšuje kapacitu (' + p.osobne + ' žiadostí na 120 miest). Online miesto máte isté.'
      : 'O miesto v sále požiadalo ' + p.osobne + ' ľudí. Zostáva ' + (KAPACITA - p.osobne) + ' miest.';
    box.hidden = false;
    requestAnimationFrame(function () { box.querySelector('[data-kapacita-pruh]').style.width = pct + '%'; });
  }).catch(function () {});

  // formular
  var form = document.getElementById('formular');
  var osobne = document.getElementById('osobne');
  var polia = document.getElementById('osobne-polia');
  var chyba = document.getElementById('chyba');
  var hotovo = document.getElementById('hotovo');
  var hotovoText = document.getElementById('hotovo-text');
  var velkost = form.querySelector('.velkost');
  var ZAZNAM = 'https://buy.stripe.com/3cI9ATgzF9TjfXu2fJ0Ba09';
  if (/[?&]zaznam=zaplateny/.test(location.search)) {
    var zd = document.getElementById('zaznam-dakujeme');
    zd.hidden = false;
    var zb = document.getElementById('zdielaj');
    zb.classList.add('zdielaj-karta');
    zd.parentNode.insertBefore(zb, zd.nextSibling);
    zdielanie();
  }
  // UTM a zdroj aj do platby za zaznam
  document.querySelectorAll('a[data-zaznam]').forEach(function (a) {
    var u = new URL(ZAZNAM); var q = new URLSearchParams(location.search);
    if (q.get('utm_source')) u.searchParams.set('utm_source', q.get('utm_source'));
    if (q.get('utm_campaign')) u.searchParams.set('utm_campaign', q.get('utm_campaign'));
    a.href = u.toString();
  });

  // zdielanie: kazdy kanal ma vlastne UTM, ref = prvych 8 znakov SHA-256 e-mailu (kto pozval)
  async function refKod(email) {
    if (!(window.crypto && crypto.subtle)) return '';
    var h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.toLowerCase()));
    return [].slice.call(new Uint8Array(h)).slice(0, 4).map(function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
  }
  function odkaz(kanal) {
    var u = new URL('https://aimind.sk/');
    u.searchParams.set('utm_source', 'zdielanie');
    u.searchParams.set('utm_medium', kanal);
    u.searchParams.set('utm_campaign', 'aimind-pozvanka');
    var ref = ''; try { ref = localStorage.getItem('aimind_ref') || ''; } catch (e) {}
    if (ref) u.searchParams.set('ref', ref);
    return u.toString();
  }
  var POZVANKA = 'AI Mind 2027: ranný event o tom, ako využiť AI v práci v roku 2027. Štvrtok 11. 2. v Bratislave aj online, vstup zadarmo. Ja už mám vstupenku, zaregistruj sa tu:';
  function zdielanie() {
    var box = document.getElementById('zdielaj');
    var set = function (k, href) { var a = box.querySelector('[data-zdielaj=' + k + ']'); if (a) a.href = href; };
    set('whatsapp', 'https://wa.me/?text=' + encodeURIComponent(POZVANKA + ' ' + odkaz('whatsapp')));
    set('linkedin', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(odkaz('linkedin')));
    set('facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(odkaz('facebook')));
    set('email', 'mailto:?subject=' + encodeURIComponent('Poď na AI Mind 2027 (11. 2., zadarmo)') + '&body=' + encodeURIComponent('Ahoj,\n\n' + POZVANKA + '\n' + odkaz('email') + '\n'));
    var nat = box.querySelector('[data-zdielaj=nativne]');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      nat.hidden = false;
      nat.onclick = function () { navigator.share({ title: 'AI Mind 2027', text: POZVANKA, url: odkaz('nativne') }).catch(function () {}); };
    }
    box.querySelector('[data-zdielaj=kopirovat]').onclick = function () {
      var t = POZVANKA + ' ' + odkaz('odkaz');
      var hotovoKop = function () { var s = document.getElementById('zdielaj-skopirovane'); s.hidden = false; setTimeout(function () { s.hidden = true; }, 4000); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(hotovoKop, function () { prompt('Skopírujte pozvánku:', t); });
      else prompt('Skopírujte pozvánku:', t);
    };
  }

  function prepniOsobne() {
    polia.hidden = !osobne.checked;
  }
  osobne.addEventListener('change', prepniOsobne);
  document.querySelectorAll('[data-osobne-cta]').forEach(function (a) {
    a.addEventListener('click', function () { osobne.checked = true; prepniOsobne(); });
  });

  function ukazChybu(text, pole) {
    chyba.textContent = text;
    chyba.hidden = false;
    if (pole) { pole.classList.add('chybne'); if (pole.focus) pole.focus(); }
  }
  form.addEventListener('input', function (e) {
    if (e.target.classList) e.target.classList.remove('chybne');
    velkost.classList.remove('chybne');
    chyba.hidden = true;
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    chyba.hidden = true;
    var d = new FormData(form);
    if (d.get('web')) return;

    var meno = (d.get('meno') || '').trim();
    var email = (d.get('email') || '').trim();
    if (meno.length < 2) return ukazChybu('Napíšte, prosím, meno a priezvisko.', form.meno);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return ukazChybu('Skontrolujte, prosím, e-mail.', form.email);
    if (!d.get('velkost_firmy')) { velkost.classList.add('chybne'); velkost.scrollIntoView({ block: 'center', behavior: 'smooth' }); return ukazChybu('Vyberte, prosím, koľko ľudí je vo vašej firme.'); }
    var jeOsobne = osobne.checked;
    if (jeOsobne) {
      if (!(d.get('firma') || '').trim()) return ukazChybu('Pri osobnej účasti doplňte, prosím, firmu.', form.firma);
      if (!(d.get('pozicia') || '').trim()) return ukazChybu('Pri osobnej účasti doplňte, prosím, pozíciu.', form.pozicia);
    }
    if (!form.suhlas.checked) return ukazChybu('Bez súhlasu so spracovaním údajov vás nevieme zaregistrovať.', form.suhlas);

    var utm = {};
    new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_|^fbclid$|^gclid$|^ref$/.test(k)) utm[k] = v; });

    var telo = {
      meno: meno,
      email: email,
      velkost_firmy: d.get('velkost_firmy'),
      osobne: jeOsobne,
      firma: jeOsobne ? (d.get('firma') || '').trim() : null,
      pozicia: jeOsobne ? (d.get('pozicia') || '').trim() : null,
      ciel: jeOsobne ? ((d.get('ciel') || '').trim() || null) : null,
      zaznam_zaujem: !!form.zaznam_zaujem.checked,
      utm: Object.keys(utm).length ? utm : null,
      suhlas: true
    };

    var btn = form.querySelector('button');
    btn.disabled = true;
    try {
      var r = await fetch(window.AIMIND.url + '/rest/v1/aimind_registracie', {
        method: 'POST',
        headers: { 'apikey': window.AIMIND.key, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify(telo)
      });
      if (r.status === 409) {
        btn.disabled = false;
        return ukazChybu('Tento e-mail už je zaregistrovaný. Vstupenku už máte.', form.email);
      }
      if (!r.ok) throw new Error(r.status);
      if (telo.zaznam_zaujem) {
        try { localStorage.setItem('aimind_ref', await refKod(email)); } catch (e2) {}
        var u = new URL(ZAZNAM);
        u.searchParams.set('prefilled_email', email);
        if (utm.utm_source) u.searchParams.set('utm_source', utm.utm_source);
        if (utm.utm_campaign) u.searchParams.set('utm_campaign', utm.utm_campaign);
        location.href = u.toString();
        return;
      }
      try { localStorage.setItem('aimind_ref', await refKod(email)); } catch (e2) {}
      zdielanie();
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
