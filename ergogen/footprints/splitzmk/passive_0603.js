// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  A 0603 (1608 metric) resistor or capacitor, pads 1.65 mm apart.
//
// Params:
//  side: default is B for Back
//    the side to place the part on, either F or B.
//  value: default is ''
//    the part's value, such as 1k or 10nF, shown on the fabrication layer.
//  from, to: nets of the two pads.
//  passive_3dmodel_filename: default is ''
//    the part's 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.
//  passive_3dmodel_xyz_offset, passive_3dmodel_xyz_rotation: default [0, 0, 0]
//    the model's offset (mm) and rotation (degrees) to line it up with the pads.

module.exports = {
  params: {
    designator: 'R',
    side: 'B',
    value: '',
    passive_3dmodel_filename: '',
    passive_3dmodel_xyz_offset: [0, 0, 0],
    passive_3dmodel_xyz_rotation: [0, 0, 0],
    from: { type: 'net', value: undefined },
    to: { type: 'net', value: undefined },
  },
  body: p => {
    const s = p.side
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const model = p.passive_3dmodel_filename ? `
    (model ${p.passive_3dmodel_filename}
      (offset (xyz ${p.passive_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${p.passive_3dmodel_xyz_rotation.join(' ')}))
    )` : ''
    return `
  (footprint "splitzmk:passive_0603"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 -1.5 ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "${p.value}" (at 0 1.5 ${p.r}) (layer "${s}.Fab") (effects (font (size 0.5 0.5) (thickness 0.08))${justify}))
    (attr smd)
    (fp_rect (start -0.8 -0.4) (end 0.8 0.4) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -1.48 -0.73) (end 1.48 0.73) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (pad "1" smd roundrect (at -0.825 0 ${p.r}) (size 0.8 0.95) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p.from.str})
    (pad "2" smd roundrect (at 0.825 0 ${p.r}) (size 0.8 0.95) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p.to.str})${model}
  )
`
  }
}
