# Sourced by the FreeCAD scripts: exports where the tray sits under the board, from
# ergogen/config.yaml: its floor's thickness, the depth from the board's back to the
# floor, and the x shift Ergogen moves it by.
eval "$(python3 -c "
import yaml
config = yaml.safe_load(open('ergogen/config.yaml'))
units = config['units']
shift = config['cases']['splitzmk_left_tray'][0]['shift']
print('export SPLITZMK_FIT_TRAY_FLOOR=%s SPLITZMK_FIT_TRAY_DEPTH=%s SPLITZMK_FIT_TRAY_SHIFT_X=%s'
      % (units['bottom_plate_thickness'], units['internal_distance_between_plates'], shift[0]))
")"
