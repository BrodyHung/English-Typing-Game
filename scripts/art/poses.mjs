// All marks are in 900 × 600 design space, measured from the top left of
// the six-pose masters in art/. Each pose has its own hips, grip and cloth.
const mark = (x, y, ...border) => ({ x, y, border })
const pose = (x, y, grip, cloth) => ({ x, y, grip, cloth })
export const models = {
  archer: {
    scale: 0.59,
    stride: 20,
    near: mark(147, 184, 126, 191, 152, 176, 157, 198, 141, 231, 135, 281, 95, 281, 96, 260, 111, 217),
    far: mark(169, 197, 155, 207, 180, 206, 181, 246, 203, 270, 200, 282, 144, 282, 147, 236),
    rest: pose(
      147,
      155,
      mark(
        187,
        148,
        163,
        0,
        235,
        0,
        237,
        269,
        176,
        248,
        182,
        218,
        184,
        183,
        174,
        169,
        162,
        145,
        171,
        128,
        186,
        119,
      ),
      mark(102, 110, 49, 117, 105, 94, 118, 111, 85, 189, 48, 177),
    ),
    wind: pose(
      433,
      153,
      mark(489, 111, 463, 0, 559, 0, 559, 209, 477, 209, 463, 166, 478, 120, 478, 98, 455, 87),
    ),
    reach: pose(
      744,
      155,
      mark(800, 113, 774, 0, 860, 0, 860, 209, 793, 214, 776, 195, 786, 125, 785, 94, 780, 85),
      mark(684, 117, 620, 102, 664, 110, 697, 117, 651, 176, 608, 163),
    ),
    guard: pose(
      153,
      454,
      mark(
        148,
        457,
        159,
        432,
        213,
        364,
        249,
        369,
        201,
        454,
        171,
        463,
        130,
        477,
        50,
        529,
        34,
        493,
        91,
        477,
        125,
        448,
      ),
    ),
    down: pose(469, 536, mark(477, 538, 456, 532, 555, 486, 574, 518, 483, 545, 459, 554)),
    raise: pose(749, 439, mark(783, 341, 700, 284, 852, 285, 866, 415, 821, 386, 774, 356, 760, 332)),
  },
  mage: {
    scale: 0.62,
    stride: 15,
    near: mark(134, 234, 113, 243, 145, 234, 152, 271, 113, 271),
    far: mark(170, 234, 155, 241, 176, 230, 199, 260, 190, 271, 150, 271),
    rest: pose(
      157,
      147,
      mark(198, 117, 181, 1, 232, 5, 233, 269, 190, 269, 190, 140, 187, 130, 190, 86),
      mark(125, 110, 59, 87, 101, 86, 144, 96, 126, 126, 85, 165, 66, 139),
    ),
    wind: pose(
      436,
      158,
      mark(493, 112, 462, 134, 487, 94, 508, 9, 569, 4, 572, 104, 477, 147, 451, 171, 446, 164),
    ),
    reach: pose(
      732,
      175,
      mark(
        769,
        151,
        723,
        164,
        762,
        145,
        786,
        142,
        827,
        93,
        826,
        70,
        899,
        68,
        898,
        150,
        776,
        166,
        735,
        175,
      ),
      mark(707, 119, 611, 89, 672, 101, 712, 97, 707, 133, 690, 158, 614, 163),
    ),
    guard: pose(
      139,
      465,
      mark(111, 423, 23, 346, 90, 353, 117, 415, 156, 449, 148, 463, 104, 440, 24, 418),
    ),
    down: pose(408, 502, mark(477, 541, 462, 536, 497, 536, 555, 500, 589, 553, 551, 573, 466, 565)),
    raise: pose(
      742,
      455,
      mark(779, 373, 764, 361, 773, 286, 850, 282, 835, 349, 785, 395, 766, 390),
      mark(693, 405, 629, 400, 699, 381, 723, 402, 703, 430, 671, 465, 627, 455),
    ),
  },
  dwarf: {
    scale: 0.59,
    stride: 19,
    near: mark(111, 209, 81, 215, 115, 207, 133, 213, 122, 281, 64, 281, 76, 240),
    far: mark(160, 224, 141, 246, 179, 224, 179, 280, 131, 280),
    rest: pose(
      134,
      177,
      mark(
        199,
        151,
        174,
        137,
        206,
        112,
        263,
        189,
        266,
        282,
        178,
        282,
        176,
        221,
        200,
        207,
        194,
        175,
        181,
        163,
      ),
      mark(91, 192, 39, 208, 66, 190, 94, 181, 76, 270, 38, 255),
    ),
    wind: pose(
      441,
      185,
      mark(438, 79, 309, 1, 418, 0, 527, 64, 521, 108, 470, 104, 416, 84, 389, 108, 314, 106),
    ),
    reach: pose(
      692,
      205,
      mark(
        753,
        208,
        715,
        205,
        735,
        190,
        773,
        205,
        788,
        184,
        888,
        174,
        893,
        283,
        794,
        281,
        805,
        236,
        748,
        229,
        726,
        224,
      ),
      mark(661, 175, 589, 159, 643, 143, 663, 171, 610, 222, 581, 209),
    ),
    guard: pose(
      137,
      497,
      mark(184, 451, 166, 429, 186, 382, 224, 385, 246, 582, 166, 582, 164, 516, 183, 493, 182, 470),
    ),
    down: pose(402, 530, mark(462, 558, 441, 549, 486, 536, 499, 491, 561, 495, 567, 583, 467, 578)),
    raise: pose(726, 485, mark(755, 388, 734, 342, 772, 286, 825, 319, 838, 397, 777, 412, 741, 405)),
  },
}

// Drawn silhouette, shift at the belt, knee bend, shoulder lean, wrist angle, trailing fabric.
const key = (art, x = 0, y = 0, lean = 0, wrist = 0, cloth = 0) => ({ art, x, y, lean, wrist, cloth })
const rest = (...v) => key('rest', ...v)
const guard = (...v) => key('guard', ...v)
const down = (...v) => key('down', ...v)
const raise = (...v) => key('raise', ...v)
const wind = (...v) => key('wind', ...v)
const reach = (...v) => key('reach', ...v)
const cycles = {
  idle: [
    rest(),
    rest(0, -1, 0, -1, 1),
    rest(0, -2, -0.6, -2, 3),
    rest(0, -3, -0.7, -2, 4),
    rest(0, -2, -0.6, -1, 2),
    rest(1, -1, 0, 0, 1),
    rest(1, 0, 0.6, 1, -1),
    rest(0, 1, 0.3, 1, -2),
  ],
  walk: [
    rest(0, 0, 2, 3, 5),
    rest(1, 4, 3, 1, 8),
    rest(2, 1, 4, -2, 10),
    rest(1, -2, 3, -5, 8),
    rest(0, 0, 2, -6, 5),
    rest(-1, 4, 3, -3, 4),
    rest(-2, 1, 4, 0, 5),
    rest(-1, -2, 3, 2, 7),
  ],
  block: [rest(-1, 4, -1, 3), guard(-3, 2, -3), guard(-5, 5, -4, 2), guard(-2, 3, -2, 1)],
  hit: [
    guard(-4, 4, -4),
    guard(-8, 6, -7, 1),
    rest(-6, 3, -7, -4, -6),
    rest(-5, 1, -5, -3, -3),
    rest(-3, 3, -2, -1),
    rest(-1, 2, 1, 1),
  ],
  death: [
    rest(-3, 1, -3),
    rest(-6, 2, -5, 1),
    guard(-5, 5, -3),
    guard(-3, 9, 0),
    guard(-2, 13, 4),
    guard(0, 16, 6),
    down(1, -9, -5),
    down(2, -5, -3),
    down(2, -1, 1),
    down(1, 2, 2),
    down(0, -1, 1),
    down(),
  ],
  victory: [
    rest(0, 2, 2, 3),
    rest(-1, 6, 4, 6),
    rest(-2, 2, -1, 1),
    raise(-2, 3, -3, -6, 5),
    raise(-1, -1, -2, -4, 7),
    raise(0, -3, -1, -2, 6),
    raise(1, -2, 1, 2, 3),
    raise(1, 1, 1, 3, 0),
    raise(0, 1, 0, 1, -1),
    raise(),
  ],
}
// The release precedes a melee impact by the projectile's travel time.
function attack(n, ranged) {
  const backswing =
    n === 10
      ? [rest(-1, 2, 0, 2), wind(-2, 4, -2, -6), wind(-3, 1, -4, -9), wind(0, 0, 1, 2)]
      : n === 14
        ? [
            rest(-1, 2, 1),
            guard(-3, 4),
            wind(-2, 6, -1, -3),
            wind(-5, 3, -4, -8),
            wind(-5, 1, -5, -10),
            wind(0, 0, 2, 4),
          ]
        : [
            rest(0, 3, 1, 3),
            guard(-2, 6),
            guard(-4, 9, -3),
            raise(-3, 3, -3, -5),
            raise(-2, 0, -1, -1),
            wind(-4, 4, -3, -4),
            wind(-5, 1, -4, -9),
            wind(1, 0, 3, 5),
          ]
  const impact = [reach(0, 0, 0, 0, 8), reach(4, 3, 2, 1, 11), reach(3, 4, 2, 2, 7)]
  if (n >= 14) impact.push(reach(2, 2, 1, 1, 4))
  if (n === 20) impact.push(reach(0, 1, 0, -1, 1), reach(-1, 0, -1, -2, -2), reach(-2, 0, -2, -3, -3))
  if (ranged) {
    const release = Math.ceil(n * 0.29)
    const windup = backswing.slice(-release)
    for (let i = release; i < backswing.length; i++) impact.push(reach(-i + 1, 1 - i * 0.3, -1, -i, -4))
    backswing.splice(0, backswing.length, ...windup)
  }
  const recover = [guard(1, 3, 2, 3), rest(1, 4, 2, 3, -3), rest(0, 1, 1, 1, -1)]
  if (n >= 14) recover.unshift(guard(2, 5, 3, 5))
  if (n === 20) recover.unshift(guard(3, 7, 4, 6))
  return [...backswing, ...impact, ...recover]
}

export function sequence(id) {
  const ranged = id === 'mage' || id === 'archer'
  return {
    ...cycles,
    strike: attack(10, ranged),
    heavy: attack(14, ranged),
    ultimate: attack(20, ranged),
  }
}
