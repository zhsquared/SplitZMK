// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  A 0402 (1005 metric) resistor or capacitor: 0.54 x 0.64 mm pads 1.02 mm apart,
//  the IPC-7351 nominal land as in KiCad's R_0402_1005Metric (passive_0603 matches
//  KiCad's R_0603_1608Metric the same way).
//
// Params:
//  side: default is B for Back
//    the side to place the part on, either F or B.
//  value: default is ''
//    the part's value, such as 10k or 100nF, shown on the fabrication layer.
//  from, to: nets of the two pads.
//  passive_3dmodel_filename: default is ''
//    the part's 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.

module.exports = {
  params: {
    designator: 'R',
    side: 'B',
    value: '',
    passive_3dmodel_filename: '',
    from: { type: 'net', value: undefined },
    to: { type: 'net', value: undefined },
  },
  body: p => {
    const s = p.side
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const model = p.passive_3dmodel_filename ? `
    (model ${p.passive_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 1 1 1))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:passive_0402"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 -1 ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 0.6 0.6) (thickness 0.1))${justify}))
    (property "Value" "${p.value}" (at 0 1 ${p.r}) (layer "${s}.Fab") (effects (font (size 0.4 0.4) (thickness 0.06))${justify}))
    (attr smd)
    (fp_rect (start -0.5 -0.25) (end 0.5 0.25) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -0.93 -0.47) (end 0.93 0.47) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (pad "1" smd roundrect (at -0.51 0 ${p.r}) (size 0.54 0.64) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p.from.str})
    (pad "2" smd roundrect (at 0.51 0 ${p.r}) (size 0.54 0.64) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p.to.str})${model}
  )
`
  }
}
