import { useEffect, useRef, useState } from 'react'
import { appearances, outfits, ownerOf, idleRow, skinPrice, type Skin } from '../data/heroes'
import { appearance } from '../services/save'
import { useGame, wear } from '../stores/game'
import { Frame, Icon, portraits } from './Art'
import { layout, playerClips, artworkSheets } from '../game/atlas'

function Showcase({ skin, still }: { skin: Skin; still: boolean }) {
  const [step, setStep] = useState<number | null>(null)
  const attacking = step !== null
  useEffect(() => {
    if (!attacking) return
    const timer = setInterval(
      () => setStep((i) => (i !== null && i + 1 < playerClips.strike.count ? i + 1 : null)),
      82,
    )
    return () => clearInterval(timer)
  }, [attacking])
  const n = playerClips.strike.first + (step ?? 0)
  const rows = Math.ceil(Object.values(layout.heroes).reduce((a, b) => a + b) / layout.columns)
  return (
    <div className="fitting" data-art={skin} data-still={still}>
      <small>{appearances[skin].title}</small>
      <strong>{appearances[skin].name}</strong>
      <div className="pedestal">
        {attacking ? (
          <span
            className="attack-demo"
            style={{
              backgroundImage: 'url(' + artworkSheets[skin] + ')',
              backgroundSize: layout.columns * 100 + '% ' + rows * 100 + '%',
              backgroundPosition:
                (100 * (n % layout.columns)) / (layout.columns - 1) +
                '% ' +
                (100 * Math.floor(n / layout.columns)) / (rows - 1) +
                '%',
            }}
          />
        ) : (
          <span className="hero-idle" style={{ backgroundPositionY: idleRow(skin) }} />
        )}
      </div>
      <button type="button" disabled={attacking} onClick={() => setStep(0)}>
        <Icon name="play" />
        試演攻擊
      </button>
    </div>
  )
}
export function Wardrobe() {
  const dialog = useRef<HTMLDialogElement>(null)
  const save = useGame((s) => s.save)
  const [skin, preview] = useState<Skin>('slayer')
  const [message, report] = useState('')
  const hero = ownerOf(skin)
  const variant = outfits[hero]
  const locked = save.wardrobe[variant] === 'locked'
  const purchase = skin === variant && locked
  const current = appearance(save) === skin
  const missing = purchase ? Math.max(0, skinPrice - save.gold) : 0
  const choose = (id: Skin) => {
    preview(id)
    report('')
  }
  return (
    <>
      <button
        type="button"
        className="wardrobe-open"
        aria-label="英雄造型"
        aria-haspopup="dialog"
        onClick={() => {
          choose(save.hero === 'archer' ? 'sylvan' : 'slayer')
          dialog.current?.showModal()
        }}
      >
        <Icon name="coin" />
        <span>{save.gold.toLocaleString()}</span> <b>英雄造型</b>
      </button>
      <dialog className="fitting-room" ref={dialog} aria-labelledby="wardrobe-title">
        <Frame className="wardrobe">
          <Showcase key={skin} skin={skin} still={save.options.reduced} />
          <div className="closet">
            <div className="purse">
              <h2 id="wardrobe-title">英雄造型</h2>
              <span>
                <Icon name="coin" /> {save.gold.toLocaleString()}
              </span>
            </div>
            <div className="wardrobe-tabs" role="group" aria-label="造型職業">
              {(['knight', 'archer'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={hero === key}
                  onClick={() => choose(outfits[key])}
                >
                  <Icon name={key === 'knight' ? 'shield' : 'target'} />
                  {key === 'knight' ? '騎士' : '弓箭手'}
                </button>
              ))}
            </div>
            {([hero, variant] as const).map((id) => (
              <button
                type="button"
                className="skin-row"
                key={id}
                aria-pressed={skin === id}
                aria-label={appearances[id].name}
                onClick={() => choose(id)}
              >
                <img src={portraits[id]} alt="" />
                {appearances[id].name}
                <span>
                  {id === variant && locked ? (
                    <>
                      <Icon name="coin" /> {skinPrice}
                    </>
                  ) : appearance(save, hero) === id ? (
                    <>
                      <Icon name="check" /> 已裝備
                    </>
                  ) : (
                    '已擁有'
                  )}
                </span>
              </button>
            ))}
            <div role="status" aria-live="polite">
              {message ||
                (missing
                  ? '還差 ' + missing + ' 金幣，冒險或休閒模式通關都能賺取。'
                  : purchase
                    ? '解鎖後可隨時免費換裝，戰力不變。'
                    : '只更換造型和動作，戰力不變。')}
            </div>
            <button
              type="button"
              className="primary"
              disabled={!!missing || current}
              onClick={() => {
                const error = wear(skin)
                report(error ?? (purchase ? '已解鎖並換上' : '已換上') + appearances[skin].name + '。')
              }}
            >
              {current ? '使用中' : purchase ? '解鎖並換上 · ' + skinPrice + ' 金幣' : '換上造型'}
            </button>
            <button type="button" className="close-closet" onClick={() => dialog.current?.close()}>
              返回選角
            </button>
          </div>
        </Frame>
      </dialog>
    </>
  )
}
