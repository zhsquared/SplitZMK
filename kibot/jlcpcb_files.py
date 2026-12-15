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
}
# Not in JLCPCB's assembly library: soldered by hand.
BY_HAND = {'five_way_skrh', 'joystick_rkjxv_thb', 'mcu_xiao_nrf52840', 'power_switch_ssss811101'}
# Pads, holes and text: nothing to place.
NOTHING = {'battery_pads', 'mounting_hole_npth', 'silk_text'}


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
