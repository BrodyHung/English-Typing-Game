export const heroIds = ['knight', 'archer', 'mage', 'dwarf'] as const
export type HeroId = (typeof heroIds)[number]

// All heroes share the same combat math. Only appearance and choreography vary.
export const heroes = {
  knight: { name: '銀甲騎士', title: 'Knight', skill: '聖劍斬擊', size: 0.518, color: 0xffc543 },
  archer: { name: '精靈弓手', title: 'Elf Archer', skill: '翠風穿雲箭', size: 0.494, color: 0x65ffc1 },
  mage: { name: '星辰法師', title: 'Star Mage', skill: '星隕術', size: 0.495, color: 0x8decff },
  dwarf: { name: '矮人戰士', title: 'Dwarf', skill: '裂地重錘', size: 0.411, color: 0xff9d45 },
} as const satisfies Record<
  HeroId,
  { name: string; title: string; skill: string; size: number; color: number }
>
export const appearances = {
  ...heroes,
  sylvan: {
    ...heroes.archer,
    name: '妖精弓手',
    title: 'High Elf Archer',
    skill: '森光流矢',
    color: 0xd2ff70,
  },
  slayer: {
    ...heroes.knight,
    name: '哥布林殺手',
    title: 'Goblin Slayer',
    skill: '赤瞳突刺',
    color: 0xff4734,
  },
}
export type HeroArt = keyof typeof appearances
export const outfits = { knight: 'slayer', archer: 'sylvan' } as const
export type DressedHero = keyof typeof outfits
export type Costume = (typeof outfits)[DressedHero]
export type Skin = DressedHero | Costume
export const skinPrice = 60
export const artIds = [...heroIds, ...Object.values(outfits)] as const
export const idleRow = (art: HeroArt) => (100 * artIds.indexOf(art)) / (artIds.length - 1) + '%'
export function ownerOf(skin: Skin): DressedHero {
  return skin === 'knight' || skin === 'slayer' ? 'knight' : 'archer'
}
