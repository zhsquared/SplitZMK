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

SplitZMK has a left and a right PCB, `splitzmk_left` and `splitzmk_right`; Ergogen mirrors the left half to make the right. The halves connect over Bluetooth, and each takes MX switches in hot-swap sockets.

Each board is single-sided. The switches, nice!nano and nice!view sit on top; the hot-swap sockets, diodes, power and reset switches, and JST-PH battery connector sit on the bottom.

The plates and bottom tray are generated for the left hand; flip them, or mirror the tray in the slicer, for the right.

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

`./build.sh` builds both boards and the plates. The [generation guide](docs/ergogen.md) covers each step.

## Firmware

The [Corney Island wireless ZMK shield](https://github.com/ceoloide/corney-island-wireless-zmk-shield) matches the current pinout.

## Credits

- [Corney Island](https://github.com/ceoloide/corney-island) by [ceoloide](https://github.com/ceoloide): the base design and build pipeline.
- [ceoloide's Ergogen footprints](https://github.com/ceoloide/ergogen-footprints): the footprint library, included as a Git submodule.
- [Corne / crkbd](https://github.com/foostan/crkbd) by [foostan](https://github.com/foostan) and [Samoklava](https://github.com/soundmonster/samoklava) by [soundmonster](https://github.com/soundmonster): Corney Island's foundations.
- [Ergogen](https://github.com/ergogen/ergogen) and [Freerouting](https://github.com/freerouting/freerouting).

## License

[MIT](LICENSE). Based on Corney Island, Copyright (c) 2024 Marco Massarelli.
