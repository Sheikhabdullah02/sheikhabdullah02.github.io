---
title: IoT-based Smart Energy Meter System, with a watering system
description: An ESP32 meter with a phone app that shows power and cost, and an Arduino controller that waters dry soil.
date: 2026-12-27
repo: terravolt
area: matlab
stack: C++, ESP32, Blynk, Arduino Uno, ZMPT101B, SCT-013
---

## Problem

An electricity bill arrives too late to change anything. A plant watered on a fixed timer gets water whether it needs it or not. In both cases, a small device could measure first and act on the result.

This project contains two such devices. One is an IoT-based Smart Energy Meter System, built under my supervision. It is a meter that shows what electricity costs as it is used, on its own display and in a phone app. The other is a watering system that runs only when the soil is dry.

## Objectives

- Measure real power, including loads where current lags behind voltage.
- Add up energy and cost as the load changes.
- Water dry soil without switching the pump on and off repeatedly.
- Limit the damage if a soil sensor fails.
- Test the logic on a computer, without any hardware.

## Architecture

![Two separate devices. The meter goes from two sensors to an ESP32 to a display. The watering system goes from a soil sensor to an Arduino to a pump relay.](/diagrams/terravolt.svg)

| | Energy meter | Watering system |
|---|---|---|
| Board | ESP32 | Arduino Uno |
| Sensors | ZMPT101B voltage, SCT-013 current | Soil moisture |
| Output | 16x2 display, phone app, load relay | Relay and water pump |

The meter's arithmetic lives in its own file, `power.h`, with no Arduino code in it. A computer can therefore compile and test exactly the same calculation.

## How it works

**The meter.** Mains voltage rises and falls 50 times a second, so one reading says very little. The meter samples both sensors for a full second. That covers whole cycles at both 50 and 60 Hz. It then works out four values:

```cpp
r.volts = std::sqrt(std::fmax(0, vv / n - mv * mv));
r.amps = std::sqrt(std::fmax(0, ii / n - mi * mi));
r.watts = vi / n - mv * mi;
double apparent = r.volts * r.amps;
r.powerFactor = apparent > 0 ? r.watts / apparent : 0;
```

The sensors sit at a resting voltage above zero. Subtracting the averages removes it. Power comes from multiplying each pair of samples, so a delay between voltage and current is counted properly. Energy is added up from the time that really passed between readings.

**The phone app.** The meter connects to an app made with Blynk. It shows the readings, sends alerts and can switch a load off from a distance through a relay. The app is not part of the published code.

**The watering system.** A higher reading means drier soil. The pump starts above 400 and stops below 350. Between the two limits it keeps doing what it was doing. It never runs for more than 60 seconds at a time. If the soil still reads dry after that, it rests for 10 minutes before trying again.

## Decisions that mattered

**Real power from pairs of samples.** Multiplying the average voltage by the average current would overstate the power of many motors and chargers. In the test signal, 230 V and 0.43 A give half of the simple product, because the current is 60 degrees behind.

**Two limits instead of one.** A single limit would make the pump flicker whenever the reading hovered around it.

**Assume the sensor can fail.** A sensor that falls out of the soil reads as very dry. Without a time limit the pump would run until someone noticed. With the limit and the rest period, it runs for about one minute in every eleven.

**Set the relay before enabling the pin.** The relay switches on when its input is low. The code sets the pin high first, so the pump does not start for a moment when the board powers up.

## Testing

One test program stands in for the hardware. It provides a fake clock, fake sensor readings and a fake relay, then includes the real watering code. All checks passed in a run on 27 December 2026.

For the meter, it feeds in one second of a 230 V signal with a resting offset and a delayed current. It checks voltage, current, power, power factor and energy.

For the pump, it walks through damp, dry, in-between and wet soil. Then it holds the reading at 1023, as if the sensor had fallen out. The pump must stop, rest and later try again.

The watering code also compiles for the Arduino Uno and fills about a tenth of its memory.

## Results

The meter was built on a circuit board and used with its phone app. The readings, alerts and remote switch-off all worked. In the photo its display reads 189.03 volts and 1.140 amps.

![The energy meter on its circuit board, reading 189.03 volts and 1.140 amps](/projects/terravolt-photo.webp)

That photo proves the device runs. It does not prove the reading is right. In the video, the voltage jumps from 102 V to 189 V, so the meter still needs calibrating.

## Limits

- **Mains voltage can kill.** The wiring must be done or checked by a qualified person.
- The repository holds the meter's code only. The phone app, alerts and remote switch-off are not in it, so they cannot be checked there.
- The meter has not been compared with a multimeter, so its numbers should not be trusted yet.
- The photo and video show an earlier version of the code. The current meter code has not been compiled for the ESP32 or run on the board.
- The watering code has not been tried on hardware.
- The energy total is lost when the power is cut. The code says it needs saving before anyone uses it for real bills.
- The price in the code is a fixed example of 0.12 euros per unit.
- The two soil limits must be measured again for each soil.

## What I learned

Separating the arithmetic from the board makes it testable. The same `power.h` runs in the test and in the meter's code.

Simulation and hardware answer different questions. The test shows that the calculation is correct for a known signal. Only a comparison with a multimeter can show that the sensors deliver that signal.

A safe controller plans for a wrong reading. The one-minute limit and the rest period matter most on the day the sensor lies.

The code, wiring tables and video are [on GitHub](https://github.com/sheikhabdullah-dev/terravolt).
