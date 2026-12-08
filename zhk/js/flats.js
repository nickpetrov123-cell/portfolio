/* ЖК «Притока» — страница «Квартиры»: фильтр, выбор этажа на фасаде, план этажа, таблица, карточка квартиры */
(function(){
'use strict';
var d=document, Z=window.Z, $=window.$z.$, $$=window.$z.$$;
var q=new URLSearchParams(location.search);
var S={rooms:[], max:14e6, amin:25, fmin:2, free:false, fav:false, view:'facade', floor:9, sort:'price', dir:1};
if(q.get('rooms')!==null) S.rooms=q.get('rooms').split(',').map(Number).filter(function(n){return n>=0&&n<=3});
if(q.get('floor')) S.floor=Math.min(15,Math.max(2,+q.get('floor')||9));

var elPrice=$('#f-price'), elArea=$('#f-area'), elFloor=$('#f-floor'), elFree=$('#f-free'), elFav=$('#f-fav');
var floorsBox=$('#floors'), fplan=$('#fplan'), alist=$('#alist'), tbody=$('#tbody'), dlg=$('#flat');

function match(f){
  if(S.rooms.length && S.rooms.indexOf(f.rooms)<0) return false;
  if(f.price>S.max || f.area<S.amin || f.floor<S.fmin) return false;
  if(S.free && f.status!=='free') return false;
  if(S.fav && Z.favs().indexOf(f.id)<0) return false;
  return true;
}
function shortType(r){ return r?r+'к':'Ст'; }

/* фасад: кнопки этажей */
Z.FLOORS.slice().reverse().forEach(function(fl){
  var b=d.createElement('button'); b.type='button'; b.setAttribute('data-fl',fl);
  b.innerHTML='<span>'+fl+'</span><em></em>'; floorsBox.appendChild(b);
});
floorsBox.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; S.floor=+b.getAttribute('data-fl'); draw(); if(innerWidth<=900) $('#floorview').scrollIntoView({behavior:'smooth',block:'start'}); });

function drawFloors(list){
  $$('button',floorsBox).forEach(function(b){
    var fl=+b.getAttribute('data-fl'), n=list.filter(function(f){return f.floor===fl && f.status!=='sold'}).length;
    b.classList.toggle('none',!n); b.setAttribute('aria-pressed',fl===S.floor);
    $('em',b).textContent=n; b.setAttribute('aria-label',fl+' этаж, подходящих квартир: '+n);
  });
}
function drawPlan(){
  var fl=S.floor, flats=Z.onFloor(fl);
  var s='<svg viewBox="-12 -40 624 372" role="group" aria-label="План '+fl+' этажа">';
  s+='<text x="300" y="-16" text-anchor="middle" font-size="15" fill="#1D4B50" font-weight="600">↑ река и набережная</text>';
  s+='<text x="300" y="322" text-anchor="middle" font-size="15" fill="#4C575B">двор ↓</text>';
  s+='<rect x="0" y="128" width="600" height="34" fill="#EEF0EE" stroke="#1B2225" stroke-width="2.5"/><text x="88" y="150" font-size="12.5" fill="#4C575B">коридор</text>';
  s+='<rect x="170" y="162" width="126" height="128" fill="#fff" stroke="#1B2225" stroke-width="2.5"/><path d="M170 162l126 128M296 162L170 290" stroke="#1B2225" stroke-width="1" opacity=".25"/><text x="233" y="230" text-anchor="middle" font-size="12.5" fill="#4C575B">лифты</text>';
  flats.forEach(function(f){
    var b=Z.POS[f.pos-1].box, ok=match(f), cx=b[0]+b[2]/2, cy=b[1]+b[3]/2;
    s+='<g class="apt '+f.status+(ok?'':' dim')+'" data-id="'+f.id+'" tabindex="0" role="button" aria-label="Квартира № '+f.id+', '+Z.ROOM_NAME[f.rooms]+', '+String(f.area).replace('.',',')+' квадратных метров, '+Z.STATUS[f.status].toLowerCase()+'"><rect x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="'+b[3]+'"/>'+
       '<text x="'+cx+'" y="'+(cy-12)+'" text-anchor="middle" font-size="24" font-weight="600" font-family="Sofia Sans Condensed">'+shortType(f.rooms)+' · '+String(f.area).replace('.',',')+'</text>'+
       '<text x="'+cx+'" y="'+(cy+10)+'" text-anchor="middle" font-size="13" fill="#4C575B">№ '+f.id+'</text>'+
       (f.status==='sold'?'<text x="'+cx+'" y="'+(cy+30)+'" text-anchor="middle" font-size="13" fill="#4C575B">продана</text>':'<text x="'+cx+'" y="'+(cy+30)+'" text-anchor="middle" font-size="14" font-weight="600">'+Z.mln(f.price)+'</text>')+'</g>';
  });
  fplan.innerHTML=s+'</svg>';
  $('#fl-title').textContent=fl+' этаж';
  var free=flats.filter(function(f){return f.status==='free'}).length;
  $('#fl-sub').textContent='Свободно '+free+' из 6 '+Z.plural(6,'квартиры','квартир','квартир')+'. Нажмите на квартиру на плане или в списке.';
  var h='';
  flats.forEach(function(f){
    h+='<button type="button" class="arow" data-id="'+f.id+'"'+(f.status==='sold'?' disabled':'')+(match(f)?'':' style="opacity:.5"')+'><span class="n">'+f.id+'</span><span>'+Z.ROOM_NAME[f.rooms]+', '+Z.area(f.area)+'</span><span class="c3">'+f.view+'</span><span class="c4"><span class="status '+f.status+'">'+Z.STATUS[f.status]+'</span></span><span class="p num">'+(f.status==='sold'?'—':Z.mln(f.price))+'</span><span aria-hidden="true">'+(f.status==='sold'?'':'→')+'</span></button>';
  });
  alist.innerHTML=h;
}
function drawTable(list){
  var k=S.sort, dir=S.dir;
  list=list.slice().sort(function(a,b){ var x=a[k], y=b[k]; return (x<y?-1:x>y?1:a.id-b.id)*dir; });
  var favs=Z.favs(), h='';
  list.forEach(function(f){
    h+='<tr data-id="'+f.id+'" tabindex="0"><td>'+(favs.indexOf(f.id)>=0?'♥ ':'')+f.id+'</td><td>'+Z.ROOM_NAME[f.rooms]+'</td><td class="r num">'+Z.area(f.area)+'</td><td class="r num">'+f.floor+'</td><td>'+f.view+'</td><td><span class="status '+f.status+'">'+Z.STATUS[f.status]+'</span></td><td class="r num"><b>'+Z.rub(f.price)+'</b></td><td class="r num">'+Z.rub(f.ppm)+'</td></tr>';
  });
  tbody.innerHTML=h;
  $$('.tbl th').forEach(function(th){ var key=th.getAttribute('data-k'); if(key===k) th.setAttribute('aria-sort',dir>0?'ascending':'descending'); else th.removeAttribute('aria-sort'); });
  $('#tbl-wrap').hidden=!list.length; $('#empty').hidden=!!list.length;
}
function draw(){
  var list=Z.flats.filter(match), avail=list.filter(function(f){return f.status!=='sold'});
  $('#found').innerHTML='<b class="num">'+avail.length+'</b>'+Z.plural(avail.length,'квартира','квартиры','квартир')+' в продаже';
  $('#v-price').textContent='до '+Z.mln(S.max); $('#v-area').textContent='от '+S.amin+' м²'; $('#v-floor').textContent='с '+S.fmin+' этажа';
  $$('#f-rooms .chip').forEach(function(c){ c.setAttribute('aria-pressed',S.rooms.indexOf(+c.getAttribute('data-r'))>=0); });
  $$('#f-view button').forEach(function(b){ b.setAttribute('aria-pressed',b.getAttribute('data-v')===S.view); });
  $('#view-facade').hidden=S.view!=='facade'; $('#view-list').hidden=S.view!=='list';
  elFav.parentNode.lastChild.textContent=' Избранное ('+Z.favs().length+')';
  if(S.view==='facade'){ drawFloors(list); drawPlan(); } else drawTable(avail);
}

/* фильтры */
$('#f-rooms').addEventListener('click',function(e){ var c=e.target.closest('.chip'); if(!c) return; var r=+c.getAttribute('data-r'), i=S.rooms.indexOf(r); if(i<0) S.rooms.push(r); else S.rooms.splice(i,1); draw(); });
elPrice.addEventListener('input',function(){ S.max=+elPrice.value*1e6; draw(); });
elArea.addEventListener('input',function(){ S.amin=+elArea.value; draw(); });
elFloor.addEventListener('input',function(){ S.fmin=+elFloor.value; draw(); });
elFree.addEventListener('change',function(){ S.free=elFree.checked; draw(); });
elFav.addEventListener('change',function(){ S.fav=elFav.checked; draw(); });
$('#f-view').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; S.view=b.getAttribute('data-v'); draw(); });
$('#f-reset').addEventListener('click',function(){
  S.rooms=[]; S.max=14e6; S.amin=25; S.fmin=2; S.free=false; S.fav=false;
  elPrice.value=14; elArea.value=25; elFloor.value=2; elFree.checked=false; elFav.checked=false;
  [elPrice,elArea,elFloor].forEach(window.$z.fill); draw();
});
$$('.tbl th button').forEach(function(b){ b.addEventListener('click',function(){ var k=b.parentNode.getAttribute('data-k'); if(S.sort===k) S.dir=-S.dir; else{ S.sort=k; S.dir=1; } draw(); }); });

/* карточка квартиры */
function openFlat(id){
  var f=Z.byId(id); if(!f) return;
  var down=Math.round(f.price*.2), pay=Z.pay(f.price-down,Z.RATE_FAMILY,25), fav=Z.favs().indexOf(f.id)>=0;
  $('#flat-in').innerHTML='<div class="flat"><div class="plan">'+Z.planSVG(f.rooms,f.area,f.pos%2===0)+'<ul class="rooms-list">'+Z.planRooms(f.rooms,f.area).map(function(r){return '<li>'+r[0]+' <b>'+r[1].toFixed(1).replace('.',',')+'</b></li>'}).join('')+'</ul></div><div>'+
    '<span class="status '+f.status+'">'+Z.STATUS[f.status]+'</span><h2 id="flat-t" style="margin-top:8px">'+Z.ROOM_NAME[f.rooms]+', '+Z.area(f.area)+'</h2>'+
    '<p class="price num">'+Z.rub(f.price)+'</p><p class="ppm num">'+Z.rub(f.ppm)+' за м²</p>'+
    '<dl class="specs"><dt>Номер квартиры</dt><dd>'+f.id+'</dd><dt>Этаж</dt><dd>'+f.floor+' из 15</dd><dt>Вид из окон</dt><dd>'+f.view+'</dd><dt>Отделка</dt><dd>Под ключ, с кухней</dd><dt>Высота потолков</dt><dd>2,9 м</dd><dt>Срок сдачи</dt><dd>III квартал 2027</dd></dl>'+
    '<div class="mini-mort">Ипотека по семейной программе: <b class="num">'+Z.rub(pay)+'</b> в месяц<br>при взносе '+Z.rub(down)+' на 25 лет. <a class="link" href="mortgage.html?price='+f.price+'">Рассчитать точнее</a></div>'+
    '<div class="flat-act">'+(f.status==='free'?'<button type="button" class="btn fill" id="book-btn">Забронировать на 3 дня</button>':'<button type="button" class="btn fill" id="book-btn">Сообщить, если освободится</button>')+
    '<button type="button" class="fav" id="fav-btn" aria-pressed="'+fav+'" aria-label="В избранное">♥</button></div>'+
    '<form class="book" data-form id="book"><div class="field"><label for="bk-name">Имя</label><input class="inp" id="bk-name" name="name" autocomplete="name"></div><div class="field"><label for="bk-phone">Телефон</label><input class="inp" id="bk-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__"></div><p class="err" role="alert"></p><button class="btn fill">Отправить заявку</button><p class="agree">Бронь бесплатная. Менеджер подтвердит её по телефону.</p><div class="form-ok"><strong>Заявка на квартиру № '+f.id+' принята</strong>Менеджер позвонит в течение 15 минут в рабочее время.</div></form>'+
    '</div></div>';
  window.$z.bindForm($('#book'));
  $('#book-btn').addEventListener('click',function(){ $('#book').classList.add('open'); this.hidden=true; $('#bk-name').focus(); });
  $('#fav-btn').addEventListener('click',function(){ this.setAttribute('aria-pressed',Z.toggleFav(f.id)); draw(); });
  if(dlg.showModal){ if(!dlg.open) dlg.showModal(); } else dlg.setAttribute('open','');
  history.replaceState(null,'','?flat='+f.id);
}
dlg.addEventListener('click',function(e){ if(e.target===dlg || e.target.closest('.modal-x')) dlg.close(); });
dlg.addEventListener('close',function(){ history.replaceState(null,'',location.pathname); });
function pick(e){ var t=e.target.closest('[data-id]'); if(t && !t.disabled) openFlat(t.getAttribute('data-id')); }
fplan.addEventListener('click',pick); alist.addEventListener('click',pick); tbody.addEventListener('click',pick);
function keyPick(e){ if(e.key==='Enter'||e.key===' '){ var t=e.target.closest('[data-id]'); if(t){ e.preventDefault(); openFlat(t.getAttribute('data-id')); } } }
fplan.addEventListener('keydown',keyPick); tbody.addEventListener('keydown',keyPick);

draw();
if(q.get('flat')){ var f0=Z.byId(q.get('flat')); if(f0){ S.floor=f0.floor; draw(); openFlat(f0.id); } }
})();
