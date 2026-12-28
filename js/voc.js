/* 1:1 문의 팝업. '1:1 문의' 링크(/cs/voc)를 누르면 페이지 이동 대신 팝업을 엶.
   시안이라 입력한 내용을 어디에도 보내거나 저장하지 않음 */
(function () {
  if (!window.HTMLDialogElement) return;
  var opt = function (first, a) { return '<option value="">' + first + '</option>' + a.map(function (x) { return '<option>' + x + '</option>' }).join('') };
  var er = function (id) { return '<p class="er" id="' + id + '-e" role="alert" hidden></p>' };
  var d = document.createElement('dialog');
  d.className = 'voc'; d.setAttribute('aria-labelledby', 'v-t');
  d.innerHTML = '<form method="post" action="#" novalidate><header><div><h2 id="v-t">문의하기</h2><p>아래 정보를 입력하시면 빠르게 상담을 도와드립니다.</p></div>' +
    '<button type="button" class="x" aria-label="닫기"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>' +
    '<div><input id="v-n" placeholder="성함" aria-label="성함" autocomplete="name" aria-describedby="v-n-e">' + er('v-n') + '</div>' +
    '<select class="half" id="v-c" aria-label="문의 분야">' + opt('문의 분야', ['스토어', '체험단/구매평', '플레이스', '앱다운로드/리뷰', 'SNS', '검색광고', '국가지원사업']) + '</select>' +
    '<select class="half" id="v-b" aria-label="월 예산">' + opt('월 예산', ['500만원 이하', '1000만원 이하', '2000만원 이하', '3000만원 이하', '상담 요망']) + '</select>' +
    '<div><input id="v-m" type="email" placeholder="이메일" aria-label="이메일" autocomplete="email" aria-describedby="v-m-e">' + er('v-m') + '</div>' +
    '<div><input id="v-p" type="tel" placeholder="전화번호" aria-label="전화번호" autocomplete="tel" aria-describedby="v-p-e">' + er('v-p') + '</div>' +
    '<textarea id="v-q" placeholder="문의사항" aria-label="문의사항"></textarea>' +
    '<div><label class="ag"><input type="checkbox" id="v-a" aria-describedby="v-a-e">개인정보 수집·이용에 동의합니다</label>' + er('v-a') + '</div>' +
    '<ul><li>* 수집하는 개인정보 항목 : 성함, 연락처, 이메일</li><li>* 수집 및 이용 목적 : 마케팅 광고 상담</li><li>* 보유 및 이용기간 : 신청 후 3년간 보관 후 삭제</li><li>* 수집하는 개인정보는 그 목적에 맞게 사용되며 그 외의 용도로 사용되지 않습니다. 미동의 시 서비스 신청이 어렵습니다.</li></ul>' +
    '<button class="btn btn-a">문의하기</button><p class="done" role="status" hidden>시안 화면이라 실제 문의는 접수되지 않습니다.</p></form>';
  document.body.appendChild(d);
  var $ = function (s) { return d.querySelector(s) }, done = $('.done');

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href$="/cs/voc"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var q = a.closest('.quick'); d.classList.toggle('by', !!q);
    if (q) d.style.setProperty('--vr', document.documentElement.clientWidth - q.getBoundingClientRect().left + 16 + 'px');
    done.hidden = true; d.showModal(); d.scrollTop = 0;
  });
  $('.x').onclick = function () { d.close() };
  /* 바깥을 누르면 닫힘. 입력한 내용은 남아 있음 */
  var out = false;
  d.addEventListener('pointerdown', function (e) { out = e.target === d });
  d.addEventListener('click', function (e) { if (out && e.target === d) d.close() });

  function mark(id, msg) { var p = $('#' + id + '-e'); p.textContent = msg; p.hidden = !msg; $('#' + id).setAttribute('aria-invalid', !!msg) }
  ['v-n', 'v-m', 'v-p', 'v-a'].forEach(function (id) { $('#' + id).addEventListener('input', function () { mark(id, ''); done.hidden = true }) });
  $('form').onsubmit = function (e) {
    e.preventDefault();
    var m = $('#v-m').value.trim(), p = $('#v-p').value.replace(/\D/g, '');
    mark('v-n', $('#v-n').value.trim() ? '' : '성함을 입력해 주세요.');
    mark('v-m', !m ? '이메일을 입력해 주세요.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m) ? '' : '이메일 주소를 확인해 주세요.');
    mark('v-p', !p ? '전화번호를 입력해 주세요.' : p.length < 8 || p.length > 12 ? '전화번호를 확인해 주세요.' : '');
    mark('v-a', $('#v-a').checked ? '' : '개인정보 수집·이용에 동의해 주세요.');
    var bad = $('[aria-invalid=true]'); done.hidden = !!bad;
    if (bad) bad.focus(); else done.scrollIntoView({ block: 'nearest' });
  };
})();
