import { format } from 'prettier'
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'

// Source rows share the same baseline, but the drawn gutters follow the weapons.
// Record the eye line and the bright focal point in source pixels for each pose.
const keys = {
  sylvan: [
    [0, 0, 613, 407, 327, 137, 552, 331],
    [625, 0, 1254, 407, 925, 106, 1149, 334],
    [0, 418, 611, 823, 306, 545, 552, 629],
    [626, 418, 1254, 823, 927, 547, 1224, 602],
    [0, 837, 609, 1241, 285, 964, 566, 1030],
    [625, 837, 1254, 1241, 923, 957, 1218, 1028],
  ],
  slayer: [
    [0, 0, 625, 403, 351, 154, 439, 355],
    [633, 0, 1254, 403, 925, 86, 1123, 175],
    [0, 410, 596, 816, 332, 512, 373, 489],
    [649, 410, 1254, 816, 944, 508, 1005, 492],
    [0, 832, 528, 1238, 428, 961, 108, 916],
    [542, 832, 1254, 1238, 1005, 971, 972, 1156],
  ],
  knight: [
    [0, 0, 621, 394, 349, 176, 414, 345],
    [622, 0, 1254, 394, 937, 126, 1063, 234],
    [0, 417, 590, 810, 321, 538, 379, 608],
    [595, 417, 1254, 810, 943, 537, 1006, 482],
    [0, 840, 580, 1228, 411, 988, 171, 968],
    [590, 840, 1254, 1228, 1045, 1013, 1166, 1122],
  ],
  archer: [
    [0, 0, 602, 393, 365, 140, 547, 344],
    [612, 0, 1254, 393, 934, 116, 1114, 314],
    [0, 417, 609, 798, 307, 549, 540, 631],
    [611, 417, 1254, 798, 907, 549, 1222, 601],
    [0, 824, 598, 1216, 263, 951, 571, 1007],
    [586, 824, 1254, 1216, 883, 951, 1230, 990],
  ],
  mage: [
    [0, 0, 575, 389, 350, 180, 112, 90],
    [586, 0, 1254, 389, 921, 131, 1064, 152],
    [0, 416, 573, 806, 292, 549, 455, 569],
    [587, 416, 1254, 806, 921, 549, 1081, 564],
    [0, 839, 563, 1222, 295, 968, 469, 957],
    [573, 839, 1254, 1222, 870, 968, 1205, 950],
  ],
  dwarf: [
    [0, 0, 608, 396, 330, 129, 524, 345],
    [620, 0, 1254, 396, 964, 100, 1152, 345],
    [0, 418, 600, 816, 382, 543, 109, 501],
    [625, 418, 1254, 816, 968, 588, 752, 451],
    [0, 835, 591, 1234, 346, 1034, 109, 938],
    [595, 835, 1254, 1234, 912, 944, 1105, 1195],
  ],
}
export async function specials(target) {
  const width = 448,
    height = 208,
    anchor = 236
  const sources = {}
  for (const [id, poses] of Object.entries(keys)) {
    const src = sharp('art/' + id + '-special.png')
    const layers = []
    const lights = []
    for (const [i, [x, y, right, bottom, eyeX, eyeY, fx, fy]] of poses.entries()) {
      const w = Math.round((right - x) / 2),
        h = Math.round((bottom - y) / 2)
      const pixels = await src
        .clone()
        .extract({ left: x, top: y, width: right - x, height: bottom - y })
        .resize(w, h, { fit: 'fill' })
        .raw()
        .toBuffer()
      // Follow the irregular seam between the elf's luminous arrow and trailing braid.
      for (let j = 0; j < w * h; j++) {
        const xx = j % w,
          yy = Math.floor(j / w)
        const a = j * 4 + 3
        if (
          id === 'archer' &&
          i >= 4 &&
          (i === 4 ? x + xx * 2 >= 590 && y + yy * 2 > 1021 : x + xx * 2 < 618 && y + yy * 2 < 1038)
        )
          pixels[a] = 0
        if (pixels[a] < 86) pixels[a] = 0
        else if (pixels[a] > 164) pixels[a] = 255
        // Soften the vertical source crop where the windblown mantle exits the shot.
        if (id === 'sylvan' && xx < 27) pixels[a] = Math.round((pixels[a] * xx) / 27)
      }
      const left = anchor - Math.round((eyeX - x) / 2),
        top = height - h
      if (left < 0 || left + w > width || top < 0) throw Error(id + ' cut-in exceeds cell ' + i)
      layers.push({
        input: pixels,
        raw: { width: w, height: h, channels: 4 },
        left: (i % 3) * width + left,
        top: Math.floor(i / 3) * height + top,
      })
      lights.push([
        height - Math.round((bottom - eyeY) / 2),
        anchor + Math.round((fx - eyeX) / 2),
        height - Math.round((bottom - fy) / 2),
      ])
    }
    await sharp({
      create: { width: width * 3, height: height * 2, channels: 4, background: '#00000000' },
    })
      .composite(layers)
      .png({ palette: true, colours: 256, dither: 0, effort: 5 })
      .toFile(target + id + '-special.png')
    sources[id] = lights
  }
  await writeFile(
    target + 'special.json',
    await format(JSON.stringify({ width, height, anchor, sources }), { parser: 'json' }),
  )
}
