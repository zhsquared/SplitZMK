// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Alps SKRH 4-direction switch with center push, in its versions with guide
//  bosses (SKRHABE010, SKRHADE010), on the front of the board. Land pattern
//  from the Alps SKRH Series catalog, p. 2, Drawings No. 2 and No. 4 ("Land
//  Dimensions"): terminals 1 to 3 run down the left side and 4 to 6 down the
//  right, and the larger boss hole is below center.
//
//  The four directions point at the body's corners (catalog "Dimensions"), so
//  turning the footprint 45° lines them up with the board's axes.
//
// Params:
//  A, CENTER, C, B, COMMON, D: nets of terminals 1 to 6, as the catalog's
//    circuit diagram names them. Each closes to COMMON.
//  switch_3dmodel_filename: default is ''
//    the 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.
//  switch_3dmodel_xyz_offset, switch_3dmodel_xyz_rotation: default [0, 0, 0]
//    the model's offset (mm) and rotation (degrees).
//  cap_3dmodel_filename: default is ''
//    the cap's 3D model, quoted; none if empty.
//  cap_3dmodel_xyz_offset: default [0, 0, 0]
//    the cap's offset (mm), such as the height its bottom rests at.

module.exports = {
  params: {
    designator: 'SW',
    A: { type: 'net', value: 'FW_A' },
    B: { type: 'net', value: 'FW_B' },
    C: { type: 'net', value: 'FW_C' },
    D: { type: 'net', value: 'FW_D' },
    CENTER: { type: 'net', value: 'FW_CENTER' },
    COMMON: { type: 'net', value: 'FW_COMMON' },
    switch_3dmodel_filename: '',
    switch_3dmodel_xyz_offset: [0, 0, 0],
    switch_3dmodel_xyz_rotation: [0, 0, 0],
    cap_3dmodel_filename: '',
    cap_3dmodel_xyz_offset: [0, 0, 0],
  },
  body: p => {
    const model = p.switch_3dmodel_filename ? `
    (model ${p.switch_3dmodel_filename}
      (offset (xyz ${p.switch_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${p.switch_3dmodel_xyz_rotation.join(' ')}))
    )` : ''
    const cap = p.cap_3dmodel_filename ? `
    (model ${p.cap_3dmodel_filename}
      (offset (xyz ${p.cap_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz 0 0 0))
    )` : ''
    // Terminal pads are 1.35 by 1.0 mm, 5.8 mm apart at their inner edges and
    // 1.425 mm apart vertically (3.85 mm across the outer pads' far edges).
    const terminal = (number, x, y, net) => `
    (pad "${number}" smd rect (at ${x} ${y} ${p.r}) (size 1.35 1) (layers "F.Cu" "F.Paste" "F.Mask") ${net.str})`
    const tab = y => `
    (pad "" smd rect (at 0 ${y} ${p.r}) (size 2 1.8) (layers "F.Cu" "F.Paste" "F.Mask"))`
    const boss = (y, drill) => `
    (pad "" np_thru_hole circle (at 0 ${y} ${p.r}) (size ${drill} ${drill}) (drill ${drill}) (layers "*.Cu" "*.Mask"))`
    const silk = (x1, y1, x2, y2) => `
    (fp_line (start ${x1} ${y1}) (end ${x2} ${y2}) (stroke (width 0.12) (type solid)) (layer "F.SilkS"))`
    return `
  (footprint "splitzmk:five_way_skrh"
    (layer "F.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 -6 ${p.r}) (layer "F.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "SKRHADE010" (at 0 6 ${p.r}) (layer "F.Fab") (effects (font (size 0.8 0.8) (thickness 0.12))))
    (attr smd)
    (fp_rect (start -3.725 -3.75) (end 3.725 3.75) (stroke (width 0.1) (type solid)) (fill none) (layer "F.Fab"))
    (fp_circle (center 0 0) (end 1.5 0) (stroke (width 0.1) (type solid)) (fill none) (layer "F.Fab"))
    (fp_rect (start -4.5 -5.2) (end 4.5 5.2) (stroke (width 0.05) (type solid)) (fill none) (layer "F.CrtYd"))${silk(-3.85, -3.85, -1.25, -3.85)}${silk(1.25, -3.85, 3.85, -3.85)}${silk(-3.85, 3.85, -1.25, 3.85)}${silk(1.25, 3.85, 3.85, 3.85)}${silk(-3.85, -3.85, -3.85, -2.2)}${silk(3.85, -3.85, 3.85, -2.2)}${silk(-3.85, 3.85, -3.85, 2.2)}${silk(3.85, 3.85, 3.85, 2.2)}
    (fp_circle (center -4.8 -2.6) (end -4.6 -2.6) (stroke (width 0.12) (type solid)) (fill solid) (layer "F.SilkS"))${terminal('1', -3.575, -1.425, p.A)}${terminal('2', -3.575, 0, p.CENTER)}${terminal('3', -3.575, 1.425, p.C)}${terminal('4', 3.575, -1.425, p.B)}${terminal('5', 3.575, 0, p.COMMON)}${terminal('6', 3.575, 1.425, p.D)}${tab(-4.05)}${tab(4.05)}${boss(-1.9, 0.8)}${boss(1.9, 1.1)}${model}${cap}
  )
`
  }
}
