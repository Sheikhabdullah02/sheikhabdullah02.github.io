---
title: Packetarium, a 99% attack detector on a harder test
description: Ten attack detectors scored up to 99% on familiar traffic. Five were tested again with new kinds of attack mixed in, and the best fell to 82%.
date: 2026-12-27
repo: packetarium
area: security
stack: Python, scikit-learn, TensorFlow, pandas
---

## The question

Attack detectors often report 99%. What is that number worth on the day a new kind of attack arrives?

## The data

NSL-KDD is a public set of labelled network connections. It comes in two files. The training file is for learning, and the test file holds some kinds of attack that the training file never shows.

I also used one afternoon of CICIDS2017, a newer public set. It has a single type of attack, so I don't lean on it here.

## The first test

I joined both NSL-KDD files, shuffled the rows and kept a fifth for testing. Random Forest came first at 99.5% accuracy and trained in 12 seconds. An LSTM neural network took 81 minutes and did worse.

The shuffle was the problem. It put every kind of attack on both sides, so almost nothing in the test was new.

## The second test

I kept the two files apart and ran five of the models again. They learned from the training file only. Of the 22,544 connections in the test file, 3,750 were kinds of attack that no model had seen.

| Model | First test | Second test | New kinds caught | False alarms |
|---|---|---|---|---|
| Neural network | 99.0% | 82.0% | 53% | 4.1% |
| Decision tree | 99.2% | 80.3% | 47% | 4.8% |
| Random forest | 99.5% | 78.0% | 29% | 2.8% |
| Nearest neighbours | 99.0% | 76.9% | 45% | 7.0% |
| Naive Bayes | 87.2% | 56.5% | 13% | 0.6% |

## What I found

Every model fell, and the winner changed. Random Forest dropped from first to third and caught 29% of the new kinds. The neural network caught 53%, which still means it missed almost half.

Naive Bayes has the fewest false alarms. It gets there by staying silent: it misses about three quarters of all attacks.

## My part

I trained and compared the models, then ran the second test. The dataset authors made the two files. I only had to stop mixing them.

## Where it stops

- NSL-KDD is old, and its attacks don't look like today's traffic.
- Each model was trained once, so small gaps could be chance.
- This is a comparison on public data. None of these models has guarded a real network, and none is good enough to do it alone.

## The lesson

Read what a test contains before you read its score. If the data has a natural boundary, such as time, place or kind of attack, the test has to cross it.

The code and both result files are [on GitHub](https://github.com/sheikhabdullah-dev/packetarium). The split is explained line by line in [Why 99% became 82% on a harder test](/notes/attack-detectors-and-new-attacks/).
