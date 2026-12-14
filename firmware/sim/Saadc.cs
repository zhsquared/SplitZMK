// Copyright (c) 2026 zhsquared
//
// SPDX-License-Identifier: MIT
//
// To view a copy of this license, visit https://opensource.org/license/mit/
//
// The nRF52840's SAADC with SplitZMK's analog inputs behind it. The stick's two
// pots reach AIN0 and AIN1 and read 0 V unless GPIO input 0 (JOY_PWR, P0.10)
// powers them. The XIAO's battery divider (1 MOhm over 510 kOhm) reaches AIN7
// and divides only while GPIO input 1 (P0.14) pulls its low end down; left
// floating, AIN7 sees the whole battery voltage.
//
// Register offsets: Nordic MDK nrf52840.h, lines 1771 to 1807. Field values:
// nrf52840_bitfields.h, lines 11904 to 11934 (interrupts) and 12277 to 12386
// (inputs, gain, reference, resolution). A SAMPLE task converts every channel
// with an input selected, in channel order, and writes the results to RAM the
// way EasyDMA does; oversampling and conversion time aren't modeled.

using System;

using Antmicro.Renode.Core;
using Antmicro.Renode.Core.Structure.Registers;
using Antmicro.Renode.Logging;

namespace Antmicro.Renode.Peripherals.Analog
{
    public class SplitZmkSaadc : BasicDoubleWordPeripheral, IKnownSize, IGPIOReceiver
    {
        public SplitZmkSaadc(IMachine machine, double vdd = 3.3) : base(machine)
        {
            this.vdd = vdd;
            IRQ = new GPIO();
            DefineRegisters();
        }

        public override void Reset()
        {
            base.Reset();
            started = false;
            amount = 0;
            interruptMask = 0;
            IRQ.Unset();
        }

        public void OnGPIO(int number, bool value)
        {
            if(number == 0)
            {
                potsPowered = value;
            }
            else if(number == 1)
            {
                dividerEnabled = !value;
            }
        }

        // Each axis as a fraction of its travel; 0.5 is centered.
        public void SetStick(double x, double y)
        {
            this.Log(LogLevel.Info, "Stick at {0}, {1}", x, y);
            stickX = x;
            stickY = y;
        }

        public void SetBattery(double volts)
        {
            this.Log(LogLevel.Info, "Battery at {0} V", volts);
            battery = volts;
        }

        public long Size => 0x1000;

        public GPIO IRQ { get; }

        private void DefineRegisters()
        {
            DefineTask(Registers.TasksStart, "TASKS_START", Start);
            DefineTask(Registers.TasksSample, "TASKS_SAMPLE", Sample);
            DefineTask(Registers.TasksStop, "TASKS_STOP", Stop);
            DefineTask(Registers.TasksCalibrateOffset, "TASKS_CALIBRATEOFFSET", () => Raise(calibrateDoneEvent));

            startedEvent = DefineEvent(Registers.EventsStarted, "EVENTS_STARTED");
            endEvent = DefineEvent(Registers.EventsEnd, "EVENTS_END");
            doneEvent = DefineEvent(Registers.EventsDone, "EVENTS_DONE");
            resultDoneEvent = DefineEvent(Registers.EventsResultDone, "EVENTS_RESULTDONE");
            calibrateDoneEvent = DefineEvent(Registers.EventsCalibrateDone, "EVENTS_CALIBRATEDONE");
            stoppedEvent = DefineEvent(Registers.EventsStopped, "EVENTS_STOPPED");

            Registers.InterruptEnable.Define(this)
                .WithValueField(0, 32, valueProviderCallback: _ => interruptMask, writeCallback: (_, value) => interruptMask = (uint)value, name: "INTEN")
                .WithWriteCallback((_, __) => UpdateInterrupt());
            Registers.InterruptEnableSet.Define(this)
                .WithValueField(0, 32, valueProviderCallback: _ => interruptMask, writeCallback: (_, value) => interruptMask |= (uint)value, name: "INTENSET")
                .WithWriteCallback((_, __) => UpdateInterrupt());
            Registers.InterruptEnableClear.Define(this)
                .WithValueField(0, 32, valueProviderCallback: _ => interruptMask, writeCallback: (_, value) => interruptMask &= ~(uint)value, name: "INTENCLR")
                .WithWriteCallback((_, __) => UpdateInterrupt());

            Registers.Status.Define(this).WithFlag(0, FieldMode.Read, valueProviderCallback: _ => false, name: "STATUS").WithReservedBits(1, 31);
            Registers.Enable.Define(this).WithFlag(0, out enabled, name: "ENABLE").WithReservedBits(1, 31);

            for(var channel = 0; channel < Channels; channel++)
            {
                var offset = (long)Registers.Channel0 + ChannelStride * channel;
                RegistersCollection.DefineRegister(offset).WithValueField(0, 5, out positiveInput[channel], name: $"CH[{channel}].PSELP").WithReservedBits(5, 27);
                RegistersCollection.DefineRegister(offset + 0x4).WithValueField(0, 5, name: $"CH[{channel}].PSELN").WithReservedBits(5, 27);
                RegistersCollection.DefineRegister(offset + 0x8).WithValueField(0, 32, out config[channel], name: $"CH[{channel}].CONFIG");
                RegistersCollection.DefineRegister(offset + 0xC).WithValueField(0, 32, name: $"CH[{channel}].LIMIT");
            }

            Registers.Resolution.Define(this).WithValueField(0, 3, out resolution, name: "RESOLUTION").WithReservedBits(3, 29);
            Registers.Oversample.Define(this).WithValueField(0, 4, name: "OVERSAMPLE").WithReservedBits(4, 28);
            Registers.SampleRate.Define(this).WithValueField(0, 32, name: "SAMPLERATE");
            Registers.ResultPointer.Define(this).WithValueField(0, 32, out resultPointer, name: "RESULT.PTR");
            Registers.ResultMaxCount.Define(this).WithValueField(0, 15, out maxCount, name: "RESULT.MAXCNT").WithReservedBits(15, 17);
            Registers.ResultAmount.Define(this).WithValueField(0, 15, FieldMode.Read, valueProviderCallback: _ => amount, name: "RESULT.AMOUNT").WithReservedBits(15, 17);
        }

        private void DefineTask(Registers register, string name, Action action)
        {
            register.Define(this)
                .WithFlag(0, FieldMode.Write, writeCallback: (_, value) => { if(value) action(); }, name: name)
                .WithReservedBits(1, 31);
        }

        private IFlagRegisterField DefineEvent(Registers register, string name)
        {
            register.Define(this)
                .WithFlag(0, out var flag, name: name)
                .WithReservedBits(1, 31)
                .WithWriteCallback((_, __) => UpdateInterrupt());
            return flag;
        }

        private void Start()
        {
            if(!enabled.Value)
            {
                return;
            }
            started = true;
            amount = 0;
            Raise(startedEvent);
        }

        private void Sample()
        {
            if(!started)
            {
                return;
            }
            var sysbus = machine.GetSystemBus(this);
            for(var channel = 0; channel < Channels && amount < maxCount.Value; channel++)
            {
                var input = (int)positiveInput[channel].Value;
                if(input == 0)
                {
                    continue;
                }
                var result = Convert(channel, Volts(input));
                sysbus.WriteWord(resultPointer.Value + 2 * amount, (ushort)result);
                amount++;
            }
            doneEvent.Value = true;
            resultDoneEvent.Value = true;
            if(amount >= maxCount.Value)
            {
                started = false;
                endEvent.Value = true;
            }
            UpdateInterrupt();
        }

        private void Stop()
        {
            started = false;
            Raise(stoppedEvent);
        }

        private void Raise(IFlagRegisterField flag)
        {
            flag.Value = true;
            UpdateInterrupt();
        }

        private void UpdateInterrupt()
        {
            var events = new[] { startedEvent, endEvent, doneEvent, resultDoneEvent, calibrateDoneEvent, stoppedEvent };
            var pending = false;
            for(var bit = 0; bit < events.Length; bit++)
            {
                pending |= events[bit].Value && (interruptMask & (1u << bit)) != 0;
            }
            IRQ.Set(pending);
        }

        // PSELP numbers AIN0 to AIN7 as 1 to 8, then VDD as 9.
        private double Volts(int input)
        {
            switch(input)
            {
            case 1:
                return potsPowered ? stickX * vdd : 0;
            case 2:
                return potsPowered ? stickY * vdd : 0;
            case 8:
                return dividerEnabled ? battery * 510.0 / 1510.0 : battery;
            case 9:
                return vdd;
            default:
                return 0;
            }
        }

        // The inverse of Zephyr's adc_raw_to_millivolts (zephyr/include/zephyr/
        // drivers/adc.h, line 776): raw = volts * gain / reference * 2^bits.
        private long Convert(int channel, double volts)
        {
            var value = config[channel].Value;
            var gain = Gains[(value >> 8) & 0x7];
            var reference = ((value >> 12) & 0x1) == 1 ? vdd / 4 : 0.6;
            var bits = 8 + 2 * (int)resolution.Value;
            var raw = (long)Math.Round(volts * gain / reference * (1 << bits));
            return Math.Max(0, Math.Min(raw, (1 << bits) - 1));
        }

        private static readonly double[] Gains = { 1.0 / 6, 1.0 / 5, 1.0 / 4, 1.0 / 3, 1.0 / 2, 1, 2, 4 };

        private const int Channels = 8;
        private const long ChannelStride = 0x10;

        private readonly double vdd;
        private readonly IValueRegisterField[] positiveInput = new IValueRegisterField[Channels];
        private readonly IValueRegisterField[] config = new IValueRegisterField[Channels];

        private IFlagRegisterField startedEvent;
        private IFlagRegisterField endEvent;
        private IFlagRegisterField doneEvent;
        private IFlagRegisterField resultDoneEvent;
        private IFlagRegisterField calibrateDoneEvent;
        private IFlagRegisterField stoppedEvent;
        private IFlagRegisterField enabled;
        private IValueRegisterField resolution;
        private IValueRegisterField resultPointer;
        private IValueRegisterField maxCount;

        private bool started;
        private uint amount;
        private uint interruptMask;
        private bool potsPowered;
        private bool dividerEnabled;
        private double stickX = 0.5;
        private double stickY = 0.5;
        private double battery = 3.9;

        private enum Registers
        {
            TasksStart = 0x000,
            TasksSample = 0x004,
            TasksStop = 0x008,
            TasksCalibrateOffset = 0x00C,
            EventsStarted = 0x100,
            EventsEnd = 0x104,
            EventsDone = 0x108,
            EventsResultDone = 0x10C,
            EventsCalibrateDone = 0x110,
            EventsStopped = 0x114,
            InterruptEnable = 0x300,
            InterruptEnableSet = 0x304,
            InterruptEnableClear = 0x308,
            Status = 0x400,
            Enable = 0x500,
            Channel0 = 0x510,
            Resolution = 0x5F0,
            Oversample = 0x5F4,
            SampleRate = 0x5F8,
            ResultPointer = 0x62C,
            ResultMaxCount = 0x630,
            ResultAmount = 0x634,
        }
    }
}
