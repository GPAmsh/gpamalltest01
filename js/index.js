/* 메인 전용: 이벤트 배너, 메인배너. 공통 동작은 common.js */
(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
var bl=$('#banners');all('.arr').forEach(function(a){a.onclick=function(){var s=bl.children[0].offsetWidth+18,end=bl.scrollLeft+bl.clientWidth>=bl.scrollWidth-4,d=+a.dataset.d;
  bl.scrollTo({left:d>0?(end?0:bl.scrollLeft+s):(bl.scrollLeft<4?bl.scrollWidth:bl.scrollLeft-s),behavior:'smooth'})}});
/* 메인배너: 좌우 버튼과 아래 막대로 화면을 옆으로 넘김 */
var hvs=all('.hv'),busy=false;
function slide(to,dir){
  var from=hvs.filter(function(v){return !v.hidden})[0];if(busy||to===from)return;
  all('[data-hv]').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.hv===to.id)});$('.hero').classList.toggle('dark',to.id==='hv2');
  to.hidden=false;auto();
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){from.hidden=true;return}
  busy=true;var o={duration:450,easing:'cubic-bezier(.4,0,.2,1)'};
  to.animate([{transform:'translateX('+dir*100+'%)'},{transform:'none'}],o);
  from.animate([{transform:'none'},{transform:'translateX('+-dir*100+'%)'}],o);
  setTimeout(function(){from.hidden=true;busy=false},o.duration);
}
/* 5초마다 다음 화면으로. 직접 넘기면 5초를 다시 세고, 마우스를 올리거나 키보드로 조작하는 동안은 멈춤 */
var hero=$('.hero'),timer;
function auto(){clearInterval(timer);timer=setInterval(function(){
  if(document.hidden||hero.querySelector(':focus-visible')||(matchMedia('(hover:hover)').matches&&hero.matches(':hover')))return;
  var i=hvs.findIndex(function(v){return !v.hidden});slide(hvs[(i+1)%hvs.length],1);
},5000)}
hero.addEventListener('mouseleave',auto);auto();
all('[data-hd]').forEach(function(b){b.onclick=function(){var d=+b.dataset.hd,i=hvs.findIndex(function(v){return !v.hidden});slide(hvs[(i+d+hvs.length)%hvs.length],d)}});
all('[data-hv]').forEach(function(b){b.onclick=function(){var to=$('#'+b.dataset.hv),i=hvs.findIndex(function(v){return !v.hidden});slide(to,hvs.indexOf(to)>i?1:-1)}});
/* 다른 페이지에서 #shop으로 들어오면 베스트상품 위치에서 시작 */
if(location.hash==='#shop')addEventListener('load',function(){setTimeout(function(){$('#shop').scrollIntoView({behavior:'instant'})},0)});
})();
