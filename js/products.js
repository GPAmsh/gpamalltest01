/* 전체상품 전용: 분류, 정렬, 더 보기, 목록형/카드형. 공통 동작은 common.js */
(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
var list=$('#list'),rows=all('.row'),side=all('.side button'),more=$('button#more'),sort=$('#sort'),cat='all',shown=20;
/* 전체상품 페이지: 분류, 정렬, 더 보기. 주소 끝의 #c8 같은 값으로 분류를 바로 열 수 있음 */
function draw(){
  var r=rows.filter(function(e){return cat==='all'||e.dataset.cat.split(' ').indexOf(cat)>-1}),k=sort.value;
  r.sort(function(a,b){return k==='review'?b.dataset.review-a.dataset.review:k==='price'?a.dataset.price-b.dataset.price:a.dataset.i-b.dataset.i});
  rows.forEach(function(e){e.hidden=true});
  r.forEach(function(e,i){list.appendChild(e);e.hidden=i>=shown});
  var b=side.filter(function(e){return e.dataset.cat===cat})[0];
  side.forEach(function(e){e.setAttribute('aria-pressed',e===b)});
  $('#title').textContent=b.dataset.name;$('#count').textContent=r.length+'개 상품';document.title=b.dataset.name+' | GPA KOREA 5번 시안';
  all('.subs').forEach(function(e){e.hidden=e.dataset.for!==cat});
  more.hidden=r.length<=shown;more.textContent='상품 더 보기 ('+Math.min(shown,r.length)+'/'+r.length+')';
}
function route(){
  var c=location.hash.replace(/^#c?/,'');cat=side.some(function(e){return e.dataset.cat===c})?c:'all';shown=20;draw();
  var b=$('.side button[aria-pressed=true]'),s=$('.side');s.scrollLeft=b.offsetLeft-s.clientWidth/2+b.offsetWidth/2;
  if($('#shop').getBoundingClientRect().top<0)$('#shop').scrollIntoView()}
if(side.length){
  side.forEach(function(b){b.onclick=function(){location.hash=b.dataset.cat==='all'?'all':'c'+b.dataset.cat}});
  more.onclick=function(){var first=shown;shown+=20;draw();var v=[].slice.call(list.children)[first];if(v)v.querySelector('a').focus({preventScroll:true})};
  sort.onchange=function(){shown=20;draw()};
  /* 목록형 / 카드형 전환. 고른 방식은 이 브라우저에 기억 */
  var views=all('[data-view]'),setView=function(v){list.classList.toggle('cards',v==='card');views.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.view===v)})};
  views.forEach(function(b){b.onclick=function(){setView(b.dataset.view);try{localStorage.setItem('gpa5-view',b.dataset.view)}catch(e){}}});
  try{if(localStorage.getItem('gpa5-view')==='card')setView('card')}catch(e){}
  addEventListener('hashchange',route);route();
}
})();
