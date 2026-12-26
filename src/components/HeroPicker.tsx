import { useRef } from 'react'
import { Wardrobe } from './Wardrobe'
import { appearance } from '../services/save'
import { appearances, heroIds, idleRow } from '../data/heroes'
import { selectHero, useGame } from '../stores/game'
import { Icon } from './Art'
import '../styles/heroes.css'

export function HeroPicker() {
  const save = useGame((s) => s.save)
  const {
    hero: active,
    options: { reduced },
  } = save
  const group = useRef<HTMLDivElement>(null)
  return (
    <section className="heroes">
      <header>
        <small>Heroes</small>
        <h2 id="heroes-title">選擇主角</h2>
      </header>
      <Wardrobe />
      <div
        className="roster"
        role="radiogroup"
        ref={group}
        aria-labelledby="heroes-title"
        data-still={reduced}
      >
        {heroIds.map((id, index) => {
          const art = appearance(save, id)
          const hero = appearances[art]
          const picked = active === id
          return (
            <button
              type="button"
              role="radio"
              aria-checked={picked}
              aria-label={hero.name}
              className="hero-choice"
              data-hero={id}
              data-art={art}
              key={id}
              tabIndex={picked ? 0 : -1}
              onClick={() => selectHero(id)}
              onKeyDown={(event) => {
                const delta = (
                  { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 } as Record<string, number>
                )[event.key]
                if (!delta) return
                event.preventDefault()
                const next = (index + delta + heroIds.length) % heroIds.length
                selectHero(heroIds[next])
                group.current?.querySelectorAll('button')[next].focus()
              }}
            >
              <span className="hero-key">{index + 1}</span>
              {picked && (
                <span className="hero-check">
                  <Icon name="check" />
                </span>
              )}
              <span className="hero-stage">
                <span
                  className="hero-idle"
                  style={{
                    backgroundPositionY: idleRow(art),
                  }}
                  aria-hidden="true"
                />
              </span>
              <span className="hero-label">
                {hero.name}
                <small>{hero.title}</small>
              </span>
            </button>
          )
        })}
      </div>
      <div className="hero-caption" aria-live="polite">
        <span>
          <kbd>1</kbd> – <kbd>4</kbd> 選角
        </span>
        <span>
          <Icon name="bolt" /> {appearances[appearance(save)].skill}
        </span>
      </div>
    </section>
  )
}
