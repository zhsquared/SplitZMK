"""Run the netlist check on the committed boards, then break the design on purpose."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import check_netlist

ROOT = Path(__file__).resolve().parents[2]
LEFT = ROOT / 'pcbs/splitzmk_left.kicad_pcb'
RIGHT = ROOT / 'pcbs/splitzmk_right.kicad_pcb'


class NetlistCheckTest(unittest.TestCase):
    def firmware(self, file, old, new):
        """A copy of the firmware with one edit, which must apply exactly once."""
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        copy = Path(temporary.name) / 'firmware'
        shutil.copytree(ROOT / 'firmware', copy)
        path = copy / file
        text = path.read_text()
        self.assertEqual(text.count(old), 1, f'{old!r} in {file}')
        path.write_text(text.replace(old, new))
        return copy

    def problems(self, board=LEFT, firmware=ROOT / 'firmware'):
        return '\n'.join(check_netlist.check(board, firmware)[0])

    def test_committed_boards_match_the_firmware(self):
        for board in (LEFT, RIGHT):
            with self.subTest(board=board.name):
                problems, report = check_netlist.check(board, ROOT / 'firmware')
                self.assertEqual(problems, [])
                self.assertEqual(sum(1 for e in report['elements'] if 'index' in e), 24)

    def test_reversed_diode(self):
        footprints = check_netlist.load_board(LEFT)
        diode = next(fp for fp in footprints if fp.ref == 'D4')
        diode.pads['1'], diode.pads['2'] = diode.pads['2'], diode.pads['1']
        with mock.patch.object(check_netlist, 'load_board', return_value=footprints):
            self.assertIn('diode D4 points the wrong way', self.problems())

    def test_swapped_rows(self):
        firmware = self.firmware('boards/shields/splitzmk/splitzmk.dtsi',
                                 '= <&xiao_d 2 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>\n'
                                 '            , <&xiao_d 3 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>',
                                 '= <&xiao_d 3 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>\n'
                                 '            , <&xiao_d 2 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>')
        self.assertIn('pinky_home is row 0 but sits below pinky_top', self.problems(firmware=firmware))

    def test_swapped_transform_columns(self):
        firmware = self.firmware('boards/shields/splitzmk/splitzmk-transform.dtsi',
                                 'RC(0,0) RC(0,1)', 'RC(0,1) RC(0,0)')
        self.assertIn('keymap row 0: ring_top comes before pinky_top but sits to its right',
                      self.problems(firmware=firmware))

    def test_arrow_against_its_direction(self):
        firmware = self.firmware('splitzmk.keymap', '&kp UP             &kp DOWN      &kp LEFT',
                                 '&kp DOWN           &kp UP        &kp LEFT')
        self.assertIn('5-way B points up but types &kp DOWN', self.problems(LEFT, firmware))

    def test_stick_on_the_wrong_adc_channel(self):
        firmware = self.firmware('boards/shields/splitzmk/splitzmk.dtsi',
                                 'io-channels = <&adc 1>;', 'io-channels = <&adc 2>;')
        self.assertIn('stick X: the board reads it on P0.02 (AIN0), the firmware on AIN1',
                      self.problems(firmware=firmware))

    def test_stick_power_on_the_wrong_pin(self):
        firmware = self.firmware('boards/shields/splitzmk/splitzmk.dtsi',
                                 'avdd-gpios = <&gpio0 10 GPIO_ACTIVE_HIGH>;\n            in-min = <100>;\n'
                                 '            in-max = <3995>;\n            in-deadzone = <75>;\n'
                                 '            in-calib-cycle = <50>;\n            curve-exp-pct = <300>;\n'
                                 '            out-min = <(-15)>;\n            out-max = <15>;\n'
                                 '            // Relative',
                                 'avdd-gpios = <&gpio0 9 GPIO_ACTIVE_HIGH>;\n            in-min = <100>;\n'
                                 '            in-max = <3995>;\n            in-deadzone = <75>;\n'
                                 '            in-calib-cycle = <50>;\n            curve-exp-pct = <300>;\n'
                                 '            out-min = <(-15)>;\n            out-max = <15>;\n'
                                 '            // Relative')
        self.assertIn('stick X: pots powered from JOY_PWR, firmware drives P0.09', self.problems(firmware=firmware))


if __name__ == '__main__':
    unittest.main()
