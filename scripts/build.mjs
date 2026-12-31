import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (file, encoding = 'utf8') => readFileSync(new URL(file, root), encoding)
const base64 = (file) => read(file, 'base64')
const questions = JSON.parse(read('content/questions.json'))

function validateQuestions(rows) {
  if (rows.length < 5) throw Error('Quick play requires at least five questions')
  const ids = new Set()
  const prompts = new Set()
  for (const q of rows) {
    if (
      ![q.id, q.prompt, q.correct, q.category, q.source].every((s) => typeof s === 'string' && s.trim())
    ) {
      throw Error('Incomplete question: ' + q.id)
    }
    if (!['mix', 'sky', 'sea'].includes(q.pack)) throw Error('Unknown pack: ' + q.pack)
    const prompt = q.prompt.trim().toLowerCase()
    if (ids.has(q.id) || prompts.has(prompt)) throw Error('Duplicate question: ' + q.id)
    if (q.other.length === 0) {
      if (!['True', 'False'].includes(q.correct)) throw Error('Invalid true/false item: ' + q.id)
    } else {
      const answers = [q.correct, ...q.other].map((s) => s.trim().toLowerCase())
      if (answers.length !== 4 || new Set(answers).size !== 4 || answers.includes(''))
        throw Error('Invalid choices: ' + q.id)
    }
    ids.add(q.id)
    prompts.add(prompt)
  }
}
validateQuestions(questions)

// Embed everything so the finished file also works via file:// without a server.
const images = ['host', 'encore']
  .map((key) => `--${key}:url(data:image/webp;base64,${base64('assets/' + key + '.webp')});`)
  .join('')
const css =
  `:root{${images}}` +
  read('src/styles.css')
    .replace('@DISPLAY@', base64('assets/fonts/TitanOne-Regular.ttf'))
    .replace('@BODY@', base64('assets/fonts/Nunito.ttf'))
const licences = ['TitanOne', 'Nunito'].map((f) => read('assets/fonts/' + f + '-OFL.txt')).join('\n')
const html = read('src/template.html')
  .replace('/*STYLE*/', () => css)
  .replace('/*DATA*/', () => JSON.stringify(questions).replaceAll('<', '\\u003c'))
  .replace('/*SCRIPT*/', () => `(() => {\n${read('.build/app.js')}\n})();`)
  .replace('/*LICENSES*/', () => licences.replaceAll('--', '=='))

writeFileSync(new URL('index.html', root), html)
