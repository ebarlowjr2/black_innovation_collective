---
name: code-review-checklist
description: A practical checklist for reviewing a pull request in a small startup team. Use when asked to review code, a diff or a pull request.
---

# Code review checklist

Review in this order and stop to flag anything serious.

## 1. Correctness
- Does it do what the PR says? Try the edge cases: empty input, large input, errors, concurrency.
- Are errors handled and surfaced, not swallowed?

## 2. Security
- Is every user input validated?
- Are authorization checks on the server, not only in the UI?
- No secrets, keys or tokens in the code or logs. Database rules (for example row level security) are on for new tables.

## 3. Data
- Are migrations reversible or at least safe to run on live data?
- Any queries that will be slow as data grows?

## 4. Readability
- Clear names, small functions, comments that explain why, not what.
- Matches the project's existing patterns and design tokens.

## 5. Tests
- New behavior is covered. Tests would fail without the change.

## How to write feedback
Group comments as **Must fix**, **Should fix** and **Nit**. Explain the why and suggest a fix. Praise good work too.
