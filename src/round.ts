type Mode = 'solo' | 'turns' | 'shared' | 'host'
type Pack = 'mix' | 'sky' | 'sea'
type Question = {
  id: string
  pack: Pack
  category: string
  prompt: string
  correct: string
  other: string[]
  source: string
}
type Options = {
  mode: Mode
  packs: Pack[]
  players: number
  perRound: number
  timer: number
  board: boolean
  showChoices: boolean
}
const packNames: Record<Pack, string> = { mix: 'House Mix', sky: 'Space', sea: 'Ocean' }
const allPacks = Object.keys(packNames) as Pack[]
const modes: Record<Mode, [string, string]> = {
  solo: ['Solo', 'Play at your pace. We keep score.'],
  turns: ['Pass & play', 'Take turns with different questions.'],
  shared: ['All together', 'Same question. Give a point to everyone who got it.'],
  host: ['Quizmaster', 'Read aloud and reveal the answer when you’re ready.'],
}
const modesList = Object.keys(modes) as Mode[]
const questions: Question[] = JSON.parse(document.getElementById('questions')!.textContent!)
const key = 'local-trivia.preview.v1'
let storageOK = true
function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {}
  } catch {
    storageOK = false
    return {}
  }
}
const saved = readLocal()
const seen = new Set<string>(
  questions.filter((q) => Array.isArray(saved.seen) && saved.seen.includes(q.id)).map((q) => q.id),
)
const clockChoices = [0, 20, 30, 60]
let reduced = Boolean(saved.reduced) || window.matchMedia('(prefers-reduced-motion:reduce)').matches
let defaultTime = clockChoices.includes(saved.timer) ? saved.timer : 0
function remember() {
  try {
    localStorage.setItem(key, JSON.stringify({ seen: [...seen], reduced, timer: defaultTime }))
  } catch {
    storageOK = false
  }
}
function shuffled<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const old = result[i]
    result[i] = result[j]
    result[j] = old
  }
  return result
}
function pool(packs: Pack[]) {
  const unique = new Map<string, Question>()
  for (const q of questions) if (packs.includes(q.pack)) unique.set(q.id, q)
  return [...unique.values()]
}
function limit(options: Options) {
  return Math.floor(pool(options.packs).length / (options.mode === 'turns' ? options.players : 1))
}
function draw(options: Options) {
  const source = pool(options.packs)
  const count = options.perRound * (options.mode === 'turns' ? options.players : 1)
  if (!Number.isInteger(count) || count < 1 || count > source.length)
    throw Error('Invalid question count')
  const fresh = shuffled(source.filter((q) => !seen.has(q.id)))
  const old = shuffled(source.filter((q) => seen.has(q.id)))
  return [...fresh, ...old].slice(0, count)
}
function choices(q: Question) {
  return q.other.length ? shuffled([q.correct, ...q.other]) : ['True', 'False']
}
function freshOptions(mode: Mode = 'solo'): Options {
  return {
    mode,
    packs: [...allPacks],
    players: mode === 'solo' ? 1 : 2,
    perRound: 5,
    timer: defaultTime,
    board: mode !== 'host',
    showChoices: mode !== 'host',
  }
}
function ranking(names: string[], scores: number[]) {
  return names
    .map((name, i) => ({
      name,
      score: scores[i],
      place: 1 + scores.filter((s) => s > scores[i]).length,
    }))
    .sort((a, b) => a.place - b.place)
}
let setup = freshOptions()
let playerNames: string[] = []
let deck: Question[] = []
let answers: string[] = []
let at = 0
let scores: number[] = []
const pointTo = new Set<number>()
let revealed = false
let picked = ''
let seconds = 0
let clockId: number | undefined

const manual = () => setup.mode === 'host' || setup.mode === 'shared'
const current = () => (setup.mode === 'turns' ? at % setup.players : 0)
const labelFor = (i: number) => playerNames[i]?.trim() || 'Player ' + (i + 1)
const pad = (n: number) => String(n).padStart(2, '0')
function stopTimer() {
  window.clearInterval(clockId)
  clockId = undefined
}
function award(i: number) {
  if (!manual() || !setup.board || !revealed || i < 0 || i >= scores.length) return
  if (pointTo.has(i)) {
    scores[i]--
    pointTo.delete(i)
  } else {
    scores[i]++
    pointTo.add(i)
  }
}
