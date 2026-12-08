/* ЖК «Притока» — схема района: точки, категории, подсказки. Точки правятся в массиве PTS. */
(function(){
'use strict';
var d=document, $=window.$z.$, $$=window.$z.$$;
var COL={edu:'#7E5596', park:'#2B7A57', shop:'#B97A12', tr:'#1D4B50'};
// [x, y, категория, название, время]
var PTS=[
 [468,246,'park','Набережная и причал','1 мин пешком'],
 [240,286,'park','Парк «Берёзовая роща»','3 мин пешком'],
 [392,400,'edu','Детский сад «Ручеёк»','4 мин пешком'],
 [528,402,'edu','Школа № 14','6 мин пешком'],
 [236,402,'edu','Поликлиника','8 мин пешком'],
 [560,300,'shop','Супермаркет','5 мин пешком'],
 [690,404,'shop','Торговый центр «Мост»','9 мин пешком'],
 [470,502,'shop','Рынок и пекарни','10 мин пешком'],
 [616,340,'tr','Остановка «Набережная»','2 мин пешком'],
 [830,520,'tr','Железнодорожная станция','12 мин на машине']
];
var g=$('#pts'), list=$('#places'), tip=$('#tip'), map=$('#map'), NS='http://www.w3.org/2000/svg', s='', h='';
PTS.forEach(function(p,i){
  s+='<g class="pt" data-i="'+i+'" data-c="'+p[2]+'" tabindex="0" role="button" aria-label="'+p[3]+', '+p[4]+'"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="'+COL[p[2]]+'"/></g>';
  h+='<button type="button" data-i="'+i+'" data-c="'+p[2]+'"><i style="background:'+COL[p[2]]+'"></i><span>'+p[3]+'</span><span class="t">'+p[4]+'</span></button>';
});
g.innerHTML=s; list.innerHTML=h;
function show(i){
  $$('.pt',g).forEach(function(el){ el.classList.toggle('on',+el.getAttribute('data-i')===i); });
  $$('button',list).forEach(function(el){ el.classList.toggle('on',+el.getAttribute('data-i')===i); });
  if(i<0){ tip.classList.remove('show'); return; }
  var p=PTS[i]; tip.innerHTML=p[3]+'<small>'+p[4]+'</small>';
  tip.style.left=Math.min(82,Math.max(18,p[0]/900*100))+'%'; tip.style.top=(p[1]/620*100)+'%'; tip.classList.add('show');
}
function idx(e){ var t=e.target.closest('[data-i]'); return t?+t.getAttribute('data-i'):-1; }
g.addEventListener('mouseover',function(e){ var i=idx(e); if(i>=0) show(i); });
g.addEventListener('mouseout',function(){ show(-1); });
g.addEventListener('focusin',function(e){ show(idx(e)); });
g.addEventListener('click',function(e){ show(idx(e)); });
list.addEventListener('click',function(e){ var i=idx(e); if(i<0) return; show(i); if(innerWidth<=900) map.scrollIntoView({behavior:'smooth',block:'center'}); });
list.addEventListener('mouseover',function(e){ var i=idx(e); if(i>=0) show(i); });
$('#cats').addEventListener('click',function(e){
  var b=e.target.closest('.chip'); if(!b) return; var c=b.getAttribute('data-c');
  $$('#cats .chip').forEach(function(x){ x.setAttribute('aria-pressed',x===b); });
  $$('[data-i]',map.parentNode.parentNode).forEach(function(el){ var off=c!=='all' && el.getAttribute('data-c')!==c; if(el.tagName==='BUTTON') el.hidden=off; else el.classList.toggle('off',off); });
  show(-1);
});
})();
