/* «Опора» — каталог. Чтобы добавить товар, скопируйте объект в массиве P и поменяйте поля.
   img — имена файлов из папки img без расширения; opt — необязательный выбор с доплатой. */
(function(){
'use strict';
var O = window.O = {};
O.PHONE = '79990000000';           // номер WhatsApp магазина, только цифры
O.PROMO = {code:'ОПОРА10', off:0.10};
O.FREE_FROM = 80000;               // бесплатная доставка по городу от этой суммы
O.CATS = {seat:'Стулья и кресла', table:'Столы', store:'Хранение', bed:'Спальня и прихожая'};
O.P = [
 {id:'chair-lada', name:'Стул «Лада»', cat:'seat', price:14900, pop:10, stock:1, img:['shop-chair-1','shop-chair-1-b'], size:'46 × 50 × 78 см', seat:'Высота сиденья 45 см',
  desc:'Обеденный стул с гнутой спинкой и цельным сиденьем. Спинка повторяет изгиб спины, поэтому за столом удобно сидеть долго.'},
 {id:'chair-vyaz', name:'Стул «Вязь»', cat:'seat', price:17400, pop:7, stock:1, img:['shop-chair-2'], size:'48 × 52 × 82 см', seat:'Высота сиденья 45 см',
  desc:'Стул с тонкими стойками спинки и сиденьем, сплетённым вручную из бумажного шнура. Шнур слегка пружинит и со временем темнеет вместе с дубом.'},
 {id:'armchair-tihoe', name:'Кресло «Тихое»', cat:'seat', price:46800, pop:9, stock:1, img:['shop-armchair','shop-armchair-b'], size:'74 × 80 × 76 см', seat:'Высота сиденья 40 см',
  opt:{name:'Обивка', list:[['Букле овсяное',0],['Лён натуральный',0]]},
  desc:'Низкое кресло для чтения с дубовым каркасом и толстыми съёмными подушками. Чехлы снимаются и стираются.'},
 {id:'stool-zherd', name:'Барный стул «Жердь»', cat:'seat', price:11200, pop:4, stock:1, img:['shop-stool'], size:'Ø 36 см',
  opt:{name:'Высота', list:[['65 см, для кухонного острова',0],['75 см, для барной стойки',900]]},
  desc:'Высокий стул с круглым сиденьем и кольцом для ног. Устойчив на четырёх расставленных ножках.'},
 {id:'table-krug', name:'Стол «Круг»', cat:'table', price:58000, pop:8, stock:1, img:['shop-table-dining','shop-table-dining-b'], size:'Высота 75 см',
  opt:{name:'Диаметр', list:[['100 см, на четверых',0],['120 см, на шестерых',9000]]},
  desc:'Круглый обеденный стол на точёной центральной ноге. Ноги гостей не упираются в опоры, а за круглым столом всегда найдётся место ещё одному.'},
 {id:'table-ples', name:'Журнальный стол «Плёс»', cat:'table', price:27500, pop:6, stock:1, img:['shop-table-coffee'], size:'110 × 60 × 42 см',
  desc:'Низкий овальный стол с нижней полкой для книг и пледа. Без острых углов: удобно в доме с детьми.'},
 {id:'desk-stroka', name:'Письменный стол «Строка»', cat:'table', price:39900, pop:5, stock:0, img:['shop-desk'], size:'110 × 55 × 75 см',
  desc:'Компактный рабочий стол с двумя неглубокими ящиками. Встаёт в нишу или у окна, провода прячутся в вырез задней стенки.'},
 {id:'shelf-pyat', name:'Стеллаж «Пять полок»', cat:'store', price:34600, pop:3, stock:1, img:['shop-shelf'], size:'80 × 34 × 180 см',
  desc:'Открытый стеллаж для книг и керамики. Крепится к стене одной скрытой точкой, чтобы не опрокинулся.'},
 {id:'sideboard-ambar', name:'Комод «Амбар»', cat:'store', price:72000, pop:6, stock:0, img:['shop-sideboard','shop-sideboard-b'], size:'180 × 45 × 62 см',
  desc:'Длинный низкий комод с тремя дверцами. Вместо ручек вырезы под пальцы, внутри дубовая полка с регулировкой по высоте.'},
 {id:'nightstand-nochka', name:'Тумба «Ночка»', cat:'store', price:18300, pop:5, stock:1, img:['shop-nightstand'], size:'45 × 40 × 52 см',
  desc:'Прикроватная тумба с ящиком и открытой нишей. Ящик на деревянных направляющих закрывается бесшумно.'},
 {id:'bed-son', name:'Кровать «Сон»', cat:'bed', price:64500, pop:7, stock:1, img:['shop-bed'], size:'Высота изголовья 95 см',
  opt:{name:'Спальное место', list:[['160 × 200 см',0],['180 × 200 см',7000]]},
  desc:'Низкая кровать с реечным изголовьем. Основание из дубовых ламелей, матрас покупается отдельно.'},
 {id:'bench-porog', name:'Банкетка «Порог»', cat:'bed', price:21700, pop:4, stock:1, img:['shop-bench'], size:'100 × 36 × 46 см',
  desc:'Банкетка в прихожую с полкой для обуви и льняной подушкой. Выдерживает двоих взрослых.'}
];
O.byId = function(id){ for(var i=0;i<O.P.length;i++) if(O.P[i].id===id) return O.P[i]; return null; };
O.rub = function(n){ return Math.round(n).toLocaleString('ru-RU').replace(/\s/g,' ')+' ₽'; };
O.plural = function(n,a,b,c){ var m=n%100, d=n%10; return (m>10&&m<20)?c:(d===1?a:(d>1&&d<5?b:c)); };
O.priceOf = function(p,opt){ return p.price + (p.opt ? p.opt.list[opt||0][1] : 0); };

/* корзина хранится в браузере покупателя: [{id, opt, qty}] */
var KEY='opora-cart', mem=[];
O.cart = function(){ try{ var a=JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(a)?a.filter(function(l){return O.byId(l.id)}):[]; }catch(e){ return mem; } };
O.save = function(a){ mem=a; try{ localStorage.setItem(KEY,JSON.stringify(a)); }catch(e){} d_evt(); };
O.add = function(id,opt,qty){
  var a=O.cart(), l=null; opt=opt||0;
  a.forEach(function(x){ if(x.id===id && x.opt===opt) l=x; });
  if(l) l.qty=Math.min(20,l.qty+(qty||1)); else a.push({id:id,opt:opt,qty:qty||1});
  O.save(a);
};
O.count = function(){ return O.cart().reduce(function(s,l){return s+l.qty},0); };
O.total = function(){ return O.cart().reduce(function(s,l){return s+O.priceOf(O.byId(l.id),l.opt)*l.qty},0); };
function d_evt(){ document.dispatchEvent(new CustomEvent('cart')); }
})();
