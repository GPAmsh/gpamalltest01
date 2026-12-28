/* 상품 구매 페이지 전용: order.html?id=상품번호. data.js, order-data.js를 먼저 불러와야 함. 공통 동작은 common.js
   시안이라 주문 내용을 어디에도 보내거나 저장하지 않음 */
(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
var id=new URLSearchParams(location.search).get('id')||'19',P=PD.filter(function(x){return String(x[0])===id})[0],D=ORDER[id];
if(!P||!D){$('#od-ok').hidden=true;$('#od-no').hidden=false;$('#fix').hidden=true;document.title='상품을 찾을 수 없습니다 | GPA KOREA 5번 시안';return}
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})},won=function(n){return n?n.toLocaleString()+'원':'가격 문의'};

/* 상품 종류·상품·옵션 이름과 상세 설명을 TEST로 표시. 실제 문구를 쓰려면 T를 ''로 바꿈 */
var T='TEST',tx=function(s){return s&&T||s};

/* 상품 정보 */
document.title=P[1]+' | GPA KOREA 5번 시안';
$('#p-i').src=P[6];$('#p-c').textContent=P[3].replace(/[│|]/g,' · ');$('#p-t').textContent=P[1];$('#p-d').textContent=tx(P[2]);$('#p-p').textContent=P[4];$('#p-r').textContent=D.r;$('#p-v').textContent='평가 '+P[5].toLocaleString()+'개';
if(T){$('.long').outerHTML='<p class="tst">'+T+'</p>';$('#d-m').parentNode.hidden=true}else{$('#d-i').src=D.d;$('#d-i').alt=P[1]+' 상세 설명'}
$('#d-c').textContent=tx(O_NOTE[D.c])||'등록된 주의사항이 없습니다.';$('#d-r').textContent=O_REFUND;

/* 주문 단계: 종류(패키지/개별) → 상품 → 옵션 → 작업 정보 → 수량 */
var both=D.g.some(function(g){return g.p})&&D.g.some(function(g){return !g.p}),kind=D.g.some(function(g){return g.p})?1:0,G,O,typed={},form=$('#of'),qty=$('#qn');
var radio=function(name,v,on,off,html){return '<label><input type="radio" name="'+name+'" value="'+v+'"'+(on?' checked':'')+(off?' disabled':'')+'>'+html+'</label>'};
$('#s-k').hidden=!both;$('#s-g').hidden=!D.g[0].t;$('#s-o').hidden=!D.g[0].t;
$('#s-k .pick').innerHTML=radio('k',1,kind,0,'<span>'+tx('패키지 상품')+'</span>')+radio('k',0,!kind,0,'<span>'+tx('개별 상품')+'</span>');
function groups(){
  var L=D.g.filter(function(g){return !!g.p===!!kind});G=L.filter(function(g){return !g.x})[0]||L[0];
  $('#s-g .pick').innerHTML=L.map(function(g){return radio('g',D.g.indexOf(g),g===G,g.x,'<span>'+esc(tx(g.t))+'</span>'+(g.x?'<span class="tagx off">점검중</span>':g.o.some(function(o){return o[4]})?'<span class="tagx">즉시진행</span>':''))}).join('');
  options();
}
function options(){O=G.o[0];$('#s-o .pick').innerHTML=G.o.map(function(o,i){return radio('o',i,!i,0,'<span>'+esc(tx(o[0]))+'</span><b>'+won(o[1])+'</b>')}).join('');detail()}
function detail(){
  var a=O_DESC[O[2]];$('#about').textContent=tx(a);$('#about').hidden=!a;$('#auto').hidden=!O[4];
  /* 옵션을 바꿔도 이름이 같은 칸에 적은 내용은 남김 */
  $('#s-f .fd').innerHTML=O_FIELD[O[3]].map(function(f,i){
    var k='f'+i,at='id="'+k+'" data-k="'+f.k+'" data-l="'+esc(f.l)+'" aria-describedby="'+k+'-n '+k+'-e"',v=typed[f.l]!=null?typed[f.l]:f.v||(f.k==='n'?'0':'');
    return '<div><label for="'+k+'">'+esc(f.l)+(f.k==='o'?'<small>선택</small>':'')+'</label>'+
      (f.k==='f'||f.k==='o'?'<textarea '+at+' rows="'+Math.min(12,Math.max(4,v.split('\n').length+1))+'">'+esc(v)+'</textarea>'
        :'<input '+at+' value="'+esc(v)+'"'+(f.k==='u'?' type="text" inputmode="url" placeholder="https://"':f.k==='n'?' type="number" min="0" data-m="'+f.m+'" inputmode="numeric"':' type="text"')+' autocomplete="off">')+
      '<p class="nt" id="'+k+'-n"'+(f.n?'':' hidden')+'>'+esc(f.n||'')+'</p><p class="er" id="'+k+'-e" role="alert" hidden></p></div>'}).join('');
  total();
}
function total(){
  var n=+qty.value||1,t=won(O[1]*n);
  $('#t-g').textContent=tx(G.t)||P[1];$('#t-o').textContent=tx(O[0]);$('#t-o').parentNode.hidden=!O[0]||O[0]===G.t;
  $('#t-u').textContent=won(O[1]);$('#t-n').textContent=n+'개';$('#t-t').textContent=$('#fx-t').textContent=t;
  $('#qm').disabled=n<=1;$('#qp').disabled=n>=99;
  $('#buy').textContent=$('#fx-b').textContent=O[1]?'주문하기':'1:1 문의하기';$('#cart').hidden=!O[1];$('.sumb .acts').style.gridTemplateColumns=O[1]?'':'1fr';
  say('');
}
function say(m){$('#msg').textContent=m;$('#msg').hidden=!m}
form.addEventListener('change',function(e){
  var t=e.target;
  if(t.name==='k'){kind=+t.value;groups()}else if(t.name==='g'){G=D.g[+t.value];options()}else if(t.name==='o'){O=G.o[+t.value];detail()}
  else if(t===qty){qty.value=Math.min(99,Math.max(1,parseInt(qty.value,10)||1));total()}
});
form.addEventListener('input',function(e){var t=e.target;if(t.dataset.l){typed[t.dataset.l]=t.value;mark(t,'');say('')}else if(t===qty&&+t.value>0&&+t.value<100)total()});
$('#qm').onclick=function(){qty.value=Math.max(1,+qty.value-1);total()};$('#qp').onclick=function(){qty.value=Math.min(99,+qty.value+1);total()};

/* 입력 확인 */
function mark(el,m){var p=$('#'+el.id+'-e');p.textContent=m;p.hidden=!m;el.setAttribute('aria-invalid',!!m)}
function check(){
  var bad;all('#s-f [data-k]').forEach(function(el){
    var v=el.value.trim(),k=el.dataset.k,m='';
    if(k==='u')m=!v?'주소를 입력해 주세요.':/^(https?:\/\/)?[^\s\/.]+\.[^\s]{2,}$/i.test(v)?'':'주소를 확인해 주세요. 예: https://example.com';
    else if(k==='n')m=v===''||+v<0||+v%1?'숫자를 입력해 주세요.':+v&&+v<+el.dataset.m?'하루 최소 '+el.dataset.m+'건부터 지정할 수 있습니다.':'';
    else if(k==='t')m=v?'':'내용을 입력해 주세요.';
    else if(k==='f')m=v.split('\n').some(function(l){return /:\s*\S/.test(l)})?'':'양식의 내용을 채워 주세요.';
    mark(el,m);if(m&&!bad)bad=el});
  if(bad){bad.focus({preventScroll:true});bad.scrollIntoView({block:'center'})}
  return !bad;
}
function go(what){if(check()){say('시안 화면이라 실제 '+what+' 않습니다.');$('#msg').scrollIntoView({block:'nearest'})}}
form.onsubmit=function(e){e.preventDefault();if(!O[1]){$('.bar a[href$="/cs/voc"]').click();return}go('주문은 접수되지')};
$('#cart').onclick=function(){go('장바구니에 담기지')};
groups();

/* 상세 설명 탭 */
var tabs=all('.dt-t button');
function tab(b){tabs.forEach(function(t){var on=t===b;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=!on})}
tabs.forEach(function(b,i){b.onclick=function(){tab(b);if($('.dt').getBoundingClientRect().top<0)$('.dt').scrollIntoView()};
  b.onkeydown=function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){var n=tabs[(i+d+tabs.length)%tabs.length];tab(n);n.focus()}}});
if(!T){$('#d-m').onclick=function(){$('.long').classList.add('on');this.parentNode.hidden=true};
$('#d-i').onload=function(){if(this.offsetHeight<=$('.long').offsetHeight)$('#d-m').click()}}

/* 모바일 하단 주문 막대: 주문 내역이 보이는 동안은 숨김 */
if(window.IntersectionObserver)new IntersectionObserver(function(e){$('#fix').classList.toggle('off',e[0].isIntersecting)}).observe($('.sumb .acts'));
})();
