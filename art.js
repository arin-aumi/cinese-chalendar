(() => {
  // Geometric number forms, with a shared 200-unit cap height.
  const digits = [
    [150,'M75 0C122 0 150 35 150 100S122 200 75 200S0 165 0 100S28 0 75 0ZM75 39C53 39 46 62 46 100S53 161 75 161S104 138 104 100S97 39 75 39Z'],
    [106,'M0 48L65 0H106V200H58V54L0 96Z'],
    [144,'M2 62C4 22 32 0 74 0C117 0 142 22 142 58C142 82 130 100 108 119L62 161H144V200H2V168L78 95C90 83 97 73 97 60C97 47 88 38 73 38C56 38 47 48 46 67Z'],
    [143,'M5 58C7 23 35 0 74 0C115 0 140 21 140 52C140 75 127 89 108 95C130 100 143 117 143 141C143 178 114 200 72 200C28 200 1 179 0 139H45C47 155 57 163 73 163C89 163 99 154 99 140C99 124 87 116 65 116H49V81H65C85 81 96 73 96 59C96 46 87 37 73 37C59 37 50 45 49 58Z'],
    [164,'M0 121L87 0H139V120H164V160H139V200H94V160H0ZM46 120H94V50Z'],
    [144,'M13 0H136V39H49L46 77C55 70 67 66 82 66C119 66 144 93 144 130C144 171 115 200 71 200C31 200 3 179 0 142H44C47 155 57 163 71 163C89 163 100 150 100 132C100 113 89 101 71 101C58 101 49 107 44 116L5 111Z'],
    [148,'M144 55H100C97 43 89 36 75 36C56 36 43 54 43 89C53 77 68 70 87 70C123 70 148 96 148 133C148 173 118 200 76 200C27 200 0 166 0 104C0 38 28 0 77 0C113 0 140 21 144 55ZM75 104C58 104 46 117 46 134S58 164 75 164S104 151 104 134S92 104 75 104Z'],
    [145,'M0 0H145V35C109 88 87 134 73 200H24Q42 106 93 40H0Z'],
    [150,'M75 0C115 0 142 21 142 52C142 72 132 88 114 96C137 104 150 120 150 142C150 178 120 200 75 200S0 178 0 142C0 120 13 104 36 96C18 88 8 72 8 52C8 21 35 0 75 0ZM75 35A24 23 0 1 0 75.01 35ZM75 112A29 26 0 1 0 75.01 112Z'],
    [148,'']
  ];
  const strokes = {
    '一':'M1 13H23',
    '二':'M4 5H20M1 19H23',
    '三':'M2 4H22M4 12H20M1 20H23',
    '四':'M2 22V4H22V22M2 20H22M9 4V9Q9 14 5 16M15 4V13Q15 15 18 15H22',
    '五':'M2 3H22M10 3L7 21M4 10H18V21M1 21H23',
    '六':'M10 1L13 5M1 8H23M9 12L3 22M15 12L22 22',
    '七':'M1 12L23 8M10 1V18Q10 21 13 21H19Q22 21 22 16',
    '八':'M8 4Q8 15 1 22M15 2Q15 15 23 22',
    '九':'M1 8H17L16 19Q16 21 18 21H20Q22 21 22 16M9 1Q9 18 1 22',
    '十':'M1 10H23M12 1V23',
    '月':'M2 22Q5 18 5 13V2H20V20Q20 22 18 22H15M5 8H20M5 14H20',
    '星':'M5 1.8H19V9H5ZM5 5.4H19M6 11L2 16M5 13H22M5 17H20M1 21.5H23M12 10V22',
    '期':'M1 5H13M4 1V16M11 1V16M4 9H11M4 12.5H11M1 16H13M5 18L2 22M9 18L11 21M13 22Q15 18 15 13V3H22V20Q22 22 20 22H19M15 9H22M15 14H22',
    '日':'M4 22V2H20V22M4 11H20M4 20H20'
  };
  // Vector forms keep the characters visible on devices without CJK fonts.
  const chinese = (value,x,y,size) => [...value].map((letter,i) => {
    const step = size*1.075, left=x+(i-(value.length-1)/2)*step-size/2;
    return '<path d="'+strokes[letter]+'" transform="translate('+left+' '+y+') scale('+size/24+')" stroke-width="2.4" stroke-linecap="square" stroke="currentColor" fill="none"/>';
  }).join('');
  window.draw = (month,date,weekday,phase) => {
    const at = id => document.getElementById(id);
    const parts = [...String(date)].map(n => n==='9'?digits[6]:digits[Number(n)]);
    const width = parts.reduce((sum,p) => sum+p[0],0)+(parts.length-1)*14;
    const scale = Math.min(1.14,370/width);
    let left = 320-width*scale/2;
    at('digits').innerHTML=parts.map(([w,path],i)=>{
      const rotated=String(date)[i]==='9'?' translate(148 200) rotate(180)':'';
      const result='<path transform="translate('+left+' 95) scale('+scale+' 1.12)'+rotated+'" d="'+path+'"/>';
      left+=(w+14)*scale;
      return result;
    }).join('');
    const m=['','一','二','三','四','五','六','七','八','九','十','十一','十二'][month]+'月';
    at('cnMonth').style.color='var(--ink)';
    at('cnMonth').innerHTML=chinese(m,538,15,m.length>2?24:25);
    at('cnDay').style.color='var(--sheet)';
    at('cnDay').innerHTML=chinese('星期'+'日一二三四五六'[weekday],320,378,26);
    const curve=Math.cos(phase*2*Math.PI);
    const side=phase>.5?-1:1;
    const arc='A'+(20*Math.abs(curve)).toFixed(3)+' 20 0 0 '+(curve>0?0:1);
    at('sign').innerHTML='<circle r="20"/><path transform="scale('+side+' 1)" fill="var(--ink)" stroke="none" d="M0 -20A20 20 0 0 1 0 20'+arc+' 0 -20Z"/>';
  };
})();
