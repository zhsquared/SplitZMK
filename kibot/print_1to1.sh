#!/bin/sh
# Writes a 1:1 PDF of each routed board for printing at actual size: the top side,
# then the bottom mirrored to match the board turned over; and the switch plate, whose
# cutouts take real MX switches. kibot/print_1to1.sh [board...]
# Output: reports/print/<board>.pdf and frontplate.pdf. Print at 100% ("Actual size").
set -eu
cd "$(dirname "$0")/.."
[ $# -gt 0 ] || set -- splitzmk_left splitzmk_right
out=reports/print
mkdir -p "$out"

# KiCad plots on the board's large sheet; crop each page to the drawing plus 10 mm,
# without rescaling, so it prints whole on Letter or A4.
crop() {
    box=$(gs -q -dBATCH -dNOPAUSE -sDEVICE=bbox "$1" 2>&1 | sed -n 's/^%%HiResBoundingBox: //p')
    set -- "$1" "$2" $box
    margin=28.35
    width=$(echo "$5 - $3 + 2 * $margin" | bc)
    height=$(echo "$6 - $4 + 2 * $margin" | bc)
    gs -q -dBATCH -dNOPAUSE -sDEVICE=pdfwrite -dAutoRotatePages=/None -dFIXEDMEDIA -dDEVICEWIDTHPOINTS="$width" \
        -dDEVICEHEIGHTPOINTS="$height" -o "$2" \
        -c "<</PageOffset [$(echo "$margin - $3" | bc) $(echo "$margin - $4" | bc)]>> setpagedevice" -f "$1"
}
for board in "$@"; do
    routed="pcbs/${board}_autorouted.kicad_pcb"
    kicad-cli pcb export pdf --mode-single --black-and-white --drill-shape-opt 2 \
        --layers Edge.Cuts,F.Cu,F.Silkscreen,F.Fab,B.Silkscreen -o "$out/$board-top.pdf" "$routed" > /dev/null
    kicad-cli pcb export pdf --mode-single --black-and-white --drill-shape-opt 2 --mirror \
        --layers Edge.Cuts,B.Cu,B.Silkscreen,B.Fab -o "$out/$board-bottom.pdf" "$routed" > /dev/null
    crop "$out/$board-top.pdf" "$out/$board-top-cropped.pdf"
    crop "$out/$board-bottom.pdf" "$out/$board-bottom-cropped.pdf"
    pdfunite "$out/$board-top-cropped.pdf" "$out/$board-bottom-cropped.pdf" "$out/$board.pdf"
    rm "$out/$board"-top*.pdf "$out/$board"-bottom*.pdf
    # The outline's width, to check the printout's scale with a ruler.
    width=$(python3 -c "
import sys
sys.path.insert(0, 'kibot')
from check_netlist import children, parse_sexpr
root = parse_sexpr(open('$routed').read())
xs = [float(p[1]) for kind in ('gr_line', 'gr_arc') for g in children(root, kind)
      if children(g, 'layer')[0][1] == 'Edge.Cuts' for key in ('start', 'end', 'mid') for p in children(g, key)]
print(f'{max(xs) - min(xs):.1f}')
")
    echo "$out/$board.pdf: page 1 top, page 2 bottom (mirrored); the outline prints ${width} mm wide"
done
# The plate is drawn for the left hand; flip the printout for the right.
kicad-cli pcb export pdf --mode-single --black-and-white --layers Edge.Cuts \
    -o "$out/frontplate-sheet.pdf" pcbs/frontplate.kicad_pcb > /dev/null
crop "$out/frontplate-sheet.pdf" "$out/frontplate.pdf"
rm "$out/frontplate-sheet.pdf"
echo "$out/frontplate.pdf: the switch plate, left hand"

