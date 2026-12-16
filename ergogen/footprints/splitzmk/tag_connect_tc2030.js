// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Tag-Connect TC2030-IDC-NL pads for flashing the bootloader over SWD: six
//  contact pads and three alignment holes, no part placed. From Tag-Connect's
//  "Footprint for TC2030-IDC-NL" drawing, rev B (2019-12-05), sheet 1: pads
//  0.787 mm on a 1.27 mm grid, non-plated alignment holes 0.991 mm, no solder
//  paste on the pads (note 3), and no tracks or vias in the area between the
//  pads (note 1). Note 2, no other track within 0.020" (0.508 mm) of a pad,
//  can't be a pad clearance: the pads are only 0.483 mm apart, so it's a board
//  design rule where the pads are placed, and a keep-out ring for the router.
//  This is the no-legs version: the clip version's four 2.37 mm holes cost
//  board space for a flash done once per half, and Tag-Connect's TC2030-CLIP
//  holds the cable through the alignment holes instead (note 5).
//
//  On the front, the origin is the pad array's center, viewed from above as
//  the drawing: pins 1, 3 and 5 in the bottom row from left to right, 2, 4 and
//  6 above them, one alignment hole on the left and two on the right. On the
//  back, the footprint is mirrored top to bottom.
//
// Params:
//  side: default is F for Front
//    the side the pads are on, either F or B.
//  VCC, SWDIO, RESET, SWCLK, GND, SWO: nets of pins 1 to 6, the pinout of
//    Tag-Connect's TC2030-CTX cable for ARM Cortex SWD.

module.exports = {
  params: {
    designator: 'J',
    side: 'F',
    VCC: { type: 'net', value: 'VCC' },
    SWDIO: { type: 'net', value: 'SWDIO' },
    RESET: { type: 'net', value: 'RESET' },
    SWCLK: { type: 'net', value: 'SWCLK' },
    GND: { type: 'net', value: 'GND' },
    SWO: { type: 'net', value: 'SWO' },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const pins = [
      ['1', -1.27, 0.635, 'VCC'], ['2', -1.27, -0.635, 'SWDIO'],
      ['3', 0, 0.635, 'RESET'], ['4', 0, -0.635, 'SWCLK'],
      ['5', 1.27, 0.635, 'GND'], ['6', 1.27, -0.635, 'SWO'],
    ]
    let pads = ''
    for (const [n, px, py, name] of pins) {
      pads += `
    (pad "${n}" connect circle (at ${px} ${y(py)} ${p.r}) (size 0.787 0.787) (layers "${s}.Cu" "${s}.Mask") ${p[name].str})`
    }
    for (const [hx, hy] of [[-2.54, 0], [2.54, -1.016], [2.54, 1.016]]) {
      pads += `
    (pad "" np_thru_hole circle (at ${hx} ${y(hy)} ${p.r}) (size 0.991 0.991) (drill 0.991) (layers "*.Cu" "*.Mask"))`
    }
    // Notes 1 and 2 as keep-outs a router sees, leaving one straight corridor out of
    // each pad for its own track. Freerouting holds tracks 0.2 mm off a keep-out, so
    // the ring reaches 0.35 mm past the pads for note 2's 0.508 mm, and a corridor
    // is 0.6 mm wide for a 0.15 mm track.
    const ring_x = 1.27 + 0.3935 + 0.35
    const ring_y = 0.635 + 0.3935 + 0.35
    const lane = 0.3
    const inner = 0.33
    const boxes = [[-ring_x, -inner, ring_x, inner]]
    for (const sign of [-1, 1]) {
      const [y0, y1] = [sign * inner, sign * ring_y]
      for (const [x0, x1] of [[-ring_x, -1.27 - lane], [-1.27 + lane, -lane], [lane, 1.27 - lane], [1.27 + lane, ring_x]]) {
        boxes.push([x0, y0, x1, y1])
      }
    }
    const keepout = boxes.map(([x0, y0, x1, y1]) => `
  (zone (net 0) (net_name "") (layers "${s}.Cu") (name "tc2030_pads") (hatch edge 0.5)
    (connect_pads (clearance 0)) (min_thickness 0.25) (filled_areas_thickness no)
    (keepout (tracks not_allowed) (vias not_allowed) (pads allowed) (copperpour allowed) (footprints allowed))
    (fill (thermal_gap 0.5) (thermal_bridge_width 0.5))
    (polygon (pts ${[[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([cx, cy]) => `(xy ${p.eaxy(cx, flip * cy)})`).join(' ')})))`).join('')
    return `
  (footprint "splitzmk:tag_connect_tc2030"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-2)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "TC2030-IDC-NL" (at 0 0 ${p.r}) (layer "${s}.Fab") (effects (font (size 0.6 0.6) (thickness 0.1))${justify}))
    (attr smd exclude_from_pos_files exclude_from_bom)
    (fp_text user "SWD" (at 0 ${y(2.1)} ${p.r}) (layer "${s}.SilkS") (effects (font (size 0.8 0.8) (thickness 0.12))${justify}))
    (fp_rect (start -3.3 ${y(-1.8)}) (end 3.3 ${y(2.8)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${pads}
  )${keepout}
`
  }
}
