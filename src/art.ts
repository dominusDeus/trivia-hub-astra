const paths: Record<string, string> = {
  play: '<path fill="currentColor" d="M5 5 Q5 1 9 3 L21 10 Q24 12 21 14 L9 21 Q5 23 5 19Z" stroke="none"/>',
  star: '<path fill="currentColor" d="M12 2l3.3 6.1 6.8 1-5 4.9 1.2 6.9L12 17.6l-6.3 3.3L7 14 2 9.1l6.7-1z"/>',
  forward: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  gear: '<path d="m10 2-1 2.6L6.3 6 4 5.8 2.2 9l2 2v2l-2 2L4 18.2l2.3-.2L9 19.4l1 2.6h4l1-2.6 2.7-1.4 2.3.2 1.8-3.2-2-2v-2l2-2L20 5.8l-2.3.2L15 4.6 14 2z"/><circle cx="12" cy="12" r="3.4"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  shrink: '<path d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5"/>',
  cards:
    '<rect x="10" y="3" width="11" height="16" rx="2" transform="rotate(12 15 11)"/><path d="M6 6 4 5.6Q1.5 5 2 8l2 12q.2 1.5 2 1.4l6-1"/><path d="m14 11 3 .6M15.8 9.8l-.6 3"/>',
  modes:
    '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
  solo: '<circle cx="12" cy="7.5" r="4.3"/><path d="M3.5 21c.1-4.5 3.2-6.2 8.5-6.2s8.4 1.7 8.5 6.2Z"/>',
  turns: '<path d="M4 9a8.4 8.4 0 0 1 15-3l2 3M21 3v6h-6m5 6a8.4 8.4 0 0 1-15 3l-2-3m0 6v-6h6"/>',
  shared:
    '<circle cx="8.5" cy="8" r="3.8"/><path d="M1.5 20c0-4 3-6 7-6s7 2 7 6zM15 4.5a3.8 3.8 0 0 1 0 7.5m2.5 2c3 1 4.5 3 4.5 6h-3"/>',
  host: '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M4 11a8 8 0 0 0 16 0m-8 8v3m-4 0h8"/>',
  check: '<path d="m4 12 5 5L20 6" stroke-width="3.6"/>',
  cross: '<path d="m5 5 14 14M19 5 5 19" stroke-width="3"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 5 2.2c-1.3 1-2 1-2 2.6M12 17.2h.01"/>',
  time: '<circle cx="12" cy="13.5" r="8.3"/><path d="M10 2h4m-2 0v3m6 2 2-2m-8 4v5l2 1"/>',
  eye: '<path d="M1 12q11-16 22 0Q12 28 1 12Z"/><circle cx="12" cy="12" r="3.5"/>',
  home: '<path d="M3 10 12 2l9 8v11h-6v-7H9v7H3z"/>',
  leave: '<path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m5-13 5 5-5 5m5-5H9"/>',
  replay: '<path d="M4 12a8 8 0 1 1 2 5M4 5v7h7"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 10-13h-8Z" fill="currentColor"/>',
  sky: '<circle cx="12" cy="12" r="7.5"/><ellipse cx="12" cy="12" rx="12" ry="3" transform="rotate(-32 12 12)"/>',
  sea: '<path d="M2 7q3 3 6.5 0t7 0q3 3 6.5 0M2 12q3 3 6.5 0t7 0q3 3 6.5 0M2 17q3 3 6.5 0t7 0q3 3 6.5 0"/>',
  mix: '<path d="M10 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 2v6m-3-3h6m-2 11v5m-2.5-2.5h5"/>',
}
function icon(key: string) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`
}

// The welcome line is live type, independent of the character.
function lettering() {
  const line = (
    id: string,
    label: string,
    width: number,
    height: number,
    x: number,
    y: number,
    gold: boolean,
  ) => {
    const fit = width / (gold ? 749.4 : 565.6)
    const text = `<text id="${id}" transform="translate(${x} 0) scale(${fit} 1)" y="${y}" text-anchor="middle" font-size="${height}" letter-spacing="-2" word-spacing="6" font-kerning="none">${label}</text>`
    const layers = [
      [17, 16, '#20105C'],
      [9, 16, '#20105C'],
      [0, 16, '#20105C'],
      [11, 3, gold ? '#ff762a' : '#9c80f8'],
      [6, 3, gold ? '#ff762a' : '#9c80f8'],
      [1, 2, gold ? '#fff9b3' : '#fff'],
      [0, 0, gold ? 'url(#letter)' : 'url(#icing)'],
    ]
    return (
      `<defs>${text}</defs>` +
      layers
        .map(
          ([dy, stroke, colour]) =>
            `<use href="#${id}" y="${dy}" stroke="${colour}" stroke-width="${stroke}" fill="${colour}"/>`,
        )
        .join('')
    )
  }
  return `<svg class="lettering" viewBox="0 0 740 312" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(-5 370 146)">${line('hello', 'READY FOR', 526, 100, 359, 104, false)}${line('quiz', 'TRIVIA?', 685, 184, 371, 246, true)}</g></svg>`
}

function sparkle(shape: string, colour = 'gold') {
  return `<svg viewBox="-6 -6 114 120" aria-hidden="true"><use href="#${shape}" y="7" fill="${colour === 'gold' ? '#ee751b' : '#a43ada'}"/><use href="#${shape}" fill="url(#${colour})"/></svg>`
}
function decorate() {
  const confetti: [number, number, number, number, string, string][] = [
    [5, 32, 4, -14, 'zap', 'gold'],
    [91, 19, 4, 14, 'stardeco', 'gold'],
    [95, 67, 2, 14, 'spark', 'gold'],
    [7, 76, 2.8, -12, 'spark', 'blue'],
    [14, 88, 3.8, -16, 'stardeco', 'pink'],
    [52, 12, 2.7, 16, 'spark', 'gold'],
    [50, 77, 3, -16, 'spark', 'blue'],
    [88, 85, 5, 22, 'zap', 'gold'],
    [63, 91, 1.6, 20, 'spark', 'pink'],
    [4, 59, 1.2, 18, 'spark', 'gold'],
    [31, 9, 1.7, -11, 'spark', 'blue'],
    [74, 8, 1.3, -9, 'spark', 'pink'],
  ]
  const shapes = confetti.map(
    ([x, y, w, r, shape, col]) =>
      `<i style="left:${x}%;top:${y}%;width:max(${w}vmin,${w * 6}px);transform:rotate(${r}deg)">${sparkle(shape, col)}</i>`,
  )
  const flecks = [
    [2, 46, -34],
    [10, 16, 34],
    [46, 89, 63],
    [86, 10, -23],
    [97, 42, 24],
    [80, 90, 54],
    [53, 30, -53],
    [32, 95, -19],
    [95, 76, 43],
    [11, 66, 43],
    [65, 11, 36],
    [57, 91, -5],
    [4, 85, -31],
  ]
  document.getElementById('sprinkles')!.innerHTML =
    shapes.join('') +
    flecks
      .map(
        ([x, y, r], i) =>
          `<i class="fleck" style="left:${x}%;top:${y}%;transform:rotate(${r}deg);background:${['#74f8f9', '#ff8bb7', '#ffe65c'][i % 3]}"></i>`,
      )
      .join('')
}
