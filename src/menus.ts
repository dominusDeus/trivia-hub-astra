const stage = document.getElementById('stage')!
const popup = document.getElementById('popup') as HTMLDialogElement
type GameScreen = 'home' | 'modes' | 'setup' | 'pass' | 'question' | 'results'
let screenName: GameScreen = 'home'

function escapeText(str: string) {
  const span = document.createElement('span')
  span.textContent = str
  return span.innerHTML.replaceAll('"', '&quot;')
}
function show(name: GameScreen, html: string, focus = 'h1') {
  screenName = name
  document.body.dataset.screen = name
  document.body.classList.toggle('still', reduced)
  stage.innerHTML = html
  const heading = stage.querySelector<HTMLElement>(focus)
  if (heading) {
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }
  window.scrollTo(0, 0)
}
function act(action: string, text: string, ico: string, kind = 'primary', attr = '') {
  return `<button type="button" class="btn ${kind}" data-act="${action}" ${attr}>${ico ? icon(ico) : ''}${text}</button>`
}
function roundBtn(action: string, text: string, ico: string) {
  return `<button class="round" data-act="${action}" type="button" title="${text}" aria-label="${text}">${icon(ico)}</button>`
}
function head(back = 'home', label = 'Back') {
  return `<header>${act(back, label, 'back', 'tool')}<span></span>${roundBtn('how', 'How to play', 'help')}</header>`
}
function viewHome() {
  stopTimer()
  deck = []
  scores = []
  at = 0
  playerNames = []
  const wide = document.fullscreenEnabled
    ? roundBtn(
        'full',
        document.fullscreenElement ? 'Exit full screen' : 'Full screen',
        document.fullscreenElement ? 'shrink' : 'expand',
      )
    : ''
  show(
    'home',
    `<header><div>${act('packs', 'Question packs', 'cards', 'tool')}</div><div class="tools">${roundBtn('how', 'How to play', 'help')}${wide}${roundBtn('settings', 'Settings', 'gear')}</div></header>
    <main class="start">
      <div class="welcome"><h1><span class="sr">Ready for trivia?</span>${lettering()}</h1>
        <div class="launch">
          ${act('quick', '<span>Quick play</span><span class="short">5 questions</span>', 'play')}
          ${act('modes', 'Choose a mode', 'modes', 'alt')}
        </div>
      </div>
      <div class="character"><div class="puff" role="img" aria-label="The fuzzy orange quiz host with a big red buzzer"></div>
        <button class="secret" type="button" data-act="quick" aria-label="Press the buzzer for Quick play" title="Quick play"></button>
        <b class="flash">${sparkle('zap')}</b><b class="twinkle">${sparkle('spark')}</b>
      </div>
    </main>`,
  )
}
function chooseMode() {
  show(
    'modes',
    head() +
      `<main class="formpage"><h1 class="headline">How are we playing?</h1>
    <section class="modegrid">${modesList.map((mode, i) => `<button data-act="mode" data-key="${mode}" type="button" class="mode choice tone${i}"><span class="mode-icon">${icon(mode)}</span><span><strong>${modes[mode][0]}</strong><span class="desc">${modes[mode][1]}</span></span>${icon('chevron')}</button>`).join('')}</section></main>`,
  )
}
function packList(select: boolean) {
  return allPacks
    .map((pack) => {
      const num = pool([pack]).length
      const inner = `<span class="tile ${pack}">${icon(pack)}</span><span class="pack-name">${packNames[pack]}<small>${num} questions</small></span>`
      return select
        ? `<label class="pack">${inner}<input type="checkbox" data-pack="${pack}" ${setup.packs.includes(pack) ? 'checked' : ''}></label>`
        : `<div class="pack">${inner}<b class="owned">Included</b></div>`
    })
    .join('')
}
function timeOptions(time: number) {
  return clockChoices
    .map(
      (s) =>
        `<option ${s === time ? 'selected' : ''} value="${s}">${s ? s + ' seconds' : 'Off'}</option>`,
    )
    .join('')
}
function formPage() {
  const group = setup.mode !== 'solo' && setup.board
  const host = setup.mode === 'host'
  const toggle = (key: string, label: string, on: boolean) =>
    `<label class="switch">${label}<input id="${key}" type="checkbox" ${on ? 'checked' : ''}></label>`
  const checked = group
    ? `<label class="switch">Players<select id="players">${Array.from({ length: 9 }, (_, i) => `<option value="${i + 2}" ${setup.players === i + 2 ? 'selected' : ''}>${i + 2}</option>`).join('')}</select></label>
    <details class="names"><summary>Player names <span>(optional)</span></summary><div>${Array.from({ length: setup.players }, (_, i) => `<input aria-label="Name for player ${i + 1}" placeholder="Player ${i + 1}" autocomplete="off" maxlength="18" value="${escapeText(playerNames[i] || '')}" data-player="${i}">`).join('')}</div></details>`
    : ''
  show(
    'setup',
    head('modes', 'Modes') +
      `<main class="formpage setup"><h1 class="headline">${modes[setup.mode][0]}</h1>
  <section class="paper settings"><div><h2>Pick your packs</h2>${packList(true)}<p class="small" id="available"></p></div>
  <div><h2>Round settings</h2>
  ${host ? toggle('board', 'Keep score', setup.board) + toggle('options', 'Show choices', setup.showChoices) : ''}
  ${checked}<label class="switch">${setup.mode === 'turns' ? 'Questions per player' : 'Questions'}<input id="length" type="number" min="1" inputmode="numeric" step="1" value="${setup.perRound}" aria-describedby="validity"></label>
  <label class="switch">${manual() ? 'Timer (guide only)' : 'Timer'}<select id="timer">${timeOptions(setup.timer)}</select></label>
  <div id="validity" class="small" aria-live="polite"></div></div></section>
  ${act('begin', 'Start round', 'play')}</main>`,
  )
  validate()
}
function validate() {
  const max = limit(setup)
  const count = pool(setup.packs).length
  const ok = setup.perRound > 0 && Number.isInteger(setup.perRound) && setup.perRound <= max
  const people = setup.mode === 'turns'
  const hint = document.getElementById('validity')!
  const field = document.getElementById('length') as HTMLInputElement
  field.max = String(max)
  field.setAttribute('aria-invalid', String(!ok))
  document.getElementById('available')!.textContent = `${count} unique questions selected`
  hint.classList.toggle('invalid', !ok)
  hint.textContent = !count
    ? 'Pick at least one pack.'
    : !max
      ? 'Add a pack or reduce the player count.'
      : !ok
        ? `Enter a whole number from 1 to ${max}.`
        : `Up to ${max} ${people ? 'per player' : 'in this round'}.`
  stage.querySelector<HTMLButtonElement>('[data-act="begin"]')!.disabled = !ok
  return ok
}
function modal(type: string) {
  let title = '',
    body = ''

  if (type === 'settings') {
    title = 'Settings'
    body = `<label class="switch">Default timer<select id="defaultTimer">${timeOptions(defaultTime)}</select></label>
      <label class="switch">Reduce motion<input id="reduce" type="checkbox" ${reduced ? 'checked' : ''}></label>
      <p class="small">This preview is silent. ${storageOK ? 'Settings and seen questions stay in this browser.' : 'Browser storage is off. Settings last for this visit.'}</p>
      ${act('reset', 'Reset history (' + seen.size + ' / ' + questions.length + ')', 'replay', 'simple')}
      ${act('credits', 'Credits', '', 'simple')}`
  } else if (type === 'packs') {
    title = 'Question packs'
    body = `<p>Try all ${questions.length} sample questions or choose your own mix when you set up a mode.</p>${packList(false)}${act('modes', 'Choose a mode', 'modes')}`
  } else if (type === 'reset') {
    title = 'Clear history?'
    body = `<p>All ${questions.length} questions will count as unseen again. Your settings will stay the same.</p>${act('clear', 'Clear history', 'replay')}${act('settings', 'Cancel', '', 'simple')}`
  } else if (type === 'how') {
    title = 'How to play'
    body = `<p><b>Quick play</b> starts a five-question solo round with all three packs. Choose a mode to adjust the mix or play with friends.</p>
      <p><b>Solo and Pass &amp; play</b> give you one point per correct answer. Timeouts score zero. Pick an answer with a tap, a click or the A–D keys.</p>
      <p><b>All together and Quizmaster</b> let you reveal the answer after everyone has a guess. Tap each correct player once to score. Tap again to undo. The timer is just a guide.</p>
      <p>Press <b>Next</b> when you’re ready. Ties stand.</p>${act('close', 'Got it', 'check')}`
  } else if (type === 'quit') {
    title = 'Leave this round?'
    body = `<p>You’ll lose this score. Questions you’ve already seen will stay in your history.</p>
      <div class="exit-actions">
        ${act('close', 'Keep playing', 'play')}
        ${act('home', 'Leave round', 'leave', 'alt')}
      </div>`
  } else {
    title = 'Credits'
    body = `<p>Playable concept for a local trivia game. The host and visual style are exploratory. The game title and sound are still open.</p><p>Character studies made with OpenAI image generation. Type set in Titan One by Rodrigo Fuenzalida and Nunito by the Nunito Project Authors, under the SIL Open Font License.</p><p class="small">Sample question references are included in the source kit.</p>${act('settings', 'Back to settings', 'back', 'simple')}`
  }
  popup.innerHTML = `<div class="modal-inner"><div class="modal-header"><h2 id="dialog-title">${title}</h2>${roundBtn('close', 'Close', 'cross')}</div>${body}</div>`
  if (!popup.open) popup.showModal()
  popup
    .querySelector<HTMLElement>(type === 'quit' ? '.exit-actions .primary' : 'button')
    ?.focus({ preventScroll: true })
}
