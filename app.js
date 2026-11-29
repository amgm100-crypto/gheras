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
  var STAFF = [['dash', 'لوحة البيانات'], ['record', 'رصد الدرجات'], ['attend', 'تحضير اللقاء'], ['reports', 'التقارير'], ['leader', 'الأوائل']];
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

  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') { prof = null; cache = {}; } });
  boot(false);
})();
