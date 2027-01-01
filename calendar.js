(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const first=Date.UTC(2027,0,1), span=86400000;
  const months='Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' ');
  const when='января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
  const week='Воскресенье Понедельник Вторник Среда Четверг Пятница Суббота'.split(' ');
  const phases=['Новолуние','Растущий серп','Первая четверть','Растущая Луна','Полнолуние','Убывающая Луна','Последняя четверть','Убывающий серп'];
  const corners={'СВ':'северо-восток','СЗ':'северо-запад','ЮЗ':'юго-запад','ЮВ':'юго-восток','Ю':'юг','С':'север','В':'восток','З':'запад'};
  const pad=n=>String(n).padStart(2,'0');
  const dayOfYear=(month,date)=>1+(Date.UTC(2027,month,date)-first)/span;
  const format=(m,d)=>d+' '+when[m]+' 2027';
  const datesIn=m=>new Date(Date.UTC(2027,m+1,0)).getUTCDate();
  const mondayOffset=m=>(new Date(Date.UTC(2027,m,1)).getUTCDay()+6)%7;
  let saved;
  try { saved=localStorage.getItem('almanac.2027.city'); } catch {}
  const defaultCity=cities.find(c=>c.id==='moscow');
  let city=cities.find(c=>c.id===saved)||defaultCity;
  function now() {
    const p=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'numeric',day:'numeric',timeZone:city.zone}).formatToParts(new Date());
    const parts=Object.fromEntries(p.map(x=>[x.type,+x.value]));
    return parts.year===2027 ? dayOfYear(parts.month-1,parts.day) : null;
  }
  function hashDate(){
    const pair=/^#2027-(\d{2})-(\d{2})$/.exec(location.hash);
    if(!pair) return null;
    const m=Number(pair[1])-1,d=Number(pair[2]);
    return m>=0&&m<12&&d>0&&d<=datesIn(m)?dayOfYear(m,d):null;
  }
  const prev=document.querySelector('.prev'),next=document.querySelector('.next');
  let page=hashDate()??now()??1, m, d, dow, sun, fun;
  let follows=!hashDate(),startTouch;
  const dialog=$('panel');
  function set(id,str){$(id).textContent=str}
  function popup(title,body) {
    set('panelTitle',title);
    $('panelBody').innerHTML=body;
    if(!dialog.open)dialog.showModal();
  }
  function go(n,auto=false){
    follows=auto;
    page=1+(n-1+365)%365;
    if(dialog.open)dialog.close();
    render();
    const current=auto?'':'#2027-'+pad(m+1)+'-'+pad(d);
    try {history.replaceState(null,'',location.pathname+location.search+current)}catch {}
  }
  function monthGrid(node,month,small) {
    node.replaceChildren();
    const skip=mondayOffset(month),last=datesIn(month);
    node.classList.toggle('six',skip+last>35);
    (small?['П','В','С','Ч','П','С','В']:['Пн','Вт','Ср','Чт','Пт','Сб','Вс']).forEach((name,i)=>{
      const e=document.createElement('strong');
      e.textContent=name;e.classList.toggle('wknd',i>4);
      node.append(e);
    });
    for(let i=1;i<=last;i++) {
      const num=document.createElement('button');
      num.textContent=i;
      if(i===1)num.style.gridColumnStart=skip+1;
      if((skip+i-1)%7>=5)num.className='wknd';
      if(month===m&&i===d)num.setAttribute('aria-current','date');
      num.setAttribute('aria-label',format(month,i));
      num.onclick=()=>{go(dayOfYear(month,i)); if(small) $('mini').querySelector('[aria-current="date"]')?.focus?.({preventScroll:true})};
      node.append(num);
    }
  }
  function showSymbol(art,symbol){
    // The painted objects in the 5 × 5 sheet have slightly irregular spacing.
    const x=[142,383,625,866,1111][symbol.index%5];
    const y=[153,397,638,875,1116][Math.floor(symbol.index/5)];
    const position=px=>100*(px-108)/(1254-216)+'%';
    art.className='emblemArt';
    art.style.backgroundPosition=position(x)+' '+position(y);
    art.setAttribute('role','img');
    art.setAttribute('aria-label',symbol.alt);
  }
  function renderPond(hasPicture){
    const pond=$('pond'), symbol=window.calendarSymbol(page), emblem=$('emblem');
    const phrase=window.calendarWisdom(page);
    $('wisdom').hidden=!phrase;
    set('wisdom',phrase||'');
    // The outer picture changes sides, leaving the middle for the fish.
    const direction=page%2 ? 1 : -1;
    pond.style.setProperty('--direction',direction);
    pond.style.setProperty('--drift',page%3-1);
    emblem.hidden=!symbol;
    emblem.replaceChildren();
    emblem.removeAttribute('aria-label');
    if(!symbol)return;
    const positions=[[-.34,-.24],[.35,.22],[-.39,.1],[.25,-.33],[.39,-.1],[-.26,.32]];
    const [x,y]=hasPicture ? [-.34*direction,-.24*direction] : positions[symbol.index%positions.length];
    emblem.style.setProperty('--x',x);
    emblem.style.setProperty('--y',y);
    emblem.setAttribute('aria-label','Увеличить символ. '+symbol.alt);
    const art=document.createElement('span');
    showSymbol(art,symbol);
    emblem.append(art);
  }
  function renderEntry(){
    const entry=window.calendarEntry(page), button=$('treasure');
    renderPond(!!entry);
    button.replaceChildren();
    button.hidden=!entry;
    button.removeAttribute('aria-label');
    if(!entry)return;
    const img=document.createElement('img');
    img.setAttribute('src',entry.image);
    img.setAttribute('alt',entry.alt);
    button.setAttribute('aria-label','Увеличить изображение. '+entry.alt);
    button.append(img);
  }
  function render() {
    const date=new Date(first+(page-1)*span);
    const [ink,rule]=calendarPalette(page);
    document.documentElement.style.setProperty('--red',ink);
    document.documentElement.style.setProperty('--blue',rule);
    m=date.getUTCMonth();d=date.getUTCDate();dow=date.getUTCDay();
    sun=sky(2027,m+1,d,city.id);fun=almanac(page);
    $('page').classList.toggle('sunday',dow===0);
    $('page').classList.toggle('double',d>=10);
    set('fullDate',week[dow]+', '+format(m,d));
    document.title=format(m,d)+' · Китайский календарь';
    set('dateBottom',format(m,d));
    $('dateBottom').setAttribute('aria-label',format(m,d)+'. Выбрать дату');
    set('month',months[m].toUpperCase());
    $('month').setAttribute('font-size',months[m].length>7?'25':'28');
    set('week',String(1+Math.floor((page+3)/7)));
    set('day',week[dow]);
    $('day').classList.toggle('long',week[dow].length>10);
    $('lunarDate').innerHTML=fun.lunarDate.replace(' · ','<span class="separator"> · </span>');
    set('officer',fun.officer);
    set('term',fun.solarTerm);
    $('cycle').setAttribute('aria-label','Китайский лунный календарь. '+fun.lunarDate);
    $('cycleInfo').setAttribute('aria-label','Характер дня. '+fun.officer+'. Сезон. '+fun.solarTerm);
    $('choose').setAttribute('aria-label',format(m,d)+'. Выбрать дату');
    $('lunar').title='Фаза Луны. '+phases[Math.round(sun.phase*8)%8];
    $('lunar').setAttribute('aria-label',$('lunar').title);
    $('numberBox').setAttribute('viewBox',d<10?'211 86 218 242':'124 86 392 242');
    draw(m+1,d,dow,sun.phase);
    set('town',city.name);$('location').setAttribute('aria-label',city.name+'. Выбрать город');
    set('up',sun.sunrise);set('down',sun.sunset);
    set('counter',page+'/365');
    set('percent',(100*page/365).toFixed(1).replace('.',',')+'%');
    $('sunInfo').setAttribute('aria-label',city.name+'. Восход в '+sun.sunrise+', закат в '+sun.sunset+'. '+page+'-й день года.');
    ['yes','no'].forEach(id=>{
      $(id).innerHTML=fun[id].map(x=>'<span'+(x.length>13?' class="longTip"':'')+'>'+x+'</span>').join('');
    });
    renderEntry();
    $('winds').querySelectorAll('b').forEach((e,i)=>e.textContent=fun.directions[i]);
    monthGrid($('mini'),m,true);
    set('today',now()===null?'1 января':'Сегодня');
    $('today').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#dateicon"/></svg>');
    prev.title=page===1?'31 декабря 2027':'Предыдущий день';
    next.title=page===365?'1 января 2027':'Следующий день';
  }
  let visibleMonth;
  function pick(){
    visibleMonth=m;
    popup('Выбрать дату · 2027','<div class="picker"><button aria-label="Предыдущий месяц" id="backMonth"><svg viewBox="0 0 24 24"><use href="#chevron"/></svg></button><select id="monthSelect" aria-label="Месяц">'+months.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select><button id="nextMonth" aria-label="Следующий месяц"><svg viewBox="0 0 24 24"><use href="#chevron"/></svg></button></div><div class="dates" id="days"></div>');
    function select(n){
      visibleMonth=(n+12)%12;
      $('monthSelect').value=visibleMonth;
      monthGrid($('days'),visibleMonth,false);
    }
    select(m);
    $('monthSelect').onchange=e=>select(+e.target.value);
    $('backMonth').onclick=()=>select(visibleMonth-1);
    $('nextMonth').onclick=()=>select(visibleMonth+1);
  }
  function changeCity(){
    popup('Выбрать город','<div class="cityList"></div>');
    const list=dialog.querySelector('.cityList');
    [...cities].sort((a,b)=>a.name.localeCompare(b.name,'ru')).forEach(c=>{
      const btn=document.createElement('button');btn.textContent=c.name;btn.setAttribute('aria-pressed',c===city);
      btn.onclick=()=>{
        city=c;try{localStorage.setItem('almanac.2027.city',c.id)}catch{}
        dialog.close();
        if(follows)page=now()??1;
        render();
      };
      list.append(btn);
    });
    list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'});
  }
  $('choose').onclick=$('dateBottom').onclick=pick;
  $('today').onclick=()=>go(now()??1,true);
  $('location').onclick=changeCity;
  $('cycle').onclick=$('cycleInfo').onclick=()=>{
    popup('Китайский календарь',
      '<p class="tag">'+format(m,d)+'</p>'+
      '<p><b>Лунная дата</b><br>'+fun.lunarDate+'</p>'+
      '<p><b>Солнечный сезон</b><br>'+fun.solarTerm+'</p>'+
      '<p class="large">'+fun.officer+' · '+fun.reading+'</p>'+
      '<p>'+fun.meaning+'</p>'+
      '<p class="explain">В китайском альманахе двенадцать типов дня. Они сменяют друг друга по кругу. В начале нового солнечного месяца предыдущий тип повторяется. Занятия на странице подобраны по смыслу этого цикла.</p>');
  };
  $('emblem').onclick=()=>{
    const symbol=window.calendarSymbol(page);
    if(!symbol)return;
    popup('Просмотр символа','<div class="artZoom"><span id="largeEmblem"></span></div>');
    showSymbol($('largeEmblem'),symbol);
  };
  $('treasure').onclick=()=>{
    const entry=window.calendarEntry(page);
    if(!entry)return;
    popup('Просмотр изображения','<div class="artZoom"><img id="big" alt=""></div>');
    $('big').setAttribute('alt',entry.alt);
    $('big').setAttribute('src',entry.image);
  };
  $('lunar').onclick=()=>{
    popup('Фаза Луны','<p class="tag">'+format(m,d)+' · '+city.name+'</p><p class="large">'+phases[Math.round(sun.phase*8)%8]+'</p><p>В полдень освещено около '+Math.round(50*(1-Math.cos(sun.phase*2*Math.PI)))+'% диска.</p>');
  };
  $('sunInfo').onclick=()=>{
    const minutes=s=>60*Number(s.slice(0,2))+Number(s.slice(-2));
    const delta=minutes(sun.sunset)-minutes(sun.sunrise);
    popup('Восход и закат','<p class="tag">'+format(m,d)+' · '+city.name+'</p><p class="large">'+sun.sunrise+' — '+sun.sunset+'</p><p>Световой день длится '+Math.floor(delta/60)+' ч '+delta%60+' мин. Время местное.</p><button class="action" id="another">Сменить город</button>');
    $('another').onclick=changeCity;
  };
  $('winds').onclick=()=>popup('Направления дня','<p class="tag">'+format(m,d)+'</p>'+['Радость','Счастье','Богатство'].map((x,i)=>'<p><b>'+x+'</b> — '+corners[fun.directions[i]]+'</p>').join('')+'<p>Направления следуют десятидневному циклу китайского календаря.</p>');
  prev.onclick=()=>go(page-1);
  next.onclick=()=>go(page+1);
  document.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||dialog.open)return;
    if(window.scrollY>0 && ['Home','PageUp','PageDown'].includes(e.key))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(page+(e.key==='ArrowLeft'?-1:1))}
    if(e.key==='Home'){e.preventDefault();go(now()??1,true)}
    if(['PageUp','PageDown'].includes(e.key)){
      e.preventDefault();
      const newMonth=(m+(e.key==='PageUp'?11:1))%12;
      go(dayOfYear(newMonth,Math.min(d,datesIn(newMonth))));
    }
  });
  for(const screen of [$('page'),$('pond')]){
    screen.addEventListener('touchstart',e=>{startTouch=e.touches.length===1?e.touches[0]:null},{passive:true});
    screen.addEventListener('touchcancel',()=>{startTouch=null},{passive:true});
    screen.addEventListener('touchend',e=>{
      if(!startTouch||e.touches.length)return;
      const dx=e.changedTouches[0].clientX-startTouch.clientX,dy=e.changedTouches[0].clientY-startTouch.clientY;
      if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6){if(e.cancelable)e.preventDefault();go(page+(dx<0?1:-1))}
      startTouch=null;
    },{passive:false});
  }
  // Open a date on the calendar page, including reloads and old links.
  function showCalendarPage(){document.documentElement.scrollTop=0}
  window.addEventListener('pageshow',showCalendarPage);
  window.addEventListener('hashchange',()=>{
    go(hashDate()??now()??1,!hashDate());
    showCalendarPage();
  });
  function refresh(){if(follows&&!dialog.open&&page!==(now()??1))go(now()??1,true)}
  document.addEventListener('visibilitychange',refresh);setInterval(refresh,30000);
  render();
  showCalendarPage();
})();
