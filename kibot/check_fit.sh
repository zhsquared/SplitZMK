#!/bin/sh
# Checks every part of each routed board against every other part in FreeCAD, with
# the switch plate, the tray (cases/<board>_tray.stl) and the standoffs added:
#   kibot/check_fit.sh [board...]
# Needs kicad-cli, FreeCAD's freecad.cmd and the 3D models (fetch_3d_models.sh).
# Reports go to reports/fit/<board>-fit.md; the exit status is 1 on any collision or
# blocked access.
set -eu
cd "$(dirname "$0")/.."
: "${SPLITZMK_3DMODELS:=$(cd .. && pwd)/3D models}"
export SPLITZMK_3DMODELS
[ $# -gt 0 ] || set -- splitzmk_left splitzmk_right

. kibot/freecad_stage.sh
. kibot/tray_env.sh
mkdir -p reports/fit
cp kibot/check_fit.py kibot/check_netlist.py "$stage/"
kicad-cli pcb export step --board-only -o "$stage/frontplate.step" pcbs/frontplate.kicad_pcb > /dev/null
# The plate is drawn for the left hand; the right board mirrors the left about the
# line halfway between the two sticks.
mirror_x=$(python3 -c "
import sys
sys.path.insert(0, 'kibot')
from check_netlist import children, parse_sexpr
def stick_x(path):
    root = parse_sexpr(open(path).read())
    return float(children(next(f for f in children(root, 'footprint') if 'joystick' in f[1]), 'at')[0][1])
print((stick_x('pcbs/splitzmk_left.kicad_pcb') + stick_x('pcbs/splitzmk_right.kicad_pcb')) / 2)
")
status=0
for board in "$@"; do
    routed="pcbs/${board}_autorouted.kicad_pcb"
    kicad-cli pcb export step --subst-models -o "$stage/$board.step" "$routed" > /dev/null
    cp "$routed" "$stage/$board.kicad_pcb"
    cp "cases/${board}_tray.stl" "$stage/"
    case $board in *_right) mirror=$mirror_x ;; *) mirror= ;; esac
    SPLITZMK_FIT_BOARD="$stage/$board" SPLITZMK_FIT_PCB_LABEL="${board}_autorouted_PCB" \
        SPLITZMK_FIT_PLATE="$stage/frontplate.step" SPLITZMK_FIT_MIRROR_X="$mirror" \
        SPLITZMK_FIT_TRAY="$stage/${board}_tray.stl" freecad.cmd -c "exec(open('$stage/check_fit.py').read())" || status=1
    cp "$stage/$board-fit.md" "reports/fit/$board-fit.md"
done
exit $status
