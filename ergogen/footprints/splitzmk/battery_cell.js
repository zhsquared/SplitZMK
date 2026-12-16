// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// Description:
//  The outline of a flat LiPo cell lying on the case floor under the board, so
//  the board's 3D export, its 3D review and the fit check include the cell. It
//  has no pads: the cell's leads go to battery_pads. It stays out of the BOM and
//  the placement files.
//
//  Its 3D model is a 1 mm cube scaled to the cell, so the cell's size lives only
//  in these params.
//
// Params:
//  side: default is B for Back
//    the board face the cell lies under, either F or B.
//  width, length, thickness: default 40, 50, 2.5
//    the cell's size in mm along the footprint's x, y and z.
//  depth: default is 5
//    from the board's face to the case floor the cell lies on, in mm.
//  box_3dmodel_filename: default is ''
//    a 1 mm cube centered on the origin in x and y, from z 0 to 1, quoted, for
//    example '"${VAR}/box_1mm.step"'; no model if empty.

module.exports = {
  params: {
    designator: 'BAT',
    side: 'B',
    width: 40,
    length: 50,
    thickness: 2.5,
    depth: 5,
    box_3dmodel_filename: '',
  },
  body: p => {
    const s = p.side
    // KiCad mirrors a back footprint's x axis, so the text is mirrored to read correctly.
    const justify = s === 'B' ? ' (justify mirror)' : ''
    const w = p.width / 2
    const l = p.length / 2
    // The model's origin is its face nearest the board, so it moves away from the
    // board by the gap above the cell.
    const model = p.box_3dmodel_filename ? `
    (model ${p.box_3dmodel_filename}
      (offset (xyz 0 0 ${p.depth - p.thickness}))
      (scale (xyz ${p.width} ${p.length} ${p.thickness}))
      (rotate (xyz 0 0 0))
    )` : ''
    return `
  (footprint "splitzmk:battery_cell"
    (layer "${s}.Cu")
    ${p.at}
    (property "Reference" "${p.ref}" (at 0 0 ${p.r}) (layer "${s}.Fab") (effects (font (size 1 1) (thickness 0.15))${justify}))
    (attr board_only exclude_from_pos_files exclude_from_bom)
    (fp_rect (start ${-w} ${-l}) (end ${w} ${l}) (stroke (width 0.1) (type solid)) (fill none) (layer "${s}.Fab"))${model}
  )
`
  }
}
