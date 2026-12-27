---
title: Mirrorbeat, why a 99% score was wrong
description: A heart disease file scores 99.5% because it repeats its patients. Count each one once and the same model scores 82.0%.
date: 2026-12-27
repo: mirrorbeat
area: ai
stack: Python, scikit-learn, pandas, Matplotlib
---

## Problem

A popular heart disease file makes models look almost perfect. A random forest reaches 99.5% accuracy on it.

The file has 1,025 rows. Only 302 of them are different. The other 723 are exact copies, so a model is often tested on a patient it has already seen.

Mirrorbeat measures how much of the score comes from those copies. It is a lesson about data and is not a medical tool.

## Objectives

- Count the repeated rows.
- Score the same models with the copies and without them.
- Keep everything else the same, so the difference comes from the copies.
- See which kinds of model gain most from repetition.

## Architecture

![One file feeds two paths. With every row kept, a random forest scores 99.5%. With exact copies dropped, it scores 82.0%.](/diagrams/mirrorbeat.svg)

The whole project is one Python script and one CSV file. The script reads the file, makes a second table without repeated rows, scores six models on both, prints a table and draws a chart.

## How it works

Finding the copies takes one line of pandas:

```python
full = pd.read_csv("heart.csv")
unique = full.drop_duplicates()
```

Each table then goes through the same function. It uses five-fold cross-validation, repeated five times. In each round, four fifths of the rows are used for training and one fifth for testing. The proportion of patients with and without the condition is kept steady in each fold.

Four columns hold categories, such as type of chest pain. They become separate yes or no columns. The rest are scaled. Both steps sit inside a scikit-learn pipeline, so they are fitted on the training rows only.

The six models are logistic regression, naive Bayes, a support vector machine, a nearest neighbour model, a decision tree and a random forest.

## Decisions that mattered

**One change at a time.** Both tables use the same models, settings, folds and random seed. The only difference is the repeated rows.

**A nearest neighbour model with one neighbour.** This model simply finds the most similar row it was trained on. If a copy of the test patient is there, it finds that copy. That makes it a very clear detector of leaked rows.

**Six models with different habits.** Some can memorise single rows, and some can only learn a broad trend. Comparing them shows where the extra accuracy comes from.

**Repeated folds.** With 302 patients, one lucky split could change the ranking. The reported score is an average over 25 test folds.

## Testing

A fresh run on 27 December 2026 gave the same table as the README.

A second check measured how often the leak happens. With the script's own folds, about 98% of the test rows in the full file have an identical copy in the training rows. Every patient in the file appears at least three times, so a random split almost never keeps one patient's copies together.

The labels agree as well. No two rows share the same measurements but have a different diagnosis.

## Results

| Model | With copies | Each patient once | Drop in points |
|---|---|---|---|
| Random forest | 99.5% | 82.0% | 17.5 |
| Nearest neighbour | 99.3% | 75.4% | 23.9 |
| Decision tree | 99.2% | 73.1% | 26.1 |
| Support vector machine | 92.3% | 82.0% | 10.3 |
| Logistic regression | 84.8% | 82.9% | 1.9 |
| Naive Bayes | 84.4% | 75.1% | 9.3 |

The models that can memorise single rows gained most. The decision tree lost 26 points when the copies went. Logistic regression, which can only learn a broad trend, lost less than two.

The ranking changed too. With copies, logistic regression came fifth. Without them it came first, at 82.9%. The random forest and the support vector machine are close behind at 82.0%. Accuracy moves by about three points between folds, so the top three are too close to separate.

![Accuracy of six models with copies and with each patient once](/projects/mirrorbeat.webp)

## Limits

- 302 patients is a small group.
- I treat identical rows as the same patient. The file has no patient number that could prove it.
- Removing exact copies would not catch a patient who was recorded twice with slightly different values.
- Accuracy alone does not show which mistakes a model makes. For a health question, a missed case and a false alarm are very different errors.
- The models use fixed settings and were not tuned.
- None of these scores says how a model would work in a hospital. This is not a medical tool.

## What I learned

Cross-validation does not protect against repeated rows. Every fold in the first test was built correctly, and nearly every fold still leaked.

A very high score is a reason to inspect the data. Here, one call to `drop_duplicates()` explained most of it.

A simple model is a useful warning light. When logistic regression scores 85% and a decision tree scores 99% on the same small table, the gap deserves an explanation before it earns any trust.

The longer explanation is in my note on [the leaky heart disease score](/notes/leaky-heart-disease-score/). The code and data are [on GitHub](https://github.com/sheikhabdullah-dev/mirrorbeat).
