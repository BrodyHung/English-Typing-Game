import { knightClips } from './knight.mjs'

// Landmarks measured on 800px proofs. Keep the plume, sword hand and weight
// over the supporting leg independent, with the planted sword pinned at rest.
function cut(sheet, box, scale, hip, wrist, blade, plume, planted = false) {
  const src = (n) => Math.round(n * 1.92)
  const marker = ([x, y], border) => ({ x: src(x), y: src(y), border: border.map(src) })
  const [x, y] = plume
  return {
    sheet: 'slayer-' + sheet,
    box: box.map(src),
    scale,
    x: src(hip[0]),
    y: src(hip[1]),
    grip: marker(wrist, blade),
    cloth: marker(plume, [x - 85, y - 28, x, y - 18, x, y + 6, x - 15, y + 13, x - 86, y + 38]),
    planted,
  }
}
const base = (...a) => cut('blue', ...a)
const action = (...a) => cut('motion', ...a)
export const slayer = {
  rest: base(
    [31, 5, 203, 251],
    0.358,
    [128, 121],
    [80, 138],
    [52, 130, 96, 140, 88, 167, 88, 251, 54, 251],
    [109, 32],
    true,
  ),
  wind: base(
    [277, 1, 467, 250],
    0.366,
    [390, 148],
    [352, 47],
    [281, 3, 465, 2, 464, 31, 369, 46, 342, 58, 336, 44],
    [374, 64],
  ),
  reach: base(
    [492, 60, 799, 251],
    0.366,
    [635, 165],
    [686, 136],
    [685, 125, 798, 125, 798, 148, 685, 146],
    [634, 85],
  ),
  guard: base(
    [37, 319, 221, 522],
    0.366,
    [140, 435],
    [85, 440],
    [64, 432, 82, 430, 96, 441, 116, 461, 170, 497, 170, 517, 114, 480, 91, 457, 72, 451],
    [145, 351],
  ),
  down: base(
    [275, 338, 467, 522],
    0.366,
    [378, 447],
    [403, 413],
    [397, 404, 419, 405, 417, 425, 411, 433, 411, 521, 398, 521, 398, 432, 390, 419],
    [384, 363],
    true,
  ),
  raise: base(
    [540, 250, 725, 522],
    0.37,
    [663, 404],
    [608, 300],
    [588, 294, 696, 250, 699, 268, 617, 303, 600, 309],
    [629, 318],
  ),
  draw: action(
    [5, 55, 241, 253],
    0.39,
    [157, 164],
    [89, 156],
    [74, 144, 98, 163, 29, 245, 5, 245, 6, 206],
    [149, 80],
  ),
  ready: action(
    [292, 12, 481, 253],
    0.391,
    [400, 146],
    [409, 114],
    [401, 101, 422, 91, 459, 16, 476, 14, 476, 54, 428, 105, 419, 126, 405, 126],
    [373, 44],
  ),
  swing: action(
    [551, 2, 797, 253],
    0.39,
    [663, 154],
    [695, 61],
    [686, 50, 780, 2, 795, 2, 795, 36, 703, 71],
    [631, 65],
  ),
  low: action(
    [5, 331, 284, 521],
    0.39,
    [134, 441],
    [194, 444],
    [185, 454, 196, 437, 284, 487, 283, 519, 243, 508],
    [146, 358],
  ),
  recoil: action(
    [286, 294, 488, 526],
    0.39,
    [404, 386],
    [341, 406],
    [318, 397, 354, 406, 360, 429, 395, 519, 375, 524, 341, 450, 313, 431],
    [345, 318],
  ),
  kneel: action(
    [576, 330, 759, 528],
    0.39,
    [661, 449],
    [661, 402],
    [653, 391, 679, 391, 680, 432, 674, 436, 674, 528, 660, 528, 660, 434, 647, 429],
    [678, 356],
    true,
  ),
}
for (let i = 0; i < 8; i++) {
  const x = Math.floor((i % 4) * 443.5),
    y = i < 4 ? 0 : 444
  slayer['step' + i] = {
    sheet: 'slayer-stride',
    box: [x + 6, y + 3, x + 437, y + 438],
    scale: 0.39,
    x: x + 245,
    y: y + 220,
  }
}
// Drive out of a compact shield guard. The short blade lands on the same
// three combat beats, then recovers through a low cut and a second thrust.
const p = (art, x = 0, y = 0, lean = 0, wrist = 0, cloth = 0) => ({ art, x, y, lean, wrist, cloth })
export const slayerClips = {
  ...knightClips,
  strike: [
    p('guard'),
    p('draw', -2, 1, -1, -4, -4),
    p('draw', -3, 3, -2, -7, -7),
    p('ready', 1, 2, 4, 6, 6),
    p('reach'),
    p('reach', 3, 1, 1, -1, 5),
    p('reach', 1, 2, 1, 4, 9),
    p('low'),
    p('guard', -1, 2, -2, -5),
    p('rest', 0, 1),
  ],
  heavy: [
    p('rest', 0, 2),
    p('guard'),
    p('guard', -3, 4, -3, -7, 6),
    p('ready', -2, 2, -2, -5, 4),
    p('wind', -3, 1, -4, -5, 5),
    p('swing'),
    p('reach', 2, 1, 1, 3, 8),
    p('low', 3, 1, 1, -3, 9),
    p('low', 2, 2, 1, -2, 6),
    p('low'),
    p('guard', 1, 3, 2, -3),
    p('guard', -1, 1, -2, 2, -4),
    p('ready'),
    p('rest'),
  ],
  ultimate: [
    p('guard'),
    p('guard', -2, 3, -1, 2, 6),
    p('ready', -1, 1),
    p('ready', -3, 0, -2, -7, -5),
    p('draw'),
    p('draw', -2, 2, -2, -4, 5),
    p('draw', -3, 4, -3, -6, 9),
    p('swing'),
    p('reach'),
    p('reach', 3, 0, 1, -2, 8),
    p('low', 2, 2, 1, -2, 7),
    p('low'),
    p('guard', -2, 3, -2, -5),
    p('ready', 1, 2, 3, 4),
    p('reach', 3, 2, 2, -3, -4),
    p('reach', 1, 2, 1, 2, 2),
    p('guard', 2, 2, 1),
    p('guard', 0, 1, 1, -2, 5),
    p('guard', -1, 0, -1, 0, -3),
    p('rest'),
  ],
  victory: [
    p('guard'),
    p('ready', 2, 3, 2, 5),
    p('ready', 1, 2, 0, 1),
    p('ready', 0, 0, -1, -4, 5),
    p('raise', 0, 1, -2, -4, 4),
    p('raise', 0, -2, -1, -2, 3),
    p('raise', 1, -3, 0, -1, 1),
    p('ready', 1, 1, 1, 3, -2),
    p('rest', 0, -2, -1, 0, 2),
    p('rest'),
  ],
}
