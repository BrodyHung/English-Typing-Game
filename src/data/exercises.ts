import { common, engineering, sentences, paragraphs } from './english'
import { snippets, type Snippet } from './python'

export const labels = {
  words: '常用單字',
  sentences: '英文句子',
  paragraphs: '短篇段落',
  engineering: '工程詞彙',
  python: 'Python',
  custom: '自訂文字',
}
export type Category = keyof typeof labels
export type Practice = { category: Category; topic: string; custom: string; asCode: boolean }
export const initialPractice: Practice = { category: 'words', topic: '', custom: '', asCode: false }
export const isCode = (p: Practice) => p.category === 'python' || (p.category === 'custom' && p.asCode)
export type Exercise = { text: string; snippet?: Snippet }
const sources = { words: common, engineering, sentences, paragraphs }

// Draw without replacement. Keep a separate bag for each filter across retries.
const decks = new Map<string, number[]>()
const previous = new Map<string, number>()
function draw<T>(key: string, pool: T[]) {
  let deck = decks.get(key)
  if (!deck?.length) {
    deck = pool.map((_, i) => i)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    if (deck.at(-1) === previous.get(key)) deck.reverse()
    decks.set(key, deck)
  }
  const index = deck.pop()!
  previous.set(key, index)
  return pool[index]
}
export function nextExercise(p: Practice): Exercise {
  const key = p.category
  if (key === 'custom') return { text: p.custom.replace(/\r\n?/g, '\n').replace(/\t/g, '    ') }
  if (key === 'python') {
    const pool = snippets.filter((s) => !p.topic || s.category === p.topic)
    const snippet = draw(key + p.topic, pool)
    return { text: snippet.code, snippet }
  }
  const amount = key === 'paragraphs' ? 1 : key === 'sentences' ? 4 : 32
  return { text: Array.from({ length: amount }, () => draw(key, sources[key])).join(' ') }
}
