# Stockline · A frontend evaluation exercise

[Try the live simulator](https://amirkupzhassarov.github.io/fitting-room-demo/stockline/) · [Mobile reference](mobile.png) · [TypeScript model](model.ts) · [UI tests](ui_test.py)

An independent exercise using fictional inventory. The interface, reference images and test cases were prepared with coding assistance. There is no client data, live integration or ordering endpoint.

**Try this first.** Move Arrival day from 10 to 25. The store finishes with 72 lamps, yet misses 32 sales. A simple end-of-month balance would hide that shortage.

![Desktop reference with default order](desktop.png)

## Candidate brief

Reconstruct the desktop and mobile views from the references. Implement a client-side forecast in TypeScript. Use native controls or accessible equivalents. No external data or image assets are required. The screenshots are targets, never runtime content.

| Product | Day 0 | Daily demand |
| --- | ---: | ---: |
| Desk lamp | 160 | 8 |
| Clay vase | 96 | 12 |
| Oak tray | 225 | 6 |

Start with the lamp, 30 days, an enabled receipt of 120 units on day 10 and day 10 selected. Changing products replaces opening stock and daily demand only. Demand ranges from 1 to 24. The delivery can arrive on days 1–30 in quantities of 0–300 by tens. Retain delivery settings when disabled or outside the current horizon.

For each day receive stock first, sell up to the available quantity, then count unmet demand as lost units. No backorders. Report closing stock, first day strictly below 30 and cumulative lost units. Show a no-order comparison and a safety line on the same scale. Support a 14/30-day switch, pointer inspection, keyboard day selection and full reset. Clamp the inspected day when shortening the horizon. No persistence required.

## Evaluation rubric

| Points | Observable evidence |
| ---: | --- |
| 30 | Day-by-day balances, no negative inventory, missed sales survive late receipts. |
| 20 | Product, order, horizon and reset transitions update every dependent value. |
| 20 | Both series reflect the data. Pointer and keyboard inspection agree at each day. |
| 15 | Desktop and mobile hierarchy match the references. No horizontal overflow at 320 px. |
| 15 | Named controls, visible focus, keyboard operation and readable text equivalents for chart values. |

A static screenshot fails the functional checks. Inspect layout and keyboard focus manually alongside the automated checks. Score each row independently.

| Change from reset | Closing | First below 30 | Lost |
| --- | ---: | --- | ---: |
| None | 40 | Never | 0 |
| Disable order | 0 | Day 17 | 80 |
| Deliver on day 25 | 72 | Day 17 | 32 |
| Deliver on day 30 | 112 | Day 17 | 72 |
| Day 30 delivery, 14-day view | 48 | Never | 0 |

## Reproduce

From this directory with Node 24 and Python 3.11+:

~~~sh
npm ci
npm test
python -m pip install playwright
python -m playwright install chromium
python -m http.server 8176 --bind 127.0.0.1
~~~

In another terminal run `python ui_test.py` from this directory. Set CHROME_CHANNEL to chrome for installed Google Chrome, or STOCKLINE_URL to the live URL for a deployment check. The browser tests target this reference implementation. For alternative submissions adapt the selectors, keeping the expected results independent. The compiled dist files are checked in for GitHub Pages.
