// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Panasonic EVQPUC02K side-pressed SMD tactile switch (4.7 x 3.5 mm body), for
//  reset. Panasonic's EVQPU catalog didn't load (its old link is gone and the
//  downloads page needs a browser, 2026-12-15), so the land pattern follows
//  KiCad's library footprint drawn from that catalog, Panasonic_EVQPUL_EVQPUC,
//  which L'oeuf uses for the same part at JLCPCB: four 1.55 x 1.0 mm pads, the two
//  on each side joined inside the switch, and two 0.75 mm locating holes.
//
//  On the front, the origin is the body's center, viewed from above, and the
//  plunger sticks out 1 mm past the body toward negative y, which faces the board
//  edge. On the back, the footprint is mirrored top to bottom.
//
// Params:
//  side: default is B for Back
//    the side to place the switch on, either F or B.
//  from, to: nets of the two contacts (the pads toward the plunger, and the others).
//  button_3dmodel_filename: default is ''
//    the switch's 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.

module.exports = {
  params: {
    designator: 'SW',
    side: 'B',
    button_3dmodel_filename: '',
    from: { type: 'net', value: undefined },
    to: { type: 'net', value: undefined },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    let pads = ''
    for (const x of [-2.625, 2.625]) {
      pads += `
    (pad "1" smd rect (at ${x} ${y(-0.85)} ${p.r}) (size 1.55 1) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p.from.str})
    (pad "2" smd rect (at ${x} ${y(0.85)} ${p.r}) (size 1.55 1) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p.to.str})`
    }
    for (const hy of [-1.375, 1.375]) {
      pads += `
    (pad "" np_thru_hole circle (at 0 ${y(hy)} ${p.r}) (size 0.75 0.75) (drill 0.75) (layers "*.Cu" "*.Mask"))`
    }
    const model = p.button_3dmodel_filename ? `
    (model ${p.button_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 1 1 1))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:button_evqpuc"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(3.2)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "EVQPUC02K" (at 0 0 ${p.r}) (layer "${s}.Fab") (effects (font (size 0.6 0.6) (thickness 0.1))${justify}))
    (attr smd)
    (fp_rect (start -2.35 ${y(-1.75)}) (end 2.35 ${y(1.75)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -1.3 ${y(-2.75)}) (end 1.3 ${y(-1.75)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -3.9 ${y(-3.25)}) (end 3.9 ${y(2.25)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${pads}${model}
  )
`
  }
}
