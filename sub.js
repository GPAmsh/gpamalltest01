/* 고객센터, 게시글, 로그인 페이지 공용 동작. data.js를 먼저 불러와야 함 */
(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
var rows=[],dt=function(d){return '<time datetime="'+d+'">'+d.replace(/-/g,'.')+'</time>'},esc=function(s){return s.replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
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

document.addEventListener('click',function(e){
  if(!e.target.closest('.find'))sug.hidden=true;
  if(!e.target.closest('.hd')||e.target.closest('.mega a'))menu(false);
});
var mega=$('#mega'),tg=all('[data-menu]');
function menu(o){mega.hidden=!o;tg.forEach(function(t){t.setAttribute('aria-expanded',o)})}
tg.forEach(function(t){t.onclick=function(){menu(mega.hidden)}});
/* 검색어를 입력하면 전체 상품에서 바로 찾아 보여줌 */
var q=$('#q'),sug=$('#sug');
var norm=function(s){return s.toLowerCase().replace(/\s+/g,'')};
/* 검색용 상품 목록은 data.js의 PD */
var pd=window.PD,idx=pd?pd.map(function(x){return{t:norm(x[1]+x[2]+x[3]),n:x[1],h:'https://shop.gpakorea.com/item/view/'+x[0],p:x[4],v:x[5]}}):rows.map(function(r){return{t:norm(r.querySelector('h3').textContent+r.querySelector('.d').textContent+r.dataset.names),n:r.querySelector('h3').textContent,h:r.querySelector('a').href,p:r.querySelector('.m b').textContent,v:+r.dataset.review}});
q.oninput=q.onfocus=function(){menu(false);
  var w=q.value.trim().split(/\s+/).map(norm).filter(Boolean);sug.textContent='';
  if(!w.length){sug.hidden=true;return}
  var hit=idx.filter(function(x){return w.every(function(k){return x.t.indexOf(k)>-1})}).sort(function(a,b){return b.v-a.v}).slice(0,6);
  hit.forEach(function(x){var a=document.createElement('a'),s=document.createElement('span'),b=document.createElement('b');a.href=x.h;s.textContent=x.n;b.textContent=x.p;a.append(s,b);sug.append(a)});
  if(!hit.length){var p=document.createElement('p');p.textContent='일치하는 상품이 없습니다. 다른 검색어로 찾아보세요.';sug.append(p)}
  sug.hidden=false;
};
document.addEventListener('keydown',function(e){if(e.key==='Escape'){sug.hidden=true;menu(false)}});
var bl=$('#banners');all('.arr').forEach(function(a){a.onclick=function(){var s=bl.children[0].offsetWidth+18,end=bl.scrollLeft+bl.clientWidth>=bl.scrollWidth-4,d=+a.dataset.d;
  bl.scrollTo({left:d>0?(end?0:bl.scrollLeft+s):(bl.scrollLeft<4?bl.scrollWidth:bl.scrollLeft-s),behavior:'smooth'})}});
$('#top').onclick=function(){scrollTo({top:0})};
/* 이 페이지에서 누른 상품을 기억해 최근본상품에 보여줌 (이 브라우저에만 저장) */
var rc=$('#rc'),rcb=$('#rcb'),seen=[];try{seen=JSON.parse(localStorage.getItem('gpa5-seen'))||[]}catch(e){}
function recent(o){rc.hidden=!o;rcb.setAttribute('aria-expanded',o);if(!o)return;var l=$('#rcl');l.textContent='';
  seen.forEach(function(x){var a=document.createElement('a');a.href=x.h;if(x.i){var i=document.createElement('img');i.src=x.i;i.alt='';a.append(i)}a.append(x.n);l.append(a)});
  if(!l.children.length){var s=document.createElement('span');s.textContent='최근 본 상품이 없습니다.';l.append(s)}}
rcb.onclick=function(){recent(rc.hidden)};$('#rcx').onclick=function(){recent(false);rcb.focus()};
document.addEventListener('click',function(e){var a=e.target.closest('a[href*="/item/view/"]');
  if(a){var r=a.closest('.row'),n=r?r.querySelector('h3').textContent:a.querySelector('span')?a.querySelector('span').textContent:a.textContent,old=seen.filter(function(x){return x.h===a.href})[0];
    seen=[{h:a.href,n:n,i:r?r.querySelector('img').src:old?old.i:(pd?(pd.filter(function(x){return a.href.endsWith('/'+x[0])})[0]||[])[6]:(rows.filter(function(x){return x.querySelector('a').href===a.href})[0]||document).querySelector('img').src)}].concat(seen.filter(function(x){return x.h!==a.href})).slice(0,10);try{localStorage.setItem('gpa5-seen',JSON.stringify(seen))}catch(x){}}
  if(!e.target.closest('.quick'))recent(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')recent(false)});
})();
