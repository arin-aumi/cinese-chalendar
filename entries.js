(() => {
  'use strict';
  // Frozen 2027 dates. Round 63 equal intervals between 1 January and 31 December.
  const originals = [
    [1, 1, 'Красный рисунок бегущего человека на стене'], // 01-01
    [7, 4, 'Строки из песни на светло-сером фоне'], // 01-07
    [13, 31, 'Голова статуи в розовых и зеленых тонах'], // 01-13
    [18, 37, 'Желтая надпись на синем фоне'], // 01-18
    [24, 23, 'Две фигуры держатся за руки'], // 01-24
    [30, 51, 'Волна с белой пеной'], // 01-30
    [36, 22, 'Синий конь с развевающейся гривой'], // 02-05
    [41, 61, 'Кот в наушниках'], // 02-10
    [47, 13, 'Белый персонаж с цветами'], // 02-16
    [53, 27, 'Две фигуры с нитью на старой иллюстрации'], // 02-22
    [59, 63, 'Две птицы на песчаном берегу'], // 02-28
    [65, 56, 'Кот за старым компьютером'], // 03-06
    [70, 24, 'Черное пушистое животное лежит на животе'], // 03-11
    [76, 14, 'Собака уснула на ноутбуке'], // 03-17
    [82, 50, 'Красный улыбающийся круг'], // 03-23
    [88, 53, 'Кот с красными сердечками'], // 03-29
    [93, 47, 'Круглый синий значок'], // 04-03
    [99, 54, 'Белый персонаж среди цветов'], // 04-09
    [105, 45, 'Желтый значок с отдыхающим персонажем'], // 04-15
    [111, 6, 'Розовые буквы на фоне зелени'], // 04-21
    [117, 21, 'Черный силуэт в позе лотоса'], // 04-27
    [122, 60, 'Тупики на склоне у моря'], // 05-02
    [128, 48, 'Голубой кит'], // 05-08
    [134, 52, 'Радуга, нарисованная карандашами'], // 05-14
    [140, 30, 'Голубая записка от руки'], // 05-20
    [145, 58, 'Черный кот на голубом фоне'], // 05-25
    [151, 11, 'Красная надпись на фоне луга'], // 05-31
    [157, 25, 'Серое море и белые буквы'], // 06-06
    [163, 55, 'Зимняя сцена с книгой'], // 06-12
    [169, 34, 'Белый вопрос на синем фоне'], // 06-18
    [174, 43, 'Черно-белая иллюстрация с венком'], // 06-23
    [180, 36, 'Бескрайняя синяя гладь'], // 06-29
    [186, 35, 'Синий прибой и белые строки'], // 07-05
    [192, 49, 'Зеленый значок с бегущими фигурками'], // 07-11
    [197, 16, 'Щенок на клавиатуре'], // 07-16
    [203, 2, 'Знак приближения в красном круге'], // 07-22
    [209, 19, 'Свет сквозь розовые лепестки'], // 07-28
    [215, 32, 'Тревожная молодость'], // 08-03
    [221, 33, 'Золотая статуя на черном фоне'], // 08-09
    [226, 57, 'Ноги у воды'], // 08-14
    [232, 26, 'Красные строки на кремовой бумаге'], // 08-20
    [238, 41, 'Одинокая фигура у моря'], // 08-26
    [244, 18, 'Белая надпись на синем квадрате'], // 09-01
    [249, 17, 'Море на горизонте'], // 09-06
    [255, 8, 'Фигуры на старинной картине'], // 09-12
    [261, 29, 'Фантастическая птица и маленький черный персонаж'], // 09-18
    [267, 7, 'Зимняя панорама в сумерках'], // 09-24
    [273, 9, 'Статуя в саду'], // 09-30
    [278, 59, 'Дельфин в волнах'], // 10-05
    [284, 42, 'Персонажи комикса в шляпах'], // 10-11
    [290, 12, 'Девушка за столом со стопкой книг'], // 10-17
    [296, 38, 'Дорога в горах под низкими облаками'], // 10-23
    [301, 62, 'Синий зимний пейзаж с запиской'], // 10-28
    [307, 28, 'Провода на фоне облаков'], // 11-03
    [313, 64, 'Путешественники с рюкзаками'], // 11-09
    [319, 39, 'Вышитые красные цветы'], // 11-15
    [325, 40, 'Два нарисованных персонажа с цветком'], // 11-21
    [330, 5, 'Белая птица с красными крыльями на желтом фоне'], // 11-26
    [336, 15, 'Собака дремлет на бумагах'], // 12-02
    [342, 20, 'Растения в песчаных дюнах'], // 12-08
    [348, 44, 'Рыба и чашка на дне'], // 12-14
    [353, 46, 'Рыжий котенок перед ноутбуком'], // 12-19
    [359, 10, 'Камни у кромки моря'], // 12-25
    [365, 3, 'Человек с рисунком вселенной над головой'], // 12-31
  ];

  // Append entries in order. Each can have text OR an image path and alt text.
  // An optional day (1..365) is for a specifically requested date.
  const additions = [
  ];

  const byDay = new Map(), used = new Set();
  function insert(day,entry) {
    if (!Number.isInteger(day) || day<1 || day>365 || byDay.has(day)) throw Error('Date unavailable: '+day);
    const text=entry.text?.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ru');
    if (!!entry.image===!!text) throw Error('Expected one image or one text');
    const key=entry.image ? 'image:'+entry.image : 'text:'+text;
    if (used.has(key)) throw Error('Duplicate entry on day '+day);
    used.add(key);
    byDay.set(day,Object.freeze(entry));
  }
  for (const [day,id,alt] of originals) {
    insert(day,{image:'images/ommmcean-'+String(id).padStart(2,'0')+'.webp',alt});
  }
  // Within the widest available gaps, spread new material across the year.
  // Appending never shifts an earlier entry.
  const extraDays=[];
  const monthLengths=[31,28,31,30,31,30,31,31,30,31,30,31];
  function monthOf(day) {
    let month=0;
    while (day>monthLengths[month]) day-=monthLengths[month++];
    return month;
  }
  function nextDay() {
    const dates=[...byDay.keys()].sort((a,b)=>a-b);
    const counts=monthLengths.map(()=>0);
    for (const day of dates) counts[monthOf(day)]++;
    let best, widest=0, isolation=-1, density=Infinity;
    for(let i=1;i<dates.length;i++) {
      const a=dates[i-1], b=dates[i], gap=b-a;
      if(gap<2 || gap<widest) continue;
      const middle=Math.floor((a+b)/2);
      const distance=Math.min(middle,366-middle,...extraDays.map(n=>Math.abs(n-middle)));
      const month=monthOf(middle), fill=counts[month]/monthLengths[month];
      if(gap>widest || distance>isolation || (distance===isolation && fill<density)){
        best=middle;widest=gap;isolation=distance;density=fill;
      }
    }
    return best;
  }
  for(const entry of additions) {
    const day=entry.day??nextDay();
    insert(day,entry);
    extraDays.push(day);
  }
  window.calendarEntry=day=>byDay.get(day)??null;
})();
