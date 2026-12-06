(function () {
  var root = document.documentElement;
  var isKo = (root.getAttribute('lang') || 'ko').indexOf('ko') === 0;

  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

  // 라이트/다크 전환
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store('theme', next);
    });
  });

  // 언어 전환 시 선택 기억
  document.querySelectorAll('[data-lang-switch]').forEach(function (a) {
    a.addEventListener('click', function () { store('lang', a.getAttribute('data-lang-switch')); });
  });

  // 필터 + 검색 (프로젝트 목록, 글 목록)
  document.querySelectorAll('[data-filterable]').forEach(function (scope) {
    var buttons = scope.querySelectorAll('[data-filter]');
    var items = scope.querySelectorAll('[data-item]');
    var search = scope.querySelector('[data-search]');
    var empty = scope.querySelector('[data-empty]');
    var current = 'all';

    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      var shown = 0;
      items.forEach(function (el) {
        var okType = current === 'all' || el.getAttribute('data-type') === current;
        var okText = !q || (el.getAttribute('data-text') || '').toLowerCase().indexOf(q) !== -1;
        var show = okType && okText;
        el.hidden = !show;
        if (show) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        current = b.getAttribute('data-filter');
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);

    // 주소의 ?cat= 값으로 처음 필터 선택
    var param = new URLSearchParams(location.search).get('cat');
    if (param) {
      buttons.forEach(function (b) { if (b.getAttribute('data-filter') === param) b.click(); });
    }
  });

  // 출시 상태 배지: 포트폴리오의 status.json 하나를 읽어 그림 (못 읽으면 기존 글자 유지)
  var statusBoxes = document.querySelectorAll('[data-status-key]');
  if (statusBoxes.length && window.fetch) {
    fetch('/portfolio/status.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.projects) return;
        var lang = isKo ? 'ko' : 'en';
        statusBoxes.forEach(function (box) {
          var p = d.projects[box.getAttribute('data-status-key')];
          if (!p) return;
          var badges = ['android', 'ios', 'web'].filter(function (k) { return p[k] && d.statuses[p[k]]; }).map(function (k) {
            var st = d.statuses[p[k]];
            var b = document.createElement('span');
            b.className = 'st-badge st-' + p[k];
            b.title = st['desc_' + lang] || '';
            var plat = document.createElement('span');
            plat.className = 'st-plat';
            plat.textContent = (d.platforms[k] && d.platforms[k][lang]) || k;
            var dot = document.createElement('span');
            dot.className = 'st-dot';
            dot.setAttribute('aria-hidden', 'true');
            b.appendChild(plat);
            b.appendChild(dot);
            b.appendChild(document.createTextNode(st[lang] || p[k]));
            return b;
          });
          if (!badges.length) return;
          box.textContent = '';
          badges.forEach(function (b) { box.appendChild(b); });
        });
      })
      .catch(function () {});
  }

  // 코드 블록 복사 버튼
  document.querySelectorAll('.prose pre').forEach(function (pre) {
    var wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = isKo ? '복사' : 'Copy';
    btn.addEventListener('click', function () {
      var text = pre.innerText;
      var done = function () {
        btn.textContent = isKo ? '복사됨' : 'Copied';
        setTimeout(function () { btn.textContent = isKo ? '복사' : 'Copy'; }, 1500);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
    });
    wrap.appendChild(btn);
  });
})();
