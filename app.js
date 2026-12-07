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
    evaluate: '<path d="M9 5h10M9 12h10M9 19h10"/><path d="M4 5l1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2"/>',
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
      var u = document.getElementById('u').value.trim().toLowerCase(), p = document.getElementById('p').value;
      var r = await sb.auth.signInWithPassword({ email: u.indexOf('@') > 0 ? u : u + '@' + DOMAIN, password: p });
      b.disabled = false;
      if (r.error) { document.getElementById('le').textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة'; return; }
      boot(true);
    });
  }
  function viewChangePw() {
    top.hidden = true; tabsEl.hidden = true; sideEl.hidden = true; leavesOff(); document.body.className = '';
    main.innerHTML = '<div class="login"><div class="login-hero"><h1>أهلًا ' + esc(prof.full_name) + '</h1><p>اختر كلمة مرور خاصة فيك قبل المتابعة</p></div>' +
      '<form id="cf" class="sheet"><h2>كلمة مرور جديدة</h2><label for="n1">كلمة المرور الجديدة (8 خانات على الأقل)</label><input id="n1" type="password" autocomplete="new-password" dir="ltr" minlength="8" required>' +
      '<label for="n2">أعد كتابتها</label><input id="n2" type="password" autocomplete="new-password" dir="ltr" minlength="8" required><p id="ce" class="err" role="alert"></p><button class="btn primary" type="submit">حفظ والمتابعة</button></form></div>';
    document.getElementById('cf').addEventListener('submit', async function (e) {
      e.preventDefault(); var a = document.getElementById('n1').value, b = document.getElementById('n2').value, er = document.getElementById('ce');
      if (a !== b) { er.textContent = 'الكلمتان غير متطابقتين'; return; }
      var r = await sb.auth.updateUser({ password: a });
      if (r.error) { er.textContent = r.error.message; return; }
      try { await q(sb.rpc('gh_password_changed')); prof.must_change_password = false; if (!started) start(); else { top.hidden = false; tabsEl.hidden = false; sideEl.hidden = false; leavesOn(); document.body.className = 'role-' + prof.role; location.hash = ''; route(); } } catch (x) { fail(x); }
    });
  }
  async function boot(isLogin) {
    try {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) return viewLogin();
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
  var CLUB = [['news', 'أخبار النادي'], ['notif', 'الإشعارات']], ME = [['pw', 'تغيير كلمة المرور']];
  var STAFF = [['dash', 'لوحة البيانات'], ['record', 'رصد الدرجات'], ['attend', 'تحضير اللقاء'], ['reports', 'التقارير'], ['evaluate', 'تقييم البرامج'], ['leader', 'الأوائل']];
  var NAV = {
    student: [['main', [['home', 'بستاني'], ['points', 'درجاتي'], ['leader', 'الأوائل'], ['checkin', 'التحضير بالموقع']]], ['club', CLUB], ['me', [['mydata', 'لوحتي وبياناتي']].concat(ME)]],
    parent: [['main', [['kid', 'ابني'], ['approve', 'الاعتماد'], ['leader', 'الأوائل']]], ['club', CLUB], ['me', ME]],
    supervisor: [['main', STAFF], ['club', CLUB.concat([['newsadd', 'نشر خبر']])], ['me', ME]],
    director: [['main', STAFF], ['admin', [['users', 'الحسابات'], ['setup', 'الإعدادات']]], ['club', CLUB.concat([['newsadd', 'نشر خبر']])], ['me', ME]],
    judge: [['main', [['judge', 'التقييم']]], ['club', CLUB], ['me', ME]]
  };
  NAV.admin = NAV.director;
  function flat() { var o = []; NAV[prof.role].forEach(function (g) { o = o.concat(g[1]); }); return o; }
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
    sideEl.innerHTML = '<div class="side-h"><img src="icons/icon-192.png" alt=""><b>نادي غراس</b></div><nav aria-label="أقسام الموقع">' + NAV[prof.role].map(function (g) { return '<h3>' + G[g[0]] + '</h3>' + g[1].map(function (t) { return '<a href="#' + t[0] + '"' + (t[0] === id ? ' aria-current="page"' : '') + '>' + ic(t[0]) + '<span>' + esc(t[1]) + '</span></a>'; }).join(''); }).join('') + '</nav><div class="side-foot"><img src="icons/nukhba.png" alt="نادي النخبة المسائي"><span>مع غراس الكل في حماس</span></div>';
    if (evOff) { evOff(); evOff = null; }
    drawer(false); loading(); window.scrollTo(0, 0);
    Promise.resolve(VIEWS[id]()).then(fx).catch(fail);
  }
  var COVERS = { 'التقارير': ['20', 'متابعة كل طالب بالأرقام'], 'الحسابات': ['06', 'كل حسابات النادي في مكان واحد'], 'الإعدادات': ['17', ''], 'سجل درجاتي': ['13', 'كل قطرة محسوبة'], 'الإشعارات': ['14', ''], 'نشر خبر': ['09', ''], 'التقييم': ['01', ''], 'ابني': ['16', ''], 'الاعتماد': ['18', ''], 'أخبار النادي': ['09', 'كل جديد في غراس'], 'الأوائل': ['01', 'التميّز يُسقى كل أسبوع'], 'التحضير بالموقع': ['02', ''], 'المزيد': ['16', 'مع غراس الكل في حماس'], 'لوحة البيانات': ['15', 'نبض النادي في صفحة واحدة'], 'تحضير اللقاء': ['07', ''], 'رصد الدرجات': ['03', ''], 'بانتظار اعتمادك': ['18', 'اعتمادك يسقي بستانه'], 'لوحتي': ['12', ''] };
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
    document.getElementById('nf').addEventListener('submit', async function (e) { e.preventDefault(); try { await q(sb.from('gh_news').insert({ title: document.getElementById('nt').value.trim(), category: document.getElementById('nc').value, body: document.getElementById('nb').value.trim(), pinned: document.getElementById('np').checked, published: true, published_by: prof.id, published_at: new Date().toISOString() })); toast('تم النشر'); location.hash = '#news'; } catch (x) { fail(x); } });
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
    page('التحضير بالموقع', card('<h2>' + esc(hq.name || 'مقر النادي') + '</h2><p class="body">اضغط الزر وأنت داخل المقر. الموقع يُقرأ لحظة التحضير فقط.</p><button class="btn primary big" id="ci" type="button">سجّل حضوري الآن</button><p id="cr" class="muted center" role="status"></p>'), true);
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
      box.innerHTML = card('<ul class="rows att">' + ss.map(function (s) { var a = by[s.id]; return '<li><div><b>' + esc(s.full_name) + '</b><span>' + (a ? (a.method === 'self' ? 'حضّر نفسه' : 'رصد المشرف') : 'لم يُرصد') + '</span></div><div class="seg thin" data-s="' + s.id + '">' + ['early', 'asr', 'maghrib', 'excused', 'absent'].map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (a && a.status === k) + '">' + ATT_AR[k] + '</button>'; }).join('') + '</div></li>'; }).join('') + '</ul>');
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
        '<label for="or">نوع الحساب</label><select id="or"><option value="student">طالب</option><option value="parent">ولي أمر</option><option value="supervisor">مشرف لجنة</option><option value="judge">مقيّم</option><option value="director">مدير النادي</option>' + (prof.role === 'admin' ? '<option value="admin">مدير نظام</option>' : '') + '</select>' +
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

  VIEWS.judge = function () { page('التقييم', card('<h2>قريبًا</h2><p class="body">صفحات تقييم المسابقات تنضاف في الإصدار القادم.</p>')); };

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
      '<nav class="ev-nav"><div id="evnav"></div></nav><div id="evpart"></div><div id="evlist"></div>' +
      '<section class="ev-sum"><h2>محضر التقييم</h2><p>يُبنى تلقائيًا من التقييمات والملاحظات أعلاه — انسخه وألصقه في مجموعة المشرفين، أو صدّر التقرير كاملًا بشعار النادي.</p><button class="ev-btn" type="button" id="evcopy">نسخ المحضر</button> <span id="evcopied" class="muted small"></span><pre id="evmin"></pre></section>' +
      '<div id="evrep" aria-hidden="true"></div></div>';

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
      document.getElementById('evnav').innerHTML = (mine ? '<button type="button" class="mine" data-go="' + mine.id + '">لجنتي</button>' : '') + S.secs.map(function (c) { return '<button type="button" data-go="' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '<button type="button" data-go="evsum">المحضر</button>';
      var keep = document.activeElement && document.activeElement.closest && document.activeElement.closest('textarea.ev-note, .ev-pf input, .ev-supf input, form.ev-add input') ? document.activeElement : null;
      if (keep) { var kid = keep.dataset.k || null; }
      host.innerHTML = S.secs.map(function (c, ci) {
        var l = plist(c.id), e = can(c.id) && !RES(), s = 0, k = 0;
        l.forEach(function (p) { total++; var v = pval(p.id); if (v) { s += v; k++; rated++; } });
        var sup = S.editSup === c.id ? '<form class="ev-supf" data-c="' + c.id + '"><input maxlength="80" value="' + esc(c.supervisor) + '" aria-label="اسم المشرف المسؤول"><button>حفظ</button><button type="button" class="ghost" data-supx="1">إلغاء</button></form>' :
          'المشرف المسؤول: ' + esc(c.supervisor) + (e ? '<button type="button" class="ev-ic" data-sup="' + c.id + '" aria-label="تعديل اسم المشرف" title="تعديل اسم المشرف">✎</button>' : '') + ' · ' + l.length + ' برامج';
        var rows = l.map(function (p, i) {
          if (S.editing === p.id) return '<tr class="editrow"><td class="n">' + (i + 1) + '</td><td colspan="5">' + pform(c.id, p, 'edit') + '</td></tr>';
          var r = S.rates[p.id], A = RES() ? agg(p.id) : null;
          return '<tr><td class="n">' + (i + 1) + '</td><td><div class="pn">' + esc(p.name) + (p.is_default ? '' : '<span class="new">مضاف</span>') + '</div>' + (p.details ? '<div class="pd">' + esc(p.details) + '</div>' : '') + '</td><td class="w">' + esc(p.when_text) + '</td>' +
            (A ? '<td class="rt"><div class="ev-res">' + (A.n ? '<span class="pill" style="background:' + EV.RC[lvl(A.avg)] + '">' + A.avg.toFixed(1) + ' / 4</span><small>' + A.n + ' مقيّم</small><div class="ev-dist">' + [4, 3, 2, 1].filter(function (v) { return A.d[v]; }).map(function (v) { return '<span>' + EV.R[v] + ' ×' + A.d[v] + '</span>'; }).join('') + '</div>' : '<small>لم يُقيَّم بعد</small>') + '</div></td><td class="nt">' + (A.notes.length ? '<ul class="ev-notes">' + A.notes.map(function (x) { return '<li><b>' + esc(x.by_name || 'مشرف') + ':</b> ' + esc(x.note) + '</li>'; }).join('') + '</ul>' : '') + '</td>' :
            '<td class="rt"><div class="ev-rate" data-k="' + esc(p.id) + '">' + [4, 3, 2, 1].map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="' + (!!r && r.value === v) + '">' + EV.R[v] + '</button>'; }).join('') + '</div></td>' +
            '<td class="nt"><textarea class="ev-note" data-k="' + esc(p.id) + '" rows="1" maxlength="600" placeholder="ملاحظتك على البرنامج…">' + esc(r && r.note || '') + '</textarea></td>') +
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
      if (kid) { var t2 = host.querySelector('textarea.ev-note[data-k="' + CSS.escape(kid) + '"]'); if (t2) { t2.value = keep.value; t2.focus(); } }
    }
    var root = main.querySelector('.ev');
    draw();
    if (mine && !isAdmin()) setTimeout(function () { var el = document.getElementById('sec-' + mine.id); if (el) el.scrollIntoView({ block: 'start' }); }, 50);

    /* writes */
    async function act(p, ok) { try { await q(p); if (ok) toast(ok); } catch (e) { fail(e); await load(); draw(); } }
    async function setRate(pid, patch) {
      var cur = Object.assign({ program_id: pid, value: 0, note: '' }, S.rates[pid] || {}, patch, { by_user: prof.id, updated_at: new Date().toISOString() });
      cur.by_name = prof.full_name; S.rates[pid] = cur; S.allRates = S.allRates.filter(function (x) { return !(x.program_id === pid && x.by_user === prof.id); }).concat([cur]); draw();
      await act(sb.from('gh_eval_ratings').upsert({ program_id: pid, value: cur.value, note: cur.note, by_user: prof.id, by_name: prof.full_name, updated_at: cur.updated_at }, { onConflict: 'program_id,by_user' }));
    }
    var val = function (f, n) { return f.querySelector('[name=' + n + ']').value.trim().slice(0, n === 'w' ? 120 : n === 'd' ? 300 : 200); };
    root.addEventListener('click', async function (e) {
      var g = e.target.closest('[data-go]'); if (g) { var el = document.getElementById(g.dataset.go === 'evsum' ? 'evmin' : 'sec-' + g.dataset.go); if (el) el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); return; }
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
    root.addEventListener('keydown', function (e) { var f = e.target.closest('.ev-pf'); if (f && e.key === 'Enter') { e.preventDefault(); var bb = f.querySelector('[data-act=add],[data-act=save]'); if (bb) bb.click(); } if (f && e.key === 'Escape' && S.editing) { S.editing = null; draw(); } });
    var timers = {};
    root.addEventListener('input', function (e) { var t = e.target.closest('textarea.ev-note'); if (!t) return; clearTimeout(timers[t.dataset.k]); timers[t.dataset.k] = setTimeout(function () { setRate(t.dataset.k, { note: t.value.trim().slice(0, 600) }); }, 700); });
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

  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') { prof = null; cache = {}; } });
  boot(false);
})();
