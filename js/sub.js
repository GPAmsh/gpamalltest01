/* 고객센터, 게시글, 로그인 전용. data.js를 먼저 불러와야 함. 공통 동작은 common.js */
(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
var dt=function(d){return '<time datetime="'+d+'">'+d.replace(/-/g,'.')+'</time>'},esc=function(s){return s.replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
var SIZE=10,plain=NOTICES.filter(function(n){return !n.pin}),pins=NOTICES.filter(function(n){return n.pin});

/* 고객센터: 주소 끝이 #notice, #notice-3(3쪽), #faq */
if($('#nl')){
  var page=1,word='',kind='전체';
  var row=function(n){return '<li><a href="notice.html?id='+n.id+'"'+(n.pin?' class="pin"':'')+'><span class="n">'+(n.pin?'공지':n.no)+'</span><span class="t">'+esc(n.t)+'</span>'+dt(n.d)+'</a></li>'};
  var notices=function(){
    var k=word.toLowerCase().replace(/\s+/g,''),hit=k?NOTICES.filter(function(n){return n.t.toLowerCase().replace(/\s+/g,'').indexOf(k)>-1}):plain,last=Math.max(1,Math.ceil(hit.length/SIZE));
    page=Math.min(page,last);
    $('#nl').innerHTML=(!k&&page===1?pins.map(row).join(''):'')+hit.slice((page-1)*SIZE,page*SIZE).map(row).join('');
    $('#nn').hidden=hit.length>0;$('#nc').textContent=(k?hit.length:NOTICES.length)+'건';
    var b='';for(var i=1;i<=last;i++)b+='<button type="button" data-p="'+i+'"'+(i===page?' aria-current="page"':'')+' aria-label="'+i+'쪽">'+i+'</button>';
    $('#pg').innerHTML=last>1?b:'';
  };
  $('#fl').innerHTML=FAQS.map(function(f){return '<details data-c="'+f.c+'"><summary><span class="c">'+f.c+'</span>'+esc(f.q)+'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="ans">'+f.a+'</div></details>'}).join('');
  var faqs=function(){
    all('#fl details').forEach(function(d){d.hidden=kind!=='전체'&&d.dataset.c!==kind});
    all('.fc button').forEach(function(b){b.setAttribute('aria-pressed',b.textContent===kind)});
  };
  var route=function(){
    var m=location.hash.match(/^#notice-(\d+)$/),f=location.hash==='#faq';page=m?Math.max(1,+m[1]):1;
    $('#p-notice').hidden=f;$('#p-faq').hidden=!f;
    all('.csn a').forEach(function(a){var h=a.getAttribute('href');if(h===(f?'#faq':'#notice'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    document.title=(f?'자주묻는 질문':'공지사항')+' | GPA KOREA 5번 시안';notices();
  };
  $('#pg').onclick=function(e){var b=e.target.closest('button');if(!b)return;page=+b.dataset.p;if(word)notices();else location.hash='notice-'+page;scrollTo({top:0})};
  $('#ns').oninput=function(){word=this.value;page=1;notices()};
  $('.bs').onsubmit=function(e){e.preventDefault()};
  $('.fc').onclick=function(e){var b=e.target.closest('button');if(b){kind=b.textContent;faqs()}};
  addEventListener('hashchange',route);faqs();route();
}

/* 게시글: notice.html?id=100 */
if($('#ab')){
  var id=+(new URLSearchParams(location.search).get('id')||100),at=NOTICES.findIndex(function(n){return n.id===id}),n=NOTICES[at];
  if(n){
    $('#at').textContent=n.t;$('#ad').innerHTML=dt(n.d);$('#ab').innerHTML=n.b;document.title=n.t+' | GPA KOREA 5번 시안';
    var link=function(x,l){return x?'<a href="notice.html?id='+x.id+'"><b>'+l+'</b><span>'+esc(x.t)+'</span>'+dt(x.d)+'</a>':''};
    $('#pn').innerHTML=link(NOTICES[at-1],'다음 글')+link(NOTICES[at+1],'이전 글');
    var pi=plain.indexOf(n);$('#bk').href='cs.html#notice'+(pi>=SIZE?'-'+(Math.floor(pi/SIZE)+1):'');
  }else{$('#at').textContent='게시글을 찾을 수 없습니다';$('#ab').innerHTML='<p>삭제되었거나 주소가 잘못된 게시글입니다. 목록에서 다시 선택해 주세요.</p>'}
}

/* 로그인: 시안이라 입력값을 어디에도 보내거나 저장하지 않음 */
if($('#lf')){
  var em=$('#em'),pw=$('#pw'),mark=function(el,msg){var p=$('#'+el.id+'-e');p.textContent=msg;p.hidden=!msg;el.parentNode.classList.toggle('bad',!!msg);el.setAttribute('aria-invalid',!!msg)};
  $('#lf').onsubmit=function(e){
    e.preventDefault();$('#lm').hidden=true;
    mark(em,!em.value.trim()?'이메일을 입력해 주세요.':/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())?'':'이메일 주소를 확인해 주세요.');
    mark(pw,!pw.value?'비밀번호를 입력해 주세요.':pw.value.length<6?'비밀번호는 6자 이상입니다.':'');
    var bad=$('.in.bad input');if(bad)bad.focus();else $('#lm').hidden=false;
  };
  em.oninput=function(){mark(em,'')};pw.oninput=function(){mark(pw,'')};
  $('#sh').onclick=function(){var s=pw.type==='password';pw.type=s?'text':'password';this.textContent=s?'숨기기':'보기';this.setAttribute('aria-pressed',s)};
}
})();
