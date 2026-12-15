"""Dimensions of the parts SplitZMK models itself, shared by models/make_models.py and
kibot/check_stick.py. Lengths in mm, heights above the board's top face."""

# C&K THB Series datasheet: THB001P top and side views and "Rocker head dimension"
# (p. C-11); tilt from vertical (p. C-10, specifications).
THB_LEVER_TOP = 19.45
THB_PIVOT = 6.45
THB_TILT = 26.0
THB_SHAFT_DIAMETER = 4.0
THB_SHAFT_FLATS = 3.0
THB_SHAFT_BASE = 12.4
THB_BODY = 13.15
THB_BODY_TOP = 11.3
THB_DOME_DIAMETER = 9.1
THB_POT_WIDTH = 9.5
THB_POT_REACH = 9.4
THB_SWITCH_WIDTH = 8.6
THB_SWITCH_REACH = 11.6
# The switch housing's height isn't dimensioned; the side view shows it about half
# the body's.
THB_SWITCH_TOP = 6.0

# The stick cap: a cylinder whose top sits 1.5 mm above the lever top, its skirt
# 3 mm below, with a bore for the shaft and a shallow dish for the thumb.
STICK_CAP_DIAMETER = 10.0
STICK_CAP_ABOVE = 1.5
STICK_CAP_HEIGHT = 4.5
STICK_CAP_DISH_DEPTH = 0.6
STICK_CAP_DISH_SPAN = 8.0
STICK_CAP_EDGE_FILLET = 0.5
# FDM printers print holes small, so the printable caps come with the bore widened
# by each of these (diameter and width across flats); the one that grips is kept.
STICK_CAP_PRINT_CLEARANCES = (0.1, 0.2, 0.3)

# A Choc keycap's footprint is the MBK size (splitkb, MBK specifications). No height
# is published, so the block reaches 3.5 mm above the switch's top (8.05 mm in
# kiswitch's SW_Kailh_Choc_V1 model) and down to 6 mm.
CHOC_KEYCAP = (17.5, 16.5)
CHOC_KEYCAP_Z = (6.0, 8.05 + 3.5)
