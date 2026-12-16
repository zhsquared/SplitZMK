// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Molex Pico-EZmate vertical SMD header, 1.20 mm pitch: 78171-0002 (2 pins,
//  the battery) or 78171-0004 (4 pins, the USB daughterboard cable). Molex's
//  sales drawing (781710002_sd.pdf) wasn't reachable, so the land pattern
//  follows KiCad's library footprints generated from it
//  (Molex_Pico-EZmate_78171-000x_1x0x-1MP_P1.20mm_Vertical): signal pads
//  0.6 x 0.85 mm in a row, two 0.7 x 0.8 mm retention pads 1.15 mm past the
//  end pins on the other side. Cornholius places the 2-pin one at JLCPCB with
//  that footprint; the Unified Daughterboard S1 puts its 4-pin one at the same
//  positions with larger pads. The housing is 1.55 mm tall (Molex product data
//  sheet 0781710004, p. 1, "Description").
//
//  On the front, the origin is the middle of the pad row's span, the signal
//  pads are toward negative y and pin 1 is on the left. On the back, the
//  footprint is mirrored top to bottom.
//
// Params:
//  side: default is F for Front
//    the side to place the header on, either F or B.
//  pins: default is 4
//    2 or 4.
//  P1, P2, P3, P4: nets of the signal pins; the Unified Daughterboard's cable
//    carries 5V, D-, D+ and GND on pins 1 to 4 (UDB-S udb-s.kicad_pcb, J2).
//  MP: net of the two retention pads.
//  box_3dmodel_filename: default is ''
//    a 1 mm cube centered on the origin in x and y, from z 0 to 1, quoted, for
//    example '"${VAR}/box_1mm.step"', scaled to the housing; none if empty.

module.exports = {
  params: {
    designator: 'J',
    side: 'F',
    pins: 4,
    box_3dmodel_filename: '',
    P1: { type: 'net', value: 'P1' },
    P2: { type: 'net', value: 'P2' },
    P3: { type: 'net', value: 'P3' },
    P4: { type: 'net', value: 'P4' },
    MP: { type: 'net', value: 'GND' },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    if (p.pins !== 2 && p.pins !== 4) throw new Error('conn_pico_ezmate: pins must be 2 or 4')
    const pitch = 1.2
    const end = (p.pins - 1) / 2 * pitch
    const x = i => (-end + i * pitch).toFixed(4)

    let pads = ''
    for (let i = 0; i < p.pins; i++) {
      pads += `
    (pad "${i + 1}" smd roundrect (at ${x(i)} ${y(-1.875)} ${p.r}) (size 0.6 0.85) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p['P' + (i + 1)].str})`
    }
    for (const mx of [-(end + 1.15), end + 1.15]) {
      pads += `
    (pad "MP" smd roundrect (at ${mx.toFixed(4)} ${y(1.9)} ${p.r}) (size 0.7 0.8) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${p.MP.str})`
    }

    const body = end + 1.5
    const model = p.box_3dmodel_filename ? `
    (model ${p.box_3dmodel_filename}
      (offset (xyz 0 ${(-flip * 0.27).toFixed(4)} 0))
      (scale (xyz ${(2 * body).toFixed(4)} 4.5 1.55))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:conn_pico_ezmate"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(4)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "78171-000${p.pins}" (at 0 ${y(0.3)} ${p.r}) (layer "${s}.Fab") (effects (font (size 0.6 0.6) (thickness 0.1))${justify}))
    (attr smd)
    (fp_rect (start ${-body} ${y(-1.98)}) (end ${body} ${y(2.52)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_circle (center ${(-end - 0.6).toFixed(4)} ${y(-2.55)}) (end ${(-end - 0.45).toFixed(4)} ${y(-2.55)}) (stroke (width 0.15) (type solid)) (fill solid) (layer "${s}.SilkS"))
    (fp_rect (start ${-(body + 0.5)} ${y(-2.8)}) (end ${body + 0.5} ${y(3.02)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${pads}${model}
  )
`
  }
}
