/* نادي غراس — الإصدار 0.1 */
(function () {
  'use strict';
  var SB_URL = 'https://pcawdjzmvsdiynimgbgu.supabase.co';
  var SB_KEY = 'sb_publishable_fqP8mKShZEGlXKU2eAatFg_elP8Q257';
  var DOMAIN = 'gheras.local';
  var sb = window.supabase.createClient(SB_URL, SB_KEY);
  var started = false, prof = null, term = null, settings = {}, cache = {};
  var main = document.getElementById('main'), tabsEl = document.getElementById('tabs'), top = document.getElementById('top'), toastEl = document.getElementById('toast');

  /* ---------- helpers ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) { return '<bdi dir="ltr">' + esc(Number(n || 0).toLocaleString('en-US')) + '</bdi>'; }
  function signed(n) { n = Number(n || 0); return '<bdi dir="ltr" class="' + (n < 0 ? 'neg' : 'pos') + '">' + (n < 0 ? '−' : '+') + Math.abs(n) + '</bdi>'; }
  var tt;
  function toast(t, bad) { toastEl.textContent = t; toastEl.className = 'on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(function () { toastEl.className = ''; }, 2800); }
  function fail(e) { console.error(e); toast((e && e.message) || 'حدث خطأ، حاول مرة ثانية', true); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function when(s) { var d = new Date(s); return d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }); }
  async function q(p) { var r = await p; if (r.error) throw r.error; return r.data; }
  function loading() { main.innerHTML = '<div class="pad" aria-busy="true" aria-label="جارٍ التحميل"><div class="sk h"></div><div class="sk"></div><div class="sk"></div></div>'; }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function fx() {
    if (calm) return;
    main.querySelectorAll('.stats b bdi, .chip bdi').forEach(function (el) {
      var raw = el.textContent.replace(/,/g, ''), n = Number(raw); if (!raw || isNaN(n) || n < 2) return;
      var t0 = performance.now(), dur = Math.min(900, 300 + n * 2);
      (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(n * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }
  function rain() {
    if (calm) return; var r = document.createElement('div'); r.className = 'rain'; r.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 16; i++) r.innerHTML += '<i style="--x:' + (4 + i * 6) + '%;--w:' + ((i * 7) % 10) / 20 + 's"></i>';
    document.body.appendChild(r); setTimeout(function () { r.remove(); }, 1700);
  }
  function card(inner, cls) { return '<section class="card ' + (cls || '') + '">' + inner + '</section>'; }
  function empty(t) { return '<div class="empty"><i></i><p>' + esc(t) + '</p></div>'; }
  var ROLE_AR = { student: 'طالب', parent: 'ولي أمر', supervisor: 'مشرف', judge: 'مقيّم', director: 'مدير النادي', admin: 'مدير النظام' };
  var GRADE_AR = { m1: 'أول متوسط', m2: 'ثاني متوسط', m3: 'ثالث متوسط', graduate: 'خريج' };
  var ATT_AR = { early: 'مبكر', asr: 'العصر', maghrib: 'المغرب', excused: 'بعذر', absent: 'غائب' };
  var KIND_AR = { meeting: 'لقاء', rest: 'راحة', full_day: 'يوم كامل', overnight: 'مبيت', final_trip: 'رحلة ختامية' };
  function isStaff() { return ['supervisor', 'director', 'admin'].indexOf(prof.role) >= 0; }
  function isAdmin() { return ['director', 'admin'].indexOf(prof.role) >= 0; }
  function level(drops) { var ls = settings.levels || [{ name: 'بذرة', min: 0 }], i = 0; ls.forEach(function (l, k) { if (drops >= l.min) i = k; }); var nx = ls[i + 1]; return { i: i, name: ls[i].name, next: nx ? nx.name : null, left: nx ? nx.min - drops : 0, pct: nx ? Math.round((drops - ls[i].min) * 100 / (nx.min - ls[i].min)) : 100 }; }


  /* ---------- media (YouTube) ---------- */
  var CHANNEL = 'https://www.youtube.com/@Ghiras';
  function ytId(u) { u = String(u || '').trim(); var m = u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/|\/embed\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(u) ? u : null); }
  function mediaStrip(items, title) {
    items = (items || []).filter(function (x) { return x && /^[A-Za-z0-9_-]{11}$/.test(x.id || ''); });
    if (!items.length) return '';
    return '<section class="media"><div class="media-h"><h2>' + esc(title) + '</h2><a href="' + CHANNEL + '" target="_blank" rel="noopener">قناة النادي ‹</a></div><div class="media-row">' + items.map(function (x) {
      return '<a class="mcard" href="https://www.youtube.com/watch?v=' + x.id + '" target="_blank" rel="noopener"><span class="mthumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + x.id + '/hqdefault.jpg" alt=""><i aria-hidden="true"></i></span><b>' + esc(x.title || 'مقطع من النادي') + '</b></a>';
    }).join('') + '</div></section>';
  }



  /* ---------- icons ---------- */
  var IC = {
    nset: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/><circle cx="18" cy="6" r="3" fill="currentColor" stroke="none"/>',
    progs: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M12 13v4M9 20h6M5 6h3M16 6h3"/><circle cx="18.5" cy="17.5" r="2.5"/>',
    mytrips: '<path d="M3 20h18M5 20l7-14 7 14"/><path d="M12 6V3l4 1.5-4 1.5"/>',
    trips: '<path d="M3 20h18M5 20l7-14 7 14"/><path d="M9.5 15h5"/>',
    consents: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 15l2 2 4-4"/>',
    prate: '<path d="M12 4l2.200 4.500 5 .700-3.600 3.500.900 5L12 15.300 7.500 17.700l.900-5L4.800 9.200l5-.700z"/>',
    goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.500"/>',
    store: '<path d="M4 9h16l-1 11H5z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>',
    excuse: '<path d="M5 4h14v12H9l-4 4z"/><path d="M9 9h6M9 12h4"/>',
    excuses: '<path d="M5 4h14v12H9l-4 4z"/><path d="M9 10l2 2 4-4"/>',
    schedule: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8 14h3M13 14h3M8 17h3"/>',
    viewas: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    evaluate: '<path d="M9 5h10M9 12h10M9 19h10"/><path d="M4 5l1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10"/>',
    mycard: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>',
    reports: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 16v-3M12 16V9M15 16v-5"/>',
    home: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    points: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
    leader: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>',
    more: '<rect x="4" y="4" width="6" height="6" rx="1.500"/><rect x="14" y="4" width="6" height="6" rx="1.500"/><rect x="4" y="14" width="6" height="6" rx="1.500"/><rect x="14" y="14" width="6" height="6" rx="1.500"/>',
    kid: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    approve: '<circle cx="12" cy="12" r="9"/><path d="M8 12.500l3 3 5-6"/>',
    record: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    attend: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2 20c0-3.500 3-5 7-5s7 1.500 7 5"/><circle cx="17.500" cy="9" r="2.500"/><path d="M17 15c3 0 5 1.500 5 4"/>',
    dash: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    setup: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    judge: '<path d="M12 3l2.700 5.600 6.300.900-4.500 4.300 1 6.200-5.500-3-5.500 3 1-6.200L3 9.500l6.300-.900z"/>',
    news: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    notif: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    mydata: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2.500"/><path d="M5.500 17c.500-2 2-3 3.500-3s3 1 3.500 3M15 10h3M15 14h3"/>',
    checkin: '<path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    pw: '<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    newsadd: '<path d="M4 10v4l10 5V5z"/><path d="M14 9a4 4 0 0 1 0 6M6 15v4h3"/>'
  };
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || IC.more).replace(/\.(\d)00/g, '.$1') + '</svg>'; }

  /* ---------- photos ---------- */
  var PHOTOS = [['01', 'تكريم فارس النادي في الحفل الختامي', 0], ['02', 'دوري كرة القدم', 1], ['03', 'مسابقة الحروف', 0], ['04', 'أخوّة غراس', 0], ['05', 'في استقبال الضيوف', 0], ['06', 'تكريم الشركاء', 0], ['07', 'لقاء تربوي', 0], ['08', 'هدية التميّز', 0], ['09', 'الحفل الختامي', 1], ['10', 'ألعاب حركية في رحلة أبها', 0], ['11', 'من رحلة أبها', 0], ['12', 'كأس البطولة', 0], ['13', 'تحدّي العصيّ', 0], ['14', 'اللقاءات الإعلامية', 0], ['15', 'تجربة الجوجيتسو', 0], ['16', 'جلسة الأسرة', 0], ['17', 'ليلة البخور', 0], ['18', 'جلسة الشبّة', 0], ['19', 'عشاء التكريم', 0], ['20', 'دوري الكرة الطائرة', 0]];
  function cover(no, title, sub, back) {
    return '<header class="cover"><img src="photos/p' + no + '.jpg" alt=""><div class="cover-in">' + '<h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></header>';
  }
  function moment() {
    var p = PHOTOS[Math.floor(Date.now() / 864e5) % PHOTOS.length];
    return '<button type="button" class="moment" data-ph="' + p[0] + '"><img loading="lazy" src="photos/p' + p[0] + '.jpg" alt=""><span><small>لحظة من غراس</small><b>' + esc(p[1]) + '</b></span></button>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ph]'), lb = document.getElementById('lb');
    if (lb && (!b)) { if (e.target.closest('#lb')) lb.remove(); return; }
    if (!b) return;
    var p = PHOTOS.filter(function (x) { return x[0] === b.dataset.ph; })[0]; if (!p) return;
    var d = document.createElement('div'); d.id = 'lb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', p[1]);
    d.innerHTML = '<img src="photos/p' + p[0] + '.jpg" alt="' + esc(p[1]) + '"><p>' + esc(p[1]) + '</p><button type="button" class="btn small">إغلاق</button>';
    document.body.appendChild(d); d.querySelector('button').focus();
  });
  document.addEventListener('keydown', function (e) { var lb = document.getElementById('lb'); if (lb && e.key === 'Escape') lb.remove(); });

  /* ---------- auth ---------- */
  function viewLogin(msg) {
    top.hidden = true; tabsEl.hidden = true; sideEl.hidden = true; leavesOff(); document.body.className = '';
    var hr = new Date().getHours(), night = hr >= 19 || hr < 5, greet = hr >= 4 && hr < 12 ? 'صباح الخير' : 'مساء الخير';
    var hij = ''; try { hij = new Date().toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { }
    var VALS = [['الصدق', 'بذرة صغيرة تثمر ثقة كبيرة'], ['الأمانة', 'من حفظ القليل اؤتمن على الكثير'], ['بر الوالدين', 'أقرب طريق لبستان مثمر'], ['الإتقان', 'اعمل عملك كأن الكل يراه'], ['التعاون', 'الشجرة وحدها ما تصير مزرعة'], ['الاحترام', 'ظل يستريح فيه كل من حولك'], ['المسؤولية', 'اسقِ غرسك قبل أن يُطلب منك']];
    var v = VALS[Math.floor(Date.now() / 864e5) % VALS.length], lv = '';
    for (var i = 0; i < 9; i++) lv += '<i style="--x:' + (6 + i * 11) + '%;--d:' + (7 + (i * 3) % 6) + 's;--w:' + (i * 1.3).toFixed(1) + 's;--s:' + (10 + (i * 5) % 9) + 'px"></i>';
    main.innerHTML = '<div class="login' + (night ? ' night' : '') + '"><div class="login-hero"><div class="lh-bg" aria-hidden="true"><i style="background-image:url(photos/p02.jpg)"></i><i style="background-image:url(photos/p09.jpg)"></i><i style="background-image:url(photos/p16.jpg)"></i><i style="background-image:url(photos/p10.jpg)"></i></div><div class="leaves" aria-hidden="true">' + lv + '</div>' +
      '<div class="lh-top"><img src="icons/icon-192.png" alt="شعار نادي غراس" width="52" height="52">' + (hij ? '<span class="lh-date">' + esc(hij) + '</span>' : '') + '<img class="nk" src="icons/nukhba.png" alt="شعار نادي النخبة المسائي">' + '</div>' +
      '<div class="lh-scene"><img src="garden/g5.svg" alt="" width="360" height="356"><span class="lh-shadow"></span></div>' +
      '<p class="lh-greet">' + greet + '</p><h1>نادي غراس</h1><p class="lh-slogan">مع غراس الكل في حماس</p>' +
      '<div class="lh-val"><span>قيمة اليوم</span><b>' + v[0] + '</b><em>' + v[1] + '</em></div>' + '</div>' +
      '<form id="lf" class="sheet"><h2>تسجيل الدخول</h2>' +
      '<label for="u">اسم المستخدم</label><input id="u" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" required>' +
      '<label for="p">كلمة المرور</label><div class="pwf"><input id="p" type="password" autocomplete="current-password" dir="ltr" required><button type="button" id="pv" aria-pressed="false">إظهار</button></div>' +
      '<p id="le" class="err" role="alert">' + esc(msg || '') + '</p><button class="btn primary" type="submit">دخول</button>' +
      '<p class="muted small center">حساب واحد يعرف صاحبه: طالب، ولي أمر، مشرف، مقيّم</p></form></div>';
    sb.rpc('gh_public_media').then(function (r) { var h = main.querySelector('.login-hero'); if (h && r && r.data && r.data.length) h.insertAdjacentHTML('beforeend', mediaStrip(r.data, 'من فعاليات النادي')); });
    document.getElementById('pv').addEventListener('click', function () { var p = document.getElementById('p'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; this.textContent = on ? 'إخفاء' : 'إظهار'; this.setAttribute('aria-pressed', on); });
    document.getElementById('lf').addEventListener('submit', async function (e) {
      e.preventDefault(); var b = e.target.querySelector('button'); b.disabled = true;
      var u = document.getElementById('u').value.trim().toLowerCase(), p = document.getElementById('p').value; lastPw = p;
      var r = await sb.auth.signInWithPassword({ email: u.indexOf('@') > 0 ? u : u + '@' + DOMAIN, password: p });
      b.disabled = false;
      if (r.error) { document.getElementById('le').textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة'; return; }
      boot(true);
    });
  }
  var lastPw = '';
  function viewChangePw() {
    top.hidden = true; tabsEl.hidden = true; sideEl.hidden = true; leavesOff(); document.body.className = '';
    var RULES = [['len', '8 خانات على الأقل'], ['let', 'حرف إنجليزي واحد على الأقل'], ['num', 'رقم واحد على الأقل'], ['mix', 'حرف كبير أو رمز (مثل @ # !)'], ['usr', 'ما تحتوي اسم المستخدم'], ['old', 'غير كلمة المرور المؤقتة'], ['eq', 'الكلمتان متطابقتان']];
    main.innerHTML = '<div class="login"><div class="login-hero"><div class="lh-scene"><img src="garden/g3.svg" alt="" width="360" height="356"></div><p class="lh-greet">أهلًا ' + esc(prof.full_name) + '</p><h1>كلمة مرور خاصة فيك</h1><p class="lh-slogan">خطوة وحدة قبل المتابعة، لحماية حسابك</p></div>' +
      '<form id="cf" class="sheet" novalidate><h2>اختر كلمة مرور قوية</h2>' +
      '<label for="n1">كلمة المرور الجديدة</label><div class="pwf"><input id="n1" type="password" autocomplete="new-password" dir="ltr" maxlength="72" required aria-describedby="pwr"><button type="button" class="pvt" data-t="n1" aria-pressed="false">إظهار</button></div>' +
      '<div class="pwmeter" aria-hidden="true"><i></i></div><p class="pwlbl" id="pwl"></p>' +
      '<label for="n2">أعد كتابتها</label><div class="pwf"><input id="n2" type="password" autocomplete="new-password" dir="ltr" maxlength="72" required><button type="button" class="pvt" data-t="n2" aria-pressed="false">إظهار</button></div>' +
      '<ul class="pwrules" id="pwr">' + RULES.map(function (r) { return '<li data-r="' + r[0] + '">' + r[1] + '</li>'; }).join('') + '</ul>' +
      '<p id="ce" class="err" role="alert"></p><button class="btn primary" id="cfb" type="submit" disabled>حفظ والمتابعة</button>' +
      '<p class="muted small center">لا تشارك كلمة المرور مع أحد. بعد الحفظ يُسجَّل خروج حسابك من أي جهاز ثاني.</p></form></div>';
    var n1 = document.getElementById('n1'), n2 = document.getElementById('n2'), btn = document.getElementById('cfb'), er = document.getElementById('ce');
    function check() {
      var a = n1.value, b = n2.value, u = (prof.username || '').toLowerCase();
      var ok = { len: a.length >= 8, let: /[A-Za-z]/.test(a), num: /\d/.test(a), mix: /[A-Z]/.test(a) || /[^A-Za-z0-9]/.test(a), usr: !!a && (!u || a.toLowerCase().indexOf(u) < 0), old: !!a && a !== lastPw, eq: !!a && a === b };
      main.querySelectorAll('.pwrules li').forEach(function (li) { li.classList.toggle('ok', !!ok[li.dataset.r]); });
      var sc = ['len', 'let', 'num', 'mix'].filter(function (k) { return ok[k]; }).length + (a.length >= 12 ? 1 : 0);
      var m = main.querySelector('.pwmeter'); m.dataset.s = a ? Math.min(sc, 4) : 0;
      document.getElementById('pwl').textContent = a ? ['ضعيفة جدًا', 'ضعيفة', 'متوسطة', 'جيدة', 'قوية'][Math.min(sc, 4)] : '';
      var all = Object.keys(ok).every(function (k) { return ok[k]; }); btn.disabled = !all; return all;
    }
    n1.addEventListener('input', check); n2.addEventListener('input', check);
    main.querySelectorAll('.pvt').forEach(function (b) { b.addEventListener('click', function () { var i = document.getElementById(b.dataset.t), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'إخفاء' : 'إظهار'; b.setAttribute('aria-pressed', on); }); });
    document.getElementById('cf').addEventListener('submit', async function (e) {
      e.preventDefault(); er.textContent = ''; if (!check()) { er.textContent = 'كمّل شروط كلمة المرور أول'; return; }
      btn.disabled = true; btn.textContent = 'جارٍ الحفظ…';
      var r = await sb.auth.updateUser({ password: n1.value });
      if (r.error) {
        var m = String(r.error.message || ''), c = r.error.code || '';
        er.textContent = c === 'same_password' || /different/i.test(m) ? 'هذي نفس كلمة المرور الحالية، اختر غيرها' : c === 'weak_password' || /weak|least/i.test(m) ? 'كلمة المرور ضعيفة، اختر أقوى منها' : /reauth|session/i.test(m) ? 'انتهت الجلسة، سجّل دخولك من جديد' : 'تعذّر الحفظ، حاول مرة ثانية';
        btn.textContent = 'حفظ والمتابعة'; check(); return;
      }
      lastPw = ''; n1.value = n2.value = '';
      try { await sb.auth.signOut({ scope: 'others' }); } catch (x) { }
      try { await q(sb.rpc('gh_password_changed')); prof.must_change_password = false; toast('تم حفظ كلمة المرور الجديدة'); if (!started) start(); else { top.hidden = false; tabsEl.hidden = false; sideEl.hidden = false; leavesOn(); document.body.className = 'role-' + prof.role; location.hash = ''; route(); } } catch (x) { fail(x); btn.textContent = 'حفظ والمتابعة'; }
    });
    setTimeout(function () { n1.focus(); }, 50);
  }
  async function boot(isLogin) {
    try {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) return location.hash === '#join' ? viewJoin() : viewLogin();
      loading();
      var rows = await q(sb.from('gh_profiles').select('*').eq('id', s.user.id));
      if (!rows.length) { await sb.auth.signOut(); return viewLogin('هذا الحساب غير مفعّل في غراس'); }
      prof = rows[0];
      var st = await q(sb.from('gh_settings').select('key,value')); settings = {}; st.forEach(function (x) { settings[x.key] = x.value; });
      var tr = await q(sb.from('gh_terms').select('*').eq('is_current', true).limit(1)); term = tr[0] || null;
      sb.from('gh_sessions').insert({ user_id: prof.id, kind: isLogin ? 'login' : 'visit' }).then(function () { });
      if (prof.must_change_password) return viewChangePw();
      start();
    } catch (e) { fail(e); viewLogin('تعذّر الاتصال، حاول مرة ثانية'); }
  }

  /* ---------- shell & router ---------- */
  var G = { main: 'الرئيسية', club: 'النادي', admin: 'الإدارة', me: 'حسابي' };
  var CLUB = [['news', 'أخبار النادي'], ['notif', 'الإشعارات']], ME = [['nset', 'إعدادات الإشعارات'], ['pw', 'تغيير كلمة المرور']];
  var STAFF = [['dash', 'لوحة البيانات'], ['scan', 'التحضير بالباركود'], ['record', 'رصد الدرجات'], ['attend', 'تحضير اللقاء'], ['excuses', 'الاعتذارات'], ['progs', 'المسابقات والبرامج'], ['goals', 'الأهداف'], ['reports', 'التقارير'], ['evaluate', 'تقييم البرامج'], ['schedule', 'إدارة الجدول'], ['leader', 'الأوائل']];
  var NAV = {
    student: [['main', [['home', 'بستاني'], ['points', 'درجاتي'], ['progs', 'المسابقات والبرامج'], ['mytrips', 'ترشيحي'], ['leader', 'الأوائل'], ['checkin', 'التحضير بالموقع'], ['mycard', 'بطاقتي'], ['goals', 'أهدافي']]], ['club', CLUB.concat([['store', 'المتجر والألعاب']])], ['me', [['mydata', 'لوحتي وبياناتي'], ['excuse', 'اعتذار عن لقاء']].concat(ME)]],
    parent: [['main', [['kid', 'ابني'], ['approve', 'الاعتماد'], ['consents', 'موافقات الرحلات'], ['prate', 'تقييم ابني'], ['excuse', 'اعتذار عن لقاء'], ['goals', 'أهداف ابني'], ['leader', 'الأوائل']]], ['club', CLUB], ['me', ME]],
    supervisor: [['main', STAFF], ['club', CLUB.concat([['newsadd', 'نشر خبر']])], ['me', ME]],
    director: [['main', STAFF], ['admin', [['users', 'الحسابات'], ['trips', 'الرحلات والترشيح'], ['viewas', 'عرض كحساب'], ['setup', 'الإعدادات']]], ['club', CLUB.concat([['newsadd', 'نشر خبر']])], ['me', ME]],
    judge: [['main', [['judge', 'التقييم']]], ['club', CLUB], ['me', ME]]
  };
  NAV.admin = NAV.director;
  function canScan() { return isAdmin() || (prof.role === 'supervisor' && (prof.committee_id === 3 || prof.committee_id === 4)); }
  function navOf() { return NAV[prof.role].map(function (g) { return [g[0], g[1].filter(function (t) { return ((t[0] !== 'scan' && t[0] !== 'excuses') || canScan()) && (t[0] !== 'schedule' || canSched()); })]; }); }
  function flat() { var o = []; navOf().forEach(function (g) { o = o.concat(g[1]); }); return o; }
  var sideEl = document.getElementById('side'), shade = document.getElementById('shade');
  function drawer(on) { document.body.classList.toggle('drawer', !!on); }
  shade.addEventListener('click', function () { drawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer(false); });
  var VIEWS = {};
  function leavesOn() { if (document.getElementById('bgl')) return; var d = document.createElement('div'); d.id = 'bgl'; d.className = 'leaves'; d.setAttribute('aria-hidden', 'true'); for (var i = 0; i < 8; i++) d.innerHTML += '<i style="--x:' + (4 + i * 12.5) + '%;--d:' + (11 + (i * 5) % 8) + 's;--w:' + (i * 1.9).toFixed(1) + 's;--s:' + (9 + (i * 5) % 8) + 'px"></i>'; document.body.appendChild(d); }
  function leavesOff() { var d = document.getElementById('bgl'); if (d) d.remove(); }
  function start() {
    top.hidden = false; tabsEl.hidden = false; sideEl.hidden = false; leavesOn();
    top.innerHTML = '<img src="icons/icon-192.png" alt="" width="36" height="36"><div class="who"><b>' + esc(prof.full_name) + '</b><span>' + esc(ROLE_AR[prof.role]) + (term ? ' · ' + esc(term.name) : '') + '</span></div><button class="btn ghost small" id="out" type="button">خروج</button>';
    document.getElementById('out').addEventListener('click', async function () { await sb.auth.signOut(); prof = null; location.hash = ''; viewLogin(); });
    document.body.className = 'role-' + prof.role;
    if (!started) window.addEventListener('hashchange', route); started = true; route();
  }
  function route() {
    if (!prof) return;
    var all = flat(), id = (location.hash || '').slice(1) || all[0][0];
    if (!VIEWS[id] || !all.some(function (t) { return t[0] === id; })) id = all[0][0];
    var bar = all.slice(0, 4), inBar = bar.some(function (t) { return t[0] === id; });
    tabsEl.innerHTML = bar.map(function (t) { return '<a href="#' + t[0] + '"' + (t[0] === id ? ' aria-current="page"' : '') + '>' + ic(t[0]) + '<span>' + esc(t[1].split(' ')[0]) + '</span></a>'; }).join('') + '<button type="button" id="mb"' + (inBar ? '' : ' aria-current="page"') + '>' + ic('more') + '<span>القائمة</span></button>';
    document.getElementById('mb').addEventListener('click', function () { drawer(true); });
    sideEl.innerHTML = '<div class="side-h"><img src="icons/icon-192.png" alt=""><b>نادي غراس</b></div><nav aria-label="أقسام الموقع">' + navOf().map(function (g) { return '<h3>' + G[g[0]] + '</h3>' + g[1].map(function (t) { return '<a href="#' + t[0] + '"' + (t[0] === id ? ' aria-current="page"' : '') + '>' + ic(t[0]) + '<span>' + esc(t[1]) + '</span></a>'; }).join(''); }).join('') + '</nav><div class="side-foot"><img src="icons/nukhba.png" alt="نادي النخبة المسائي"><span>مع غراس الكل في حماس</span></div>';
    if (evOff) { evOff(); evOff = null; }
    drawer(false); loading(); window.scrollTo(0, 0);
    Promise.resolve(VIEWS[id]()).then(fx).catch(fail);
  }
  var COVERS = { 'التقارير': ['20', 'متابعة كل طالب بالأرقام'], 'الحسابات': ['06', 'كل حسابات النادي في مكان واحد'], 'الإعدادات': ['17', ''], 'سجل درجاتي': ['13', 'كل قطرة محسوبة'], 'الإشعارات': ['14', ''], 'نشر خبر': ['09', ''], 'التقييم': ['01', ''], 'ابني': ['16', ''], 'الاعتماد': ['18', ''], 'أخبار النادي': ['09', 'كل جديد في غراس'], 'الأوائل': ['01', 'التميّز يُسقى كل أسبوع'], 'التحضير بالموقع': ['02', ''], 'المزيد': ['16', 'مع غراس الكل في حماس'], 'لوحة البيانات': ['15', 'نبض النادي في صفحة واحدة'], 'تحضير اللقاء': ['07', ''], 'رصد الدرجات': ['03', ''], 'بانتظار اعتمادك': ['18', 'اعتمادك يسقي بستانه'], 'لوحتي': ['12', ''], 'المسابقات والبرامج': ['03', 'سجّل ونافس وخذ قطراتك'], 'ترشيحي': ['10', 'المبيت والرحلة لمن سقى بستانه'], 'الرحلات والترشيح': ['10', 'من إنشاء الرحلة إلى موافقة ولي الأمر'], 'موافقات الرحلات': ['10', ''], 'الأهداف': ['12', ''], 'إعدادات الإشعارات': ['14', 'اختر وش يوصلك ومتى'] };
  function page(title, inner, back) { var c = COVERS[title]; main.innerHTML = (c ? cover(c[0], title, c[1], back) : '') + '<div class="pad">' + (title && !c ? '<h1 class="pt">' + esc(title) + '</h1>' : '') + inner + '</div>'; }

  /* ---------- student ---------- */
  function hero(sum, name) {
    var lv = level(sum.drops);
    return '<section class="hero"><div class="hero-top"><div><span>' + esc(name) + '</span><b>' + esc(lv.name) + '</b></div><div class="chips"><span class="chip drop">' + num(sum.drops) + ' قطرة</span><span class="chip fruit">' + num(sum.fruits) + ' ثمرة</span></div></div>' +
      '<img class="garden" src="garden/g' + (lv.i + 1) + '.svg" alt="بستان في مرحلة ' + esc(lv.name) + '">' +
      '<div class="bar"><i style="width:' + lv.pct + '%"></i></div><p>' + (lv.next ? 'باقي ' + num(lv.left) + ' قطرة وتصير «' + esc(lv.next) + '»' : 'وصلت أعلى مستوى') + '</p></section>';
  }
  function stats(sum) {
    var a = sum.attendance || {}, present = (a.early || 0) + (a.asr || 0) + (a.maghrib || 0);
    return '<div class="stats"><div><b>' + num(sum.rank_club) + ' من ' + num(sum.club_count) + '</b><span>ترتيب النادي</span></div><div><b>' + num(sum.rank_family) + ' من ' + num(sum.family_count) + '</b><span>ترتيب الأسرة</span></div><div><b>' + num(present) + '</b><span>لقاءات حضرتها</span></div><div><b>' + num(a.absent || 0) + '</b><span>غياب بدون عذر</span></div></div>';
  }
  VIEWS.home = async function () {
    var sum = await q(sb.rpc('gh_student_summary', {}));
    var tasks = await q(sb.from('gh_tasks').select('*').eq('active', true).order('id'));
    var logs = await q(sb.from('gh_task_logs').select('*').eq('student_id', prof.id).eq('day', today()));
    var by = {}; logs.forEach(function (l) { by[l.task_id] = l; });
    var list = tasks.map(function (t) {
      var l = by[t.id], st = l ? (l.status === 'approved' ? '<span class="tag ok">معتمدة</span>' : l.status === 'rejected' ? '<span class="tag bad">لم تُعتمد</span>' : '<span class="tag wait">بانتظار الاعتماد</span>') : '<button class="btn small primary" data-task="' + t.id + '" type="button">سجّل</button>';
      return '<li><div><b>' + esc(t.title) + '</b><span>' + (t.drops ? signed(t.drops) + ' قطرة' : 'بدون قطرات') + '</span></div>' + st + '</li>';
    }).join('');
    var hh = new Date().getHours(); main.innerHTML = hero(sum, (hh >= 4 && hh < 12 ? 'صباح الخير' : 'مساء الخير') + '، أهلًا ' + prof.full_name.split(' ')[0]) + '<div class="pad">' + stats(sum) + card('<h2>سقيا اليوم</h2>' + (list ? '<ul class="rows">' + list + '</ul>' : empty('ما فيه مهام مضافة بعد'))) + moment() + mediaStrip(settings.media, 'مقاطع النادي') + '</div>';
    main.querySelectorAll('[data-task]').forEach(function (b) { b.addEventListener('click', async function () { b.disabled = true; try { await q(sb.from('gh_task_logs').insert({ student_id: prof.id, task_id: Number(b.dataset.task) })); toast('تم التسجيل، بانتظار اعتماد ولي الأمر'); rain(); VIEWS.home(); } catch (e) { b.disabled = false; fail(e); } }); });
  };
  async function pointsList(sid) {
    var rows = await q(sb.from('gh_points').select('id,title,points,unit,created_at,gh_committees(name)').eq('student_id', sid).order('created_at', { ascending: false }).limit(150));
    if (!rows.length) return empty('ما انرصدت درجات بعد');
    return '<ul class="rows">' + rows.map(function (r) { return '<li><div><b>' + esc(r.title) + '</b><span>' + esc(r.gh_committees ? r.gh_committees.name : 'مهام البيت') + ' · ' + esc(when(r.created_at)) + '</span></div><strong>' + signed(r.points) + (r.unit === 'fruit' ? ' ثمرة' : '') + '</strong></li>'; }).join('') + '</ul>';
  }
  VIEWS.points = async function () { var sum = await q(sb.rpc('gh_student_summary', {})), lv = level(sum.drops); page('سجل درجاتي', '<div class="stats"><div><b>' + num(sum.drops) + '</b><span>مجموع القطرات</span></div><div><b>' + num(sum.fruits) + '</b><span>الثمار</span></div><div><b>' + esc(lv.name) + '</b><span>المستوى الحالي</span></div><div><b>' + num(sum.rank_club) + ' من ' + num(sum.club_count) + '</b><span>ترتيب النادي</span></div></div>' + card('<h2>كل الحركات</h2>' + await pointsList(prof.id))); };

  /* ---------- leaderboard ---------- */
  VIEWS.leader = async function (scope, days) {
    scope = scope || 'club'; days = days || null;
    var head = '<div class="seg" id="sc">' + [['club', 'النادي'], ['family', 'أسرتي'], ['fams', 'بين الأسر']].map(function (s) { return '<button type="button" data-s="' + s[0] + '" aria-pressed="' + (s[0] === scope) + '">' + s[1] + '</button>'; }).join('') + '</div>';
    var body, rows = null;
    if (scope === 'fams') {
      var f = await q(sb.rpc('gh_family_board'));
      body = card('<ul class="rows">' + f.map(function (r) { return '<li><span class="rk r' + r.rank + '">' + r.rank + '</span><div><b>' + esc(r.family) + '</b><span>' + num(r.members) + ' بستانًا</span></div><strong>' + num(r.points) + '</strong></li>'; }).join('') + '</ul>');
    } else {
      head += '<div class="seg thin" id="pd">' + [[7, 'هذا الأسبوع'], [0, 'الفصل']].map(function (p) { return '<button type="button" data-d="' + p[0] + '" aria-pressed="' + ((p[0] || null) === days) + '">' + p[1] + '</button>'; }).join('') + '</div>';
      rows = await q(sb.rpc('gh_leaderboard', { p_scope: scope, p_days: days }));
      body = rows.length ? card('<ul class="rows">' + rows.map(function (r) { return '<li class="' + (r.is_me ? 'me' : '') + '"><span class="rk r' + r.rank + '">' + r.rank + '</span><div><b>' + esc(r.full_name) + '</b><span>أسرة ' + esc(r.family || '—') + '</span></div><strong>' + (r.points == null ? '' : num(r.points)) + '</strong></li>'; }).join('') + '</ul>') : card(empty('صفحة الأوائل مخفية حاليًا'));
    }
    var mine = (typeof rows !== 'undefined' && rows) ? rows.filter(function (r) { return r.is_me; })[0] : null;
    page('الأوائل', (mine ? '<section class="mine"><span class="rk r' + mine.rank + '">' + mine.rank + '</span><div><small>ترتيبك الحالي</small><b>' + num(mine.rank) + ' من ' + num(rows.length) + '</b></div>' + (mine.points == null ? '' : '<strong>' + num(mine.points) + '<small> قطرة</small></strong>') + '</section>' : '') + head + body);
    main.querySelectorAll('#sc button').forEach(function (b) { b.addEventListener('click', function () { VIEWS.leader(b.dataset.s, days).catch(fail); }); });
    main.querySelectorAll('#pd button').forEach(function (b) { b.addEventListener('click', function () { VIEWS.leader(scope, Number(b.dataset.d) || null).catch(fail); }); });
  };

  /* ---------- more ---------- */
  VIEWS.pw = function () { prof.must_change_password = true; viewChangePw(); };
  VIEWS.news = async function () {
    var rows = await q(sb.from('gh_news').select('*').eq('published', true).order('pinned', { ascending: false }).order('published_at', { ascending: false }).limit(50));
    page('أخبار النادي', mediaStrip(settings.media, 'مقاطع النادي') + (rows.length ? rows.map(function (n) { return card('<span class="tag">' + esc(n.category) + '</span><h2>' + esc(n.title) + '</h2><p class="body">' + esc(n.body || '') + '</p><span class="muted small">' + esc(when(n.published_at || n.created_at)) + '</span>', n.pinned ? 'lime' : ''); }).join('') : card(empty('ما فيه أخبار منشورة بعد'))), true);
  };
  VIEWS.newsadd = async function () {
    if (!isStaff()) { location.hash = ''; return; }
    page('نشر خبر', card('<form id="nf"><label for="nt">العنوان</label><input id="nt" required maxlength="120"><label for="nc">التصنيف</label><select id="nc"><option>إعلان</option><option>نتائج</option><option>تقرير</option><option>مواعيد</option></select><label for="nb">التفاصيل</label><textarea id="nb" rows="5"></textarea><label class="check"><input type="checkbox" id="np"> تثبيت أعلى الصفحة</label><button class="btn primary" type="submit">نشر الإعلان</button></form>'), true);
    document.getElementById('nf').addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_news').insert({ title: document.getElementById('nt').value.trim(), category: document.getElementById('nc').value, body: document.getElementById('nb').value.trim(), pinned: document.getElementById('np').checked, ticker: !!(document.getElementById('ntk') && document.getElementById('ntk').checked), ticker_until: document.getElementById('ntu') && document.getElementById('ntu').value ? new Date(document.getElementById('ntu').value + 'T23:59:00+03:00').toISOString() : null, published: true, published_by: prof.id, published_at: new Date().toISOString() })); toast('تم النشر'); location.hash = '#news'; } catch (x) { fail(x); } });
  };
  VIEWS.notif = async function () {
    var rows = await q(sb.from('gh_notifications').select('*').eq('user_id', prof.id).order('created_at', { ascending: false }).limit(80));
    page('الإشعارات', rows.length ? card('<ul class="rows">' + rows.map(function (n) { return '<li class="' + (n.read_at ? '' : 'me') + '"><div><b>' + esc(n.title) + '</b><span>' + esc(n.body || '') + '</span><span>' + esc(when(n.created_at)) + '</span></div></li>'; }).join('') + '</ul>') : card(empty('ما عندك إشعارات')), true);
    var un = rows.filter(function (n) { return !n.read_at; }).map(function (n) { return n.id; });
    if (un.length) sb.from('gh_notifications').update({ read_at: new Date().toISOString() }).in('id', un).then(function () { });
  };
  VIEWS.mydata = async function () {
    var sum = await q(sb.rpc('gh_student_summary', {})), p = sum.profile || {};
    function kv(k, v) { return '<li><div><span>' + k + '</span></div><strong>' + v + '</strong></li>'; }
    page('لوحتي', stats(sum) + card('<h2>بياناتي الأساسية</h2><ul class="rows">' + kv('الاسم', esc(p.full_name)) + kv('اسم المستخدم', '<bdi dir="ltr">' + esc(p.username) + '</bdi>') + kv('رقم الهوية', p.national_id_tail ? '<bdi dir="ltr">•••• ' + esc(p.national_id_tail) + '</bdi>' : '—') + kv('تاريخ الميلاد', esc(p.birth_date || '—')) + kv('الصف', esc(GRADE_AR[p.grade] || '—')) + kv('الأسرة', esc(p.family || '—')) + '</ul><p class="muted small">تعديل البيانات عند مدير النظام.</p>'), true);
  };
  VIEWS.checkin = function () {
    var hq = settings.hq || {};
    page('التحضير بالموقع', card('<h2>' + esc(hq.name || 'مقر النادي') + '</h2><p class="body">اضغط الزر وأنت داخل المقر. الموقع يُقرأ لحظة التحضير فقط.</p><p class="small muted">ما ضبط معك؟ افتح «بطاقتي» واعرضها على لجنة الرصد أو لجنة النظام يمسحونها ويتحضر حضورك.</p><button class="btn primary big" id="ci" type="button">سجّل حضوري الآن</button><p id="cr" class="muted center" role="status"></p>'), true);
    document.getElementById('ci').addEventListener('click', function () {
      var out = document.getElementById('cr'), b = this; b.disabled = true; out.textContent = 'جارٍ تحديد موقعك…';
      if (!navigator.geolocation) { out.textContent = 'جهازك ما يدعم تحديد الموقع'; b.disabled = false; return; }
      navigator.geolocation.getCurrentPosition(async function (pos) {
        try {
          var r = await q(sb.rpc('gh_check_in', { p_lat: pos.coords.latitude, p_lng: pos.coords.longitude }));
          var msg = r.ok ? 'تم تحضيرك: ' + ATT_AR[r.status] : { outside: 'أنت خارج حدود المقر (تبعد ' + r.distance + ' م)', no_meeting: 'ما فيه لقاء مسجّل اليوم', closed: 'انتهى وقت التحضير الذاتي، راجع لجنة الرصد', already: 'أنت محضّر من قبل' }[r.reason] || 'تعذّر التحضير';
          out.textContent = msg; toast(msg, !r.ok);
        } catch (e) { fail(e); out.textContent = ''; }
        b.disabled = false;
      }, function () { out.textContent = 'ما قدرنا نقرأ موقعك. اسمح للتطبيق بالوصول للموقع وحاول مرة ثانية'; b.disabled = false; }, { enableHighAccuracy: true, timeout: 15000 });
    });
  };

  /* ---------- parent ---------- */
  async function kids() { if (cache.kids) return cache.kids; var g = await q(sb.from('gh_guardians').select('student_id').eq('parent_id', prof.id)); cache.kids = g.map(function (x) { return x.student_id; }); return cache.kids; }
  VIEWS.kid = async function (idx) {
    var ids = await kids(); if (!ids.length) return page('ابني', card(empty('ما فيه طالب مربوط بحسابك. راجع إدارة النادي.')));
    idx = idx || 0; var sid = ids[idx], sum = await q(sb.rpc('gh_student_summary', { p: sid }));
    var sw = ids.length > 1 ? '<div class="seg" id="ks">' + ids.map(function (_, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === idx) + '">الابن ' + (i + 1) + '</button>'; }).join('') + '</div>' : '';
    main.innerHTML = hero(sum, sum.profile.full_name + ' · أسرة ' + (sum.profile.family || '—')) + '<div class="pad">' + sw + stats(sum) + card('<h2>درجاته</h2>' + await pointsList(sid)) + moment() + mediaStrip(settings.media, 'مقاطع النادي') + '</div>';
    main.querySelectorAll('#ks button').forEach(function (b) { b.addEventListener('click', function () { VIEWS.kid(Number(b.dataset.i)).catch(fail); }); });
  };
  VIEWS.approve = async function () {
    var ids = await kids(); if (!ids.length) return page('الاعتماد', card(empty('ما فيه طالب مربوط بحسابك')));
    var rows = await q(sb.from('gh_task_logs').select('id,day,status,student_id,gh_tasks(title,drops),gh_profiles!gh_task_logs_student_id_fkey(full_name)').in('student_id', ids).eq('status', 'pending').order('created_at', { ascending: false }));
    page('بانتظار اعتمادك', rows.length ? card('<ul class="rows">' + rows.map(function (r) { return '<li><div><b>' + esc(r.gh_tasks.title) + '</b><span>' + esc(r.gh_profiles ? r.gh_profiles.full_name : '') + ' · ' + esc(r.day) + '</span></div><span class="acts"><button class="btn small primary" data-a="approved" data-id="' + r.id + '" type="button">اعتماد</button><button class="btn small ghost" data-a="rejected" data-id="' + r.id + '" type="button">لم يتم</button></span></li>'; }).join('') + '</ul>') : card(empty('ما فيه مهام بانتظار اعتمادك')));
    main.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', async function () { b.disabled = true; try { await q(sb.from('gh_task_logs').update({ status: b.dataset.a }).eq('id', Number(b.dataset.id))); toast(b.dataset.a === 'approved' ? 'تم الاعتماد وأضيفت القطرات' : 'تم التسجيل'); if (b.dataset.a === 'approved') rain(); VIEWS.approve(); } catch (e) { b.disabled = false; fail(e); } }); });
  };

  /* ---------- staff: record points ---------- */
  async function refs() {
    if (cache.refs) return cache.refs;
    var r = {};
    r.families = await q(sb.from('gh_families').select('*').order('id'));
    r.committees = await q(sb.from('gh_committees').select('*').order('id'));
    r.students = await q(sb.from('gh_profiles').select('id,full_name,family_id,grade,username').eq('role', 'student').eq('status', 'active').order('full_name'));
    cache.refs = r; return r;
  }
  VIEWS.record = async function () {
    if (!isStaff()) { location.hash = ''; return; }
    var r = await refs(), rq = sb.from('gh_point_rules').select('*').eq('active', true).order('id');
    if (!isAdmin()) rq = rq.eq('committee_id', prof.committee_id || -1);
    var rules = await q(rq);
    if (!rules.length) return page('رصد الدرجات', card(empty(isAdmin() ? 'ما فيه بنود في لائحة الدرجات' : 'حسابك غير مربوط بلجنة لها بنود. راجع مدير النظام.')));
    page('رصد الدرجات', card('<label for="rf">الأسرة</label><select id="rf">' + r.families.map(function (f) { return '<option value="' + f.id + '">' + esc(f.name) + '</option>'; }).join('') + '</select>' +
      '<label for="rr">البند</label><select id="rr">' + rules.map(function (x) { var c = r.committees.filter(function (c) { return c.id === x.committee_id; })[0]; return '<option value="' + x.id + '">' + esc(x.title) + ' (' + (x.points > 0 ? '+' : '') + x.points + ')' + (isAdmin() && c ? ' · ' + esc(c.name) : '') + (x.target === 'family' ? ' · للأسرة' : '') + '</option>'; }).join('') + '</select>' +
      '<div id="rs"></div><button class="btn primary" id="rb" type="button">رصد</button>'));
    var fam = document.getElementById('rf'), rule = document.getElementById('rr'), box = document.getElementById('rs');
    function cur() { return rules.filter(function (x) { return x.id === Number(rule.value); })[0]; }
    function draw() {
      if (cur().target === 'family') { box.innerHTML = '<p class="muted">هذا البند يُرصد للأسرة كلها.</p>'; return; }
      var ss = r.students.filter(function (s) { return s.family_id === Number(fam.value); });
      box.innerHTML = ss.length ? '<label class="check all"><input type="checkbox" id="ra"> تحديد الكل (' + ss.length + ')</label><div class="picks">' + ss.map(function (s) { return '<label class="check"><input type="checkbox" value="' + s.id + '"> ' + esc(s.full_name) + '</label>'; }).join('') + '</div>' : empty('ما فيه طلاب في هذه الأسرة بعد');
      var all = document.getElementById('ra'); if (all) all.addEventListener('change', function () { box.querySelectorAll('.picks input').forEach(function (i) { i.checked = all.checked; }); });
    }
    fam.addEventListener('change', draw); rule.addEventListener('change', draw); draw();
    document.getElementById('rb').addEventListener('click', async function () {
      var x = cur(), b = this, rowsIns;
      if (!term) return toast('ما فيه فصل حالي محدد', true);
      if (x.target === 'family') rowsIns = [{ term_id: term.id, family_id: Number(fam.value), committee_id: x.committee_id, rule_id: x.id, title: x.title, points: x.points, recorded_by: prof.id }];
      else rowsIns = Array.prototype.map.call(box.querySelectorAll('.picks input:checked'), function (i) { return { term_id: term.id, student_id: i.value, committee_id: x.committee_id, rule_id: x.id, title: x.title, points: x.points, recorded_by: prof.id }; });
      if (!rowsIns.length) return toast('اختر طالبًا واحدًا على الأقل', true);
      b.disabled = true;
      try { await q(sb.from('gh_points').insert(rowsIns)); toast('تم رصد «' + x.title + '» لـ ' + rowsIns.length); draw(); } catch (e) { fail(e); }
      b.disabled = false;
    });
  };
  VIEWS.attend = async function () {
    if (!isStaff()) { location.hash = ''; return; }
    var r = await refs(), weeks = term ? await q(sb.from('gh_weeks').select('*').eq('term_id', term.id).order('week_no')) : [];
    if (!weeks.length) return page('تحضير اللقاء', card(empty('ما فيه أسابيع مضافة للفصل. يضيفها مدير النظام من الإعدادات.')));
    page('تحضير اللقاء', card('<label for="aw">الأسبوع</label><select id="aw">' + weeks.map(function (w) { return '<option value="' + w.id + '">الأسبوع ' + w.week_no + ' · ' + esc(w.hijri_date || w.g_date || '') + ' · ' + esc(KIND_AR[w.kind]) + '</option>'; }).join('') + '</select><label for="af">الأسرة</label><select id="af">' + r.families.map(function (f) { return '<option value="' + f.id + '">' + esc(f.name) + '</option>'; }).join('') + '</select>') + '<div id="al"></div>');
    var wk = document.getElementById('aw'), fam = document.getElementById('af'), box = document.getElementById('al');
    var td = today(), cw = weeks.filter(function (w) { return w.g_date === td; })[0]; if (cw) wk.value = cw.id;
    async function draw() {
      var ss = r.students.filter(function (s) { return s.family_id === Number(fam.value); });
      if (!ss.length) { box.innerHTML = card(empty('ما فيه طلاب في هذه الأسرة بعد')); return; }
      var att = await q(sb.from('gh_attendance').select('student_id,status,method').eq('week_id', Number(wk.value)).in('student_id', ss.map(function (s) { return s.id; })));
      var by = {}; att.forEach(function (a) { by[a.student_id] = a; });
      box.innerHTML = card('<ul class="rows att">' + ss.map(function (s) { var a = by[s.id]; return '<li><div><b>' + esc(s.full_name) + '</b><span>' + (a ? (a.method === 'self' ? 'حضّر نفسه بالموقع' : a.method === 'scan' ? 'مسح الباركود' : 'رصد المشرف') : 'لم يُرصد') + '</span></div><div class="seg thin" data-s="' + s.id + '">' + ['early', 'asr', 'maghrib', 'excused', 'absent'].map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (a && a.status === k) + '">' + ATT_AR[k] + '</button>'; }).join('') + '</div></li>'; }).join('') + '</ul>');
      box.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', async function () { try { await q(sb.from('gh_attendance').upsert({ student_id: b.parentNode.dataset.s, week_id: Number(wk.value), status: b.dataset.k, method: 'supervisor', recorded_by: prof.id }, { onConflict: 'student_id,week_id' })); b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); toast('تم'); } catch (e) { fail(e); } }); });
    }
    wk.addEventListener('change', function () { draw().catch(fail); }); fam.addEventListener('change', function () { draw().catch(fail); }); await draw();
  };


  /* ---------- admin: dashboard ---------- */
  VIEWS.dash = async function () {
    if (!isStaff()) { location.hash = ''; return; }
    var d0 = new Date(); d0.setHours(0, 0, 0, 0); var d7 = new Date(Date.now() - 7 * 864e5);
    var res = await Promise.all([
      q(sb.from('gh_profiles').select('id,role,family_id,status')),
      q(sb.from('gh_sessions').select('user_id,created_at').gte('created_at', d7.toISOString()).limit(5000)),
      q(sb.rpc('gh_family_board')),
      q(sb.rpc('gh_leaderboard', { p_scope: 'club', p_days: null })),
      q(sb.from('gh_task_logs').select('id').eq('status', 'pending').limit(2000)),
      q(sb.from('gh_points').select('points,unit,created_at').gte('created_at', d7.toISOString()).limit(5000)),
      term ? q(sb.from('gh_weeks').select('id,week_no,g_date').eq('term_id', term.id).order('week_no')) : []
    ]);
    var ps = res[0], ss = res[1], fams = res[2], lead = res[3] || [], pend = res[4], pts = res[5], weeks = res[6];
    function cnt(r) { return ps.filter(function (p) { return p.role === r && p.status !== 'archived'; }).length; }
    var uToday = {}, uWeek = {}; ss.forEach(function (x) { uWeek[x.user_id] = 1; if (new Date(x.created_at) >= d0) uToday[x.user_id] = 1; });
    var plus = 0, minus = 0; pts.forEach(function (p) { if (p.unit === 'fruit') return; if (p.points > 0) plus += p.points; else minus += p.points; });
    var td = today(), past = weeks.filter(function (w) { return w.g_date && w.g_date <= td; }), lw = past[past.length - 1], att = [];
    if (lw) att = await q(sb.from('gh_attendance').select('status').eq('week_id', lw.id));
    var ac = {}; att.forEach(function (a) { ac[a.status] = (ac[a.status] || 0) + 1; });
    var nSt = cnt('student'), present = (ac.early || 0) + (ac.asr || 0) + (ac.maghrib || 0);
    function tile(v, t) { return '<div><b>' + v + '</b><span>' + t + '</span></div>'; }
    var maxF = Math.max.apply(null, fams.map(function (f) { return Number(f.points) || 0; }).concat([1]));
    page('لوحة البيانات',
      '<div class="stats">' + tile(num(nSt), 'طالب') + tile(num(cnt('parent')), 'ولي أمر') + tile(num(cnt('supervisor') + cnt('director')), 'مشرف') + tile(num(cnt('judge')), 'مقيّم') + '</div>' +
      '<div class="stats">' + tile(num(Object.keys(uToday).length), 'دخلوا اليوم') + tile(num(Object.keys(uWeek).length), 'دخلوا آخر 7 أيام') + tile('<span class="pos">' + num(plus) + '</span>', 'قطرات مرصودة آخر 7 أيام') + tile('<span class="neg">' + num(Math.abs(minus)) + '</span>', 'خصومات آخر 7 أيام') + '</div>' +
      '<div class="grid2">' +
      card('<h2>ترتيب الأسر</h2>' + (fams.length ? '<ul class="rows">' + fams.map(function (f) { return '<li><span class="rk r' + f.rank + '">' + f.rank + '</span><div><b>' + esc(f.family) + '</b><span>' + num(f.members) + ' طالبًا</span><div class="bar lt"><i style="width:' + Math.max(2, Math.round((Number(f.points) || 0) * 100 / maxF)) + '%"></i></div></div><strong>' + num(f.points) + '</strong></li>'; }).join('') + '</ul>' : empty('لا بيانات'))) +
      card('<h2>' + (lw ? 'حضور الأسبوع ' + lw.week_no : 'حضور آخر لقاء') + '</h2>' + (lw ? '<ul class="rows">' + ['early', 'asr', 'maghrib', 'excused', 'absent'].map(function (k) { return '<li><div><b>' + ATT_AR[k] + '</b></div><strong>' + num(ac[k] || 0) + '</strong></li>'; }).join('') + '<li><div><b>لم يُرصد</b></div><strong>' + num(Math.max(0, nSt - att.length)) + '</strong></li></ul><p class="muted small">نسبة الحضور: ' + num(nSt ? Math.round(present * 100 / nSt) : 0) + '%</p>' : empty('ما فيه لقاء مضى في هذا الفصل بعد'))) +
      card('<h2>أعلى خمسة طلاب</h2>' + (lead.length ? '<ul class="rows">' + lead.slice(0, 5).map(function (r) { return '<li><span class="rk r' + r.rank + '">' + r.rank + '</span><div><b>' + esc(r.full_name) + '</b><span>أسرة ' + esc(r.family || '—') + '</span></div><strong>' + (r.points == null ? '' : num(r.points)) + '</strong></li>'; }).join('') + '</ul><a class="btn ghost small" href="#leader">القائمة كاملة</a>' : empty('ما فيه طلاب بعد'))) +
      card('<h2>يحتاج متابعة</h2><ul class="rows"><li><div><b>مهام بانتظار اعتماد ولي الأمر</b></div><strong>' + num(pend.length) + '</strong></li><li><div><b>طلاب ما دخلوا آخر 7 أيام</b></div><strong>' + num(ps.filter(function (p) { return p.role === 'student' && p.status !== 'archived' && !uWeek[p.id]; }).length) + '</strong></li><li><div><b>أولياء أمور ما دخلوا آخر 7 أيام</b></div><strong>' + num(ps.filter(function (p) { return p.role === 'parent' && !uWeek[p.id]; }).length) + '</strong></li><li><div><b>أسابيع الفصل المضافة</b></div><strong>' + num(weeks.length) + '</strong></li></ul>') +
      '</div>');
  };


  /* ---------- staff: reports ---------- */
  VIEWS.reports = async function () {
    if (!isStaff()) { location.hash = ''; return; }
    var r = await refs(), d30 = new Date(Date.now() - 30 * 864e5).toISOString();
    var res = await Promise.all([q(sb.rpc('gh_leaderboard', { p_scope: 'club', p_days: null })), q(sb.from('gh_sessions').select('user_id,created_at').gte('created_at', d30).order('created_at', { ascending: false }).limit(10000)), q(sb.from('gh_attendance').select('student_id,status').limit(10000))]);
    var pt = {}, last = {}, vis = {}, att = {};
    (res[0] || []).forEach(function (x) { pt[x.student_id] = x; });
    res[1].forEach(function (x) { vis[x.user_id] = (vis[x.user_id] || 0) + 1; if (!last[x.user_id]) last[x.user_id] = x.created_at; });
    res[2].forEach(function (x) { var a = att[x.student_id] || (att[x.student_id] = { p: 0, a: 0, e: 0 }); if (x.status === 'absent') a.a++; else if (x.status === 'excused') a.e++; else a.p++; });
    function fam(id) { var f = r.families.filter(function (x) { return x.id === id; })[0]; return f ? f.name : ''; }
    var data = r.students.map(function (s) { var a = att[s.id] || { p: 0, a: 0, e: 0 }, p = pt[s.id] || {}; return { name: s.full_name, fam: fam(s.family_id), fid: s.family_id, user: s.username, rank: p.rank || '', pts: p.points == null ? '' : p.points, p: a.p, a: a.a, e: a.e, vis: vis[s.id] || 0, last: last[s.id] || '' }; });
    var never = data.filter(function (d) { return !d.vis; }).length;
    page('التقارير', '<div class="stats"><div><b>' + num(data.length) + '</b><span>طالب</span></div><div><b>' + num(data.length - never) + '</b><span>دخلوا آخر 30 يومًا</span></div><div><b>' + num(never) + '</b><span>لم يدخلوا</span></div><div><b>' + num(res[1].length) + '</b><span>زيارة آخر 30 يومًا</span></div></div>' +
      '<div class="tools"><div class="seg" id="rf2"><button type="button" data-f="0" aria-pressed="true">الكل</button>' + r.families.map(function (f) { return '<button type="button" data-f="' + f.id + '" aria-pressed="false">' + esc(f.name) + '</button>'; }).join('') + '</div><button class="btn primary small" id="csv" type="button">تصدير Excel</button></div>' + card('<div class="tbl"><table><thead><tr><th>الطالب</th><th>الأسرة</th><th>الترتيب</th><th>القطرات</th><th>حضور</th><th>غياب</th><th>بعذر</th><th>الزيارات</th><th>آخر دخول</th></tr></thead><tbody id="rb2"></tbody></table></div>'));
    var cur = 0;
    function rows() { return data.filter(function (d) { return !cur || d.fid === cur; }); }
    function draw() { document.getElementById('rb2').innerHTML = rows().map(function (d) { return '<tr><td><b>' + esc(d.name) + '</b></td><td>' + esc(d.fam) + '</td><td>' + (d.rank ? num(d.rank) : '—') + '</td><td>' + (d.pts === '' ? '—' : num(d.pts)) + '</td><td>' + num(d.p) + '</td><td class="' + (d.a ? 'neg' : '') + '">' + num(d.a) + '</td><td>' + num(d.e) + '</td><td>' + num(d.vis) + '</td><td>' + (d.last ? esc(when(d.last)) : '<span class="tag bad">لم يدخل</span>') + '</td></tr>'; }).join('') || '<tr><td colspan="9">' + empty('لا بيانات') + '</td></tr>'; }
    draw();
    main.querySelectorAll('#rf2 button').forEach(function (b) { b.addEventListener('click', function () { cur = Number(b.dataset.f); main.querySelectorAll('#rf2 button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); }); });
    document.getElementById('csv').addEventListener('click', function () {
      var lines = [['الطالب', 'الأسرة', 'اسم المستخدم', 'الترتيب', 'القطرات', 'حضور', 'غياب', 'بعذر', 'الزيارات (30 يوم)', 'آخر دخول']].concat(rows().map(function (d) { return [d.name, d.fam, d.user, d.rank, d.pts, d.p, d.a, d.e, d.vis, d.last ? new Date(d.last).toLocaleString('en-GB') : '']; }));
      var csv = '﻿' + lines.map(function (l) { return l.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'تقرير-غراس-' + today() + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    });
  };

  /* ---------- admin: accounts ---------- */
  async function fn(body) { var r = await sb.functions.invoke('gh-admin', { body: body }); if (r.error) throw r.error; if (r.data && r.data.error) throw new Error(r.data.error); return r.data; }
  function creds(list) {
    var ok = list.filter(function (x) { return x.ok; }), bad = list.filter(function (x) { return !x.ok; });
    return '<section class="card lime"><h2>بيانات الدخول (' + ok.length + ')</h2><p class="body">احفظها أو اطبعها الآن. كلمات المرور المؤقتة لا تُعرض مرة ثانية.</p><button class="btn primary" type="button" id="pr">طباعة البطاقات</button></section>' +
      '<div class="cards">' + ok.map(function (x) { return '<div class="pcard"><div class="pc-h"><b>نادي غراس</b><span>' + esc(ROLE_AR[x.role]) + '</span></div><div class="pc-b"><strong>' + esc(x.full_name) + '</strong><div><span>اسم المستخدم</span><bdi dir="ltr">' + esc(x.username) + '</bdi></div><div><span>كلمة المرور المؤقتة</span><bdi dir="ltr">' + esc(x.password) + '</bdi></div><small>غيّر كلمة المرور عند أول دخول. الرابط: <bdi dir="ltr">' + esc(location.origin + location.pathname) + '</bdi></small></div></div>'; }).join('') + '</div>' +
      (bad.length ? card('<h2>لم تُنشأ (' + bad.length + ')</h2><ul class="rows">' + bad.map(function (x) { return '<li><div><b dir="ltr">' + esc(x.username) + '</b><span>' + esc(x.error) + '</span></div></li>'; }).join('') + '</ul>') : '');
  }
  VIEWS.users = async function () {
    if (!isAdmin()) { location.hash = ''; return; }
    cache.refs = null; var r = await refs();
    var all = await q(sb.from('gh_profiles').select('id,username,full_name,role,family_id,committee_id,grade,status').order('role').order('full_name'));
    var famOpt = '<option value="">—</option>' + r.families.map(function (f) { return '<option value="' + f.id + '">' + esc(f.name) + '</option>'; }).join('');
    var comOpt = '<option value="">—</option>' + r.committees.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('');
    page('الحسابات', '<div class="seg" id="us"><button type="button" data-v="list" aria-pressed="true">القائمة (' + all.length + ')</button><button type="button" data-v="one" aria-pressed="false">حساب جديد</button><button type="button" data-v="bulk" aria-pressed="false">إضافة طلاب</button></div><div id="ub"></div><div id="uo"></div>');
    var box = document.getElementById('ub'), out = document.getElementById('uo');
    function fname(id) { var f = r.families.filter(function (x) { return x.id === id; })[0]; return f ? f.name : ''; }
    function list() {
      box.innerHTML = card('<label for="uq">بحث</label><input id="uq" placeholder="الاسم أو اسم المستخدم"><ul class="rows" id="ul"></ul>');
      function d() { var s = document.getElementById('uq').value.trim(); document.getElementById('ul').innerHTML = all.filter(function (u) { return !s || u.full_name.indexOf(s) >= 0 || u.username.indexOf(s.toLowerCase()) >= 0; }).slice(0, 120).map(function (u) { return '<li><div><b>' + esc(u.full_name) + '</b><span><bdi dir="ltr">' + esc(u.username) + '</bdi> · ' + esc(ROLE_AR[u.role]) + (u.family_id ? ' · ' + esc(fname(u.family_id)) : '') + (u.grade ? ' · ' + esc(GRADE_AR[u.grade]) : '') + '</span></div><button class="btn small ghost" data-reset="' + u.id + '" type="button">كلمة مرور جديدة</button></li>'; }).join('') || '<li>' + empty('لا نتائج') + '</li>'; bind(); }
      function bind() { box.querySelectorAll('[data-reset]').forEach(function (b) { b.addEventListener('click', async function () { b.disabled = true; try { var x = await fn({ action: 'reset_password', user_id: b.dataset.reset }); out.innerHTML = card('<h2>كلمة مرور مؤقتة جديدة</h2><p class="body"><bdi dir="ltr">' + esc(x.username) + '</bdi> : <bdi dir="ltr"><b>' + esc(x.password) + '</b></bdi></p>', 'lime'); } catch (e) { fail(e); } b.disabled = false; }); }); }
      document.getElementById('uq').addEventListener('input', d); d();
    }
    function one() {
      box.innerHTML = card('<form id="of"><label for="on">الاسم الكامل</label><input id="on" required><label for="ou">اسم المستخدم (حروف إنجليزية صغيرة وأرقام)</label><input id="ou" dir="ltr" autocapitalize="none" pattern="[a-z0-9][a-z0-9._-]{2,30}" required>' +
        '<label for="or">نوع الحساب</label><select id="or"><option value="student">طالب</option><option value="parent">ولي أمر</option><option value="supervisor">مشرف لجنة</option><option value="judge">مقيّم</option><option value="director">مدير النادي</option>' + (isAdmin() ? '<option value="admin">مدير نظام</option>' : '') + '</select>' +
        '<label for="ofa">الأسرة (للطالب)</label><select id="ofa">' + famOpt + '</select><label for="og">الصف (للطالب)</label><select id="og"><option value="">—</option><option value="m1">أول متوسط</option><option value="m2">ثاني متوسط</option><option value="m3">ثالث متوسط</option></select>' +
        '<label for="oc">اللجنة (للمشرف)</label><select id="oc">' + comOpt + '</select><label for="ok">اسم مستخدم الابن (لولي الأمر)</label><input id="ok" dir="ltr" autocapitalize="none">' +
        '<label for="oi">رقم الهوية (اختياري)</label><input id="oi" dir="ltr" inputmode="numeric"><label for="ob">تاريخ الميلاد (اختياري)</label><input id="ob" type="date"><button class="btn primary" type="submit">إنشاء الحساب</button></form>');
      document.getElementById('of').addEventListener('submit', async function (e) {
        e.preventDefault(); var v = function (i) { return document.getElementById(i).value.trim(); }, b = e.target.querySelector('button'); b.disabled = true;
        try { var x = await fn({ action: 'create_users', items: [{ full_name: v('on'), username: v('ou'), role: v('or'), family_id: Number(v('ofa')) || null, grade: v('og') || null, committee_id: Number(v('oc')) || null, child_username: v('ok') || null, national_id: v('oi') || null, birth_date: v('ob') || null }] }); out.innerHTML = creds(x.results); bindPrint(); e.target.reset(); } catch (er) { fail(er); }
        b.disabled = false;
      });
    }
    function bulk() {
      box.innerHTML = card('<h2>إضافة طلاب أسرة كاملة</h2><p class="body">اكتب أو الصق اسمًا في كل سطر. يُنشأ لكل طالب حسابه، وحساب لولي أمره إن اخترت.</p><label for="bf">الأسرة</label><select id="bf">' + r.families.map(function (f) { return '<option value="' + f.id + '">' + esc(f.name) + '</option>'; }).join('') + '</select><label for="bg">الصف</label><select id="bg"><option value="m1">أول متوسط</option><option value="m2">ثاني متوسط</option><option value="m3">ثالث متوسط</option></select><label for="bn">الأسماء</label><textarea id="bn" rows="8" placeholder="اسم الطالب الأول&#10;اسم الطالب الثاني"></textarea><label class="check"><input type="checkbox" id="bp" checked> إنشاء حساب ولي أمر لكل طالب</label><button class="btn primary" id="bb" type="button">إنشاء الحسابات</button>');
      document.getElementById('bb').addEventListener('click', async function () {
        var names = document.getElementById('bn').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean), b = this;
        if (!names.length) return toast('اكتب اسمًا واحدًا على الأقل', true);
        if (names.length > 60) return toast('الحد 60 اسمًا في المرة', true);
        var base = 1001 + all.filter(function (u) { return u.role === 'student'; }).length, items = [], fam = Number(document.getElementById('bf').value), gr = document.getElementById('bg').value, withP = document.getElementById('bp').checked;
        var taken = {}; all.forEach(function (u) { taken[u.username] = 1; });
        names.forEach(function (n) { while (taken['gh' + base]) base++; var u = 'gh' + base; taken[u] = 1; items.push({ full_name: n, username: u, role: 'student', family_id: fam, grade: gr }); if (withP) items.push({ full_name: 'ولي أمر ' + n, username: 'gp' + base, role: 'parent', child_username: u }); base++; });
        b.disabled = true; b.textContent = 'جارٍ الإنشاء…';
        try { var x = await fn({ action: 'create_users', items: items }); out.innerHTML = creds(x.results); bindPrint(); cache.refs = null; } catch (er) { fail(er); }
        b.disabled = false; b.textContent = 'إنشاء الحسابات';
      });
    }
    function bindPrint() { var p = document.getElementById('pr'); if (p) p.addEventListener('click', function () { window.print(); }); out.scrollIntoView({ behavior: 'smooth' }); }
    var modes = { list: list, one: one, bulk: bulk };
    main.querySelectorAll('#us button').forEach(function (b) { b.addEventListener('click', function () { main.querySelectorAll('#us button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); out.innerHTML = ''; modes[b.dataset.v](); }); });
    list();
  };

  /* ---------- admin: setup ---------- */
  VIEWS.setup = async function () {
    if (!isAdmin()) { location.hash = ''; return; }
    var weeks = term ? await q(sb.from('gh_weeks').select('*').eq('term_id', term.id).order('week_no')) : [], lb = settings.leaderboard || {}, hq = settings.hq || {}, bands = settings.checkin_bands || {};
    function opt(v, t, c) { return '<option value="' + v + '"' + (c === v ? ' selected' : '') + '>' + t + '</option>'; }
    page('الإعدادات',
      card('<h2>الفصل الحالي</h2><form id="tf"><label for="tn">اسم الفصل</label><input id="tn" value="' + esc(term ? term.name : '') + '" required><div class="two"><div><label for="ts">يبدأ (ميلادي)</label><input id="ts" type="date" value="' + esc(term && term.starts_on || '') + '"></div><div><label for="te">ينتهي (ميلادي)</label><input id="te" type="date" value="' + esc(term && term.ends_on || '') + '"></div></div><button class="btn primary" type="submit">حفظ</button></form>') +
      card('<h2>أسابيع الفصل (' + weeks.length + ')</h2>' + (weeks.length ? '<ul class="rows">' + weeks.map(function (w) { return '<li><div><b>الأسبوع ' + w.week_no + '</b><span>' + esc(w.g_date || '') + (w.hijri_date ? ' · ' + esc(w.hijri_date) + 'هـ' : '') + ' · ' + esc(KIND_AR[w.kind]) + '</span></div><button class="btn small ghost" data-delw="' + w.id + '" type="button">حذف</button></li>'; }).join('') + '</ul>' : empty('ما فيه أسابيع بعد')) +
        '<form id="wf"><div class="two"><div><label for="wn">رقم الأسبوع</label><input id="wn" type="number" min="1" max="60" value="' + (weeks.length + 1) + '" required></div><div><label for="wk">النوع</label><select id="wk">' + Object.keys(KIND_AR).map(function (k) { return opt(k, KIND_AR[k], 'meeting'); }).join('') + '</select></div></div><div class="two"><div><label for="wd">تاريخ اللقاء (ميلادي)</label><input id="wd" type="date" required></div><div><label for="wh">الهجري (اختياري)</label><input id="wh" dir="ltr" placeholder="1448/06/10"></div></div><button class="btn primary" type="submit">إضافة أسبوع</button></form>') +
      card('<h2>عرض الأوائل</h2><form id="lf2"><label for="ls">من يظهر للطلاب</label><select id="ls">' + opt('all', 'جميع الطلاب', lb.show) + opt('top10', 'العشرة الأوائل فقط', lb.show) + opt('top3', 'الثلاثة الأوائل فقط', lb.show) + opt('hidden', 'إخفاء الجميع', lb.show) + '</select><label class="check"><input type="checkbox" id="lp"' + (lb.show_points !== false ? ' checked' : '') + '> إظهار الدرجات بجانب الأسماء</label><button class="btn primary" type="submit">حفظ</button></form>') +
      card('<h2>التحضير بالموقع</h2><form id="hf"><p class="body">' + esc(hq.name || '') + '</p><label for="hr">نصف قطر النطاق حول المقر (متر)</label><input id="hr" type="number" min="30" max="1000" value="' + esc(hq.fallback_radius_m || 150) + '"><div class="two"><div><label for="b1">المبكر حتى</label><input id="b1" type="time" value="' + esc(bands.early_until || '') + '"></div><div><label for="b2">العصر حتى</label><input id="b2" type="time" value="' + esc(bands.asr_until || '') + '"></div></div><label for="b3">المغرب حتى</label><input id="b3" type="time" value="' + esc(bands.maghrib_until || '') + '"><button class="btn primary" type="submit">حفظ</button></form>'));
    var media = Array.isArray(settings.media) ? settings.media.slice() : [];
    main.querySelector('.pad').insertAdjacentHTML('beforeend', card('<h2>مقاطع وصور النادي (' + media.length + ')</h2><p class="body">الصق رابط المقطع من قناة النادي في يوتيوب، وتطلع صورته في التطبيق.</p>' + (media.length ? '<ul class="rows">' + media.map(function (m, i) { return '<li><img class="mini" src="https://i.ytimg.com/vi/' + esc(m.id) + '/default.jpg" alt=""><div><b>' + esc(m.title || 'بدون عنوان') + '</b><span>' + (m.public ? 'يظهر في واجهة الدخول وداخل التطبيق' : 'داخل التطبيق فقط') + '</span></div><button class="btn small ghost" data-delm="' + i + '" type="button">حذف</button></li>'; }).join('') + '</ul>' : '') +
      '<form id="mf"><label for="ml">رابط المقطع</label><input id="ml" dir="ltr" placeholder="https://youtu.be/..." required><label for="mt">العنوان</label><input id="mt" maxlength="80" required><label class="check"><input type="checkbox" id="mp"> يظهر أيضًا في واجهة الدخول (يشوفه أي أحد معه الرابط)</label><button class="btn primary" type="submit">إضافة</button></form>'));
    document.getElementById('mf').addEventListener('submit', async function (e) { e.preventDefault(); var id = ytId(document.getElementById('ml').value); if (!id) return toast('الرابط مو رابط مقطع يوتيوب صحيح', true); if (media.some(function (m) { return m.id === id; })) return toast('المقطع مضاف من قبل', true); media.push({ id: id, title: document.getElementById('mt').value.trim(), public: document.getElementById('mp').checked }); try { await saveSetting('media', media); VIEWS.setup(); } catch (x) { fail(x); } });
    main.querySelectorAll('[data-delm]').forEach(function (b) { b.addEventListener('click', async function () { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'تأكيد الحذف'; return; } media.splice(Number(b.dataset.delm), 1); try { await saveSetting('media', media); VIEWS.setup(); } catch (x) { fail(x); } }); });
    async function saveSetting(k, v) { await q(sb.from('gh_settings').upsert({ key: k, value: v, updated_at: new Date().toISOString() })); settings[k] = v; toast('تم الحفظ'); }
    document.getElementById('tf').addEventListener('submit', async function (e) { e.preventDefault(); try { var d = { name: document.getElementById('tn').value.trim(), starts_on: document.getElementById('ts').value || null, ends_on: document.getElementById('te').value || null }; if (term) { await q(sb.from('gh_terms').update(d).eq('id', term.id)); Object.assign(term, d); } else { d.is_current = true; term = (await q(sb.from('gh_terms').insert(d).select()))[0]; } toast('تم الحفظ'); } catch (x) { fail(x); } });
    document.getElementById('wf').addEventListener('submit', async function (e) { e.preventDefault(); if (!term) return toast('احفظ الفصل أولًا', true); try { await q(sb.from('gh_weeks').insert({ term_id: term.id, week_no: Number(document.getElementById('wn').value), kind: document.getElementById('wk').value, g_date: document.getElementById('wd').value, hijri_date: document.getElementById('wh').value.trim() || null })); toast('تمت الإضافة'); VIEWS.setup(); } catch (x) { fail(x); } });
    main.querySelectorAll('[data-delw]').forEach(function (b) { b.addEventListener('click', async function () { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'تأكيد الحذف'; return; } try { await q(sb.from('gh_weeks').delete().eq('id', Number(b.dataset.delw))); VIEWS.setup(); } catch (x) { fail(x); } }); });
    document.getElementById('lf2').addEventListener('submit', function (e) { e.preventDefault(); saveSetting('leaderboard', Object.assign({}, lb, { show: document.getElementById('ls').value, show_points: document.getElementById('lp').checked })).catch(fail); });
    document.getElementById('hf').addEventListener('submit', function (e) { e.preventDefault(); Promise.all([saveSetting('hq', Object.assign({}, hq, { fallback_radius_m: Number(document.getElementById('hr').value) || 150 })), saveSetting('checkin_bands', { early_until: document.getElementById('b1').value, asr_until: document.getElementById('b2').value, maghrib_until: document.getElementById('b3').value })]).catch(fail); });
  };


  /* ---------- staff: program evaluation (تقييم برامج اللجان) ---------- */
  var EV = { R: { 4: 'ممتاز', 3: 'جيد', 2: 'يحتاج تطوير', 1: 'لم يُنفّذ' }, RC: { 4: '#1f7a3a', 3: '#7aa83a', 2: '#c98a12', 1: '#b23a2a' }, T: { pos: 'الإيجابيات', neg: 'السلبيات', rec: 'التوصيات' } };
  var evOff = null;
  VIEWS.evaluate = async function () {
    if (!isStaff()) { location.hash = ''; return; }
    var S = { secs: [], progs: [], rates: {}, items: [], allRates: [], allItems: [], editing: null, editSup: null, mode: isAdmin() ? 'results' : 'mine' };
    async function load() {
      var r = await Promise.all([
        q(sb.from('gh_eval_sections').select('*').order('ord')),
        q(sb.from('gh_eval_programs').select('*').order('ord')),
        q(sb.from('gh_eval_ratings').select('*')),
        q(sb.from('gh_eval_items').select('*').order('created_at'))
      ]);
      S.secs = r[0]; S.progs = r[1]; S.allRates = r[2]; S.rates = {}; r[2].forEach(function (x) { if (x.by_user === prof.id) S.rates[x.program_id] = x; }); S.allItems = r[3]; S.items = r[3].filter(function (x) { return x.by_user === prof.id; });
    }
    await load();
    var can = function (sid) { var s = S.secs.filter(function (x) { return x.id === sid; })[0]; return !!s && (isAdmin() || (s.committee_id != null && s.committee_id === prof.committee_id)); };
    var mine = S.secs.filter(function (s) { return s.committee_id != null && s.committee_id === prof.committee_id; })[0];
    var plist = function (sid) { return S.progs.filter(function (p) { return p.section_id === sid; }).sort(function (a, b) { return a.ord - b.ord; }); };
    var short = function (n) { return n.replace('اللجنة ', '').replace('لجنة ', ''); };
    var RES = function () { return S.mode === 'results'; };
    var agg = function (pid) { var l = S.allRates.filter(function (x) { return x.program_id === pid && x.value; }), d = { 4: 0, 3: 0, 2: 0, 1: 0 }, s = 0; l.forEach(function (x) { d[x.value]++; s += x.value; }); return { n: l.length, avg: l.length ? s / l.length : 0, d: d, notes: S.allRates.filter(function (x) { return x.program_id === pid && x.note; }) }; };
    var pval = function (pid) { if (RES()) { var a = agg(pid); return a.n ? a.avg : 0; } var r = S.rates[pid]; return r && r.value ? r.value : 0; };
    var itemsOf = function (sid, t) { return (RES() ? S.allItems : S.items).filter(function (x) { return x.section_id === sid && x.kind === t; }); };
    var lvl = function (v) { return v >= 3.5 ? 4 : v >= 2.5 ? 3 : v >= 1.5 ? 2 : 1; };

    main.innerHTML = '<div class="ev">' +
      '<header class="ev-hero"><div class="ev-wrap"><div><div class="ev-brand"><img src="icons/club-logo-white.png" alt="شعار نادي غراس"><h1>تقييم برامج لجان نادي غراس</h1></div>' +
      '<p id="evlead"></p>' + (isAdmin() ? '<div class="ev-mode" role="group" aria-label="طريقة العرض"><button type="button" data-mode="results">النتائج النهائية</button><button type="button" data-mode="mine">تقييمي</button></div>' : '') +
      '<div class="ev-meta"><span>' + esc(term ? term.name : 'الفصل الدراسي الأول 1448هـ') + '</span><span>مدير النادي: أ. عبدالله العبيدالله</span><span id="evmode"></span></div>' +
      '<div class="ev-exp"><button type="button" id="evpdf">تصدير التقرير PDF</button><button type="button" class="alt" id="evhtm">تصدير صفحة HTML للطباعة</button><small id="evmsg"></small></div>' +
      '<div class="ev-stats"><div><b id="evP">0</b><span>برنامج</span></div><div><b id="evR">0</b><span>تم تقييمه</span></div><div><b id="evPos">0</b><span>إيجابية</span></div><div><b id="evNeg">0</b><span>سلبية</span></div></div></div>' +
      '<div class="ev-board"><h3>متوسط تقييم اللجان <small>من 4 — يتحدث مع كل تقييم</small></h3><div id="evbars"></div></div></div></header>' +
      '<div class="ev-tabs" role="tablist" aria-label="أقسام الصفحة">' + [['eval', 'التقييم'], ['meet', 'جدول اللقاءات'], ['progs', 'جدول برامج اللجان'], ['sup', 'جدول الإشراف'], ['dates', 'المواعيد المهمة']].map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === 'eval') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div id="evsched" hidden></div><div id="evpane">' +
      '<div class="ev-prog" id="evprog" hidden></div>' +
      '<nav class="ev-nav"><div id="evnav"></div></nav><div id="evpart"></div><div id="evlist"></div>' +
      '<section class="ev-sum"><h2>محضر التقييم</h2><p>يُبنى تلقائيًا من التقييمات والملاحظات أعلاه — انسخه وألصقه في مجموعة المشرفين، أو صدّر التقرير كاملًا بشعار النادي.</p><button class="ev-btn" type="button" id="evcopy">نسخ المحضر</button> <span id="evcopied" class="muted small"></span><pre id="evmin"></pre></section>' +
      '</div><div id="evrep" aria-hidden="true"></div></div>';

    function pform(sid, p, mode) {
      return '<div class="ev-pf" data-c="' + sid + '" data-id="' + (p ? esc(p.id) : '') + '"><input name="n" maxlength="200" placeholder="اسم البرنامج" value="' + (p ? esc(p.name) : '') + '" aria-label="اسم البرنامج"><input name="d" maxlength="300" placeholder="تفاصيل (اختياري)" value="' + (p ? esc(p.details) : '') + '" aria-label="التفاصيل"><input name="w" maxlength="120" placeholder="التاريخ أو الأسبوع" value="' + (p ? esc(p.when_text) : '') + '" aria-label="التاريخ أو الأسبوع"><div class="acts">' +
        (mode === 'add' ? '<button type="button" data-act="add">إضافة برنامج</button>' : '<button type="button" data-act="save">حفظ</button><button type="button" class="ghost" data-act="up" title="تقديم البرنامج">↑</button><button type="button" class="ghost" data-act="down" title="تأخير البرنامج">↓</button><button type="button" class="ghost" data-act="cancel">إلغاء</button><button type="button" class="del" data-act="del">حذف</button>') + '</div></div>';
    }
    function minutes() {
      var o = (RES() ? 'محضر تقييم برامج لجان نادي غراس — النتائج النهائية' : 'تقييم ' + prof.full_name + ' لبرامج لجان نادي غراس') + ' — ' + (term ? term.name : 'الفصل الدراسي الأول 1448هـ') + '\n';
      S.secs.forEach(function (c) {
        o += '\n■ ' + c.name + ' (' + c.supervisor + ')\n';
        plist(c.id).forEach(function (p) {
          if (RES()) { var a = agg(p.id); if (a.n || a.notes.length) o += '  - ' + p.name + (p.when_text ? ' [' + p.when_text + ']' : '') + ': ' + (a.n ? a.avg.toFixed(1) + ' / 4 (' + a.n + ' مقيّم)' : '—') + a.notes.map(function (x) { return '\n      ' + (x.by_name || '') + ': ' + x.note; }).join('') + '\n'; }
          else { var r = S.rates[p.id]; if (r && (r.value || r.note)) o += '  - ' + p.name + (p.when_text ? ' [' + p.when_text + ']' : '') + ': ' + (r.value ? EV.R[r.value] : '—') + (r.note ? ' — ' + r.note : '') + '\n'; }
        });
        Object.keys(EV.T).forEach(function (t) { var l = itemsOf(c.id, t); if (l.length) o += '  ' + EV.T[t] + ':\n' + l.map(function (x) { return '    • ' + x.body + (RES() && x.by_name ? ' (' + x.by_name + ')' : ''); }).join('\n') + '\n'; });
      });
      return o;
    }
    function draw() {
      var host = document.getElementById('evlist'); if (!host) return;
      var total = 0, rated = 0, pos = 0, neg = 0;
      document.getElementById('evlead').textContent = RES() ? 'النتائج النهائية: متوسط تقييمات كل المشرفين لكل برنامج، مع ملاحظاتهم وإيجابياتهم وسلبياتهم وتوصياتهم بأسمائهم.' : 'قيّم برامج كل اللجان من وجهة نظرك، واكتب ملاحظاتك والإيجابيات والسلبيات والتوصيات. تقييمك خاص فيك، ويظهر لك ولإدارة النادي فقط، والنتائج النهائية تُجمع في حساب مدير النادي.';
      document.getElementById('evmode').textContent = RES() ? 'يتحدث مع كل تقييم من المشرفين' : 'يُحفظ تلقائيًا';
      root.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode)); });
      var part = document.getElementById('evpart');
      if (RES()) {
        var tp = S.progs.length, who = {};
        S.allRates.forEach(function (x) { if (!x.by_user) return; var w = who[x.by_user] || (who[x.by_user] = { n: x.by_name || 'مشرف', r: 0, i: 0 }); if (x.value) w.r++; });
        S.allItems.forEach(function (x) { if (!x.by_user) return; var w = who[x.by_user] || (who[x.by_user] = { n: x.by_name || 'مشرف', r: 0, i: 0 }); w.i++; });
        var arr = Object.keys(who).map(function (k) { return who[k]; }).sort(function (a, b) { return b.r - a.r; });
        part.innerHTML = '<section class="ev-part"><h2>مشاركة المشرفين <small>' + arr.length + ' مشرف شارك في التقييم</small></h2>' + (arr.length ? '<div class="ev-pgrid">' + arr.map(function (w) { var pc = tp ? Math.round(w.r * 100 / tp) : 0; return '<div><b>' + esc(w.n) + '</b><span>قيّم ' + w.r + ' من ' + tp + ' · ' + w.i + ' ملاحظة</span><i><em style="width:' + pc + '%"></em></i></div>'; }).join('') + '</div>' : '<p class="muted">ما قيّم أحد للحين. أول ما يبدأ المشرفون تظهر مشاركتهم هنا.</p>') + '</section>';
      } else part.innerHTML = '';
      document.getElementById('evnav').innerHTML = (mine ? '<button type="button" class="mine" data-go="' + mine.id + '">لجنتي</button>' : '') + S.secs.map(function (c) { var l = plist(c.id), d = l.filter(function (p) { return pval(p.id); }).length, full = l.length && d === l.length; return '<button type="button" data-go="' + c.id + '"' + (full ? ' class="full"' : '') + '>' + esc(c.name) + (RES() ? '' : ' <small>' + (full ? '✓' : d + '/' + l.length) + '</small>') + '</button>'; }).join('') + '<button type="button" data-go="evsum">المحضر</button>';
      var keep = document.activeElement && document.activeElement.closest && document.activeElement.closest('textarea.ev-note, .ev-pf input, .ev-supf input, form.ev-add input') ? document.activeElement : null;
      if (keep) { var kid = keep.dataset.k || null; }
      host.innerHTML = S.secs.map(function (c, ci) {
        var l = plist(c.id), e = can(c.id) && !RES(), s = 0, k = 0;
        l.forEach(function (p) { total++; var v = pval(p.id); if (v) { s += v; k++; rated++; } });
        var sup = S.editSup === c.id ? '<form class="ev-supf" data-c="' + c.id + '"><input maxlength="80" value="' + esc(c.supervisor) + '" aria-label="اسم المشرف المسؤول"><button>حفظ</button><button type="button" class="ghost" data-supx="1">إلغاء</button></form>' :
          'المشرف المسؤول: ' + esc(c.supervisor) + (e ? '<button type="button" class="ev-ic" data-sup="' + c.id + '" aria-label="تعديل اسم المشرف" title="تعديل اسم المشرف">✎</button>' : '') + ' · ' + l.length + ' برامج';
        var rows = l.map(function (p, i) {
          if (S.editing === p.id) return '<tr class="editrow"><td class="n">' + (i + 1) + '</td><td colspan="5">' + pform(c.id, p, 'edit') + '</td></tr>';
          var r = S.rates[p.id], A = RES() ? agg(p.id) : null, done = !RES() && r && r.value;
          if (!RES() && S.onlyOpen && done && S.justRated !== p.id) return '';
          return '<tr data-pid="' + esc(p.id) + '"' + (done ? ' class="done"' : '') + '><td class="n">' + (i + 1) + '</td><td><div class="pn">' + esc(p.name) + (p.is_default ? '' : '<span class="new">مضاف</span>') + '</div>' + (p.details ? '<div class="pd">' + esc(p.details) + '</div>' : '') + '</td><td class="w">' + esc(p.when_text) + '</td>' +
            (A ? '<td class="rt"><div class="ev-res">' + (A.n ? '<span class="pill" style="background:' + EV.RC[lvl(A.avg)] + '">' + A.avg.toFixed(1) + ' / 4</span><small>' + A.n + ' مقيّم</small><div class="ev-dist">' + [4, 3, 2, 1].filter(function (v) { return A.d[v]; }).map(function (v) { return '<span>' + EV.R[v] + ' ×' + A.d[v] + '</span>'; }).join('') + '</div>' : '<small>لم يُقيَّم بعد</small>') + '</div></td><td class="nt">' + (A.notes.length ? '<ul class="ev-notes">' + A.notes.map(function (x) { return '<li><b>' + esc(x.by_name || 'مشرف') + ':</b> ' + esc(x.note) + '</li>'; }).join('') + '</ul>' : '') + '</td>' :
            '<td class="rt"><div class="ev-rate" data-k="' + esc(p.id) + '">' + [4, 3, 2, 1].map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="' + (!!r && r.value === v) + '">' + EV.R[v] + '</button>'; }).join('') + '</div></td>' +
            '<td class="nt"><textarea class="ev-note' + (r && r.value && r.value <= 2 ? ' ask' : '') + '" data-k="' + esc(p.id) + '" rows="1" maxlength="600" placeholder="' + (r && r.value && r.value <= 2 ? 'وش اللي يحتاج تطوير؟ اكتب السبب أو الاقتراح…' : 'ملاحظتك على البرنامج (اختياري)…') + '">' + esc(r && r.note || '') + '</textarea></td>') +
            '<td class="ed">' + (e ? '<button type="button" class="ev-ic" data-edit="' + esc(p.id) + '" aria-label="تعديل ' + esc(p.name) + '" title="تعديل">✎</button>' : '') + '</td></tr>';
        }).join('') + (e ? '<tr class="addrow"><td class="n">+</td><td colspan="5"><div class="addlbl">إضافة برنامج جديد للجنة</div>' + pform(c.id, null, 'add') + '</td></tr>' : '');
        var cols = Object.keys(EV.T).map(function (t) {
          var li = itemsOf(c.id, t); if (t === 'pos') pos += li.length; if (t === 'neg') neg += li.length;
          return '<div class="ev-col ' + t + '"><h3>' + EV.T[t] + ' <span>' + li.length + '</span></h3><ul>' + (li.length ? li.map(function (x) { return '<li><p>' + esc(x.body) + (RES() && x.by_name ? '<small>' + esc(x.by_name) + '</small>' : '') + '</p>' + (!RES() ? '<button type="button" data-del="' + x.id + '" aria-label="حذف">×</button>' : '') + '</li>'; }).join('') : '<div class="empty-s">لا شيء بعد</div>') + '</ul>' +
            (!RES() ? '<form class="ev-add" data-c="' + c.id + '" data-t="' + t + '"><input maxlength="600" placeholder="أضف ' + (t === 'pos' ? 'إيجابية' : t === 'neg' ? 'سلبية' : 'توصية') + '…" aria-label="' + EV.T[t] + ' — ' + esc(c.name) + '"><button>إضافة</button></form>' : '') + '</div>';
        }).join('');
        c._avg = k ? s / k : 0; c._k = k;
        return '<section class="ev-com' + (c.committee_id != null && c.committee_id === prof.committee_id && !isAdmin() ? ' is-mine' : '') + '" id="sec-' + c.id + '"><div class="ch"><div><h2><span class="ord">' + (ci + 1) + '</span>' + esc(c.name) + (c.committee_id != null && c.committee_id === prof.committee_id && !isAdmin() ? '<span class="tag ok">لجنتك</span>' : '') + '</h2><div class="sup">' + sup + '</div></div><div class="hr"><div class="score">المتوسط <b>' + (k ? (s / k).toFixed(1) : '—') + '</b> / 4</div>' +
          (isAdmin() ? '<div class="mv"><button type="button" class="ev-ic" data-mv="-1" data-c="' + c.id + '" aria-label="تقديم ' + esc(c.name) + '" title="تقديم اللجنة">↑</button><button type="button" class="ev-ic" data-mv="1" data-c="' + c.id + '" aria-label="تأخير ' + esc(c.name) + '" title="تأخير اللجنة">↓</button></div>' : '') + '</div></div>' +
          '<div class="ev-tbl"><table><thead><tr><th>م</th><th>البرنامج</th><th>التاريخ / الأسبوع</th><th>' + (RES() ? 'متوسط التقييم' : 'تقييمك') + '</th><th>' + (RES() ? 'ملاحظات المشرفين' : 'ملاحظتك') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div><div class="ev-cols">' + cols + '</div></section>';
      }).join('');
      document.getElementById('evbars').innerHTML = S.secs.map(function (c) { return '<button type="button" class="ev-bar" data-go="' + c.id + '"><span>' + esc(short(c.name)) + '</span><i><b style="width:' + (c._avg / 4 * 100) + '%"></b></i><em>' + (c._k ? c._avg.toFixed(1) : '—') + '</em></button>'; }).join('');
      document.getElementById('evP').textContent = total; document.getElementById('evR').textContent = rated; document.getElementById('evPos').textContent = pos; document.getElementById('evNeg').textContent = neg;
      document.getElementById('evmin').textContent = minutes();
      var pg = document.getElementById('evprog');
      if (!RES()) {
        var mineN = S.progs.filter(function (p) { return S.rates[p.id] && S.rates[p.id].value; }).length, tot = S.progs.length, pc = tot ? Math.round(mineN * 100 / tot) : 0;
        pg.hidden = false;
        pg.innerHTML = '<div class="pg-top"><b>' + (mineN === tot && tot ? 'أكملت تقييم كل البرامج 🎉' : 'قيّمت ' + mineN + ' من ' + tot + ' برنامج') + '</b><span id="evsaved">' + (S.saved || '') + '</span></div><div class="pg-bar"><i style="width:' + pc + '%"></i></div>' +
          '<div class="pg-acts"><button type="button" id="evnext"' + (mineN === tot ? ' disabled' : '') + '>التالي غير المقيّم ←</button><label class="check"><input type="checkbox" id="evopen"' + (S.onlyOpen ? ' checked' : '') + '> إظهار غير المقيّم فقط</label></div>';
      } else { pg.hidden = true; pg.innerHTML = ''; }
      if (kid) { var t2 = host.querySelector('textarea.ev-note[data-k="' + CSS.escape(kid) + '"]'); if (t2) { var ss = keep.selectionStart, se = keep.selectionEnd; t2.value = keep.value; t2.focus(); try { t2.setSelectionRange(ss, se); } catch (x) { } } }
    }
    var root = main.querySelector('.ev');
    draw();
    if (mine && !isAdmin()) setTimeout(function () { var el = document.getElementById('sec-' + mine.id); if (el) el.scrollIntoView({ block: 'start' }); }, 50);


    /* club schedules (من الكتيب التعريفي، بالترقيم المعتمد) */
    var MEET = [
      ['حلاوة الإيمان', [
        ['إعلان التسجيل', '3/15', 'القبول والتسجيل والفرز'],
        ['—', '3/22', 'كان موعد الافتتاح في الكتيب، وتأخر أسبوعًا'],
        ['اللقاء 1 (الافتتاحي)', '3/29', null, ['حروف مع غراس', 'الرصد', 'ساحة تماس', 'رياضي', 'ضيافة', 'اجتماعي', 'حلاوة الإيمان', 'علمي', 'خيط الوصول', 'ثقافي', 'رياضي مفتوح', 'تحدي', 'جلسة غراس', 'اجتماعي']],
        ['اللقاء 2', '4/7', null, ['حروف مع غراس', 'الرصد', 'بطولة تنس أرضي', 'تحدي', 'ضيافة', 'اجتماعي', 'حلاوة الإيمان', 'علمي', 'مهرجان', 'رياضي', 'مهرجان رياضي', 'تحدي', 'جلسة غراس', 'اجتماعي']],
        ['راحة', '4/14', 'إجازة اليوم الوطني'],
        ['اللقاء 3', '4/21', null, ['حروف مع غراس', 'الرصد', 'بطولة تنس أرضي', 'تحدي', 'ضيافة', 'اجتماعي', 'حلاوة الإيمان', 'علمي', 'ربط العقول', 'ثقافي', 'رياضي مفتوح', 'تحدي', 'جلسة غراس', 'اجتماعي']],
        ['اللقاء 4', '4/28', null, ['حروف مع غراس', 'الرصد', 'ساحة تماس', 'رياضي', 'ضيافة', 'اجتماعي', 'حلاوة الإيمان', 'علمي', 'شاهي وفطيرة', 'اجتماعي', 'رياضي مفتوح', 'تحدي', 'جلسة غراس', 'اجتماعي']]]],
      ['مكارم الرجال', [
        ['يوم كامل', '5/5', 'بداية الدوحة'],
        ['اللقاء 5', '5/12', 'دورات وزيارات وضيافة — ثم: أمير الشعراء (علمية)، رياضي مفتوح، تحدي، جلسة غراس'],
        ['اللقاء 6', '5/19', 'دورات وزيارات وضيافة — ثم: قوة التحمل (ثقافي)، رياضي مفتوح، تحدي، جلسة غراس'],
        ['اللقاء 7', '5/26', null, ['فقرة علمية', 'الرصد', 'تسميع', 'علمي', 'ضيافة', 'اجتماعي', 'مكارم الرجال', 'علمي', 'ارفع الشاشة', 'إعلامي', 'رياضي مفتوح', 'تحدي', 'جلسة غراس', 'اجتماعي']]]],
      ['أرحنا بها', [
        ['اللقاء 8', '6/3', null, ['حروف مع غراس', 'الرصد', 'أرحنا بها', 'علمي', 'ضيافة', 'اجتماعي', 'عكس المعكوس', 'ثقافي', 'اضرب واهرب', 'رياضي', 'رياضي مفتوح', 'تحدي', 'جلسة غراس', 'اجتماعي']],
        ['مبيت غراس', '6/10', 'مبيت من يومين إلى ثلاثة أيام'],
        ['راحة', '6/17', 'أسبوع إجازة الخريف'],
        ['اللقاء 9', '6/24', null, ['حروف مع غراس', 'الرصد', 'أرحنا بها', 'علمي', 'ضيافة', 'اجتماعي', 'أظرف التحدي', 'ثقافي', 'اضرب واهرب', 'رياضي', 'رياضي مفتوح', 'تحدي', 'جلسة غراس', 'اجتماعي']],
        ['اللقاء 10', '7/2', 'حروف مع غراس، الرصد، أرحنا بها (علمي) — ثم: ألذ برجر (اجتماعي)'],
        ['اللقاء 11', '7/9', null, ['حروف مع غراس', 'الرصد', 'أرحنا بها', 'علمي', 'ضيافة', 'اجتماعي', 'بطولة ارفع واكبس', 'تحدي', 'اضرب واهرب', 'رياضي', 'رياضي مفتوح', 'تحدي', 'جلسة غراس', 'اجتماعي']]]],
      ['الختام', [
        ['اللقاء الختامي', '7/16', 'لجنة الحفل الختامي'],
        ['—', '7/23', 'الاختبارات النهائية (الأحد 7/25)'],
        ['الرحلة الختامية', '7/30', 'رحلة ختام الفصل']]]
    ];
    var SLOTS = ['العصر 1', 'العصر 2', 'المغرب 1', 'المغرب 2', 'العشاء 1', 'العشاء 2', 'برنامج إضافي'];
    var PROGS = [['الثقافي', ['5 مسابقات عامة', '8 فقرات ثقافية عصرية', 'تفعيل الموقع الإلكتروني بمسابقة أسبوعية']], ['الرياضي', ['فقرتين رياضية عصرية', 'مهرجان رياضي واحد', 'دوري قدم', 'الرياضي المفتوح الأسبوعي']], ['التحدي', ['بطولة تنس أرضي', 'بطولة طائرة', 'بطولة تنس طاولة', 'الرياضي المفتوح الأسبوعي']], ['العلمي', ['9 دروس بحسب عناوين الدوحات', 'محتوى تسميع في الدوحة الثانية', 'مسابقة علمية واحدة', 'تفعيل الموقع الإلكتروني بمسابقة أسبوعية']], ['الاجتماعي', ['الضيافة الأسبوعية', 'جلسة غراس الأسبوعية', 'مسابقتين اجتماعية']], ['الإعلامي', ['فقرتين رياضية عصرية']], ['اللجان', ['فقرتين رياضية عصرية']]];
    var SUP = [['اللقاء الافتتاحي (موعد الكتيب)', '3/22', 'عبدالله العبيدالله', 'عبدالله العبيكي', 'عبدالعزيز السليم'], ['اللقاء 1', '3/29', 'عبدالله العبيكي', 'عبدالعزيز السليم', 'فارس السليم'], ['اللقاء 2', '4/7', 'عبدالعزيز السليم', 'فارس السليم', 'فارس الجمعي'], ['راحة', '4/14', null, 'لا يوجد لقاء'], ['اللقاء 3', '4/21', 'فارس الجمعي', 'عبدالرحمن السلطان', 'إياد المطوع'], ['اللقاء 4', '4/28', 'عبدالرحمن السلطان', 'إياد المطوع', 'محمد النهابي'], ['يوم كامل', '5/5', 'إياد المطوع', 'محمد النهابي', 'بدر البسام'], ['اللقاء 5', '5/12', 'محمد النهابي', 'بدر البسام', 'عمر الجناحي'], ['اللقاء 6', '5/19', 'بدر البسام', 'عمر الجناحي', 'عبدالله العبيدالله'], ['اللقاء 7', '5/26', 'عمر الجناحي', 'عبدالله العبيدالله', 'عبدالله العبيكي'], ['اللقاء 8', '6/3', 'عبدالله العبيدالله', 'عبدالعزيز السليم', 'فارس السليم'], ['مبيت', '6/10', null, 'مبيت'], ['راحة', '6/17', null, 'لا يوجد لقاء'], ['اللقاء 9', '6/24', 'فارس السليم', 'عبدالرحمن السلطان', 'إياد المطوع'], ['اللقاء 10', '7/2', 'فارس الجمعي', 'إياد المطوع', 'محمد النهابي'], ['اللقاء 11', '7/9', 'عبدالرحمن السلطان', 'محمد النهابي', 'بدر البسام'], ['اللقاء الختامي', '7/16', 'عبدالله العبيدالله', 'عبدالله العبيكي', 'عبدالعزيز السليم'], ['—', '7/23', 'عبدالله العبيكي', 'عبدالعزيز السليم', 'فارس السليم']];
    var DATES = [['اليوم الوطني', '4/14', 'راحة'], ['يوم كامل', '5/5', 'بداية دوحة مكارم الرجال'], ['مبيت غراس', '6/10', 'من يومين إلى ثلاثة أيام'], ['الرحلة الختامية', '7/30', 'ختام الفصل']];
    try {
      var sdb = await Promise.all([q(sb.from('gh_schedule').select('*').order('sort')), q(sb.from('gh_supervision').select('*').order('sort'))]);
      if (sdb[0].length) { var mm = []; sdb[0].forEach(function (r) { var g = mm[mm.length - 1]; if (!g || g[0] !== r.phase) { g = [r.phase, []]; mm.push(g); } var sl = {}; (r.slots || []).forEach(function (x) { sl[x.s] = x; }); var flat = (r.slots || []).length ? [].concat.apply([], SLOTS.map(function (n) { return [(sl[n] || {}).t || '—', (sl[n] || {}).c || '']; })) : null; g[1].push([r.label, r.hijri_date, r.note || '', flat]); }); MEET = mm; }
      if (sdb[1].length) SUP = sdb[1].map(function (r) { return r.early ? [r.label, r.hijri_date, r.early, r.hospitality || '', r.dismissal || ''] : [r.label, r.hijri_date, null, r.note || 'لا يوجد لقاء']; });
    } catch (e) { }
    if (Array.isArray(settings.committee_programs)) PROGS = settings.committee_programs.map(function (c) { return [c.c, c.items || []]; });
    if (Array.isArray(settings.important_dates)) DATES = settings.important_dates.map(function (d) { return [d.t, d.d, d.n]; });
    var hNow = (function () { try { var p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date()); var g = function (t) { return +(p.filter(function (x) { return x.type === t; })[0] || {}).value; }; return g('month') * 100 + g('day'); } catch (e) { return 0; } })();
    var hv = function (md) { var a = md.split('/'); return +a[0] * 100 + +a[1]; };
    var nextOf = function (list) { for (var i = 0; i < list.length; i++) if (hv(list[i]) >= hNow) return list[i]; return null; };
    var myName = (prof.full_name || '').replace(/\s+/g, ' ').trim();
    function stTag(md, nx) { var v = hv(md); return v === hv(nx || '0/0') ? '<span class="st nx">القادم</span>' : v < hNow ? '<span class="st done">مضى</span>' : ''; }
    function sched(tab) {
      var box = document.getElementById('evsched'), allD = [];
      MEET.forEach(function (d) { d[1].forEach(function (m) { if (m[0] !== '—') allD.push(m[1]); }); });
      var nx = nextOf(allD), html = '';
      if (tab === 'meet') {
        html = '<p class="sc-note">بالترقيم المعتمد: الافتتاح الفعلي كان 3/29 بعد موعده في الكتيب بأسبوع، فصار كل لقاء متأخر رقمًا عن الكتيب. التواريخ هجرية.</p>' + MEET.map(function (d) {
          return '<section class="sc-card"><h2>دوحة ' + esc(d[0]) + '</h2><div class="sc-meets">' + d[1].map(function (m) {
            var body = m[3] ? '<div class="sc-slots">' + SLOTS.map(function (sl, i) { return '<div><small>' + sl + '</small><b>' + esc(m[3][i * 2]) + '</b><em>' + esc(m[3][i * 2 + 1]) + '</em></div>'; }).join('') + '</div>' : '<p class="sc-full">' + esc(m[2]) + '</p>';
            return '<article class="sc-meet' + (hv(m[1]) === hv(nx || '0/0') ? ' is-next' : hv(m[1]) < hNow ? ' is-past' : '') + '"><header><b>' + esc(m[0]) + '</b><span>الجمعة <bdi>' + m[1] + '</bdi></span>' + stTag(m[1], nx) + '</header>' + body + '</article>';
          }).join('') + '</div></section>';
        }).join('');
      } else if (tab === 'progs') {
        html = '<p class="sc-note">حصة كل لجنة من البرامج والمسابقات والبطولات خلال الفصل.</p><div class="sc-pgrid">' + PROGS.map(function (c) { return '<section class="sc-card"><h2>' + esc(c[0]) + '</h2><ol>' + c[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section>'; }).join('') + '</div>';
      } else if (tab === 'sup') {
        var supD = SUP.filter(function (r) { return r[2]; }).map(function (r) { return r[1]; }), nx2 = nextOf(supD);
        var minec = SUP.filter(function (r) { return r[2] && [r[2], r[3], r[4]].some(function (n) { return myName && myName.indexOf(n) >= 0 || n.indexOf(myName) >= 0 && myName; }); });
        html = (minec.length ? '<p class="sc-note mine">مناوباتك مظللة بالأخضر — عندك ' + minec.length + ' مناوبة في الفصل.</p>' : '<p class="sc-note">المناوبات حسب الكتيب، والأسماء المظللة هي مناوباتك.</p>') +
          '<section class="sc-card"><div class="ev-tbl"><table class="sc-tbl"><thead><tr><th>اللقاء</th><th>الجمعة</th><th>الإشراف المبكر</th><th>ضيافة المشرفين</th><th>إشراف الانصراف</th></tr></thead><tbody>' + SUP.map(function (r) {
            var cls = hv(r[1]) === hv(nx2 || '0/0') ? 'is-next' : hv(r[1]) < hNow ? 'is-past' : '';
            if (!r[2]) return '<tr class="' + cls + '"><td><b>' + esc(r[0]) + '</b></td><td><bdi>' + r[1] + '</bdi></td><td colspan="3" class="sc-off">' + esc(r[3]) + '</td></tr>';
            return '<tr class="' + cls + '"><td><b>' + esc(r[0]) + '</b> ' + stTag(r[1], nx2) + '</td><td><bdi>' + r[1] + '</bdi></td>' + [r[2], r[3], r[4]].map(function (n) { var me = myName && (myName.indexOf(n) >= 0 || n.indexOf(myName) >= 0); return '<td' + (me ? ' class="me"' : '') + '>' + esc(n) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody></table></div></section>';
      } else if (tab === 'dates') {
        var nx3 = nextOf(DATES.map(function (d) { return d[1]; }));
        html = '<div class="sc-dates">' + DATES.map(function (d) { return '<article class="sc-date' + (hv(d[1]) === hv(nx3 || '0/0') ? ' is-next' : hv(d[1]) < hNow ? ' is-past' : '') + '"><div class="dd"><small>البداية</small><b><bdi>' + d[1] + '</bdi></b></div><div><h3>' + esc(d[0]) + '</h3><p>' + esc(d[2]) + '</p>' + stTag(d[1], nx3) + '</div></article>'; }).join('') + '</div>';
      }
      var pdf = settings.schedule_pdf; html = (pdf && pdf.url || canSched() ? '<div class="tools">' + (pdf && pdf.url ? '<a class="btn small ghost" href="' + esc(pdf.url) + '" target="_blank" rel="noopener">ملف الجدول PDF</a>' : '') + (canSched() ? '<a class="btn small" href="#schedule">تعديل الجدول</a>' : '') + '</div>' : '') + html;
      box.innerHTML = html;
    }
    function showTab(t) {
      root.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === t)); });
      var ev = t === 'eval'; document.getElementById('evpane').hidden = !ev; document.getElementById('evsched').hidden = ev;
      if (!ev) sched(t);
      var tabs = root.querySelector('.ev-tabs'); if (tabs && tabs.getBoundingClientRect().top < 0) tabs.scrollIntoView({ block: 'start' });
    }

    /* writes */
    async function act(p, ok) { try { await q(p); if (ok) toast(ok); } catch (e) { fail(e); await load(); draw(); } }
    async function setRate(pid, patch) {
      var cur = Object.assign({ program_id: pid, value: 0, note: '' }, S.rates[pid] || {}, patch, { by_user: prof.id, updated_at: new Date().toISOString() });
      cur.by_name = prof.full_name; S.rates[pid] = cur; S.justRated = pid; S.saved = 'جارٍ الحفظ…'; S.allRates = S.allRates.filter(function (x) { return !(x.program_id === pid && x.by_user === prof.id); }).concat([cur]); draw();
      var before = S.progs.filter(function (p) { return S.rates[p.id] && S.rates[p.id].value; }).length;
      try { await q(sb.from('gh_eval_ratings').upsert({ program_id: pid, value: cur.value, note: cur.note, by_user: prof.id, by_name: prof.full_name, updated_at: cur.updated_at }, { onConflict: 'program_id,by_user' })); S.saved = 'تم الحفظ ✓'; } catch (e) { S.saved = 'تعذّر الحفظ'; fail(e); }
      var sv = document.getElementById('evsaved'); if (sv) sv.textContent = S.saved;
      if (before === S.progs.length && patch.value) { toast('أكملت تقييم كل البرامج، شكرًا لك'); rain(); }
    }
    var val = function (f, n) { return f.querySelector('[name=' + n + ']').value.trim().slice(0, n === 'w' ? 120 : n === 'd' ? 300 : 200); };
    root.addEventListener('click', async function (e) {
      var g = e.target.closest('[data-go]'); if (g) { var el = document.getElementById(g.dataset.go === 'evsum' ? 'evmin' : 'sec-' + g.dataset.go); if (el) el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); return; }
      var tb = e.target.closest('[data-tab]'); if (tb) { showTab(tb.dataset.tab); return; }
      if (e.target.closest('#evnext')) { S.justRated = null; var nx = S.progs.slice().sort(function (a, b) { var sa = S.secs.findIndex(function (x) { return x.id === a.section_id; }), sb2 = S.secs.findIndex(function (x) { return x.id === b.section_id; }); return sa - sb2 || a.ord - b.ord; }).filter(function (p) { return !(S.rates[p.id] && S.rates[p.id].value); })[0]; if (!nx) return; draw(); var row = root.querySelector('tr[data-pid="' + CSS.escape(nx.id) + '"]'); if (row) { row.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); row.classList.add('flash'); setTimeout(function () { row.classList.remove('flash'); }, 1600); var fb = row.querySelector('.ev-rate button'); if (fb) fb.focus({ preventScroll: true }); } return; }
      var md = e.target.closest('[data-mode]'); if (md) { S.mode = md.dataset.mode; S.editing = null; draw(); fx(); return; }
      var b = e.target.closest('.ev-rate button'); if (b && !RES()) { var k = b.parentElement.dataset.k, v = +b.dataset.v; return setRate(k, { value: (S.rates[k] && S.rates[k].value === v) ? 0 : v }); }
      var mv = e.target.closest('[data-mv]'); if (mv && isAdmin()) {
        var i = S.secs.findIndex(function (x) { return x.id === mv.dataset.c; }), j = i + (+mv.dataset.mv); if (j < 0 || j >= S.secs.length) return;
        var a1 = S.secs[i], a2 = S.secs[j]; S.secs[i] = a2; S.secs[j] = a1; S.secs.forEach(function (x, n) { x.ord = n + 1; }); draw();
        await act(sb.from('gh_eval_sections').update({ ord: a1.ord }).eq('id', a1.id)); await act(sb.from('gh_eval_sections').update({ ord: a2.ord }).eq('id', a2.id));
        var el2 = document.getElementById('sec-' + a1.id); if (el2) el2.scrollIntoView({ block: 'nearest' }); return;
      }
      var sp = e.target.closest('[data-sup]'); if (sp) { S.editSup = sp.dataset.sup; draw(); var f0 = root.querySelector('.ev-supf input'); if (f0) f0.focus(); return; }
      if (e.target.closest('[data-supx]')) { S.editSup = null; draw(); return; }
      var ed = e.target.closest('[data-edit]'); if (ed) { S.editing = ed.dataset.edit; draw(); var f1 = root.querySelector('.ev-pf[data-id="' + CSS.escape(S.editing) + '"] input'); if (f1) f1.focus(); return; }
      var a = e.target.closest('[data-act]'); if (a) {
        var f = a.closest('.ev-pf'), sid = f.dataset.c, id = f.dataset.id, ac = a.dataset.act; if (!can(sid)) return;
        if (ac === 'cancel') { S.editing = null; draw(); return; }
        var l = plist(sid);
        if (ac === 'add') { var n = val(f, 'n'); if (!n) { f.querySelector('[name=n]').focus(); return; } var np = { id: sid + '_x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), section_id: sid, name: n, details: val(f, 'd'), when_text: val(f, 'w'), ord: (l.length ? l[l.length - 1].ord : 0) + 1, is_default: false }; S.progs.push(np); draw(); return act(sb.from('gh_eval_programs').insert(np), 'أُضيف البرنامج'); }
        var p = l.filter(function (x) { return x.id === id; })[0]; if (!p) return;
        if (ac === 'up' || ac === 'down') { var pi = l.indexOf(p), pj = pi + (ac === 'up' ? -1 : 1); if (pj < 0 || pj >= l.length) return; var o = l[pj], t1 = p.ord; p.ord = o.ord; o.ord = t1; if (p.ord === o.ord) p.ord += (ac === 'up' ? -1 : 1); draw(); await act(sb.from('gh_eval_programs').update({ ord: p.ord }).eq('id', p.id)); return act(sb.from('gh_eval_programs').update({ ord: o.ord }).eq('id', o.id)); }
        if (ac === 'save') { var n2 = val(f, 'n'); if (!n2) return; p.name = n2; p.details = val(f, 'd'); p.when_text = val(f, 'w'); S.editing = null; draw(); return act(sb.from('gh_eval_programs').update({ name: p.name, details: p.details, when_text: p.when_text, updated_at: new Date().toISOString() }).eq('id', p.id), 'تم الحفظ'); }
        if (ac === 'del') { if (a.dataset.sure !== '1') { a.dataset.sure = '1'; a.textContent = 'تأكيد الحذف'; return; } S.editing = null; S.progs = S.progs.filter(function (x) { return x.id !== p.id; }); delete S.rates[p.id]; draw(); return act(sb.from('gh_eval_programs').delete().eq('id', p.id), 'حُذف البرنامج'); }
      }
      var d = e.target.closest('[data-del]'); if (d) { var it = S.items.filter(function (x) { return String(x.id) === d.dataset.del; })[0]; if (!it) return; S.items = S.items.filter(function (x) { return x !== it; }); S.allItems = S.allItems.filter(function (x) { return x.id !== it.id; }); draw(); return act(sb.from('gh_eval_items').delete().eq('id', it.id)); }
    });
    root.addEventListener('change', function (e) { if (e.target.id === 'evopen') { S.onlyOpen = e.target.checked; S.justRated = null; draw(); } });
    root.addEventListener('keydown', function (e) { var f = e.target.closest('.ev-pf'); if (f && e.key === 'Enter') { e.preventDefault(); var bb = f.querySelector('[data-act=add],[data-act=save]'); if (bb) bb.click(); } if (f && e.key === 'Escape' && S.editing) { S.editing = null; draw(); } });
    var timers = {};
    async function setNote(pid, note) {
      var cur = Object.assign({ program_id: pid, value: 0, note: '' }, S.rates[pid] || {}, { note: note, by_user: prof.id, by_name: prof.full_name, updated_at: new Date().toISOString() });
      if ((S.rates[pid] || {}).note === note) return;
      S.rates[pid] = cur; S.allRates = S.allRates.filter(function (x) { return !(x.program_id === pid && x.by_user === prof.id); }).concat([cur]);
      var sv = document.getElementById('evsaved'); if (sv) sv.textContent = 'جارٍ الحفظ…';
      try { await q(sb.from('gh_eval_ratings').upsert({ program_id: pid, value: cur.value, note: note, by_user: prof.id, by_name: prof.full_name, updated_at: cur.updated_at }, { onConflict: 'program_id,by_user' })); S.saved = 'تم الحفظ ✓'; } catch (e) { S.saved = 'تعذّر الحفظ'; fail(e); }
      sv = document.getElementById('evsaved'); if (sv) sv.textContent = S.saved;
    }
    root.addEventListener('input', function (e) { var t = e.target.closest('textarea.ev-note'); if (!t || e.isComposing) return; clearTimeout(timers[t.dataset.k]); timers[t.dataset.k] = setTimeout(function () { setNote(t.dataset.k, t.value.trim().slice(0, 600)); }, 900); });
    root.addEventListener('focusout', function (e) { var t = e.target.closest && e.target.closest('textarea.ev-note'); if (!t) return; clearTimeout(timers[t.dataset.k]); setNote(t.dataset.k, t.value.trim().slice(0, 600)); });
    root.addEventListener('submit', async function (e) {
      e.preventDefault();
      var sf = e.target.closest('form.ev-supf'); if (sf && can(sf.dataset.c)) { var v = sf.querySelector('input').value.trim().slice(0, 80); var sec = S.secs.filter(function (x) { return x.id === sf.dataset.c; })[0]; if (v) sec.supervisor = v; S.editSup = null; draw(); return act(sb.from('gh_eval_sections').update({ supervisor: sec.supervisor, updated_at: new Date().toISOString() }).eq('id', sec.id), 'تم الحفظ'); }
      var f = e.target.closest('form.ev-add'); if (!f || RES()) return;
      var inp = f.querySelector('input'), text = inp.value.trim().slice(0, 600); if (!text) return; inp.value = '';
      try { var row = (await q(sb.from('gh_eval_items').insert({ section_id: f.dataset.c, kind: f.dataset.t, body: text, by_name: prof.full_name, by_user: prof.id }).select()))[0]; if (row && !S.items.some(function (x) { return x.id === row.id; })) { S.items.push(row); S.allItems.push(row); } draw(); } catch (er) { inp.value = text; fail(er); }
    });
    document.getElementById('evcopy').addEventListener('click', async function () { try { await navigator.clipboard.writeText(minutes()); document.getElementById('evcopied').textContent = 'تم النسخ ✓'; } catch (e) { document.getElementById('evcopied').textContent = 'حدّد النص وانسخه يدويًا'; } });

    /* realtime */
    var tmr = null, ch = sb.channel('gh-eval-' + Date.now());
    ['gh_eval_sections', 'gh_eval_programs', 'gh_eval_ratings', 'gh_eval_items'].forEach(function (t) { ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, function () { clearTimeout(tmr); tmr = setTimeout(async function () { if (!document.getElementById('evlist')) return; try { await load(); draw(); } catch (e) { } }, 600); }); });
    ch.subscribe();
    evOff = function () { try { sb.removeChannel(ch); } catch (e) { } };

    /* report & exports */
    var hijriToday = function () { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) { return new Date().toLocaleDateString('ar'); } };
    var RS = '.rp{padding:34px 40px;background:#fff;color:#14231a;font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif;direction:rtl}.rh{display:flex;align-items:center;gap:18px;border-bottom:3px solid #1f7a3a;padding-bottom:16px}.rh img{width:84px;height:auto}.rh h1{font-family:Alexandria,Tahoma,sans-serif;font-size:26px;color:#145a2a;margin:0 0 4px}.rh div p{margin:0;color:#5d6d62;font-size:13px}.rk{display:flex;gap:10px;margin:16px 0}.rk div{flex:1;background:#eaf4e1;border-radius:10px;padding:8px 12px}.rk b{display:block;font-size:20px;color:#145a2a;font-family:Alexandria,Tahoma,sans-serif}.rk span{font-size:12px;color:#5d6d62}.ov{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:6px}.ov th{background:#1f7a3a;color:#fff;padding:7px 10px;text-align:right;font-weight:500}.ov td{padding:6px 10px;border-bottom:1px solid #dfe6da}.rc{padding:20px 40px 10px;background:#fff;direction:rtl;color:#14231a;font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif}.rc h2{font-family:Alexandria,Tahoma,sans-serif;font-size:19px;color:#145a2a;margin:0;display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #b9e07a;padding-bottom:6px}.rc h2 small{font:500 13px "IBM Plex Sans Arabic",Tahoma;color:#5d6d62}.rt{width:100%;border-collapse:collapse;font-size:12.5px;margin:10px 0}.rt th{background:#eaf4e1;color:#145a2a;padding:6px 8px;text-align:right;font-weight:700}.rt td{padding:6px 8px;border-bottom:1px solid #e6ece2;vertical-align:top}.rt .d{color:#5d6d62;font-size:11.5px}.pill{display:inline-block;border-radius:6px;color:#fff;padding:0 8px;font-size:12px;white-space:nowrap}.r3{display:flex;gap:10px}.r3>div{flex:1;border-radius:10px;padding:8px 10px;font-size:12.5px}.r3 h4{margin:0 0 4px;font-size:13px}.r3 ul{margin:0;padding-inline-start:16px}.r3 .e{color:#8a968d}.p{background:#eaf4e1}.p h4{color:#145a2a}.n{background:#fbece8}.n h4{color:#b23a2a}.c{background:#fbf3df}.c h4{color:#8a5a00}';
    function repParts(logo) {
      var total = 0, rated = 0, pos = 0, neg = 0;
      var ov = S.secs.map(function (c) { var s = 0, k = 0, l = plist(c.id); l.forEach(function (p) { total++; var v = pval(p.id); if (v) { s += v; k++; rated++; } }); var pc = itemsOf(c.id, 'pos').length, nc = itemsOf(c.id, 'neg').length; pos += pc; neg += nc; return '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.supervisor) + '</td><td>' + l.length + '</td><td>' + (k ? (s / k).toFixed(1) + ' / 4' : '—') + '</td><td>' + pc + '</td><td>' + nc + '</td></tr>'; }).join('');
      var head = '<div class="rp"><div class="rh"><img src="' + logo + '" alt=""><div><h1>' + (RES() ? 'تقرير تقييم برامج اللجان — النتائج النهائية' : 'تقييم ' + esc(prof.full_name) + ' لبرامج اللجان') + '</h1><p>نادي غراس — ' + esc(term ? term.name : 'الفصل الدراسي الأول 1448هـ') + ' · تاريخ التقرير: ' + hijriToday() + '</p></div></div><div class="rk"><div><b>' + total + '</b><span>برنامج</span></div><div><b>' + rated + '</b><span>تم تقييمه</span></div><div><b>' + pos + '</b><span>إيجابية</span></div><div><b>' + neg + '</b><span>سلبية</span></div></div><table class="ov"><tr><th>اللجنة</th><th>المشرف</th><th>البرامج</th><th>المتوسط</th><th>إيجابيات</th><th>سلبيات</th></tr>' + ov + '</table></div>';
      var secs = S.secs.map(function (c) {
        var l = plist(c.id), s = 0, k = 0;
        var rows = l.map(function (p, i) {
          var cell, note;
          if (RES()) { var a = agg(p.id); if (a.n) { s += a.avg; k++; } cell = a.n ? '<span class="pill" style="background:' + EV.RC[lvl(a.avg)] + '">' + a.avg.toFixed(1) + ' / 4</span><div class="d">' + a.n + ' مقيّم</div>' : '—'; note = a.notes.map(function (x) { return '<div><b>' + esc(x.by_name || '') + ':</b> ' + esc(x.note) + '</div>'; }).join(''); }
          else { var r = S.rates[p.id] || {}; if (r.value) { s += r.value; k++; } cell = r.value ? '<span class="pill" style="background:' + EV.RC[r.value] + '">' + EV.R[r.value] + '</span>' : '—'; note = esc(r.note || ''); }
          return '<tr><td>' + (i + 1) + '</td><td><b>' + esc(p.name) + '</b>' + (p.details ? '<div class="d">' + esc(p.details) + '</div>' : '') + '</td><td>' + (esc(p.when_text) || '—') + '</td><td>' + cell + '</td><td>' + note + '</td></tr>'; }).join('');
        var box = function (t, cl) { var li = itemsOf(c.id, t); return '<div class="' + cl + '"><h4>' + EV.T[t] + ' (' + li.length + ')</h4>' + (li.length ? '<ul>' + li.map(function (x) { return '<li>' + esc(x.body) + (RES() && x.by_name ? ' <span class="d">— ' + esc(x.by_name) + '</span>' : '') + '</li>'; }).join('') + '</ul>' : '<div class="e">لا يوجد</div>') + '</div>'; };
        return '<div class="rc"><h2>' + esc(c.name) + ' <small>' + esc(c.supervisor) + ' · المتوسط ' + (k ? (s / k).toFixed(1) + ' / 4' : '—') + '</small></h2><table class="rt"><tr><th style="width:24px">م</th><th>البرنامج</th><th style="width:110px">التاريخ / الأسبوع</th><th style="width:90px">التقييم</th><th>الملاحظة</th></tr>' + rows + '</table><div class="r3">' + box('pos', 'p') + box('neg', 'n') + box('rec', 'c') + '</div></div>';
      });
      return [head].concat(secs);
    }
    var loadJs = function (src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
    function download(name, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
    async function logoData() { try { var b = await (await fetch('icons/club-logo.png')).blob(); return await new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.readAsDataURL(b); }); } catch (e) { return 'icons/club-logo.png'; } }
    var FNAME = 'تقرير تقييم لجان نادي غراس 1448';
    var fname = function () { return RES() ? FNAME + ' - النتائج النهائية' : FNAME + ' - ' + prof.full_name; };
    document.getElementById('evpdf').addEventListener('click', async function () {
      var btn = this, msg = document.getElementById('evmsg'); btn.disabled = true; msg.textContent = 'جارٍ تجهيز التقرير…';
      try {
        if (!window.html2canvas) await loadJs('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
        if (!window.jspdf) await loadJs('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
        var rep = document.getElementById('evrep'), logo = await logoData();
        rep.innerHTML = '<style>' + RS + '</style>' + repParts(logo).map(function (h) { return '<div class="blk">' + h + '</div>'; }).join('');
        await document.fonts.ready;
        var pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), PW = 210, PH = 297, M = 8, FH = 10, W = PW - 2 * M, y = M;
        var footer = function () { pdf.setDrawColor(31, 122, 58); pdf.setLineWidth(.6); pdf.line(M, PH - FH, PW - M, PH - FH); };
        var newPage = function () { pdf.addPage(); footer(); y = M; };
        footer();
        var blks = rep.querySelectorAll('.blk');
        for (var i = 0; i < blks.length; i++) {
          msg.textContent = 'جارٍ تجهيز التقرير… ' + (i + 1) + ' / ' + blks.length;
          var cv = await window.html2canvas(blks[i], { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
          var h = cv.height * W / cv.width, bottom = PH - FH - 2, avail = bottom - M;
          if (h <= avail) { if (y + h > bottom) newPage(); pdf.addImage(cv.toDataURL('image/jpeg', .92), 'JPEG', M, y, W, h); y += h + 2; }
          else {
            if (y > M) newPage();
            var sliceH = Math.floor(cv.width * avail / W);
            for (var sy = 0; sy < cv.height; sy += sliceH) {
              if (sy > 0) newPage();
              var c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = Math.min(sliceH, cv.height - sy);
              var g = c2.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c2.width, c2.height); g.drawImage(cv, 0, -sy);
              var hh = c2.height * W / cv.width; pdf.addImage(c2.toDataURL('image/jpeg', .92), 'JPEG', M, y, W, hh); y += hh + 2;
            }
          }
        }
        rep.innerHTML = '';
        download(fname() + '.pdf', pdf.output('blob')); msg.textContent = 'تم التصدير ✓';
      } catch (e) { console.error(e); msg.textContent = 'تعذّر إنشاء PDF — جرّب تصدير HTML'; }
      btn.disabled = false;
    });
    document.getElementById('evhtm').addEventListener('click', async function () {
      var logo = await logoData();
      var html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + FNAME + '</title><link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;700&family=IBM+Plex+Sans+Arabic:wght@400;500;700&display=swap" rel="stylesheet"><style>body{margin:0;background:#f4f6ef}main{max-width:820px;margin:auto;background:#fff}' + RS + '.rc{break-inside:avoid}@media print{body{background:#fff}@page{size:A4;margin:10mm}}</style></head><body><main>' + repParts(logo).join('') + '</main></body></html>';
      download(fname() + '.html', new Blob([html], { type: 'text/html;charset=utf-8' })); document.getElementById('evmsg').textContent = 'تم التصدير ✓';
    });
  };


  /* ---------- attendance by QR ---------- */
  var libs = {};
  function lib(src, name) { if (window[name]) return Promise.resolve(); if (libs[src]) return libs[src]; libs[src] = new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = function () { delete libs[src]; no(new Error('تعذّر تحميل أداة الباركود، تأكد من الإنترنت')); }; document.head.appendChild(sc); }); return libs[src]; }
  function qrSvg(text) { var qr = window.qrcode(0, 'M'); qr.addData(text); qr.make(); return qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); }
  VIEWS.mycard = async function () {
    if (prof.role !== 'student') { location.hash = ''; return; }
    await lib('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js', 'qrcode');
    var fam = ''; try { var f = await q(sb.from('gh_families').select('name').eq('id', prof.family_id || -1)); fam = f[0] ? f[0].name : ''; } catch (e) { }
    page('بطاقتي', '<section class="idcard"><div class="id-h"><img src="icons/icon-192.png" alt="" width="44" height="44"><div><b>نادي غراس</b><span>بطاقة الحضور</span></div><img class="nk" src="icons/nukhba.png" alt=""></div>' +
      '<div class="id-qr" role="img" aria-label="باركود الحضور">' + qrSvg('GH:' + prof.id) + '</div>' +
      '<div class="id-b"><strong>' + esc(prof.full_name) + '</strong><div><span>اسم المستخدم</span><bdi dir="ltr">' + esc(prof.username) + '</bdi></div>' + (fam ? '<div><span>الأسرة</span><b>' + esc(fam) + '</b></div>' : '') + (prof.grade ? '<div><span>الصف</span><b>' + esc(GRADE_AR[prof.grade] || '') + '</b></div>' : '') + '</div>' +
      '<p class="id-f">اعرض البطاقة على لجنة الرصد أو لجنة النظام، يمسحونها ويتحضر حضورك مباشرة.</p></section>' +
      card('<h2>احفظ بطاقتك في جوالك</h2><p class="body">صوّر الشاشة واحفظ الصورة، عشان تفتحها حتى لو ما عندك إنترنت. البطاقة ثابتة لك طول الفصل.</p>'));
  };
  VIEWS.scan = async function () {
    if (!canScan()) { location.hash = ''; return; }
    page('التحضير بالباركود', '<section class="scan"><div class="scan-cam"><video id="scv" playsinline muted></video><div class="scan-frame" aria-hidden="true"><i></i></div><p id="scs" class="scan-st">جارٍ تشغيل الكاميرا…</p></div>' +
      '<div id="scr" class="scan-res" role="status" aria-live="polite"></div>' +
      '<div class="scan-btns"><button type="button" class="btn ghost" id="scflip">تبديل الكاميرا</button></div>' +
      '<form id="scm" class="scan-man"><label for="scu">أو اكتب اسم مستخدم الطالب</label><div><input id="scu" dir="ltr" autocapitalize="none" placeholder="gh1001"><button class="btn primary" type="submit">تحضير</button></div></form>' +
      '<section class="card"><h2>آخر من تحضّر <small id="scn"></small></h2><ul class="rows" id="scl"><li><span class="muted">ما فيه أحد للحين</span></li></ul></section></section>');
    var video = document.getElementById('scv'), st = document.getElementById('scs'), res = document.getElementById('scr'), list = [], stream = null, raf = 0, busy = false, lastCode = '', lastAt = 0, facing = 'environment', alive = true;
    var cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    var RS = { no_meeting: 'ما فيه لقاء مسجّل اليوم', not_student: 'الباركود مو لطالب في النادي', not_allowed: 'حسابك ما عنده صلاحية التحضير بالباركود', bad_code: 'الباركود غير معروف' };
    function beep(ok) { try { if (navigator.vibrate) navigator.vibrate(ok ? 80 : [60, 60, 60]); var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = ok ? 880 : 300; g.gain.value = .08; o.connect(g); g.connect(a.destination); o.start(); setTimeout(function () { o.stop(); a.close(); }, ok ? 140 : 300); } catch (e) { } }
    function show(kind, html) { res.className = 'scan-res ' + kind; res.innerHTML = html; }
    async function submit(code) {
      if (busy) return; busy = true;
      try {
        var r = await q(sb.rpc('gh_scan_attendance', { p_code: code }));
        if (r.ok || r.reason === 'already') {
          var who = '<b>' + esc(r.name) + '</b><span>' + (r.family ? 'أسرة ' + esc(r.family) + ' · ' : '') + (r.ok ? 'تحضّر: ' + ATT_AR[r.status] : 'محضّر من قبل (' + (ATT_AR[r.status] || '') + ')') + '</span>';
          show(r.ok ? 'ok' : 'warn', who); beep(r.ok);
          if (r.ok) { list.unshift({ n: r.name, s: r.status, t: new Date() }); document.getElementById('scl').innerHTML = list.slice(0, 30).map(function (x) { return '<li><div><b>' + esc(x.n) + '</b><span>' + esc(ATT_AR[x.s]) + ' · ' + x.t.toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }) + '</span></div><span class="tag ok">حاضر</span></li>'; }).join(''); document.getElementById('scn').textContent = list.length + ' طالب'; }
        } else { show('bad', '<b>' + esc(RS[r.reason] || 'تعذّر التحضير') + '</b>'); beep(false); }
      } catch (e) { show('bad', '<b>' + esc(e.message || 'تعذّر التحضير') + '</b>'); beep(false); }
      busy = false;
    }
    function tick() {
      if (!alive) return;
      if (video.readyState >= 2 && window.jsQR && !busy) {
        var w = video.videoWidth, h = video.videoHeight, sc = Math.min(1, 640 / Math.max(w, h)); cv.width = w * sc; cv.height = h * sc;
        cx.drawImage(video, 0, 0, cv.width, cv.height);
        var d = cx.getImageData(0, 0, cv.width, cv.height), c = window.jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' });
        if (c && c.data) { var now = Date.now(); if (c.data !== lastCode || now - lastAt > 4000) { lastCode = c.data; lastAt = now; submit(c.data.trim()); } }
      }
      raf = requestAnimationFrame(tick);
    }
    async function startCam() {
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 } }, audio: false });
        if (!alive) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        video.srcObject = stream; await video.play(); st.textContent = 'وجّه الكاميرا على باركود الطالب'; st.className = 'scan-st on';
      } catch (e) { st.textContent = 'ما قدرنا نشغّل الكاميرا. اسمح للموقع باستخدام الكاميرا، أو اكتب اسم المستخدم تحت.'; st.className = 'scan-st err'; }
    }
    evOff = function () { alive = false; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); };
    document.getElementById('scflip').addEventListener('click', function () { facing = facing === 'environment' ? 'user' : 'environment'; startCam(); });
    document.getElementById('scm').addEventListener('submit', function (e) { e.preventDefault(); var v = document.getElementById('scu').value.trim().toLowerCase(); if (v) { submit(v); document.getElementById('scu').value = ''; } });
    try { await lib('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', 'jsQR'); } catch (e) { st.textContent = e.message; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { st.textContent = 'المتصفح ما يدعم الكاميرا، استخدم كتابة اسم المستخدم.'; st.className = 'scan-st err'; } else startCam();
    raf = requestAnimationFrame(tick);
  };


  /* ================= v16: كل مسارات الكتيب ================= */
  function canSched() { return isAdmin() || (prof.role === 'supervisor' && prof.committee_id === 2); }
  async function weeksAll() { if (cache.weeks) return cache.weeks; cache.weeks = term ? await q(sb.from('gh_weeks').select('*').eq('term_id', term.id).order('week_no')) : []; return cache.weeks; }
  function nextWeek(ws) { var td = today(); return ws.filter(function (w) { return w.g_date && w.g_date >= td && w.kind !== 'rest'; })[0] || null; }
  function lastWeek(ws) { var td = today(), p = ws.filter(function (w) { return w.g_date && w.g_date <= td && w.kind !== 'rest'; }); return p[p.length - 1] || null; }
  function wkLabel(w) { return w ? 'الأسبوع ' + w.week_no + (w.hijri_date ? ' · ' + w.hijri_date + 'هـ' : '') + ' · ' + (KIND_AR[w.kind] || '') : ''; }
  function daysTo(d) { var a = new Date(today() + 'T00:00:00'), b = new Date(d + 'T00:00:00'); return Math.round((b - a) / 864e5); }
  function csvDl(name, lines) {
    var csv = '﻿' + lines.map(function (l) { return l.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name + '-' + today() + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function sure(b) { if (b.dataset.sure === '1') return true; b.dataset.sure = '1'; b.dataset.old = b.textContent; b.textContent = 'متأكد؟ اضغط مرة ثانية'; setTimeout(function () { if (b.isConnected) { b.dataset.sure = ''; b.textContent = b.dataset.old; } }, 3500); return false; }
  function on(sel, ev, f) { main.querySelectorAll(sel).forEach(function (el) { el.addEventListener(ev, function (e) { f(el, e); }); }); }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function steps(list, cur) { return '<ol class="flow">' + list.map(function (s, i) { return '<li class="' + (i < cur ? 'done' : i === cur ? 'now' : '') + '"><i>' + (i < cur ? '✓' : i + 1) + '</i><span>' + esc(s) + '</span></li>'; }).join('') + '</ol>'; }
  function stars(n) { var s = ''; for (var i = 1; i <= 5; i++) s += i <= n ? '★' : '☆'; return '<span class="stars" aria-label="' + n + ' من 5">' + s + '</span>'; }

  /* ---------- student home: بذرة الأسبوع + أيام الري + العد التنازلي ---------- */
  async function weekBox(sid, mine) {
    var ws = await weeksAll(), nw = nextWeek(ws), lw = lastWeek(ws), out = '';
    var vals = term ? await q(sb.from('gh_values').select('*').eq('term_id', term.id).order('id')) : [];
    var cur = nw && vals.filter(function (v) { return v.week_id === nw.id; })[0];
    if (!cur && lw) cur = vals.filter(function (v) { return v.week_id === lw.id; })[0];
    if (!cur) { var past = vals.filter(function (v) { var w = ws.filter(function (x) { return x.id === v.week_id; })[0]; return !w || w.g_date <= today(); }); cur = past[past.length - 1] || null; }
    var streak = 0; try { streak = await q(sb.rpc('gh_streak', { p: sid })); } catch (e) { }
    var cd = '';
    if (nw) { var n = daysTo(nw.g_date); cd = n <= 0 ? 'اليوم لقاء الجمعة! لا تتأخر' : n === 1 ? 'بكرة لقاء الجمعة' : 'باقي ' + num(n) + ' أيام على لقاء الجمعة'; }
    out += '<div class="wk-row"><div class="wk-tile cd"><small>اللقاء القادم</small><b>' + (cd || 'ما فيه لقاء قادم') + '</b>' + (nw ? '<span>' + esc(KIND_AR[nw.kind]) + (nw.hijri_date ? ' · <bdi>' + esc(nw.hijri_date) + '</bdi>' : '') + '</span>' : '') + '</div>' +
      '<div class="wk-tile st"><small>أيام الري</small><b>' + num(streak) + ' ' + (streak === 1 ? 'يوم' : 'أيام') + '</b><span>' + (streak ? 'سقيت بستانك ' + streak + ' يوم ورا بعض' : 'سجّل مهمة اليوم وابدأ سلسلتك') + '</span></div></div>';
    if (cur) {
      var log = (await q(sb.from('gh_value_logs').select('*').eq('value_id', cur.id).eq('student_id', sid)))[0];
      var st = log ? (log.status === 'approved' ? '<span class="tag ok">اعتُمد · +' + cur.fruits + ' ثمرة</span>' : log.status === 'rejected' ? '<span class="tag bad">لم يُعتمد</span>' : '<span class="tag wait">بانتظار اعتماد ولي الأمر</span>') : '';
      out += '<section class="card seed"><div class="seed-h"><span>بذرة الأسبوع</span><b>' + esc(cur.title) + '</b></div>' + (cur.challenge ? '<p class="body"><b>التحدي:</b> ' + esc(cur.challenge) + '</p>' : '') +
        (log ? (log.note ? '<p class="muted small">إنجازك: ' + esc(log.note) + '</p>' : '') + st : mine ? '<form id="vlf"><label for="vln">وش سويت في التحدي؟</label><input id="vln" maxlength="300" placeholder="مثال: ساعدت أبوي في ..."><button class="btn primary small" type="submit">سجّل إنجازي (+' + cur.fruits + ' ثمرة)</button></form>' : '<p class="muted small">ما سجّل إنجاز في التحدي للحين.</p>') + '</section>';
    }
    return { html: out, value: cur };
  }
  var homeOld = VIEWS.home;
  VIEWS.home = async function () {
    await homeOld();
    var pad = main.querySelector('.pad'); if (!pad) return;
    var r = await weekBox(prof.id, true); pad.insertAdjacentHTML('afterbegin', r.html);
    var f = document.getElementById('vlf');
    if (f) f.addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_value_logs').insert({ value_id: r.value.id, student_id: prof.id, note: val('vln') })); toast('تم التسجيل، بانتظار اعتماد ولي الأمر'); rain(); VIEWS.home(); } catch (x) { fail(x); } });
  };

  /* ---------- الاعتذار عن لقاء (طالب / ولي أمر) ---------- */
  var EXS = { pending: '<span class="tag wait">بانتظار الرد</span>', approved: '<span class="tag ok">مقبول</span>', rejected: '<span class="tag bad">غير مقبول</span>' };
  VIEWS.excuse = async function () {
    var ids = prof.role === 'student' ? [prof.id] : await kids();
    if (!ids.length) return page('اعتذار عن لقاء', card(empty('ما فيه طالب مربوط بحسابك')));
    var ws = (await weeksAll()).filter(function (w) { return w.kind !== 'rest' && w.g_date && daysTo(w.g_date) >= -7; });
    var names = {}; if (prof.role !== 'student') (await q(sb.from('gh_profiles').select('id,full_name').in('id', ids))).forEach(function (p) { names[p.id] = p.full_name; });
    var mine = await q(sb.from('gh_excuses').select('*').in('student_id', ids).order('created_at', { ascending: false }));
    var wk = {}; (await weeksAll()).forEach(function (w) { wk[w.id] = w; });
    page('اعتذار عن لقاء', card('<h2>اعتذار جديد</h2><p class="body">الاعتذار يوصل للجنة الرصد ولجنة النظام. إذا قُبل ينحسب الغياب «بعذر» بدل «بدون عذر».</p><form id="xf">' +
      (ids.length > 1 || prof.role !== 'student' ? '<label for="xs">الطالب</label><select id="xs">' + ids.map(function (i) { return '<option value="' + i + '">' + esc(names[i] || '') + '</option>'; }).join('') + '</select>' : '') +
      '<label for="xw">اللقاء</label><select id="xw" required>' + (ws.length ? ws.map(function (w) { return '<option value="' + w.id + '">' + esc(wkLabel(w)) + '</option>'; }).join('') : '<option value="">ما فيه لقاءات قادمة</option>') + '</select>' +
      '<label for="xr">سبب الاعتذار</label><textarea id="xr" rows="3" maxlength="500" required></textarea><button class="btn primary" type="submit">إرسال الاعتذار</button></form>') +
      card('<h2>اعتذاراتي</h2>' + (mine.length ? '<ul class="rows">' + mine.map(function (x) { return '<li><div><b>' + esc(wkLabel(wk[x.week_id])) + '</b><span>' + (names[x.student_id] ? esc(names[x.student_id]) + ' · ' : '') + esc(x.reason) + '</span></div>' + (EXS[x.status] || '') + (x.status === 'pending' && x.student_id === prof.id ? '<button class="btn small ghost" data-xd="' + x.id + '" type="button">سحب</button>' : '') + '</li>'; }).join('') + '</ul>' : empty('ما أرسلت اعتذارات'))), true);
    document.getElementById('xf').addEventListener('submit', async function (e) {
      e.preventDefault(); if (!val('xw')) return toast('ما فيه لقاء تختاره', true);
      try { await q(sb.from('gh_excuses').insert({ student_id: val('xs') || prof.id, week_id: Number(val('xw')), reason: val('xr'), status: 'pending' })); toast('وصل اعتذارك'); VIEWS.excuse(); }
      catch (x) { if (/duplicate|unique/i.test(x.message || '')) toast('فيه اعتذار مرسل لنفس اللقاء', true); else fail(x); }
    });
    on('[data-xd]', 'click', async function (b) { try { await q(sb.from('gh_excuses').delete().eq('id', Number(b.dataset.xd))); VIEWS.excuse(); } catch (x) { fail(x); } });
  };
  VIEWS.excuses = async function () {
    if (!canScan()) { location.hash = ''; return; }
    var rows = await q(sb.from('gh_excuses').select('*, gh_profiles!gh_excuses_student_id_fkey(full_name,family_id)').order('created_at', { ascending: false }).limit(200));
    var wk = {}; (await weeksAll()).forEach(function (w) { wk[w.id] = w; });
    var r = await refs(), fam = {}; r.families.forEach(function (f) { fam[f.id] = f.name; });
    var pend = rows.filter(function (x) { return x.status === 'pending'; }), done = rows.filter(function (x) { return x.status !== 'pending'; });
    function li(x, act) { var p = x.gh_profiles || {}; return '<li><div><b>' + esc(p.full_name || '') + '</b><span>' + esc(fam[p.family_id] || '') + ' · ' + esc(wkLabel(wk[x.week_id])) + '</span><span>' + esc(x.reason) + '</span></div>' + (act ? '<span class="acts"><button class="btn small primary" data-ex="' + x.id + '" data-ok="1" type="button">قبول</button><button class="btn small ghost" data-ex="' + x.id + '" data-ok="0" type="button">رفض</button></span>' : EXS[x.status]) + '</li>'; }
    page('الاعتذارات', card('<h2>بانتظار الرد (' + pend.length + ')</h2>' + (pend.length ? '<ul class="rows">' + pend.map(function (x) { return li(x, true); }).join('') + '</ul>' : empty('ما فيه اعتذارات جديدة'))) + card('<h2>السابقة</h2>' + (done.length ? '<ul class="rows">' + done.slice(0, 60).map(function (x) { return li(x, false); }).join('') + '</ul>' : empty('لا يوجد'))));
    on('[data-ex]', 'click', async function (b) { b.disabled = true; try { await q(sb.rpc('gh_decide_excuse', { p_id: Number(b.dataset.ex), p_approve: b.dataset.ok === '1' })); toast(b.dataset.ok === '1' ? 'قُبل الاعتذار وانحسب بعذر' : 'تم الرفض وانبلغ الطالب'); VIEWS.excuses(); } catch (x) { b.disabled = false; fail(x); } });
  };

  /* ---------- ولي الأمر: تقييم أسبوعي + اعتماد تحدي القيمة + تنبيه الغياب ---------- */
  VIEWS.prate = async function () {
    var ids = await kids(); if (!ids.length) return page('تقييم ابني', card(empty('ما فيه طالب مربوط بحسابك')));
    var ws = await weeksAll(), w = lastWeek(ws);
    if (!w) return page('تقييم ابني', card(empty('ما فيه لقاء مضى في هذا الفصل بعد')));
    var ps = await q(sb.from('gh_profiles').select('id,full_name').in('id', ids));
    var mine = await q(sb.from('gh_parent_ratings').select('*').in('student_id', ids).order('created_at', { ascending: false }));
    var wk = {}; ws.forEach(function (x) { wk[x.id] = x; });
    page('تقييم ابني', '<p class="sc-note">قيّم سلوك ابنك في البيت هذا الأسبوع. التقييم يشوفه مشرفو النادي فقط، ويساعدهم يتابعون ابنك صح.</p>' + ps.map(function (p) {
      var cur = mine.filter(function (m) { return m.student_id === p.id && m.week_id === w.id; })[0] || {};
      return card('<h2>' + esc(p.full_name) + '</h2><p class="muted small">' + esc(wkLabel(w)) + '</p><form class="prf" data-s="' + p.id + '"><div class="rate5" role="radiogroup" aria-label="التقييم">' + [1, 2, 3, 4, 5].map(function (n) { return '<label><input type="radio" name="r' + p.id + '" value="' + n + '"' + (cur.rating === n ? ' checked' : '') + ' required><span>' + n + '</span></label>'; }).join('') + '</div><p class="muted small">1 يحتاج متابعة · 5 ممتاز</p><label>ملاحظة (اختياري)</label><textarea rows="2" maxlength="500" name="n">' + esc(cur.note || '') + '</textarea><button class="btn primary small" type="submit">' + (cur.rating ? 'تحديث التقييم' : 'حفظ التقييم') + '</button></form>');
    }).join('') + card('<h2>تقييماتي السابقة</h2>' + (mine.length ? '<ul class="rows">' + mine.map(function (m) { var p = ps.filter(function (x) { return x.id === m.student_id; })[0]; return '<li><div><b>' + esc(p ? p.full_name : '') + '</b><span>' + esc(wkLabel(wk[m.week_id])) + (m.note ? ' · ' + esc(m.note) : '') + '</span></div>' + stars(m.rating) + '</li>'; }).join('') + '</ul>' : empty('ما قيّمت للحين'))), true);
    on('.prf', 'submit', async function (f, e) { e.preventDefault(); var r = f.querySelector('input:checked'); if (!r) return toast('اختر التقييم', true); try { await q(sb.from('gh_parent_ratings').upsert({ student_id: f.dataset.s, week_id: w.id, parent_id: prof.id, rating: Number(r.value), note: f.querySelector('textarea').value.trim() }, { onConflict: 'student_id,week_id' })); toast('شكرًا، وصل تقييمك'); VIEWS.prate(); } catch (x) { fail(x); } });
  };
  var approveOld = VIEWS.approve;
  VIEWS.approve = async function () {
    await approveOld();
    var ids = await kids(); if (!ids.length) return;
    var rows = await q(sb.from('gh_value_logs').select('id,note,student_id,gh_values(title,fruits),gh_profiles!gh_value_logs_student_id_fkey(full_name)').in('student_id', ids).eq('status', 'pending'));
    if (!rows.length) return;
    main.querySelector('.pad').insertAdjacentHTML('afterbegin', card('<h2>تحدي بذرة الأسبوع</h2><ul class="rows">' + rows.map(function (r) { return '<li><div><b>' + esc(r.gh_values ? r.gh_values.title : '') + '</b><span>' + esc(r.gh_profiles ? r.gh_profiles.full_name : '') + (r.note ? ' · ' + esc(r.note) : '') + '</span></div><span class="acts"><button class="btn small primary" data-vl="approved" data-id="' + r.id + '" type="button">اعتماد (+' + (r.gh_values ? r.gh_values.fruits : 1) + ' ثمرة)</button><button class="btn small ghost" data-vl="rejected" data-id="' + r.id + '" type="button">لم يتم</button></span></li>'; }).join('') + '</ul>', 'lime'));
    on('[data-vl]', 'click', async function (b) { b.disabled = true; try { await q(sb.from('gh_value_logs').update({ status: b.dataset.vl }).eq('id', Number(b.dataset.id))); toast(b.dataset.vl === 'approved' ? 'تم الاعتماد وأضيفت الثمرة' : 'تم'); if (b.dataset.vl === 'approved') rain(); VIEWS.approve(); } catch (x) { b.disabled = false; fail(x); } });
  };
  var kidOld = VIEWS.kid;
  VIEWS.kid = async function (idx) {
    await kidOld(idx);
    var ids = await kids(); if (!ids.length) return; var sid = ids[idx || 0], pad = main.querySelector('.pad'); if (!pad) return;
    var sum = await q(sb.rpc('gh_student_summary', { p: sid })), a = sum.attendance || {}, warn = '';
    if ((a.absent || 0) >= 2) warn = 'ابنك غاب ' + a.absent + ' لقاءات بدون عذر. عند 3 غيابات ما يحق له المبيت ولا الرحلة الختامية.';
    else if ((a.excused || 0) >= 5) warn = 'ابنك غاب ' + a.excused + ' لقاءات بعذر. عند 6 غيابات بعذر ما يحق له المبيت ولا الرحلة.';
    var r = await weekBox(sid, false);
    pad.insertAdjacentHTML('afterbegin', (warn ? '<section class="card alert"><b>تنبيه الغياب</b><p>' + esc(warn) + '</p><a class="btn small ghost" href="#excuse">إرسال اعتذار عن لقاء</a></section>' : '') + r.html);
  };

  /* ---------- البرامج والمسابقات ---------- */
  var PST = { draft: ['مسودة', 'wait'], open: ['التسجيل مفتوح', 'ok'], closed: ['التسجيل مغلق', ''], published: ['النتائج معلنة', 'ok'] };
  var CT = { individual: 'فردي', group: 'مجموعات', family: 'بالأسر' };
  var RR = { closed: 'التسجيل مغلق', already: 'أنت مسجّل من قبل', full: 'اكتملت المقاعد', bad_code: 'كود المجموعة غير صحيح', group_full: 'المجموعة مكتملة' };
  function canAddProg() { return isAdmin() || (prof.role === 'supervisor' && prof.committee_id); }
  VIEWS.progs = async function (focus) {
    var list = await q(sb.rpc('gh_programs_list')), stu = prof.role === 'student';
    var head = canAddProg() ? '<div class="tools"><button class="btn primary small" id="pnew" type="button">+ إضافة مسابقة أو برنامج</button></div><div id="pform"></div>' : '';
    var body = list.length ? list.map(function (p) {
      var s = PST[p.status] || ['', ''], acts = '';
      if (stu) {
        if (p.mine) acts = '<span class="tag ok">مسجّل</span>' + (p.my_group ? '<div class="grp"><b>مجموعة ' + esc(p.my_group.name) + '</b><span>كود الانضمام: <bdi dir="ltr" class="code">' + esc(p.my_group.code) + '</bdi> — أرسله لأصحابك</span><span>' + esc((p.my_group.members || []).join('، ')) + '</span></div>' : '') + (p.status === 'open' ? '<button class="btn small ghost" data-unreg="' + p.id + '" type="button">إلغاء التسجيل</button>' : '');
        else if (p.status === 'open') acts = p.comp_type === 'group' ? '<form class="gform" data-p="' + p.id + '"><div class="two"><div><label>أنشئ مجموعة</label><input name="g" maxlength="40" placeholder="اسم المجموعة"><button class="btn small primary" data-m="create" type="submit">إنشاء</button></div><div><label>أو انضم بكود</label><input name="c" dir="ltr" maxlength="8" placeholder="AB12C"><button class="btn small ghost" data-m="join" type="submit">انضمام</button></div></div><p class="muted small">المجموعة من ' + (p.min_group || 2) + ' إلى ' + (p.max_group || 10) + ' طلاب</p></form>' : '<button class="btn small primary" data-reg="' + p.id + '" type="button">سجّل الآن</button>';
      }
      if (p.status === 'published') acts += '<button class="btn small ghost" data-res="' + p.id + '" type="button">النتائج</button>';
      if (p.can_manage) acts += '<button class="btn small" data-man="' + p.id + '" type="button">إدارة</button>';
      return '<section class="card prog' + (focus === p.id ? ' lime' : '') + '" id="pg' + p.id + '"><div class="prog-h"><span class="tag">' + (p.kind === 'competition' ? 'مسابقة' : 'برنامج') + ' · ' + esc(CT[p.comp_type] || '') + '</span><span class="tag ' + s[1] + '">' + s[0] + '</span></div><h2>' + esc(p.title) + '</h2>' +
        '<p class="muted small">' + esc(p.committee || '') + (p.event_date ? ' · ' + esc(p.event_date) : '') + (p.closes_at ? ' · يقفل التسجيل ' + esc(when(p.closes_at)) : '') + '</p>' + (p.description ? '<p class="body">' + esc(p.description) + '</p>' : '') +
        '<p class="muted small">المسجلين: ' + num(p.count) + (p.seats ? ' من ' + num(p.seats) : '') + (p.points ? ' · المشاركة +' + p.points + ' قطرة' : '') + '</p>' + (p.results_note && p.status === 'published' ? '<p class="body"><b>' + esc(p.results_note) + '</b></p>' : '') + '<div class="acts wrap">' + acts + '</div><div class="pres"></div></section>';
    }).join('') : card(empty(stu ? 'ما فيه مسابقات مفتوحة حاليًا' : 'ما فيه برامج أو مسابقات مضافة'));
    page('المسابقات والبرامج', head + body);
    if (focus) { var el = document.getElementById('pg' + focus); if (el) el.scrollIntoView({ block: 'center' }); }
    var pn = document.getElementById('pnew'); if (pn) pn.addEventListener('click', function () { progForm(null); });
    on('[data-reg]', 'click', async function (b) { b.disabled = true; try { var r = await q(sb.rpc('gh_register', { p_prog: Number(b.dataset.reg) })); if (r.ok) { toast('تم تسجيلك'); rain(); } else toast(RR[r.reason] || 'تعذّر التسجيل', true); VIEWS.progs(Number(b.dataset.reg)); } catch (x) { b.disabled = false; fail(x); } });
    on('.gform', 'submit', async function (f, e) {
      e.preventDefault(); var m = (e.submitter && e.submitter.dataset.m) || 'create', pid = Number(f.dataset.p);
      if (m === 'join' && !f.c.value.trim()) return toast('اكتب كود المجموعة', true);
      try { var r = await q(sb.rpc('gh_register', { p_prog: pid, p_mode: m, p_group_name: f.g.value.trim() || null, p_code: f.c.value.trim() || null })); if (r.ok) { toast(m === 'create' ? 'أنشئت مجموعتك، الكود: ' + r.code : 'انضممت للمجموعة'); rain(); } else toast(RR[r.reason] || 'تعذّر التسجيل', true); VIEWS.progs(pid); } catch (x) { fail(x); }
    });
    on('[data-unreg]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.rpc('gh_unregister', { p_prog: Number(b.dataset.unreg) })); toast('ألغي تسجيلك'); VIEWS.progs(); } catch (x) { fail(x); } });
    on('[data-res]', 'click', async function (b) { var box = b.closest('.prog').querySelector('.pres'); try { box.innerHTML = resultsHtml(await q(sb.rpc('gh_program_results', { p_prog: Number(b.dataset.res) }))); } catch (x) { fail(x); } });
    on('[data-man]', 'click', function (b) { progManage(Number(b.dataset.man)).catch(fail); });
  };
  function resultsHtml(rs) {
    if (!rs.length) return empty('ما فيه نتائج مرصودة');
    return '<ul class="rows">' + rs.map(function (r, i) { return '<li><span class="rk r' + (i + 1) + '">' + (i + 1) + '</span><div><b>' + esc(r.name) + '</b><span>' + num(r.judges) + ' مقيّم</span></div><strong>' + num(r.total) + '</strong></li>'; }).join('') + '</ul>';
  }
  async function progForm(p) {
    var r = await refs(), box = document.getElementById('pform') || main.querySelector('.pad');
    var coms = isAdmin() ? r.committees : r.committees.filter(function (c) { return c.id === prof.committee_id; });
    p = p || { kind: 'competition', comp_type: 'individual', page_type: 'criteria', committee_id: prof.committee_id, status: 'draft', points: 0, min_group: 2, max_group: 10 };
    function o(v, t, c) { return '<option value="' + v + '"' + (String(c) === String(v) ? ' selected' : '') + '>' + t + '</option>'; }
    var cl = p.closes_at ? new Date(new Date(p.closes_at).getTime() + 3 * 36e5).toISOString().slice(0, 16) : '';
    box.innerHTML = card('<h2>' + (p.id ? 'تعديل' : 'إضافة') + '</h2><form id="pf"><label for="pt">العنوان</label><input id="pt" required maxlength="100" value="' + esc(p.title || '') + '">' +
      '<div class="two"><div><label for="pk">النوع</label><select id="pk">' + o('competition', 'مسابقة', p.kind) + o('program', 'برنامج', p.kind) + '</select></div><div><label for="pc">طريقة المشاركة</label><select id="pc">' + o('individual', 'فردي', p.comp_type) + o('group', 'مجموعات (2-10)', p.comp_type) + o('family', 'بالأسر', p.comp_type) + '</select></div></div>' +
      '<div class="two"><div><label for="pcm">اللجنة</label><select id="pcm">' + coms.map(function (c) { return o(c.id, esc(c.name), p.committee_id); }).join('') + '</select></div><div><label for="ppt">طريقة التقييم</label><select id="ppt">' + o('criteria', 'معايير ومقيّمين', p.page_type) + o('results', 'نتائج مباشرة', p.page_type) + '</select></div></div>' +
      '<label for="pd">الوصف والشروط</label><textarea id="pd" rows="3">' + esc(p.description || '') + '</textarea>' +
      '<div class="two"><div><label for="pe">موعد المسابقة</label><input id="pe" value="' + esc(p.event_date || '') + '" placeholder="الجمعة 1448/07/02"></div><div><label for="pcl">آخر موعد للتسجيل</label><input id="pcl" type="datetime-local" value="' + cl + '"></div></div>' +
      '<div class="two"><div><label for="ps">عدد المقاعد (اختياري)</label><input id="ps" type="number" min="1" value="' + esc(p.seats || '') + '"></div><div><label for="pp">قطرات المشاركة</label><input id="pp" type="number" min="0" max="500" value="' + esc(p.points || 0) + '"></div></div>' +
      '<div class="two"><div><label for="pmin">أقل عدد بالمجموعة</label><input id="pmin" type="number" min="2" max="10" value="' + esc(p.min_group || 2) + '"></div><div><label for="pmax">أكثر عدد بالمجموعة</label><input id="pmax" type="number" min="2" max="10" value="' + esc(p.max_group || 10) + '"></div></div>' +
      (p.id ? '' : '<label class="check"><input type="checkbox" id="popen"> افتح التسجيل للطلاب مباشرة</label>') + '<button class="btn primary" type="submit">حفظ</button> <button class="btn ghost" type="button" id="pcan">إلغاء</button></form>');
    box.scrollIntoView({ block: 'start' });
    document.getElementById('pcan').addEventListener('click', function () { box.innerHTML = ''; if (p.id) progManage(p.id).catch(fail); });
    document.getElementById('pf').addEventListener('submit', async function (e) {
      e.preventDefault();
      var d = { title: val('pt'), kind: val('pk'), comp_type: val('pc'), committee_id: Number(val('pcm')) || null, page_type: val('ppt'), description: val('pd') || null, event_date: val('pe') || null, closes_at: val('pcl') ? new Date(val('pcl')).toISOString() : null, seats: Number(val('ps')) || null, points: Number(val('pp')) || 0, min_group: Number(val('pmin')) || 2, max_group: Number(val('pmax')) || 10 };
      try {
        if (p.id) { await q(sb.from('gh_programs').update(d).eq('id', p.id)); toast('تم الحفظ'); progManage(p.id); }
        else { d.term_id = term.id; d.created_by = prof.id; d.status = document.getElementById('popen').checked ? 'open' : 'draft'; var n = (await q(sb.from('gh_programs').insert(d).select('id')))[0]; toast(d.status === 'open' ? 'أضيفت وفُتح التسجيل، وانبلغ الطلاب' : 'أضيفت كمسودة'); progManage(n.id); }
      } catch (x) { fail(x); }
    });
  }
  async function progManage(id) {
    var p = (await q(sb.from('gh_programs').select('*').eq('id', id)))[0]; if (!p) return VIEWS.progs();
    var res = await Promise.all([
      q(sb.from('gh_registrations').select('student_id,group_id,created_at,gh_profiles(full_name,username,family_id)').eq('program_id', id).order('created_at')),
      q(sb.from('gh_groups').select('id,name,code').eq('program_id', id)),
      q(sb.from('gh_eval_criteria').select('*').eq('program_id', id).order('sort')),
      q(sb.from('gh_judges').select('judge_id').eq('program_id', id)),
      q(sb.from('gh_profiles').select('id,full_name,role').in('role', ['judge', 'supervisor', 'director', 'admin']).eq('status', 'active').order('full_name')),
      q(sb.rpc('gh_program_results', { p_prog: id })), refs(), q(sb.rpc('gh_program_state', { p_prog: id }))
    ]);
    var regs = res[0], groups = res[1], crit = res[2], js = res[3].map(function (x) { return x.judge_id; }), staff = res[4], results = res[5], r = res[6], st = res[7];
    var gname = {}; groups.forEach(function (g) { gname[g.id] = g.name; }); var fam = {}; r.families.forEach(function (f) { fam[f.id] = f.name; });
    var step = st === 'draft' ? 0 : st === 'open' ? 1 : st === 'closed' ? (results.length ? 3 : 2) : 4;
    var btns = { draft: '<button class="btn primary small" data-st="open" type="button">فتح التسجيل للطلاب</button>', open: '<button class="btn small" data-st="closed" type="button">إغلاق التسجيل</button>', closed: '<button class="btn small ghost" data-st="open" type="button">إعادة فتح التسجيل</button><button class="btn primary small" data-st="published" type="button">إعلان النتائج</button>', published: '<button class="btn small ghost" data-st="closed" type="button">إخفاء النتائج</button>' }[st] || '';
    page(p.title, steps(['إنشاء', 'التسجيل مفتوح', 'التحكيم', 'النتائج جاهزة', 'إعلان النتائج'], step) +
      card('<div class="prog-h"><span class="tag">' + esc(CT[p.comp_type]) + '</span><span class="tag ' + (PST[st] || ['', ''])[1] + '">' + (PST[st] || [''])[0] + '</span></div><p class="muted small">المسجلين ' + num(regs.length) + (p.seats ? ' من ' + num(p.seats) : '') + (p.closes_at ? ' · يقفل ' + esc(when(p.closes_at)) : '') + '</p><div class="acts wrap">' + btns + '<button class="btn small ghost" id="pedit" type="button">تعديل البيانات</button><button class="btn small ghost" id="pback" type="button">رجوع للقائمة</button>' + (isAdmin() ? '<button class="btn small ghost danger" id="pdel" type="button">حذف</button>' : '') + '</div><div id="pform"></div>') +
      card('<h2>المسجلين (' + regs.length + ')</h2>' + (regs.length ? '<div class="tbl"><table><thead><tr><th>الطالب</th><th>الأسرة</th>' + (p.comp_type === 'group' ? '<th>المجموعة</th>' : '') + '<th></th></tr></thead><tbody>' + regs.map(function (x) { var pf = x.gh_profiles || {}; return '<tr><td>' + esc(pf.full_name) + '</td><td>' + esc(fam[pf.family_id] || '') + '</td>' + (p.comp_type === 'group' ? '<td>' + esc(gname[x.group_id] || '') + '</td>' : '') + '<td><button class="btn small ghost" data-rmreg="' + x.student_id + '" type="button">حذف</button></td></tr>'; }).join('') + '</tbody></table></div><button class="btn small" id="pcsv" type="button">تصدير Excel</button>' : empty('ما سجّل أحد للحين'))) +
      (p.page_type === 'criteria' ? card('<h2>معايير التقييم</h2>' + (crit.length ? '<ul class="rows">' + crit.map(function (c) { return '<li><div><b>' + esc(c.title) + '</b><span>من ' + c.weight + '</span></div><button class="btn small ghost" data-rmc="' + c.id + '" type="button">حذف</button></li>'; }).join('') + '</ul>' : empty('أضف معيارًا واحدًا على الأقل')) + '<form id="cf2" class="inline"><input id="ct" placeholder="مثال: الإلقاء" required maxlength="60"><input id="cw" type="number" min="1" max="100" value="10" aria-label="الدرجة"><button class="btn small primary" type="submit">إضافة</button></form>') +
        card('<h2>المقيّمين</h2><p class="muted small">المقيّم يدخل من حسابه ويرصد الدرجات. نتيجة كل متسابق = متوسط المقيّمين.</p><div class="picks">' + staff.map(function (s) { return '<label class="check"><input type="checkbox" data-j="' + s.id + '"' + (js.indexOf(s.id) >= 0 ? ' checked' : '') + '> ' + esc(s.full_name) + ' <small class="muted">' + esc(ROLE_AR[s.role]) + '</small></label>'; }).join('') + '</div>') : '') +
      card('<h2>رصد النتائج</h2><p class="muted small">' + (p.page_type === 'criteria' ? 'تقدر ترصد بنفسك كمقيّم، أو تنتظر المقيّمين.' : 'ارصد درجة كل متسابق مباشرة.') + '</p><button class="btn primary small" id="pscore" type="button">فتح صفحة الرصد</button><h3>النتائج الحالية</h3>' + resultsHtml(results) +
        '<label for="prn">ملاحظة النتائج (تظهر للطلاب)</label><input id="prn" maxlength="200" value="' + esc(p.results_note || '') + '" placeholder="مثال: الفائز الأول يُكرّم في اللقاء الختامي"><button class="btn small" id="prns" type="button">حفظ الملاحظة</button>' +
        (p.points ? '<hr><p class="body">قطرات المشاركة: +' + p.points + ' لكل مسجّل.</p>' + (p.points_given ? '<span class="tag ok">رُصدت قطرات المشاركة</span>' : '<button class="btn small primary" id="paward" type="button">رصد قطرات المشاركة للمسجلين (' + regs.length + ')</button>') : '')));
    function set(d, msg) { return q(sb.from('gh_programs').update(d).eq('id', id)).then(function () { toast(msg || 'تم'); progManage(id); }).catch(fail); }
    on('[data-st]', 'click', function (b) { var s = b.dataset.st, d = { status: s }; if (s === 'open' && p.closes_at && new Date(p.closes_at) < new Date()) d.closes_at = null; set(d, { open: 'فُتح التسجيل وانبلغ الطلاب', closed: 'أُغلق التسجيل', published: 'أُعلنت النتائج وانبلغ المشاركين' }[s]); });
    document.getElementById('pedit').addEventListener('click', function () { progForm(p).catch(fail); });
    document.getElementById('pback').addEventListener('click', function () { VIEWS.progs(id).catch(fail); });
    var del = document.getElementById('pdel'); if (del) del.addEventListener('click', async function () { if (!sure(del)) return; try { await q(sb.from('gh_programs').delete().eq('id', id)); toast('حُذف'); VIEWS.progs(); } catch (x) { fail(x); } });
    on('[data-rmreg]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_registrations').delete().eq('program_id', id).eq('student_id', b.dataset.rmreg)); await q(sb.from('gh_group_members').delete().eq('student_id', b.dataset.rmreg).in('group_id', groups.map(function (g) { return g.id; }).concat([-1]))); progManage(id); } catch (x) { fail(x); } });
    var cs = document.getElementById('pcsv'); if (cs) cs.addEventListener('click', function () { csvDl('مسجلين-' + p.title, [['الطالب', 'اسم المستخدم', 'الأسرة', 'المجموعة', 'وقت التسجيل']].concat(regs.map(function (x) { var pf = x.gh_profiles || {}; return [pf.full_name, pf.username, fam[pf.family_id] || '', gname[x.group_id] || '', new Date(x.created_at).toLocaleString('en-GB')]; }))); });
    var cf = document.getElementById('cf2'); if (cf) cf.addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_eval_criteria').insert({ program_id: id, title: val('ct'), weight: Number(val('cw')) || 10, sort: crit.length + 1 })); progManage(id); } catch (x) { fail(x); } });
    on('[data-rmc]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_eval_criteria').delete().eq('id', Number(b.dataset.rmc))); progManage(id); } catch (x) { fail(x); } });
    on('[data-j]', 'change', async function (c) { try { if (c.checked) await q(sb.from('gh_judges').insert({ program_id: id, judge_id: c.dataset.j })); else await q(sb.from('gh_judges').delete().eq('program_id', id).eq('judge_id', c.dataset.j)); toast(c.checked ? 'أضيف المقيّم' : 'أزيل المقيّم'); } catch (x) { c.checked = !c.checked; fail(x); } });
    document.getElementById('pscore').addEventListener('click', function () { scoreProgram(p, function () { progManage(id); }).catch(fail); });
    document.getElementById('prns').addEventListener('click', function () { set({ results_note: val('prn') || null }, 'تم الحفظ'); });
    var aw = document.getElementById('paward'); if (aw) aw.addEventListener('click', async function () { if (!sure(aw)) return; try { var n = await q(sb.rpc('gh_program_award', { p_prog: id })); toast('رُصدت لـ ' + n + ' طالب'); progManage(id); } catch (x) { fail(x); } });
  }
  async function scoreProgram(p, back) {
    var targets = await q(sb.rpc('gh_judge_targets', { p_prog: p.id }));
    var crit = await q(sb.from('gh_eval_criteria').select('*').eq('program_id', p.id).order('sort'));
    if (p.page_type !== 'criteria' || !crit.length) crit = [{ id: null, title: 'الدرجة', weight: 100 }];
    var mine = await q(sb.from('gh_scores').select('*').eq('program_id', p.id).eq('judge_id', prof.id));
    var col = { student: 'target_student', group: 'target_group', family: 'target_family' };
    function key(t, c) { return t.type + ':' + t.id + ':' + (c || ''); }
    var had = {}; mine.forEach(function (s) { had[s.target_type + ':' + (s[col[s.target_type]]) + ':' + (s.criterion_id || '')] = s.score; });
    page('رصد: ' + p.title, (targets.length ? targets.map(function (t) {
      return '<section class="card sc-t"><h2>' + esc(t.name) + '</h2>' + (t.sub ? '<p class="muted small">' + esc(t.sub) + '</p>' : '') + '<div class="crit">' + crit.map(function (c) { var k = key(t, c.id); return '<label><span>' + esc(c.title) + ' <small>(من ' + c.weight + ')</small></span><input type="number" inputmode="numeric" min="0" max="' + c.weight + '" data-k="' + k + '" data-t="' + t.type + '" data-id="' + t.id + '" data-c="' + (c.id || '') + '" value="' + (had[k] != null ? had[k] : '') + '"></label>'; }).join('') + '</div></section>';
    }).join('') + '<div class="sticky-save"><button class="btn primary" id="ssave" type="button">حفظ الدرجات</button>' + (back ? '<button class="btn ghost" id="sback" type="button">رجوع</button>' : '') + '</div>' : card(empty('ما فيه مشاركين للحين'))));
    var sbk = document.getElementById('sback'); if (sbk) sbk.addEventListener('click', back);
    var sv = document.getElementById('ssave'); if (!sv) return;
    sv.addEventListener('click', async function () {
      var rows = []; var bad = false;
      main.querySelectorAll('[data-k]').forEach(function (i) { if (i.value === '') return; var v = Number(i.value); if (v < 0 || v > Number(i.max)) { bad = true; i.classList.add('bad'); return; } var r = { program_id: p.id, judge_id: prof.id, criterion_id: i.dataset.c ? Number(i.dataset.c) : null, target_type: i.dataset.t, target_student: null, target_group: null, target_family: null, score: v }; r[col[i.dataset.t]] = i.dataset.t === 'student' ? i.dataset.id : Number(i.dataset.id); rows.push(r); });
      if (bad) return toast('فيه درجة أعلى من الحد', true);
      if (!rows.length) return toast('ما رصدت أي درجة', true);
      sv.disabled = true;
      try { await q(sb.from('gh_scores').upsert(rows, { onConflict: 'program_id,judge_id,criterion_id,target_type,target_student,target_group,target_family' })); toast('حُفظت ' + rows.length + ' درجة'); } catch (x) { fail(x); }
      sv.disabled = false;
    });
  }
  VIEWS.judge = async function () {
    var mine = await q(sb.from('gh_judges').select('program_id,gh_programs(*)').eq('judge_id', prof.id));
    var ps = mine.map(function (m) { return m.gh_programs; }).filter(Boolean);
    page('التقييم', ps.length ? ps.map(function (p) { return card('<span class="tag">' + esc(CT[p.comp_type] || '') + '</span><h2>' + esc(p.title) + '</h2>' + (p.event_date ? '<p class="muted small">' + esc(p.event_date) + '</p>' : '') + '<button class="btn primary small" data-sp="' + p.id + '" type="button">رصد الدرجات</button>'); }).join('') : card(empty('ما فيه مسابقات مسندة لك للتقييم')));
    on('[data-sp]', 'click', function (b) { var p = ps.filter(function (x) { return x.id === Number(b.dataset.sp); })[0]; scoreProgram(p, function () { VIEWS.judge(); }).catch(fail); });
  };

  /* ---------- الرحلات والمبيت: إنشاء ← ترشيح ← اعتماد المدير ← موافقة ولي الأمر ← القائمة النهائية ---------- */
  var TST = { draft: 'مسودة', open: 'مسودة', nominating: 'الترشيح', consents: 'موافقات أولياء الأمور', approved: 'معتمدة', closed: 'مغلقة' };
  var TSTEP = { draft: 0, open: 0, nominating: 1, consents: 2, approved: 3, closed: 4 };
  var CS = { waiting: '<span class="tag wait">بانتظار ولي الأمر</span>', approved: '<span class="tag ok">وافق ولي الأمر</span>', declined: '<span class="tag bad">اعتذر</span>' };
  VIEWS.trips = async function () {
    if (!isAdmin()) { location.hash = ''; return; }
    var trips = term ? await q(sb.from('gh_trips').select('*').eq('term_id', term.id).order('id')) : [];
    var cnt = await q(sb.from('gh_trip_consents').select('trip_id,status,club_confirmed'));
    page('الرحلات والترشيح', '<p class="sc-note">المسار: تنشئ الرحلة ← النظام يطلع المرشحين حسب الشروط ← تعتمد الأسماء ← يوصل لأولياء الأمور ويوافقون ← تعتمد القائمة النهائية.</p><div class="tools"><button class="btn primary small" id="tnew" type="button">+ رحلة أو مبيت جديد</button></div><div id="tform"></div>' +
      (trips.length ? trips.map(function (t) {
        var c = cnt.filter(function (x) { return x.trip_id === t.id; }), ap = c.filter(function (x) { return x.status === 'approved'; }).length, fi = c.filter(function (x) { return x.club_confirmed; }).length;
        return card('<div class="prog-h"><span class="tag">' + esc(TST[t.status]) + '</span>' + (t.hijri_date ? '<span class="muted small">' + esc(t.hijri_date) + 'هـ</span>' : '') + '</div><h2>' + esc(t.title) + '</h2>' + steps(['إنشاء', 'الترشيح', 'موافقات الأهالي', 'معتمدة'], TSTEP[t.status]) + '<p class="muted small">مرشحين ' + num(c.length) + ' · موافقات ' + num(ap) + ' · القائمة النهائية ' + num(fi) + '</p><button class="btn small primary" data-trip="' + t.id + '" type="button">إدارة</button>');
      }).join('') : card(empty('ما فيه رحلات مضافة'))));
    document.getElementById('tnew').addEventListener('click', function () { tripForm(null).catch(fail); });
    on('[data-trip]', 'click', function (b) { tripManage(Number(b.dataset.trip)).catch(fail); });
  };
  async function tripForm(t) {
    var phases = term ? await q(sb.from('gh_phases').select('*').eq('term_id', term.id).order('starts_on')) : [];
    t = t || { min_pct: 40, max_absent: 3, max_excused: 6, permissions: ['الإذن بالمشاركة والمبيت', 'الإذن بالتصوير ضمن تغطية النادي', 'الإذن بالإسعافات الأولية عند الحاجة'] };
    var box = document.getElementById('tform') || main.querySelector('.pad');
    var dl = t.consent_deadline ? new Date(new Date(t.consent_deadline).getTime() + 3 * 36e5).toISOString().slice(0, 16) : '';
    box.innerHTML = card('<h2>' + (t.id ? 'تعديل بيانات الرحلة' : 'رحلة جديدة') + '</h2><form id="trf"><label for="t1">العنوان</label><input id="t1" required value="' + esc(t.title || '') + '">' +
      '<div class="two"><div><label for="t2">التاريخ الهجري</label><input id="t2" dir="ltr" placeholder="1448/07/30" value="' + esc(t.hijri_date || '') + '"></div><div><label for="t3">التاريخ الميلادي</label><input id="t3" type="date" value="' + esc(t.g_date || '') + '"></div></div>' +
      '<label for="t4">التفاصيل</label><textarea id="t4" rows="2">' + esc(t.details || '') + '</textarea>' +
      '<label for="t5">الدوحة المعتمدة في احتساب الدرجات</label><select id="t5"><option value="">حسب تاريخ الرحلة</option>' + phases.map(function (p) { return '<option value="' + p.id + '"' + (t.phase_id === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<div class="two"><div><label for="t6">الحد الأدنى من درجات الدوحة %</label><input id="t6" type="number" min="0" max="100" value="' + esc(t.min_pct) + '"></div><div><label for="t7">عدد المقاعد (اختياري)</label><input id="t7" type="number" min="1" value="' + esc(t.seats || '') + '"></div></div>' +
      '<div class="two"><div><label for="t8">يُستبعد عند غياب بدون عذر</label><input id="t8" type="number" min="1" value="' + esc(t.max_absent) + '"></div><div><label for="t9">يُستبعد عند غياب بعذر</label><input id="t9" type="number" min="1" value="' + esc(t.max_excused) + '"></div></div>' +
      '<div class="two"><div><label for="t10">مكان التجمع</label><input id="t10" value="' + esc(t.meeting_point || '') + '"></div><div><label for="t11">وقت العودة</label><input id="t11" value="' + esc(t.return_time || '') + '"></div></div>' +
      '<div class="two"><div><label for="t12">التكلفة</label><input id="t12" value="' + esc(t.cost || '') + '" placeholder="مجانًا"></div><div><label for="t13">آخر موعد لموافقة ولي الأمر</label><input id="t13" type="datetime-local" value="' + dl + '"></div></div>' +
      '<label for="t14">الأذونات المطلوبة من ولي الأمر (كل إذن في سطر)</label><textarea id="t14" rows="3">' + esc((t.permissions || []).join('\n')) + '</textarea>' +
      '<label for="t15">ملاحظات لولي الأمر</label><textarea id="t15" rows="2">' + esc(t.notes || '') + '</textarea><button class="btn primary" type="submit">حفظ</button> <button class="btn ghost" id="tcan" type="button">إلغاء</button></form>');
    box.scrollIntoView({ block: 'start' });
    document.getElementById('tcan').addEventListener('click', function () { box.innerHTML = ''; });
    document.getElementById('trf').addEventListener('submit', async function (e) {
      e.preventDefault();
      var d = { title: val('t1'), hijri_date: val('t2') || null, g_date: val('t3') || null, details: val('t4'), phase_id: Number(val('t5')) || null, min_pct: Number(val('t6')) || 0, seats: Number(val('t7')) || null, max_absent: Number(val('t8')) || 3, max_excused: Number(val('t9')) || 6, meeting_point: val('t10'), return_time: val('t11'), cost: val('t12'), consent_deadline: val('t13') ? new Date(val('t13')).toISOString() : null, permissions: val('t14').split('\n').map(function (s) { return s.trim(); }).filter(Boolean), notes: val('t15') };
      try { if (t.id) { await q(sb.from('gh_trips').update(d).eq('id', t.id)); toast('تم الحفظ'); tripManage(t.id); } else { d.term_id = term.id; d.status = 'nominating'; var n = (await q(sb.from('gh_trips').insert(d).select('id')))[0]; toast('أنشئت الرحلة، الحين اختر المرشحين'); tripManage(n.id); } } catch (x) { fail(x); }
    });
  }
  async function tripManage(id) {
    var t = (await q(sb.from('gh_trips').select('*').eq('id', id)))[0]; if (!t) return VIEWS.trips();
    var c = await q(sb.rpc('gh_trip_candidates', { p_trip: id })), rows = c.rows || [];
    var nom = rows.filter(function (r) { return r.nominated; }), ap = nom.filter(function (r) { return r.consent === 'approved'; });
    var head = steps(['إنشاء', 'الترشيح', 'موافقات الأهالي', 'معتمدة'], TSTEP[t.status]) +
      card('<h2>' + esc(t.title) + '</h2><p class="muted small">' + esc(t.hijri_date || '') + (t.details ? ' · ' + esc(t.details) : '') + '</p><p class="body">الشروط: ' + num(t.min_pct) + '% من أعلى درجة في ' + esc(c.phase || 'الفصل') + ' (أعلى درجة ' + num(c.top) + ')، وأقل من ' + num(t.max_absent) + ' غياب بدون عذر، وأقل من ' + num(t.max_excused) + ' غياب بعذر.</p><div class="acts wrap"><button class="btn small ghost" id="tedit" type="button">تعديل البيانات</button><button class="btn small ghost" id="tback" type="button">كل الرحلات</button>' + (t.status !== 'closed' ? '<button class="btn small ghost" id="tclose" type="button">إغلاق الرحلة</button>' : '<button class="btn small ghost" data-tst="nominating" type="button">إعادة فتح</button>') + '<button class="btn small ghost danger" id="tdel" type="button">حذف</button></div><div id="tform"></div>');
    var body = '';
    if (t.status === 'nominating' || t.status === 'consents' || t.status === 'draft' || t.status === 'open') {
      var el = rows.filter(function (r) { return r.eligible; }).length;
      body += card('<h2>1. اعتماد المرشحين</h2><p class="body">المؤهلين حسب الشروط: <b>' + num(el) + '</b> من ' + num(rows.length) + '. المؤهل محدد تلقائيًا، وتقدر تعدّل.</p><div class="tools"><button class="btn small ghost" id="cel" type="button">تحديد المؤهلين فقط</button><button class="btn small ghost" id="cnone" type="button">إلغاء التحديد</button></div><div class="tbl"><table><thead><tr><th></th><th>الطالب</th><th>الأسرة</th><th>الدرجات</th><th>%</th><th>غياب</th><th>بعذر</th><th>الحالة</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr class="' + (r.eligible ? '' : 'off') + '"><td><input type="checkbox" data-nom="' + r.id + '"' + (r.nominated || (!nom.length && r.eligible) ? ' checked' : '') + (r.nominated && r.consent !== 'waiting' ? ' disabled' : '') + ' aria-label="ترشيح ' + esc(r.name) + '"></td><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.family || '') + '</td><td>' + num(r.points) + '</td><td>' + num(r.pct) + '%</td><td class="' + (r.absent >= t.max_absent ? 'neg' : '') + '">' + num(r.absent) + '</td><td class="' + (r.excused >= t.max_excused ? 'neg' : '') + '">' + num(r.excused) + '</td><td>' + (r.nominated ? (CS[r.consent] || '') : r.eligible ? '<span class="tag ok">مؤهل</span>' : '<span class="tag bad">' + esc(r.reason) + '</span>') + '</td></tr>'; }).join('') +
        '</tbody></table></div><button class="btn primary" id="tnom" type="button">اعتماد الأسماء وإرسالها لأولياء الأمور</button><p class="muted small">يوصل إشعار للطالب ولولي أمره، ويقدر ولي الأمر يوافق من حسابه.</p>');
    }
    if (nom.length) {
      body += card('<h2>2. موافقات أولياء الأمور</h2><div class="stats"><div><b>' + num(nom.length) + '</b><span>مرشح</span></div><div><b>' + num(ap.length) + '</b><span>وافق</span></div><div><b>' + num(nom.filter(function (r) { return r.consent === 'declined'; }).length) + '</b><span>اعتذر</span></div><div><b>' + num(nom.filter(function (r) { return r.consent === 'waiting'; }).length) + '</b><span>بانتظار</span></div></div>' +
        '<div class="tbl"><table><thead><tr><th>نهائي</th><th>الطالب</th><th>الحالة</th><th>جوال ولي الأمر</th><th>الأذونات</th><th>ملاحظة</th></tr></thead><tbody>' + nom.map(function (r) { var pm = r.perms || {}; return '<tr><td><input type="checkbox" data-fin="' + r.id + '"' + (r.confirmed || (r.consent === 'approved' && t.status !== 'approved') ? ' checked' : '') + (r.consent !== 'approved' ? ' disabled' : '') + ' aria-label="اعتماد نهائي"></td><td><b>' + esc(r.name) + '</b></td><td>' + (CS[r.consent] || '') + (r.confirmed ? ' <span class="tag ok">في القائمة النهائية</span>' : '') + '</td><td><bdi dir="ltr">' + esc(r.phone || '') + '</bdi></td><td>' + Object.keys(pm).map(function (k) { return (pm[k] ? '✓ ' : '✗ ') + esc(k); }).join('<br>') + '</td><td>' + esc(r.note || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (t.status === 'consents' || t.status === 'approved' ? '<button class="btn primary" id="tfin" type="button">' + (t.status === 'approved' ? 'تحديث القائمة النهائية' : '3. اعتماد القائمة النهائية') + '</button><p class="muted small">ينبلغ الطلاب المعتمدين وأولياء أمورهم.</p>' : '') + '<button class="btn small ghost" id="tcsv" type="button">تصدير القائمة Excel</button>');
    }
    page('إدارة الرحلة', head + body);
    function sel(a) { return Array.prototype.map.call(main.querySelectorAll('[data-' + a + ']:checked'), function (i) { return i.dataset[a]; }); }
    document.getElementById('tedit').addEventListener('click', function () { tripForm(t).catch(fail); });
    document.getElementById('tback').addEventListener('click', function () { VIEWS.trips().catch(fail); });
    var tc = document.getElementById('tclose'); if (tc) tc.addEventListener('click', async function () { if (!sure(tc)) return; try { await q(sb.from('gh_trips').update({ status: 'closed' }).eq('id', id)); tripManage(id); } catch (x) { fail(x); } });
    on('[data-tst]', 'click', async function (b) { try { await q(sb.from('gh_trips').update({ status: nom.length ? 'consents' : 'nominating' }).eq('id', id)); tripManage(id); } catch (x) { fail(x); } });
    var td = document.getElementById('tdel'); td.addEventListener('click', async function () { if (!sure(td)) return; try { await q(sb.from('gh_trips').delete().eq('id', id)); toast('حُذفت'); VIEWS.trips(); } catch (x) { fail(x); } });
    var ce = document.getElementById('cel'); if (ce) ce.addEventListener('click', function () { main.querySelectorAll('[data-nom]').forEach(function (i) { if (!i.disabled) i.checked = rows.filter(function (r) { return r.id === i.dataset.nom; })[0].eligible; }); });
    var cn = document.getElementById('cnone'); if (cn) cn.addEventListener('click', function () { main.querySelectorAll('[data-nom]').forEach(function (i) { if (!i.disabled) i.checked = false; }); });
    var tn = document.getElementById('tnom'); if (tn) tn.addEventListener('click', async function () { var ids = sel('nom'); if (!ids.length) return toast('اختر طالبًا واحدًا على الأقل', true); if (t.seats && ids.length > t.seats) toast('تنبيه: العدد أكثر من المقاعد (' + t.seats + ')', true); tn.disabled = true; try { var n = await q(sb.rpc('gh_trip_nominate', { p_trip: id, p_students: ids })); toast('اعتُمد المرشحين، وانرسل لـ ' + n + ' جديد'); tripManage(id); } catch (x) { tn.disabled = false; fail(x); } });
    var tf = document.getElementById('tfin'); if (tf) tf.addEventListener('click', async function () { var ids = sel('fin'); if (!sure(tf)) return; try { var n = await q(sb.rpc('gh_trip_finalize', { p_trip: id, p_students: ids })); toast('اعتُمدت القائمة النهائية: ' + n + ' طالب'); tripManage(id); } catch (x) { fail(x); } });
    var tv = document.getElementById('tcsv'); if (tv) tv.addEventListener('click', function () { csvDl(t.title, [['الطالب', 'الأسرة', 'موافقة ولي الأمر', 'القائمة النهائية', 'جوال ولي الأمر', 'الأذونات', 'ملاحظة']].concat(nom.map(function (r) { var pm = r.perms || {}; return [r.name, r.family, { waiting: 'بانتظار', approved: 'وافق', declined: 'اعتذر' }[r.consent], r.confirmed ? 'نعم' : '', r.phone, Object.keys(pm).filter(function (k) { return pm[k]; }).join(' / '), r.note]; }))); });
  }
  function tripCard(t, who) {
    var nomTag = t.confirmed ? '<span class="tag ok">مشاركتك معتمدة</span>' : t.nominated ? (CS[t.consent] || '') : t.eligible ? '<span class="tag ok">مؤهل للترشيح</span>' : '<span class="tag bad">غير مؤهل حاليًا</span>';
    var pct = Math.min(100, Number(t.pct) || 0);
    return '<div class="prog-h"><span class="tag">' + esc(TST[t.status] || '') + '</span>' + nomTag + '</div><h2>' + esc(t.title) + '</h2><p class="muted small">' + (t.date ? esc(t.date) + 'هـ' : '') + (t.phase ? ' · ' + esc(t.phase) : '') + '</p>' + (t.details ? '<p class="body">' + esc(t.details) + '</p>' : '') +
      '<ul class="rows tight"><li><div><b>' + who + ' درجات الدوحة</b><span>المطلوب ' + num(t.min_pct) + '% من أعلى درجة</span><div class="bar lt"><i style="width:' + pct + '%"></i></div></div><strong class="' + (pct >= t.min_pct ? 'pos' : 'neg') + '">' + num(pct) + '%</strong></li>' +
      '<li><div><b>الغياب بدون عذر</b><span>يُستبعد عند ' + num(t.max_absent) + '</span></div><strong class="' + (t.absent >= t.max_absent ? 'neg' : '') + '">' + num(t.absent) + '</strong></li><li><div><b>الغياب بعذر</b><span>يُستبعد عند ' + num(t.max_excused) + '</span></div><strong class="' + (t.excused >= t.max_excused ? 'neg' : '') + '">' + num(t.excused) + '</strong></li></ul>' +
      (t.confirmed && (t.meeting_point || t.return_time) ? '<p class="body"><b>التجمع:</b> ' + esc(t.meeting_point || '—') + (t.return_time ? ' · <b>العودة:</b> ' + esc(t.return_time) : '') + '</p>' : '');
  }
  VIEWS.mytrips = async function () {
    var ts = await q(sb.rpc('gh_my_trips', {}));
    page('ترشيحي', '<p class="sc-note">الترشيح للمبيت والرحلة الختامية يكون لمن حقق ' + (ts[0] ? ts[0].min_pct : 40) + '% من أعلى درجة في الدوحة، وما وصل حد الغياب.</p>' + (ts.length ? ts.map(function (t) { return card(tripCard(t, 'درجاتي في') + (t.nominated && t.consent === 'waiting' ? '<p class="muted small">ذكّر ولي أمرك يوافق من حسابه في صفحة «موافقات الرحلات».</p>' : ''), t.confirmed ? 'lime' : ''); }).join('') : card(empty('ما فيه رحلات معلنة للحين'))));
  };
  VIEWS.consents = async function () {
    var ids = await kids(); if (!ids.length) return page('موافقات الرحلات', card(empty('ما فيه طالب مربوط بحسابك')));
    var ps = await q(sb.from('gh_profiles').select('id,full_name').in('id', ids)), all = [];
    for (var i = 0; i < ps.length; i++) { var ts = await q(sb.rpc('gh_my_trips', { p: ps[i].id })); ts.forEach(function (t) { t.kid = ps[i]; all.push(t); }); }
    var nom = all.filter(function (t) { return t.nominated; }), rest = all.filter(function (t) { return !t.nominated; });
    page('موافقات الرحلات', (nom.length ? nom.map(function (t) {
      var open = t.status === 'consents' && (!t.deadline || new Date(t.deadline) > new Date()), pm = t.perms || {};
      return card(tripCard(t, 'درجات ' + esc(t.kid.full_name.split(' ')[0]) + ' في') + '<div class="tinfo">' + (t.meeting_point ? '<div><span>مكان التجمع</span><b>' + esc(t.meeting_point) + '</b></div>' : '') + (t.return_time ? '<div><span>وقت العودة</span><b>' + esc(t.return_time) + '</b></div>' : '') + (t.cost ? '<div><span>التكلفة</span><b>' + esc(t.cost) + '</b></div>' : '') + (t.deadline ? '<div><span>آخر موعد للموافقة</span><b>' + esc(when(t.deadline)) + '</b></div>' : '') + '</div>' + (t.notes ? '<p class="body">' + esc(t.notes) + '</p>' : '') +
        (open ? '<form class="tcf" data-t="' + t.id + '" data-s="' + t.kid.id + '"><h3>موافقة ولي الأمر على مشاركة ' + esc(t.kid.full_name) + '</h3>' + (t.permissions || []).map(function (p, k) { return '<label class="check"><input type="checkbox" data-perm="' + esc(p) + '"' + (pm[p] !== false ? ' checked' : '') + '> ' + esc(p) + '</label>'; }).join('') + '<label>رقم جوال للتواصل أثناء الرحلة</label><input name="ph" dir="ltr" inputmode="tel" value="' + esc(t.phone || '') + '" placeholder="05xxxxxxxx"><label>ملاحظة صحية أو أي شي يهم المشرفين (اختياري)</label><textarea name="nt" rows="2" maxlength="500">' + esc(t.note || '') + '</textarea><div class="acts"><button class="btn primary" data-ok="1" type="submit">أوافق على المشاركة</button><button class="btn ghost" data-ok="0" type="submit">أعتذر</button></div>' + (t.consent !== 'waiting' ? '<p class="muted small">ردّك الحالي: ' + (t.consent === 'approved' ? 'موافق' : 'معتذر') + '، وتقدر تغيّره قبل الموعد.</p>' : '') + '</form>' : '<p class="muted small">' + (t.confirmed ? 'اعتمد النادي مشاركة ابنك. الله يحفظهم.' : t.status === 'approved' ? 'اعتُمدت القائمة النهائية.' : 'انتهى وقت الموافقة.') + '</p>'), t.consent === 'waiting' && open ? 'lime' : '');
    }).join('') : card(empty('ما فيه ترشيحات تحتاج موافقتك'))) + (rest.length ? '<h2 class="pt">رحلات الفصل</h2>' + rest.map(function (t) { return card(tripCard(t, 'درجات ' + esc(t.kid.full_name.split(' ')[0]) + ' في')); }).join('') : ''));
    on('.tcf', 'submit', async function (f, e) {
      e.preventDefault(); var ok = e.submitter && e.submitter.dataset.ok === '1', perms = {};
      f.querySelectorAll('[data-perm]').forEach(function (c) { perms[c.dataset.perm] = c.checked; });
      try { await q(sb.rpc('gh_trip_respond', { p_trip: Number(f.dataset.t), p_student: f.dataset.s, p_approve: ok, p_phone: f.ph.value.trim(), p_note: f.nt.value.trim(), p_perms: perms })); toast(ok ? 'وصلت موافقتك لمدير النادي' : 'وصل اعتذارك'); if (ok) rain(); VIEWS.consents(); } catch (x) { fail(x); }
    });
  };

  /* ---------- الأهداف ---------- */
  var DOMS = ['إيماني', 'أخلاقي', 'اجتماعي', 'علمي', 'ثقافي', 'رياضي', 'مهاري'];
  VIEWS.goals = async function () {
    if (!isStaff()) {
      var sid = prof.role === 'student' ? prof.id : (await kids())[0];
      if (!sid) return page('الأهداف', card(empty('ما فيه طالب مربوط بحسابك')));
      var gs = await q(sb.rpc('gh_goals_for', { p: sid }));
      return page('الأهداف', gs.length ? gs.map(function (g) { var pct = g.target ? Math.min(100, Math.round(g.value * 100 / g.target)) : 0; return card('<div class="prog-h"><span class="tag">' + esc(g.domain) + '</span>' + (g.done ? '<span class="tag ok">تحقق ✓ +' + g.fruits + ' ثمرة</span>' : '<span class="tag">+' + g.fruits + ' ثمرة عند التحقق</span>') + '</div><h2>' + esc(g.body) + '</h2>' + (g.measure ? '<p class="muted small">' + esc(g.measure) + (g.phase ? ' · ' + esc(g.phase) : '') + '</p>' : '') + '<div class="bar lt"><i style="width:' + pct + '%"></i></div><p class="muted small">' + num(g.value) + ' من ' + num(g.target) + '</p>', g.done ? 'lime' : ''); }).join('') : card(empty('ما فيه أهداف معتمدة للفصل')));
    }
    var r = await refs(), gs2 = await q(sb.from('gh_goals').select('*').eq('term_id', term ? term.id : -1).order('id', { ascending: false }));
    var phases = await q(sb.from('gh_phases').select('*').eq('term_id', term ? term.id : -1).order('starts_on'));
    var rq = sb.from('gh_point_rules').select('*').eq('active', true).order('id'); if (!isAdmin()) rq = rq.eq('committee_id', prof.committee_id || -1);
    var rules = await q(rq), cm = {}; r.committees.forEach(function (c) { cm[c.id] = c.name; });
    var GST = { pending: '<span class="tag wait">بانتظار اعتماد المدير</span>', approved: '<span class="tag ok">معتمد</span>', rejected: '<span class="tag bad">مرفوض</span>' };
    var canAdd = isAdmin() || prof.committee_id;
    page('الأهداف', '<p class="sc-note">المشرف يضيف أهداف مجاله ← مدير النادي يعتمدها ← التقدم ينحسب تلقائيًا من الدرجات المرصودة على البند المرتبط ← إذا تحقق الهدف يأخذ الطالب ثمرته.</p>' +
      (canAdd ? card('<h2>هدف جديد</h2><form id="gf"><div class="two"><div><label for="g1">المجال</label><select id="g1">' + DOMS.map(function (d) { return '<option>' + d + '</option>'; }).join('') + '</select></div><div><label for="g2">الدوحة</label><select id="g2"><option value="">كامل الفصل</option>' + phases.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></div></div><label for="g3">نص الهدف</label><input id="g3" required maxlength="200" placeholder="مثال: يحافظ على صلاة الفجر في المسجد"><label for="g4">البند المرتبط من لائحة الدرجات (للقياس التلقائي)</label><select id="g4"><option value="">بدون — يُتابع يدويًا</option>' + rules.map(function (x) { return '<option value="' + x.id + '">' + esc(x.title) + ' · ' + esc(cm[x.committee_id] || '') + '</option>'; }).join('') + '</select><div class="two"><div><label for="g5">عدد مرات التحقق</label><input id="g5" type="number" min="1" value="5"></div><div><label for="g6">الثمار عند التحقق</label><input id="g6" type="number" min="0" max="10" value="1"></div></div><label for="g7">طريقة القياس</label><input id="g7" maxlength="120" placeholder="مثال: 5 مرات خلال الدوحة"><button class="btn primary" type="submit">' + (isAdmin() ? 'إضافة واعتماد' : 'إرسال لاعتماد المدير') + '</button></form>') : '') +
      card('<h2>أهداف الفصل (' + gs2.length + ')</h2>' + (gs2.length ? '<ul class="rows">' + gs2.map(function (g) { return '<li><div><b>' + esc(g.body) + '</b><span>' + esc(g.domain) + ' · ' + esc(cm[g.committee_id] || 'الإدارة') + ' · الهدف ' + g.target + ' · +' + g.reward_fruits + ' ثمرة</span></div>' + (GST[g.status] || '') + (isAdmin() ? '<span class="acts">' + (g.status !== 'approved' ? '<button class="btn small primary" data-gs="approved" data-id="' + g.id + '" type="button">اعتماد</button>' : '') + (g.status === 'pending' ? '<button class="btn small ghost" data-gs="rejected" data-id="' + g.id + '" type="button">رفض</button>' : '') + '<button class="btn small ghost" data-gd="' + g.id + '" type="button">حذف</button></span>' : '') + '</li>'; }).join('') + '</ul>' : empty('ما فيه أهداف'))));
    var f = document.getElementById('gf'); if (f) f.addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_goals').insert({ term_id: term.id, phase_id: Number(val('g2')) || null, domain: val('g1'), body: val('g3'), rule_id: Number(val('g4')) || null, target: Number(val('g5')) || 1, reward_fruits: Number(val('g6')) || 0, measure: val('g7') || null, committee_id: isAdmin() ? (prof.committee_id || null) : prof.committee_id, created_by: prof.id, status: isAdmin() ? 'approved' : 'pending' })); toast(isAdmin() ? 'أضيف الهدف وانبلغ الطلاب' : 'انرسل لاعتماد المدير'); VIEWS.goals(); } catch (x) { fail(x); } });
    on('[data-gs]', 'click', async function (b) { try { await q(sb.from('gh_goals').update({ status: b.dataset.gs }).eq('id', Number(b.dataset.id))); toast('تم'); VIEWS.goals(); } catch (x) { fail(x); } });
    on('[data-gd]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_goals').delete().eq('id', Number(b.dataset.gd))); VIEWS.goals(); } catch (x) { fail(x); } });
  };

  /* ---------- المتجر والألعاب ---------- */
  VIEWS.store = function () { page('المتجر والألعاب', card('<div class="soon"><b>قريبًا</b><p class="body">متجر غراس تستبدل فيه ثمارك بجوائز، وألعاب تنافس فيها أصحابك. اجمع ثمارك من الحين!</p></div>', 'lime')); };

  /* ---------- إدارة الجدول (يدوي / Excel / PDF) ---------- */
  var XLSX_URL = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
  var SLOTN = ['العصر 1', 'العصر 2', 'المغرب 1', 'المغرب 2', 'العشاء 1', 'العشاء 2', 'برنامج إضافي'];
  VIEWS.schedule = async function (tab) {
    if (!canSched()) { location.hash = ''; return; }
    tab = tab || 'meet';
    var rows = await q(sb.from('gh_schedule').select('*').order('sort')), sup = await q(sb.from('gh_supervision').select('*').order('sort'));
    var pdf = settings.schedule_pdf;
    var tabs = '<div class="seg" id="sct">' + [['meet', 'اللقاءات'], ['sup', 'الإشراف'], ['imp', 'استيراد Excel / PDF']].map(function (t) { return '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var body = '';
    if (tab === 'meet') {
      var ph = ''; body = rows.map(function (r, i) {
        var h = r.phase !== ph ? '<h2 class="pt">' + esc(r.phase || 'بدون دوحة') + '</h2>' : ''; ph = r.phase;
        var sl = {}; (r.slots || []).forEach(function (s) { sl[s.s] = s; });
        return h + '<details class="card sched-ed"><summary><b>' + esc(r.label) + '</b><span><bdi>' + esc(r.hijri_date || '') + '</bdi></span></summary><form data-sr="' + r.id + '"><div class="two"><div><label>الدوحة</label><input name="phase" value="' + esc(r.phase || '') + '"></div><div><label>اللقاء</label><input name="label" value="' + esc(r.label) + '"></div></div><div class="two"><div><label>التاريخ الهجري (شهر/يوم)</label><input name="hijri_date" dir="ltr" value="' + esc(r.hijri_date || '') + '"></div><div><label>ملاحظة</label><input name="note" value="' + esc(r.note || '') + '"></div></div>' +
          '<div class="slots-ed">' + SLOTN.map(function (s) { var x = sl[s] || {}; return '<div><small>' + s + '</small><input data-s="' + s + '" data-f="t" placeholder="البرنامج" value="' + esc(x.t || '') + '"><input data-s="' + s + '" data-f="c" placeholder="اللجنة" value="' + esc(x.c || '') + '"></div>'; }).join('') + '</div>' +
          '<div class="acts wrap"><button class="btn small primary" type="submit">حفظ</button><button class="btn small ghost" type="button" data-mv="-1" data-i="' + i + '">↑</button><button class="btn small ghost" type="button" data-mv="1" data-i="' + i + '">↓</button><button class="btn small ghost danger" type="button" data-del="' + r.id + '">حذف</button></div></form></details>';
      }).join('') + card('<h2>إضافة لقاء</h2><form id="snew"><div class="two"><div><label>الدوحة</label><input name="phase" value="' + esc(rows.length ? rows[rows.length - 1].phase : '') + '"></div><div><label>اللقاء</label><input name="label" required placeholder="اللقاء 12"></div></div><div class="two"><div><label>التاريخ الهجري</label><input name="hijri_date" dir="ltr" placeholder="7/16"></div><div><label>ملاحظة</label><input name="note"></div></div><button class="btn primary small" type="submit">إضافة</button></form>');
    } else if (tab === 'sup') {
      body = card('<div class="tbl"><table class="ed"><thead><tr><th>اللقاء</th><th>التاريخ</th><th>المبكر</th><th>الضيافة</th><th>الانصراف</th><th>ملاحظة</th><th></th></tr></thead><tbody>' + sup.map(function (r) { return '<tr data-su="' + r.id + '">' + ['label', 'hijri_date', 'early', 'hospitality', 'dismissal', 'note'].map(function (k) { return '<td><input data-k="' + k + '" value="' + esc(r[k] || '') + '"></td>'; }).join('') + '<td><button class="btn small ghost danger" data-sud="' + r.id + '" type="button">حذف</button></td></tr>'; }).join('') + '</tbody></table></div><div class="acts wrap"><button class="btn primary small" id="susave" type="button">حفظ التعديلات</button><button class="btn small ghost" id="suadd" type="button">+ صف جديد</button></div>');
    } else {
      body = card('<h2>ملف PDF للجدول</h2><p class="body">يظهر رابطه للمشرفين في صفحة التقييم، تبويب الجدول.</p>' + (pdf && pdf.url ? '<p><a class="btn small ghost" href="' + esc(pdf.url) + '" target="_blank" rel="noopener">فتح الملف الحالي: ' + esc(pdf.name || '') + '</a></p>' : '') + '<input type="file" id="spdf" accept="application/pdf"><button class="btn small primary" id="spdfu" type="button">رفع</button>') +
        card('<h2>استيراد جدول اللقاءات من Excel</h2><p class="body">الأعمدة بالترتيب: الدوحة · اللقاء · التاريخ · ملاحظة · ثم لكل فترة عمودين (البرنامج، اللجنة): ' + SLOTN.join('، ') + '.</p><button class="btn small ghost" id="stpl" type="button">تحميل نموذج Excel</button><input type="file" id="sxl" accept=".xlsx,.xls,.csv"><div id="sprev"></div>');
    }
    page('إدارة الجدول', '<p class="sc-note">الجدول هنا هو اللي يظهر للمشرفين في صفحة «تقييم البرامج». تقدر تعدّله يدويًا، أو تستورده من Excel، أو ترفع ملف PDF.</p>' + tabs + body);
    on('#sct button', 'click', function (b) { VIEWS.schedule(b.dataset.t).catch(fail); });
    function formData(f) { var d = { phase: f.phase.value.trim(), label: f.label.value.trim(), hijri_date: f.hijri_date.value.trim(), note: f.note.value.trim(), updated_at: new Date().toISOString() }, sl = {}; f.querySelectorAll('[data-s]').forEach(function (i) { var o = sl[i.dataset.s] || (sl[i.dataset.s] = { s: i.dataset.s }); o[i.dataset.f] = i.value.trim(); }); d.slots = SLOTN.map(function (s) { return sl[s]; }).filter(function (x) { return x && x.t; }); return d; }
    on('[data-sr]', 'submit', async function (f, e) { e.preventDefault(); try { await q(sb.from('gh_schedule').update(formData(f)).eq('id', Number(f.dataset.sr))); toast('تم الحفظ'); } catch (x) { fail(x); } });
    on('[data-del]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_schedule').delete().eq('id', Number(b.dataset.del))); VIEWS.schedule('meet'); } catch (x) { fail(x); } });
    on('[data-mv]', 'click', async function (b) { var i = Number(b.dataset.i), j = i + Number(b.dataset.mv); if (j < 0 || j >= rows.length) return; try { await q(sb.from('gh_schedule').update({ sort: rows[j].sort }).eq('id', rows[i].id)); await q(sb.from('gh_schedule').update({ sort: rows[i].sort }).eq('id', rows[j].id)); VIEWS.schedule('meet'); } catch (x) { fail(x); } });
    var sn = document.getElementById('snew'); if (sn) sn.addEventListener('submit', async function (e) { e.preventDefault(); var d = { term_id: term.id, phase: sn.phase.value.trim(), label: sn.label.value.trim(), hijri_date: sn.hijri_date.value.trim(), note: sn.note.value.trim(), slots: [], sort: (rows.length ? rows[rows.length - 1].sort : 0) + 1 }; try { await q(sb.from('gh_schedule').insert(d)); toast('أضيف'); VIEWS.schedule('meet'); } catch (x) { fail(x); } });
    var ss = document.getElementById('susave'); if (ss) ss.addEventListener('click', async function () { ss.disabled = true; try { var trs = main.querySelectorAll('[data-su]'); for (var i = 0; i < trs.length; i++) { var d = {}; trs[i].querySelectorAll('[data-k]').forEach(function (x) { d[x.dataset.k] = x.value.trim(); }); await q(sb.from('gh_supervision').update(d).eq('id', Number(trs[i].dataset.su))); } toast('تم الحفظ'); } catch (x) { fail(x); } ss.disabled = false; });
    var sa = document.getElementById('suadd'); if (sa) sa.addEventListener('click', async function () { try { await q(sb.from('gh_supervision').insert({ term_id: term.id, label: 'لقاء جديد', sort: (sup.length ? sup[sup.length - 1].sort : 0) + 1 })); VIEWS.schedule('sup'); } catch (x) { fail(x); } });
    on('[data-sud]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_supervision').delete().eq('id', Number(b.dataset.sud))); VIEWS.schedule('sup'); } catch (x) { fail(x); } });
    var pu = document.getElementById('spdfu'); if (pu) pu.addEventListener('click', async function () {
      var f = document.getElementById('spdf').files[0]; if (!f) return toast('اختر ملف PDF', true); if (f.size > 15e6) return toast('الملف أكبر من 15 ميجا', true);
      pu.disabled = true; try { var path = 'schedule/' + Date.now() + '.pdf'; var up = await sb.storage.from('gh-files').upload(path, f, { contentType: 'application/pdf', upsert: true }); if (up.error) throw up.error; var url = sb.storage.from('gh-files').getPublicUrl(path).data.publicUrl; var v = { url: url, name: f.name, at: new Date().toISOString() }; await q(sb.from('gh_settings').upsert({ key: 'schedule_pdf', value: v, updated_at: v.at })); settings.schedule_pdf = v; toast('رُفع الملف'); VIEWS.schedule('imp'); } catch (x) { fail(x); } pu.disabled = false;
    });
    var tp = document.getElementById('stpl'); if (tp) tp.addEventListener('click', async function () { try { await lib(XLSX_URL, 'XLSX'); var hdr = ['الدوحة', 'اللقاء', 'التاريخ', 'ملاحظة']; SLOTN.forEach(function (s) { hdr.push(s, 'اللجنة'); }); var data = [hdr].concat(rows.map(function (r) { var sl = {}; (r.slots || []).forEach(function (s) { sl[s.s] = s; }); var a = [r.phase, r.label, r.hijri_date, r.note]; SLOTN.forEach(function (s) { a.push((sl[s] || {}).t || '', (sl[s] || {}).c || ''); }); return a; })); var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(data), 'الجدول'); XLSX.writeFile(wb, 'جدول-غراس.xlsx'); } catch (x) { fail(x); } });
    var sx = document.getElementById('sxl'); if (sx) sx.addEventListener('change', async function () {
      var f = sx.files[0]; if (!f) return;
      try {
        await lib(XLSX_URL, 'XLSX'); var wb = XLSX.read(await f.arrayBuffer()), a = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
        if (a.length && /دوحة|اللقاء/.test(String(a[0][0]) + String(a[0][1]))) a.shift();
        var lastPh = '', items = a.filter(function (r) { return String(r[1] || r[2]).trim(); }).map(function (r, i) { var ph = String(r[0]).trim() || lastPh; lastPh = ph; var sl = []; SLOTN.forEach(function (s, k) { var t = String(r[4 + k * 2] || '').trim(); if (t) sl.push({ s: s, t: t, c: String(r[5 + k * 2] || '').trim() }); }); return { term_id: term.id, phase: ph, label: String(r[1]).trim() || '—', hijri_date: String(r[2]).trim(), note: String(r[3]).trim(), slots: sl, sort: i + 1 }; });
        document.getElementById('sprev').innerHTML = '<p class="body">لقيت <b>' + items.length + '</b> لقاء. الاستيراد يستبدل الجدول الحالي كامل (' + rows.length + ' لقاء).</p><ul class="rows">' + items.slice(0, 40).map(function (x) { return '<li><div><b>' + esc(x.label) + '</b><span>' + esc(x.phase) + ' · ' + esc(x.hijri_date) + ' · ' + x.slots.length + ' فقرة</span></div></li>'; }).join('') + '</ul><button class="btn primary" id="sximp" type="button">استبدال الجدول بهذا الملف</button>';
        var bi = document.getElementById('sximp'); bi.addEventListener('click', async function () { if (!items.length) return; if (!sure(bi)) return; try { await q(sb.from('gh_schedule').delete().eq('term_id', term.id)); await q(sb.from('gh_schedule').insert(items)); toast('استُورد الجدول'); VIEWS.schedule('meet'); } catch (x) { fail(x); } });
      } catch (x) { fail(x); }
    });
  };

  /* ---------- استيراد الحسابات + طلبات التسجيل ---------- */
  function parseNames(rowsArr) {
    var head = rowsArr[0] || [], idx = { n: 0, f: -1, g: -1, p: -1 };
    var hasHead = head.some(function (h) { return /اسم|name|الأسرة|الصف|جوال/i.test(String(h)); });
    if (hasHead) { head.forEach(function (h, i) { h = String(h); if (/الأسرة|اسرة|family/i.test(h)) idx.f = i; else if (/الصف|grade/i.test(h)) idx.g = i; else if (/جوال|phone|هاتف/i.test(h)) idx.p = i; else if (/اسم|name/i.test(h) && idx.n === 0 && !/مستخدم|user/i.test(h)) idx.n = i; }); rowsArr = rowsArr.slice(1); }
    return rowsArr.map(function (r) { return { name: String(r[idx.n] || '').replace(/^\d+[\.\-\)]\s*/, '').trim(), fam: idx.f >= 0 ? String(r[idx.f] || '').trim() : '', grade: idx.g >= 0 ? String(r[idx.g] || '').trim() : '' }; }).filter(function (x) { return x.name.length >= 5 && x.name.length <= 80; });
  }
  async function readAny(f) {
    var n = f.name.toLowerCase();
    if (/\.(xlsx|xls|csv)$/.test(n)) { await lib(XLSX_URL, 'XLSX'); var wb = XLSX.read(await f.arrayBuffer()); return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }); }
    var text = '';
    if (/\.docx$/.test(n)) { await lib('https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js', 'mammoth'); text = (await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value; }
    else if (/\.pdf$/.test(n)) { await lib('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', 'pdfjsLib'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'; var doc = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise; for (var p = 1; p <= doc.numPages; p++) { var c = await (await doc.getPage(p)).getTextContent(), ly = null, line = ''; c.items.forEach(function (it) { var y = Math.round(it.transform[5]); if (ly !== null && Math.abs(y - ly) > 3) { text += line + '\n'; line = ''; } line += it.str + ' '; ly = y; }); text += line + '\n'; } }
    else text = await f.text();
    return text.split(/\r?\n/).map(function (l) { return l.split(/\t|\s{3,}|,|،(?=\s*\S+\s*$)/).map(function (s) { return s.trim(); }); });
  }
  async function usersImport(box, out, r, all, makeCreds) {
    box.innerHTML = card('<h2>استيراد الطلاب من ملف</h2><p class="body">ارفع ملف Excel أو CSV أو Word أو PDF فيه أسماء الطلاب (اسم في كل سطر، أو أعمدة: الاسم، الأسرة، الصف). تراجع القائمة قبل الإنشاء.</p><input type="file" id="ifl" accept=".xlsx,.xls,.csv,.docx,.pdf,.txt"><div id="iprev"></div>');
    document.getElementById('ifl').addEventListener('change', async function () {
      var f = this.files[0]; if (!f) return; var pv = document.getElementById('iprev'); pv.innerHTML = '<p class="muted">جارٍ قراءة الملف…</p>';
      try {
        var list = parseNames(await readAny(f)); if (!list.length) { pv.innerHTML = empty('ما لقيت أسماء في الملف'); return; }
        var fby = {}; r.families.forEach(function (x) { fby[x.name] = x.id; });
        var have = {}; all.forEach(function (u) { have[u.full_name] = 1; });
        var gmap = function (g) { return /أول|1/.test(g) ? 'm1' : /ثاني|2/.test(g) ? 'm2' : /ثالث|3/.test(g) ? 'm3' : ''; };
        pv.innerHTML = '<div class="two"><div><label for="idf">الأسرة الافتراضية</label><select id="idf">' + r.families.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join('') + '</select></div><div><label for="idg">الصف الافتراضي</label><select id="idg"><option value="m1">أول متوسط</option><option value="m2">ثاني متوسط</option><option value="m3">ثالث متوسط</option></select></div></div><label class="check"><input type="checkbox" id="idp" checked> إنشاء حساب ولي أمر لكل طالب</label>' +
          '<div class="tbl"><table><thead><tr><th><input type="checkbox" id="iall" checked aria-label="الكل"></th><th>الاسم</th><th>الأسرة</th><th>الصف</th></tr></thead><tbody>' + list.map(function (x, i) { return '<tr><td><input type="checkbox" data-ii="' + i + '"' + (have[x.name] ? '' : ' checked') + '></td><td>' + esc(x.name) + (have[x.name] ? ' <span class="tag wait">موجود</span>' : '') + '</td><td>' + esc(x.fam || '—') + '</td><td>' + esc(x.grade || '—') + '</td></tr>'; }).join('') + '</tbody></table></div><button class="btn primary" id="igo" type="button">إنشاء الحسابات المحددة</button>';
        document.getElementById('iall').addEventListener('change', function () { var c = this.checked; pv.querySelectorAll('[data-ii]').forEach(function (x) { x.checked = c; }); });
        document.getElementById('igo').addEventListener('click', async function () {
          var b = this, pick = Array.prototype.map.call(pv.querySelectorAll('[data-ii]:checked'), function (x) { return list[Number(x.dataset.ii)]; });
          if (!pick.length) return toast('اختر اسمًا واحدًا على الأقل', true);
          var withP = document.getElementById('idp').checked, df = Number(val('idf')), dg = val('idg'), taken = {}, base = 1001; all.forEach(function (u) { taken[u.username] = 1; });
          var items = []; pick.forEach(function (x) { while (taken['gh' + base]) base++; var u = 'gh' + base; taken[u] = 1; items.push({ full_name: x.name, username: u, role: 'student', family_id: fby[x.fam] || df, grade: gmap(x.grade) || dg }); if (withP) items.push({ full_name: 'ولي أمر ' + x.name, username: 'gp' + base, role: 'parent', child_username: u }); base++; });
          b.disabled = true; b.textContent = 'جارٍ الإنشاء…'; var resAll = [];
          try { for (var i = 0; i < items.length; i += 40) { var x = await fn({ action: 'create_users', items: items.slice(i, i + 40) }); resAll = resAll.concat(x.results); } out.innerHTML = makeCreds(resAll); cache.refs = null; } catch (er) { fail(er); }
          b.disabled = false; b.textContent = 'إنشاء الحسابات المحددة';
        });
      } catch (x) { fail(x); pv.innerHTML = ''; }
    });
  }
  async function usersJoin(box, out, r, all, makeCreds) {
    var reqs = await q(sb.from('gh_join_requests').select('*').order('created_at', { ascending: false }).limit(200)), openJ = settings.join_open === true;
    var link = location.origin + location.pathname + '#join', pend = reqs.filter(function (x) { return x.status === 'pending'; });
    box.innerHTML = card('<h2>رابط التسجيل العام</h2><p class="body">أي ولي أمر يفتح الرابط يقدر يرسل طلب تسجيل لابنه، والطلب يوصلك هنا وتقبله أو ترفضه.</p><p><bdi dir="ltr" class="code">' + esc(link) + '</bdi></p><div class="acts wrap"><button class="btn small" id="jcopy" type="button">نسخ الرابط</button><button class="btn small ' + (openJ ? 'ghost' : 'primary') + '" id="jtog" type="button">' + (openJ ? 'إيقاف استقبال الطلبات' : 'فتح استقبال الطلبات') + '</button></div><p class="muted small">الحالة: ' + (openJ ? '<b class="pos">مفتوح</b>' : '<b>مغلق</b>') + '</p>') +
      card('<h2>طلبات جديدة (' + pend.length + ')</h2>' + (pend.length ? pend.map(function (x) { return '<div class="jreq"><b>' + esc(x.student_name) + '</b><span>' + esc(GRADE_AR[x.grade] || '') + (x.school ? ' · ' + esc(x.school) : '') + ' · ولي الأمر: ' + esc(x.guardian_name || '') + ' · <bdi dir="ltr">' + esc(x.phone) + '</bdi></span>' + (x.notes ? '<span>' + esc(x.notes) + '</span>' : '') + '<div class="acts wrap"><select data-jf="' + x.id + '" aria-label="الأسرة">' + r.families.map(function (f) { return '<option value="' + f.id + '">' + esc(f.name) + '</option>'; }).join('') + '</select><button class="btn small primary" data-ja="' + x.id + '" type="button">قبول وإنشاء الحساب</button><button class="btn small ghost" data-jr="' + x.id + '" type="button">رفض</button></div></div>'; }).join('') : empty('ما فيه طلبات جديدة'))) +
      card('<h2>الطلبات السابقة</h2>' + (reqs.length - pend.length ? '<ul class="rows">' + reqs.filter(function (x) { return x.status !== 'pending'; }).map(function (x) { return '<li><div><b>' + esc(x.student_name) + '</b><span>' + (x.student_username ? '<bdi dir="ltr">' + esc(x.student_username) + '</bdi>' : '') + '</span></div>' + (x.status === 'accepted' ? '<span class="tag ok">مقبول</span>' : '<span class="tag bad">مرفوض</span>') + '</li>'; }).join('') + '</ul>' : empty('لا يوجد')));
    document.getElementById('jcopy').addEventListener('click', function () { try { navigator.clipboard.writeText(link); toast('نُسخ الرابط'); } catch (e) { } });
    document.getElementById('jtog').addEventListener('click', async function () { var v = !openJ; try { await q(sb.from('gh_settings').upsert({ key: 'join_open', value: v, updated_at: new Date().toISOString() })); settings.join_open = v; usersJoin(box, out, r, all, makeCreds); } catch (x) { fail(x); } });
    on('[data-jr]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_join_requests').update({ status: 'rejected', decided_by: prof.id }).eq('id', Number(b.dataset.jr))); usersJoin(box, out, r, all, makeCreds); } catch (x) { fail(x); } });
    on('[data-ja]', 'click', async function (b) {
      var x = reqs.filter(function (y) { return y.id === Number(b.dataset.ja); })[0], fam = Number(main.querySelector('[data-jf="' + x.id + '"]').value), taken = {}, base = 1001; all.forEach(function (u) { taken[u.username] = 1; }); while (taken['gh' + base]) base++;
      var u = 'gh' + base; b.disabled = true;
      try { var res = await fn({ action: 'create_users', items: [{ full_name: x.student_name, username: u, role: 'student', family_id: fam, grade: x.grade }, { full_name: x.guardian_name || 'ولي أمر ' + x.student_name, username: 'gp' + base, role: 'parent', child_username: u }] }); await q(sb.from('gh_join_requests').update({ status: 'accepted', family_id: fam, student_username: u, decided_by: prof.id }).eq('id', x.id)); all.push({ username: u }, { username: 'gp' + base }); out.innerHTML = makeCreds(res.results); cache.refs = null; toast('أنشئ حساب الطالب وولي أمره'); } catch (er) { b.disabled = false; fail(er); }
    });
  }
  function viewJoin() {
    top.hidden = true; tabsEl.hidden = true; sideEl.hidden = true; document.body.className = '';
    main.innerHTML = '<div class="pad join"><div class="join-h"><img src="icons/icon-192.png" alt="" width="56" height="56"><h1>التسجيل في نادي غراس</h1><p>لطلاب المرحلة المتوسطة · نادي النخبة المسائي بعنيزة</p></div><div id="jbox"><p class="muted center">جارٍ التحقق…</p></div><p class="center"><a href="#" id="jlog">عندي حساب، تسجيل الدخول</a></p></div>';
    document.getElementById('jlog').addEventListener('click', function (e) { e.preventDefault(); location.hash = ''; viewLogin(); });
    sb.rpc('gh_join_open').then(function (rr) {
      var box = document.getElementById('jbox'); if (!box) return;
      if (!rr.data) { box.innerHTML = card(empty('التسجيل مغلق حاليًا. تابع حسابات النادي لمعرفة موعد فتحه.')); return; }
      box.innerHTML = card('<form id="jf"><label for="j1">اسم الطالب الرباعي</label><input id="j1" required minlength="5" maxlength="80"><label for="j2">الصف</label><select id="j2"><option value="m1">أول متوسط</option><option value="m2">ثاني متوسط</option><option value="m3">ثالث متوسط</option></select><label for="j3">المدرسة</label><input id="j3" maxlength="80"><label for="j4">اسم ولي الأمر</label><input id="j4" required maxlength="80"><label for="j5">جوال ولي الأمر</label><input id="j5" dir="ltr" inputmode="tel" required placeholder="05xxxxxxxx"><label for="j6">ملاحظات (اختياري)</label><textarea id="j6" rows="2" maxlength="300"></textarea><p class="err" id="je" role="alert"></p><button class="btn primary" type="submit">إرسال طلب التسجيل</button></form>');
      document.getElementById('jf').addEventListener('submit', async function (e) {
        e.preventDefault(); var ph = val('j5').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
        if (!/^[0-9+ ]{9,15}$/.test(ph)) { document.getElementById('je').textContent = 'اكتب رقم جوال صحيح'; return; }
        var r2 = await sb.from('gh_join_requests').insert({ student_name: val('j1'), grade: val('j2'), school: val('j3'), guardian_name: val('j4'), phone: ph, notes: val('j6') });
        if (r2.error) { document.getElementById('je').textContent = 'تعذّر الإرسال، تأكد من البيانات'; return; }
        box.innerHTML = card('<h2>وصل طلبك ✓</h2><p class="body">بنتواصل معكم على الجوال بعد مراجعة الطلب، ويوصلكم اسم المستخدم وكلمة المرور.</p>', 'lime');
      });
    });
  }

  /* ---------- عرض كحساب (للمدير) ---------- */
  VIEWS.viewas = async function (uid) {
    if (!isAdmin()) { location.hash = ''; return; }
    var all = await q(sb.from('gh_profiles').select('id,full_name,username,role,family_id').neq('status', 'archived').order('role').order('full_name'));
    var opts = all.map(function (u) { return '<option value="' + u.id + '"' + (u.id === uid ? ' selected' : '') + '>' + esc(u.full_name) + ' · ' + esc(ROLE_AR[u.role]) + ' · ' + esc(u.username) + '</option>'; }).join('');
    var u = all.filter(function (x) { return x.id === uid; })[0], body = '';
    if (u) {
      var sid = u.role === 'student' ? u.id : null;
      if (u.role === 'parent') { var g = await q(sb.from('gh_guardians').select('student_id').eq('parent_id', u.id)); sid = g[0] ? g[0].student_id : null; body += card('<p class="body">حساب ولي أمر — يظهر له ابنه:</p>'); }
      if (sid) {
        var sum = await q(sb.rpc('gh_student_summary', { p: sid })), wb = await weekBox(sid, false), ts = await q(sb.rpc('gh_my_trips', { p: sid })), gs = await q(sb.rpc('gh_goals_for', { p: sid }));
        body += hero(sum, sum.profile.full_name + ' · أسرة ' + (sum.profile.family || '—')) + wb.html + stats(sum) + ts.map(function (t) { return card(tripCard(t, 'درجاته في')); }).join('') + (gs.length ? card('<h2>الأهداف</h2><ul class="rows">' + gs.map(function (x) { return '<li><div><b>' + esc(x.body) + '</b><span>' + num(x.value) + ' من ' + num(x.target) + '</span></div>' + (x.done ? '<span class="tag ok">تحقق</span>' : '') + '</li>'; }).join('') + '</ul>') : '') + card('<h2>الدرجات</h2>' + await pointsList(sid));
      } else if (u.role !== 'parent') body += card('<p class="body">حساب ' + esc(ROLE_AR[u.role]) + '. صفحاته: ' + esc(NAV[u.role].map(function (gg) { return gg[1].map(function (t) { return t[1]; }).join('، '); }).join('، ')) + '</p>');
      else body += card(empty('ولي الأمر ما له ابن مربوط'));
    }
    page('عرض كحساب', '<p class="sc-note">تشوف التطبيق مثل ما يشوفه صاحب الحساب، للقراءة فقط وبدون ما تدخل بحسابه.</p>' + card('<label for="va">اختر الحساب</label><select id="va"><option value="">—</option>' + opts + '</select>') + '<div class="viewas">' + body + '</div>');
    document.getElementById('va').addEventListener('change', function () { if (this.value) VIEWS.viewas(this.value).catch(fail); });
  };

  /* ---------- الإعدادات: الدوحات، أيام اللقاءات، بذرة الأسبوع، حدود المقر ---------- */
  var setupOld = VIEWS.setup;
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  VIEWS.setup = async function () {
    await setupOld();
    if (!term) return;
    var res = await Promise.all([q(sb.from('gh_phases').select('*').eq('term_id', term.id).order('starts_on')), q(sb.from('gh_meeting_days').select('*').eq('term_id', term.id).order('weekday')), q(sb.from('gh_values').select('*').eq('term_id', term.id).order('id')), weeksAll()]);
    var phases = res[0], days = res[1], vals = res[2], ws = res[3], wk = {}; ws.forEach(function (w) { wk[w.id] = w; });
    var hq = settings.hq || {}, poly = Array.isArray(hq.polygon) ? hq.polygon : [];
    main.querySelector('.pad').insertAdjacentHTML('beforeend',
      card('<h2>الدوحات (' + phases.length + ')</h2><p class="muted small">تواريخ الدوحات تحدد درجات الترشيح للمبيت والرحلة والأهداف.</p>' + phases.map(function (p) { return '<form class="phf" data-id="' + p.id + '"><input name="name" value="' + esc(p.name) + '" aria-label="اسم الدوحة"><div class="two"><div><label>من (ميلادي)</label><input name="starts_on" type="date" value="' + esc(p.starts_on || '') + '"></div><div><label>إلى (ميلادي)</label><input name="ends_on" type="date" value="' + esc(p.ends_on || '') + '"></div></div><div class="two"><div><label>من (هجري)</label><input name="starts_hijri" dir="ltr" value="' + esc(p.starts_hijri || '') + '"></div><div><label>إلى (هجري)</label><input name="ends_hijri" dir="ltr" value="' + esc(p.ends_hijri || '') + '"></div></div><div class="acts"><button class="btn small primary" type="submit">حفظ</button><button class="btn small ghost danger" data-phd="' + p.id + '" type="button">حذف</button></div></form>'; }).join('<hr>') + '<button class="btn small ghost" id="phadd" type="button">+ دوحة جديدة</button>') +
      card('<h2>أيام اللقاءات</h2>' + (days.length ? '<ul class="rows">' + days.map(function (d) { return '<li><div><b>' + WD[d.weekday] + '</b><span>' + (d.kind === 'main' ? 'اللقاء الأساسي' : 'لقاء داعم') + ' · ' + esc(d.program || '') + '</span></div><button class="btn small ghost" data-mdd="' + d.id + '" type="button">حذف</button></li>'; }).join('') + '</ul>' : empty('ما فيه أيام')) + '<form id="mdf" class="inline"><select id="md1" aria-label="اليوم">' + WD.map(function (w, i) { return '<option value="' + i + '">' + w + '</option>'; }).join('') + '</select><select id="md2" aria-label="النوع"><option value="support">لقاء داعم</option><option value="main">اللقاء الأساسي</option></select><input id="md3" placeholder="اسم البرنامج" required><button class="btn small primary" type="submit">إضافة</button></form>') +
      card('<h2>بذرة الأسبوع (' + vals.length + ')</h2><p class="muted small">قيمة كل أسبوع وتحديها. الطالب يسجّل إنجازه، وولي الأمر يعتمد، ويأخذ ثمرته.</p>' + (vals.length ? '<ul class="rows">' + vals.map(function (v) { return '<li><div><b>' + esc(v.title) + '</b><span>' + esc(wkLabel(wk[v.week_id]) || 'بدون أسبوع') + (v.challenge ? ' · ' + esc(v.challenge) : '') + ' · +' + v.fruits + ' ثمرة</span></div><button class="btn small ghost" data-vd="' + v.id + '" type="button">حذف</button></li>'; }).join('') + '</ul>' : empty('ما فيه قيم مضافة')) +
        '<form id="vf"><div class="two"><div><label for="v1">الأسبوع</label><select id="v1">' + ws.filter(function (w) { return w.kind !== 'rest'; }).map(function (w) { return '<option value="' + w.id + '"' + (nextWeek(ws) && nextWeek(ws).id === w.id ? ' selected' : '') + '>' + esc(wkLabel(w)) + '</option>'; }).join('') + '</select></div><div><label for="v2">القيمة</label><input id="v2" required maxlength="40" placeholder="الصدق"></div></div><label for="v3">التحدي</label><input id="v3" maxlength="200" placeholder="قل الصدق في موقف صعب هذا الأسبوع"><label for="v4">الثمار</label><input id="v4" type="number" min="1" max="5" value="1"><button class="btn primary small" type="submit">إضافة</button></form>') +
      card('<h2>حدود المقر على الخريطة</h2><p class="body">اضغط على الخريطة لرسم حدود المقر نقطة نقطة (3 نقاط على الأقل). إذا ما رسمت حدود، يُستخدم نصف القطر.</p><div id="hqmap" class="hqmap"></div><p class="muted small" id="hqn">' + poly.length + ' نقطة</p><div class="acts wrap"><button class="btn small primary" id="hqs" type="button">حفظ الحدود</button><button class="btn small ghost" id="hqu" type="button">تراجع عن آخر نقطة</button><button class="btn small ghost" id="hqc" type="button">مسح الحدود</button></div>'));
    on('.phf', 'submit', async function (f, e) { e.preventDefault(); try { await q(sb.from('gh_phases').update({ name: f.name.value.trim(), starts_on: f.starts_on.value || null, ends_on: f.ends_on.value || null, starts_hijri: f.starts_hijri.value.trim() || null, ends_hijri: f.ends_hijri.value.trim() || null }).eq('id', Number(f.dataset.id))); toast('تم الحفظ'); } catch (x) { fail(x); } });
    on('[data-phd]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_phases').delete().eq('id', Number(b.dataset.phd))); VIEWS.setup(); } catch (x) { fail(x); } });
    document.getElementById('phadd').addEventListener('click', async function () { try { await q(sb.from('gh_phases').insert({ term_id: term.id, name: 'دوحة جديدة' })); VIEWS.setup(); } catch (x) { fail(x); } });
    on('[data-mdd]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_meeting_days').delete().eq('id', Number(b.dataset.mdd))); VIEWS.setup(); } catch (x) { fail(x); } });
    document.getElementById('mdf').addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_meeting_days').insert({ term_id: term.id, weekday: Number(val('md1')), kind: val('md2'), program: val('md3') })); VIEWS.setup(); } catch (x) { fail(x); } });
    on('[data-vd]', 'click', async function (b) { if (!sure(b)) return; try { await q(sb.from('gh_values').delete().eq('id', Number(b.dataset.vd))); VIEWS.setup(); } catch (x) { fail(x); } });
    document.getElementById('vf').addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_values').insert({ term_id: term.id, week_id: Number(val('v1')) || null, title: val('v2'), challenge: val('v3') || null, fruits: Number(val('v4')) || 1 })); toast('أضيفت القيمة'); VIEWS.setup(); } catch (x) { fail(x); } });
    try {
      var lcss = document.createElement('link'); lcss.rel = 'stylesheet'; lcss.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; if (!document.querySelector('link[href*="leaflet"]')) document.head.appendChild(lcss);
      await lib('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js', 'L');
      var c0 = poly.length ? poly[0] : [hq.lat || 26.084, hq.lng || 43.993], map = L.map('hqmap').setView(c0, 18), pts = poly.slice();
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 20, attribution: '© OpenStreetMap' }).addTo(map);
      if (hq.lat) L.circle([hq.lat, hq.lng], { radius: hq.fallback_radius_m || 150, color: '#7aa83a', weight: 1, fillOpacity: .05 }).addTo(map);
      var shape = L.polygon(pts, { color: '#1f7a3a' }).addTo(map), marks = L.layerGroup().addTo(map);
      function redraw() { shape.setLatLngs(pts); marks.clearLayers(); pts.forEach(function (p) { L.circleMarker(p, { radius: 5, color: '#1f7a3a' }).addTo(marks); }); document.getElementById('hqn').textContent = pts.length + ' نقطة' + (pts.length && pts.length < 3 ? ' — تحتاج 3 على الأقل' : ''); }
      redraw(); if (pts.length >= 3) map.fitBounds(shape.getBounds(), { padding: [20, 20] });
      map.on('click', function (e) { pts.push([+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)]); redraw(); });
      document.getElementById('hqu').addEventListener('click', function () { pts.pop(); redraw(); });
      document.getElementById('hqc').addEventListener('click', function () { pts = []; redraw(); });
      document.getElementById('hqs').addEventListener('click', async function () { if (pts.length && pts.length < 3) return toast('ارسم 3 نقاط على الأقل', true); var v = Object.assign({}, settings.hq || {}, { polygon: pts }); try { await q(sb.from('gh_settings').upsert({ key: 'hq', value: v, updated_at: new Date().toISOString() })); settings.hq = v; toast(pts.length ? 'حُفظت حدود المقر' : 'مُسحت الحدود، يُستخدم نصف القطر'); } catch (x) { fail(x); } });
    } catch (e) { var m = document.getElementById('hqmap'); if (m) m.innerHTML = '<p class="muted center">تعذّر تحميل الخريطة</p>'; }
  };

  /* ---------- منح الثمار (المدير) ---------- */
  var recordOld = VIEWS.record;
  VIEWS.record = async function () {
    await recordOld();
    if (!isAdmin() || !term) return; var r = await refs(), pad = main.querySelector('.pad'); if (!pad) return;
    pad.insertAdjacentHTML('beforeend', card('<h2>منح ثمرة</h2><p class="muted small">الثمار للإنجازات الكبيرة: التميز في مسابقة، خلق لافت، مبادرة.</p><form id="frf"><label for="fr1">الطالب</label><select id="fr1">' + r.students.map(function (s) { return '<option value="' + s.id + '">' + esc(s.full_name) + '</option>'; }).join('') + '</select><div class="two"><div><label for="fr2">عدد الثمار</label><input id="fr2" type="number" min="1" max="10" value="1"></div><div><label for="fr3">السبب</label><input id="fr3" required maxlength="100"></div></div><button class="btn primary" type="submit">منح</button></form>', 'lime'));
    document.getElementById('frf').addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_points').insert({ term_id: term.id, student_id: val('fr1'), title: val('fr3'), points: Number(val('fr2')) || 1, unit: 'fruit', recorded_by: prof.id })); toast('مُنحت الثمرة'); rain(); e.target.reset(); } catch (x) { fail(x); } });
  };

  /* ---------- التقارير: البرامج والمسابقات والرحلات + PDF ---------- */
  var reportsOld = VIEWS.reports;
  VIEWS.reports = async function () {
    await reportsOld();
    var pad = main.querySelector('.pad'); if (!pad) return;
    var ps = await q(sb.rpc('gh_programs_list')), trips = term ? await q(sb.from('gh_trips').select('id,title,status').eq('term_id', term.id)) : [], cs = await q(sb.from('gh_trip_consents').select('trip_id,status,club_confirmed'));
    var pr = await q(sb.from('gh_parent_ratings').select('rating,week_id')), avg = pr.length ? (pr.reduce(function (a, b) { return a + b.rating; }, 0) / pr.length).toFixed(1) : '—';
    var tools = pad.querySelector('.tools'); if (tools) tools.insertAdjacentHTML('beforeend', '<button class="btn small ghost" id="rpdf" type="button">طباعة / PDF</button>');
    pad.insertAdjacentHTML('beforeend', card('<h2>المسابقات والبرامج (' + ps.length + ')</h2>' + (ps.length ? '<div class="tbl"><table><thead><tr><th>العنوان</th><th>اللجنة</th><th>النوع</th><th>المسجلين</th><th>الحالة</th></tr></thead><tbody>' + ps.map(function (p) { return '<tr><td><b>' + esc(p.title) + '</b></td><td>' + esc(p.committee || '') + '</td><td>' + esc(CT[p.comp_type] || '') + '</td><td>' + num(p.count) + (p.seats ? ' / ' + num(p.seats) : '') + '</td><td>' + esc((PST[p.status] || [''])[0]) + '</td></tr>'; }).join('') + '</tbody></table></div><button class="btn small" id="rpcsv" type="button">تصدير Excel</button>' : empty('ما فيه برامج'))) +
      card('<h2>الرحلات والمبيت</h2>' + (trips.length ? '<ul class="rows">' + trips.map(function (t) { var c = cs.filter(function (x) { return x.trip_id === t.id; }); return '<li><div><b>' + esc(t.title) + '</b><span>' + esc(TST[t.status]) + ' · مرشحين ' + c.length + ' · موافقات ' + c.filter(function (x) { return x.status === 'approved'; }).length + ' · نهائي ' + c.filter(function (x) { return x.club_confirmed; }).length + '</span></div></li>'; }).join('') + '</ul>' : empty('لا يوجد'))) +
      card('<h2>تقييم أولياء الأمور</h2><div class="stats"><div><b>' + num(pr.length) + '</b><span>تقييم</span></div><div><b>' + esc(avg) + '</b><span>متوسط من 5</span></div></div>'));
    var rp = document.getElementById('rpdf'); if (rp) rp.addEventListener('click', function () { document.body.classList.add('rp'); window.print(); setTimeout(function () { document.body.classList.remove('rp'); }, 500); });
    var rc = document.getElementById('rpcsv'); if (rc) rc.addEventListener('click', function () { csvDl('مسابقات-غراس', [['العنوان', 'اللجنة', 'النوع', 'طريقة المشاركة', 'المسجلين', 'المقاعد', 'الحالة']].concat(ps.map(function (p) { return [p.title, p.committee, p.kind === 'competition' ? 'مسابقة' : 'برنامج', CT[p.comp_type], p.count, p.seats || '', (PST[p.status] || [''])[0]]; }))); });
  };

  /* ---------- الحسابات: استيراد ملف + طلبات التسجيل ---------- */
  var usersOld = VIEWS.users;
  VIEWS.users = async function () {
    await usersOld();
    var seg = document.getElementById('us'); if (!seg) return;
    var pend = 0; try { pend = (await q(sb.from('gh_join_requests').select('id').eq('status', 'pending'))).length; } catch (e) { }
    seg.insertAdjacentHTML('beforeend', '<button type="button" data-x="imp" aria-pressed="false">استيراد ملف</button><button type="button" data-x="join" aria-pressed="false">طلبات التسجيل' + (pend ? ' (' + pend + ')' : '') + '</button>');
    var box = document.getElementById('ub'), out = document.getElementById('uo');
    var r = await refs(), all = await q(sb.from('gh_profiles').select('id,username,full_name,role'));
    seg.querySelectorAll('[data-x]').forEach(function (b) { b.addEventListener('click', function () { seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); out.innerHTML = ''; (b.dataset.x === 'imp' ? usersImport : usersJoin)(box, out, r, all, function (list) { var h = creds(list); setTimeout(function () { var p = document.getElementById('pr'); if (p) p.addEventListener('click', function () { window.print(); }); out.scrollIntoView({ behavior: 'smooth' }); }, 0); return h; }).catch(fail); }); });
  };


  /* ================= v17: إعدادات الإشعارات + إشعارات الجوال + شريط الأخبار ================= */
  var NKINDS = {
    reminders: ['تذكير اللقاء', 'تذكير قبل لقاء الجمعة بيوم'],
    points: ['الدرجات والثمار', 'كل قطرة أو ثمرة أو خصم ينرصد'],
    tasks: ['مهامي اليومية', 'اعتماد أو رفض مهامك من ولي الأمر'],
    approvals: ['طلبات الاعتماد', 'مهمة أو تحدي قيمة سجّله ابنك وينتظر اعتمادك'],
    attendance: ['الحضور والغياب', 'نتيجة التحضير كل لقاء'],
    programs: ['المسابقات والبرامج', 'فتح التسجيل، إعلان النتائج، وإسناد التقييم'],
    goals: ['الأهداف', 'أهداف جديدة واعتمادها وتحققها'],
    trips: ['الرحلات والمبيت', 'الترشيح والموافقات والقائمة النهائية'],
    excuses: ['الاعتذارات', 'اعتذار جديد من طالب يحتاج رد'],
    join: ['طلبات التسجيل', 'طلب تسجيل جديد من الرابط العام'],
    news: ['أخبار النادي', 'كل خبر أو إعلان جديد']
  };
  function kindsFor() {
    var r = prof.role;
    if (r === 'student') return ['reminders', 'points', 'tasks', 'attendance', 'programs', 'goals', 'trips', 'news'];
    if (r === 'parent') return ['approvals', 'attendance', 'reminders', 'trips', 'points', 'news'];
    if (r === 'judge') return ['programs', 'news'];
    var k = ['reminders', 'programs', 'goals', 'news'];
    if (canScan()) k.splice(1, 0, 'excuses');
    if (isAdmin()) k = ['join', 'excuses', 'trips', 'goals', 'programs', 'reminders', 'news'];
    return k;
  }
  var swReg = null;
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  async function getReg() { if (swReg) return swReg; if (!('serviceWorker' in navigator)) return null; try { swReg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; } catch (e) { swReg = null; } return swReg; }
  function b64u(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  async function pushState() {
    if (!pushSupported()) return { ok: false, why: isIOS() && !standalone() ? 'ios' : 'nosupport' };
    if (Notification.permission === 'denied') return { ok: false, why: 'denied' };
    var reg = await getReg(); if (!reg) return { ok: false, why: 'nosupport' };
    var sub = await reg.pushManager.getSubscription(); return { ok: true, on: !!sub && Notification.permission === 'granted', sub: sub };
  }
  async function pushOn() {
    var reg = await getReg(); if (!reg) throw new Error('جهازك ما يدعم الإشعارات');
    var perm = await Notification.requestPermission(); if (perm !== 'granted') throw new Error('ما سمحت بالإشعارات. تقدر تفعلها من إعدادات المتصفح');
    var key = await q(sb.rpc('gh_push_public_key')); if (!key) throw new Error('الإشعارات غير جاهزة في الخادم، حاول بعد شوي');
    var sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) });
    var j = sub.toJSON();
    await q(sb.rpc('gh_push_subscribe', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_ua: navigator.userAgent.slice(0, 180) }));
  }
  async function pushOff() { var st = await pushState(); if (st.sub) { try { await q(sb.rpc('gh_push_unsubscribe', { p_endpoint: st.sub.endpoint })); } catch (e) { } await st.sub.unsubscribe(); } }
  async function loadPrefs() { return ((await q(sb.from('gh_notification_prefs').select('prefs').eq('user_id', prof.id)))[0] || {}).prefs || {}; }
  async function savePrefs(p) { await q(sb.from('gh_notification_prefs').upsert({ user_id: prof.id, prefs: p })); }
  function pushCardHtml(st) {
    var why = { ios: 'على الآيفون: افتح الموقع من Safari، اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية»، وافتح غراس من أيقونته وفعّل الإشعارات من هنا.', denied: 'الإشعارات مقفلة لهذا الموقع من إعدادات المتصفح. افتح إعدادات الموقع واسمح بالإشعارات، ثم ارجع هنا.', nosupport: 'المتصفح هذا ما يدعم إشعارات الجوال. جرّب Chrome أو Safari بعد إضافة التطبيق للشاشة الرئيسية.' };
    if (!st.ok) return '<div class="nst off"><b>إشعارات الجوال غير مفعّلة</b><p>' + why[st.why] + '</p></div>';
    return '<div class="nst ' + (st.on ? 'on' : 'off') + '"><b>' + (st.on ? 'مفعّلة على هذا الجهاز ✓' : 'غير مفعّلة على هذا الجهاز') + '</b><p>' + (st.on ? 'توصلك التنبيهات حتى والتطبيق مقفل.' : 'فعّلها عشان توصلك التنبيهات المهمة حتى والتطبيق مقفل.') + '</p></div><div class="acts wrap">' + (st.on ? '<button class="btn small" id="ptest" type="button">إرسال إشعار تجريبي</button><button class="btn small ghost" id="poff" type="button">إيقاف على هذا الجهاز</button>' : '<button class="btn primary" id="pon" type="button">تفعيل إشعارات الجوال</button>') + '</div>';
  }
  VIEWS.nset = async function () {
    var pr = await loadPrefs(), st = await pushState(), ks = kindsFor();
    var quietDef = prof.role === 'student', quiet = pr.quiet == null ? quietDef : pr.quiet === true;
    page('إعدادات الإشعارات', card('<h2>إشعارات الجوال</h2><div id="pcard">' + pushCardHtml(st) + '</div>') +
      card('<h2>وش يوصلك</h2><p class="muted small">اخترنا لك الأنسب لحسابك، وتقدر تغيّر. إشعارات الترشيح للرحلات وتنبيهات الغياب لولي الأمر توصل دائمًا.</p><div class="nk-list">' + ks.map(function (k) { return '<label class="nk"><span><b>' + NKINDS[k][0] + '</b><small>' + NKINDS[k][1] + '</small></span><input type="checkbox" role="switch" data-nk="' + k + '"' + (pr[k] === false ? '' : ' checked') + '></label>'; }).join('') + '</div>') +
      card('<h2>وقت الراحة</h2><label class="nk"><span><b>إيقاف إشعارات الجوال من 10 الليل إلى 6 الصباح</b><small>تنحفظ في صفحة الإشعارات وتشوفها الصبح.</small></span><input type="checkbox" role="switch" id="nq"' + (quiet ? ' checked' : '') + '></label>') +
      card('<h2>كل الإشعارات</h2><label class="nk"><span><b>إشعارات الجوال لحسابي</b><small>إذا قفلتها توصلك الإشعارات داخل التطبيق بس.</small></span><input type="checkbox" role="switch" id="npush"' + (pr.push === false ? '' : ' checked') + '></label><a class="btn ghost small" href="#notif">عرض إشعاراتي</a>'), true);
    function bindPush() {
      var on = document.getElementById('pon'), off = document.getElementById('poff'), t = document.getElementById('ptest');
      if (on) on.addEventListener('click', async function () { on.disabled = true; on.textContent = 'جارٍ التفعيل…'; try { await pushOn(); toast('تفعّلت إشعارات الجوال'); } catch (e) { fail(e); } document.getElementById('pcard').innerHTML = pushCardHtml(await pushState()); bindPush(); });
      if (off) off.addEventListener('click', async function () { try { await pushOff(); toast('توقفت على هذا الجهاز'); } catch (e) { fail(e); } document.getElementById('pcard').innerHTML = pushCardHtml(await pushState()); bindPush(); });
      if (t) t.addEventListener('click', async function () { t.disabled = true; try { await q(sb.rpc('gh_notify_test')); toast('انرسل، بيوصلك خلال ثواني'); } catch (e) { fail(e); } setTimeout(function () { t.disabled = false; }, 30000); });
    }
    bindPush();
    async function save(msg) { try { await savePrefs(pr); toast(msg || 'تم الحفظ'); } catch (e) { fail(e); } }
    on('[data-nk]', 'change', function (c) { pr[c.dataset.nk] = c.checked; save(); });
    document.getElementById('nq').addEventListener('change', function () { pr.quiet = this.checked; save(); });
    document.getElementById('npush').addEventListener('change', function () { pr.push = this.checked; save(); });
  };
  /* ربط الاشتراك بعد الدخول + بطاقة دعوة للتفعيل */
  async function pushSync() { try { var st = await pushState(); if (st.ok && st.on) { var j = st.sub.toJSON(); await q(sb.rpc('gh_push_subscribe', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_ua: navigator.userAgent.slice(0, 180) })); } return st; } catch (e) { return null; } }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  async function pushInvite() {
    var pad = main.querySelector('.pad'); if (!pad || document.getElementById('pinv')) return;
    if (lsGet('gh_pinv_' + prof.id)) return;
    var st = await pushSync(); if (!st || (st.ok && st.on) || st.why === 'denied' || st.why === 'nosupport') return;
    pad.insertAdjacentHTML('afterbegin', '<section class="card pinv" id="pinv"><div><b>لا يفوتك شي 🔔</b><p>' + (st.why === 'ios' ? 'أضف غراس للشاشة الرئيسية من زر المشاركة، وبعدها فعّل الإشعارات.' : 'فعّل إشعارات الجوال عشان توصلك التذكيرات والنتائج والموافقات.') + '</p></div><div class="acts">' + (st.ok ? '<button class="btn small primary" id="pinvon" type="button">تفعيل</button>' : '<a class="btn small primary" href="#nset">الطريقة</a>') + '<button class="btn small ghost" id="pinvx" type="button" aria-label="إخفاء">لاحقًا</button></div></section>');
    var x = document.getElementById('pinvx'); x.addEventListener('click', function () { lsSet('gh_pinv_' + prof.id, '1'); document.getElementById('pinv').remove(); });
    var o = document.getElementById('pinvon'); if (o) o.addEventListener('click', async function () { o.disabled = true; try { await pushOn(); toast('تفعّلت إشعارات الجوال'); document.getElementById('pinv').remove(); } catch (e) { o.disabled = false; fail(e); } });
  }
  var notifOld2 = VIEWS.notif;
  VIEWS.notif = async function () {
    await notifOld2();
    var pad = main.querySelector('.pad'); if (!pad) return;
    pad.insertAdjacentHTML('afterbegin', '<a class="btn ghost small set-link" href="#nset">⚙️ إعدادات الإشعارات</a>');
  };

  /* ---------- شريط الأخبار ---------- */
  var TKC = { 'إعلان': 'ann', 'نتائج': 'res', 'مواعيد': 'date', 'تسجيل': 'reg', 'تقرير': 'rep' };
  function tickerHtml(items, inApp) {
    if (!items || !items.length) return '';
    var one = items.map(function (n) { return '<' + (inApp ? 'a href="#news"' : 'span') + ' class="tk-i"><em class="tk-c ' + (TKC[n.category] || 'ann') + '">' + esc(n.category || 'إعلان') + '</em>' + esc(n.title) + '</' + (inApp ? 'a' : 'span') + '>'; }).join('<i class="tk-dot" aria-hidden="true"></i>');
    var dur = Math.max(18, items.reduce(function (a, n) { return a + String(n.title).length; }, 0) * 0.32);
    return '<div class="ticker' + (inApp ? ' in' : '') + '" role="region" aria-label="شريط أخبار النادي"><span class="tk-h"><i aria-hidden="true"></i>أخبار غراس</span><div class="tk-v"><div class="tk-t" style="--d:' + dur.toFixed(0) + 's"><div class="tk-g">' + one + '<i class="tk-dot" aria-hidden="true"></i></div><div class="tk-g" aria-hidden="true">' + one + '<i class="tk-dot" aria-hidden="true"></i></div></div></div></div>';
  }
  var tkTimer = null;
  async function tickerLoad(inApp) {
    var r = await sb.rpc('gh_ticker'); var items = (r && r.data) || [];
    if (inApp) {
      var el = document.getElementById('tkbar');
      if (!el) { el = document.createElement('div'); el.id = 'tkbar'; top.insertAdjacentElement('afterend', el); }
      el.innerHTML = tickerHtml(items, true); el.hidden = !items.length;
      clearInterval(tkTimer); tkTimer = setInterval(function () { if (prof) tickerLoad(true); }, 300000);
    } else {
      var lg = main.querySelector('.login'); if (lg && items.length && !lg.querySelector('.ticker')) lg.insertAdjacentHTML('afterbegin', tickerHtml(items, false));
    }
  }
  var startOld = start;
  start = function () { startOld(); tickerLoad(true).catch(function () { }); getReg().then(function () { pushSync(); }); };
  var loginOld = viewLogin;
  viewLogin = function (msg) { var el = document.getElementById('tkbar'); if (el) el.remove(); clearInterval(tkTimer); loginOld(msg); tickerLoad(false).catch(function () { }); };
  var homeOld2 = VIEWS.home;
  VIEWS.home = async function () { await homeOld2(); pushInvite(); };
  ['kid', 'dash', 'judge'].forEach(function (k) { var o = VIEWS[k]; VIEWS[k] = async function (a) { await o(a); pushInvite(); }; });

  /* نشر خبر: خيار شريط الأخبار + إدارة الأخبار */
  var newsaddOld = VIEWS.newsadd;
  VIEWS.newsadd = async function () {
    await newsaddOld();
    var f = document.getElementById('nf'); if (!f) return;
    var cat = document.getElementById('nc'); if (cat && !/تسجيل/.test(cat.innerHTML)) cat.insertAdjacentHTML('beforeend', '<option>تسجيل</option>');
    f.querySelector('button[type=submit]').insertAdjacentHTML('beforebegin', '<label class="check"><input type="checkbox" id="ntk" checked> يظهر في شريط الأخبار (للجميع وفي صفحة الدخول)</label><label for="ntu">يختفي من الشريط بعد (اختياري)</label><input id="ntu" type="date">');
  };
  var newsOld = VIEWS.news;
  VIEWS.news = async function () {
    await newsOld();
    if (!isStaff()) return;
    var rows = await q(sb.from('gh_news').select('id,title,ticker,ticker_until,published').order('published_at', { ascending: false }).limit(30));
    main.querySelector('.pad').insertAdjacentHTML('afterbegin', card('<h2>شريط الأخبار</h2><p class="muted small">اختر الأخبار اللي تظهر في الشريط أعلى التطبيق وفي صفحة الدخول.</p>' + (rows.length ? '<div class="nk-list">' + rows.map(function (n) { return '<label class="nk"><span><b>' + esc(n.title) + '</b>' + (n.ticker_until ? '<small>حتى ' + esc(when(n.ticker_until)) + '</small>' : '') + '</span><input type="checkbox" role="switch" data-tk="' + n.id + '"' + (n.ticker ? ' checked' : '') + '></label>'; }).join('') + '</div>' : empty('انشر خبر أول')) + '<a class="btn small primary" href="#newsadd">+ خبر جديد</a>'));
    on('[data-tk]', 'change', async function (c) { try { await q(sb.from('gh_news').update({ ticker: c.checked }).eq('id', Number(c.dataset.tk))); toast(c.checked ? 'ظهر في الشريط' : 'انشال من الشريط'); tickerLoad(true); } catch (e) { c.checked = !c.checked; fail(e); } });
  };

  /* إخفاء القائمة أثناء الكتابة وعند النزول بالصفحة (الجوال) */
  (function () {
    var lastY = window.scrollY, ticking = false, mq = window.matchMedia('(max-width:899px)');
    function isField(el) { return el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]),textarea,select,[contenteditable=true]'); }
    document.addEventListener('focusin', function (e) { if (mq.matches && isField(e.target)) document.body.classList.add('typing'); });
    document.addEventListener('focusout', function () { setTimeout(function () { if (!isField(document.activeElement)) document.body.classList.remove('typing'); }, 60); });
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, d = y - lastY;
        if (!mq.matches || y < 80) document.body.classList.remove('nav-hide');
        else if (d > 8) document.body.classList.add('nav-hide');
        else if (d < -8) document.body.classList.remove('nav-hide');
        if (Math.abs(d) > 8) lastY = y; ticking = false;
      });
    }, { passive: true });
    window.addEventListener('hashchange', function () { document.body.classList.remove('nav-hide'); });
  })();
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') { prof = null; cache = {}; } });
  boot(false);
})();
