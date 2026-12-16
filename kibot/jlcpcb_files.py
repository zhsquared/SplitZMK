#!/usr/bin/env python3
"""Write JLCPCB's assembly files for a routed board: the parts list (BOM) and the
placement list (CPL), beside its Gerbers.

Reads the positions KiCad exports (`kicad-cli pcb export pos`, CSV in mm, both sides,
in the page frame the Gerbers also use) and keeps the parts JLCPCB can place, with
their LCSC numbers from docs/bom.md. Parts JLCPCB doesn't stock are soldered by hand
and listed when it runs. A part it doesn't know fails the run, so a new footprint
can't drop out of the order unnoticed.
"""
import argparse
import csv
import subprocess
import sys
import tempfile
from collections import defaultdict
from pathlib import Path

# (package, value) -> (comment, LCSC number)
PLACED = {
    ('switch_mx', ''): ('Kailh CPG151101S11 MX hot-swap socket', 'C2803348'),
    ('switch_choc_hotswap', 'Kailh Choc'): ('Kailh CPG135001S30 Choc hot-swap socket', 'C5333465'),
    ('diode_sod123', '1N4148W'): ('1N4148W', 'C81598'),
    ('passive_0603', '1k'): ('1 kΩ 0603', 'C21190'),
    ('passive_0603', '1nF'): ('1 nF 0603, X7R, 50 V', 'C1588'),
    ('mcu_e73_nrf52840', 'E73-2G4M08S1C'): ('Ebyte E73-2G4M08S1C nRF52840 module', 'C356849'),
    ('charger_bq24075', 'BQ24075'): ('TI BQ24075RGTR charger', 'C15464'),
    ('fuel_gauge_max17048', 'MAX17048'): ('Analog Devices MAX17048G+T10 fuel gauge', 'C2682616'),
    ('crystal_fc135', '32.768kHz'): ('Epson Q13FC13500003 32.768 kHz, 9 pF, ±20 ppm', 'C99010'),
    ('sot23', 'DMG2305UX'): ('Diodes DMG2305UX-7 P-MOSFET', 'C150470'),
    ('sot23', '2N7002'): ('JSCJ 2N7002 N-MOSFET', 'C8545'),
    ('conn_pico_ezmate', '78171-0002'): ('Molex 78171-0002 Pico-EZmate, 2 pins', 'C505023'),
    ('conn_pico_ezmate', '78171-0004'): ('XKB X1224WRS-04-LPV01, Pico-EZmate fit, 4 pins', 'C528030'),
    ('button_evqpuc', 'EVQPUC02K'): ('Panasonic EVQPUC02K side-pressed switch', 'C79174'),
    ('led_1206_reverse', 'red'): ('XINGLIGHT XL-3216SURC-FB red, reverse mount', 'C3646938'),
    ('led_1206_reverse', 'green'): ('XINGLIGHT XL-3216UGC-FB green, reverse mount', 'C3646937'),
    ('led_1206_reverse', 'blue'): ('XINGLIGHT XL-3216UBC-FB blue, reverse mount', 'C3646941'),
    ('passive_0603', '10uH'): ('Taiyo Yuden LBMF1608T100K 10 µH, 80 mA', 'C87216'),
    ('passive_0603', '4.7uF'): ('4.7 µF 0603, X7R, 10 V (Murata GRM188Z71A475ME15D)', 'C3835885'),
    ('passive_0402', '12pF'): ('12 pF 0402, C0G, 50 V', 'C1547'),
    ('passive_0402', '100nF'): ('100 nF 0402, X7R, 25 V (Yageo CC0402KRX7R8BB104)', 'C105883'),
    ('passive_0402', '1uF'): ('1 µF 0402, X7S, 16 V (Murata GRM155C71C105KE11D)', 'C576449'),
    ('passive_0402', '100'): ('100 Ω 0402, 1%', 'C25076'),
    ('passive_0402', '1k'): ('1 kΩ 0402, 1%', 'C11702'),
    ('passive_0402', '1.5k'): ('1.5 kΩ 0402, 1%', 'C25867'),
    ('passive_0402', '3.9k'): ('3.9 kΩ 0402, 1%', 'C51721'),
    ('passive_0402', '10k'): ('10 kΩ 0402, 1%', 'C25744'),
    ('passive_0402', '47k'): ('47 kΩ 0402, 1%', 'C25792'),
    ('passive_0402', '100k'): ('100 kΩ 0402, 1%', 'C25741'),
}
# Not in JLCPCB's assembly library: soldered by hand.
BY_HAND = {'five_way_skrh', 'joystick_rkjxv_thb', 'power_switch_ssss811101'}
# Pads, holes and text: nothing to place.
NOTHING = {'mounting_hole_npth', 'silk_text'}


def positions(board):
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / 'pos.csv'
        subprocess.run(['kicad-cli', 'pcb', 'export', 'pos', '--format', 'csv', '--units', 'mm',
                        '--side', 'both', '-o', str(out), str(board)], check=True, capture_output=True)
        with open(out, newline='') as f:
            return list(csv.DictReader(f))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('board', type=Path, help='a routed board, such as pcbs/splitzmk_left_autorouted.kicad_pcb')
    parser.add_argument('out', type=Path, help='the folder for <board>-bom.csv and <board>-cpl.csv')
    args = parser.parse_args()

    placed, by_hand, unknown = [], [], []
    for row in positions(args.board):
        key = (row['Package'], row['Val'])
        if key in PLACED:
            placed.append((row, *PLACED[key]))
        elif row['Package'] in BY_HAND:
            by_hand.append(f"{row['Ref']} {row['Val'] or row['Package']} ({row['Side']})")
        elif row['Package'] not in NOTHING:
            unknown.append(f"{row['Ref']} {row['Package']} {row['Val']!r}")
    if unknown:
        sys.exit(f'{args.board.name}: no LCSC number or hand-soldering note for: ' + ', '.join(unknown))

    stem = args.board.stem
    args.out.mkdir(parents=True, exist_ok=True)
    with open(args.out / f'{stem}-cpl.csv', 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['Designator', 'Mid X', 'Mid Y', 'Layer', 'Rotation'])
        for row, _, _ in placed:
            writer.writerow([row['Ref'], f"{float(row['PosX']):.4f}mm", f"{float(row['PosY']):.4f}mm",
                             row['Side'].capitalize(), f"{float(row['Rot']):g}"])
    groups = defaultdict(list)
    for row, comment, lcsc in placed:
        groups[(comment, row['Package'], lcsc)].append(row['Ref'])
    with open(args.out / f'{stem}-bom.csv', 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['Comment', 'Designator', 'Footprint', 'LCSC Part #'])
        for (comment, package, lcsc), refs in sorted(groups.items()):
            writer.writerow([comment, ','.join(sorted(refs, key=lambda r: (r.rstrip('0123456789'), int(r.lstrip('ABCDEFGHIJKLMNOPQRSTUVWXYZ') or 0)))), package, lcsc])

    sides = defaultdict(int)
    for row, _, _ in placed:
        sides[row['Side']] += 1
    print(f"{stem}: JLCPCB places {len(placed)} parts ({', '.join(f'{n} {s}' for s, n in sorted(sides.items()))}); "
          f"by hand: {', '.join(by_hand)}")


if __name__ == '__main__':
    main()
