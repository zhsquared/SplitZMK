<h1 align="center">S P L I T Z M K</h1>

<p align="center">A split wireless keyboard running <a href="https://zmk.dev">ZMK</a>, defined in code with <a href="https://github.com/ergogen/ergogen">Ergogen</a> and routed with <a href="https://github.com/freerouting/freerouting">Freerouting</a>.</p>

<p align="center">
  <a href="https://ergogen.xyz?github=zhsquared/SplitZMK">
    <img src="docs/images/edit-on-ergogen.svg" alt="Edit on Ergogen" width="224" height="48">
  </a>
</p>

SplitZMK starts from [Corney Island](https://github.com/ceoloide/corney-island) by [ceoloide](https://github.com/ceoloide), a Corne-compatible split. The design in this repository is still Corney Island's v0.4 layout under SplitZMK's names; SplitZMK's own layout is in progress.

## Contents

- [`ergogen/config.yaml`](ergogen/config.yaml): the design source (layout, outlines, footprints, nets, case).
- [Generation guide](docs/ergogen.md): local setup, generating the boards, routing and fabrication exports.
- [Routing export notes](kibot/DSN_EXPORT.md): how boards go to Freerouting and back.
- Generated outputs: [KiCad boards](pcbs/), [Gerber archives](gerbers/), [plate outlines](outlines/), [bottom tray](cases/).

## Boards

Both boards are reversible, use a Pro Micro / nice!nano footprint, and currently take Choc v2 switches in hot-swap sockets.

| | Wired | Wireless |
| --- | --- | --- |
| Board | `splitzmk` | `splitzmk_wireless` |
| Connection between halves | TRRS | Bluetooth |
| Display footprint | SSD1306 OLED | nice!view |
| Additional hardware | Reset switch; per-key RGB and six underglow LEDs per half | Power and reset switches; JST-PH battery connector |

| Wireless, top | Wireless, bottom |
| --- | --- |
| ![SplitZMK wireless PCB, top](docs/images/splitzmk_wireless_autorouted-top.png) | ![SplitZMK wireless PCB, bottom](docs/images/splitzmk_wireless_autorouted-bottom.png) |

## Build

Needs Node.js 24 or newer, npm, Git and Docker.

```sh
git clone --recurse-submodules https://github.com/zhsquared/SplitZMK.git
cd SplitZMK
npm ci --ignore-scripts
./build.sh splitzmk_wireless
```

`./build.sh` with no arguments builds both boards and the plates. The [generation guide](docs/ergogen.md) covers each step.

## Firmware

- Wireless (ZMK): the [Corney Island wireless ZMK shield](https://github.com/ceoloide/corney-island-wireless-zmk-shield) matches the current pinout.
- Wired (QMK): the pinout matches crkbd v3.

## Credits

- [Corney Island](https://github.com/ceoloide/corney-island) by [ceoloide](https://github.com/ceoloide): the base design and build pipeline.
- [ceoloide's Ergogen footprints](https://github.com/ceoloide/ergogen-footprints): the footprint library, included as a Git submodule.
- [Corne / crkbd](https://github.com/foostan/crkbd) by [foostan](https://github.com/foostan) and [Samoklava](https://github.com/soundmonster/samoklava) by [soundmonster](https://github.com/soundmonster): Corney Island's foundations.
- [Ergogen](https://github.com/ergogen/ergogen) and [Freerouting](https://github.com/freerouting/freerouting).

## License

[MIT](LICENSE). Based on Corney Island, Copyright (c) 2024 Marco Massarelli.
