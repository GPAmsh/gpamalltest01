/* 5번 시안 화면 효과. index.html, products.html이 함께 사용.
   이 파일이 없어도 페이지는 그대로 동작하고, 기기에서 '동작 줄이기'를 켜면 효과를 쓰지 않음. */
(function () {
  if (!Element.prototype.animate || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)) };
  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  var mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;

  function rise(el, delay, y) {
    el.animate([{ opacity: 0, transform: 'translateY(' + (y || 24) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: 600, delay: delay || 0, easing: EASE, fill: 'backwards' });
  }

  /* 1. 스크롤하면 제목과 카드가 차례로 올라오며 나타남 */
  var io = new IntersectionObserver(function (es) {
    var n = 0;
    es.forEach(function (e) {
      var past = e.boundingClientRect.bottom < 0;
      if (!e.isIntersecting && !past) return;
      io.unobserve(e.target); e.target.style.opacity = '';
      if (!past) rise(e.target, Math.min(n++, 6) * 80);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  var targets = all('.ban-h,.ban ul,.how .eye,.how h2,.how li,.best .list-h,.best .row,.app-s header,.app-s li,.app-p .w>div,.info header,.info li,.info .faq details,.cta .w>div');
  targets.forEach(function (el) { el.style.opacity = 0; io.observe(el) });
  /* 빠르게 지나친 항목은 스크롤이 멈춘 뒤 효과 없이 바로 보이게 함 */
  var still;
  addEventListener('scroll', function () {
    clearTimeout(still);
    still = setTimeout(function () {
      targets = targets.filter(function (el) {
        if (el.style.opacity !== '0') return false;
        if (el.getBoundingClientRect().bottom >= 0) return true;
        io.unobserve(el); el.style.opacity = ''; return false;
      });
    }, 150);
  }, { passive: true });
  addEventListener('beforeprint', function () { targets.forEach(function (el) { el.style.opacity = '' }) });

  /* 메인배너 숫자(.cu)가 0부터 HTML에 적힌 숫자까지 올라감. COUNT 밀리초 안에 반드시 끝남 */
  var COUNT = 1500;
  function countUp(el) {
    var end = el.dataset.end || (el.dataset.end = el.textContent), t0 = performance.now();
    clearTimeout(el.cuEnd); cancelAnimationFrame(el.cuRun);
    (function step() {
      var t = Math.min((performance.now() - t0) / COUNT, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
      if (t < 1) el.cuRun = requestAnimationFrame(step);
    })();
    el.cuEnd = setTimeout(function () { cancelAnimationFrame(el.cuRun); el.textContent = end }, COUNT);
  }

  /* 2. 메인배너: 화면이 바뀔 때 문구와 아이콘이 순서대로 등장 */
  function enter(hv) {
    all('.cu', hv).forEach(countUp);
    all('.bub,.cmp,h1,.w>p:not(.bub):not(.cmp),.chips', hv).forEach(function (el, i) { rise(el, 80 + i * 80, 18) });
    all('.tiles li', hv).forEach(function (el, i) { rise(el, 260 + i * 45, 18) });
    all('.stats li', hv).forEach(function (el, i) { rise(el, 560 + i * 80, 14) });
  }
  all('.hv').forEach(function (hv) {
    if (!hv.hidden) enter(hv);
    new MutationObserver(function () { if (!hv.hidden) enter(hv) }).observe(hv, { attributes: true, attributeFilter: ['hidden'] });
  });

  /* 3. 메인배너 두 번째 화면: 마우스를 따라 뒤쪽 상품 이미지가 살짝 움직임 */
  var hero = document.querySelector('.hero'), wall = document.querySelector('.wall');
  if (mouse && wall && hero) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      wall.style.translate = ((e.clientX - r.left) / r.width - .5) * -28 + 'px ' + ((e.clientY - r.top) / r.height - .5) * -20 + 'px';
    });
    hero.addEventListener('pointerleave', function () { wall.style.translate = '' });
  }

  /* 4. 셀러차트 카드: 마우스 위치에 따라 살짝 기울어짐 */
  if (mouse) all('.app-s li').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg)';
    });
    c.addEventListener('pointerleave', function () { c.style.transform = '' });
  });

  /* 5. 스크롤에 맞춰 플레이트업 휴대폰 두 대가 엇갈려 움직이고, 헤더에 그림자가 생김 */
  var hd = document.querySelector('.hd'), ph = document.querySelector('.ph'), phones = all('.ph img'), wait = false;
  function onScroll() {
    wait = false;
    hd.classList.toggle('up', scrollY > 60);
    if (!ph) return;
    var r = ph.getBoundingClientRect(), t = (innerHeight - r.top) / (innerHeight + r.height);
    if (t < 0 || t > 1) return;
    phones[0].style.translate = '0 ' + (t * 48).toFixed(1) + 'px';
    phones[1].style.translate = '0 ' + ((1 - t) * 48).toFixed(1) + 'px';
  }
  addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(onScroll) } }, { passive: true });
  onScroll();

  /* 6. 자주묻는 질문: 답변이 부드럽게 펼쳐지고 접힘 */
  all('.faq details').forEach(function (d) {
    var p = d.querySelector('summary').nextElementSibling, run = null;
    d.querySelector('summary').addEventListener('click', function (e) {
      e.preventDefault();
      if (run) return;
      var open = !d.open; d.open = true; p.style.overflow = 'hidden';
      var full = { height: p.offsetHeight + 'px', paddingBottom: getComputedStyle(p).paddingBottom, opacity: 1 }, none = { height: '0px', paddingBottom: '0px', opacity: 0 };
      run = p.animate(open ? [none, full] : [full, none], { duration: 240, easing: 'ease-out', fill: 'forwards' });
      setTimeout(function () { d.open = open; run.cancel(); p.style.overflow = ''; run = null }, 250);
    });
  });

  /* 7. 전체상품: 카테고리, 정렬, 보기 방식을 바꾸거나 더 보기를 누르면 상품이 차례로 나타남 */
  var list = document.querySelector('.all #list');
  if (list) {
    var before = [];
    var pop = function (onlyNew) {
      var now = all('.row:not([hidden])', list), n = 0;
      now.forEach(function (r) {
        var b = r.getBoundingClientRect();
        if ((onlyNew && before.indexOf(r) > -1) || b.top > innerHeight || b.bottom < 0) return;
        rise(r, Math.min(n++, 11) * 35, 16);
      });
      before = now;
    };
    pop();
    addEventListener('hashchange', function () { pop() });
    document.querySelector('#sort').addEventListener('change', function () { pop() });
    all('[data-view]').forEach(function (b) { b.addEventListener('click', function () { pop() }) });
    document.querySelector('button#more').addEventListener('click', function () { pop(true) });
  }
})();
