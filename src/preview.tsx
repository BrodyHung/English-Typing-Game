import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cinzel/latin-800.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/noto-serif-tc/chinese-traditional-700.css'
import './styles/base.css'
import './styles/preview.css'
import { Frame, Icon, portraits } from './components/Art'
import { heroIds, heroes, appearances, outfits } from './data/heroes'
import { species } from './data/stages'
import {
  layout,
  sheets,
  artworkSheets,
  playerClips,
  enemyClips,
  type ActorId,
  type HeroClip,
  type EnemyClip,
  type EnemyId,
} from './game/atlas'
import { SpecialPreview } from './SpecialPreview'
import relics from './assets/relics.png'

// Five costume swatches per hero, from shadow to identifying accent.
const palettes = {
  knight: ['#181542', '#293ca6', '#86789f', '#eee6f8', '#ffca57'],
  archer: ['#143326', '#466031', '#c89758', '#83432a', '#ffe4a6'],
  mage: ['#26174f', '#6935ae', '#b693dc', '#fff2bd', '#32def1'],
  dwarf: ['#393145', '#725259', '#bb6c30', '#98262a', '#ffe1af'],
}
const names = {
  ...species,
  elite: '斷橋哨兵',
  ...Object.fromEntries(heroIds.map((id) => [id, heroes[id].name])),
} as Record<ActorId, string>
const actions = {
  idle: '待機',
  walk: '行走',
  strike: '攻擊',
  heavy: '重擊',
  hit: '受擊',
  death: '倒下',
  victory: '勝利',
  ultimate: '終極技能',
  block: '格擋',
  prepare: '蓄力',
}
const { columns } = layout
function sheetRows(clips: Record<string, number>) {
  return Math.ceil(Object.values(clips).reduce((sum, count) => sum + count, 0) / columns)
}
const heroRows = sheetRows(layout.heroes),
  enemyRows = sheetRows(layout.enemies)
const monsters = Object.keys(layout.standing) as EnemyId[]
const examples = [
  ['idle', 0],
  ['prepare', 5],
  ['strike', 4],
] as const
const roster = Object.keys(sheets) as ActorId[]
function Inspector() {
  const [id, pick] = useState<ActorId>('knight')
  const [costume, swap] = useState(false)
  const variant = id === 'knight' || id === 'archer' ? outfits[id] : undefined
  const art = costume && variant ? variant : id
  const artwork = artworkSheets[art]
  const title = costume && variant ? appearances[variant].name : names[id]
  const [action, choose] = useState<HeroClip | EnemyClip>('strike')
  const [index, setIndex] = useState(0)
  const [fps, speed] = useState(10)
  const [grid, toggle] = useState(false)
  const [playing, play] = useState(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const clips: Record<string, { first: number; count: number }> = id in heroes ? playerClips : enemyClips
  const { first, count } = clips[action]
  const { width, height } = id in heroes ? layout.player : layout.monster
  const list = Object.keys(clips) as (keyof typeof actions)[]
  const total = list.reduce((sum, k) => sum + clips[k].count, 0)
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 1000 / fps)
    return () => clearInterval(timer)
  }, [playing, count, fps, id, action])
  function step(i: number) {
    play(false)
    setIndex((i + count) % count)
  }
  function cel(n: number, actor: ActorId = id) {
    const { width, height } = actor in heroes ? layout.player : layout.monster
    const rows = actor in heroes ? heroRows : enemyRows
    return (
      <span
        className="cel"
        style={{
          backgroundImage: 'url(' + (actor === id ? artwork : sheets[actor]) + ')',
          backgroundSize: columns * 100 + '% ' + rows * 100 + '%',
          backgroundPosition:
            ((n % columns) / (columns - 1)) * 100 +
            '% ' +
            (Math.floor(n / columns) / (rows - 1)) * 100 +
            '%',
          aspectRatio: width + '/' + height,
        }}
      />
    )
  }
  return (
    <main className="inspection">
      <header>
        <div>
          <strong>TYPEBOUND</strong>
          <h1>美術圖鑑</h1>
        </div>
        <div>
          <a className="jump" href="#specials">
            必殺技特寫 ↓
          </a>
          <a className="jump" href="#bestiary">
            森林魔物 ↓
          </a>
          <a className="jump" href="#cast">
            主角造型與配色 ↓
          </a>
        </div>
      </header>
      <nav aria-label="角色">
        {roster.map((key) => (
          <button
            key={key}
            aria-pressed={id === key}
            onClick={() => {
              pick(key)
              swap(false)
              setIndex(0)
              if (!(action in (key in heroes ? playerClips : enemyClips))) choose('idle')
            }}
          >
            <img src={portraits[key]} alt="" />
            {names[key]}
          </button>
        ))}
      </nav>
      <div className="workbench">
        <Frame className="viewer">
          <div className={'stage-preview' + (grid ? ' checkers' : '')}>{cel(first + index)}</div>
          <div className="transport">
            <button onClick={() => step(index - 1)} aria-label="上一格">
              ◀
            </button>
            <button className="primary" onClick={() => play(!playing)}>
              {playing ? '暫停' : '播放'}
            </button>
            <button onClick={() => step(index + 1)} aria-label="下一格">
              ▶
            </button>
            <output>
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </output>
            <select aria-label="播放速度" value={fps} onChange={(e) => speed(Number(e.target.value))}>
              {[2, 5, 8, 10, 12, 16, 24, 30].map((v) => (
                <option key={v} value={v}>
                  {v} FPS
                </option>
              ))}
            </select>
          </div>
        </Frame>
        <aside>
          <div className="inspector-row">
            <h2>{title}</h2>
            {variant && (
              <button onClick={() => swap(!costume)}>
                {costume ? names[id] : appearances[variant].name}
              </button>
            )}
            <button aria-pressed={grid} onClick={() => toggle(!grid)}>
              透明格線
            </button>
          </div>
          <div className="clip-list">
            {list.map((key) => (
              <button
                key={key}
                aria-pressed={key === action}
                onClick={() => {
                  choose(key)
                  setIndex(0)
                }}
              >
                {actions[key]} <small>{clips[key].count}</small>
              </button>
            ))}
          </div>
          <div className="inspector-row">
            <strong>
              <Icon name="scroll" />　{actions[action]}　·　逐格預覽
            </strong>
            <small>
              {width} × {height} px
            </small>
          </div>
          <div className="contact">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                aria-pressed={i === index}
                onClick={() => step(i)}
                aria-label={'第 ' + (i + 1) + ' 格'}
              >
                {cel(first + i)}
              </button>
            ))}
          </div>
        </aside>
      </div>
      <SpecialPreview />
      <div id="cast">
        <Frame className="cast">
          <h2>
            <span>✦</span> TYPEBOUND <span>✦</span>
          </h2>
          <div className="lineup">
            {heroIds.map((key) => (
              <button
                key={key}
                onClick={() => {
                  pick(key)
                  swap(false)
                  choose('idle')
                  setIndex(0)
                  window.scrollTo(0, 0)
                  document
                    .querySelector<HTMLButtonElement>('.clip-list button')
                    ?.focus({ preventScroll: true })
                }}
                aria-label={heroes[key].name + '待機動畫'}
              >
                <span className="full-figure">
                  <img src={portraits[key]} alt="" />
                </span>
                <strong>{heroes[key].title}</strong>
                <span className="swatches" aria-hidden="true">
                  {palettes[key].map((color) => (
                    <i key={color} style={{ background: color }} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </Frame>
      </div>
      <div id="bestiary">
        <Frame className="bestiary">
          <h2>
            翡翠森林　<span>✦</span>　魔物圖鑑
          </h2>
          <div className="samples">
            {examples.map(([clip]) => (
              <strong key={clip}>{actions[clip]}</strong>
            ))}
            {monsters.map((actor) => (
              <section key={actor} className={actor} aria-label={names[actor]}>
                {examples.map(([clip, k]) => (
                  <button
                    key={clip}
                    aria-label={names[actor] + actions[clip] + '動畫'}
                    onClick={() => {
                      pick(actor)
                      choose(clip)
                      setIndex(k)
                      window.scrollTo(0, 0)
                      document
                        .querySelector<HTMLButtonElement>('.clip-list button[aria-pressed="true"]')
                        ?.focus({ preventScroll: true })
                    }}
                  >
                    {cel(enemyClips[clip].first + k, actor)}
                  </button>
                ))}
                <h3>{names[actor]}</h3>
              </section>
            ))}
          </div>
        </Frame>
      </div>
      <details open>
        <summary>完整圖集　·　{total} 格</summary>
        <a href={artwork} download={art + '.png'}>
          下載 PNG ↓
        </a>
        <img src={artwork} alt={title + '完整圖集'} className="atlas checkers" />
      </details>
      <details>
        <summary>道具與介面圖示　·　16 枚</summary>
        <img src={relics} className="atlas" alt="道具與介面圖示" />
      </details>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Inspector />)
