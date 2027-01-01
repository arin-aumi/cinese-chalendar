(() => {
  // Alternate red earth and berry tones, then blues and greens, within each ring.
  const warm = [
    '#ba3923', '#983975', '#a85413', '#b12c50', '#b84a22',
    '#963d83', '#a94f15', '#b32842', '#97620d', '#a73368',
    '#b83b13', '#923c79', '#a66119', '#ad294f', '#b6432f',
    '#a63b79', '#9f5210', '#b63258', '#944381'
  ];
  const cool = [
    '#292d52', '#145344', '#253f82', '#08585a', '#372965',
    '#234e36', '#243d6e', '#135461', '#3a3173', '#1e593f',
    '#263060', '#0d4e4c', '#244580', '#274f3c', '#3a2b5d',
    '#095967', '#303777', '#195541', '#293f69', '#155452'
  ];

  window.calendarPalette = day => {
    const i = day - 1;
    // Coprime ring lengths give 380 different pairs before the first repeat.
    const red = warm[i % warm.length];
    const blue = cool[i % cool.length];
    // 1 January 2027 is Friday. Reverse on Sundays and a rotating weekday.
    const weekday = i % 7;
    const extra = [5, 4, 6, 4, 5][Math.floor(i / 7) % 5];
    return weekday === 2 || weekday === extra ? [blue, red] : [red, blue];
  };
})();
