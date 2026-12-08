/* ЖК «Притока» — данные о квартирах и общие функции.
   Чтобы поменять цены или статусы, правьте массив Z.flats (или формулу ниже). */
(function(){
'use strict';
var Z = window.Z = {};

Z.FLOORS = [2,3,4,5,6,7,8,9,10,11,12,13,14,15];
Z.RATE_FAMILY = 6;          // ставка «Семейной ипотеки», % годовых
Z.BASE = 148000;            // базовая цена за м², ₽

// шесть квартир на этаже: позиция, тип, площадь, вид, прямоугольник на плане этажа (x,y,w,h)
Z.POS = [
 {pos:1, rooms:2, area:61.8, view:'Река и запад', river:1, box:[0,0,214,128]},
 {pos:2, rooms:1, area:38.4, view:'Река',         river:1, box:[214,0,136,128]},
 {pos:3, rooms:3, area:84.6, view:'Река и восток',river:1, box:[350,0,250,128]},
 {pos:4, rooms:1, area:41.2, view:'Двор',         river:0, box:[0,162,170,128]},
 {pos:5, rooms:0, area:26.9, view:'Двор',         river:0, box:[296,162,134,128]},
 {pos:6, rooms:0, area:29.3, view:'Двор и восток',river:0, box:[430,162,170,128]}
];
Z.ROOM_NAME = ['Студия','1-комнатная','2-комнатная','3-комнатная'];
Z.ROOM_SHORT = ['Студия','1 комната','2 комнаты','3 комнаты'];
Z.STATUS = {free:'Свободна', hold:'Бронь', sold:'Продана'};

// детерминированный «случай», чтобы статусы не менялись от загрузки к загрузке
function rnd(n){ var x = Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }

Z.flats = [];
Z.FLOORS.forEach(function(fl, fi){
  Z.POS.forEach(function(p){
    var num = fi*6 + p.pos;
    var k = [1.12,1.04,1,0.95][p.rooms] * (1+fi*0.006) * (p.river?1.07:1);
    var ppm = Math.round(Z.BASE*k/500)*500;
    var price = Math.round(ppm*p.area/10000)*10000;
    var r = rnd(num), soldCut = 0.36 - fi*0.012, st = r<soldCut ? 'sold' : (r<soldCut+0.12 ? 'hold' : 'free');
    Z.flats.push({id:num, floor:fl, pos:p.pos, rooms:p.rooms, area:p.area, view:p.view, river:p.river, price:price, ppm:Math.round(price/p.area), status:st});
  });
});

Z.byId = function(id){ id=+id; for(var i=0;i<Z.flats.length;i++) if(Z.flats[i].id===id) return Z.flats[i]; return null; };
Z.onFloor = function(fl){ return Z.flats.filter(function(f){return f.floor===fl}); };

// форматирование
Z.rub = function(n){ return Math.round(n).toLocaleString('ru-RU').replace(/ |\s/g,' ')+' ₽'; };
Z.mln = function(n){ return (n/1e6).toFixed(2).replace('.',',')+' млн ₽'; };
Z.area = function(a){ return String(a).replace('.',',')+' м²'; };
Z.plural = function(n,a,b,c){ var m=n%100, d=n%10; return (m>10&&m<20)?c:(d===1?a:(d>1&&d<5?b:c)); };

// аннуитетный платёж
Z.pay = function(sum, ratePct, years){
  var n = years*12; if(ratePct<=0) return sum/n;
  var r = ratePct/1200; return sum*r/(1-Math.pow(1+r,-n));
};

// избранное в памяти браузера
var KEY='pritoka-fav';
Z.favs = function(){ try{ return JSON.parse(localStorage.getItem(KEY)||'[]'); }catch(e){ return Z._fav||[]; } };
Z.toggleFav = function(id){
  var a=Z.favs(), i=a.indexOf(id); if(i<0) a.push(id); else a.splice(i,1);
  Z._fav=a; try{ localStorage.setItem(KEY,JSON.stringify(a)); }catch(e){}
  return i<0;
};

/* ---- чертежи планировок ---- */
// комнаты: [x,y,w,h,название,тип]; тип: '' жилая, 'wet' санузел, 'out' балкон
var PLANS = {
 0:{w:300,h:300, rooms:[[0,0,300,196,'Кухня-гостиная',''],[0,196,112,104,'Прихожая',''],[112,196,96,104,'Санузел','wet'],[208,196,92,104,'Гардероб','']], win:[[36,0,150],[204,0,264]], door:[28,300,82]},
 1:{w:400,h:300, rooms:[[0,0,176,184,'Кухня',''],[176,0,224,184,'Спальня',''],[0,184,196,116,'Прихожая',''],[196,184,112,116,'Санузел','wet'],[308,184,92,116,'Гардероб','']], win:[[30,0,146],[214,0,366]], door:[40,300,96]},
 2:{w:500,h:310, rooms:[[0,0,214,196,'Кухня-гостиная',''],[214,0,142,196,'Спальня',''],[356,0,144,196,'Спальня',''],[0,196,184,114,'Прихожая',''],[184,196,96,114,'Санузел','wet'],[280,196,108,114,'Ванная','wet'],[388,196,112,114,'Гардероб','']], win:[[30,0,184],[240,0,330],[382,0,474]], door:[36,310,92]},
 3:{w:580,h:330, rooms:[[0,0,228,206,'Кухня-гостиная',''],[228,0,118,206,'Спальня',''],[346,0,112,206,'Спальня',''],[458,0,122,206,'Спальня',''],[0,206,204,124,'Прихожая',''],[204,206,92,124,'Санузел','wet'],[296,206,104,124,'Ванная','wet'],[400,206,82,124,'Гардероб',''],[482,206,98,124,'Лоджия','out']], win:[[30,0,198],[250,0,324],[366,0,438],[480,0,558]], door:[40,330,98]}
};
function roomAreas(rooms,total){
  var P=PLANS[rooms], sum=0, acc=0;
  P.rooms.forEach(function(r){ sum+=r[2]*r[3]; });
  return P.rooms.map(function(r,i){ var a = i===P.rooms.length-1 ? Math.round((total-acc)*10)/10 : Math.round(total*r[2]*r[3]/sum*10)/10; acc+=a; return a; });
}
// список комнат с площадями (для подписи под чертежом)
Z.planRooms = function(rooms,total){ var a=roomAreas(rooms,total); return PLANS[rooms].rooms.map(function(r,i){ return [r[4],a[i]]; }); };
// рисует планировку; площади комнат считаются из геометрии и сводятся к общей площади
Z.planSVG = function(rooms, total, mirror, compact){
  var P=PLANS[rooms], pad=compact?6:30, areas=roomAreas(rooms,total), fs=[12.5,13.5,15,16.5][rooms], dy=fs*0.4;
  function X(x,w){ return mirror ? P.w-x-(w||0) : x; }
  var s='<svg class="plan-svg" style="--fs:'+fs+'px" viewBox="'+(-pad)+' '+(-pad)+' '+(P.w+pad*2)+' '+(P.h+pad*2+(compact?0:14))+'" role="img" aria-label="Планировка: '+Z.ROOM_NAME[rooms]+', '+String(total).replace('.',',')+' м²">';
  P.rooms.forEach(function(r,i){
    var x=X(r[0],r[2]);
    s+='<rect class="room '+r[5]+'" x="'+x+'" y="'+r[1]+'" width="'+r[2]+'" height="'+r[3]+'"/>';
    if(!compact){
      var cx=x+r[2]/2, cy=r[1]+r[3]/2;
      s+='<text class="rn" x="'+cx+'" y="'+(cy-dy)+'">'+r[4]+'</text><text class="ra" x="'+cx+'" y="'+(cy+fs+4)+'">'+String(areas[i].toFixed(1)).replace('.',',')+'</text>';
    }
  });
  s+='<rect class="wall" x="0" y="0" width="'+P.w+'" height="'+P.h+'"/>';
  P.win.forEach(function(w){ var a=X(w[0]), b=X(w[2]); s+='<line class="win" x1="'+a+'" y1="0" x2="'+b+'" y2="0"/><line class="win2" x1="'+a+'" y1="-2" x2="'+b+'" y2="-2"/><line class="win2" x1="'+a+'" y1="2" x2="'+b+'" y2="2"/>'; });
  var d=P.door; s+='<line class="door" x1="'+X(d[0])+'" y1="'+d[1]+'" x2="'+X(d[2])+'" y2="'+d[1]+'"/>';
  if(!compact) s+='<text class="rn" x="'+((X(d[0])+X(d[2]))/2)+'" y="'+(d[1]+24)+'">вход</text><text class="rn" x="'+(P.w/2)+'" y="-14">окна</text>';
  return s+'</svg>';
};
})();
