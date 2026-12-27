---
title: Nodeweaver, three cloud machines as one
description: Three Azure machines share one calculation and finish it 3.44 times faster. The timings show where the rest of the speed is lost.
date: 2026-12-27
repo: nodeweaver
area: networks
stack: Python, MPI, mpi4py, NumPy, Azure, Bash
---

## Problem

Adding computers does not always add speed. Work has to be divided, machines have to talk to each other, and two processes may compete for the same hardware.

Nodeweaver asks a plain question. If three small cloud machines work as one, how much faster is the result, and where does the rest of the speed go?

## Objectives

- Build a small cluster from three Azure virtual machines.
- Give it one calculation that can be split cleanly.
- Time it with one, two, four and six processes.
- Compare the real speed with the perfect speed.

## Architecture

![Three machines run two processes each. Every process adds its own slices, and the head node combines six totals into pi.](/diagrams/nodeweaver.svg)

One machine is the head node and two are workers. All three share a private Azure network. The head node starts the job over SSH, and MPI, the Message Passing Interface, carries the results between processes. Each machine has two process slots, so the full cluster runs six processes.

A setup script installs the software on every machine, creates an SSH key, copies the program to the workers and writes the list of machines.

## How it works

The task is to calculate pi by adding up the area under a curve. The program cuts that area into 40 million thin slices.

Each process works out its own range of slices:

```python
mine = [args.slices * r // size for r in (rank, rank + 1)]
```

This also works when the slices do not divide evenly, because each range ends exactly where the next one starts. Every process adds up its range in blocks of one million, which keeps memory use low. MPI then adds the partial totals together on the head node.

The program measures the time of the slowest process, because the job is finished only when the last one is done. It repeats the calculation five times and keeps the best time. At the end it compares the result with pi and stops with an error if the difference reaches one billionth.

## Decisions that mattered

**A task with almost no conversation.** The processes work alone until the final sum. This is the easiest case for a cluster, so the lost speed is easier to explain.

**The slowest process sets the time.** An average would hide a machine that lags behind.

**The answer is checked.** A parallel program can be fast and wrong, for example if two processes add the same slices. The check against pi would catch that.

**Two views of the result.** Counting processes and counting machines tell different stories, as the results show.

## Testing

The Azure timings were taken at one, two, four and six processes. They are saved in a small CSV file, and the chart is drawn from that file.

The published program has been run on one computer. A further run on 27 December 2026 used two processes on a single machine. It finished and passed its check against pi. That run confirms the program works. It says nothing about the speed of the cluster.

## Results

| Processes | Machines | Time | Faster by | Efficiency |
|---|---|---|---|---|
| 1 | 1 | 1.63 s | 1.00 times | 100% |
| 2 | 1 | 1.39 s | 1.17 times | 59% |
| 4 | 2 | 0.71 s | 2.30 times | 57% |
| 6 | 3 | 0.47 s | 3.44 times | 57% |

Efficiency compares the measured speed with perfect speed. Six processes would ideally be six times faster, so 3.44 times is 57%.

The total hides the interesting part. A second process on the same machine made the job only 17% faster. Extra machines did much better. Taking one full machine as the starting point, two machines were 1.96 times faster and three were 2.93 times faster. That is close to perfect.

So the network was not the main brake. Most of the loss appears inside a single machine. A likely reason is that the two processors in a small cloud machine are often two halves of one physical core. I did not test that.

![Measured speed against perfect speed for one to six processes](/projects/nodeweaver.webp)

## Limits

- The Azure times came from an earlier version of the test, which was not kept. The published program is a rewrite, so its times will differ.
- The setup script has not been run on Azure.
- There is one saved time for each setup, so I cannot show how much the times vary.
- One process on each of three machines was not measured. I expect it would do nearly as well as six processes, but that is a guess from the table.
- Work that shares data often would slow down more than this.

## What I learned

One headline number can point to the wrong cause. "57% efficient on three machines" sounds like a network problem. The two-process row shows that the loss was already there before the second machine joined.

The measurement that explains a result is often the small one. Without the run of two processes on one machine, I could not separate the cost of sharing a machine from the cost of using a network.

Keep the program that produced the numbers. Because the earlier version is gone, nobody can repeat the Azure figures exactly, including me.

The code, timings and setup script are [on GitHub](https://github.com/sheikhabdullah-dev/nodeweaver).
