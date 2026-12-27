---
title: Ripplecortex, brain ripples in epilepsy
description: A MATLAB pipeline finds fast ripples in sleep EEG and compares two types of epilepsy. The difference was not significant.
date: 2026-12-27
repo: ripplecortex
area: matlab
stack: MATLAB, EEGLAB, Signal Processing Toolbox, ICLabel, DIPFIT
---

## Problem

Ripples are very fast, very small waves in the brain's electrical activity. Do they appear at different rates in focal and generalised epilepsy? The question is hard to answer from the scalp, because muscles produce activity in the same frequency range.

Ripplecortex is an exploratory study of public recordings. It is a learning project and is not a medical tool. Nothing here should guide a diagnosis or treatment.

## Objectives

- Process sleep EEG from 30 patients in the same way.
- Detect ripples between 80 and 250 Hz during N3, the deepest stage of sleep.
- Compare the ripple rate between the two groups.
- Report the size of the difference and its uncertainty, whatever the result.

## Architecture

![Sleep recordings follow two paths. One is cleaned for general figures. The other keeps the high sampling rate, detects ripples and compares 21 focal with 8 generalised patients.](/diagrams/ripplecortex.svg)

The pipeline is one MATLAB script with its settings at the top. It can download the recordings it needs from the public OpenNeuro dataset ds003555.

There are two separate paths. The first reduces the signal to 250 samples a second, filters it from 0.5 to 40 Hz and removes artefacts. It feeds the general figures. A signal treated this way cannot contain ripples. The second path therefore starts again from the original recording and keeps up to 1,000 samples a second.

## How it works

**The cleaning path** removes bad channels and re-references the signal to the average of all channels. It then uses independent component analysis, or ICA, to split the signal into sources. A tool called ICLabel rates each source, and those rated at least 80% likely to be muscle or eye activity are removed.

**The ripple path** works on N3 sleep, one channel at a time:

1. Remove mains hum at 50 Hz and its multiples.
2. Filter to 80 to 250 Hz and measure the strength of the signal from moment to moment.
3. Mark events that rise above the average plus three standard deviations.
4. Keep events that last 10 to 200 milliseconds and show at least four peaks.
5. Drop events seen on 80% or more of the channels at once.

The threshold is set for each channel and each block of sleep:

```matlab
thr = mean(ENV(i1:i2, :), 1) + cfg.hfo.thrSD * std(ENV(i1:i2, :), 0, 1);
```

The result for each patient is a rate: events per minute of N3, averaged over the channels.

## Decisions that mattered

**Two paths.** Mixing the general cleaning with ripple detection would have filtered out the very thing I was looking for.

**A threshold that adapts.** Signal strength differs between people and channels. One fixed limit in microvolts would favour stronger signals.

**Reject bursts that appear everywhere.** An event on nearly every channel at the same instant is more likely to be an artefact than a local ripple.

**Two tests and an effect size.** Welch's test allows the groups to vary by different amounts. The permutation test shuffles the group labels and asks how often chance gives a gap this large. The effect size and its interval show how big the difference might be.

## Testing

The main safeguard is statistical. The script reports both tests together with 95% intervals. It also plots the ripple rate against the amount of N3 sleep analysed, to check whether longer recordings explain the difference.

A count of the saved EEGLAB study confirms that it holds 30 patients, 19 channels and 4,140 two-second pieces of N3 sleep, as the README says. The full analysis was not repeated for this page, because it needs MATLAB and hours of downloads.

## Results

Ripples were more frequent in the focal group, but the difference was not statistically significant.

| Comparison of ripple rate | Result |
|---|---|
| Groups | 21 focal, 8 generalised |
| Difference | 1.19 events per minute per channel, 95% interval -0.14 to 2.51 |
| Effect size (Hedges' g) | 0.47, 95% interval -0.35 to 1.30 |
| Welch test | p = 0.077 |
| Permutation test | p = 0.267 |

Both intervals include zero. The figure shows why caution is needed. A few focal patients have very high rates, while many others sit at or below the level of the generalised group.

![Ripple rate for each patient in the two groups, with averages and intervals](/projects/ripple-rate-by-group.png)

## Limits

- The groups are small and uneven.
- The study holds nine generalised patients, but only eight appear in the ripple comparison.
- Scalp EEG picks up muscle activity in the ripple range. The ICA cleaning belongs to the other path, so it does not protect the ripple counts.
- The recordings come from children. The dataset's authors published a paper titled ["Scalp high-frequency oscillation rates are higher in younger children"](https://pmc.ncbi.nlm.nih.gov/articles/PMC8042248/). My comparison does not adjust for age.
- The repository contains no expert review of the detected events.
- This is not a medical tool.

## What I learned

The two tests disagreed in a useful way. A p-value of 0.077 can tempt someone to write "almost significant". The permutation test gave 0.267 for the same difference. With a few extreme patients, the choice of test changes how convincing a result looks.

A clear null result still has value. The interval shows which differences the data leaves open, from slightly negative to about 2.5 events per minute.

Filter settings decide what a study can find. Cleaning that suits slow brain waves removes ripples completely, so each question needs its own path from the raw data.

The code, figures and study files are [on GitHub](https://github.com/sheikhabdullah-dev/ripplecortex).
