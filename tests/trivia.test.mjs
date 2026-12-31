import { chromium, webkit } from 'playwright'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

const url = new URL('../index.html', import.meta.url).href
const data = JSON.parse(readFileSync(new URL('../content/questions.json', import.meta.url), 'utf8'))
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium
let browser

before(async () => {
  browser = await engine.launch({ headless: true })
})
after(async () => {
  await browser?.close()
})

async function game(t) {
  const errors = []
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })
  t.after(async () => {
    await p.close()
    assert.deepEqual(errors, [])
  })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  p.setDefaultTimeout(5000)
  await p.route(/^https?:/, (route) => route.abort())
  await p.clock.install()
  await p.goto(url)
  await p.evaluate(() => document.fonts.ready)
  const element = (s) => p.locator(s)
  const act = (s) =>
    element('[data-act="' + s + '"]')
      .first()
      .click()
  const mode = async (s) => {
    await act('modes')
    await element('[data-key="' + s + '"]').click()
  }
  const screen = () => p.getAttribute('body', 'data-screen')
  const text = (s) => p.textContent(s)
  const count = (s) => element(s).count()
  const exit = async () => {
    await act('quit')
    await element('dialog button[data-act="home"]').click()
  }
  const question = async () => {
    const t = await text('.prompt h1')
    const q = data.find((d) => d.prompt === t)
    assert(q)
    return q
  }
  const answer = async (right = true, keyboard = false) => {
    const q = await question()
    const options = await element('.answer-text').allTextContents()
    assert.equal(new Set(options).size, q.other.length === 0 ? 2 : 4)
    const choice = options.indexOf(q.correct)
    assert(choice >= 0)
    const index = right ? choice : (choice + 1) % options.length
    if (keyboard) await p.keyboard.press('abcd'[index])
    else await element('[data-index="' + index + '"]').click()
    assert.equal(await count('.answer.right'), 1)
    assert.equal(await count('.answer.wrong'), right ? 0 : 1)
    assert.equal(await count('button.answer'), 0)
    assert.equal(await text('.prompt h1'), q.prompt)
    return q.id
  }
  const assertNoWide = async () =>
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Page too wide',
    )

  return { p, element, act, mode, screen, text, count, exit, question, answer, assertNoWide }
}

test('Solo, keyboard controls and persistent history', async (t) => {
  const { p, element, act, mode, screen, text, count, exit, question, answer } = await game(t)
  assert.equal(await screen(), 'home')
  await act('packs')
  assert.equal(await count('.owned'), 3)
  await element('dialog [data-act=close]').first().click()
  await act('how')
  await p.keyboard.press('Escape')
  await act('quick')
  const first = await question()
  await exit()
  await p.reload()
  await act('settings')
  assert.match(await text('[data-act="reset"]'), /1 \/ 20/)
  await element('dialog [data-act=close]').first().click()
  await mode('solo')
  await element('#length').fill('20')
  await act('begin')
  const ids = []
  for (let i = 0; i < 20; i++) {
    if (i === 19) assert.equal((await question()).id, first.id)
    ids.push(await answer(i % 2 === 0, true))
    await p.keyboard.press('Enter')
  }
  assert.equal(new Set(ids).size, 20)
  assert.equal(await screen(), 'results')
  assert.match(await text('.big-score'), /10\s*\/\s*20/)
  await act('again')
  await answer()
  await exit()
  await act('settings')
  await act('reset')
  await act('clear')
  assert.match(await text('[data-act=reset]'), /0 \/ 20/)
  await element('dialog [data-act=close]').first().click()
})

test('Turn limits, handoff, ties and player names', async (t) => {
  const { element, act, mode, screen, text, count, answer } = await game(t)
  await mode('turns')
  await element('#players').selectOption('10')
  assert.equal(await element('#length').getAttribute('max'), '2')
  for (const n of ['', '0', '2.1', '3', '-1']) {
    await element('#length').fill(n)
    assert(await element('[data-act=begin]').isDisabled())
  }
  await element('[data-pack=mix]').uncheck()
  assert.equal(await element('#length').getAttribute('max'), '1')
  await element('[data-pack=sea]').uncheck()
  assert(await element('[data-act=begin]').isDisabled())
  await element('[data-pack=sky]').uncheck()
  assert(await element('[data-act=begin]').isDisabled())
  await element('[data-pack=mix]').check()
  await element('#length').fill('1')
  await element('summary').click()
  await element('[data-player="0"]').fill('<test & Co>')
  await element('[data-player="1"]').fill('Nell')
  await act('begin')
  const ids = []
  for (let i = 0; i < 10; i++) {
    assert.equal(await screen(), 'pass')
    if (i === 0) assert.equal(await text('h1'), '<test & Co>')
    await act('ready')
    ids.push(await answer(i <= 1))
    await act('next')
  }
  assert.equal(new Set(ids).size, 10)
  assert.equal(await count('.winner'), 2)
  assert.equal(await text('.scores li:nth-child(3) b:first-child'), '3')
  assert.match(await text('h1'), /tie/i)
  await act('home')
})

test('Shared scoring, undo and optional Quizmaster controls', async (t) => {
  const { p, element, act, mode, text, count, exit, question } = await game(t)
  await mode('shared')
  await element('#players').selectOption('10')
  assert.equal(await element('#length').getAttribute('max'), '20')
  await element('#length').fill('1')
  await act('begin')
  assert.equal(await count('button.answer'), 0)
  assert.equal(await count('.right'), 0)
  await act('reveal')
  assert.equal(await count('.right'), 1)
  await act('award')
  await act('award')
  assert.equal(await text('.award:first-child b'), '0')
  await element('.award:nth-child(5)').click()
  await act('next')
  assert.equal(await text('.winner span'), 'Player 5')
  await act('home')
  await mode('host')
  await element('#timer').selectOption('20')
  await element('#length').fill('1')
  await act('begin')
  assert.equal(await count('.answer'), 0)
  await p.clock.runFor(21000)
  assert.equal(await count('.right'), 0)
  assert.equal(await count('.hidden-answer b'), 0)
  await act('reveal')
  assert.equal(await count('.award'), 0)
  assert.match(await text('.hidden-answer b'), new RegExp((await question()).correct))
  await act('next')
  assert.equal(await count('.scores'), 0)
  await act('home')
  await mode('host')
  await element('#board').check()
  await element('#options').check()
  await act('begin')
  assert((await count('.answer')) >= 2)
  await act('reveal')
  await act('award')
  await act('next')
  await exit()
})

test('Timeout reveals an answer and still requires Next', async (t) => {
  const { p, element, act, mode, text, count, exit } = await game(t)
  await mode('solo')
  await element('#timer').selectOption('20')
  await act('begin')
  await act('quit')
  await p.clock.runFor(22000)
  await element('dialog [data-act=close]').first().click()
  assert((await count('button.answer')) > 0)
  await p.clock.runFor(22000)
  assert.equal(await text('#message'), 'Time’s up')
  assert.equal(await count('.answer.right'), 1)
  assert.match(await text('.score'), /0 pts/)
  await p.clock.runFor(8000)
  assert.equal(await text('#message'), 'Time’s up')
  await exit()
})

test('Phone, tablet and desktop layouts with long names', async (t) => {
  const { p, element, act, mode, exit, answer, assertNoWide } = await game(t)
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [390, 844],
    [430, 935],
    [768, 1024],
    [820, 420],
    [844, 390],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height })
    await assertNoWide()
    const h = await p.evaluate(() => document.body.scrollHeight)
    assert(h <= height + 1, 'Home scrolls at ' + width + ' by ' + height)
    await mode('turns')
    await assertNoWide()
    await element('#players').selectOption('3')
    await element('summary').click()
    await element('[data-player="0"]').fill('WWWWWWWWWWWWWWWWWW')
    await element('#timer').selectOption('60')
    await assertNoWide()
    await act('begin')
    await assertNoWide()
    await act('ready')
    await assertNoWide()
    await answer(false)
    await assertNoWide()
    await exit()
  }
})

test('Leave round matches Keep playing and never confirms by default', async (t) => {
  const { p, act } = await game(t)
  for (const [width, height] of [
    [1440, 900],
    [1024, 718],
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height })
    await act('quick')
    const q = await p.textContent('h1')
    await act('quit')
    const results = await p.evaluate(() =>
      [...document.querySelectorAll('.exit-actions button')].map((b) => {
        const css = getComputedStyle(b)
        const { width, height, x, y } = b.getBoundingClientRect()
        return {
          active: document.activeElement === b,
          font: css.fontFamily,
          fs: css.fontSize,
          w: width,
          h: height,
          x,
          y,
          border: css.borderWidth,
          radius: css.borderRadius,
          shadow: css.boxShadow,
        }
      }),
    )
    assert.equal(results.length, 2)
    assert(results[0].active)
    for (const k of ['font', 'fs', 'h', 'w', 'x', 'border', 'radius'])
      assert.equal(results[0][k], results[1][k], k)
    assert(results[1].y > results[0].y + results[0].h + 10)
    assert(results[1].x + results[1].w < width)
    assert(results[1].y + results[1].h <= height)
    await p.keyboard.press('Enter')
    assert.equal(await p.textContent('h1'), q)
    await act('quit')
    await p.keyboard.press('Escape')
    assert.equal(await p.textContent('h1'), q)
    await act('quit')
    await p.click('dialog [data-act=home]')
    assert.equal(await p.getAttribute('body', 'data-screen'), 'home')
  }
})
