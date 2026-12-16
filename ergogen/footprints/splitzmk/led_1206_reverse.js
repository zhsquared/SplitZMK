// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Reverse-mount 1206 (3216 metric) LED, such as XINGLIGHT's XL-3216xxx-FB: the
//  body sits in a hole through the board and shines out of the other side, so a
//  part placed on the back lights the front. XINGLIGHT's datasheet loads only in
//  a browser (LCSC, 2026-12-15), so the land pattern follows KiCad's library
//  footprint LED_1206_3216Metric_ReverseMount_Hole1.8x2.4mm, which Willis uses
//  with the same module: 0.95 x 1.75 mm pads around a 1.8 x 2.4 mm oval hole.
//  The pads sit 0.075 mm further out than KiCad's, 3.25 mm apart, so they keep
//  0.25 mm from the hole: JLCPCB trims copper closer than 0.2 to 0.25 mm to a
//  non-plated hole (capabilities page, "NPTH", 2026-12-15). The cathode (pad 1)
//  is on the left, as in KiCad's footprint.
//
//  On the front, the origin is the hole's center and the pads lie along x. On the
//  back, the footprint is mirrored top to bottom.
//
// Params:
//  side: default is B for Back
//    the side the pads are on, either F or B; the light comes out of the other side.
//  value: default is ''
//    the color, shown on the fabrication layer.
//  from, to: nets of the anode (pad 2) and the cathode (pad 1).
//  led_3dmodel_filename: default is ''
//    the 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.

module.exports = {
  params: {
    designator: 'D',
    side: 'B',
    value: '',
    led_3dmodel_filename: '',
    from: { type: 'net', value: undefined },
    to: { type: 'net', value: undefined },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const model = p.led_3dmodel_filename ? `
    (model ${p.led_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 1 1 1))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:led_1206_reverse"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-2.2)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 0.8 0.8) (thickness 0.12))${justify}))
    (property "Value" "${p.value}" (at 0 ${y(2.2)} ${p.r}) (layer "${s}.Fab") (effects (font (size 0.5 0.5) (thickness 0.08))${justify}))
    (attr smd)
    (fp_line (start -2.36 -1.46) (end -2.36 1.46) (stroke (width 0.12) (type solid)) (layer "${s}.SilkS"))
    (fp_line (start -2.36 -1.46) (end 1.6 -1.46) (stroke (width 0.12) (type solid)) (layer "${s}.SilkS"))
    (fp_line (start -2.36 1.46) (end 1.6 1.46) (stroke (width 0.12) (type solid)) (layer "${s}.SilkS"))
    (fp_poly (pts (xy -1.6 ${y(-0.4)}) (xy -1.2 ${y(-0.8)}) (xy 1.6 ${y(-0.8)}) (xy 1.6 ${y(0.8)}) (xy -1.6 ${y(0.8)})) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -2.35 -1.46) (end 2.35 1.46) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (pad "" np_thru_hole oval (at 0 0 ${p.r}) (size 1.8 2.4) (drill oval 1.8 2.4) (layers "*.Cu" "*.Mask"))
    (pad "1" smd roundrect (at -1.625 0 ${p.r}) (size 0.95 1.75) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.2) ${p.to.str})
    (pad "2" smd roundrect (at 1.625 0 ${p.r}) (size 0.95 1.75) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.2) ${p.from.str})${model}
  )
`
  }
}
