// 여는 페이지 — 주소(# 또는 ? 뒤)를 앱 주소로 바꿔 앱을 열어 본다. 값은 이 기기 밖으로 보내지 않는다.
// 주소 모양은 앱 mobile/src/links/build.ts 와 같다(시험 mobile/src/links/webGo.test.ts 가 둘을 맞춘다).
(function (w, d) {
  var APPS = {
    '': { scheme: 'courtmate', pkg: 'app.courtmate' },
    dev: { scheme: 'courtmate-dev', pkg: 'app.courtmate.dev' },
    preview: { scheme: 'courtmate-preview', pkg: 'app.courtmate.preview' }
  };
  var TOKEN = /^\/(?:(dev|preview)\/)?(invite|guest)\/([0-9a-fA-F]{32})$/;
  var MEET = /^\/(?:(dev|preview)\/)?rsvp\/([A-Za-z0-9_-]{1,64})\/(\d{4}-\d{2}-\d{2})(?:\/(?:s(\d{1,2})|m([A-Za-z0-9_-]{1,64})))?$/;

  function parse(loc) {
    var raw = loc.hash.indexOf('#/') === 0 ? loc.hash.slice(1) : loc.search.indexOf('?/') === 0 ? loc.search.slice(1).split('&')[0] : '';
    var m = TOKEN.exec(raw);
    if (m) return { app: APPS[m[1] || ''], path: m[2] + '/' + m[3].toLowerCase() };
    m = MEET.exec(raw);
    if (!m) return null;
    return { app: APPS[m[1] || ''], path: 'rsvp?club=' + m[2] + '&date=' + m[3] + (m[4] ? '&s=' + m[4] : m[5] ? '&m=' + m[5] : '') };
  }

  // 앱이 없으면 이 페이지로 되돌아오되 다시 시도하지 않는다(n=1)
  function stayUrl(loc) {
    var base = loc.origin + loc.pathname;
    return loc.hash.indexOf('#/') === 0 ? base + '?n=1' + loc.hash : base + loc.search.split('&')[0] + '&n=1';
  }

  function appUrl(link, ua, fallback) {
    if (!/Android/i.test(ua)) return link.app.scheme + '://' + link.path;
    return 'intent://' + link.path + '#Intent;scheme=' + link.app.scheme + ';package=' + link.app.pkg +
      (fallback ? ';S.browser_fallback_url=' + encodeURIComponent(fallback) : '') + ';end';
  }

  var link = parse(w.location);
  if (!link) return;
  var ua = w.navigator.userAgent;
  var open = d.getElementById('open');
  open.href = appUrl(link, ua, stayUrl(w.location));
  open.hidden = false;
  // 저절로 열기는 안드로이드와 카카오톡 인앱만 — 아이폰 Safari 는 앱이 없으면 「주소가 올바르지 않음」 알림을 띄운다
  var auto = /Android/i.test(ua) || /(iPhone|iPad|iPod).*KAKAOTALK/i.test(ua);
  if (auto && !/[?&]n=1(&|$)/.test(w.location.search)) w.location.href = open.href;
})(window, document);
