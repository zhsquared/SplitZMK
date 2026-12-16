// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Seeed Studio XIAO nRF52840 soldered flat to the board by its castellated
//  edge pads. Pad positions follow Seeed's published XIAO nRF52840 SMD footprint
//  and back pinout: on the front, the origin is the center of the pin grid, USB-C
//  is toward the footprint's top (negative y) and D0 is at the top left.
//
//  On the back, the module lies upside down. The footprint is the front one
//  mirrored top to bottom, the way KiCad flips a part, so USB-C is toward the
//  footprint's bottom.
//
//  The battery and NFC pads sit on the module's underside, so they get plated
//  holes and are soldered from the board's other face. The underside also has
//  exposed debug pads; vias under the module are safe only because the boards
//  tent vias (KiBot `tent_vias`).
//
// Params:
//  side: default is F for Front
//    the side to place the module on, either F or B.
//  D0 to D10, VUSB, GND, V3V3: nets of the edge pads. D0 to D5 are the
//    analog-capable pins (AIN0, AIN1, AIN4, AIN5, AIN2, AIN3).
//  BAT_P, BAT_N: nets of the battery pads on the underside.
//  NFC1, NFC2: nets of the NFC pads (P0.09 and P0.10) on the underside.
//  xiao_3dmodel_filename: default is ''
//    the XIAO's 3D model, quoted, for example '"${VAR}/model.step"'; none if empty.
//  xiao_3dmodel_xyz_offset, xiao_3dmodel_xyz_rotation: default [0, 0, 0]
//    the model's offset (mm) and rotation (degrees) to line it up with the pads.

module.exports = {
  params: {
    designator: 'MCU',
    side: 'F',
    xiao_3dmodel_filename: '',
    xiao_3dmodel_xyz_offset: [0, 0, 0],
    xiao_3dmodel_xyz_rotation: [0, 0, 0],
    D0: { type: 'net', value: 'D0' },
    D1: { type: 'net', value: 'D1' },
    D2: { type: 'net', value: 'D2' },
    D3: { type: 'net', value: 'D3' },
    D4: { type: 'net', value: 'D4' },
    D5: { type: 'net', value: 'D5' },
    D6: { type: 'net', value: 'D6' },
    D7: { type: 'net', value: 'D7' },
    D8: { type: 'net', value: 'D8' },
    D9: { type: 'net', value: 'D9' },
    D10: { type: 'net', value: 'D10' },
    V3V3: { type: 'net', value: '3V3' },
    GND: { type: 'net', value: 'GND' },
    VUSB: { type: 'net', value: 'VUSB' },
    BAT_P: { type: 'net', value: 'BAT_P' },
    BAT_N: { type: 'net', value: 'GND' },
    NFC1: { type: 'net', value: 'NFC1' },
    NFC2: { type: 'net', value: 'NFC2' },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const left_x = -8.065
    const right_x = 8.1
    // Edge pads from the USB end down: D0 to D6 on the left; VUSB, GND, 3V3
    // and D10 to D7 on the right.
    const left = [['1', 'D0'], ['2', 'D1'], ['3', 'D2'], ['4', 'D3'], ['5', 'D4'], ['6', 'D5'], ['7', 'D6']]
    const right = [['14', 'VUSB'], ['13', 'GND'], ['12', 'V3V3'], ['11', 'D10'], ['10', 'D9'], ['9', 'D8'], ['8', 'D7']]

    let pads = ''
    const add_column = (column, x) => {
      column.forEach(([number, name], i) => {
        pads += `
    (pad "${number}" smd roundrect (at ${x} ${y(-7.62 + 2.54 * i)} ${p.r}) (size 2.75 2) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p[name].str})`
      })
    }
    add_column(left, left_x)
    add_column(right, right_x)

    // Plated holes under the module's battery and NFC pads, 1.905 mm apart.
    const hole = (number, x, hy, net) => `
    (pad "${number}" thru_hole circle (at ${x} ${y(hy)} ${p.r}) (size 1.3 1.3) (drill 0.8) (layers "*.Cu" "*.Mask") ${net.str})`
    pads += hole('15', -4.455, -2.2185, p.BAT_N)
    pads += hole('16', -4.455, -0.3135, p.BAT_P)
    pads += hole('17', 3.8, 9.237, p.NFC1)
    pads += hole('18', 5.705, 9.237, p.NFC2)

    // Copper behind the chip antenna (ANT1 in Seeed's 3D model, x -3.4 to -0.2, y 8.6
    // to 10.2) detunes it, so the face under the module and both ground planes stay 2 mm
    // clear. The far face can't: the 5-way above the module has a contact pad there.
    const corners = [[-5.4, 6.6], [1.8, 6.6], [1.8, 12.4], [-5.4, 12.4]]
    const antenna_keepout = `
  (zone (net 0) (net_name "") (layers "${s}.Cu" "In1.Cu" "In2.Cu") (name "xiao_antenna") (hatch edge 0.5)
    (connect_pads (clearance 0)) (min_thickness 0.25) (filled_areas_thickness no)
    (keepout (tracks not_allowed) (vias not_allowed) (pads allowed) (copperpour not_allowed) (footprints allowed))
    (fill (thermal_gap 0.5) (thermal_bridge_width 0.5))
    (polygon (pts ${corners.map(([cx, cy]) => `(xy ${p.eaxy(cx, flip * cy)})`).join(' ')})))`

    const model = p.xiao_3dmodel_filename ? `
    (model ${p.xiao_3dmodel_filename}
      (offset (xyz ${p.xiao_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${p.xiao_3dmodel_xyz_rotation.join(' ')}))
    )` : ''
    return `
  (footprint "splitzmk:mcu_xiao_nrf52840"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(5)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "XIAO nRF52840" (at 0 ${y(12)} ${p.r}) (layer "${s}.Fab") (effects (font (size 1 1) (thickness 0.15))${justify}))
    (attr smd)
    (fp_rect (start -8.9 ${y(-10.55)}) (end 8.9 ${y(10.4)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -9.7 ${y(-11)}) (end 9.7 ${y(10.85)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (fp_text user "USB" (at 0 ${y(-8.9)} ${p.r}) (layer "${s}.SilkS") (effects (font (size 1 1) (thickness 0.15))${justify}))${pads}${model}
  )${antenna_keepout}
`
  }
}
