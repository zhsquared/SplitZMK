// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  SOD-123 diode, such as the 1N4148W. Land pattern from Diodes Incorporated's
//  BAV16W/1N4148W datasheet (DS30086), p. 4, "Suggested Pad Layout": 0.90 by
//  0.95 mm pads, 4.05 mm across their outer edges. The cathode (pad 1) is on the
//  left, matching KiCad's own SOD-123 3D model.
//
// Params:
//  side: default is B for Back
//    the side to place the diode on, either F or B.
//  from, to: nets of the anode (pad 2) and the cathode (pad 1).
//  diode_3dmodel_filename: default is ''
//    the 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.
//  diode_3dmodel_xyz_offset, diode_3dmodel_xyz_rotation: default [0, 0, 0]
//    the model's offset (mm) and rotation (degrees).

module.exports = {
  params: {
    designator: 'D',
    side: 'B',
    from: { type: 'net', value: undefined },
    to: { type: 'net', value: undefined },
    diode_3dmodel_filename: '',
    diode_3dmodel_xyz_offset: [0, 0, 0],
    diode_3dmodel_xyz_rotation: [0, 0, 0],
  },
  body: p => {
    const s = p.side
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const model = p.diode_3dmodel_filename ? `
    (model ${p.diode_3dmodel_filename}
      (offset (xyz ${p.diode_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${p.diode_3dmodel_xyz_rotation.join(' ')}))
    )` : ''
    return `
  (footprint "splitzmk:diode_sod123"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 -1.6 ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "1N4148W" (at 0 1.6 ${p.r}) (layer "${s}.Fab") (effects (font (size 0.5 0.5) (thickness 0.08))${justify}))
    (attr smd)
    (fp_rect (start -1.325 -0.775) (end 1.325 0.775) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_line (start -0.9 -0.775) (end -0.9 0.775) (stroke (width 0.1) (type solid)) (layer "${s}.Fab"))
    (fp_line (start -0.35 -0.45) (end -0.35 0.45) (stroke (width 0.12) (type solid)) (layer "${s}.SilkS"))
    (fp_line (start -0.35 0) (end 0.35 -0.4) (stroke (width 0.12) (type solid)) (layer "${s}.SilkS"))
    (fp_line (start 0.35 -0.4) (end 0.35 0.4) (stroke (width 0.12) (type solid)) (layer "${s}.SilkS"))
    (fp_line (start 0.35 0.4) (end -0.35 0) (stroke (width 0.12) (type solid)) (layer "${s}.SilkS"))
    (fp_rect (start -2.3 -0.95) (end 2.3 0.95) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (pad "1" smd roundrect (at -1.575 0 ${p.r}) (size 0.9 0.95) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p.to.str})
    (pad "2" smd roundrect (at 1.575 0 ${p.r}) (size 0.9 0.95) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p.from.str})${model}
  )
`
  }
}
