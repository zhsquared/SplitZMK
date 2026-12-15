# Verification

Everything that has to be right for a SplitZMK half to work, what checks it before the parts are bought, and what's still open. Simulation can't settle all of it: the [hardware test](hardware-test.md) and the first assembled board finish the job.

**Checked** means a check runs today. **Open** names the check still to add.

## Parts and board

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| The parts exist | A part is out of stock or no longer made | Part numbers in the [bill of materials](bom.md) | Open: check stock on LCSC when ordering |
| The footprints match the parts | A pad in the wrong place; pin 1 or a rotation wrong | Our own footprints, drawn from each part's datasheet; KiCad's 3D view with every part's model | Partly. Open: JLCPCB's placement preview; a 1:1 printout held against the real parts |
| JLCPCB can make the board | A trace, gap or hole below JLCPCB's limits | Design-rule check with JLCPCB's two-layer limits (`kibot/configure_jlcpcb.py`), in `./build.sh` | Checked. Open: JLCPCB's Gerber viewer at upload |
| The board can be assembled | JLCPCB places a part rotated; the XIAO's battery and NFC pads are hard to solder through their holes | | Open: JLCPCB's parts and placement files (not made yet), then its placement preview |

## Circuit

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| Every connection | A key, diode, stick pin or XIAO pin on the wrong net, or a diode turned around | [Netlist check](ergogen.md#netlist-check), in `./build.sh` and CI: `python3 kibot/check_netlist.py pcbs/splitzmk_left.kicad_pcb` | Checked |
| Every connection routed | A net left unrouted | Routing check in `./build.sh`: `0 missing connections, 0 DRC errors` | Checked |

## Electricity

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| Power | The battery bypasses the power switch; battery life too short | Netlist check: battery through the switch to the XIAO's BAT+. [Battery life](battery-life.md): ZMK's own power model plus the XIAO's standby and the stick's polling | Wiring checked. Estimated: the left half 14 days on 110 mAh and 25 on 200 mAh, half the time asleep; the right half months. Open: a measurement on the first board |
| The stick's signal | The 1 kΩ and 1 nF filter hasn't settled when the ADC samples; the GPIO powering the pots sags | [`kibot/sim_stick_adc.py`](../kibot/sim_stick_adc.py), in CI's `stick-adc` job: ngspice runs one axis from the moment the driver drives NFC2 high to the sample at 40 µs, over the pot's position (5% to 95%) and tolerance (10 kΩ ± 20%), NFC2's output resistance (50, 200 and 800 Ω; standard drive guarantees VOH ≥ VDD − 0.4 V at 0.5 mA, nRF52840 Product Specification, GPIO electrical specification), and the SAADC's 2.5 pF sample capacitor starting at 0 V or VDD | Checked. Settling: at most 0.13 of a 12-bit code from the settled value. The GPIO's drop lowers the readings in proportion: near full travel by about 25 codes at 50 Ω, 100 at 200 Ω, and up to 360 at the guaranteed worst case. The center recalibrates at boot, but `in-max` must come from the hardware test's readings. Open: NFC2 at high drive would cut the drop |
| NFC pins as GPIOs | NFC2's pulses (stick power) leak into NFC1 (the 5-way's row) | Renode (logic only) | Open: read INFC_LEAK in Nordic's nRF52840 Product Specification; the hardware test checks it on real XIAOs |
| Radio | Copper behind the XIAO's antenna shortens its range | Seeed's 3D model places the chip antenna (ANT1) at the module's far end, about 1.3 mm from the board's bottom copper. A keep-out there holds tracks and vias 2 mm clear ([PR #22](https://github.com/zhsquared/SplitZMK/pull/22)) | Layout checked. Open: range on real hardware; the 5-way switch's pads sit on the top face nearby |

## Firmware

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| The keymap | A wrong key, layer or hold-tap | [Keymap tests](keymap-tests.md): `firmware/tests/run.sh` | Checked |
| The firmware on the chip | Boot, settings, the matrix, the 5-way, the stick, the battery reading | [Renode tests](renode.md): `firmware/sim/run.sh` | Checked |
| The halves and a computer over Bluetooth | Pairing; right-half keys and stick motion reaching the computer | [Bluetooth tests](ble-tests.md): `firmware/tests/ble/run.sh` | Checked |
| The firmware matches the board | The firmware reads a pin the board doesn't wire | Netlist check | Checked |
| Sleep and wake | A key doesn't wake the board from deep sleep, which starts after 30 idle minutes on battery (`firmware/splitzmk.conf`, lines 10 to 12) | [Renode tests](renode.md), "Sleeps On Battery With Every Key Able To Wake It": with USB power hidden, ZMK writes System OFF; every row then senses a high level with its pull-down and every column drives high, so any key raises the DETECT that wakes the chip | Checked, up to the wake itself, which Renode doesn't model. Open: the hardware test's battery run |
| USB | Typing over USB; flashing | | Real hardware only |

## Physical fit

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| Every part against every other | Two parts overlap: keycaps, sockets, diodes, the XIAO, the stick and its cap, the 5-way, the plate, the standoffs | [`kibot/check_fit.sh`](../kibot/check_fit.sh), run locally like the stick check: each routed board's 3D export, plus the switch plate (top 5 mm above the board; ai03's keyboard design wiki, "Switch Dimensions and Physical Specifications") and the standoffs from board to plate. Parts of one footprint may touch, the plate may touch the standoffs and hold the MX switches by their clips (up to 5 mm³; 0.85 mm³ each in kiswitch's model), and the board is left out. Any other overlap fails; under 0.25 mm is listed. Report: `reports/fit/<board>-fit.md` | Checked. Both boards: no collisions, no near misses. Open: the underside, once the case is designed; the 5-way cap |
| The stick beside the keys | The stick's cap hits a keycap before the stick reaches full tilt | [`kibot/check_stick.sh`](../kibot/check_stick.sh), run locally (it needs `kicad-cli`, FreeCAD and the 3D models from `fetch_3d_models.sh`): it exports each routed board with its 3D models, puts a cylinder cap on the THB001P's lever (top 19.45 mm above the board), tilts it toward 24 directions about the stick's pivot (6.45 mm above the board; C&K THB Series datasheet, p. C-11, THB001P side view), and writes the tilt at the first keycap contact to `reports/fit/<board>.md` for caps of 10 to 16 mm. It fails when the 10 mm cap stops short of 26° | Checked. The 10 mm cap reaches 37.2° before it meets the MX keycap above the stick; 12 mm reaches 32.2°, 14 mm 27.3°, 16 mm 22.8°. To see it: `kibot/review_3d.sh` shows the cap at full tilt in FreeCAD. Open: the printed cap |
| The 5-way's cap | The switch's stem stops 5 mm above the board, far below the keycaps | | Open: a tall cap, then the same collision check |
| The underside | The XIAO hangs 4.55 mm below the board, more than the 4 mm the current case settings leave above the bottom plate (`internal_distance_between_plates` in `ergogen/config.yaml`); room for the battery; reaching the reset button | | Open: the case design, then a 3D-printed case |
| The hands | The layout is uncomfortable | | Open: a 1:1 printout |

## Real parts

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| The stick | Its directions and speeds; the battery reading stopping it | [Hardware test](hardware-test.md), on breadboards with no PCB | Open: order the breadboard parts |
| The 5-way | Which contact is up, left, down and right | The first assembled board (the hardware test uses stand-in buttons) | Open |

Only real hardware shows the radio's range, USB, the solder joints, and how the keys and stick feel.
