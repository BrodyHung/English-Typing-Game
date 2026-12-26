import { createRoot } from 'react-dom/client'
import '@fontsource/cinzel/latin-800.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/noto-serif-tc/chinese-traditional-700.css'
import './styles/base.css'
import './styles/battle.css'
import { Menu } from './screens/Menu'
import { Battle } from './screens/Battle'
import { Soundtrack, unlockMusic } from './components/Music'
import { readKey } from './typing/input'
import { leave, page, pause, resume, selectHero, start, typeKey, useGame } from './stores/game'
import { heroIds } from './data/heroes'
import { stages } from './data/stages'

window.addEventListener('click', (e) => {
  if (!(e.target instanceof Element && e.target.closest('.music-toggle'))) unlockMusic()
})
window.addEventListener('keydown', (e) => {
  const { page: screen, run } = useGame.getState()
  if (screen === 'battle') {
    const key = readKey(e)
    if (key) {
      typeKey(key)
      unlockMusic()
    }
    return
  }
  if (screen === 'practice' && document.querySelector('dialog[open]')) return
  if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return
  if (
    (e.key === 'Enter' || e.key === ' ') &&
    e.target instanceof Element &&
    e.target.closest('.music-toggle')
  )
    return
  if (!e.repeat) unlockMusic()
  if (screen === 'home') {
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.main-menu nav button'))
    const index = buttons.findIndex((button) => button.classList.contains('selected'))
    if (index < 0) return
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const step = e.key === 'ArrowUp' ? -1 : 1
      buttons[(index + step + buttons.length) % buttons.length].focus()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) buttons[index].click()
    }
    return
  }
  if (e.repeat) return
  if (
    screen === 'practice' &&
    /^[1-4]$/.test(e.key) &&
    !(e.target instanceof HTMLElement && e.target.closest('textarea,input,select,[contenteditable]'))
  ) {
    e.preventDefault()
    const id = heroIds[Number(e.key) - 1]
    selectHero(id)
    if (e.target instanceof HTMLElement && e.target.closest('.roster')) {
      document.querySelector<HTMLButtonElement>('.hero-choice[data-hero=' + id + ']')?.focus()
    }
    return
  }
  if (e.key === 'Escape') {
    if (screen === 'pause') resume()
    else if (screen === 'options') page('pause')
    else if (screen === 'stages') page('practice')
    else if (screen !== 'ending') leave()
  }
  if (e.key === 'Enter' && e.target === document.body) {
    if (screen === 'pause') resume()
    else if (screen === 'defeat' && run) start(run.stage.id)
    else if (screen === 'victory' && run) {
      if (run.stage.id === stages.length) leave('practice')
      else start(run.stage.id + 1, true)
    }
  }
})
window.addEventListener('paste', (e) => {
  if (useGame.getState().page === 'battle') e.preventDefault()
})
window.addEventListener('blur', () => pause())
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})

function App() {
  const runId = useGame((s) => s.run?.id)
  return (
    <>
      <Soundtrack />
      {runId ? <Battle key={runId} /> : <Menu />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
