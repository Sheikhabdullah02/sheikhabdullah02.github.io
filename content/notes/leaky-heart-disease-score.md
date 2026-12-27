---
title: Why a 99.5% heart disease score was really about 82%
description: Repeated patients let a model remember the answers. How to find the copies, measure the damage and test each patient fairly.
date: 2026-12-27
repo: mirrorbeat
area: ai
stack: Python, scikit-learn, pandas
---

A random forest predicts heart disease with 99.5% accuracy on a popular public file. That sounds like a finished problem. It is really a story about repeated rows.

This note shows how to spot the problem, how to measure it and how to test more fairly. The code comes from my project [Mirrorbeat](https://github.com/sheikhabdullah-dev/mirrorbeat). It is a lesson about data and is not a medical tool.

## Look at the rows first

The file `heart.csv` has 1,025 rows and 14 columns. Thirteen columns describe a patient, such as age and cholesterol. The last one, `target`, is the answer the model must predict.

Two lines show the problem:

```python
full = pd.read_csv("heart.csv")
unique = full.drop_duplicates()
```

The first table has 1,025 rows. The second has 302. The other 723 rows are exact copies, down to the last value.

The copies are spread through the whole file. Every patient appears at least three times:

| Copies of one patient | Number of patients |
|---|---|
| 3 | 187 |
| 4 | 114 |
| 8 | 1 |

Could two people share all 13 measurements by chance? It is possible, and the file has no patient number to settle it. But all 302 patients being repeated at least three times is hard to explain as chance.

There is another clue. The [UCI Heart Disease dataset](https://doi.org/10.24432/C52P4X) lists 303 instances. That is very close to 302, and far from 1,025.

## How a copy leaks the answer

Testing a model means hiding some rows, training on the rest and then asking about the hidden rows. The score only means something if the hidden rows are new to the model.

![Three identical rows for one patient. Two land in training and one in the test, so the model has already seen the answer.](/diagrams/leaky-heart-disease-score.svg)

With copies in the file, a random split sends some copies of a patient to training and others to the test. The model has then already seen the test patient, with the correct answer attached. This is called data leakage.

How often does it happen here? This short check uses the same folds as the project. It is not part of the repository, but you can run it next to the data:

```python
import numpy as np
import pandas as pd
from sklearn.model_selection import RepeatedStratifiedKFold

full = pd.read_csv("heart.csv")
patient = full.groupby(list(full.columns)).ngroup()
folds = RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=42)

seen = [patient.iloc[test].isin(patient.iloc[train]).mean()
        for train, test in folds.split(full, full["target"])]
print(np.mean(seen))
```

The answer is 0.977. In an average fold, about 98% of the test rows have an identical twin in the training rows. The test is mostly a memory exercise.

## A worked example

Mirrorbeat scores the same six models on both tables. This is the function that does it:

```python
def scores(df):
    x, y = df.drop(columns="target"), df["target"]
    folds = RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=42)
    result = {}
    for name, model in models.items():
        prepare = make_column_transformer(
            (OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORIES), remainder=StandardScaler())
        result[name] = 100 * cross_val_score(make_pipeline(prepare, model), x, y, cv=folds).mean()
    return result
```

Two details matter. The scaling and the category columns are inside the pipeline, so they learn from the training rows only. The folds are repeated five times, so one lucky split has less influence.

The script then calls it twice, once with `scores(full)` and once with `scores(unique)`. Nothing else changes.

| Model | With copies | Each patient once |
|---|---|---|
| Random forest | 99.5% | 82.0% |
| Nearest neighbour | 99.3% | 75.4% |
| Decision tree | 99.2% | 73.1% |
| Support vector machine | 92.3% | 82.0% |
| Logistic regression | 84.8% | 82.9% |
| Naive Bayes | 84.4% | 75.1% |

## What the pattern tells us

The size of each drop says something about the model.

The nearest neighbour model uses one neighbour. It finds the most similar training row and copies its answer. When a twin is present, the most similar row is the same patient. It falls from 99.3% to 75.4% once the twins are gone.

A decision tree can keep splitting until single patients sit in their own branches. It loses 26 points, the most of all.

Logistic regression can only learn one broad trend for each column. It has little room to memorise, so it loses less than two points. It also moves from fifth place to first.

That does not make it the winner. On the 302 unique patients, its accuracy varies by about three points from fold to fold. The random forest and the support vector machine are within one point of it. The honest summary is that three models are level at about 82%.

The wrong test would therefore have caused two mistakes. It would have promised 99.5%, and it would have ranked the simplest strong model near the bottom.

## When you cannot simply drop rows

Exact copies are the easy case. Often the repeated rows are real and useful, such as several visits by one patient. Deleting them would waste data.

The answer then is to keep each person on one side of every split. In scikit-learn, [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html) does this. You give it a label for each row that says who the row belongs to, and the same group never appears in two different test folds.

The same idea applies beyond patients. A group might be one machine, one speaker, one house or one customer.

## A short checklist

1. Count exact duplicates before training anything.
2. Ask what one row stands for. If one person can have several rows, find the column that identifies them.
3. Split by person, then train.
4. Put every preparation step inside the pipeline.
5. Compare a simple model with a flexible one. A very large gap on a small table is a reason to look again.
6. Report how much the score varies, as well as the average.

## This is a common problem

Leakage is not limited to one file. Sayash Kapoor and Arvind Narayanan surveyed earlier reviews and found it in at least 294 papers across 17 fields. Their paper also shows how fixing the errors can remove the apparent advantage of complex models over older, simpler ones.

## Limits

The lower scores are fairer, but they still come from 302 patients in one file. They say nothing about how a model would perform in a hospital. I treat identical rows as one patient, which is reasonable but unproven. Accuracy also hides the difference between a missed illness and a false alarm.

With those limits attached, about 82% is the fair answer for this file.

## References

- Janosi, A., Steinbrunn, W., Pfisterer, M. and Detrano, R. [Heart Disease](https://doi.org/10.24432/C52P4X). UCI Machine Learning Repository.
- Kapoor, S. and Narayanan, A. (2023). [Leakage and the reproducibility crisis in machine-learning-based science](https://doi.org/10.1016/j.patter.2023.100804). Patterns, 4(9), 100804.
- scikit-learn. [GroupKFold](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html).
- Source code and data: [Mirrorbeat on GitHub](https://github.com/sheikhabdullah-dev/mirrorbeat).
