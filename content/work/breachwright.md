---
title: Breachwright, break in, then fix it
description: Two weak web apps are attacked and then repaired. Four automated tests prove that the same attacks stop working.
date: 2026-12-27
repo: breachwright
area: security
stack: Python, Flask, SQLite, pytest
---

## Problem

A security fix is easy to claim and harder to prove. A page can look the same after a repair, and a later edit can remove the protection without anyone noticing.

Breachwright is a small lab for two common weaknesses. One app lets a visitor guess a password without limit. The other lets a search box change a database query. Each app has a weak version and a fixed version, and tests run the same attack against both.

The lab is for learning on your own computer. The apps must never be put on the internet.

## Objectives

- Show each weakness in the smallest app that has it.
- Fix it with a change that is easy to read.
- Prove the attack works before the fix and fails after it.
- Keep that proof as a test that runs on every change.

## Architecture

![A table of two attacks. The weak apps give in to password guessing and SQL injection. The fixed apps lock out the guesser and return no users.](/diagrams/breachwright.svg)

There are four small Flask apps: a weak and a fixed login, and a weak and a fixed user lookup. The lookup apps read a SQLite database that a setup script fills with four invented users. One of them is an admin with id 99, a record that an ordinary search should never reveal.

By default the apps accept connections only from the computer they run on.

## How it works

**The login.** The weak version compares the password and answers. It keeps no record of failures. The fixed version stores the time of each wrong guess for each network address. After five wrong guesses within five minutes, it blocks that address. It also writes every attempt to a log.

```python
def is_locked_out(ip):
    prune_old_attempts(ip)
    return len(failed_attempts[ip]) >= LOCKOUT_THRESHOLD
```

**The lookup.** The weak version pastes the visitor's text into the SQL command. A search for `1 OR 1=1` becomes part of the command, so the database returns every user. The fixed version sends the command and the value separately:

```python
sql = "SELECT id, username, password, email FROM users WHERE id = ?"
cur.execute(sql, (query_id,))
```

The database now looks for a user whose id is the text `1 OR 1=1`. There isn't one.

## Decisions that mattered

**Two complete versions of each app.** The weak and fixed files are nearly identical, so the repair stands out when you compare them.

**A lock that expires.** Old failures drop out after five minutes. An honest user who mistypes a password gets back in without help. A guesser is slowed to about five wrong tries every five minutes from each address.

**The correct password is refused during a lock.** The test checks this on purpose. If the right password still worked, an attacker could keep guessing and wait for a success.

**Blocked attempts do not extend the lock.** Only wrong guesses are counted. A program that keeps trying cannot lock an address for ever.

**Bound values over filtering.** I did not try to list dangerous words. The query's structure is fixed before the visitor's text arrives, so the text has nothing to change.

## Testing

There are four tests, one for each app:

1. The weak login accepts 20 wrong guesses and then the right password.
2. The fixed login blocks even the right password after five wrong guesses.
3. The weak lookup hides the admin in a normal search and reveals it to the injected one.
4. The fixed lookup still finds a real user and shows nobody to the injected search.

Each test gets a fresh database in a temporary folder. All four pass, and GitHub Actions is set to run them on every push to the main branch and on every pull request.

The fourth test was also shown to fail when it should. With the unsafe query put back in a copy of the fixed app, that test fails and the other three still pass.

## Results

| Attack | Weak version | Fixed version |
|---|---|---|
| Repeated password guesses | Unlimited guesses find it | Locked for up to 5 minutes after 5 wrong guesses |
| Search for `1 OR 1=1` | Shows all four users | Shows nobody |

In a Kali Linux lab, the fixed login logged 23,116 blocked guesses. That figure is recorded in the project's README. The original log file is not in the repository.

## Limits

- The fixes cover these two attacks only.
- The lock follows the network address. An attacker with many addresses gets more guesses, so a real login should also limit guesses for each account.
- The list of failures lives in memory. Restarting the app clears it.
- The sample passwords are stored as plain text. A real system must hash them and use HTTPS.
- The lookup page shows passwords in its results, which no real page should do. It is there to make the leak obvious.

## What I learned

A good security test needs both halves. If the attack never worked in the test, its failure on the fixed app proves nothing.

The normal case needs a check too. A search page that returns nothing for everyone would also stop the injection, so the fourth test looks for a real user first.

The two repairs have different strengths. The bound value removes the injection from that query. The lock only slows guessing down, and the limits above show how it could be avoided.

I explain the database repair step by step in [Fixing SQL injection and keeping it fixed](/notes/fixing-sql-injection-and-keeping-it-fixed/). The code is [on GitHub](https://github.com/sheikhabdullah-dev/breachwright).
