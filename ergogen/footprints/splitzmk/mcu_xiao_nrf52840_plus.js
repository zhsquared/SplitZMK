// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Seeed Studio XIAO nRF52840 Plus, reflowed flat onto the board. Pad positions
//  and sizes follow Seeed's XIAO-nRF52840-Plus-SMD footprint (New_XIAO_Series_
//  Footprints): 14 edge pads, nine underside pads (D11 to D19) between them, and
//  the two battery pads. The module's debug pads get no land. On the front, the
//  origin is the center of the pin grid, USB-C is toward the footprint's top
//  (negative y) and D0 is at the top left.
//
//  The underside pads sit 0.32 mm from the edge pads, so the module is meant for
//  reflow (JLCPCB places it), not hand soldering. Vias under it are safe only
//  because the boards tent vias (KiBot `tent_vias`).
//
//  On the back, the module lies upside down. The footprint is the front one
//  mirrored top to bottom, the way KiCad flips a part, so USB-C is toward the
//  footprint's bottom.
//
// Params:
//  side: default is F for Front
//    the side to place the module on, either F or B.
//  D0 to D10, VUSB, GND, V3V3: nets of the edge pads. D0 to D5 are the
//    analog-capable pins (AIN0, AIN1, AIN4, AIN5, AIN2, AIN3).
//  D11 to D19: nets of the underside pads: D11 P0.15, D12 P0.19, D13 P1.01,
//    D14 P0.09 (NFC1), D15 P0.10 (NFC2), D16 P0.31 (the module's battery divider,
//    leave unconnected), D17 P1.03, D18 P1.05, D19 P1.07.
//  BAT_P, BAT_N: nets of the battery pads.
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
    D11: { type: 'net', value: 'D11' },
    D12: { type: 'net', value: 'D12' },
    D13: { type: 'net', value: 'D13' },
    D14: { type: 'net', value: 'D14' },
    D15: { type: 'net', value: 'D15' },
    D16: { type: 'net', value: 'D16' },
    D17: { type: 'net', value: 'D17' },
    D18: { type: 'net', value: 'D18' },
    D19: { type: 'net', value: 'D19' },
    V3V3: { type: 'net', value: '3V3' },
    GND: { type: 'net', value: 'GND' },
    VUSB: { type: 'net', value: 'VUSB' },
    BAT_P: { type: 'net', value: 'BAT_P' },
    BAT_N: { type: 'net', value: 'GND' },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const pad = (number, x, py, w, h, net) => `
    (pad "${number}" smd roundrect (at ${x} ${y(py)} ${p.r}) (size ${w} ${h}) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${net.str})`

    // Edge pads from the USB end down: D0 to D6 on the left; VUSB, GND, 3V3 and
    // D10 to D7 on the right. They reach 0.37 mm past the module's edge.
    const left = [['1', 'D0'], ['2', 'D1'], ['3', 'D2'], ['4', 'D3'], ['5', 'D4'], ['6', 'D5'], ['7', 'D6']]
    const right = [['14', 'VUSB'], ['13', 'GND'], ['12', 'V3V3'], ['11', 'D10'], ['10', 'D9'], ['9', 'D8'], ['8', 'D7']]
    let pads = ''
    left.forEach(([number, name], i) => { pads += pad(number, -8.255, -7.62 + 2.54 * i, 2.032, 0.95, p[name]) })
    right.forEach(([number, name], i) => { pads += pad(number, 8.255, -7.62 + 2.54 * i, 2.032, 0.95, p[name]) })

    // Underside pads halfway between edge pads: D11 to D16 on the left from the
    // USB end, D19 to D17 on the right toward the far end.
    const under_left = [['15', 'D11'], ['16', 'D12'], ['17', 'D13'], ['18', 'D14'], ['19', 'D15'], ['20', 'D16']]
    const under_right = [['23', 'D19'], ['22', 'D18'], ['21', 'D17']]
    under_left.forEach(([number, name], i) => { pads += pad(number, -8.655, -6.35 + 2.54 * i, 1.232, 0.95, p[name]) })
    under_right.forEach(([number, name], i) => { pads += pad(number, 8.655, 1.27 + 2.54 * i, 1.232, 0.95, p[name]) })

    // Battery pads near the far end, BAT+ toward the D0 to D6 edge.
    pads += pad('28', -0.994, 5.518, 1.1, 2.5, p.BAT_P)
    pads += pad('29', 1.006, 5.518, 1.1, 2.5, p.BAT_N)

    const model = p.xiao_3dmodel_filename ? `
    (model ${p.xiao_3dmodel_filename}
      (offset (xyz ${p.xiao_3dmodel_xyz_offset.join(' ')}))
      (scale (xyz 1 1 1))
      (rotate (xyz ${p.xiao_3dmodel_xyz_rotation.join(' ')}))
    )` : ''
    return `
  (footprint "splitzmk:mcu_xiao_nrf52840_plus"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-3)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "XIAO nRF52840 Plus" (at 0 ${y(12)} ${p.r}) (layer "${s}.Fab") (effects (font (size 1 1) (thickness 0.15))${justify}))
    (attr smd)
    (fp_rect (start -8.9 ${y(-10.55)}) (end 8.9 ${y(10.4)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_rect (start -9.4 ${y(-11)}) (end 9.4 ${y(10.85)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))
    (fp_text user "USB" (at 0 ${y(-8.9)} ${p.r}) (layer "${s}.SilkS") (effects (font (size 1 1) (thickness 0.15))${justify}))${pads}${model}
  )
`
  }
}
