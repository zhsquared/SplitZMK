# Generating SplitZMK with Ergogen

The design source is [`ergogen/config.yaml`](../ergogen/config.yaml). Generated KiCad files, outlines, and case files are checked in so the design can be inspected without installing the generator.

## Edit in the browser

[![Edit on Ergogen](images/edit-on-ergogen.svg)](https://ergogen.xyz?github=zhsquared/SplitZMK)

This link loads `zhsquared/SplitZMK` from GitHub into the Ergogen GUI. It opens the published repository version; local changes in your checkout are not included. The GUI’s repository loader supports `ergogen/config.yaml`, local footprint files, and footprint submodules.

Use the editor to change the configuration and inspect generated geometry. Browser generation and the local routing/fabrication pipeline are separate steps.

## How the source is organized

| YAML section | What it defines |
| --- | --- |
| `meta` | Board name, revision, switch footprint, and active switch preset |
| `presets` | MX switch dimensions and the component offsets that depend on the switch |
| `units` | Shared dimensions, trace widths, mounting hardware, and case parameters |
| `points` | Key matrix (its lower row holds the thumb keys), the joystick spot with the stick, module and 5-way positions, screw positions, and the mirror that makes the right half |
| `outlines` | PCB perimeter, switch cutouts, plates, mounting holes, and case profiles |
| `pcbs` | Footprints, pin assignments, and the board definitions |
| `cases` | Extrusions and cutouts for the trays, one per half |

The source points are the left half, and `points.mirror` adds the right half as `mirror_` points. Every filter excludes the `mirror_` points, so outlines, plates and `splitzmk_left` use the left half only. `splitzmk_right` reuses each left footprint block through a YAML anchor with `asym: clone`, which places it on the mirrored points, and takes its outline from the `_right` outline parts, which repeat the left parts with `asym: clone`.

SplitZMK's own footprints (MIT) are in [`ergogen/footprints/splitzmk/`](../ergogen/footprints/splitzmk/): the Ebyte E73 module (with a keep-out on every layer under its antenna end), the BQ24075 charger, the MAX17048 fuel gauge, the 32.768 kHz crystal, Molex Pico-EZmate headers, Tag-Connect TC2030 pads, the Panasonic EVQPUC reset button, reverse-mount 1206 LEDs, SOT-23 parts, the thumbstick, the Kailh Choc hot-swap switch for the thumb keys (after the MIT keyswitch-kicad-library's Choc footprint), the Alps SKRH 5-way switch, the SOD-123 diode, the Alps SSSS811101 power switch, 0402 and 0603 passives, and silkscreen text. Each one's source drawing is named in its header. From the [`ceoloide` submodule](../.gitmodules) it uses only the MX switch and mounting hole, both MIT; several of the submodule's other footprints are CC BY-NC-SA 4.0.

## Local setup

Use **Node.js 24 or newer**, npm, and Git. The build uses the Ergogen fork declared in [`package.json`](../package.json); `package-lock.json` records the resolved dependency versions.

```sh
git clone --recurse-submodules https://github.com/zhsquared/SplitZMK.git
cd SplitZMK
npm ci --ignore-scripts
git submodule update --init --recursive
```

For an existing clone, run the last two commands from its root. `--ignore-scripts` avoids this repository’s postinstall hook, which updates the footprint submodule with `--remote`. The explicit submodule command above uses the revision recorded in the checkout.

## Generate geometry and PCBs

From the repository root:

```sh
npm run build
```

This runs Ergogen on the `ergogen/` directory and converts the generated bottom tray from JSCAD to STL.

| Output | Location |
| --- | --- |
| Keyboard and plate KiCad PCBs | `pcbs/` |
| SVG and DXF outlines | `outlines/` |
| JSCAD and STL trays | `cases/` |

For extra debug outputs, use `npm run debug`. To regenerate when YAML or JavaScript changes, use `npm run watch:build` or `npm run watch:debug`.

**Generation replaces output files.** Save or commit manual edits before running these commands. Make persistent layout and footprint changes in the YAML or footprint source, then regenerate.

## Change the design

The source selects `presets.mx` through `meta.switch` and the `ceoloide/switch_mx` footprint through `meta.footprint`, with hot-swap sockets on the bottom face.

Changing switch family requires coordinating the preset, footprint, footprint parameters, plate cutouts, and component clearances.

Spacing comes from `ks` and `kp`; column stagger, the lower row and the joystick spot are defined in `points`, and the spot's size in `units`. Case dimensions are in `units` and its construction is in `cases`. Changes to spacing, stagger, the joystick spot, mounting holes, or outlines need the plates and case rechecked.

## Routing and fabrication

The geometry build does not complete the PCB routing or validate manufacturing files. The full pipeline requires **Docker** in addition to the local Node dependencies:

```sh
docker pull ceoloide/ergogen-freerouting:k9_e4.3.0-568d7ae_f2.6.0
./build.sh
```

The script regenerates the design, processes the shared plates, applies board rules, exports DSN files, runs Freerouting, imports the routes, and checks connectivity and KiCad DRC. KiBot creates previews and fabrication outputs. The routing image, timeout, and neckdown settings are documented in [DSN export and build integration](../kibot/DSN_EXPORT.md#build-integration).

### Netlist check

Before routing, [`kibot/check_netlist.py`](../kibot/check_netlist.py) checks each board's wiring against the firmware in `firmware/`, and a mismatch fails that board. It follows the nets the way current flows:

- **Matrix:** every key switch, the stick's press and each 5-way contact reaches exactly one firmware column and one firmware row, through its own diode pointing from the column toward the row. Each lands on a transform position, and the keymap's order matches where the keys physically sit.
- **5-way:** each direction's keymap binding matches the way that contact points, when it's an arrow key.
- **Stick:** each axis runs from the pot's wiper through a resistor to the ADC pin the firmware reads, with a capacitor to ground. The pots are powered from the pin the firmware switches.
- **LEDs and fuel gauge:** each status LED's firmware pin reaches its anode through a resistor, and the gauge's I2C pins are the firmware's.
- **Power:** the daughterboard header's pins, the charger's supply and its set resistors' values (`CHARGER_RESISTORS`, from the [design rationale](rationale.md#charger)), the battery's polarity MOSFET, the power switch on SYSOFF with the MOSFET that holds it low on USB, the DC-DC inductor, the crystal, the SWD pads, the reset button and the charging LED.
- **Module pins:** every GPIO wired to another part is one the firmware uses.

It needs only Python 3, no KiCad, and writes a report with the full key table to `reports/netlist/<board>.md`:

```sh
python3 kibot/check_netlist.py pcbs/splitzmk_left.kicad_pcb
```

The Firmware workflow runs it too, against the committed boards, so a firmware change that breaks the match fails there. `kibot/tests/test_check_netlist.py` breaks the design on purpose (a reversed diode, swapped rows, a wrong ADC channel) to show each kind of mismatch is caught.

`build.sh` clears `outlines/`, `pcbs/`, `points/`, `source/`, and `cases/` before regeneration. It preserves existing custom `.kicad_dru` rules and files matching `pcbs/*_manually_routed*`; other manual edits in those output directories are not preserved.

The generated source boards are `splitzmk_left.kicad_pcb` and `splitzmk_right.kicad_pcb`; the imported routing results add `_autorouted`. Source-board Gerbers can be exported before routing. Autorouted fabrication exports require the post-route check to pass; diagnostic previews may exist even when it fails.

The batch continues after individual board failures and can exit with status zero while printing `Boards requiring attention`.

**Inspect the reports and final board before ordering.**

## Repository map

| Path | Purpose |
| --- | --- |
| [`ergogen/`](../ergogen/) | Parametric source and footprint scripts |
| [`pcbs/`](../pcbs/) | KiCad boards, projects, and custom rules |
| [`outlines/`](../outlines/) | Generated SVG/DXF geometry |
| [`cases/`](../cases/) | Generated tray sources and STL files |
| [`docs/`](../docs/) | Generation guide, build guide, images |
| [`gerbers/`](../gerbers/) | Fabrication archives; check their routing/DRC status |
| [`kibot/`](../kibot/) | KiCad export/import, validation, and KiBot configuration |
| [`freerouting/`](../freerouting/) | Autorouter rules and logging configuration |
| [`reports/routing/`](../reports/routing/) | Saved machine-readable validation and investigation results |
| [`.github/workflows/`](../.github/workflows/) | Generation, routing, and artifact workflow |
