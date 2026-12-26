import Phaser from 'phaser'
import { useEffect, useRef, useState } from 'react'
import { Frame } from './components/Art'
import { artIds as heroIds, appearances as heroes, type HeroArt as HeroId } from './data/heroes'
import { createSpecial, loadSpecial, cutInMs } from './game/special'

// Inspect the actual Phaser layer without a game session or save data.
export function SpecialPreview() {
  const host = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const state = useRef({ actor: 'knight' as HeroId, ms: 515, playing: false, boosted: false })
  const [hero, pick] = useState<HeroId>('knight')
  const [playing, play] = useState(false)
  useEffect(() => {
    const track = slider.current!
    const current = state.current
    const width = 1366,
      height = 352
    class Showcase extends Phaser.Scene {
      private cards = new Map<HeroId, ReturnType<typeof createSpecial>>()
      private previous = ''
      preload() {
        for (const id of heroIds) loadSpecial(this, id)
      }
      create() {
        for (const id of heroIds) this.cards.set(id, createSpecial(this, id))
      }
      update(_time: number, delta: number) {
        if (current.playing) {
          current.ms += delta
          if (current.ms >= cutInMs) {
            current.ms = 515
            current.playing = false
            play(false)
          }
          track.value = String(current.ms)
        }
        const signature = current.actor + current.ms + current.boosted
        if (this.previous === signature) return
        this.previous = signature
        for (const [id, draw] of this.cards)
          draw(width, height, id === current.actor ? current.ms / cutInMs : 1, current.boosted)
      }
    }
    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: host.current!,
      width,
      height,
      pixelArt: true,
      roundPixels: true,
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false },
      scene: Showcase,
    })
    return () => game.destroy(true)
  }, [])
  function start(id: HeroId) {
    pick(id)
    Object.assign(state.current, { actor: id, ms: 0, playing: true })
    play(true)
  }
  return (
    <div id="specials">
      <Frame className="special-view">
        <div className="inspector-row">
          <h2>必殺技特寫</h2>
          <label>
            <input
              type="checkbox"
              onChange={(e) => {
                state.current.boosted = e.target.checked
              }}
            />{' '}
            強化必殺技
          </label>
        </div>
        <div
          className="cinema"
          ref={host}
          role="img"
          aria-label={heroes[hero].name + '的' + heroes[hero].skill}
        />
        <div className="playhead">
          <button
            onClick={() => {
              if (playing) {
                state.current.playing = false
                play(false)
              } else start(hero)
            }}
          >
            {playing ? '停止特寫' : '重播特寫'}
          </button>
          <input
            ref={slider}
            aria-label="特寫時間軸"
            type="range"
            min="0"
            max={cutInMs}
            defaultValue={515}
            onInput={(e) => {
              state.current.ms = Number(e.currentTarget.value)
              state.current.playing = false
              play(false)
            }}
          />
          <span>{(cutInMs / 1000).toFixed(2)} 秒</span>
        </div>
        <div className="moves">
          {heroIds.map((id) => (
            <button key={id} aria-pressed={hero === id} onClick={() => start(id)}>
              {id === 'slayer' || id === 'sylvan' ? heroes[id].name : heroes[id].skill}
            </button>
          ))}
        </div>
      </Frame>
    </div>
  )
}
