(() => {
  'use strict';
  const cities = window.cities = [
    ['irkutsk','Иркутск','Asia/Irkutsk',52.286,104.28],
    ['moscow','Москва','Europe/Moscow',55.7558,37.6176],
    ['spb','Санкт-Петербург','Europe/Moscow',59.939,30.315],
    ['angarsk','Ангарск','Asia/Irkutsk',52.544,103.889],
    ['vladivostok','Владивосток','Asia/Vladivostok',43.116,131.886],
    ['ekaterinburg','Екатеринбург','Asia/Yekaterinburg',56.839,60.605],
    ['kazan','Казань','Europe/Moscow',55.79,49.123],
    ['kaliningrad','Калининград','Europe/Kaliningrad',54.71,20.51],
    ['krasnodar','Краснодар','Europe/Moscow',45.035,38.975],
    ['krasnoyarsk','Красноярск','Asia/Krasnoyarsk',56.01,92.853],
    ['nnovgorod','Нижний Новгород','Europe/Moscow',56.327,44.006],
    ['novosibirsk','Новосибирск','Asia/Novosibirsk',55.03,82.92],
    ['omsk','Омск','Asia/Omsk',54.989,73.369],
    ['perm','Пермь','Asia/Yekaterinburg',58.01,56.25],
    ['rostov','Ростов-на-Дону','Europe/Moscow',47.222,39.719],
    ['samara','Самара','Europe/Samara',53.195,50.102],
    ['sochi','Сочи','Europe/Moscow',43.586,39.723],
    ['ulanude','Улан-Удэ','Asia/Irkutsk',51.834,107.585],
    ['ufa','Уфа','Asia/Yekaterinburg',54.735,55.957],
    ['khabarovsk','Хабаровск','Asia/Vladivostok',48.481,135.071],
    ['chelyabinsk','Челябинск','Asia/Yekaterinburg',55.16,61.401],
    ['yakutsk','Якутск','Asia/Yakutsk',62.03,129.73],
    ['almaty','Алматы','Asia/Almaty',43.24,76.94],
    ['london','Лондон','Europe/London',51.507,-0.128],
    ['minsk','Минск','Europe/Minsk',53.9,27.56],
    ['newyork','Нью-Йорк','America/New_York',40.713,-74.006],
    ['paris','Париж','Europe/Paris',48.857,2.352],
    ['beijing','Пекин','Asia/Shanghai',39.904,116.407],
    ['tokyo','Токио','Asia/Tokyo',35.68,139.692],
    ['ulaanbaatar','Улан-Батор','Asia/Ulaanbaatar',47.92,106.92],
    ['shanghai','Шанхай','Asia/Shanghai',31.23,121.47]
  ].map(([id,name,zone,lat,lon]) => ({id,name,zone,lat,lon}));

  const rad = Math.PI / 180, day = 86400000;
  const sin = x => Math.sin(x * rad), cos = x => Math.cos(x * rad);
  const wrap = x => (x % 360 + 360) % 360;
  const centuries = ms => (ms / day - 10957.5) / 36525;
  const clocks = new Map();

  // NOAA solar calculator: time correction in minutes, apparent longitude in degrees.
  function sun(t) {
    const L = wrap(280.46646 + t * (36000.76983 + 0.0003032 * t));
    const M = 357.52911 + t * (35999.05029 - 0.0001537 * t);
    const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    const omega = 125.04 - 1934.136 * t;
    const eps = 23.439291 - 0.0130042 * t + 0.00256 * cos(omega);
    const lon = L + (1.914602 - t * (0.004817 + 0.000014 * t)) * sin(M)
      + (0.019993 - 0.000101 * t) * sin(2 * M) + 0.000289 * sin(3 * M)
      - 0.00569 - 0.00478 * sin(omega);
    const a = Math.tan(eps * rad / 2) ** 2;
    const correction = 4 / rad * (a * sin(2 * L) - 2 * e * sin(M)
      + 4 * e * a * sin(M) * cos(2 * L) - 0.5 * a * a * sin(4 * L)
      - 1.25 * e * e * sin(2 * M));
    return {lon, correction, sinDec: sin(eps) * sin(lon)};
  }

  // Periodic terms in lunar longitude (Meeus, table 47.A), in microdegrees.
  const terms = [
    [0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],
    [0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],
    [0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],
    [0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],
    [2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],
    [4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],
    [1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],
    [2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],
    [2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],
    [2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487],
    [2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],[4,0,-3,0,330],
    [2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]
  ];
  function moon(t) {
    const L = 218.3164477 + 481267.88123421*t - 0.0015786*t*t + t**3/538841 - t**4/65194000;
    const D = 297.8501921 + 445267.1114034*t - 0.0018819*t*t + t**3/545868 - t**4/113065000;
    const M = 357.5291092 + 35999.0502909*t - 0.0001536*t*t + t**3/24490000;
    const P = 134.9633964 + 477198.8675055*t + 0.0087414*t*t + t**3/69699 - t**4/14712000;
    const F = 93.272095 + 483202.0175233*t - 0.0036539*t*t - t**3/3526000 + t**4/863310000;
    const E = 1 - 0.002516*t - 0.0000074*t*t;
    let sum = 3958*sin(119.75 + 131.849*t) + 1962*sin(L-F) + 318*sin(53.09 + 479264.29*t);
    for (const [a,b,c,f,k] of terms) sum += k * E**Math.abs(b) * sin(a*D + b*M + c*P + f*F);
    const node = 125.04452 - 1934.136261*t + 0.0020708*t*t;
    const nutation = (-17.2*sin(node) - 1.32*sin(560.933 + 72001.54*t)
      - 0.23*sin(2*L) + 0.21*sin(2*node)) / 3600;
    return wrap(L + sum/1e6 + nutation);
  }

  window.sky = (y,m,d,cityId) => {
    const {lat,lon,zone} = cities.find(c => c.id === cityId) || cities[0];
    if (!clocks.has(zone)) clocks.set(zone, new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit'
    }));
    const clock = clocks.get(zone);
    const base = Date.UTC(y,m-1,d);
    // Use the clock at each event. Local noon and the solar transit usually differ.
    const transit = base + (720 - 4*lon) * 60000;
    function event(side) {
      let utc = transit;
      for (let n = 0; n < 3; n++) {
        const {correction,sinDec} = sun(centuries(utc));
        const c = (sin(-0.8333) - sin(lat)*sinDec) / (cos(lat)*Math.sqrt(1 - sinDec**2));
        if (Math.abs(c) > 1) return '—';
        utc = transit + (side * 4 * Math.acos(c)/rad - correction) * 60000;
      }
      return clock.format(Math.round(utc / 60000) * 60000);
    }
    const guess = Math.round(transit / 60000) * 60000;
    const [h,min] = clock.format(guess).split(':').map(Number);
    const noon = guess + (720 - 60*h - min) * 60000;
    // Approximate dynamical time for the lunar ephemeris.
    const dt = y < 2000 ? 64 + 0.67*(y-2000) : y < 2017 ? 64 + 0.31*(y-2000)
      : 69.184 + 0.016 * Math.max(0,y-2030)**2;
    const t = centuries(noon + dt * 1000), lunar = moon(t);
    return {sunrise: event(-1), sunset: event(1), sign: Math.floor(lunar / 30),
      phase: wrap(lunar - sun(t).lon) / 360};
  };
})();
