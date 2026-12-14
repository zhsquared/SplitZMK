// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  Two surface pads for soldering a battery's leads straight to the board.
//  Being surface pads, nothing pokes through to the other face.
//
// Params:
//  side: default is B for Back
//    the side to place the pads on, either F or B.
//  BAT_P, BAT_N: nets of the positive and negative pads.

module.exports = {
  params: {
    designator: 'BT',
    side: 'B',
    BAT_P: { type: 'net', value: 'BAT_P' },
    BAT_N: { type: 'net', value: 'GND' },
  },
  body: p => {
    const s = p.side
    // KiCad mirrors a back footprint's x axis, so the text is mirrored to read correctly.
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const pad = (number, x, net) => `
    (pad "${number}" smd roundrect (at ${x} 0 ${p.r}) (size 2 3) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.25) ${net.str})`
    return `
  (footprint "splitzmk:battery_pads"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 -3 ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (attr smd)
    (fp_text user "+" (at 1.5 3 ${p.r}) (layer "${s}.SilkS") (effects (font (size 1.2 1.2) (thickness 0.18))${justify}))
    (fp_text user "-" (at -1.5 3 ${p.r}) (layer "${s}.SilkS") (effects (font (size 1.2 1.2) (thickness 0.18))${justify}))
    (fp_rect (start -2.75 -2) (end 2.75 2) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${pad('1', 1.5, p.BAT_P)}${pad('2', -1.5, p.BAT_N)}
  )
`
  }
}
