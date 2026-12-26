import { lazy, memo, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Brand, Frame, Icon, formatTime, mistakes, portraits, type IconName } from '../components/Art'
import { balance, xpNeeded } from '../data/balance'
import { isCode, labels } from '../data/exercises'
import { stages } from '../data/stages'
import { appearances } from '../data/heroes'
import { multiplier } from '../game/combat'
import { leave, page, pause, resume, start, tick, useGame } from '../stores/game'
import { elapsed, rates } from '../typing/engine'
import { Options, Panel, RecordGrid } from './Menu'
import { MusicButton } from '../components/Music'

const Scene = lazy(() => import('../game/Scene').then((m) => ({ default: m.Scene })))
const useRun = () => useGame((s) => s.run!)
const toPct = (cur: number, max: number) => (100 * cur) / max + '%'

const Hud = memo(function Hud() {
  const save = useGame((s) => s.save)
  const stage = useGame((s) => s.run!.stage)
  return (
    <header className="hud">
      <Brand mini />
      <div className="xp">
        <Icon name="gem" />
        <span>Lv. {save.level}</span>
        <div>
          <div>
            EXP　{save.xp} / {xpNeeded(save.level)}
          </div>
          <div className="meter">
            <b style={{ width: toPct(save.xp, xpNeeded(save.level)) }} />
          </div>
        </div>
      </div>
      <div className="map">
        <Icon name="tree" />
        <strong>翡翠森林</strong>
        <span>第 {stage.id} / 10 關</span>
      </div>
      <div className="hud-right">
        <span className="gold">
          <Icon name="coin" /> {save.gold.toLocaleString()}
        </span>
        <MusicButton compact />
        <button aria-label="暫停" title="暫停 (Esc)" onClick={() => pause()}>
          <Icon name="pause" />
        </button>
        <button aria-label="遊戲設定" title="遊戲設定" onClick={() => pause(true)}>
          <Icon name="gear" />
        </button>
      </div>
    </header>
  )
})
function Health({ enemy = false, ms }: { enemy?: boolean; ms: number }) {
  const { stage, fight, hero, art, entry, cast } = useRun()
  const charge = entry.stats.combo % balance.ultimateEvery
  const relaxed = useGame((s) => s.relaxed)
  const kind = enemy ? (stage.elite ? 'elite' : stage.kind) : art
  const hp = enemy ? (cast?.before ?? fight.enemy) : fight.player,
    max = enemy ? stage.hp : balance.health
  const left = Math.max(0, fight.nextHit - ms)
  return (
    <div className={'health ' + (enemy ? 'opponent' : 'player') + (enemy && stage.boss ? ' boss' : '')}>
      <div className="portrait" data-actor={kind} data-hero={enemy ? undefined : hero}>
        <img src={portraits[kind]} alt="" />
      </div>
      <div className="hp-info">
        <div>
          <strong>
            {enemy && stage.boss && <Icon name="crown" />}
            {enemy ? stage.name : appearances[art].name}
          </strong>
          <span>
            {hp} / {max}
          </span>
        </div>
        <div className="meter hp">
          <b style={{ width: toPct(hp, max) }} />
        </div>
        {!enemy && (
          <div className={'cooldown power' + (cast ? ' charged' : '')}>
            <span>
              <Icon name="bolt" />
              {cast ? appearances[art].skill : `必殺技 ${charge}/${balance.ultimateEvery}`}
            </span>
            <div className="meter">
              <b style={{ width: cast ? '100%' : toPct(charge, balance.ultimateEvery) }} />
            </div>
          </div>
        )}
        {enemy && !relaxed && (
          <div className={'cooldown' + (fight.preparing ? ' warning' : '')}>
            <div className="meter">
              <b style={{ width: toPct(left, stage.period) }} />
            </div>
            <span>
              <Icon name="sword" />
              {fight.preparing ? '攻擊！' : (left / 1000).toFixed(1) + 's'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
function Status({ ms }: { ms: number }) {
  const { entry } = useRun()
  const relaxed = useGame((s) => s.relaxed)
  const { stats } = entry
  const speed = rates(stats.correct, stats.incorrect, ms)
  const cells: [IconName, string, string | number][] = [
    ['bolt', 'WPM', ms < 1000 ? 0 : speed.wpm],
    ['keys', 'CPM', ms < 1000 ? 0 : speed.cpm],
    ['target', '準確率', speed.accuracy + '%'],
    ['flame', '連擊', stats.combo],
    ['crown', '最高連擊', stats.best],
    ['time', '時間', formatTime(ms)],
    [relaxed ? 'quill' : 'shield', '練習模式', relaxed ? '休閒' : '冒險'],
  ]
  return (
    <footer className="status">
      {cells.map(([icon, key, value]) => (
        <div key={key}>
          <Icon name={icon} />
          <div>
            <small>{key}</small>
            <strong>{value}</strong>
          </div>
        </div>
      ))}
    </footer>
  )
}

const Typing = memo(function Typing() {
  const { entry, exercise, upcoming, clock } = useRun()
  const relaxed = useGame((s) => s.relaxed)
  const practice = useGame((s) => s.practice)
  const { spaces, auto } = useGame((s) => s.save.options)
  const code = isCode(practice)
  const cursor = useRef<HTMLSpanElement>(null),
    box = useRef<HTMLDivElement>(null)
  const { pos, text, wrong, stats } = entry
  const char = text[pos],
    info = exercise.snippet
  const started = clock.since !== null || !!(stats.correct + stats.incorrect)
  useLayoutEffect(() => {
    const c = cursor.current,
      b = box.current
    if (!c || !b) return
    function follow() {
      if (!c || !b) return
      const line = parseFloat(getComputedStyle(b).lineHeight)
      const y = c.offsetTop
      if (pos === 0) b.scrollTop = 0
      else if (y + c.offsetHeight > b.scrollTop + b.clientHeight || y < b.scrollTop)
        b.scrollTop = Math.max(0, (Math.floor(y / line) - 1) * line)
    }
    follow()
    window.addEventListener('resize', follow)
    return () => window.removeEventListener('resize', follow)
  }, [pos, text, spaces])
  const render = (s: string) => (spaces ? s.replaceAll(' ', '·\u200b').replaceAll('\n', '↵\n') : s)
  return (
    <Frame className={'typing' + (code ? ' code' : '')}>
      <div className="type-head">
        <div>
          <Icon name={code ? 'bolt' : 'book'} />
          <strong>{labels[practice.category]}</strong>
          <button onClick={() => pause()} title="暫停並切換練習" className="change">
            切換練習
          </button>
          {info && (
            <span className="info" title={info.concepts.join('、')}>
              {info.category}　·　{info.explanation}
            </span>
          )}
        </div>
        <div className="progress">
          {pos} <span>/ {text.length}</span>
          <div className="meter">
            <b style={{ width: toPct(pos, text.length) }} />
          </div>
        </div>
      </div>
      <div className="copy" ref={box} data-testid="copy" aria-label="練習文字">
        <span className="done">{render(text.slice(0, pos))}</span>
        <span
          className={'cursor' + (wrong ? ' wrong' : '') + (char === ' ' ? ' space' : '')}
          ref={cursor}
        >
          {char === '\n' ? '↵' : char}
        </span>
        {char === '\n' ? '\n' : ''}
        <span>{render(text.slice(pos + 1))}</span>
      </div>
      <div className="hint">
        <div>
          {wrong ? (
            <span className="error">
              {relaxed ? '輸入錯誤' : '怪物反擊！'}　按 <kbd>Backspace</kbd> 修正後再試
            </span>
          ) : !started ? (
            <>
              <span className="pulse" /> {pos ? '從游標處繼續輸入以開始戰鬥' : '輸入第一個字元開始戰鬥'}
            </>
          ) : code ? (
            <>
              <kbd>Enter</kbd> 換行　<kbd>Tab</kbd> 4 格　{auto ? '自動縮排已開啟' : ''}
            </>
          ) : (
            <>
              <kbd>Space</kbd> 空格　<kbd>Backspace</kbd> 修正
            </>
          )}
        </div>
        {code && info && <span title={info.output}>輸出　{info.output.replaceAll('\n', ' ↵ ')}</span>}
        {!code && text.length - pos < 65 && <span>下一組　{upcoming.text.slice(0, 28)}…</span>}
        <span>
          <kbd>Esc</kbd> 暫停
        </span>
      </div>
    </Frame>
  )
})

function Overlay() {
  const { page: screen, run, save } = useGame()
  if (!run || screen === 'battle' || screen === 'ending') return null
  const { stage, leveled } = run
  const won = screen === 'victory'
  const last = stage.id === stages.length
  const r = save.history[0]
  return (
    <div className="overlay">
      {screen === 'options' ? (
        <Options inBattle />
      ) : screen === 'pause' ? (
        <Panel title="戰鬥暫停" eyebrow="Paused">
          <p>
            {appearances[run.art].name}　·　翡翠森林　·　第 {stage.id} 關　{stage.title}
          </p>
          <div className="pause-list">
            <button className="primary" onClick={() => resume()}>
              <Icon name="play" />
              繼續戰鬥
            </button>
            <button
              onClick={() => {
                leave('practice')
                start(stage.id)
              }}
            >
              重新挑戰
            </button>
            <button onClick={() => leave('practice')}>切換練習</button>
            <button onClick={() => page('options')}>遊戲設定</button>
            <button onClick={() => leave()}>返回主選單</button>
          </div>
        </Panel>
      ) : (
        <Panel
          title={won ? (last ? '翡翠森林通關' : '戰鬥勝利') : '戰鬥失敗'}
          eyebrow={won ? 'Victory' : 'Defeat'}
        >
          <div className="outcome">
            <img
              src={portraits[won ? run.art : stage.elite ? 'elite' : stage.kind]}
              alt={won ? appearances[run.art].name : stage.name}
            />
            <div>
              <strong>
                {won ? '已擊敗 ' : '未能擊敗 '}
                {stage.name}
              </strong>
              {won ? (
                <div className="reward">
                  <Icon name="gem" /> +{stage.xp} EXP　
                  <Icon name="coin" /> +{stage.gold}
                  {leveled && '　升級！Lv. ' + save.level}
                </div>
              ) : (
                <p>放慢節奏，先求準確。也可以改用休閒模式。</p>
              )}
            </div>
          </div>
          <RecordGrid record={r} />
          <p>常錯按鍵　{mistakes(r.errors)}</p>
          <div className="actions">
            <button onClick={() => leave('stages')}>選擇關卡</button>
            {won && <button onClick={() => start(stage.id)}>重新挑戰</button>}
            <button
              className="primary"
              onClick={() => (won && last ? leave('practice') : start(stage.id + Number(won), won))}
            >
              {won ? (last ? '繼續練習' : '下一關') : '重新挑戰'}
            </button>
          </div>
          <button className="link" onClick={() => leave()}>
            返回主選單
          </button>
        </Panel>
      )}
    </div>
  )
}
function LiveStats() {
  const { entry, clock } = useRun()
  const [now, setNow] = useState(performance.now())
  const combo = entry.stats.combo
  useEffect(() => {
    if (clock.since === null) return
    const id = window.setInterval(() => {
      const t = performance.now()
      tick(t)
      setNow(t)
    }, 60)
    return () => window.clearInterval(id)
  }, [clock.since])
  const ms = elapsed(clock, now)
  return (
    <>
      <div className="bars">
        <Health ms={ms} />
        <Health enemy ms={ms} />
        {combo >= 2 && (
          <div className="combo">
            <strong>{combo}</strong> COMBO {combo >= 20 && <b>×{multiplier(combo).toFixed(1)}</b>}
          </div>
        )}
      </div>
      <Status ms={ms} />
    </>
  )
}
export function Battle() {
  const stage = useGame((s) => s.run!.stage)
  const art = useGame((s) => s.run!.art)
  const hero = useGame((s) => s.run!.hero)
  const locked = useGame((s) => s.page !== 'battle')
  return (
    <main>
      <div className="battle" inert={locked}>
        <Hud />
        <div className="arena">
          <Suspense fallback={null}>
            <Scene stage={stage} hero={hero} art={art} />
          </Suspense>
        </div>
        <Typing />
        <LiveStats />
      </div>
      {locked && <Overlay />}
    </main>
  )
}
