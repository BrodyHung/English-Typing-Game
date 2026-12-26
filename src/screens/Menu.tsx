import { useRef, useState, type ReactNode } from 'react'
import { Brand, Frame, Icon, portraits, type IconName, mistakes, formatTime } from '../components/Art'
import { choose, configure, leave, mode, page, persist, resume, start, useGame } from '../stores/game'
import { labels, type Category } from '../data/exercises'
import { topics } from '../data/python'
import { stages } from '../data/stages'
import { balance, type Difficulty } from '../data/balance'
import { appearance, initialSave, parseSave, type Language, type Settings } from '../services/save'
import { rates } from '../typing/engine'
import { HeroPicker } from '../components/HeroPicker'
import { MusicButton } from '../components/Music'
import { appearances } from '../data/heroes'

function MainMenu() {
  const reduced = useGame((s) => s.save.options.reduced)
  const warning = useGame((s) => s.warning)
  const [selected, select] = useState(0)
  const items: [string, IconName, () => void][] = [
    [
      '開始冒險',
      'sword',
      () => {
        mode(false)
        page('practice')
      },
    ],
    [
      '自由練習',
      'quill',
      () => {
        mode(true)
        page('practice')
      },
    ],
    ['練習紀錄', 'book', () => page('records')],
    ['遊戲設定', 'gear', () => page('settings')],
  ]
  return (
    <main className="title-screen">
      {!reduced && (
        <div className="motes">
          {Array.from({ length: 38 }, (_, i) => (
            <b
              key={i}
              style={{
                left: ((i * 73.54) % 100) + '%',
                top: ((i * 53.7) % 100) + '%',
                animationDelay: -i * 0.62 + 's',
              }}
            />
          ))}
        </div>
      )}
      <div className="main-menu">
        <Brand />
        <nav aria-label="主選單">
          {items.map(([title, icon, go], i) => (
            <button
              type="button"
              key={title}
              onFocus={() => select(i)}
              onMouseEnter={() => select(i)}
              className={i === selected ? 'selected' : ''}
              onClick={go}
            >
              <Icon name={icon} />
              <span>{title}</span>
              <b />
            </button>
          ))}
        </nav>
        <div className="tips">
          <kbd>↑</kbd>
          <kbd>↓</kbd> 選擇 <kbd>Enter</kbd> 確認
        </div>
      </div>
      <MusicButton />
      <footer>
        <span>TYPEBOUND　 v1.6.1</span>
        <span>
          <Icon name="save" />
          {warning || '本機自動存檔'}
        </span>
      </footer>
    </main>
  )
}

export function Panel({
  children,
  title,
  eyebrow,
  back,
  wide = false,
}: {
  children: ReactNode
  title: string
  eyebrow: string
  back?: () => void
  wide?: boolean
}) {
  return (
    <Frame className={'panel' + (wide ? ' wide' : '')}>
      {back && (
        <button onClick={back} className="back" aria-label="返回">
          ‹ 返回
        </button>
      )}
      <header>
        <small>{eyebrow}</small>
        <h2>{title}</h2>
      </header>
      {children}
    </Frame>
  )
}
function DifficultySelect() {
  const difficulty = useGame((s) => s.save.options.difficulty)
  return (
    <div className="segments">
      {(Object.keys(balance.difficulty) as Difficulty[]).map((d) => (
        <button key={d} aria-pressed={d === difficulty} onClick={() => configure({ difficulty: d })}>
          {balance.difficulty[d].label}
        </button>
      ))}
    </div>
  )
}
function Practice() {
  const { practice: p, relaxed, save } = useGame()
  const cat = p.category
  const error = cat === 'custom' && (!p.custom.trim() || /[^ -~\r\n\t]/.test(p.custom))
  const categoryInfo: Record<Category, string> = {
    words: '480 個常用單字，熟悉基本指法與節奏。',
    sentences: '110 句生活英文，練習大小寫與標點符號。',
    paragraphs: '22 段短文，培養長時間穩定輸入的能力。',
    engineering: '186 個工程詞彙，熟悉軟體、電路與機器人術語。',
    python: '63 則程式範例，練習語法與縮排。',
    custom: '貼上英文或程式碼，最多 5,000 字元。',
  }
  return (
    <Frame className="panel preparation">
      <button onClick={() => leave()} className="back" aria-label="返回">
        ‹ 返回
      </button>
      <HeroPicker />
      <section className="practice-choices">
        <header>
          <small>Practice</small>
          <h2>選擇練習</h2>
        </header>
        <div className="segments modes">
          <button aria-pressed={!relaxed} onClick={() => mode(false)}>
            <Icon name="sword" /> 冒險模式
          </button>
          <button aria-pressed={relaxed} onClick={() => mode(true)}>
            <Icon name="quill" /> 休閒模式
          </button>
        </div>
        <p>
          {relaxed ? '打錯不扣血，照樣能解鎖關卡。' : '打錯會被反擊，倒數結束也會受傷。'}每{' '}
          {balance.ultimateEvery} 連擊自動施放必殺技。
        </p>
        <div className="categories">
          {(Object.keys(labels) as Category[]).map((k, i) => (
            <button key={k} aria-pressed={cat === k} onClick={() => choose({ category: k })}>
              <Icon name={(['keys', 'quill', 'book', 'gear', 'bolt', 'scroll'] as const)[i]} />
              {labels[k]}
            </button>
          ))}
        </div>
        <p>{categoryInfo[cat]}</p>
        {cat === 'python' && (
          <select
            value={p.topic}
            onChange={(e) => choose({ topic: e.target.value })}
            aria-label="Python 主題"
          >
            <option value="">全部主題</option>
            {topics.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
        {cat === 'custom' && (
          <>
            <textarea
              aria-label="自訂文字"
              placeholder="在此貼上英文或 Python 程式碼"
              maxLength={5000}
              value={p.custom}
              onChange={(e) => choose({ custom: e.target.value })}
            />
            <label>
              <input
                type="checkbox"
                checked={p.asCode}
                onChange={(e) => choose({ asCode: e.target.checked })}
              />{' '}
              Python 模式
            </label>
            {error && p.custom && <p className="error">請使用英文、半形符號與空白字元。</p>}
          </>
        )}
        {!relaxed && (
          <div className="line">
            <span>戰鬥難度</span>
            <DifficultySelect />
          </div>
        )}
        <div className="actions">
          <button onClick={() => page('stages')} disabled={!!error}>
            選擇關卡
          </button>
          <button className="primary" disabled={!!error} onClick={() => start(save.unlocked)}>
            <Icon name="play" />
            進入第 {save.unlocked} 關
          </button>
        </div>
      </section>
    </Frame>
  )
}
function Stages() {
  const { save, practice, relaxed } = useGame()
  return (
    <Panel title="翡翠森林" eyebrow="Chapter I　·　Emerald Forest" back={() => page('practice')} wide>
      <p>
        {appearances[appearance(save)].name}　 ·　{relaxed ? '休閒模式' : '冒險模式'}　/　
        {labels[practice.category]}　 ·　已通關 {save.scores.filter((n) => n !== null).length} / 10
      </p>
      <div className="stages">
        {stages.map((s, i) => {
          const locked = s.id > save.unlocked
          return (
            <button
              disabled={locked}
              key={s.id}
              onClick={() => start(s.id)}
              className={s.id === save.unlocked ? 'current' : ''}
            >
              <span>
                {String(s.id).padStart(2, '0')} {s.boss ? '首領' : s.elite ? '精英' : ''}
              </span>
              <img src={portraits[s.elite ? 'elite' : s.kind]} alt={s.name} />
              <strong>{s.title}</strong>
              <small>
                {locked ? (
                  <Icon name="lock" />
                ) : save.scores[i] === null ? (
                  '挑戰'
                ) : (
                  '最高 ' + save.scores[i]
                )}
              </small>
            </button>
          )
        })}
      </div>
    </Panel>
  )
}

const controls: [Exclude<keyof Settings, 'difficulty'>, string][] = [
  ['auto', 'Python 自動縮排'],
  ['spaces', '顯示空白符號'],
  ['reduced', '簡化視覺特效'],
  ['shake', '戰鬥畫面震動'],
  ['flash', '命中閃光'],
  ['music', '背景音樂'],
]
export function Options({ inBattle = false }: { inBattle?: boolean }) {
  const { save, warning } = useGame()
  const [message, notify] = useState('')
  const upload = useRef<HTMLInputElement>(null)
  const back = () => (inBattle ? page('pause') : leave())
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'typebound.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function restore(file?: File) {
    if (!file) return
    try {
      if (file.size > 2000000) throw new Error()
      const data = parseSave(await file.text())
      if (confirm('以這份存檔取代目前的進度與設定？')) {
        persist(data)
        notify('已匯入存檔。')
      }
    } catch {
      notify('存檔格式或版本不正確，原有進度已保留。')
    }
  }
  return (
    <Panel title="遊戲設定" eyebrow="Settings" back={back}>
      {!inBattle && (
        <div className="line">
          戰鬥難度
          <DifficultySelect />
        </div>
      )}
      {controls.map(([key, title]) => (
        <label className="line" key={key}>
          {title}
          <input
            type="checkbox"
            role="switch"
            checked={save.options[key]}
            onChange={(e) => configure({ [key]: e.target.checked })}
          />
        </label>
      ))}
      {!inBattle && (
        <>
          <div className="actions files">
            <button onClick={download}>匯出存檔</button>
            <button onClick={() => upload.current?.click()}>匯入存檔</button>
            <input
              hidden
              type="file"
              accept="application/json,.json"
              ref={upload}
              onChange={(e) => {
                void restore(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            <button
              className="danger"
              onClick={() => {
                if (confirm('確定清除所有進度、設定及練習紀錄？此操作無法復原。')) {
                  persist(initialSave())
                  notify('進度已重設。')
                }
              }}
            >
              重設進度
            </button>
          </div>
          <p role="status">{warning || message || '存檔保存在此瀏覽器，匯出 JSON 可另外備份。'}</p>
        </>
      )}
      <button className="primary full" onClick={() => (inBattle ? resume() : leave())}>
        {inBattle ? '繼續戰鬥' : '完成'}
      </button>
    </Panel>
  )
}
export function RecordGrid({
  record: r,
}: {
  record: { correct: number; incorrect: number; best: number; ms: number }
}) {
  const rate = rates(r.correct, r.incorrect, r.ms)
  return (
    <div className="record-grid">
      {Object.entries({
        WPM: rate.wpm,
        CPM: rate.cpm,
        準確率: rate.accuracy + '%',
        最佳連擊: r.best,
        '原始 WPM': rate.raw,
        正確: r.correct,
        錯誤: r.incorrect,
        時間: formatTime(r.ms),
      }).map(([k, n]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{n}</strong>
        </div>
      ))}
    </div>
  )
}
function Records() {
  const save = useGame((s) => s.save)
  const [lang, select] = useState<Language>('English')
  const list = save.history.filter((h) => h.language === lang)
  const t = save.lifetime[lang]
  return (
    <Panel title="練習紀錄" eyebrow="Training Log" back={() => leave()}>
      <p>
        {appearances[appearance(save)].name} Lv. {save.level}　 ·　擊敗 {save.defeated} 隻敵人　 ·　金幣{' '}
        {save.gold}
      </p>
      <div className="segments modes">
        <button aria-pressed={lang === 'English'} onClick={() => select('English')}>
          英文
        </button>
        <button aria-pressed={lang === 'Python'} onClick={() => select('Python')}>
          Python
        </button>
      </div>
      <RecordGrid record={t} />
      <p>常錯按鍵　{mistakes(t.errors)}</p>
      <div className="history">
        {list.length ? (
          list.map((h, i) => (
            <div key={i}>
              <span className="log-hero">
                <img
                  src={portraits[h.art]}
                  alt={appearances[h.art].name}
                  title={appearances[h.art].name}
                />
                {new Date(h.date).toLocaleDateString('zh-TW')}
              </span>
              <span>第 {h.stage} 關</span>
              <span>
                {h.relaxed ? '休閒' : '冒險'} · {h.won ? '勝利' : h.result === 'exit' ? '離開' : '戰敗'}
              </span>
              <span>{rates(h.correct, h.incorrect, h.ms).wpm} WPM</span>
              <span>{h.score} 分</span>
            </div>
          ))
        ) : (
          <p>完成一場練習後，這裡會顯示你的紀錄。</p>
        )}
      </div>
    </Panel>
  )
}
export function Menu() {
  const screen = useGame((s) => s.page)
  if (screen === 'home') return <MainMenu />
  return (
    <main className="menu-bg">
      {screen === 'practice' ? (
        <Practice />
      ) : screen === 'stages' ? (
        <Stages />
      ) : screen === 'records' ? (
        <Records />
      ) : (
        <Options />
      )}
    </main>
  )
}
