/* 모든 페이지 공통 동작: 헤더 메뉴, 상품 검색, 맨 위로, 최근본상품. 페이지별 JS보다 먼저 불러옴 */
(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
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
/* 상품을 누르면 구매 페이지(order.html)로 이동 */
var link=function(id){return new URL('order.html?id='+id,location.href).href};
/* 검색용 상품 목록: data.js가 있으면 그 안의 PD, 없으면(전체상품 페이지) 화면에 있는 상품에서 읽음 */
var idx=window.PD?PD.map(function(x){return{t:norm(x[1]+x[2]+x[3]),n:x[1],h:link(x[0]),p:x[4],v:x[5],i:x[6]}})
  :all('.row').map(function(r){var n=r.querySelector('h3').textContent;return{t:norm(n+r.querySelector('.d').textContent+r.dataset.names),n:n,h:r.querySelector('a').href,p:r.querySelector('.m b').textContent,v:+r.dataset.review,i:r.querySelector('img').src}});
q.oninput=q.onfocus=function(){menu(false);
  var w=q.value.trim().split(/\s+/).map(norm).filter(Boolean);sug.textContent='';
  if(!w.length){sug.hidden=true;return}
  var hit=idx.filter(function(x){return w.every(function(k){return x.t.indexOf(k)>-1})}).sort(function(a,b){return b.v-a.v}).slice(0,6);
  hit.forEach(function(x){var a=document.createElement('a'),s=document.createElement('span'),b=document.createElement('b');a.href=x.h;s.textContent=x.n;b.textContent=x.p;a.append(s,b);sug.append(a)});
  if(!hit.length){var p=document.createElement('p');p.textContent='일치하는 상품이 없습니다. 다른 검색어로 찾아보세요.';sug.append(p)}
  sug.hidden=false;
};
document.addEventListener('keydown',function(e){if(e.key==='Escape'){sug.hidden=true;menu(false)}});
$('#top').onclick=function(){scrollTo({top:0})};
/* 누른 상품을 기억해 최근본상품에 보여줌 (이 브라우저에만 저장) */
var rc=$('#rc'),rcb=$('#rcb'),seen=[];try{seen=JSON.parse(localStorage.getItem('gpa5-seen'))||[]}catch(e){}
seen.forEach(function(x){var m=/(?:item\/view\/|order\.html\?id=)(\d+)/.exec(x.h);if(m)x.h=link(m[1])});
function recent(o){rc.hidden=!o;rcb.setAttribute('aria-expanded',o);if(!o)return;var l=$('#rcl');l.textContent='';
  seen.forEach(function(x){var a=document.createElement('a');a.href=x.h;if(x.i){var i=document.createElement('img');i.src=x.i;i.alt='';a.append(i)}a.append(x.n);l.append(a)});
  if(!l.children.length){var s=document.createElement('span');s.textContent='최근 본 상품이 없습니다.';l.append(s)}}
rcb.onclick=function(){recent(rc.hidden)};$('#rcx').onclick=function(){recent(false);rcb.focus()};
document.addEventListener('click',function(e){
  var a=e.target.closest('a[href*="order.html?id="]'),p=a&&idx.filter(function(x){return x.h===a.href})[0];
  if(p){seen=[{h:p.h,n:p.n,i:p.i}].concat(seen.filter(function(x){return x.h!==p.h})).slice(0,10);try{localStorage.setItem('gpa5-seen',JSON.stringify(seen))}catch(x){}}
  if(!e.target.closest('.quick'))recent(false);
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')recent(false)});
})();
