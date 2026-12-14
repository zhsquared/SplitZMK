// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// A key matrix wired col2row, with a diode per key: a row reads high while a
// pressed key connects it to a column the firmware drives high. Inputs are the
// columns and outputs the rows, numbered as in the firmware's row-gpios and
// col-gpios. Tests press keys from the Renode monitor: `matrix Press 0 1`.

using System.Collections.Generic;
using System.Linq;

using Antmicro.Renode.Core;
using Antmicro.Renode.Logging;

namespace Antmicro.Renode.Peripherals.Miscellaneous
{
    public class SplitZmkKeyMatrix : IGPIOReceiver, INumberedGPIOOutput
    {
        public SplitZmkKeyMatrix(int rows, int columns)
        {
            pressed = new bool[rows, columns];
            columnHigh = new bool[columns];
            Connections = Enumerable.Range(0, rows).ToDictionary(row => row, _ => (IGPIO)new GPIO());
        }

        public void Reset()
        {
            System.Array.Clear(pressed, 0, pressed.Length);
            System.Array.Clear(columnHigh, 0, columnHigh.Length);
            Update();
        }

        public void OnGPIO(int column, bool value)
        {
            columnHigh[column] = value;
            Update();
        }

        public void Press(int row, int column)
        {
            this.Log(LogLevel.Info, "Press row {0}, column {1}", row, column);
            pressed[row, column] = true;
            Update();
        }

        public void Release(int row, int column)
        {
            this.Log(LogLevel.Info, "Release row {0}, column {1}", row, column);
            pressed[row, column] = false;
            Update();
        }

        public IReadOnlyDictionary<int, IGPIO> Connections { get; }

        private void Update()
        {
            for(var row = 0; row < pressed.GetLength(0); row++)
            {
                var high = Enumerable.Range(0, columnHigh.Length).Any(column => pressed[row, column] && columnHigh[column]);
                Connections[row].Set(high);
            }
        }

        private readonly bool[,] pressed;
        private readonly bool[] columnHigh;
    }
}
