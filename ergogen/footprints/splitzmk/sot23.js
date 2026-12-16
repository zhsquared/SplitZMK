// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  SOT-23 (3 pins), such as the Diodes DMG2305UX P-MOSFET for battery reverse-
//  polarity protection, whose pins are 1 gate, 2 source, 3 drain (DMG2305UX
//  datasheet DS36196 Rev. 8-2, p. 1, top view). Land pattern from the same
//  datasheet, p. 5, "Suggested Pad Layout", SOT23 (Standard): 0.8 x 0.9 mm pads,
//  rows 2.0 mm apart (C), the two lower pads 0.95 mm either side of center (X1,
//  1.35 mm to their outer edges).
//
//  On the front, the origin is the package center, viewed from above: pin 3 on
//  top, pins 1 and 2 below it from left to right. On the back, the footprint is
//  mirrored top to bottom.
//
// Params:
//  side: default is B for Back
//    the side to place the part on, either F or B.
//  value: default is ''
//    the part number, shown on the fabrication layer.
//  P1, P2, P3: nets of pins 1 to 3.
//  sot23_3dmodel_filename: default is ''
//    KiCad's SOT-23 3D model, quoted, for example '"${VAR}/SOT-23.step"', turned
//    to match these pads; none if empty.

module.exports = {
  params: {
    designator: 'Q',
    side: 'B',
    value: '',
    sot23_3dmodel_filename: '',
    P1: { type: 'net', value: undefined },
    P2: { type: 'net', value: undefined },
    P3: { type: 'net', value: undefined },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    // KiCad's model has pin 3 toward +x; a quarter turn puts it on top as here.
    const model = p.sot23_3dmodel_filename ? `
    (model ${p.sot23_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 1 1 1))
      (rotate (xyz 0 0 ${flip * 90}))
    )` : ''
    return `
  (footprint "splitzmk:sot23"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-2.2)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "${p.value}" (at 0 ${y(2.2)} ${p.r}) (layer "${s}.Fab") (effects (font (size 0.5 0.5) (thickness 0.08))${justify}))
    (attr smd)
    (fp_rect (start -1.45 ${y(-0.65)}) (end 1.45 ${y(0.65)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -1.65 ${y(-1.75)}) (end 1.65 ${y(1.75)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (pad "1" smd rect (at -0.95 ${y(1)} ${p.r}) (size 0.8 0.9) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p.P1.str})
    (pad "2" smd rect (at 0.95 ${y(1)} ${p.r}) (size 0.8 0.9) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p.P2.str})
    (pad "3" smd rect (at 0 ${y(-1)} ${p.r}) (size 0.8 0.9) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p.P3.str})${model}
  )
`
  }
}
