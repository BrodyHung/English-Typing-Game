import { sequence } from './poses.mjs'

// Landmarks measured in source pixels. Anchor the bow at the forward glove,
// the long hair at the shoulder, and the cloak behind the hip.
const mark = (x, y, border) => ({ x, y, border })
function pose(box, hip, hand, bow, hair, cape, extra, scale = 0.349) {
  return {
    sheet: 'sylvan',
    box,
    scale,
    x: hip[0],
    y: hip[1],
    grip: mark(...hand, bow),
    cloth: mark(...hair),
    cape: mark(...cape),
    omit: mark(0, 0, extra),
  }
}
export const sylvan = {
  rest: pose(
    [39, 6, 410, 490],
    [241, 247],
    [326, 235],
    [
      280, 8, 394, 8, 394, 435, 285, 435, 299, 310, 264, 284, 261, 266, 306, 269, 322, 250, 316, 225,
      298, 177,
    ],
    [175, 172, [89, 172, 170, 155, 195, 170, 144, 219, 97, 254]],
    [168, 211, [49, 166, 122, 234, 187, 186, 157, 243, 165, 307, 117, 442, 42, 445]],
    [103, 107, 166, 104, 163, 145, 150, 176, 109, 189],
    0.343,
  ),
  wind: pose(
    [493, 5, 966, 490],
    [729, 264],
    [866, 182],
    [772, 6, 955, 6, 957, 356, 808, 356, 792, 223, 835, 203, 841, 178, 813, 163, 768, 152],
    [643, 174, [541, 168, 639, 169, 664, 187, 573, 230, 536, 241]],
    [662, 211, [499, 221, 632, 206, 664, 194, 628, 254, 554, 424, 545, 442, 490, 439]],
    [552, 104, 623, 106, 619, 147, 603, 180, 575, 191, 552, 166],
  ),
  reach: pose(
    [1001, 5, 1468, 489],
    [1271, 263],
    [1413, 185],
    [1333, 6, 1461, 6, 1461, 365, 1346, 365, 1354, 201, 1398, 203, 1396, 177, 1341, 174],
    [1166, 172, [1018, 116, 1107, 141, 1164, 176, 1198, 193, 1145, 224, 1020, 271]],
    [1201, 212, [1008, 282, 1160, 222, 1190, 212, 1121, 360, 1080, 433, 1005, 430]],
    [1092, 111, 1151, 104, 1158, 148, 1136, 173, 1103, 157],
  ),
  guard: pose(
    [26, 579, 479, 1004],
    [258, 779],
    [288, 765],
    [
      94, 880, 97, 818, 219, 787, 243, 775, 284, 749, 284, 734, 343, 626, 395, 631, 395, 736, 281, 788,
      163, 887,
    ],
    [162, 701, [25, 675, 166, 682, 119, 738, 90, 778, 41, 825]],
    [147, 802, [27, 824, 146, 791, 167, 796, 92, 979, 25, 980]],
    [69, 735, 116, 722, 135, 745, 140, 795, 72, 804],
  ),
  down: pose(
    [493, 649, 967, 1007],
    [728, 879],
    [801, 936],
    [731, 932, 828, 904, 909, 844, 954, 849, 946, 932, 811, 961, 734, 956],
    [731, 750, [576, 700, 733, 746, 687, 796, 623, 831, 576, 842]],
    [655, 872, [498, 931, 634, 874, 656, 874, 608, 989, 498, 988]],
    [632, 686, 678, 664, 721, 716, 684, 742, 629, 744],
  ),
  raise: pose(
    [1041, 493, 1506, 1006],
    [1286, 748],
    [1355, 548],
    [1184, 491, 1497, 492, 1497, 705, 1371, 574, 1326, 555, 1190, 548],
    [1200, 700, [1050, 721, 1200, 691, 1164, 749, 1058, 809]],
    [1197, 761, [1047, 811, 1199, 729, 1163, 838, 1069, 978, 1044, 978]],
    [1115, 664, 1160, 642, 1172, 680, 1161, 703, 1110, 714],
  ),
}
// Anchor each filigree-thin bowstring to its moving wooden tips. The
// draw cel also uses the archer's rear hand to tension the string.
sylvan.rest.string = [
  [298, 34],
  [300, 412],
]
sylvan.wind.string = [
  [790, 32],
  [714, 168],
  [821, 331],
]
sylvan.reach.string = [
  [1350, 50],
  [1363, 334],
]
sylvan.guard.string = [
  [112, 859],
  [357, 658],
]
sylvan.down.string = [
  [738, 936],
  [918, 869],
]
sylvan.raise.string = [
  [1212, 516],
  [1471, 666],
]
// The stride master has eight individually drawn footfalls.
const walk = Array.from({ length: 8 }, (_, i) => {
  const x = Math.round((i % 4) * 443.5),
    y = i < 4 ? 0 : 444,
    art = 'step' + i
  sylvan[art] = {
    sheet: 'sylvan-stride',
    box: [x + 5, y + 4, x + 430, y + 440],
    string: [
      [x + 301, y + 26],
      [x + 316, y + 303],
    ],
    scale: 0.376,
    x: x + 221,
    y: y + 227,
  }
  return { art }
})
const draw = (x, y, lean, wrist, cloth) => ({ art: 'wind', x, y, lean, wrist, cloth })
const release = (x, y, lean, wrist, cloth) => ({ art: 'reach', x, y, lean, wrist, cloth })
const clips = sequence('archer')
// Keep contact at 30%, with a short rising draw and a deep backward follow-through.
export const sylvanClips = {
  ...clips,
  walk,
  strike: [
    draw(1, 5, 3, 4, 0),
    draw(-2, 2, -1, 2, 4),
    draw(-3, 0, -2, 0, 6),
    release(0, 0, 0, 0, 9),
    release(-3, -1, -2, -2, 12),
    release(-4, 0, -3, -1, 8),
    release(-2, 2, -1, 2, 5),
    ...clips.strike.slice(-3),
  ],
  heavy: [
    clips.idle[4],
    draw(1, 6, 3, 4, 0),
    draw(-1, 4, 1, 3, 3),
    draw(-3, 1, -2, 1, 6),
    draw(-4, 0, -3, 0, 7),
    ...clips.heavy.slice(5),
  ],
  ultimate: [
    clips.idle[1],
    clips.victory[4],
    draw(2, 6, 4, 3, -3),
    draw(0, 4, 2, 1, 2),
    draw(-2, 2, -1, 0, 5),
    draw(-4, 0, -3, -1, 7),
    ...clips.ultimate.slice(6),
  ],
}
