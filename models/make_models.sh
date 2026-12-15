#!/bin/sh
# Writes models/*.step from models/parts.py with FreeCAD's freecad.cmd.
set -eu
cd "$(dirname "$0")"
# The FreeCAD snap reads and writes only its own folder, so the work happens there.
stage=${SPLITZMK_FIT_STAGE:-$HOME/snap/freecad/common/splitzmk-fit}/models
mkdir -p "$stage"
cp parts.py make_models.py "$stage/"
SPLITZMK_MODELS_DIR="$stage" freecad.cmd -c "exec(open('$stage/make_models.py').read())"
for name in thb001p stick_cap_10mm choc_keycap_1u; do
    cp "$stage/$name.step" "$name.step"
done
