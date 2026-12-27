---
title: Clausewright, policy answers with proof
description: A document assistant that links every sentence to its clause and declines when the evidence is weak. Tested on 34 labelled questions.
date: 2026-12-27
repo: clausewright
area: ai
stack: Python, BM25, pypdf, python-docx, Gemini
---

## Problem

Policy documents hide short answers inside long pages. A chatbot can answer quickly, but it can also sound sure when it is wrong. For rules, that is a serious fault. The reader needs the answer, the clause it came from, and an honest "I don't know" when the documents are silent.

Clausewright is a small assistant built around those three needs.

## Objectives

- Read PDF, Word and text policies and split them into numbered clauses.
- Answer from those clauses only, with a citation on every sentence.
- Check each sentence against the clause it cites before showing it.
- Decline when the evidence is weak, and say who to ask.
- Measure all of this on labelled questions.

## Architecture

![Policy files are split into clauses and searched. An evidence check and a citation check can each lead to an answer or to a polite refusal.](/diagrams/clausewright.svg)

The code is one Python package with a module for each step: reading, search, answering, evaluation and a local web page. The page listens only on the user's own computer.

A language model is optional. By default the assistant runs offline and quotes the clauses word for word. Gemini or Claude can be switched on through an environment variable.

## How it works

1. **Split.** Lines such as "1.2 Work submitted..." become clauses. Wrapped lines are joined back together. Text that belongs to no clause is reported, so nothing disappears quietly. The three sample policies give 17 clauses.
2. **Search.** I wrote BM25, a keyword ranking formula, without a search library. A small synonym list links everyday words to policy words, such as "retake" to "resit".
3. **Check the evidence.** The assistant looks at the top score and at how many of the question's words appear in the supporting clauses. It also declines when a question is ambiguous, when two policies disagree, or when someone asks it to predict a decision.
4. **Answer.** The generator sees the best three clauses.
5. **Check the citations.** Every statement must cite a clause that was supplied. At least half of its content words must appear there, and so must every number.

The number check is short:

```python
bad = [n for n in find_numbers(clean) if n not in allowed_numbers]
if bad:
    return False, f"number(s) {', '.join(bad)} not in the cited clause"
```

## Decisions that mattered

**The checks sit outside the model.** The prompt asks a model to cite its sources, and then ordinary code verifies the result. A sentence with an invented number is removed even when the model sounds confident.

**Search can be inspected.** For any clause I can list each word's share of the score. That made the failures below easy to trace.

**Refusal is a normal result.** Each refusal carries a reason, such as `low_coverage` or `decision_request`. The evaluation counts wrong refusals and wrong answers separately.

**Document text is treated as untrusted.** Passages are escaped before they reach a model, so a policy file cannot close its own tag and pose as an instruction.

## Testing

There are 82 automated tests, and I use a separate set of 34 questions with hand-written labels. Of these, 24 have an answer in the policies and 10 should be declined. The ten cover off-topic questions, missing policies, vague questions and requests for a decision.

Search is scored on the 24 answerable questions. An answer counts as correct when it contains every keyword I listed for that question. That is an automatic proxy for a human judgement.

## Results

These figures come from the offline mode, without a language model.

| Measure | Result |
|---|---|
| Right clause in the top 3 | 95.8% (23 of 24) |
| Answers judged correct | 79.2% (19 of 24) |
| Right choice between answering and declining | 91.2% (31 of 34) |
| Statements without support | 0 |

The last row needs care. Offline mode quotes clauses word for word, so its statements should always pass. The check matters more when a model writes the text. In one saved Gemini run it caught one unsupported statement, and the assistant declined that question. Two questions in that run fell back to offline mode because the model call failed. A second saved run fell back on 23 questions, so I don't use it as evidence about the model.

The three wrong choices have clear causes:

- "What is the penalty for going over the word limit?" found the right clause first. It was then declined, because "penalty", "going" and "over" do not appear in the clause.
- A question about handing work in a few hours late was declined for the same reason.
- "How do I apply for a parking permit?" was answered. "Permit" matched "permitted" in an unrelated clause.

## Limits

- The policies are invented examples. No real institution's rules are included.
- Keyword search can miss a question that uses very different words.
- The citation check compares words and numbers. It cannot prove that a reworded sentence means the same thing.
- The thresholds were set for this small collection and must be checked again for new documents.
- 34 questions is a small test.
- Claude was tested only with a stand-in for the real service.
- Answers are guidance, not official decisions.

## What I learned

Finding the right clause and answering well are separate problems. The right clause was in the top three for 23 of 24 questions, yet only 19 answers were judged correct.

A refusal rule needs its own test cases. Without the ten questions that should be declined, the parking permit mistake would not appear in the results.

The coverage threshold trades one kind of error for another. Word overlap wrongly refused two good questions and still let a bad one through, so meaning-based search would be a sensible next experiment.

Built with AI assistance. The code and the full evaluation report are [on GitHub](https://github.com/sheikhabdullah-dev/clausewright).
