# Sourced by the FreeCAD scripts: sets $stage, a folder FreeCAD can read and write.
# The FreeCAD snap reads only its own folder; other installs use a temp folder.
case $(command -v freecad.cmd || true) in
    /snap/*) stage=$HOME/snap/freecad/common/splitzmk-fit ;;
    *) stage=${TMPDIR:-/tmp}/splitzmk-fit ;;
esac
stage=${SPLITZMK_FIT_STAGE:-$stage}
mkdir -p "$stage"
