#!/usr/bin/env python3
"""Check a generated SplitZMK board's netlist against the ZMK firmware.

Walks the board's nets the way current flows: every switch must reach one firmware
column and one firmware row through a diode pointing from the column toward the
row, land on a transform position in physical order, and the stick, power and
XIAO pins must match the firmware. Uses only the standard library, so it runs
without KiCad. Writes a Markdown report and exits 1 when it finds a problem.
"""
import argparse
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# The XIAO nRF52840 Plus footprint's pad numbers (ergogen/footprints/splitzmk/
# mcu_xiao_nrf52840_plus.js) and the GPIO behind each pin, from Zephyr's
# seeed_xiao_connector.dtsi and seeed_xiao_plus_connector.dtsi.
XIAO_PADS = {str(n + 1): f'D{n}' for n in range(11)}
XIAO_PADS.update({'12': '3V3', '13': 'GND', '14': 'VUSB', '28': 'BAT+', '29': 'BAT-'})
XIAO_PADS.update({str(n + 4): f'D{n}' for n in range(11, 20)})
XIAO_GPIO = {
    'D0': 'P0.02', 'D1': 'P0.03', 'D2': 'P0.28', 'D3': 'P0.29', 'D4': 'P0.04',
    'D5': 'P0.05', 'D6': 'P1.11', 'D7': 'P1.12', 'D8': 'P1.13', 'D9': 'P1.14',
    'D10': 'P1.15', 'D11': 'P0.15', 'D12': 'P0.19', 'D13': 'P1.01', 'D14': 'P0.09',
    'D15': 'P0.10', 'D16': 'P0.31', 'D17': 'P1.03', 'D18': 'P1.05', 'D19': 'P1.07',
}
SAADC_AIN = {'P0.02': 0, 'P0.03': 1, 'P0.04': 2, 'P0.05': 3,
             'P0.28': 4, 'P0.29': 5, 'P0.30': 6, 'P0.31': 7}
# Alps SKRH catalog, "Dimensions" and "Circuit Diagram": each direction points at
# the body corner by its terminal (footprint frame, y down); Center has none.
FIVE_WAY_CONTACTS = {'1': ('A', (-1, -1)), '4': ('B', (1, -1)), '3': ('C', (-1, 1)),
                     '6': ('D', (1, 1)), '2': ('Center', None)}
ARROWS = {'up': '&kp UP', 'down': '&kp DOWN', 'left': '&kp LEFT', 'right': '&kp RIGHT'}


def parse_sexpr(text):
    """Parse KiCad's s-expression format into nested lists of strings."""
    tokens = re.finditer(r'\(|\)|"((?:[^"\\]|\\.)*)"|[^\s()"]+', text)
    stack = [[]]
    for token in tokens:
        value = token.group(0)
        if value == '(':
            stack.append([])
        elif value == ')':
            done = stack.pop()
            stack[-1].append(done)
        else:
            stack[-1].append(token.group(1) if token.group(1) is not None else value)
    return stack[0][0]


def children(node, key):
    return [child for child in node if isinstance(child, list) and child and child[0] == key]


class Footprint:
    def __init__(self, node):
        self.lib = node[1]
        self.ref = self.value = ''
        for prop in children(node, 'property'):
            if prop[1] == 'Reference':
                self.ref = prop[2]
            elif prop[1] == 'Value':
                self.value = prop[2]
        at = children(node, 'at')[0]
        self.x, self.y = float(at[1]), float(at[2])
        self.angle = float(at[3]) if len(at) > 3 else 0.0
        self.pads = {}
        for pad in children(node, 'pad'):
            nets = children(pad, 'net')
            # KiCad 9 writes (net id "name"); Ergogen's own output writes (net "name").
            name = nets[0][-1] if nets else ''
            if pad[1] and name:
                self.pads.setdefault(pad[1], name)

    def net(self, pad):
        return self.pads.get(pad, '')

    def nets(self):
        return set(self.pads.values())


def load_board(path):
    board = parse_sexpr(Path(path).read_text())
    return [Footprint(node) for node in children(board, 'footprint')]


def gpio_name(kind, number):
    return f'D{number}' if kind == 'xiao_d' else f'P{kind[-1]}.{int(number):02d}'


def to_gpio(pin):
    return XIAO_GPIO.get(pin, pin)


def block(text, start, end=';'):
    begin = text.index(start)
    return text[begin:text.index(end, begin)]


def load_firmware(firmware, half):
    shield = Path(firmware) / 'boards/shields/splitzmk'
    dtsi = (shield / 'splitzmk.dtsi').read_text()
    transform = (shield / 'splitzmk-transform.dtsi').read_text()
    overlay = (shield / f'splitzmk_{half}.overlay').read_text()
    keymap = (Path(firmware) / 'splitzmk.keymap').read_text()
    pins = lambda text: [to_gpio(gpio_name(k, n)) for k, n in re.findall(r'<&(xiao_d|gpio0|gpio1)\s+(\d+)', text)]
    offset = re.search(r'col-offset\s*=\s*<(\d+)>', overlay)
    # The first layer after the keymap's compatible line is the base layer.
    start = keymap.index('bindings = <', keymap.index('compatible = "zmk,keymap"')) + len('bindings = <')
    base = keymap[start:keymap.index('>;', start)]
    bindings = ['&' + ' '.join(b.split()) for b in base.split('&')[1:]]
    channels = {int(c): int(a) for c, a in re.findall(r'channel@(\d+)\s*\{[^}]*?NRF_SAADC_AIN(\d+)', dtsi)}
    stick = {}
    for axis in ('x', 'y'):
        node = block(dtsi, f'stick_{axis}:', '};')
        channel = int(re.search(r'io-channels\s*=\s*<&adc\s+(\d+)>', node).group(1))
        power = pins(re.search(r'avdd-gpios\s*=\s*<[^>]*>', node).group(0))[0]
        stick[axis.upper()] = {'ain': channels.get(channel), 'power': power}
    return {
        'rows': pins(block(dtsi, 'row-gpios')),
        'cols': pins(block(dtsi, 'col-gpios')),
        'transform': [(int(r), int(c)) for r, c in re.findall(r'RC\((\d+),(\d+)\)', block(transform, 'map = <', '>;'))],
        'col_offset': int(offset.group(1)) if offset else 0,
        'bindings': bindings,
        'stick': stick,
    }


def direction(footprint, corner):
    # KiCad turns a footprint counterclockwise on screen, with y pointing down.
    a = math.radians(footprint.angle)
    x = corner[0] * math.cos(a) + corner[1] * math.sin(a)
    y = -corner[0] * math.sin(a) + corner[1] * math.cos(a)
    if abs(x) > abs(y):
        return 'right' if x > 0 else 'left'
    return 'down' if y > 0 else 'up'


def check(board_path, firmware_dir):
    stem = Path(board_path).stem
    half = 'left' if '_left' in stem else 'right' if '_right' in stem else None
    if half is None:
        raise SystemExit(f'{stem}: the board name must say _left or _right')
    footprints = load_board(board_path)
    fw = load_firmware(firmware_dir, half)
    problems = []
    on_net = {}
    for fp in footprints:
        for net in fp.nets():
            on_net.setdefault(net, set()).add(fp.ref)

    mcus = [fp for fp in footprints if 'mcu_xiao' in fp.lib]
    if len(mcus) != 1:
        return [f'expected one XIAO footprint, found {len(mcus)}'], {}
    mcu = mcus[0]
    gpio_net = {to_gpio(XIAO_PADS[pad]): net for pad, net in mcu.pads.items() if pad in XIAO_PADS}
    ground = mcu.net('13')

    def nets_for(gpios, what):
        found = []
        for i, gpio in enumerate(gpios):
            if gpio not in gpio_net:
                problems.append(f'firmware {what} {i} uses {gpio}, which no XIAO pad on this board carries')
            found.append(gpio_net.get(gpio))
        return found

    row_nets = nets_for(fw['rows'], 'row')
    col_nets = nets_for(fw['cols'], 'column')
    diodes = [fp for fp in footprints if 'diode' in fp.lib]

    # Each switching element is a pair of nets that a press joins.
    elements = []
    for fp in footprints:
        if 'switch_mx' in fp.lib:
            nets = sorted(fp.nets())
            if len(nets) != 2:
                problems.append(f'{fp.ref}: expected 2 nets on the switch, found {nets}')
                continue
            label = next((n for n in nets if n not in col_nets), fp.ref)
            elements.append({'ref': fp.ref, 'label': label, 'kind': 'key', 'nets': nets, 'fp': fp})
        elif 'joystick' in fp.lib:
            elements.append({'ref': fp.ref, 'label': 'stick press', 'kind': 'stick',
                             'nets': [fp.net('SW1'), fp.net('SW2')], 'fp': fp})
        elif 'five_way' in fp.lib:
            for pad, (contact, corner) in FIVE_WAY_CONTACTS.items():
                elements.append({'ref': fp.ref, 'label': f'5-way {contact}', 'kind': 'five_way',
                                 'nets': [fp.net(pad), fp.net('5')], 'fp': fp,
                                 'direction': direction(fp, corner) if corner else 'press'})

    def paths(a, b, anode_pad='2', cathode_pad='1'):
        found = []
        for column, middle in ((a, b), (b, a)):
            for d in diodes:
                anode, cathode = d.net(anode_pad), d.net(cathode_pad)
                # Column, switch, diode, row: the keys and the stick press.
                if column in col_nets and anode == middle and cathode in row_nets:
                    found.append((row_nets.index(cathode), col_nets.index(column), d.ref, middle))
                # Column, diode, switch, row: the 5-way, whose contacts share a common.
                if middle in row_nets and cathode == column and anode in col_nets:
                    found.append((row_nets.index(middle), col_nets.index(anode), d.ref, column))
        return found

    positions = {}
    for e in elements:
        found = paths(*e['nets'])
        if len(found) != 1:
            reversed_found = paths(*e['nets'], anode_pad='1', cathode_pad='2')
            hint = f'; diode {reversed_found[0][2]} points the wrong way' if reversed_found else ''
            problems.append(f'{e["ref"]} ({e["label"]}): {len(found)} column-to-row paths{hint}')
            continue
        row, col, diode, middle = found[0]
        if len(on_net.get(middle, ())) != 2:
            problems.append(f'{e["ref"]} ({e["label"]}): its node {middle} joins {sorted(on_net[middle])}, not just a switch and {diode}')
        rc = (row, col + fw['col_offset'])
        e.update(rc=rc, diode=diode)
        if rc in positions:
            problems.append(f'{e["ref"]} ({e["label"]}) and {positions[rc]["ref"]} ({positions[rc]["label"]}) share RC{rc}')
        positions[rc] = e
        if rc not in fw['transform']:
            problems.append(f'{e["ref"]} ({e["label"]}): RC{rc} is not in the transform')
            continue
        e['index'] = fw['transform'].index(rc)
        e['binding'] = fw['bindings'][e['index']] if e['index'] < len(fw['bindings']) else '(none)'
        expected = ARROWS.get(e.get('direction'))
        if e['kind'] == 'five_way' and e['binding'] in ARROWS.values() and e['binding'] != expected:
            problems.append(f'{e["label"]} points {e["direction"]} but types {e["binding"]}')

    cols_here = range(fw['col_offset'], fw['col_offset'] + len(col_nets))
    for rc in fw['transform']:
        if rc[1] in cols_here and rc not in positions:
            problems.append(f'transform position RC{rc} has no switch on this board')

    # The keymap reads left to right within a transform row and top to bottom within a column.
    placed = [e for e in elements if 'index' in e and e['kind'] != 'five_way']
    for row in sorted({e['rc'][0] for e in placed}):
        line = sorted((e for e in placed if e['rc'][0] == row), key=lambda e: e['index'])
        for left, right in zip(line, line[1:]):
            if left['fp'].x >= right['fp'].x:
                problems.append(f'keymap row {row}: {left["label"]} comes before {right["label"]} but sits to its right')
    for col in sorted({e['rc'][1] for e in placed}):
        column = sorted((e for e in placed if e['rc'][1] == col), key=lambda e: e['rc'][0])
        for upper, lower in zip(column, column[1:]):
            if upper['fp'].y >= lower['fp'].y:
                problems.append(f'column {col}: {upper["label"]} is row {upper["rc"][0]} but sits below {lower["label"]}')

    # Stick: wiper, series resistor, ADC pin with a capacitor to ground; pots powered from the firmware's pin.
    stick_rows = []
    sticks = [fp for fp in footprints if 'joystick' in fp.lib]
    passives = [fp for fp in footprints if 'passive' in fp.lib]
    for js in sticks:
        for axis in ('X', 'Y'):
            wiper, power, low = js.net(axis + '2'), js.net(axis + '3'), js.net(axis + '1')
            resistors = [p for p in passives if p.ref.startswith('R') and wiper in p.nets()]
            if len(resistors) != 1:
                problems.append(f'stick {axis}: expected one resistor on {wiper}, found {len(resistors)}')
                continue
            adc = (resistors[0].nets() - {wiper}).pop()
            caps = [p for p in passives if p.ref.startswith('C') and p.nets() == {adc, ground}]
            gpio = next((g for g, n in gpio_net.items() if n == adc), None)
            ain = SAADC_AIN.get(gpio)
            wanted = fw['stick'][axis]
            if len(caps) != 1:
                problems.append(f'stick {axis}: expected one capacitor from {adc} to ground, found {len(caps)}')
            if ain is None or ain != wanted['ain']:
                problems.append(f'stick {axis}: the board reads it on {gpio} (AIN{ain}), the firmware on AIN{wanted["ain"]}')
            if gpio_net.get(wanted['power']) != power:
                problems.append(f'stick {axis}: pots powered from {power}, firmware drives {wanted["power"]}')
            if low != ground:
                problems.append(f'stick {axis}: pot low end on {low}, not ground')
            stick_rows.append((axis, f'{resistors[0].ref} {resistors[0].value}',
                               f'{caps[0].ref} {caps[0].value}' if caps else '-', f'{gpio} (AIN{ain})', power))

    # Battery: pads, then the power switch, then the XIAO's BAT+.
    battery = [fp for fp in footprints if 'battery_pads' in fp.lib]
    switches = [fp for fp in footprints if 'power_switch' in fp.lib]
    if len(battery) == 1 and len(switches) == 1:
        common, thrown = switches[0].net('2'), switches[0].net('3')
        if common != mcu.net('28') or thrown != battery[0].net('1'):
            problems.append(f'power: battery + ({battery[0].net("1")}) should reach XIAO BAT+ ({mcu.net("28")}) through the power switch')
        if battery[0].net('2') != ground or mcu.net('29') != ground:
            problems.append('power: battery - and XIAO BAT- must be on ground')
    else:
        problems.append(f'power: expected one battery footprint and one power switch, found {len(battery)} and {len(switches)}')

    # Every XIAO signal pin wired to another part must be one the firmware uses.
    used = set(fw['rows']) | set(fw['cols']) | {s['power'] for s in fw['stick'].values()}
    used |= {g for g, a in SAADC_AIN.items() if a in {s['ain'] for s in fw['stick'].values()}}
    pin_rows = []
    for pad, name in sorted(XIAO_PADS.items(), key=lambda kv: int(kv[0])):
        net = mcu.net(pad)
        others = sorted(on_net.get(net, set()) - {mcu.ref})
        gpio = XIAO_GPIO.get(name, '')
        if gpio and others and gpio not in used:
            problems.append(f'XIAO {name} ({gpio}) is wired to {", ".join(others)} but the firmware never uses it')
        if name == 'D16' and others:
            problems.append('XIAO D16 is P0.31, the module\'s own battery divider; leave it unconnected')
        pin_rows.append((name, gpio, net or '-', ', '.join(others) or '-'))

    report = {'board': stem, 'half': half, 'elements': elements, 'stick': stick_rows, 'pins': pin_rows}
    return problems, report


def write_report(path, problems, report):
    lines = [f'# Netlist check: {report["board"]}', '',
             f'Firmware half: {report["half"]}. Problems: {len(problems)}.', '']
    if problems:
        lines += ['## Problems', ''] + [f'- {p}' for p in problems] + ['']
    lines += ['## Matrix', '', '| Switch | Element | Position (x, y) | Diode | RC | Keymap index | Base layer |',
              '| --- | --- | --- | --- | --- | --- | --- |']
    for e in sorted(report['elements'], key=lambda e: e.get('index', 999)):
        where = f'({e["fp"].x:g}, {e["fp"].y:g})'
        label = e['label'] + (f', points {e["direction"]}' if e.get('direction', 'press') != 'press' else '')
        lines.append(f'| {e["ref"]} | {label} | {where} | {e.get("diode", "-")} | '
                     f'{e.get("rc", "-")} | {e.get("index", "-")} | `{e.get("binding", "-")}` |')
    lines += ['', '## Stick', '', '| Axis | Resistor | Capacitor | ADC pin | Pot power |', '| --- | --- | --- | --- | --- |']
    lines += [f'| {" | ".join(row)} |' for row in report['stick']]
    lines += ['', '## XIAO pins', '', '| Pin | GPIO | Net | Also on |', '| --- | --- | --- | --- |']
    lines += [f'| {" | ".join(row)} |' for row in report['pins']]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text('\n'.join(lines) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('board', help='a generated board, such as pcbs/splitzmk_left.kicad_pcb')
    parser.add_argument('--firmware', default=str(ROOT / 'firmware'))
    parser.add_argument('--report', help='Markdown report path (default reports/netlist/<board>.md)')
    args = parser.parse_args()
    problems, report = check(args.board, args.firmware)
    report_path = Path(args.report or ROOT / 'reports/netlist' / (Path(args.board).stem + '.md'))
    if report:
        write_report(report_path, problems, report)
    placed = sum(1 for e in report.get('elements', []) if 'index' in e)
    print(f'Netlist check: {placed} switch contacts matched to the firmware, {len(problems)} problems. Report: {report_path}')
    for problem in problems:
        print(f'  {problem}', file=sys.stderr)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
