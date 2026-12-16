// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  TI BQ24075 power-path LiPo charger in its RGT0016C package (VQFN-16, 3 x 3 mm).
//  Land pattern from TI's BQ2407x datasheet (SLUS810N), PDF p. 53, "Example Board
//  Layout", drawing 4222419/E: 0.6 x 0.24 mm pads at 0.5 mm pitch, pad rows 2.8 mm
//  apart, 0.05 mm corner radius, a 1.68 mm square exposed pad. Paste from p. 54,
//  "Example Stencil Design": the signal pads in full and 1.55 mm square on the
//  exposed pad. Pin names from Figure 7-3 and Table 7-1, pp. 8 and 9.
//
//  On the front, the origin is the package center, viewed from above: pins 1 to 4
//  down the left side, 5 to 8 along the bottom, 9 to 12 up the right side, 13 to
//  16 along the top. On the back, the footprint is mirrored top to bottom.
//
//  TI's optional vias in the exposed pad (p. 53) are left out: the datasheet asks
//  for them filled, plugged or tented under paste (note 5).
//
// Params:
//  side: default is B for Back
//    the side to place the chip on, either F or B.
//  TS, BAT, CE, EN2, EN1, PGOOD, VSS, CHG, OUT, ILIM, IN, TMR, SYSOFF, ISET:
//    nets of the pins of those names; VSS is also the exposed pad.
//  box_3dmodel_filename: default is ''
//    a 1 mm cube centered on the origin in x and y, from z 0 to 1, quoted, for
//    example '"${VAR}/box_1mm.step"', scaled to the 3 x 3 x 1 mm package; none if empty.

module.exports = {
  params: {
    // Written out as a string param: Ergogen reads a bare 'U' as its 1U unit, 19.05.
    designator: { type: 'string', value: 'U' },
    side: 'B',
    box_3dmodel_filename: '',
    TS: { type: 'net', value: 'TS' },
    BAT: { type: 'net', value: 'BAT' },
    CE: { type: 'net', value: 'CE' },
    EN2: { type: 'net', value: 'EN2' },
    EN1: { type: 'net', value: 'EN1' },
    PGOOD: { type: 'net', value: 'PGOOD' },
    VSS: { type: 'net', value: 'GND' },
    CHG: { type: 'net', value: 'CHG' },
    OUT: { type: 'net', value: 'OUT' },
    ILIM: { type: 'net', value: 'ILIM' },
    IN: { type: 'net', value: 'IN' },
    TMR: { type: 'net', value: 'TMR' },
    SYSOFF: { type: 'net', value: 'SYSOFF' },
    ISET: { type: 'net', value: 'ISET' },
  },
  body: p => {
    const s = p.side
    const flip = s === 'B' ? -1 : 1
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const y = v => (flip * v).toFixed(4)
    const names = ['TS', 'BAT', 'BAT', 'CE', 'EN2', 'EN1', 'PGOOD', 'VSS',
      'CHG', 'OUT', 'OUT', 'ILIM', 'IN', 'TMR', 'SYSOFF', 'ISET']
    const pad = (n, x, py, w, h) => `
    (pad "${n}" smd roundrect (at ${x.toFixed(4)} ${y(py)} ${p.r}) (size ${w} ${h}) (layers "${s}.Cu" "${s}.Paste" "${s}.Mask") (roundrect_rratio 0.2083) ${p[names[n - 1]].str})`
    let pads = ''
    for (let i = 0; i < 4; i++) {
      pads += pad(1 + i, -1.4, -0.75 + 0.5 * i, 0.6, 0.24)
      pads += pad(5 + i, -0.75 + 0.5 * i, 1.4, 0.24, 0.6)
      pads += pad(9 + i, 1.4, 0.75 - 0.5 * i, 0.6, 0.24)
      pads += pad(13 + i, 0.75 - 0.5 * i, -1.4, 0.24, 0.6)
    }
    pads += `
    (pad "17" smd rect (at 0 0 ${p.r}) (size 1.68 1.68) (layers "${s}.Cu" "${s}.Mask") ${p.VSS.str})
    (pad "" smd rect (at 0 0 ${p.r}) (size 1.55 1.55) (layers "${s}.Paste"))`

    const model = p.box_3dmodel_filename ? `
    (model ${p.box_3dmodel_filename}
      (offset (xyz 0 0 0))
      (scale (xyz 3 3 1))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:charger_bq24075"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 ${y(-2.6)} ${p.r}) (layer "${s}.SilkS") ${p.ref_hide} (effects (font (size 1 1) (thickness 0.15))${justify}))
    (property "Value" "BQ24075" (at 0 ${y(2.6)} ${p.r}) (layer "${s}.Fab") (effects (font (size 0.6 0.6) (thickness 0.1))${justify}))
    (attr smd)
    (fp_rect (start -1.5 ${y(-1.5)}) (end 1.5 ${y(1.5)}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))
    (fp_circle (center -2 ${y(-0.75)}) (end -1.9 ${y(-0.75)}) (stroke (width 0.15) (type solid)) (fill solid) (layer "${s}.SilkS"))
    (fp_rect (start -2.2 ${y(-2)}) (end 2 ${y(2)}) (stroke (width 0.05) (type solid)) (fill none) (layer "${s}.CrtYd"))${pads}${model}
  )
`
  }
}
