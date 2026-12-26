import Phaser from 'phaser'
import {
  layout,
  artworkSheets,
  frame,
  playerClips as player,
  enemyClips as enemy,
  type EnemyId,
} from './atlas'
import { forest, loadForest } from './landscape'
import { thrust, sweep, sigil, flare, clubImpact } from './impact'
import { heroes, appearances, type HeroArt, type HeroId } from '../data/heroes'
import { missile, hammer, arrivalTime } from './heroEffects'
import { cues, revealImpact, useGame } from '../stores/game'
import { createSpecial, loadSpecial, cutInMs, specialMs } from './special'
import type { Stage } from '../data/stages'
import type { Action, Cue } from './combat'
import { balance } from '../data/balance'

const durations: Record<Action, number> = {
  walk: 640,
  strike: 345,
  heavy: 405,
  skill: 440,
  ultimate: specialMs,
  enemy: 370,
  prepare: balance.prepareMs,
  block: 245,
  victory: 1500,
  death: 1500,
}
type Actor = Phaser.GameObjects.Sprite
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (x: number) => 1 - Math.pow(1 - Phaser.Math.Clamp(x, 0, 1), 3)
const opts = () => useGame.getState().save.options
const reduced = () => opts().reduced

export class ForestScene extends Phaser.Scene {
  private hero!: Actor
  private special!: ReturnType<typeof createSpecial>
  private foe!: Actor
  private landscape!: ReturnType<typeof forest>
  private get monster(): EnemyId {
    return this.stage.elite ? 'elite' : this.stage.kind
  }
  private charge = 0
  private floor!: Phaser.GameObjects.Graphics
  private air!: Phaser.GameObjects.Graphics
  private effects!: Phaser.GameObjects.Graphics
  private stage: Stage
  private timeMs = 0
  private active?: Cue
  private age = 0
  private hit = false
  private duration = 1
  private winding = false
  private hold = 0
  private sparks: {
    x: number
    y: number
    vx: number
    vy: number
    age: number
    max: number
    color: number
    size: number
  }[] = []
  constructor(
    stage: Stage,
    private readonly heroId: HeroId,
    private readonly art: HeroArt,
  ) {
    super('forest')
    this.stage = stage
  }
  preload() {
    loadForest(this)
    loadSpecial(this, this.art)
    for (const name of [this.heroId, this.monster]) {
      const { width, height } = name === this.heroId ? layout.player : layout.monster
      this.load.spritesheet(name, artworkSheets[name === this.heroId ? this.art : name], {
        frameWidth: width,
        frameHeight: height,
      })
    }
  }
  create() {
    this.landscape = forest(this, this.stage.id)
    this.floor = this.add.graphics().setDepth(-1)
    this.air = this.add.graphics().setDepth(-2)
    this.hero = this.add
      .sprite(0, 0, this.heroId)
      .setOrigin(layout.player.center / layout.player.width, layout.player.floor / layout.player.height)
      .setDepth(2)
    this.foe = this.add
      .sprite(0, 0, this.monster)
      .setOrigin(
        layout.monster.center / layout.monster.width,
        layout.monster.floor / layout.monster.height,
      )
      .setDepth(1)
    this.effects = this.add.graphics().setDepth(4)
    this.special = createSpecial(this, this.art)
  }
  private burst(x: number, y: number, color: number, count: number, rise = false) {
    for (let i = 0; i < (reduced() ? 3 : count); i++) {
      const angle = Math.random() * Math.PI * 2,
        speed = 55 + Math.random() * 240
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed * (rise ? 0.2 : 1),
        vy: rise ? -speed : Math.sin(angle) * speed - 70,
        color: i % 4 ? color : 0xfff9df,
        age: 0,
        max: rise ? 740 : 220 + Math.random() * 270,
        size: 2 + Math.random() * 4,
      })
    }
  }
  private label(x: number, y: number, title: string, color: string, size: number) {
    const text = this.add
      .text(x, y, title, {
        fontFamily: 'Georgia, serif',
        fontSize: Math.round(size) + 'px',
        fontStyle: 'bold',
        color,
        stroke: '#101423',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(8)
    this.tweens.add({
      targets: text,
      y: y - size * 1.4,
      alpha: 0,
      duration: 840,
      ease: 'Quad.out',
      onComplete: () => text.destroy(),
    })
  }
  private atmosphere(w: number, h: number, dt: number) {
    const time = this.timeMs / 1000
    const g = this.air.clear(),
      f = this.effects.clear()
    this.landscape(w, h, time, reduced())
    const offset = reduced() ? 0 : Math.max(0, 1 - time) ** 2
    if (!reduced()) {
      for (let i = 0; i < 4; i++) {
        const x = w * (0.415 + i * 0.037) + Math.sin(time * 0.3 + i) * 7
        g.fillStyle(0xfff8bb, 0.032 + 0.014 * Math.sin(time + i)).fillTriangle(
          x,
          0,
          x + h * 0.62,
          h * 0.8,
          x + w * 0.045,
          0,
        )
      }
      for (let i = 0; i < 48; i++) {
        const leaf = i % 7 === 0
        const x = (i * 137.09 + time * (leaf ? 45 : 5) + Math.sin(time + i * 3) * 16) % w
        const y = leaf
          ? (i * 177 + time * 30 + 10 * Math.sin(i + time * 2)) % (h * 0.84)
          : h * (0.15 + 0.6 * ((i * 3.711) % 1)) + 12 * Math.sin(time + i)
        const glow = 0.6 + 0.38 * Math.sin(time * 2 + i * 17)
        if (leaf) {
          g.fillStyle(i % 2 ? 0x92ca37 : 0xe5af3f, 0.92)
            .fillRect(x, y, 7, 3)
            .fillRect(x + 3, y - 2, 5, 3)
        } else {
          g.fillStyle(0xfcf15c, 0.16 * glow)
            .fillCircle(x, y, 6)
            .fillStyle(0xffffac, glow)
            .fillRect(x - 1, y - 1, 3, 3)
        }
      }
      for (let i = 1; i <= 48; i++) {
        const x = ((i * 1.618) % 1) * w - offset * w * 0.04,
          y = h * 0.806 + (i % 3),
          sway = Math.sin(time * 1.7 + i) * 3
        f.fillStyle(i % 2 ? 0x6e9926 : 0xbece49, 0.86).fillTriangle(
          x,
          y,
          x + 3,
          y,
          x + 3 + sway,
          y - 3 - (i % 10),
        )
      }
    }
    this.sparks = this.sparks.filter((s) => {
      s.age += dt
      s.x += (s.vx * dt) / 1000
      s.y += (s.vy * dt) / 1000
      s.vy += dt * 0.48
      f.fillStyle(s.color, 1 - s.age / s.max).fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size)
      return s.age < s.max
    })
  }
  private begin(cue: Cue, w: number, h: number) {
    const action = cue.action
    if (action === 'prepare') {
      this.charge = 0
      this.winding = true
      if (!this.active) this.begin({ action: 'block' }, w, h)
      return
    }
    if (action === 'enemy') this.winding = false
    this.active = cue
    this.age = 0
    this.hit = false
    if (action === 'ultimate') this.duration = reduced() ? 355 : durations.ultimate
    else {
      const extra = this.heroId !== 'knight' && cue.damage && action !== 'enemy' ? 120 : 0
      this.duration = (durations[action] + extra) * (reduced() ? 0.58 : cues.length > 1 ? 0.68 : 1)
    }
    if (action === 'victory' || action === 'death') {
      this.winding = false
      this.duration = reduced() ? 595 : 1350
      const won = action === 'victory'
      this.burst(w * (won ? 0.75 : 0.25), h * 0.65, won ? 0xd1f367 : 0xff7260, 50)
      if (won) {
        this.burst(w * 0.25, h * 0.76, 0x62ffbd, 28, true)
        this.label(
          w * (this.heroId === 'knight' ? 0.4 : 0.25),
          h * 0.37,
          cue.level ? 'LEVEL UP!' : '+' + this.stage.xp + ' XP',
          '#ffe289',
          h * 0.081,
        )
      }
    }
    if (cue.milestone && !reduced()) {
      for (const side of [-1, 1])
        this.burst(
          w * 0.5 + side * h * 0.29,
          h * 0.21,
          action === 'ultimate' ? appearances[this.art].color : 0xffca44,
          6,
          true,
        )
    }
  }
  private impact(cue: Cue, x: number, y: number, h: number) {
    const enemy = cue.action === 'enemy'
    const superHit = cue.action === 'ultimate'
    if (superHit) revealImpact(cue)
    const critical = superHit || cue.action === 'heavy' || cue.action === 'skill'
    this.hit = true
    this.hold = reduced() ? 0 : superHit ? 48 : 22
    this.label(
      x + (enemy ? -1 : 1) * Math.min(h * (this.stage.boss ? 0.34 : 0.22), this.scale.width * 0.13),
      y - h * 0.135,
      (cue.counter ? '反擊 ' : critical ? '✦ ' : '') + '−' + cue.damage,
      enemy ? '#ff8670' : critical ? '#ffdc60' : '#fffbe1',
      h * (critical ? 0.117 : 0.09),
    )
    this.burst(x, y, enemy ? 0xf95138 : appearances[this.art].color, critical ? 31 : 14)
    if (opts().shake && !reduced())
      this.cameras.main.shake(critical ? 110 : 65, superHit ? 0.009 : 0.003)
  }
  update(_time: number, delta: number) {
    const { page, run } = useGame.getState()
    if (!run) return
    if (page === 'pause' || page === 'options') {
      this.tweens.pauseAll()
      return
    }
    this.tweens.resumeAll()
    const dt = Math.min(55, delta),
      w = this.scale.width,
      h = this.scale.height
    this.timeMs += dt
    this.atmosphere(w, h, dt)
    this.floor.clear()
    this.hold = Math.max(0, this.hold - dt)
    // Let counters and specials interrupt routine swings, but keep a cast through contact.
    const priority = cues[0]?.action === 'ultimate' || cues[0]?.action === 'enemy'
    const casting = this.active?.action === 'ultimate' && !this.hit
    if (
      (page === 'ending' && cues.length > 1) ||
      (priority && !casting && (this.active?.action !== 'enemy' || this.hit))
    ) {
      this.active = undefined
      this.hold = 0
    }
    if (!this.hold) this.age += dt
    if (
      this.age >= this.duration &&
      this.active?.action !== 'victory' &&
      this.active?.action !== 'death'
    )
      this.active = undefined
    if (cues[0]?.action === 'prepare') this.begin(cues.shift()!, w, h)
    if (!this.active && cues.length) this.begin(cues.shift()!, w, h)
    const cue = this.active,
      a = cue?.action
    const progress = Math.min(1, this.age / this.duration)
    const closeUp = a === 'ultimate' && !reduced()
    const windupProgress = closeUp ? Math.min(this.age / cutInMs, 1) : 1
    this.special(w, h, windupProgress, !!cue?.milestone && cue.milestone % balance.empoweredEvery === 0)
    // Match the cut to the wind-up on frame 5. Damage and input are already resolved.
    const t = closeUp
      ? 0.22 * windupProgress + (0.78 * Math.max(0, this.age - cutInMs)) / (specialMs - cutInMs)
      : progress
    const swing = this.timeMs * 0.004
    const base = h * 0.81,
      lx = w * 0.25
    const boss = this.stage.boss,
      slime = this.stage.kind === 'slime'
    const combo = run.entry.stats.combo
    const hero = this.hero,
      foe = this.foe
    const heroHeight = { knight: 160, mage: 150, archer: 158, dwarf: 128 }[this.heroId]
    const pixelScale = (h * heroes[this.heroId].size) / heroHeight
    const enemyScale = (layout.standing[this.monster] * pixelScale) / h
    const idle = reduced() ? 0 : (this.timeMs % 1280) / 1280
    if (this.winding) this.charge += dt
    // Step out from under the boss health bar before the overhead club lift.
    const advance = boss && !reduced() ? w * 0.207 : 0
    const rx =
      w * 0.75 - advance * (this.winding ? ease(this.charge / 485) : a === 'enemy' && t < 0.54 ? 1 : 0)
    // With the approach disabled, keep the club at shoulder level below the HUD.
    const lowGuard = boss && reduced()
    const windup = lowGuard ? Math.min(0.65, this.charge / 740) : this.charge / 740
    hero.setPosition(lx, base).setScale(pixelScale).setFrame(frame(player.idle, idle)).setAlpha(1)
    foe
      .setPosition(rx, base)
      .setScale(pixelScale)
      .setFrame(this.winding ? frame(enemy.prepare, windup) : frame(enemy.idle, idle))
      .setAlpha(1)
    if (a === 'walk') {
      hero.setFrame(frame(player.walk, t))
      if (!reduced()) {
        hero.x -= h * 0.32 * (1 - t)
        if (boss) foe.x += w * 0.28 * (1 - ease(t))
      }
    } else if (a === 'victory') {
      hero.setFrame(frame(player.victory, t * 1.95))
      foe.setFrame(frame(enemy.death, t * 2.5)).setAlpha(1 - Phaser.Math.Clamp((t - 0.34) * 5, 0, 1))
      if (t < 0.45 && !reduced() && Math.random() < 0.45)
        this.burst(hero.x + (Math.random() - 0.5) * h * 0.25, base, 0xffd547, 2, true)
    } else if (a === 'death') {
      hero.setFrame(frame(player.death, t * 2))
    } else if (a === 'block') {
      hero.setFrame(frame(player.block, t))
    } else if (cue) {
      const hostile = a === 'enemy',
        magic = a === 'skill' || a === 'ultimate',
        ultimate = a === 'ultimate'
      const attacker = hostile ? foe : hero,
        defender = hostile ? hero : foe
      const dir = hostile ? -1 : 1,
        start = hostile ? rx : lx,
        target = hostile ? lx : rx
      const shooting = !hostile && (this.heroId === 'archer' || this.heroId === 'mage')
      const slamming = !hostile && this.heroId === 'dwarf'
      const stabbing = !hostile && this.art === 'slayer'
      const distance = hostile
        ? slime
          ? 0.185
          : boss
            ? 0.465
            : 0.526
        : slamming
          ? 0.316
          : stabbing
            ? 0.35
            : 0.333
      const reach = target - dir * h * distance
      const recoverAt = slamming ? 0.66 : 0.54
      const dash =
        t < 0.18
          ? -Math.sin((t / 0.18) * Math.PI) * 0.036
          : t < recoverAt
            ? ease((t - 0.18) / 0.28)
            : 1 - ease((t - recoverAt) / (1 - recoverAt))
      const hitTime = shooting ? arrivalTime : a === 'heavy' ? 0.445 : 0.407
      const enhanced = ultimate || combo >= 50 || magic
      const targetY =
        base -
        h *
          (shooting
            ? enemyScale * 0.4
            : slamming || (hostile && boss)
              ? 0.11
              : hostile
                ? 0.185
                : slime
                  ? 0.17
                  : 0.23)
      if (hostile) foe.setFrame(frame(enemy.strike, lowGuard ? Math.max(t, 0.2) : t))
      else
        hero.setFrame(
          frame(ultimate ? player.ultimate : a === 'heavy' || magic ? player.heavy : player.strike, t),
        )
      const color = hostile
        ? slime
          ? 0xc9ef37
          : boss
            ? 0xffb24d
            : 0xff7332
        : magic && !ultimate
          ? 0x52ebff
          : appearances[this.art].color
      if (ultimate && !reduced()) {
        sigil(
          this.floor,
          shooting ? lx : mix(start, reach, dash),
          base,
          h,
          t * 4,
          color,
          Math.sin(t * Math.PI),
        )
        sigil(this.floor, target, base, h, -t * 3, 0xffda76, Math.sin(t * Math.PI))
      }
      if (shooting) {
        hero.x = lx - h * 0.022 * Math.sin(Math.PI * t)
        missile(
          this.effects,
          this.art === 'sylvan' ? 'sylvan' : this.heroId,
          t,
          hero.x,
          hero.y,
          target,
          targetY,
          h,
          enhanced,
          reduced(),
        )
      } else {
        attacker.x = mix(start, reach, dash)
        if (hostile && t < hitTime) hero.setFrame(frame(player.block, t / hitTime))
        if (slamming) {
          if (t < 0.42 && !reduced()) hero.y -= h * 0.071 * Math.sin((Math.PI * t) / 0.42)
          hammer(this.effects, t, target, base, h, enhanced, reduced())
        } else {
          if (((hostile && slime) || (magic && !stabbing)) && !reduced())
            attacker.y -= Math.sin(Math.min(t / 0.52, 1) * Math.PI) * h * (ultimate ? 0.14 : 0.102)
          if (hostile && boss) clubImpact(this.effects, target + h * 0.095, base, h, t, reduced())
          else if (stabbing)
            thrust(this.effects, target, base - h * 0.241, h, t, color, enhanced, reduced())
          else if (!hostile || !slime)
            sweep(
              this.effects,
              target - dir * h * 0.12,
              base - h * 0.177,
              h,
              t,
              dir,
              color,
              enhanced,
              reduced(),
            )
        }
      }
      if (t >= hitTime && !this.hit) this.impact(cue, target, targetY, h)
      if (this.hit) {
        const u = (t - hitTime) / (1 - hitTime)
        if (opts().flash && !reduced()) flare(this.effects, target, targetY, h, u * 1.8, color)
        defender.setFrame(frame(hostile ? player.hit : enemy.hit, u))
        if (!reduced()) defender.x += dir * h * 0.047 * Math.sin(u * Math.PI)
      }
    }
    if (boss && !reduced() && foe.alpha > 0 && a !== 'ultimate') {
      sigil(this.floor, foe.x, base, h * 1.28, swing * 0.23, 0xed93ff, 0.82)
      this.air
        .fillStyle(0xce4eff, 0.12)
        .fillCircle(foe.x, base - h * 0.23, h * (0.28 + 0.02 * Math.sin(swing)))
      if (Math.random() < 0.24)
        this.burst(foe.x + (Math.random() - 0.5) * h * 0.57, base, 0xdc72f5, 1, true)
    }
    if (this.winding && a !== 'victory') {
      const marker = rx - h * enemyScale * (boss ? 0.91 : 0.72)

      this.effects
        .fillStyle(0xff582d, 0.85)
        .fillTriangle(marker - 8, base - h * 0.52, marker + 8, base - h * 0.52, marker, base - h * 0.47)
    }
    if (combo >= 20 && !reduced() && !a) {
      const [dx, dy] = {
        sylvan: [0.142, 0.207],
        slayer: [-0.054, 0.218],
        knight: [-0.106, 0.204],
        archer: [0.15, 0.252],
        mage: [0.082, 0.457],
        dwarf: [0.14, 0.062],
      }[this.art]
      const x = hero.x + h * dx,
        y = hero.y - h * dy
      this.effects
        .fillStyle(combo >= 100 ? 0x4ffbff : appearances[this.art].color, 0.29)
        .fillCircle(x, y, 9 + Math.sin(swing * 3) * 4)
      if (Math.random() < 0.13) this.burst(x, y, 0xffee90, 1, true)
    }
    this.floor.fillStyle(0x041720, 0.49).fillEllipse(hero.x, base, h * 0.32, h * 0.038)
    if (foe.alpha > 0.1)
      this.floor.fillEllipse(foe.x, base, h * enemyScale * (slime ? 1.19 : 0.93), h * 0.04)
  }
}
