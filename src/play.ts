function begin() {
  deck = draw(setup)
  at = 0
  scores = Array(setup.players).fill(0)
  prepare()
}
function prepare() {
  stopTimer()
  picked = ''
  revealed = false
  pointTo.clear()
  seconds = setup.timer
  if (setup.mode === 'turns') {
    show(
      'pass',
      head('quit', 'Exit') +
        `<main class="handoff">
      <div class="solo-token">${icon('turns')}</div>
      <p class="sub">Pass the device to</p>
      <h1 class="headline">${escapeText(labelFor(current()))}</h1>
      <p>Question ${Math.floor(at / setup.players) + 1} of ${setup.perRound} for you</p>
      ${act('ready', 'I’m ready', 'play')}</main>`,
    )
  } else present()
}
function present() {
  const q = deck[at]
  answers = choices(q)
  seen.add(q.id)
  remember()
  paintQuestion()
  if (seconds) {
    clockId = window.setInterval(() => {
      if (popup.open || document.hidden) return
      seconds--
      const face = document.getElementById('time')
      if (face) {
        face.textContent = seconds + 's'
        face.parentElement!.classList.toggle('urgent', seconds <= 5)
      }
      if (seconds <= 0) {
        stopTimer()
        if (!manual()) answer('timeout')
        else if (face) face.textContent = 'Time’s up'
      }
    }, 1000)
  }
}
function answer(index: string) {
  if (screenName !== 'question' || revealed) return
  if (manual() && index !== 'reveal') return
  if (!manual() && index !== 'timeout' && !answers[Number(index)]) return
  stopTimer()
  revealed = true
  if (!manual() && index !== 'timeout') {
    picked = answers[Number(index)]
    if (picked === deck[at].correct) scores[current()]++
  }
  paintQuestion()
}
function scoreButtons() {
  return scores
    .map(
      (score, i) =>
        `<button type="button" class="award" aria-pressed="${pointTo.has(i)}" data-act="award" data-index="${i}">${pointTo.has(i) ? icon('check') : '+'} ${escapeText(labelFor(i))} <b>${score}</b></button>`,
    )
    .join('')
}
function paintQuestion() {
  const q = deck[at]
  const personal = setup.mode === 'turns'
  const hostMode = setup.mode === 'host'
  const ends = at === deck.length - 1
  const hasTimer = setup.timer > 0
  const bar = deck
    .map((_, i) => `<span class="${i < at ? 'past' : i === at ? 'now' : ''}"></span>`)
    .join('')
  const score = manual()
    ? `<span class="role-mark">${icon(setup.mode)}${modes[setup.mode][0]}</span>`
    : `<div class="score">${icon('star')}<span>${scores[current()]} <small>${scores[current()] === 1 ? 'pt' : 'pts'}</small></span></div>`
  const options = answers
    .map((choice, i) => {
      const correct = revealed && choice === q.correct
      const wrong = choice === picked && !correct
      const state = correct ? 'right' : wrong ? 'wrong' : revealed ? 'dim' : ''
      const mark = correct ? icon('check') : wrong ? icon('cross') : String.fromCharCode(65 + i)
      const label = correct ? 'Correct answer' : wrong ? 'Your answer' : ''
      const content = `<span class="mark">${mark}</span><span class="answer-text">${escapeText(choice)}${label ? `<small>${label}</small>` : ''}</span>`
      const cls = `choice answer tone${i} ${state}`
      return manual() || revealed
        ? `<div class="${cls}">${content}</div>`
        : `<button type="button" data-act="answer" data-index="${i}" class="${cls}">${content}</button>`
    })
    .join('')
  const next = act('next', ends ? 'See results' : 'Next', ends ? 'star' : 'forward', 'primary next')
  const msg = manual()
    ? 'Answer revealed'
    : !picked
      ? 'Time’s up'
      : picked === q.correct
        ? 'Correct! +1 point'
        : 'Not quite!'
  const reveal = act('reveal', 'Reveal answer', 'eye')
  const manualPoints = manual() && setup.board && revealed
  const hidden = hostMode && !setup.showChoices
  const tip = q.other.length ? 'Give everyone a chance to answer.' : 'True or false?'
  show(
    'question',
    `<header class="hud">${act('quit', 'Exit', 'back', 'tool')}
    <div class="track"><div>Question <b>${pad(at + 1)}</b> / ${pad(deck.length)}</div><div class="meter" aria-hidden="true">${bar}</div></div>
    ${score}</header>
    <main class="quiz ${revealed ? 'answered' : ''}">
    <div class="above">${personal ? `<span class="player">${icon('solo')} ${escapeText(labelFor(current()))}</span>` : ''}
    <div class="category">${icon(q.pack)}${escapeText(q.category)}</div>
    ${hasTimer ? `<span class="clock ${seconds <= 5 ? 'urgent' : ''}">${icon('time')} <b id="time">${seconds ? seconds + 's' : 'Time’s up'}</b></span>` : ''}</div>
    <section class="paper prompt"><h1>${escapeText(q.prompt)}</h1></section>
    ${hidden ? `<div class="hidden-answer">${revealed ? `<b>${icon('check')} ${escapeText(q.correct)}</b>` : `<span>${tip}</span>`}</div>` : `<div class="answers ${answers.length === 2 ? 'binary' : ''}">${options}</div>`}
    ${manualPoints ? `<section class="award-row"><span>Who got it right?</span><div id="awards">${scoreButtons()}</div></section>` : ''}
    <div class="footaction ${revealed ? 'after' : ''}">${revealed ? `<strong id="message" role="status">${msg}</strong>${next}` : manual() ? reveal : `<span class="keytip">Tap an answer or press ${answers.length === 2 ? 'A or B' : 'A, B, C or D'}</span>`}</div>
    </main>`,
    revealed ? '#message' : 'h1',
  )
  if (revealed && !manual() && picked === q.correct) celebrate(13)
}
function celebrate(n: number) {
  if (reduced) return
  const fireworks = document.createElement('div')
  fireworks.className = 'burst'
  fireworks.ariaHidden = 'true'
  fireworks.innerHTML = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * (i + 0.5)) / n,
      d = 15 + Math.random() * 44
    return `<i style="--x:${Math.cos(a) * d}vw;--y:${-Math.sin(a) * d * 1.5}vh;--turn:${Math.random() * 670}deg;background:${['#ff83ba', '#ffe848', '#6efdf3', '#fefbf1'][i % 4]}"></i>`
  }).join('')
  stage.append(fireworks)
  window.setTimeout(() => fireworks.remove(), 1400)
}
function finish() {
  stopTimer()
  const solo = setup.mode === 'solo'
  const board = setup.board
  const ranks = ranking(
    scores.map((_, i) => labelFor(i)),
    scores,
  )
  const tie = ranks.filter((p) => p.place === 1).length > 1
  const heading = solo
    ? scores[0] === deck.length
      ? 'Perfect round!'
      : scores[0] === 0
        ? 'Round complete!'
        : 'Well played!'
    : !board
      ? 'That’s a wrap!'
      : tie
        ? 'It’s a tie!'
        : 'Final scores'
  const score = solo
    ? `<div class="big-score">${icon('star')} ${scores[0]} <span>/ ${deck.length}</span></div><p class="summary">Correct ${scores[0] === 1 ? 'answer' : 'answers'}</p>`
    : !board
      ? `<p class="summary">${deck.length} ${deck.length === 1 ? 'question' : 'questions'} hosted</p>`
      : `<ol class="scores">${ranks.map((r) => `<li class="${r.place === 1 ? 'winner' : ''}"><b>${r.place}</b><span>${escapeText(r.name)}</span><b>${r.score} / ${setup.perRound}</b></li>`).join('')}</ol>`
  show(
    'results',
    `<main class="ending">
    <div class="prize" aria-hidden="true"></div><div class="final">
    <h1 class="headline">${heading}</h1>${score}
    <div class="launch">${act('again', 'Play again', 'replay')}${act('home', 'Main menu', 'home', 'alt')}</div>
    </div></main>`,
  )
  if (!solo || scores[0] > 0) celebrate(38)
}
