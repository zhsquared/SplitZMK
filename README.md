<h1 align="center">S P L I T Z M K</h1>

<p align="center">A split wireless keyboard running <a href="https://zmk.dev">ZMK</a>, defined in code with <a href="https://github.com/ergogen/ergogen">Ergogen</a> and routed with <a href="https://github.com/freerouting/freerouting">Freerouting</a>.</p>

<p align="center">
  <a href="https://ergogen.xyz?github=zhsquared/SplitZMK">
    <img src="docs/images/edit-on-ergogen.svg" alt="Edit on Ergogen" width="224" height="48">
  </a>
</p>

SplitZMK starts from [Corney Island](https://github.com/ceoloide/corney-island) by [ceoloide](https://github.com/ceoloide), a Corne-compatible split, and keeps its build pipeline and column stagger.

## Contents

- [`ergogen/config.yaml`](ergogen/config.yaml): the design source (layout, outlines, footprints, nets, case).
- [Generation guide](docs/ergogen.md): local setup, generating the boards, routing and fabrication exports.
- [Bill of materials](docs/bom.md): parts for the breadboard test and for both halves, with part numbers.
- [Hardware test](docs/hardware-test.md): testing the XIAOs, a stick and the firmware on breadboards before ordering PCBs.
- [Keymap tests](docs/keymap-tests.md): the keymap run with simulated key presses, in Docker.
- [Renode tests](docs/renode.md): the left half's real firmware on a simulated nRF52840, with the key matrix, stick and battery modeled.
- [Bluetooth tests](docs/ble-tests.md): both halves and a test host on a simulated Bluetooth radio, with right-half keys and stick motion reaching the host.
- [Design rationale](docs/rationale.md): why each feature is there, which other boards do the same, and when it was decided.
- [Battery life](docs/battery-life.md): each half's estimated battery life, from ZMK's power model plus the XIAO and the stick.
- [Verification](docs/verification.md): everything that has to be right for a half to work, what checks it before the parts are bought, and what's still open.
- [Routing export notes](kibot/DSN_EXPORT.md): how boards go to Freerouting and back.
- [`firmware/`](firmware/): the ZMK firmware: shield, keymap and settings.
- Generated outputs: [KiCad boards](pcbs/), [Gerber archives](gerbers/) with JLCPCB's parts and placement files, [plate outlines](outlines/), [trays](cases/) to print. [`kibot/print_1to1.sh`](kibot/print_1to1.sh) prints the boards and plate at actual size.

## Boards

Each half has 18 keys in 5 staggered columns. The pinky, index and inner columns are 4 keys tall, and the bottom keys of the index and inner columns are the thumb keys, in line with their columns. The ring and middle columns are 3 keys tall, leaving a spot under them for a 5-way switch (under the ring column) and a thumbstick (under the middle column).

SplitZMK has a left and a right PCB, `splitzmk_left` and `splitzmk_right`; Ergogen mirrors the left half to make the right. Both are four-layer boards whose inner layers are solid ground, so every trace runs over a ground plane. The halves connect over Bluetooth, and each takes MX switches in hot-swap sockets, except its two thumb keys, which take low-profile Kailh Choc switches in their own hot-swap sockets.

Each board is single-sided. The switches, the thumbstick, an Alps SKRHADE010 5-way switch and the 5-way's five diodes sit on top. The thumbstick fits a C&K THB001P or an Alps RKJXV122400R. The hot-swap sockets, the key diodes, the power switch and the stick's axis filters sit on the bottom, with two pads for the battery leads. A Seeed XIAO nRF52840 is soldered flat to the bottom by its edge pads, under the 5-way, with its USB-C port on the board's bottom edge; it hangs 4.55 mm below the board, USB-C included.

The plates are generated for the left hand; flip them for the right. Each half has its own tray, `cases/splitzmk_left_tray.stl` and `cases/splitzmk_right_tray.stl`: the right XIAO is the same part as the left, not a mirror image, so the right tray isn't the left one mirrored. A tray's floor sits 5 mm below the board, which holds the XIAO and, under the sockets, a 2.5 mm battery; its walls have openings for the USB-C port and the power switch, and its floor a pin hole up to the XIAO's reset button.

| Left, top | Right, top |
| --- | --- |
| ![SplitZMK left PCB, top](docs/images/splitzmk_left_autorouted-top.png) | ![SplitZMK right PCB, top](docs/images/splitzmk_right_autorouted-top.png) |

## Build

Needs Node.js 24 or newer, npm, Git and Docker.

```sh
git clone --recurse-submodules https://github.com/zhsquared/SplitZMK.git
cd SplitZMK
npm ci --ignore-scripts
./build.sh
```

`./build.sh` builds both boards and the plates, and checks each board's wiring against the firmware before routing it ([netlist check](docs/ergogen.md#netlist-check)). The [generation guide](docs/ergogen.md) covers each step.

## 3D models

Every footprint links a 3D model, so KiCad's 3D viewer and STEP export show the assembled board: switches, Kailh sockets, keycaps, the XIAO, the thumbstick, the 5-way switch, the power switch, diodes and filter parts.

- **Where the models come from:** KiCad's own library (`${KICAD9_3DMODEL_DIR}`) for the diodes and 0603 parts. SplitZMK's own models, the thumbstick, its 10 mm cap, the Choc keycap and a 1 mm cube the battery's footprint scales to its size, are in [`models/`](models/), drawn from their datasheets by [`models/make_models.sh`](models/make_models.sh) (FreeCAD) from the dimensions in [`models/parts.py`](models/parts.py); it also writes the stick cap to print, in [`models/print/`](models/print/). The 5-way's stem and cap are Harite's, stacked into one model by `fetch_3d_models.sh`. The rest are from their makers, through the `SPLITZMK_3DMODELS` path variable. They keep their makers' licenses, so they aren't committed.
- **Fetching them:** [`fetch_3d_models.sh`](fetch_3d_models.sh) downloads them into a `3D models` folder beside the repository, or into `$SPLITZMK_3DMODELS` if it's set.
- **Making KiCad find them:** point the `SPLITZMK_3DMODELS` path variable at that folder (Preferences > Configure Paths).
- **The stick:** C&K publishes no THB001P model we could download, so `models/thb001p.step` is drawn from its datasheet drawing (C&K THB Series datasheet, p. C-11): body, pots, push switch and shaft, upright.
- **Fit check:** [`kibot/check_fit.sh`](kibot/check_fit.sh) checks every part against every other, with the switch plate and standoffs added, and fails on any overlap ([verification](docs/verification.md#physical-fit)).
- **Reviewing in 3D:** [`kibot/review_3d.sh`](kibot/review_3d.sh) `[board]` exports a routed board with every model and opens it in FreeCAD, with each stick's cap added at full tilt, in red, toward the keycap it comes closest to. [`kibot/check_stick.sh`](kibot/check_stick.sh) measures the same tilt for several cap sizes ([verification](docs/verification.md#physical-fit)).

## Firmware

ZMK v0.3 firmware for the XIAO nRF52840 (ZMK board `seeeduino_xiao_ble`) is in [`firmware/`](firmware/):

- [`firmware/boards/shields/splitzmk/`](firmware/boards/shields/splitzmk/): the shield. It holds the key matrix, the thumbsticks, the 5-way switches, the left/right split, and battery reporting through the XIAO's divider.
- [`firmware/boards/arm/splitzmk/`](firmware/boards/arm/splitzmk/): ZMK boards `splitzmk_left` and `splitzmk_right` for the next board, with the nRF52840 on the PCB in an Ebyte E73 module. They share the shield's matrix transform, split settings and keymap, and set the module's own pins: the key matrix, the stick, a MAX17048 fuel gauge on I2C for battery reporting, an RGB status LED and the reset pin. The PCB for them isn't built yet.
- [`firmware/splitzmk.keymap`](firmware/splitzmk.keymap): the keymap.
- [`firmware/splitzmk.conf`](firmware/splitzmk.conf): settings (pointing, the stick driver, sleep, battery levels).
- [`firmware/west.yml`](firmware/west.yml): ZMK, plus [zmk-joystick](https://github.com/FredForte/zmk-joystick) for its `analog-axis-hires` stick driver and, for the E73 boards' status LED, [zmk-rgbled-widget](https://github.com/caksoylar/zmk-rgbled-widget)'s ZMK v0.3 branch.

The [Firmware workflow](.github/workflows/firmware.yml) builds it on every push that changes `firmware/`. The `firmware` artifact on the run's page holds one `.uf2` file per half, plus `settings_reset`, for the XIAO and for the E73 boards. The `-logging` builds of each half also log over USB serial, for the [hardware test](docs/hardware-test.md).

The [keymap tests](docs/keymap-tests.md) run the keymap with simulated key presses (home-row mods, layers, mouse keys, the 5-ways) and check the keys it sends: `firmware/tests/run.sh`. The Firmware workflow runs them too.

The [Renode tests](docs/renode.md) run the left half's real firmware on a simulated nRF52840: they press keys through the matrix, move the stick, set the battery voltage and check what the firmware does: `firmware/sim/run.sh`.

The [Bluetooth tests](docs/ble-tests.md) run both halves and a test host on a simulated Bluetooth radio, paired and encrypted, and check that the right half's keys and stick motion reach the host through the left half: `firmware/tests/ble/run.sh`.

To flash a half:

1. Plug in the half's XIAO by USB-C.
2. Double-press the XIAO's reset button. It shows up as a USB drive.
3. Copy that half's `.uf2` file to the drive: `splitzmk_left-seeeduino_xiao_ble-zmk.uf2` or `splitzmk_right-seeeduino_xiao_ble-zmk.uf2`.

The left half connects to the computer and to the right half; pair the computer with "SplitZMK". If the halves won't connect to each other, flash `settings_reset` to both halves, then their own firmware again.

The keymap comes from the YMDK SZR36 Vial layout: Colemak-DH with home-row mods and four layers (Base, Num, Sym, Mouse).

- The SZR36's three thumb keys per half map, outer to inner, onto the pinky's fourth key, the index thumb key and the inner thumb key: Esc, Tab, Backspace on the left; Space, Delete, Enter on the right.
- **Sticks:** the left stick scrolls and the right stick moves the cursor; the right stick's motion reaches the computer through the left half. Pressing the left stick right-clicks and pressing the right stick left-clicks, on every layer.
- **5-way switches:** arrow keys on both halves, with Enter on press, on every layer.
- The Sym layer (hold Tab or Delete) adds Bluetooth profiles 0 to 3 on the right top row, and Bluetooth clear and USB/Bluetooth toggle on the right home row.

| XIAO pin | Use |
| --- | --- |
| D2 to D5 | Rows R0 to R3 |
| D6 to D10 | Columns C1 to C5 |
| D0, D1 (analog AIN0, AIN1) | Joystick X and Y, each through a 1 kΩ and 1 nF filter |
| NFC2 (P0.10, pad on the XIAO's underside) | Powers the joystick's pots, so the firmware can switch them off |
| NFC1 (P0.09, pad on the XIAO's underside) | Row R4: the 5-way switch's common. Its five contacts reach columns C1 to C5 through diodes. |
| Matrix row R3, column C3 | Joystick press (the empty spot under the middle column) |
| BAT+ (pad on the XIAO's underside) | Battery through the power switch |
| P0.31, P0.14 (inside the XIAO) | Battery voltage reading |

## Credits

- [Corney Island](https://github.com/ceoloide/corney-island) by [ceoloide](https://github.com/ceoloide): the base design and build pipeline.
- [ceoloide's Ergogen footprints](https://github.com/ceoloide/ergogen-footprints), a Git submodule: the MX switch and mounting-hole footprints (MIT). Some of the library's other footprints are CC BY-NC-SA 4.0, so SplitZMK draws its own instead (`ergogen/footprints/splitzmk/`, MIT).
- [Corne / crkbd](https://github.com/foostan/crkbd) by [foostan](https://github.com/foostan) and [Samoklava](https://github.com/soundmonster/samoklava) by [soundmonster](https://github.com/soundmonster): Corney Island's foundations.
- [Ergogen](https://github.com/ergogen/ergogen) and [Freerouting](https://github.com/freerouting/freerouting).
- [zmk-joystick](https://github.com/FredForte/zmk-joystick) by FredForte (MIT): the firmware's stick driver, `analog-axis-hires` (Apache 2.0, from Zephyr's analog axis driver by Google and badjeff). It's fetched at build time, not copied in.

## License

[MIT](LICENSE). Based on Corney Island, Copyright (c) 2024 Marco Massarelli.
