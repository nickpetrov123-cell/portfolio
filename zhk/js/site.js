/* ЖК «Притока» — общее поведение: меню, появление блоков, формы, квиз */
(function(){
'use strict';
var d=document, Z=window.Z;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
window.$z={$:$,$$:$$};

/* мобильное меню */
var burger=$('.burger'), nav=$('.nav');
if(burger){
  var setMenu=function(o){ nav.classList.toggle('open',o); burger.setAttribute('aria-expanded',o); burger.setAttribute('aria-label',o?'Закрыть меню':'Открыть меню'); d.body.style.overflow=o?'hidden':''; };
  burger.addEventListener('click',function(){ setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click',function(e){ if(e.target.closest('a,button')) setMenu(false); });
  d.addEventListener('keydown',function(e){ if(e.key==='Escape') setMenu(false); });
  window.addEventListener('resize',function(){ if(innerWidth>1080) setMenu(false); });
}

/* появление блоков при прокрутке */
var rv=$$('.rv,.bars');
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px',threshold:.08});
  rv.forEach(function(el){ io.observe(el); });
}else rv.forEach(function(el){ el.classList.add('in'); });

/* заполнение ползунка цветом */
function fill(r){ r.style.setProperty('--f',((r.value-r.min)/(r.max-r.min)*100)+'%'); }
window.$z.fill=fill;
$$('input[type=range]').forEach(function(r){ fill(r); r.addEventListener('input',function(){ fill(r); }); });

/* телефон: +7 (999) 123-45-67 */
function mask(inp){
  inp.addEventListener('input',function(){
    var v=inp.value.replace(/\D/g,''); if(v[0]==='8') v='7'+v.slice(1); if(v && v[0]!=='7') v='7'+v; v=v.slice(0,11);
    var o=v?'+7':''; if(v.length>1) o+=' ('+v.slice(1,4); if(v.length>4) o+=') '+v.slice(4,7); if(v.length>7) o+='-'+v.slice(7,9); if(v.length>9) o+='-'+v.slice(9,11);
    inp.value=o;
  });
}
/* формы: проверка и сообщение об успехе (демо: данные никуда не отправляются) */
function bindForm(f){
  $$('input[type=tel]',f).forEach(mask);
  f.setAttribute('novalidate','');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var nm=$('[name=name]',f), ph=$('[name=phone]',f), er=$('.err',f), msg='';
    if(nm && nm.value.trim().length<2){ msg='Напишите, как к вам обращаться.'; nm.focus(); }
    else if(ph && ph.value.replace(/\D/g,'').length<11){ msg='Укажите телефон полностью: 11 цифр.'; ph.focus(); }
    if(er) er.textContent=msg;
    if(msg) return;
    var ok=$('.form-ok',f); f.classList.add('sent'); if(ok){ ok.setAttribute('tabindex','-1'); ok.focus(); }
  });
}
window.$z.bindForm=bindForm;
$$('form[data-form]').forEach(bindForm);

/* листание галереи */
$$('[data-gal]').forEach(function(nv){
  var g=d.getElementById(nv.getAttribute('data-gal'));
  nv.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; g.scrollBy({left:(b.hasAttribute('data-prev')?-1:1)*Math.min(g.clientWidth*.8,740),behavior:'smooth'}); });
});

/* сравнение «до и после» */
$$('.cmp').forEach(function(c){ var r=$('input',c); r.addEventListener('input',function(){ c.style.setProperty('--x',r.value+'%'); }); });

/* ---- квиз «Подберём квартиру за 4 вопроса» ---- */
var QUIZ=[
 {q:'Сколько комнат нужно?', key:'rooms', opts:[['Студия',0],['1 комната',1],['2 комнаты',2],['3 комнаты',3],['Пока не решили',-1]]},
 {q:'Какой бюджет рассматриваете?', key:'max', opts:[['До 5 млн ₽',5e6],['До 8 млн ₽',8e6],['До 12 млн ₽',12e6],['Без ограничений',1e12]]},
 {q:'На какой высоте хотите жить?', key:'fl', opts:[['Пониже: 2–5 этаж',[2,5]],['Середина: 6–10 этаж',[6,10]],['Повыше: 11–15 этаж',[11,15]],['Не важно',[2,15]]]},
 {q:'Когда планируете покупку?', key:'when', opts:[['В ближайший месяц','месяц'],['В течение полугода','полгода'],['Ближе к сдаче дома','к сдаче'],['Пока присматриваюсь','присматриваюсь']]}
];
var dlg, step=0, ans={};
function quizHTML(){
  if(step<QUIZ.length){
    var s=QUIZ[step], h='<div class="quiz-prog"><i style="width:'+((step+1)/(QUIZ.length+1)*100)+'%"></i></div><p class="step-n">Вопрос '+(step+1)+' из '+QUIZ.length+'</p><h3 id="quiz-t">'+s.q+'</h3><div class="quiz-opts">';
    s.opts.forEach(function(o,i){ h+='<button type="button" data-i="'+i+'" aria-pressed="'+(ans[s.key+'_i']===i)+'">'+o[0]+'</button>'; });
    h+='</div><div class="quiz-foot">'+(step?'<button type="button" class="btn sm" data-back>Назад</button>':'<span></span>')+'</div>';
    return h;
  }
  var list=Z.flats.filter(function(f){ return f.status==='free' && (ans.rooms<0||f.rooms===ans.rooms) && f.price<=ans.max && f.floor>=ans.fl[0] && f.floor<=ans.fl[1]; }).sort(function(a,b){return a.price-b.price});
  var h='<div class="quiz-prog"><i style="width:100%"></i></div>';
  if(list.length){
    h+='<h3 id="quiz-t">Нашли '+list.length+' '+Z.plural(list.length,'квартиру','квартиры','квартир')+'</h3><p>Вот три самых доступных. Оставьте телефон, и менеджер пришлёт всю подборку с планировками.</p><div class="quiz-res">';
    list.slice(0,3).forEach(function(f){ h+='<a href="flats.html?flat='+f.id+'"><b>'+Z.ROOM_NAME[f.rooms]+', '+Z.area(f.area)+'</b><b class="num">'+Z.mln(f.price)+'</b><small>'+f.floor+' этаж · вид: '+f.view.toLowerCase()+' · № '+f.id+'</small></a>'; });
    h+='</div>';
  }else{
    h+='<h3 id="quiz-t">Под такие условия свободных квартир нет</h3><p style="margin:10px 0 18px">Оставьте телефон: менеджер предложит близкие варианты и сообщит, если бронь снимется.</p>';
  }
  h+='<form data-form><div class="field"><label for="qz-name">Имя</label><input class="inp" id="qz-name" name="name" autocomplete="name"></div><div class="field" style="margin-top:12px"><label for="qz-phone">Телефон</label><input class="inp" id="qz-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__"></div><p class="err" role="alert"></p><div class="quiz-foot" style="margin-top:6px"><button type="button" class="btn sm" data-back>Назад</button><button class="btn fill">Получить подборку</button></div><div class="form-ok"><strong>Заявка принята</strong>Менеджер позвонит в течение 15 минут в рабочее время.</div></form>';
  return h;
}
function quizDraw(){ var box=$('.quiz',dlg); box.innerHTML=quizHTML(); var f=$('form',box); if(f) bindForm(f); }
function openQuiz(){
  if(!dlg){
    dlg=d.createElement('dialog'); dlg.className='modal narrow'; dlg.setAttribute('aria-labelledby','quiz-t');
    dlg.innerHTML='<button class="modal-x" aria-label="Закрыть">×</button><div class="modal-in quiz"></div>';
    d.body.appendChild(dlg);
    dlg.addEventListener('click',function(e){
      if(e.target===dlg || e.target.closest('.modal-x')){ dlg.close(); return; }
      var o=e.target.closest('.quiz-opts button'), b=e.target.closest('[data-back]');
      if(o){ var s=QUIZ[step], i=+o.getAttribute('data-i'); ans[s.key]=s.opts[i][1]; ans[s.key+'_i']=i; step++; quizDraw(); }
      else if(b){ step=Math.max(0,step-1); quizDraw(); }
    });
  }
  step=0; ans={}; quizDraw();
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
}
d.addEventListener('click',function(e){ var t=e.target.closest('[data-quiz]'); if(t){ e.preventDefault(); openQuiz(); } });
})();
