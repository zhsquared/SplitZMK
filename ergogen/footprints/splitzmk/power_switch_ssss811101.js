// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Alps SSSS811101 side-operated slide switch. Land pattern from the Alps SSSS8
//  Series catalog, p. 4, Drawing No. 7 ("Land Dimensions"). The switch's long side
//  runs along y, its terminals on the left (-x) and its slider on the right (+x).
//
//  A back-side footprint stores its pads mirrored top to bottom, the way KiCad
//  shows a part flipped onto the back; terminal 1 is then at the top.
//
// Params:
//  side: default is B for Back
//    the side to place the switch on, either F or B.
//  from, to: nets of terminal 3 and of the common terminal 2. The switch is on
//    when the slider sits at the terminal 3 end, marked ON.
//  off: default is no net
//    the net of terminal 1, which the common meets when the switch is off.
//  switch_3dmodel_filename: default is ''
//    the 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.
//  switch_3dmodel_xyz_offset, switch_3dmodel_xyz_rotation: default [0, 0, 0]
//    the model's offset (mm) and rotation (degrees).

module.exports = {
  params: {
    designator: 'PWR',
    side: 'B',
    from: { type: 'net', value: 'BAT_P' },
    to: { type: 'net', value: 'RAW' },
    off: { type: 'net', value: '' },
    switch_3dmodel_filename: '',
    switch_3dmodel_xyz_offset: [0, 0, 0],
    switch_3dmodel_xyz_rotation: [0, 0, 0],
  },
  body: p => {
    const s = p.side
    // Seen from the top, terminals 1, 2 and 3 run from +y to -y; the back mirrors that.
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(3)
    const model = p.switch_3dmodel_filename ? `
    (model ${p.switch_3dmodel_filename}
      (offset (xyz ${p.switch_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${p.switch_3dmodel_xyz_rotation.join(' ')}))
    )` : ''
    const terminal = (number, ty, net) => `
    (pad "${number}" smd roundrect (at -1.75 ${y(ty)} ${p.r}) (size 1.5 0.7) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.15) ${net.str})`
    const tab = (tx, ty) => `
    (pad "" smd rect (at ${tx} ${ty} ${p.r}) (size 0.8 1) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask"))`
    const hole = ty => `
    (pad "" np_thru_hole circle (at 0 ${ty} ${p.r}) (size 0.9 0.9) (drill 0.9) (layers "*.Cu" "*.Mask"))`
    return `
  (footprint "splitzmk:power_switch_ssss811101"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at -3.5 0 ${p.r + 90}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "SSSS811101" (at 0 0 ${p.r + 90}) (layer "${s}.Fab") (effects (font (size 0.5 0.5) (thickness 0.08))${justify}))
    (attr smd)
    (fp_text user "ON" (at 0 ${y(-5)} ${p.r}) (layer "${s}.SilkS") (effects (font (size 1 1) (thickness 0.15))${justify}))
    (fp_text user "OFF" (at 0 ${y(5)} ${p.r}) (layer "${s}.SilkS") (effects (font (size 1 1) (thickness 0.15))${justify}))
    (fp_rect (start -1.3 -3.35) (end 1.3 3.35) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start 1.3 ${y(-1.25)}) (end 2.8 ${y(0.05)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -2.75 -4.4) (end 3.05 4.4) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${terminal('1', 2.25, p.off)}${terminal('2', -0.75, p.to)}${terminal('3', -2.25, p.from)}${tab(-1.1, -3.65)}${tab(1.1, -3.65)}${tab(-1.1, 3.65)}${tab(1.1, 3.65)}${hole(-1.5)}${hole(1.5)}${model}
  )
`
  }
}
