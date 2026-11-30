# AI Use-Case Prioritizer

A local tool that compares four fictional AI proposals on value, data readiness, feasibility, cost and risk. The weights and budget are exposed and editable, and it produces a **pilot**, **defer** or **investigate** recommendation for each, with the reason.

## Stack
Plain HTML/CSS/JS, dependency-free Node static server. No model and no paid API. Logic is in `lib/prioritize.js`, shared by the UI and tests.

## Run it
```
node server.js
```
Opens `http://localhost:5084`.

## How it works
Weighted score = value×w + feasibility×w − cost×w (cost scaled 0–5 against the costliest proposal) − risk×w. Checks run in this order: a proposal **without approved data is "investigate"** and can never be the pilot, however high its score; a proposal over budget is deferred; the top-scoring remaining proposal is the **pilot**; the rest are deferred.

## Worked example (synthetic)
Proposal C (churn prediction) has the top value, 5, but no approved data, so it goes to investigation. With default weights, A (support triage) is the pilot. Raising the cost weight from 0.2 to 0.6 makes the cheap FAQ assistant (D) the top eligible pilot instead. A 50,000 budget defers the 90,000 contract-extraction proposal.

## Tests
```
node --test
```
6/6 passing: high value without approved data is investigate; investigate never becomes the pilot; default pilot; heavier cost weight changes the pilot; smaller budget defers; no eligible proposal means no pilot.

## Scope and limits
Fixture scores (1–5) are judgments, not measurements. A single linear scoring model and one budget. It recommends; people decide which pilot to fund and what evidence the next proposal needs.

## 60-second walkthrough
1. Show the high-value idea sent to investigation for lack of data. 2. Show the pilot with default weights. 3. Raise the cost weight and watch the pilot change. The pilot I would fund is the top eligible one, and the evidence for the next is approved data for the churn idea.
