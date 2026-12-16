// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Ebyte E73-2G4M08S1C nRF52840 module (13.0 x 18.0 x 3.0 mm), reflowed by its
//  43 pads. Pad positions and sizes follow Ebyte's own footprint (the "PCB"
//  download on the product page's Downloads tab, E73(2G4M08S1C).PcbLib) and the
//  drawing in Ebyte's E73-2G4M08S1C User Manual v2.4, section 3, PDF p. 6:
//  edge pads 2.0 x 0.8 mm centered on the module's edge, inner pads 1.2 x 0.8 mm
//  2.3 mm in, 1.27 mm pitch. Pin names follow the manual's table, PDF pp. 6 and 7.
//
//  On the front, the origin is the module's center and the view is from above,
//  as the manual's top view: pins 11 to 25 along the top edge (negative y),
//  pins 1 to 10 down the right edge, pins 26 to 43 down the left edge, and the
//  ceramic antenna at the bottom end. On the back, the footprint is the front one
//  mirrored top to bottom, as SplitZMK's other back-side footprints are.
//
//  A rule area keeps copper off every layer under the antenna end and
//  antenna_clearance past it: Ebyte gives no keep-out drawing, so this follows
//  Raytac's rule for the same kind of module (no ground under the antenna on any
//  layer, MDBT50Q specification v.K, section 2.3, p. 13).
//
// Params:
//  side: default is F for Front
//    the side to place the module on, either F or B.
//  antenna_clearance: default is 2
//    how far the keep-out reaches past the module's antenna end and sides, in mm.
//  P0_02 ... P1_13: nets of the GPIO pads, named by GPIO. P0_02 to P0_05 and
//    P0_28 to P0_31 are the analog inputs AIN0 to AIN7; P0_09 and P0_10 are the
//    NFC pins; RESET is P0.18.
//  XL1, XL2: the 32.768 kHz crystal (P0.00, P0.01).
//  GND, VDD, VDDH, DCCH, VBUS, USB_DN, USB_DP, SWDIO, SWDCLK: the other pads.
//  box_3dmodel_filename: default is ''
//    a 1 mm cube centered on the origin in x and y, from z 0 to 1, quoted, for
//    example '"${VAR}/box_1mm.step"', scaled to the module's body; none if empty.

module.exports = {
  params: {
    // Written out as a string param: Ergogen reads a bare 'U' as its 1U unit, 19.05.
    designator: { type: 'string', value: 'U' },
    side: 'F',
    antenna_clearance: 2,
    box_3dmodel_filename: '',
    P0_02: { type: 'net', value: 'P0.02' },
    P0_03: { type: 'net', value: 'P0.03' },
    P0_04: { type: 'net', value: 'P0.04' },
    P0_05: { type: 'net', value: 'P0.05' },
    P0_06: { type: 'net', value: 'P0.06' },
    P0_07: { type: 'net', value: 'P0.07' },
    P0_08: { type: 'net', value: 'P0.08' },
    P0_09: { type: 'net', value: 'P0.09' },
    P0_10: { type: 'net', value: 'P0.10' },
    P0_12: { type: 'net', value: 'P0.12' },
    P0_13: { type: 'net', value: 'P0.13' },
    P0_15: { type: 'net', value: 'P0.15' },
    P0_17: { type: 'net', value: 'P0.17' },
    P0_20: { type: 'net', value: 'P0.20' },
    P0_22: { type: 'net', value: 'P0.22' },
    P0_24: { type: 'net', value: 'P0.24' },
    P0_26: { type: 'net', value: 'P0.26' },
    P0_28: { type: 'net', value: 'P0.28' },
    P0_29: { type: 'net', value: 'P0.29' },
    P0_30: { type: 'net', value: 'P0.30' },
    P0_31: { type: 'net', value: 'P0.31' },
    P1_00: { type: 'net', value: 'P1.00' },
    P1_02: { type: 'net', value: 'P1.02' },
    P1_04: { type: 'net', value: 'P1.04' },
    P1_06: { type: 'net', value: 'P1.06' },
    P1_09: { type: 'net', value: 'P1.09' },
    P1_10: { type: 'net', value: 'P1.10' },
    P1_11: { type: 'net', value: 'P1.11' },
    P1_13: { type: 'net', value: 'P1.13' },
    RESET: { type: 'net', value: 'RESET' },
    XL1: { type: 'net', value: 'XL1' },
    XL2: { type: 'net', value: 'XL2' },
    GND: { type: 'net', value: 'GND' },
    VDD: { type: 'net', value: 'VDD' },
    VDDH: { type: 'net', value: 'VDDH' },
    DCCH: { type: 'net', value: 'DCCH' },
    VBUS: { type: 'net', value: 'VBUS' },
    USB_DN: { type: 'net', value: 'USB_D-' },
    USB_DP: { type: 'net', value: 'USB_D+' },
    SWDIO: { type: 'net', value: 'SWDIO' },
    SWDCLK: { type: 'net', value: 'SWDCLK' },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const pitch = 1.27

    // Pin number to param, from the manual's pin table.
    const pin = {
      1: 'P1_11', 2: 'P1_10', 3: 'P0_03', 4: 'P0_28', 5: 'GND', 6: 'P1_13', 7: 'P0_02',
      8: 'P0_29', 9: 'P0_31', 10: 'P0_30', 11: 'XL1', 12: 'P0_26', 13: 'XL2', 14: 'P0_06',
      15: 'P0_05', 16: 'P0_08', 17: 'P1_09', 18: 'P0_04', 19: 'VDD', 20: 'P0_12', 21: 'GND',
      22: 'P0_07', 23: 'VDDH', 24: 'GND', 25: 'DCCH', 26: 'RESET', 27: 'VBUS', 28: 'P0_15',
      29: 'USB_DN', 30: 'P0_17', 31: 'USB_DP', 32: 'P0_20', 33: 'P0_13', 34: 'P0_22',
      35: 'P0_24', 36: 'P1_00', 37: 'SWDIO', 38: 'P1_02', 39: 'SWDCLK', 40: 'P1_04',
      41: 'P0_09', 42: 'P1_06', 43: 'P0_10',
    }
    // Edge pads straddle the module's edge (half outside, for the solder fillet);
    // the size is across the edge first.
    const pad = (n, x, py, w, h) => `
    (pad "${n}" smd rect (at ${x.toFixed(4)} ${y(py)} ${p.r}) (size ${w} ${h}) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") ${p[pin[n]].str})`
    let pads = ''
    // Right edge, pin 1 nearest the antenna end up to pin 10.
    for (let n = 1; n <= 10; n++) pads += pad(n, 6.5, 5.03 - (n - 1) * pitch, 2.0, 0.8)
    // Top edge: odd pins on the edge from right to left, even pins in the inner row.
    for (let n = 11; n <= 25; n += 2) pads += pad(n, 4.445 - (n - 11) / 2 * pitch, -9.0, 0.8, 2.0)
    for (let n = 12; n <= 24; n += 2) pads += pad(n, 3.81 - (n - 12) / 2 * pitch, -6.7, 0.8, 1.2)
    // Left edge: pin 26, then odd pins on the edge and even pins in the inner column.
    pads += pad(26, -6.5, -6.4, 2.0, 0.8)
    for (let n = 27; n <= 43; n += 2) pads += pad(n, -6.5, -5.13 + (n - 27) / 2 * pitch, 2.0, 0.8)
    for (let n = 28; n <= 42; n += 2) pads += pad(n, -4.2, -4.495 + (n - 28) / 2 * pitch, 1.2, 0.8)

    // From just past the last pads (pins 1 and 43 end at y 5.43) to the module's
    // antenna end at y 9, widened by the clearance.
    const c = p.antenna_clearance
    const corners = [[-6.5 - c, 5.6], [6.5 + c, 5.6], [6.5 + c, 9 + c], [-6.5 - c, 9 + c]]
    const antenna_keepout = `
  (zone (net 0) (net_name "") (layers "F.Cu" "In1.Cu" "In2.Cu" "B.Cu") (name "e73_antenna") (hatch edge 0.5)
    (connect_pads (clearance 0)) (min_thickness 0.25) (filled_areas_thickness no)
    (keepout (tracks not_allowed) (vias not_allowed) (pads not_allowed) (copperpour not_allowed) (footprints allowed))
    (fill (thermal_gap 0.5) (thermal_bridge_width 0.5))
    (polygon (pts ${corners.map(([cx, cy]) => `(xy ${p.eaxy(cx, flip * cy)})`).join(' ')})))`

    const model = p.box_3dmodel_filename ? `
    (model ${p.box_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 13 18 3))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:mcu_e73_nrf52840"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-11.2)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "E73-2G4M08S1C" (at 0 ${y(0)} ${p.r}) (layer "${s}.Fab") (effects (font (size 1 1) (thickness 0.15))${justify}))
    (attr smd)
    (fp_rect (start -6.5 ${y(-9)}) (end 6.5 ${y(9)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_line (start -6.5 ${y(5.6)}) (end 6.5 ${y(5.6)}) (stroke (width 0.1) (type dash)) (layer "${s}.Fab"))
    (fp_text user "ANT" (at 0 ${y(7.3)} ${p.r}) (layer "${s}.Fab") (effects (font (size 1 1) (thickness 0.15))${justify}))
    (fp_circle (center 7.9 ${y(5.03)}) (end 8.1 ${y(5.03)}) (stroke (width 0.15) (type solid)) (fill solid) (layer "${s}.SilkS"))
    (fp_rect (start -7.75 ${y(-10.25)}) (end 8.35 ${y(9.25)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${pads}${model}
  )${antenna_keepout}
`
  }
}
