# Verification

Everything that has to be right for a SplitZMK half to work, what checks it before the parts are bought, and what's still open. Simulation can't settle all of it: the [hardware test](hardware-test.md) and the first assembled board finish the job.

**Checked** means a check runs today. **Open** names the check still to add.

## Parts and board

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| The parts exist | A part is out of stock or no longer made | Part numbers in the [bill of materials](bom.md); LCSC's listings, 2026-12-15: the diode, resistor and capacitor in stock by the hundred thousand, both Kailh hot-swap sockets at 0. JLCPCB's assembly library lists the diode, resistor and capacitor (Basic) and the Choc socket (Extended), but not the 5-way, power switch or stick, which are soldered by hand. The module board's chips, connectors, LEDs, crystal, inductor, MOSFETs and reset button were in stock at JLCPCB on 2026-12-15 | Partly. Open: the 0402 and 0603 passives' stock; JLCPCB's own stock of the sockets, which its parts list check shows at upload |
| The footprints match the parts | A pad in the wrong place; pin 1 or a rotation wrong | Our own footprints, drawn from each part's datasheet; KiCad's 3D view with every part's model; [`kibot/print_1to1.sh`](../kibot/print_1to1.sh) prints each board (top, and the bottom mirrored) and the switch plate at actual size, to hold real parts against | Partly. Open: JLCPCB's placement preview; holding the real parts against the printout |
| JLCPCB can make the board | A trace, gap or hole below JLCPCB's limits | Design-rule check with JLCPCB's two-layer limits (`kibot/configure_jlcpcb.py`), in `./build.sh`; the four-layer board keeps them, and JLCPCB's four-layer limits weren't checked. The same rules keep other copper 0.508 mm from the TC2030 pads (Tag-Connect's drawing, note 2) | Checked. Open: JLCPCB's Gerber viewer at upload, with all four copper layers |
| The board can be assembled | JLCPCB places a part rotated; a part JLCPCB can't place isn't planned for | [`kibot/jlcpcb_files.py`](../kibot/jlcpcb_files.py), in `./build.sh`: JLCPCB's parts list and placement file for each routed board, beside its Gerbers. JLCPCB places every part with an LCSC number, all on the bottom. By hand: the power switch, the stick and the 5-way. A part with neither an LCSC number nor a by-hand note fails the run | Files checked. Open: JLCPCB's placement preview at upload, above all the reverse-mount LEDs and the module's rotation |

## Circuit

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| Every connection | A key, diode, stick pin, module pin or power part on the wrong net, a diode turned around, or a charger set resistor of the wrong value | [Netlist check](ergogen.md#netlist-check), in `./build.sh` and CI: `python3 kibot/check_netlist.py pcbs/splitzmk_left.kicad_pcb` | Checked |
| Every connection routed | A net left unrouted | Routing check in `./build.sh`: `0 missing connections, 0 DRC errors` | Checked |

## Electricity

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| Power | The switch doesn't cut the battery; plugging in doesn't charge; a backward cell; battery life too short | Netlist check: the charger and its set resistors, the polarity MOSFET, the switch on SYSOFF and the MOSFET that holds it low on USB ([design rationale](rationale.md#charger)). [Battery life](battery-life.md): ZMK's own power model plus the XIAO's standby and the stick's polling | Wiring checked. Estimated for the XIAO board, half the time asleep: on the 500 mAh cell, the left half 59 days and the right half 326. Open: the estimate for the module board; a measurement on the first board |
| The stick's signal | The 1 kΩ and 1 nF filter hasn't settled when the ADC samples; the GPIO powering the pots sags | [`kibot/sim_stick_adc.py`](../kibot/sim_stick_adc.py), in CI's `stick-adc` job: ngspice runs one axis from the moment the driver drives the pots' power pin high (NFC2 on the XIAO, P1.09 on the module board) to the sample at 40 µs, over the pot's position (5% to 95%) and tolerance (10 kΩ ± 20%), the pin's output resistance (50, 200 and 800 Ω; standard drive guarantees VOH ≥ VDD − 0.4 V at 0.5 mA, nRF52840 Product Specification, GPIO electrical specification), and the SAADC's 2.5 pF sample capacitor starting at 0 V or VDD | Checked. Settling: at most 0.13 of a 12-bit code from the settled value. The GPIO's drop lowers the readings in proportion: near full travel by about 25 codes at 50 Ω, 100 at 200 Ω, and up to 360 at the guaranteed worst case. The center recalibrates at boot, but `in-max` must come from the hardware test's readings. The pin stays at standard drive; on the XIAO, Nordic marks NFC2 "Standard drive, low frequency I/O only" |
| NFC pins as GPIOs (XIAO board) | NFC2's pulses (stick power) reach NFC1 (the 5-way's row) | In NFC mode, the pads' protection shorts them above about 2 V apart (nRF52840 Product Specification v1.1, section 6.14.3, as quoted in Nordic DevZone thread 88707); `nfct-pins-as-gpios` (`splitzmk.dtsi`, line 50) turns that mode off on first boot. As GPIOs some leakage between them remains (INFC_LEAK; Nordic serves the PDF with its value only through its web app). Both are "Standard drive, low frequency I/O only" (up to 10 kHz; Product Specification, "Pin assignments"), as are the columns P1.11 to P1.15 | Partly. Open: the hardware test's check for stray 5-way presses while the stick moves. The module board leaves both NFC pins unused |
| Radio | Copper near the module's antenna shortens its range | A keep-out on all four layers under the E73's antenna end and 2 mm past it, on the board's bottom edge ([design rationale](rationale.md#antenna-keep-out)); the design check fails on any copper inside | Layout checked. Open: range on real hardware; the 5-way's pads sit on the top face just outside the keep-out |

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
| Every part against every other | Two parts overlap: keycaps, sockets, diodes, the module and its parts, the stick and its cap, the 5-way and its cap, the battery, the plate, the tray, the standoffs | [`kibot/check_fit.sh`](../kibot/check_fit.sh), run locally like the stick check: each routed board's 3D export, plus the switch plate (top 5 mm above the board; ai03's keyboard design wiki, "Switch Dimensions and Physical Specifications"), the board's tray (`cases/<board>_tray.stl`) and the standoffs from the tray floor through the board to the plate. Parts of one footprint may touch, the plate may touch the standoffs and hold the MX switches by their clips (up to 5 mm³; 0.85 mm³ each in kiswitch's model), the tray carries the standoffs and the battery, and the board is checked against the tray only. Any other overlap fails; under 0.25 mm is listed. Report: `reports/fit/<board>-fit.md` | Checked on the XIAO board: no collisions, no near misses, and every access probe cleared the tray. Open: the module board; the printed parts |
| The stick beside the keys | The stick's cap hits a keycap before the stick reaches full tilt | [`kibot/check_stick.sh`](../kibot/check_stick.sh), run locally (it needs `kicad-cli`, FreeCAD and the 3D models from `fetch_3d_models.sh`): it exports each routed board with its 3D models, puts a cylinder cap on the THB001P's lever (top 19.45 mm above the board), tilts it toward 24 directions about the stick's pivot (6.45 mm above the board; C&K THB Series datasheet, p. C-11, THB001P side view), and writes the tilt at the first keycap contact to `reports/fit/<board>.md` for caps of 10 to 16 mm. It fails when the 10 mm cap stops short of 26° | Checked. The 10 mm cap reaches 37.2° before it meets the MX keycap above the stick; 12 mm reaches 32.2°, 14 mm 27.3°, 16 mm 22.8°. To see it: `kibot/review_3d.sh` shows the cap at full tilt in FreeCAD. Open: printing the cap (`models/print/`, three bore sizes) and fitting it to a stick |
| The 5-way's cap | The cap doesn't fit the switch's stem; it hits the ring keycap, the stick's cap or the plate | Harite's stem and round cap (Harite was built on the same SKRHADE010; fetched by `fetch_3d_models.sh`): the stem's 2.1 mm square hole takes the switch's 2.37 mm round stem, and the stem rests on the switch's collar 3 mm above the board (Alps's model). The fit check includes it | Checked: no collisions or near misses. The cap's top is 11.8 mm above the board, level with the Choc thumb keycaps (11.55 mm) and about 9 mm below the stick's cap and the MX keycaps. Open: whether that height suits the digit that works it; printing it |
| The underside | The module, the sockets or the battery meet the tray; the power switch can't be reached | The fit check, with the tray's floor 5 mm below the board (`internal_distance_between_plates` in `ergogen/config.yaml`) and the battery as a 2.5 x 40 x 50 mm box (`battery_cell`) on the floor. An access probe must clear the tray: a 4 x 3 mm fingertip at the power switch's slider | Checked on the XIAO board: the battery cleared the sockets by about 0.5 mm. Open: the module board; the daughterboard's place and the reset button's opening, with the case; printing the trays |
| The hands | The layout is uncomfortable | [`kibot/print_1to1.sh`](../kibot/print_1to1.sh): each board and the plate at actual size | Open: print and try |

## Real parts

| What must be right | What can go wrong | Checked by | Status |
| --- | --- | --- | --- |
| The stick | Its directions and speeds; the battery reading stopping it | [Hardware test](hardware-test.md), on breadboards with no PCB | Open: order the breadboard parts |
| The 5-way | Which contact is up, left, down and right | The first assembled board (the hardware test uses stand-in buttons) | Open |

Only real hardware shows the radio's range, USB, the solder joints, and how the keys and stick feel.
