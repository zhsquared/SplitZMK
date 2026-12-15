// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Through-hole thumbstick on the hole pattern shared by the C&K THB001P and
//  the Alps RKJXV122400R, viewed from the top with the stick's center at the
//  origin. Sources: C&K THB Series datasheet p. C-11 ("PCB installation holes",
//  circuit diagram); Alps RKJXV catalog p. 1, Drawing No. 1 ("Mounting Hole
//  Dimensions").
//
//  One pot's pins run along the top, 8.73 mm above center, and the other's down
//  the right side, 8.73 mm right of center. Pad names follow the datasheet pins;
//  pin 2 is each pot's wiper. The push switch joins its upper pin row to its
//  lower one. Alps marks the area under the stick as no-wiring; here it's
//  covered by solder mask only.
//
// Params:
//  X, Y: nets of the wipers of the right-side pot (X) and the top pot (Y).
//  PWR, GND: nets of the pots' ends, pin 3 to PWR and pin 1 to GND.
//  SW_A, SW_B: nets of the push switch's upper and lower pin rows.
//  stick_3dmodel_filename: default is ''
//    the stick's 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.
//  stick_3dmodel_xyz_offset, stick_3dmodel_xyz_rotation: default [0, 0, 0]
//    the model's offset (mm) and rotation (degrees) to line it up with the pads.
//  cap_3dmodel_filename: default is ''
//    the thumb cap's 3D model, quoted, in the footprint's frame; none if empty.

module.exports = {
  params: {
    designator: 'JS',
    stick_3dmodel_filename: '',
    stick_3dmodel_xyz_offset: [0, 0, 0],
    stick_3dmodel_xyz_rotation: [0, 0, 0],
    cap_3dmodel_filename: '',
    X: { type: 'net', value: 'JOY_X' },
    Y: { type: 'net', value: 'JOY_Y' },
    PWR: { type: 'net', value: 'JOY_PWR' },
    GND: { type: 'net', value: 'GND' },
    SW_A: { type: 'net', value: 'SW_A' },
    SW_B: { type: 'net', value: 'SW_B' },
  },
  body: p => {
    const tht = (number, x, y, drill, size, net) => `
    (pad "${number}" thru_hole circle (at ${x} ${y} ${p.r}) (size ${size} ${size}) (drill ${drill}) (layers "*.Cu" "*.Mask") ${net ? net.str : ''})`
    const npth = (x, y, drill) => `
    (pad "" np_thru_hole circle (at ${x} ${y} ${p.r}) (size ${drill} ${drill}) (drill ${drill}) (layers "*.Cu" "*.Mask"))`
    let pads = ''
    // Top pot (Y): pins 3, 2, 1 from left to right.
    pads += tht('Y3', -2.5, -8.73, 1.05, 1.7, p.PWR)
    pads += tht('Y2', 0, -8.73, 1.05, 1.7, p.Y)
    pads += tht('Y1', 2.5, -8.73, 1.05, 1.7, p.GND)
    // Right pot (X): pins 3, 2, 1 from top to bottom.
    pads += tht('X3', 8.73, -2.5, 1.05, 1.7, p.PWR)
    pads += tht('X2', 8.73, 0, 1.05, 1.7, p.X)
    pads += tht('X1', 8.73, 2.5, 1.05, 1.7, p.GND)
    // Push switch: the upper row and the lower row are each joined inside.
    pads += tht('SW1', -3.25, 5.75, 1.25, 2, p.SW_A)
    pads += tht('SW1', 3.25, 5.75, 1.25, 2, p.SW_A)
    pads += tht('SW2', -3.25, 10.25, 1.25, 2, p.SW_B)
    pads += tht('SW2', 3.25, 10.25, 1.25, 2, p.SW_B)
    // Metal lugs, soldered for strength.
    for (const [x, y] of [[-6.325, -5], [6.325, -5], [-6.325, 5], [6.325, 5]]) {
      pads += tht('', x, y, 1.55, 2.3, null)
    }
    // Locating bosses of the Alps stick.
    pads += npth(-4.3, 0, 1.6)
    pads += npth(4.3, 0, 1.6)

    const model = p.stick_3dmodel_filename ? `
    (model ${p.stick_3dmodel_filename}
      (offset (xyz ${p.stick_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${p.stick_3dmodel_xyz_rotation.join(' ')}))
    )` : ''
    const cap = p.cap_3dmodel_filename ? `
    (model ${p.cap_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 1 1 1))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:joystick_rkjxv_thb"
    (layer "F.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 0 ${p.r}) (layer "F.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "THB001P" (at 0 13 ${p.r}) (layer "F.Fab") (effects (font (size 1 1) (thickness 0.15))))
    (attr through_hole)
    (fp_rect (start -7.6 -9.7) (end 9.7 11.6) (stroke (width 0.1) (type solid)) (fill none) (layer "F.Fab"))
    (fp_circle (center 0 0) (end 2 0) (stroke (width 0.1) (type solid)) (fill none) (layer "F.Fab"))
    (fp_rect (start -8.1 -10.2) (end 10.2 12.1) (stroke (width 0.05) (type solid)) (fill none) (layer "F.CrtYd"))${pads}${model}${cap}
  )
`
  }
}
