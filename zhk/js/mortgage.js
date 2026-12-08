/* ЖК «Притока» — ипотечный калькулятор */
(function(){
'use strict';
var d=document, Z=window.Z, $=window.$z.$, $$=window.$z.$$, fill=window.$z.fill;
var P=$('#m-price'), D=$('#m-down'), Y=$('#m-years');
var q=new URLSearchParams(location.search).get('price');
if(q && +q>=4e6 && +q<=14e6){ P.value=(+q/1e6).toFixed(2); fill(P); }
function years(n){ return n+' '+Z.plural(n,'год','года','лет'); }
function calc(){
  var prog=$('input[name=prog]:checked'), rate=+prog.value, maxY=+prog.getAttribute('data-max');
  if(+Y.max!==maxY){ Y.max=maxY; if(+Y.value>maxY) Y.value=maxY; $('.rng:nth-child(3) .lim span:last-child').textContent=years(maxY); fill(Y); }
  var price=+P.value*1e6, down=price*D.value/100, sum=price-down, n=+Y.value;
  var pay=Z.pay(sum,rate,n), over=pay*n*12-sum;
  $('#o-price').textContent=Z.mln(price);
  $('#o-down').textContent=D.value+'% · '+Z.mln(down);
  $('#o-years').textContent=years(n);
  $('#o-pay').innerHTML=Z.rub(pay)+' <small>в месяц</small>';
  $('#o-sum').textContent=Z.rub(sum);
  $('#o-over').textContent=over>1?Z.rub(over):'нет';
  $('#o-inc').textContent='от '+Z.rub(Math.ceil(pay/0.45/1000)*1000);
  var w=$('#o-warn'); w.hidden=!(rate===6 && sum>6e6);
  if(!w.hidden) w.textContent='По семейной программе банк выдаёт до 6 млн ₽. Увеличьте взнос на '+Z.rub(sum-6e6)+' или выберите другую программу.';
  // график: по годам доля процентов и основного долга
  var r=rate/1200, bal=sum, h='', maxYear=pay*12;
  for(var y=0;y<n;y++){
    var int=0, prin=0;
    for(var m=0;m<12;m++){ var i=bal*r, p=pay-i; int+=i; prin+=p; bal-=p; }
    h+='<div title="'+(y+1)+'-й год"><i style="height:'+(int/maxYear*100).toFixed(1)+'%"></i><u style="height:'+(prin/maxYear*100).toFixed(1)+'%"></u></div>';
  }
  $('#chart').innerHTML=h;
}
[P,D,Y].forEach(function(el){ el.addEventListener('input',calc); });
$$('input[name=prog]').forEach(function(el){ el.addEventListener('change',calc); });
calc();
})();
