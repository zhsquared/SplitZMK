// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  A line of silkscreen text, mirrored on the back so it reads from that side.
//
// Params:
//  side: default is F for Front
//    the side to print on, either F or B.
//  text: default is ''
//    the text to print.
//  height, thickness: default 1 and 0.15 (mm)
//    the character height and stroke width.

module.exports = {
  params: {
    designator: 'TXT',
    side: 'F',
    text: '',
    height: 1,
    thickness: 0.15,
  },
  body: p => {
    const justify = p.side === 'B' ? ' (justify mirror)' : ''
    return `
  (footprint "splitzmk:silk_text"
    (layer "${p.side}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 0 ${p.r}) (layer "${p.side}.SilkS") hide (effects (font (size 1 1) (thickness 0.15))${justify}))
    (attr board_only exclude_from_pos_files exclude_from_bom)
    (fp_text user "${p.text}" (at 0 0 ${p.r}) (layer "${p.side}.SilkS") (effects (font (size ${p.height} ${p.height}) (thickness ${p.thickness}))${justify}))
  )
`
  }
}
