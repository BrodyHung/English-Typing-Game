import { memo, useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { ForestScene } from './ForestScene'
import type { Stage } from '../data/stages'
import type { HeroId, HeroArt } from '../data/heroes'

export const Scene = memo(function Scene({
  stage,
  hero,
  art,
}: {
  stage: Stage
  hero: HeroId
  art: HeroArt
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const parent = ref.current!
    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent,
      width: parent.clientWidth,
      height: parent.clientHeight,
      pixelArt: true,
      roundPixels: true,
      backgroundColor: '#103535',
      audio: { noAudio: true },
      scene: new ForestScene(stage, hero, art),
      banner: false,
      input: { keyboard: false, mouse: false, touch: false },
    })
    const observer = new ResizeObserver(() => {
      if (parent.clientWidth && parent.clientHeight)
        game.scale.resize(parent.clientWidth, parent.clientHeight)
    })
    observer.observe(parent)
    return () => {
      observer.disconnect()
      game.destroy(true)
    }
  }, [stage, hero, art])
  return <div className="scene" data-hero={hero} data-art={art} ref={ref} aria-hidden="true" />
})
