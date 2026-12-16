// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Epson FC-135 32.768 kHz crystal, 3.2 x 1.5 mm, ±20 ppm (FC-135 data sheet,
//  document FC-135_E_Ver2.0, p. 1, "Frequency tolerance"). Recommended footprint
//  from p. 4, section [7]: 1.0 x 1.8 mm pads, 2.5 mm apart center to center, and
//  no circuit pattern between them, kept here by a rule area on the crystal's side.
//
//  On the front, the origin is the crystal's center and the pads lie along x. The
//  crystal has no polarity. On the back, the footprint is mirrored top to bottom.
//
// Params:
//  side: default is B for Back
//    the side to place the crystal on, either F or B.
//  from, to: nets of pads 1 and 2.
//  crystal_3dmodel_filename: default is ''
//    the crystal's 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.

module.exports = {
  params: {
    designator: 'Y',
    side: 'B',
    crystal_3dmodel_filename: '',
    from: { type: 'net', value: undefined },
    to: { type: 'net', value: undefined },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const corners = [[-0.75, -0.9], [0.75, -0.9], [0.75, 0.9], [-0.75, 0.9]]
    const keepout = `
  (zone (net 0) (net_name "") (layers "${s}.Cu") (name "crystal_gap") (hatch edge 0.5)
    (connect_pads (clearance 0)) (min_thickness 0.25) (filled_areas_thickness no)
    (keepout (tracks not_allowed) (vias not_allowed) (pads allowed) (copperpour not_allowed) (footprints allowed))
    (fill (thermal_gap 0.5) (thermal_bridge_width 0.5))
    (polygon (pts ${corners.map(([cx, cy]) => `(xy ${p.eaxy(cx, flip * cy)})`).join(' ')})))`
    const model = p.crystal_3dmodel_filename ? `
    (model ${p.crystal_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 1 1 1))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:crystal_fc135"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-1.7)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "32.768kHz" (at 0 ${y(1.7)} ${p.r}) (layer "${s}.Fab") (effects (font (size 0.5 0.5) (thickness 0.08))${justify}))
    (attr smd)
    (fp_rect (start -1.6 ${y(-0.75)}) (end 1.6 ${y(0.75)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -2 ${y(-1.15)}) (end 2 ${y(1.15)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (pad "1" smd rect (at -1.25 0 ${p.r}) (size 1 1.8) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p.from.str})
    (pad "2" smd rect (at 1.25 0 ${p.r}) (size 1 1.8) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p.to.str})${model}
  )${keepout}
`
  }
}
