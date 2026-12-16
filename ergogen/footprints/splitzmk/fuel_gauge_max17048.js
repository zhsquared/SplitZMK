// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Maxim (Analog Devices) MAX17048 fuel gauge in its 8-TDFN-EP package, 2 x 2 mm,
//  package code T822+3, outline 21-0168, land pattern 90-0065 (MAX17048/MAX17049
//  datasheet, p. 18, "Package Information"). Maxim's drawings didn't load
//  (analog.com timed out on 2026-12-15), so the land pattern follows KiCad's
//  library footprint generated from outline 21-0168,
//  TDFN-8-1EP_2x2mm_P0.5mm_EP0.8x1.2mm, which Mikoto uses for the same chip:
//  0.775 x 0.25 mm pads at 0.5 mm pitch, rows 1.975 mm apart, a 0.8 x 1.2 mm
//  exposed pad pasted through four 0.32 x 0.48 mm windows. Pin names from the
//  datasheet, p. 6, "Pin/Bump Descriptions".
//
//  On the front, the origin is the package center, viewed from above: pins 1 to 4
//  down the left side, 5 to 8 up the right side. On the back, the footprint is
//  mirrored top to bottom.
//
// Params:
//  side: default is B for Back
//    the side to place the chip on, either F or B.
//  CTG, CELL, VDD, GND, ALRT, QSTRT, SCL, SDA: nets of the pins of those names;
//    GND is also the exposed pad.
//  box_3dmodel_filename: default is ''
//    a 1 mm cube centered on the origin in x and y, from z 0 to 1, quoted, for
//    example '"${VAR}/box_1mm.step"', scaled to the 2 x 2 x 0.8 mm package; none if empty.

module.exports = {
  params: {
    // Written out as a string param: Ergogen reads a bare 'U' as its 1U unit, 19.05.
    designator: { type: 'string', value: 'U' },
    side: 'B',
    box_3dmodel_filename: '',
    CTG: { type: 'net', value: 'GND' },
    CELL: { type: 'net', value: 'CELL' },
    VDD: { type: 'net', value: 'VDD' },
    GND: { type: 'net', value: 'GND' },
    ALRT: { type: 'net', value: 'ALRT' },
    QSTRT: { type: 'net', value: 'GND' },
    SCL: { type: 'net', value: 'SCL' },
    SDA: { type: 'net', value: 'SDA' },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const names = ['CTG', 'CELL', 'VDD', 'GND', 'ALRT', 'QSTRT', 'SCL', 'SDA']
    const pad = (n, x, py) => `
    (pad "${n}" smd roundrect (at ${x} ${y(py)} ${p.r}) (size 0.775 0.25) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p[names[n - 1]].str})`
    let pads = ''
    for (let i = 0; i < 4; i++) {
      pads += pad(1 + i, -0.9875, -0.75 + 0.5 * i)
      pads += pad(5 + i, 0.9875, 0.75 - 0.5 * i)
    }
    pads += `
    (pad "9" smd rect (at 0 0 ${p.r}) (size 0.8 1.2) (layers "${s}.Cu" "${s}.Mask") ${p.GND.str})`
    for (const [px, py] of [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]]) {
      pads += `
    (pad "" smd roundrect (at ${px} ${y(py)} ${p.r}) (size 0.32 0.48) (layers "${s}.Paste") (roundrect_rratio 0.25))`
    }

    const model = p.box_3dmodel_filename ? `
    (model ${p.box_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 2 2 0.8))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:fuel_gauge_max17048"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-1.9)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "MAX17048" (at 0 ${y(1.9)} ${p.r}) (layer "${s}.Fab") (effects (font (size 0.5 0.5) (thickness 0.08))${justify}))
    (attr smd)
    (fp_rect (start -1 ${y(-1)}) (end 1 ${y(1)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_circle (center -1.65 ${y(-0.75)}) (end -1.55 ${y(-0.75)}) (stroke (width 0.15) (type solid)) (fill solid) (layer "${s}.SilkS"))
    (fp_rect (start -1.85 ${y(-1.25)}) (end 1.6 ${y(1.25)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${pads}${model}
  )
`
  }
}
