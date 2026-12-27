---
title: Why 99% became 82% when the attacks were new
description: Five attack detectors look excellent on a random split. On the official test file, with new kinds of attack, the order changes.
date: 2026-12-27
repo: packetarium
area: security
stack: Python, scikit-learn, TensorFlow, pandas
---

A detector that catches 99% of attacks sounds ready to guard a network. The number is only as good as the test behind it.

In my project [Packetarium](https://github.com/sheikhabdullah-dev/packetarium), a neural network scored 99.0% on one test and 82.0% on another. Both tests use the same public dataset, NSL-KDD. This note explains the gap and shows how to look for it in your own work.

## Two ways to split the same data

NSL-KDD comes as two files of labelled network connections. One is for training and one is for testing. The authors of the dataset point out that the test data includes attack types that are missing from the training data. They say this makes the task more realistic.

My first scripts ignored that boundary. They joined the two files, shuffled the rows and kept 20% for testing:

```python
df = pd.concat([train_df, test_df], axis=0).reset_index(drop=True)
```

```python
X_train, X_test, y_train, y_test, ym_train, ym_test = train_test_split(
    X, y, y_multi, test_size=0.20, stratify=y, random_state=RANDOM_STATE
)
```

This looks harmless. The training rows and test rows are different rows. But shuffling spreads every kind of attack across both sides. A type that was meant to be a surprise now has examples in training.

![The random split mixes both files and the neural network scores 99.0%. The official split keeps them apart and it scores 82.0%.](/diagrams/attack-detectors-and-new-attacks.svg)

## A worked example: keep the files apart

The harder test learns from the official training file and faces the official test file. This code comes from `5_official_split.py`:

```python
train, test = (pd.read_csv(f"KDD{name}+.txt", header=None) for name in ("Train", "Test"))
x, x_test = (d.drop(columns=[LABEL, DIFFICULTY]) for d in (train, test))
y, y_test = (d[LABEL].ne("normal").astype(int) for d in (train, test))
# Attack types that the models have never seen.
new = ~test[LABEL].isin(train[LABEL])
```

The last line does the important work. It marks every test connection whose attack type never appears in training. That gives a separate score for the cases that matter most:

```python
"Attacks caught": recall_score(y_test, guess),
"New attacks caught": guess[new].mean(),
"False alarms": guess[y_test == 0].mean(),
```

Of the 22,544 test connections, 3,750 are new kinds of attack.

One more detail protects the test. The scaler and the encoder are fitted on the training file only. They sit in a pipeline with the model, so nothing about the test file reaches them early.

## What happened

| Model | Random split | Official split | New kinds caught | False alarms |
|---|---|---|---|---|
| Neural network (MLP) | 99.0% | 82.0% | 53% | 4.1% |
| Decision tree | 99.2% | 80.3% | 47% | 4.8% |
| Random forest | 99.5% | 78.0% | 29% | 2.8% |
| Nearest neighbours | 99.0% | 76.9% | 45% | 7.0% |
| Naive Bayes | 87.2% | 56.5% | 13% | 0.6% |

The first two number columns are accuracy. Every model fell, and the order changed. The random forest was the best of these five on familiar attacks. On the official test it came third, and it caught only 29% of the new kinds.

Low false alarms can mislead as well. Naive Bayes almost never raises a false alarm here, but it also misses about three quarters of all attacks.

## New attacks explain only part of the drop

It would be tidy to blame the whole fall on new kinds of attack. The saved results do not support that.

The published table gives the share of all attacks caught and the share of new kinds caught. From those figures I can work out the rest. The rates imply about 12,830 attacks in the test file, so roughly 9,080 of them are types the models had seen.

| Model | Known kinds caught | New kinds caught |
|---|---|---|
| Neural network (MLP) | about 79% | 53% |
| Decision tree | about 78% | 47% |
| Random forest | about 78% | 29% |

So even familiar types were harder in the official test. The examples in the test file appear to differ from the training examples, even when the attack has the same name. A random split hides that difference too, because it mixes both files.

The table also explains the new order. These three models are almost level on known attacks. The gap between them comes mostly from the new ones.

## What this comparison cannot say

The two tests differ in more than the split, and it is fair to say so.

- The first scripts turned words such as the protocol name into numbers. The later script gives each word its own column.
- The first scripts balanced the training data with artificial samples, using a method called SMOTE. The later one does not.
- The neural network is a different design. The first was built in TensorFlow and the second in scikit-learn.

The split is the most likely reason for a fall of this size across all five models. To measure its effect exactly, I would need to run one fixed pipeline on both splits. The project does not include that run.

NSL-KDD is also an old dataset, built from the KDD Cup 99 data. It is useful for comparing methods. It is weak evidence about a modern network. In the project's second dataset, one afternoon of traffic with one type of attack, five of six models passed 99.9%. That says more about the test than about the models.

## How to test a detector more honestly

1. **Use the official split when there is one.** Someone usually had a reason for it.
2. **Hold back whole kinds of attack.** If the data has no official split, remove one attack type from training and test on it.
3. **Score new and known attacks separately.** One average hides the weakness.
4. **Report false alarms next to attacks caught.** Either number alone can look good for a poor detector.
5. **Fit every preparation step on training data only.**
6. **Change one thing at a time.** Otherwise the cause of a drop stays uncertain.

## The result I would act on

The best model on the harder test missed almost half of the new kinds of attack. It also raised a false alarm on about 4% of normal connections. On a busy network, that would bury a small team in alerts.

None of these models is good enough to guard a network alone. A fair use would be as one signal among several, with a person reviewing what it finds.

The 99% figure was calculated correctly. It answered an easier question: can the model recognise attacks like the ones it has already studied? Defenders also need the answer to the harder one.

## References

- Tavallaee, M., Bagheri, E., Lu, W. and Ghorbani, A. A. (2009). [A detailed analysis of the KDD CUP 99 data set](https://doi.org/10.1109/CISDA.2009.5356528). IEEE Symposium on Computational Intelligence for Security and Defense Applications. [Author's copy](https://www.ee.torontomu.ca/~bagheri/papers/cisda.pdf).
- Canadian Institute for Cybersecurity. [NSL-KDD dataset](https://unb.ca/cic/datasets/nsl.html).
- Source code and saved results: [Packetarium on GitHub](https://github.com/sheikhabdullah-dev/packetarium).
