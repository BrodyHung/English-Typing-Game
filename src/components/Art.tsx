import type { ReactNode } from 'react'
import sylvan from '../assets/sylvan-portrait.png'
import slayer from '../assets/slayer-portrait.png'
import knight from '../assets/knight-portrait.png'
import archer from '../assets/archer-portrait.png'
import mage from '../assets/mage-portrait.png'
import dwarf from '../assets/dwarf-portrait.png'
import slime from '../assets/slime-portrait.png'
import goblin from '../assets/goblin-portrait.png'
import troll from '../assets/troll-portrait.png'

import elite from '../assets/elite-portrait.png'
import icons from '../assets/icons.json'

export const portraits = { sylvan, slayer, knight, archer, mage, dwarf, slime, goblin, elite, troll }
const glyphs = {
  gear: (
    <path
      fillRule="evenodd"
      d="M10 1h4v3l3 1 2-2 3 3-2 2 1 2h3v4h-3l-1 2 2 2-3 3-2-2-3 1v3h-4v-3l-3-1-2 2-3-3 2-2-1-2H0v-4h3l1-2-2-2 3-3 2 2 3-1zm0 7v1H9v1H8v4h1v1h1v1h4v-1h1v-1h1v-4h-1V9h-1V8z"
    />
  ),
  pause: <path d="M5 4h5v16H5zm9 0h5v16h-5z" />,
  music: (
    <path d="M7 5h5V4h5V3h4v14h-1v2h-2v1h-4v-1h-1v-4h2v-1h4V8h-4v1h-5v1H9v9H8v2H6v1H2v-1H1v-4h2v-1h4z" />
  ),
  muted: (
    <path d="M1 9h4V7h2V5h2V3h2v18H9v-2H7v-2H5v-2H1zm13 0 2-2 3 3 3-3 2 2-3 3 3 3-2 2-3-3-3 3-2-2 3-3z" />
  ),
  play: <path d="M6 3l15 9-15 9z" />,
  flag: <path d="M4 2h3v1h6v2h8v10h-8v-2H7v9H4z" />,
  lock: <path fillRule="evenodd" d="M8 2h8v2h2v6h3v12H3V10h3V4h2zm1 3v5h6V5zm2 9v5h2v-5z" />,
  keys: (
    <path
      fillRule="evenodd"
      d="M0 4h24v16H0zm3 3v2h3V7zm5 0v2h3V7zm5 0v2h3V7zm5 0v2h3V7zM3 11v2h3v-2zm5 0v2h3v-2zm5 0v2h3v-2zm5 0v2h3v-2zM6 15v2h12v-2z"
    />
  ),
  check: <path d="M2 12l3-3 5 5L20 4l3 3-13 13z" />,
  retry: <path d="M3 2l4 4 3-2h7l5 5v8l-5 5H8l-5-5 3-3 4 4h5l3-3v-4l-3-3h-4l-2 1 4 4H3z" />,
  save: <path fillRule="evenodd" d="M2 2h16l4 4v16H2zm5 1v6h10V3zm-1 11v7h12v-7z" />,
}
type Relic =
  | 'sword'
  | 'shield'
  | 'coin'
  | 'gem'
  | 'book'
  | 'quill'
  | 'bolt'
  | 'flame'
  | 'crown'
  | 'time'
  | 'target'
  | 'tree'
  | 'potion'
  | 'satchel'
  | 'scroll'
  | 'heart'
export type IconName = keyof typeof glyphs | Relic
export function Icon({ name }: { name: IconName }) {
  if (!(name in glyphs))
    return (
      <i
        aria-hidden="true"
        className="icon relic"
        style={{ backgroundPositionX: (100 * icons.indexOf(name)) / (icons.length - 1) + '%' }}
      />
    )
  return (
    <svg
      aria-hidden="true"
      className="icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      shapeRendering="crispEdges"
    >
      {glyphs[name as keyof typeof glyphs]}
    </svg>
  )
}

export function Crest() {
  return (
    <svg className="crest" aria-hidden="true" viewBox="0 0 168 70" shapeRendering="crispEdges">
      <defs>
        <g id="wing" fill="currentColor">
          <path d="M78 31H64L40 20l-18-2 9 7 9 2 22 8h16zM74 37H61l-24-8 7 7 14 4h16zM72 42H58l-9-2 7 6h14z" />
          <path d="M32 33H5l29 2zM47 42l-17-1 18 3zM22 28l-2 4-4 2 4 2 2 4 2-4 4-2-4-2z" />
        </g>
      </defs>
      <use href="#wing" />
      <use href="#wing" transform="translate(168) scale(-1 1)" />
      <path
        fill="#53331b"
        stroke="#edb957"
        strokeWidth="2"
        d="M84 3l6 11v21h10l3-4 3 8-13 4-6 4v11l3 4-6 6-6-6 3-4V47l-6-4-13-4 3-8 3 4h10V14z"
      />
      <path fill="#fff8dc" d="M84 4l-5 11v19l5 4z" />
      <path fill="#95cfd5" d="M84 4l5 11v19l-5 4z" />
      <path fill="#ffd675" d="M67 36h34l-12 6-5 5-5-5zM84 57l5 5-5 5-5-5z" />
      <path fill="#117570" stroke="#ffed9a" strokeWidth="1.5" d="M84 31l7 8-7 9-7-9z" />
      <path fill="#55ffe5" d="M84 34v10l-4-5z" />
    </svg>
  )
}
export function Brand({ mini = false }: { mini?: boolean }) {
  return (
    <div className={mini ? 'mini brand' : 'brand'}>
      {!mini && <Crest />}
      <h1>TYPEBOUND</h1>
      {!mini && (
        <>
          <div className="subtitle">Chronicles of the Keyboard</div>
          <div className="zh">鍵刃傳說</div>
        </>
      )}
    </div>
  )
}
export function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={'frame ' + className}>
      <i />
      <i />
      <i />
      <i />
      {children}
    </section>
  )
}
export function formatTime(ms: number) {
  return [Math.floor(ms / 60000), Math.floor(ms / 1000) % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
export function mistakes(errors: Record<string, number>) {
  return (
    Object.entries(errors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([k, n]) => (k === ' ' ? 'Space' : k === '\n' ? 'Enter' : k) + ' × ' + n)
      .join('　') || '無'
  )
}
