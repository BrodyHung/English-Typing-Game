import { useEffect, useRef } from 'react'
import { create } from 'zustand'
import trail from '../../music/exports/01-Sunlit-Trail.mp3'
import star from '../../music/exports/02-First-Star.mp3'
import { configure, useGame } from '../stores/game'
import { Icon } from './Art'

const tracks = {
  menu: { url: trail, title: '林間慢步' },
  battle: { url: star, title: '山丘上的第一顆星' },
}
const volume = 0.48
const usePlayback = create<{ retry?: () => void; unavailable: boolean }>(() => ({
  unavailable: false,
}))

// Retry a blocked play request in the original user gesture, without consuming it.
export function unlockMusic() {
  usePlayback.getState().retry?.()
}

export function Soundtrack() {
  const player = useRef<HTMLAudioElement>(null)
  const track = useGame((s) => (s.run ? 'battle' : 'menu'))
  const enabled = useGame((s) => s.save.options.music)
  useEffect(() => {
    const audio = player.current!
    let disposed = false
    let fade: number | undefined
    function play() {
      if (disposed || document.hidden || !enabled) return
      usePlayback.setState({ retry: undefined, unavailable: false })
      if (audio.error) audio.load()
      audio.volume = volume
      void audio.play().catch((error: unknown) => {
        if (disposed || document.hidden) return
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          usePlayback.setState({ retry: play })
        } else if (!(error instanceof DOMException && error.name === 'AbortError')) {
          usePlayback.setState({ unavailable: true })
        }
      })
    }
    function sync() {
      window.clearInterval(fade)
      if (document.hidden || !enabled) {
        audio.pause()
        return
      }
      if (audio.dataset.track !== track) {
        audio.dataset.track = track
        audio.src = tracks[track].url
      }
      play()
    }
    // Fade only the outgoing phrase. Leave the first piano attack intact.
    if (enabled && !audio.paused && audio.dataset.track !== track) {
      let steps = 10
      fade = window.setInterval(() => {
        steps--
        audio.volume = (volume * steps) / 10
        if (!steps) sync()
      }, 16)
    } else sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      disposed = true
      window.clearInterval(fade)
      document.removeEventListener('visibilitychange', sync)
      usePlayback.setState({ retry: undefined, unavailable: false })
    }
  }, [track, enabled])
  return <audio ref={player} loop preload="none" />
}

export function MusicButton({ compact = false }: { compact?: boolean }) {
  const enabled = useGame((s) => s.save.options.music)
  const { retry, unavailable } = usePlayback()
  const name = compact ? tracks.battle.title : tracks.menu.title
  const playing = enabled && !retry
  const label = playing ? '關閉音樂' : '播放音樂'
  return (
    <button
      type="button"
      className="music-toggle"
      aria-label={label}
      title={label + '《' + name + '》'}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => {
        if (retry) retry()
        else configure({ music: !enabled })
      }}
    >
      <Icon name={playing && !unavailable ? 'music' : 'muted'} />
      {!compact && (unavailable ? '音樂無法播放' : playing ? name : label)}
    </button>
  )
}
