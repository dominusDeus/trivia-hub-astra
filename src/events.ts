function perform(action: string, el: HTMLElement) {
  if (popup.open && !popup.contains(el)) return
  if (popup.open && ['close', 'home', 'modes', 'clear'].includes(action)) popup.close()
  switch (action) {
    case 'home':
      viewHome()
      break
    case 'close':
      break
    case 'modes':
      chooseMode()
      break
    case 'mode':
      setup = freshOptions(el.dataset.key as Mode)
      playerNames = []
      formPage()
      break
    case 'full':
      ;(document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => {
        document.getElementById('announce')!.textContent = 'Full screen unavailable'
      })
      break
    case 'clear':
      seen.clear()
      remember()
      modal('settings')
      break
    case 'quick':
      setup = freshOptions()
      begin()
      break
    case 'begin':
      if (validate()) begin()
      break
    case 'again':
      begin()
      break
    case 'ready':
      present()
      break
    case 'answer':
      answer(el.dataset.index!)
      break
    case 'reveal':
      answer('reveal')
      break
    case 'award': {
      const idx = Number(el.dataset.index)
      award(idx)
      const row = document.getElementById('awards')!
      row.innerHTML = scoreButtons()
      row.querySelectorAll('button')[idx].focus({ preventScroll: true })
      break
    }
    case 'next':
      if (revealed && ++at < deck.length) prepare()
      else if (revealed) finish()
      break
    default:
      modal(action)
  }
}
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  const button = target.closest<HTMLButtonElement>('button[data-act]')
  if (button && !button.disabled && document.contains(button)) perform(button.dataset.act!, button)
})
document.addEventListener('input', (e) => {
  const field = e.target as HTMLInputElement
  if (field.dataset.player !== undefined) playerNames[Number(field.dataset.player)] = field.value
  if (field.id === 'length') {
    setup.perRound = Number(field.value)
    validate()
  }
})
document.addEventListener('change', (e) => {
  const field = e.target as HTMLInputElement
  if (field.dataset.pack) {
    setup.packs = Array.from(document.querySelectorAll<HTMLInputElement>('[data-pack]:checked')).map(
      (el) => el.dataset.pack as Pack,
    )
    validate()
  }
  switch (field.id) {
    case 'players':
      setup.players = Number(field.value)
      formPage()
      break
    case 'timer':
      setup.timer = Number(field.value)
      break
    case 'defaultTimer':
      defaultTime = Number(field.value)
      remember()
      break
    case 'board':
      setup.board = field.checked
      formPage()
      break
    case 'options':
      setup.showChoices = field.checked
      break
    case 'reduce':
      reduced = field.checked
      document.body.classList.toggle('still', reduced)
      remember()
      break
  }
})
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || popup.open) return
  if (e.key === 'Escape' && !document.fullscreenElement) {
    if (screenName === 'question' || screenName === 'pass') modal('quit')
    else if (screenName === 'setup') chooseMode()
    else if (screenName !== 'home') viewHome()
    return
  }
  if ((e.target as HTMLElement).closest('input,select,summary')) return
  if (screenName === 'question' && !revealed && !manual()) {
    const k = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase())
    if (k >= 0 && k < answers.length) {
      e.preventDefault()
      answer(String(k))
      return
    }
  }
  if (e.key === 'Enter' && !(e.target as HTMLElement).closest('button')) {
    const action = {
      home: 'quick',
      setup: 'begin',
      pass: 'ready',
      question: revealed ? 'next' : manual() ? 'reveal' : '',
      results: 'again',
      modes: '',
    }[screenName]
    if (action) {
      e.preventDefault()
      stage.querySelector<HTMLButtonElement>('[data-act="' + action + '"]')?.click()
    }
  }
})
document.addEventListener('fullscreenchange', () => {
  const full = stage.querySelector<HTMLButtonElement>('[data-act="full"]')
  if (full) {
    full.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen'
    full.setAttribute('aria-label', full.title)
    full.innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand')
  }
})
popup.addEventListener('click', (e) => {
  if (e.target === popup) popup.close()
})
decorate()
viewHome()
