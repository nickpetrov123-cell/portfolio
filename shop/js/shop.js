/* «Опора» — поведение сайта: меню, корзина, каталог, страница товара, оформление заказа */
(function(){
'use strict';
var d=document, O=window.O, page=d.body.getAttribute('data-page');
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}); }

/* меню на телефоне */
var burger=$('.burger'), nav=$('.nav');
function setMenu(o){ nav.classList.toggle('open',o); burger.setAttribute('aria-expanded',o); burger.setAttribute('aria-label',o?'Закрыть меню':'Открыть меню'); d.body.style.overflow=o?'hidden':''; }
burger.addEventListener('click',function(){ setMenu(!nav.classList.contains('open')); });
nav.addEventListener('click',function(e){ if(e.target.closest('a')) setMenu(false); });
d.addEventListener('keydown',function(e){ if(e.key==='Escape') setMenu(false); });
addEventListener('resize',function(){ if(innerWidth>920) setMenu(false); });

/* счётчик корзины в шапке */
var cb=$('.cartbtn'), cn=$('b',cb);
function badge(bump){ var n=O.count(); cn.textContent=n; cb.setAttribute('aria-label','Корзина, товаров: '+n); if(bump){ cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); } }
d.addEventListener('cart',function(){ badge(true); }); badge();

/* уведомление «добавлено» */
var toast=d.createElement('div'); toast.className='toast'; toast.setAttribute('role','status'); d.body.appendChild(toast); var tt;
function say(text){ toast.innerHTML='<span>'+esc(text)+'</span><a href="cart.html">В корзину</a>'; toast.classList.add('show'); clearTimeout(tt); tt=setTimeout(function(){ toast.classList.remove('show'); },3200); }

/* появление блоков */
function reveal(){
  var els=$$('.rv:not(.in)');
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){e.classList.add('in')}); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -6% 0px',threshold:.06});
  els.forEach(function(e){ io.observe(e); });
}

/* карточка товара для сеток */
function card(p){
  return '<article class="card"><div class="pw"><a class="pic" href="product.html?id='+p.id+'" tabindex="-1" aria-hidden="true"><img src="img/'+p.img[0]+'-s.webp" alt="" width="520" height="520" loading="lazy">'+
   (p.img[1]?'<img class="alt" src="img/'+p.img[1]+'-s.webp" alt="" width="520" height="520" loading="lazy">':'')+'</a>'+
   (p.stock?'':'<span class="tag">Под заказ</span>')+
   '<button type="button" class="add" data-add="'+p.id+'" aria-label="Добавить в корзину: '+esc(p.name)+'">+</button></div>'+
   '<div class="info"><a href="product.html?id='+p.id+'">'+p.name+'</a><span class="price num">'+(p.opt?'от ':'')+O.rub(p.price)+'</span></div><p class="sub">'+p.size+'</p></article>';
}
d.addEventListener('click',function(e){
  var b=e.target.closest('[data-add]'); if(!b) return;
  var p=O.byId(b.getAttribute('data-add')); O.add(p.id,0,1); say(p.name+' в корзине');
  if(b.classList.contains('add')){ b.classList.add('ok'); b.textContent='✓'; setTimeout(function(){ b.classList.remove('ok'); b.textContent='+'; },1400); }
});
function fill(r){ r.style.setProperty('--fill',((r.value-r.min)/(r.max-r.min)*100)+'%'); }

/* ---------- главная ---------- */
if(page==='home'){
  $('#hits').innerHTML=O.P.slice().sort(function(a,b){return b.pop-a.pop}).slice(0,4).map(card).join('');
  // комнаты: точки на фотографии и список товаров рядом. Координаты точек в процентах от фото.
  var LOOKS=[
    {name:'Столовая', img:'shop-room-dining', alt:'Столовая с круглым дубовым столом, четырьмя стульями и комодом', pts:[['table-krug',44,52],['chair-lada',23,68],['sideboard-ambar',73,43]]},
    {name:'Спальня',  img:'shop-room-bedroom', alt:'Спальня с дубовой кроватью и прикроватной тумбой', pts:[['bed-son',64,54],['nightstand-nochka',15,58]]},
    {name:'Кабинет',  img:'shop-room-work', alt:'Рабочее место с дубовым столом, стулом и стеллажом', pts:[['desk-stroka',22,47],['chair-vyaz',50,62],['shelf-pyat',80,34]]}
  ];
  var tabs=$('#look-tabs'), pic=$('#look-pic'), list=$('#look-list'), cur=0;
  tabs.innerHTML=LOOKS.map(function(l,i){ return '<button type="button" class="tab" role="tab" aria-selected="'+(i===0)+'" data-i="'+i+'">'+l.name+'</button>'; }).join('');
  var drawLook=function(){
    var l=LOOKS[cur], sum=0;
    pic.innerHTML='<img src="img/'+l.img+'.webp" alt="'+l.alt+'" width="1024" height="1536" loading="lazy">'+l.pts.map(function(pt,i){ return '<button type="button" class="dot" style="left:'+pt[1]+'%;top:'+pt[2]+'%" data-k="'+i+'" aria-pressed="false" aria-label="'+esc(O.byId(pt[0]).name)+'"></button>'; }).join('');
    list.innerHTML=l.pts.map(function(pt,i){ var p=O.byId(pt[0]); sum+=p.price; return '<div class="litem" data-k="'+i+'"><img src="img/'+p.img[0]+'-s.webp" alt="" width="92" height="92" loading="lazy"><div><a href="product.html?id='+p.id+'">'+p.name+'</a><small class="num">'+(p.opt?'от ':'')+O.rub(p.price)+'</small></div><button type="button" class="btn ghost sm" data-add="'+p.id+'">В корзину</button></div>'; }).join('');
    $('#look-sum').textContent='Вся комната: от '+O.rub(sum);
    $$('.tab',tabs).forEach(function(t,i){ t.setAttribute('aria-selected',i===cur); });
  };
  var mark=function(k){ $$('.dot',pic).forEach(function(x){ x.setAttribute('aria-pressed',x.getAttribute('data-k')===String(k)); }); $$('.litem',list).forEach(function(x){ x.classList.toggle('on',x.getAttribute('data-k')===String(k)); }); };
  tabs.addEventListener('click',function(e){ var t=e.target.closest('.tab'); if(!t) return; cur=+t.getAttribute('data-i'); drawLook(); });
  pic.addEventListener('click',function(e){ var b=e.target.closest('.dot'); if(b) mark(b.getAttribute('data-k')); });
  pic.addEventListener('mouseover',function(e){ var b=e.target.closest('.dot'); if(b) mark(b.getAttribute('data-k')); });
  list.addEventListener('mouseover',function(e){ var b=e.target.closest('.litem'); if(b) mark(b.getAttribute('data-k')); });
  $('#look-all').addEventListener('click',function(){ LOOKS[cur].pts.forEach(function(pt){ O.add(pt[0],0,1); }); say('Комната «'+LOOKS[cur].name+'» в корзине'); });
  drawLook();
}

/* ---------- каталог ---------- */
if(page==='catalog'){
  var q=new URLSearchParams(location.search), S={cat:q.get('cat')||'all', max:80000, stock:false, sort:'pop'};
  if(S.cat!=='all' && !O.CATS[S.cat]) S.cat='all';
  var chips=$('#chips'), grid=$('#grid'), pr=$('#pr'), prv=$('#prv');
  chips.innerHTML='<button type="button" class="chip" data-c="all">Вся мебель</button>'+Object.keys(O.CATS).map(function(k){ return '<button type="button" class="chip" data-c="'+k+'">'+O.CATS[k]+'</button>'; }).join('');
  var drawCat=function(){
    var a=O.P.filter(function(p){ return (S.cat==='all'||p.cat===S.cat) && p.price<=S.max && (!S.stock||p.stock); });
    a.sort(S.sort==='asc'?function(x,y){return x.price-y.price}:S.sort==='desc'?function(x,y){return y.price-x.price}:function(x,y){return y.pop-x.pop});
    grid.innerHTML=a.map(card).join(''); grid.hidden=!a.length; $('#empty').hidden=!!a.length;
    $('#count').textContent=a.length+' '+O.plural(a.length,'предмет','предмета','предметов');
    prv.textContent='до '+O.rub(S.max);
    $$('.chip',chips).forEach(function(c){ c.setAttribute('aria-pressed',c.getAttribute('data-c')===S.cat); });
    $('#cat-title').textContent=S.cat==='all'?'Каталог':O.CATS[S.cat];
    history.replaceState(null,'',S.cat==='all'?location.pathname:'?cat='+S.cat);
  };
  chips.addEventListener('click',function(e){ var c=e.target.closest('.chip'); if(!c) return; S.cat=c.getAttribute('data-c'); drawCat(); });
  pr.addEventListener('input',function(){ S.max=+pr.value; fill(pr); drawCat(); }); fill(pr);
  $('#instock').addEventListener('change',function(e){ S.stock=e.target.checked; drawCat(); });
  $('#sort').addEventListener('change',function(e){ S.sort=e.target.value; drawCat(); });
  $('#reset').addEventListener('click',function(){ S.cat='all'; S.max=80000; S.stock=false; pr.value=80000; fill(pr); $('#instock').checked=false; drawCat(); });
  drawCat();
}

/* ---------- товар ---------- */
if(page==='product'){
  var p=O.byId(new URLSearchParams(location.search).get('id')), box=$('#prod');
  if(!p){ box.innerHTML='<div class="empty"><h2>Такого товара нет</h2><p style="margin:12px 0 20px">Возможно, ссылка устарела.</p><a class="btn" href="catalog.html">Открыть каталог</a></div>'; }
  else{
    d.title=p.name.replace(/[«»]/g,'')+' — Опора'; var opt=0, qty=1;
    box.innerHTML='<p class="crumbs"><a href="index.html">Опора</a> / <a href="catalog.html?cat='+p.cat+'">'+O.CATS[p.cat]+'</a> / '+p.name+'</p><div class="prod">'+
     '<div class="gallery"><div class="main"><img id="g-main" src="img/'+p.img[0]+'.webp" alt="'+esc(p.name)+'" width="1000" height="1000"></div>'+
     (p.img.length>1?'<div class="thumbs">'+p.img.map(function(n,i){ return '<button type="button" data-i="'+i+'" aria-pressed="'+(i===0)+'" aria-label="Фото '+(i+1)+'"><img src="img/'+n+'-s.webp" alt="" width="84" height="84"></button>'; }).join('')+'</div>':'')+'</div>'+
     '<div class="pinfo"><h1>'+p.name+'</h1><p class="price num" id="p-price"></p><p class="stock'+(p.stock?'':' order')+'">'+(p.stock?'В наличии, доставим за 3 дня':'Под заказ, изготовим за 3 недели')+'</p><p class="desc">'+p.desc+'</p>'+
     (p.opt?'<fieldset class="opt"><legend>'+p.opt.name+'</legend><div class="chips" id="p-opt">'+p.opt.list.map(function(o,i){ return '<button type="button" class="chip" data-i="'+i+'" aria-pressed="'+(i===0)+'">'+o[0]+(o[1]?' · +'+O.rub(o[1]):'')+'</button>'; }).join('')+'</div></fieldset>':'')+
     '<div class="buy"><div class="qty" role="group" aria-label="Количество"><button type="button" data-q="-1" aria-label="Меньше">−</button><output id="p-qty">1</output><button type="button" data-q="1" aria-label="Больше">+</button></div><button type="button" class="btn" id="p-add">Добавить в корзину</button></div>'+
     '<dl class="specs"><dt>Размеры</dt><dd>'+p.size+'</dd>'+(p.seat?'<dt>Посадка</dt><dd>'+p.seat+'</dd>':'')+'<dt>Материал</dt><dd>Массив дуба</dd><dt>Покрытие</dt><dd>Матовое масло с твёрдым воском</dd><dt>Сборка</dt><dd>'+(p.cat==='seat'?'Приезжает собранным':'20 минут, ключ в комплекте')+'</dd><dt>Гарантия</dt><dd>5 лет</dd></dl>'+
     '<ul class="perks"><li>Бесплатная доставка по городу от '+O.rub(O.FREE_FROM)+'</li><li>Можно вернуть в течение 14 дней</li><li>Образец дерева пришлём почтой</li></ul></div></div>'+
     '<section class="sec" style="padding-bottom:0"><h2>С этим покупают</h2><div class="grid" style="margin-top:28px">'+O.P.filter(function(x){return x.id!==p.id}).sort(function(a,b){ return (b.cat===p.cat)-(a.cat===p.cat) || b.pop-a.pop; }).slice(0,4).map(card).join('')+'</div></section>';
    var price=function(){ $('#p-price').textContent=O.rub(O.priceOf(p,opt)*qty); };
    box.addEventListener('click',function(e){
      var t=e.target.closest('.thumbs button'), o=e.target.closest('#p-opt .chip'), k=e.target.closest('[data-q]');
      if(t){ $('#g-main').src='img/'+p.img[+t.getAttribute('data-i')]+'.webp'; $$('.thumbs button',box).forEach(function(x){ x.setAttribute('aria-pressed',x===t); }); }
      if(o){ opt=+o.getAttribute('data-i'); $$('#p-opt .chip').forEach(function(x){ x.setAttribute('aria-pressed',x===o); }); price(); }
      if(k){ qty=Math.min(20,Math.max(1,qty+(+k.getAttribute('data-q')))); $('#p-qty').textContent=qty; price(); }
      if(e.target.closest('#p-add')){ O.add(p.id,opt,qty); say(p.name+' в корзине'); }
    });
    price();
  }
}

/* ---------- корзина и заказ ---------- */
if(page==='cart'){
  var root=$('#cart'), promo=false, ship='pickup';
  var SHIP={pickup:['Самовывоз из шоурума','ул. Столярная, 8, ежедневно 10–20',0], city:['Курьером по городу','Подъём и сборка включены',1500], tk:['Транспортной компанией по России','Стоимость рассчитает менеджер',0]};
  var shipCost=function(sub){ return ship==='city' ? (sub>=O.FREE_FROM?0:SHIP.city[2]) : 0; };
  var totals=function(){ var sub=O.total(), off=promo?Math.round(sub*O.PROMO.off):0, sh=shipCost(sub-off); return {sub:sub,off:off,ship:sh,all:sub-off+sh}; };
  var drawSum=function(){
    var t=totals();
    $('#tot').innerHTML='<dt>Товары, '+O.count()+' шт.</dt><dd class="num">'+O.rub(t.sub)+'</dd>'+(t.off?'<dt>Промокод '+O.PROMO.code+'</dt><dd class="num">−'+O.rub(t.off)+'</dd>':'')+
      '<dt>Доставка</dt><dd class="num">'+(ship==='tk'?'по тарифу ТК':t.ship?O.rub(t.ship):'бесплатно')+'</dd><dt class="all">Итого</dt><dd class="all num">'+O.rub(t.all)+'</dd>';
    var left=O.FREE_FROM-(t.sub-t.off); $('#ship-hint').textContent=ship==='city'&&left>0?'До бесплатной доставки не хватает '+O.rub(left)+'.':'';
  };
  var draw=function(){
    var a=O.cart();
    if(!a.length){ root.innerHTML='<div class="empty"><h2>В корзине пусто</h2><p style="margin:12px 0 22px">Добавьте мебель из каталога, и она появится здесь.</p><a class="btn" href="catalog.html">Перейти в каталог</a></div>'; return; }
    if(!$('#lines')){
      root.innerHTML='<div class="cart"><div><div class="lines" id="lines"></div><p style="margin-top:18px"><a class="link" href="catalog.html">Продолжить покупки</a></p></div>'+
      '<aside class="sumbox"><h2>Ваш заказ</h2><dl class="tot" id="tot"></dl>'+
      '<div class="promo"><input class="inp" id="promo" placeholder="Промокод" aria-label="Промокод" autocomplete="off"><button type="button" class="btn ghost sm" id="promo-btn" style="min-height:52px">Применить</button></div><p class="hint" id="promo-hint">Для примера: '+O.PROMO.code+'</p>'+
      '<form class="order" id="order" novalidate><div class="radios" role="radiogroup" aria-label="Способ получения">'+Object.keys(SHIP).map(function(k){ return '<label class="radio"><input type="radio" name="ship" value="'+k+'"'+(k===ship?' checked':'')+'><span>'+SHIP[k][0]+'<small>'+SHIP[k][1]+'</small></span><span class="num">'+(k==='city'?O.rub(SHIP.city[2]):k==='tk'?'':'0 ₽')+'</span></label>'; }).join('')+'</div><p class="hint" id="ship-hint"></p>'+
      '<div class="field"><label for="o-name">Имя</label><input class="inp" id="o-name" name="name" autocomplete="name"></div>'+
      '<div class="field"><label for="o-phone">Телефон</label><input class="inp" id="o-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__"></div>'+
      '<div class="field" id="addr-f" hidden><label for="o-addr">Адрес доставки</label><input class="inp" id="o-addr" name="addr" autocomplete="street-address"></div>'+
      '<div class="field"><label for="o-note">Комментарий, если нужен</label><textarea class="inp" id="o-note" name="note"></textarea></div>'+
      '<p class="err" role="alert" id="o-err"></p><button class="btn wide">Оформить заказ</button><p class="hint">Оплата при получении или по счёту. Менеджер подтвердит заказ по телефону.</p></form></aside></div>';
      bindOrder();
    }
    $('#lines').innerHTML=a.map(function(l,i){ var p=O.byId(l.id); return '<div class="line"><a href="product.html?id='+p.id+'" tabindex="-1" aria-hidden="true"><img src="img/'+p.img[0]+'-s.webp" alt="" width="108" height="108"></a><div><a href="product.html?id='+p.id+'">'+p.name+'</a>'+(p.opt?'<small>'+p.opt.name+': '+p.opt.list[l.opt][0]+'</small>':'')+'<small class="num">'+O.rub(O.priceOf(p,l.opt))+' за штуку</small></div>'+
      '<div class="r"><span class="sum num">'+O.rub(O.priceOf(p,l.opt)*l.qty)+'</span><div class="qty" role="group" aria-label="Количество"><button type="button" data-i="'+i+'" data-q="-1" aria-label="Меньше">−</button><output>'+l.qty+'</output><button type="button" data-i="'+i+'" data-q="1" aria-label="Больше">+</button></div><button type="button" class="del" data-del="'+i+'">Убрать</button></div></div>'; }).join('');
    drawSum();
  };
  var orderText=function(no,f){
    var t=totals(), s='Заказ № '+no+' с сайта «Опора»\n\n';
    O.cart().forEach(function(l){ var p=O.byId(l.id); s+='• '+p.name+(p.opt?' ('+p.opt.list[l.opt][0]+')':'')+' × '+l.qty+' = '+O.rub(O.priceOf(p,l.opt)*l.qty)+'\n'; });
    if(t.off) s+='\nСкидка по промокоду: −'+O.rub(t.off);
    s+='\nПолучение: '+SHIP[ship][0]+(ship==='city'?' ('+(t.ship?O.rub(t.ship):'бесплатно')+')':'')+'\nИтого: '+O.rub(t.all)+'\n\nИмя: '+f.name+'\nТелефон: '+f.phone+(f.addr?'\nАдрес: '+f.addr:'')+(f.note?'\nКомментарий: '+f.note:'');
    return s.replace(/ /g,' ');
  };
  var bindOrder=function(){
    var form=$('#order'), ph=$('#o-phone');
    ph.addEventListener('input',function(){ var v=ph.value.replace(/\D/g,''); if(v[0]==='8') v='7'+v.slice(1); if(v&&v[0]!=='7') v='7'+v; v=v.slice(0,11); var o=v?'+7':''; if(v.length>1) o+=' ('+v.slice(1,4); if(v.length>4) o+=') '+v.slice(4,7); if(v.length>7) o+='-'+v.slice(7,9); if(v.length>9) o+='-'+v.slice(9,11); ph.value=o; });
    form.addEventListener('change',function(e){ if(e.target.name==='ship'){ ship=e.target.value; $('#addr-f').hidden=ship==='pickup'; drawSum(); } });
    $('#promo-btn').addEventListener('click',function(){
      var v=$('#promo').value.trim().toUpperCase(), h=$('#promo-hint');
      promo = v===O.PROMO.code || v==='OPORA10';
      h.className='hint '+(promo?'ok':'bad'); h.textContent=promo?'Промокод применён: скидка 10%.':'Такого промокода нет. Для примера: '+O.PROMO.code; drawSum();
    });
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var f={name:$('#o-name').value.trim(), phone:ph.value, addr:ship==='pickup'?'':$('#o-addr').value.trim(), note:$('#o-note').value.trim()}, msg='';
      if(f.name.length<2){ msg='Напишите, как к вам обращаться.'; $('#o-name').focus(); }
      else if(f.phone.replace(/\D/g,'').length<11){ msg='Укажите телефон полностью: 11 цифр.'; ph.focus(); }
      else if(ship!=='pickup' && f.addr.length<5){ msg='Укажите адрес доставки.'; $('#o-addr').focus(); }
      $('#o-err').textContent=msg; if(msg) return;
      var no=String(Date.now()).slice(-6), text=orderText(no,f), enc=encodeURIComponent(text);
      root.innerHTML='<div class="done" tabindex="-1"><h1>Заказ № '+no+' собран</h1><p class="lead" style="margin-top:14px">Отправьте его нам в мессенджер одним нажатием, и менеджер подтвердит наличие и время доставки.</p><pre id="o-text"></pre>'+
        '<div class="acts"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+O.PHONE+'?text='+enc+'">Отправить в WhatsApp</a><a class="btn ghost" target="_blank" rel="noopener" href="https://t.me/share/url?url='+encodeURIComponent('https://opora.example')+'&text='+enc+'">Отправить в Telegram</a><button type="button" class="btn ghost" id="o-copy">Скопировать текст</button></div>'+
        '<p class="hint" style="margin-top:18px">Демо-сайт: номер магазина условный, заказ никуда не уходит, пока вы сами не отправите сообщение.</p></div>';
      $('#o-text').textContent=text; O.save([]); $('.done').focus(); scrollTo(0,0);
      $('#o-copy').addEventListener('click',function(){ var b=this; (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(function(){ b.textContent='Скопировано'; },function(){ var r=d.createRange(); r.selectNodeContents($('#o-text')); var s=getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent='Выделено: нажмите «Копировать»'; }); });
    });
  };
  root.addEventListener('click',function(e){
    var k=e.target.closest('.line [data-q]'), del=e.target.closest('[data-del]'), a;
    if(k){ a=O.cart(); var l=a[+k.getAttribute('data-i')]; l.qty=Math.min(20,Math.max(1,l.qty+(+k.getAttribute('data-q')))); O.save(a); draw(); }
    if(del){ a=O.cart(); a.splice(+del.getAttribute('data-del'),1); O.save(a); draw(); }
  });
  draw();
}
reveal();
})();
