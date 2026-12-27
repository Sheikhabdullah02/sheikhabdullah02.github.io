---
title: Fixing SQL injection and keeping it fixed
description: One unsafe line lets a search box rewrite a query. The repair takes two lines, and a test stops the old bug from returning.
date: 2026-12-27
repo: breachwright
area: security
stack: Python, Flask, SQLite, pytest
---

SQL injection has a simple cause and a well-known repair. The harder part is keeping it repaired. Code gets copied, rewritten and tidied, and one careless edit can bring the hole back.

This note takes one small web page through the whole cycle: the fault, the fix and the test that proves the fix. The code comes from my lab project [Breachwright](https://github.com/sheikhabdullah-dev/breachwright). The lab accepts connections only from your own computer by default. Test only systems you own or have permission to test.

## The fault

The page looks up a user by id. This is the unsafe version:

```python
# VULNERABLE: user input concatenated directly into the SQL string
sql = f"SELECT id, username, password, email FROM users WHERE id = {query_id}"
cur.execute(sql)
```

`query_id` is whatever the visitor typed. If they type `1`, the database receives a normal question and returns one user.

If they type `1 OR 1=1`, the database receives this:

```sql
SELECT id, username, password, email FROM users WHERE id = 1 OR 1=1
```

The visitor's text has changed the question. `1=1` is always true, so every row matches. The lab's table holds four invented users, including an admin, and the page shows them all.

![The same input takes two routes. Joined into the SQL, it returns four rows. Sent as a value, it returns none.](/diagrams/fixing-sql-injection-and-keeping-it-fixed.svg)

The database did nothing wrong. It received one string and had no way to know which part came from the programmer and which from the visitor. MITRE lists this weakness as [CWE-89](https://cwe.mitre.org/data/definitions/89.html).

## The fix

The repair sends the command and the value separately:

```python
sql = "SELECT id, username, password, email FROM users WHERE id = ?"
cur.execute(sql, (query_id,))
```

The `?` marks a place for a value. The structure of the query is settled by the first line, before any visitor's text is involved. Whatever arrives in the second line is compared with `id`. It cannot add a condition, end the statement or start a new one.

Two small details are easy to miss:

- `(query_id,)` needs its comma. That makes it a tuple with one item, which is what the function expects.
- The input is still text. SQLite compares the text `1` with the whole number 1 and finds a match, because the `id` column is declared as an integer. The text `1 OR 1=1` is not a number, so it matches nothing.

OWASP puts prepared statements with parameterised queries first in its [prevention guide](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html). Python's own [sqlite3 documentation](https://docs.python.org/3.10/library/sqlite3.html) also tells you to use placeholders instead of building the query with string formatting.

## Why filtering is a weaker answer

A tempting repair is to search the input for words such as `OR` and reject them. It fails in both directions. It can block an innocent search, and it depends on thinking of every dangerous spelling in advance.

Checking the input is still good practice for other reasons. An id should be a number, and a clear error is kinder than an empty page. Treat that as a second layer. The bound value is what removes the injection.

## A worked example: prove the repair

Trying the attack once by hand shows that it fails today. A test shows that it still fails after the next change.

The project's tests use one small helper to search either app:

```python
def search(app, text):
    return app.test_client().get("/", query_string={"id": text}).text
```

The first test shows that the attack is real:

```python
def test_injection_exposes_every_user():
    from vulnerable_lookup import app
    assert "admin@example.com" not in search(app, "1")
    assert "admin@example.com" in search(app, "1 OR 1=1")
```

The second runs the same attack against the fixed app:

```python
def test_bound_parameter_stops_the_injection():
    from defended_lookup import app
    assert "alice@example.com" in search(app, "1")
    assert "@example.com" not in search(app, "1 OR 1=1")
```

These two tests contain four separate claims, and each one has a job:

1. A normal search on the weak app does not show the admin. So the attack causes the leak.
2. The attack on the weak app does show the admin. So the payload works, and the test is aimed at a real hole.
3. A normal search on the fixed app still finds Alice. So the repair did not break the page.
4. The attack on the fixed app shows no user at all.

The third claim is often forgotten. A page that always returns nothing would pass a test that only checks for the attack.

The fourth looks for `@example.com`, which every sample user has. Checking for the admin alone would miss a partial leak.

## Test the test

A security test that can never fail is worse than none, because it gives false comfort. This one was checked too. In a copy of the project, the unsafe query went back into the fixed app and the tests ran again.

`test_bound_parameter_stops_the_injection` failed, and the other three tests in the project passed. That is the behaviour you want: one hole and one clear alarm.

You can do the same with any security fix. Undo it on purpose, confirm that the test complains, and then restore it.

The last step is to make the test run without anyone remembering to run it. The repository has a GitHub Actions workflow that runs the tests on every push to the main branch and on every pull request:

```yaml
- run: pip install -r requirements.txt pytest
- run: python -m pytest -q
```

## What the fix does not cover

A bound value protects one query. Every other query in an application needs the same care.

Placeholders also stand for values only. They cannot stand for a table name, a column name or a sort direction. If a visitor may choose one of those, compare the choice with a short fixed list and use the entry from your own list.

The lab page has other faults that a real system must not have. It stores passwords as plain text and shows them on the page. It sends database errors to the visitor. The bound value closes the injection. A real application would also hash passwords, use HTTPS, hide internal errors and give the database account as few rights as it needs.

## The short version

1. Never build a query by joining visitor text into it.
2. Use the placeholder your database library provides.
3. Write one test that shows the attack working on the weak version.
4. Write one that shows it failing on the fixed version, along with a normal search that still works.
5. Undo the fix once to see the test fail.
6. Run the tests automatically on every change.

The repair took two lines. The test is what keeps those two lines in place.

## References

- MITRE. [CWE-89: Improper Neutralization of Special Elements used in an SQL Command](https://cwe.mitre.org/data/definitions/89.html).
- OWASP. [SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).
- Python Software Foundation. [sqlite3: DB-API 2.0 interface for SQLite databases](https://docs.python.org/3.10/library/sqlite3.html).
- Source code and tests: [Breachwright on GitHub](https://github.com/sheikhabdullah-dev/breachwright).
