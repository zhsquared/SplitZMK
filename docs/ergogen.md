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
| `points` | Key matrix (its lower row holds the thumb keys), the joystick spot with the stick, XIAO and 5-way positions, screw positions, and the mirror that makes the right half |
| `outlines` | PCB perimeter, switch cutouts, plates, mounting holes, and case profiles |
| `pcbs` | Footprints, pin assignments, and the board definitions |
| `cases` | Extrusions and cutouts for the bottom tray |

The source points are the left half, and `points.mirror` adds the right half as `mirror_` points. Every filter excludes the `mirror_` points, so outlines, plates and `splitzmk_left` use the left half only. `splitzmk_right` reuses each left footprint block through a YAML anchor with `asym: clone`, which places it on the mirrored points, and takes its outline from the `_right` outline parts, which repeat the left parts with `asym: clone`.

SplitZMK's own footprints (MIT) are in [`ergogen/footprints/splitzmk/`](../ergogen/footprints/splitzmk/): the XIAO nRF52840 Plus (front or back), the thumbstick, the Alps SKRH 5-way switch, the SOD-123 diode, the Alps SSSS811101 power switch, 0603 passives, the battery pads and silkscreen text. From the [`ceoloide` submodule](../.gitmodules) it uses only the MX switch and mounting hole, both MIT; several of the submodule's other footprints are CC BY-NC-SA 4.0.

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
| JSCAD and STL bottom tray | `cases/` |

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
| [`cases/`](../cases/) | Generated tray source and STL |
| [`docs/`](../docs/) | Generation guide, build guide, images |
| [`gerbers/`](../gerbers/) | Fabrication archives; check their routing/DRC status |
| [`kibot/`](../kibot/) | KiCad export/import, validation, and KiBot configuration |
| [`freerouting/`](../freerouting/) | Autorouter rules and logging configuration |
| [`reports/routing/`](../reports/routing/) | Saved machine-readable validation and investigation results |
| [`.github/workflows/`](../.github/workflows/) | Generation, routing, and artifact workflow |
