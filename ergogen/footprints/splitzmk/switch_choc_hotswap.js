// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Kailh Choc v1 (PG1350) or v2 (PG1353) switch on the top face, in a Kailh
//  CPG135001S30 hot-swap socket on the bottom. Holes and pads follow the
//  keyswitch-kicad-library footprint SW_Hotswap_Kailh_Choc_V1V2 (kiswitch, MIT):
//  the 5.05 mm center hole fits v2's post and v1's, and the hole at (-5, 5.15)
//  takes v2's extra metal pin. Coordinates are the top view, y down.
//
//  The footprint sits on the back, where JLCPCB places the socket. Its holes keep
//  their top-view positions, so the switch's pins land in the socket.
//
// Params:
//  from, to: nets of socket pads 1 and 2.
//  switch_3dmodel_filename, hotswap_3dmodel_filename, keycap_3dmodel_filename:
//    default is ''; the switch's, the socket's and the keycap's 3D models, quoted,
//    for example '"${VAR}/model.step"'; none if empty.
//  switch_3dmodel_xyz_offset, switch_3dmodel_xyz_rotation,
//  hotswap_3dmodel_xyz_offset, hotswap_3dmodel_xyz_rotation,
//  keycap_3dmodel_xyz_offset, keycap_3dmodel_xyz_rotation: default [0, 0, 0]
//    each model's offset (mm) and rotation (degrees).

module.exports = {
  params: {
    designator: 'S',
    from: { type: 'net', value: undefined },
    to: { type: 'net', value: undefined },
    switch_3dmodel_filename: '',
    switch_3dmodel_xyz_offset: [0, 0, 0],
    switch_3dmodel_xyz_rotation: [0, 0, 0],
    hotswap_3dmodel_filename: '',
    hotswap_3dmodel_xyz_offset: [0, 0, 0],
    hotswap_3dmodel_xyz_rotation: [0, 0, 0],
    keycap_3dmodel_filename: '',
    keycap_3dmodel_xyz_offset: [0, 0, 0],
    keycap_3dmodel_xyz_rotation: [0, 0, 0],
  },
  body: p => {
    const model = (file, offset, rotation) => file ? `
    (model ${file}
      (offset (xyz ${offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${rotation.join(' ')}))
    )` : ''
    const hole = (x, y, d) => `
    (pad "" np_thru_hole circle (at ${x} ${y} ${p.r}) (size ${d} ${d}) (drill ${d}) (layers "*.Cu" "*.Mask"))`
    const pad = (number, x, y, net) => `
    (pad "${number}" smd roundrect (at ${x} ${y} ${p.r}) (size 2.55 2.5) (layers "B.Cu" "B.Paste" "B.Mask") (roundrect_rratio 0.1) ${net.str})`
    return `
  (footprint "splitzmk:switch_choc_hotswap"
    (layer "B.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 8.3 ${p.r}) (layer "B.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (property "Value" "Kailh Choc" (at 0 -9.6 ${p.r}) (layer "B.Fab") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (attr smd)
    (fp_rect (start -7.5 -7.5) (end 7.5 7.5) (stroke (width 0.1) (type solid)) (fill none) (layer "F.Fab"))
    (fp_rect (start -7.75 -7.75) (end 7.75 7.75) (stroke (width 0.05) (type solid)) (fill none) (layer "F.CrtYd"))
    (fp_rect (start -5.05 -8.6) (end 10.05 -2.0) (stroke (width 0.05) (type solid)) (fill none) (layer "B.CrtYd"))${hole(0, 0, 5.05)}${hole(-5.5, 0, 1.9)}${hole(5.5, 0, 1.9)}${hole(-5, 5.15, 1.6)}${hole(0, -5.9, 3.05)}${hole(5, -3.8, 3.05)}${pad('1', -3.5, -6, p.from)}${pad('2', 8.5, -3.8, p.to)}${model(p.switch_3dmodel_filename, p.switch_3dmodel_xyz_offset, p.switch_3dmodel_xyz_rotation)}${model(p.hotswap_3dmodel_filename, p.hotswap_3dmodel_xyz_offset, p.hotswap_3dmodel_xyz_rotation)}${model(p.keycap_3dmodel_filename, p.keycap_3dmodel_xyz_offset, p.keycap_3dmodel_xyz_rotation)}
  )
`
  }
}
