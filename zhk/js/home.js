/* ЖК «Притока» — главная: «лифт» по этажам и карточки планировок */
(function(){
'use strict';
var d=document, Z=window.Z, $=window.$z.$;
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* цена «от» в первом экране */
var minAll=Math.min.apply(null,Z.flats.filter(function(f){return f.status==='free'}).map(function(f){return f.price}));
$('#fact-from').textContent='от '+(minAll/1e6).toFixed(1).replace('.',',')+' млн ₽';

/* карточки планировок: чертёж, площади и минимальная цена берутся из данных */
var types=$('#types'), h='';
[0,1,2,3].forEach(function(r){
  var all=Z.flats.filter(function(f){return f.rooms===r}), free=all.filter(function(f){return f.status==='free'});
  var areas=all.map(function(f){return f.area}), a1=Math.min.apply(null,areas), a2=Math.max.apply(null,areas);
  var from=free.length?Math.min.apply(null,free.map(function(f){return f.price})):0;
  h+='<a class="type" href="flats.html?rooms='+r+'"><div class="plan">'+Z.planSVG(r,a1,false,true)+'</div><h3>'+Z.ROOM_NAME[r]+'</h3><dl><dt>Площадь</dt><dd>'+(a1===a2?Z.area(a1):String(a1).replace('.',',')+'–'+Z.area(a2))+'</dd><dt>В продаже</dt><dd>'+free.length+' из '+all.length+'</dd><dt>Цена</dt><dd>'+(from?'от '+Z.mln(from):'нет в продаже')+'</dd></dl><span class="go">Смотреть квартиры →</span></a>';
});
types.innerHTML=h;

/* лифт: прокрутка поднимает рамку по фасаду и меняет данные этажа */
var lift=$('#lift'), band=$('#lift-band'), elN=$('#lift-n'), elT=$('#lift-t'), elFree=$('#lift-free'), elFrom=$('#lift-from'), go=$('#lift-go');
var CAP=[[4,'Кроны берёз на уровне окон'],[8,'Река видна целиком'],[12,'Над деревьями: пойма и мост'],[15,'Закат над поймой и огни города']];
var cur=-1;
function setFloor(k){ // k: 0 — второй этаж, 13 — пятнадцатый
  if(k===cur) return; cur=k;
  var fl=Z.FLOORS[k], flats=Z.onFloor(fl), free=flats.filter(function(f){return f.status==='free'});
  band.style.top=((1218-79*(k+1))/1536*100)+'%';
  elN.textContent=fl;
  for(var i=0;i<CAP.length;i++) if(fl<=CAP[i][0]){ elT.textContent=CAP[i][1]; break; }
  elFree.textContent=free.length+' из 6';
  elFrom.textContent=free.length?'от '+Z.mln(Math.min.apply(null,free.map(function(f){return f.price}))):'все проданы';
  go.href='flats.html?floor='+fl;
}
if(reduce){ setFloor(7); return; }
var vh=innerHeight, lastW=innerWidth;
function size(){ vh=innerHeight; lift.style.height=(vh+13*Math.round(Math.min(170,vh*.2)))+'px'; }
function frame(){
  var r=lift.getBoundingClientRect(), total=r.height-vh, p=total>0?Math.min(1,Math.max(0,-r.top/total)):0;
  setFloor(Math.round(p*13));
}
var tick=false;
addEventListener('scroll',function(){ if(!tick){ tick=true; requestAnimationFrame(function(){ tick=false; frame(); }); } },{passive:true});
addEventListener('resize',function(){ if(innerWidth===lastW && innerWidth<=860) return; lastW=innerWidth; size(); frame(); }); // на телефоне не пересчитываем из-за адресной строки
size(); frame();
})();
