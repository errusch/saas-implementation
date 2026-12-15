[![Midnight Cutover, an enterprise SaaS implementation](art/midnight.svg)](https://errusch.github.io/saas-implementation/)

# Moving three support teams to a cloud service desk

I’d let Duluth switch over at midnight and keep Milwaukee and Detroit on email. All three teams have trained at least 95% of their agents, and 34 of the 36 tests passed. The two that failed would leave one team waiting on a critical alert and another missing open tickets.

[Review the launch decision](https://errusch.github.io/saas-implementation/) · [Read the brief (PDF)](https://errusch.github.io/saas-implementation/brief.pdf) · [Download the workbook (Excel)](https://errusch.github.io/saas-implementation/implementation.xlsx)

## What went wrong in Milwaukee

An agent gets a critical shipment request at 11:50 p.m. and transfers it to the next shift at 11:58. The supervisor has to get an alert if nobody acknowledges the request within 15 minutes. By the time the ticket changes hands, eight minutes have already gone by. The system gives the next shift another 15 minutes, so the alert goes out at 12:13 a.m.

I’d [run the same test with and without the transfer](https://errusch.github.io/saas-implementation/#requirements/BR02). In both cases the supervisor responsible for the ticket should get one alert at 12:05 a.m.

## Where Detroit’s 28 tickets went

All 28 had the same old terminal code, DT2. Once the migration team maps that code to Detroit, I’d [rerun just those 28 records](https://errusch.github.io/saas-implementation/#launch/D23) and check all 6,600 against the original list. If one ticket imports twice and another goes missing, the total still looks right. That’s why the check uses each ticket’s original ID.

Duluth passed all 12 tests and accounted for all 3,600 tickets. I’d still want the terminal manager to sign off and the migration team to account for any changes since the last import before the sponsor approves the switch. The [cutover plan](https://errusch.github.io/saas-implementation/#rollout) assumes we can reverse each port separately. If the same problem affects all three, I’d stop the rollout.

## How to check the results

In the workbook, open **Defects** and change one gold cell at a time from Open to Verified. The UAT sheet keeps the original test results so you can compare them with the retest. The Launch sheet shows which desks qualify. The [traceability matrix](docs/traceability.csv) links each requirement to its acceptance criteria.

The website starts over when you refresh it. Download your decision first if you want a copy. A fresh download of the workbook starts with both original failures.

The [adoption report](https://errusch.github.io/saas-implementation/#adoption) assumes all three teams eventually switched over. Detroit met every target in week four. I’d keep supporting that team for at least one more week because [the weekly numbers](docs/adoption.csv) show it missed all three targets the week before.

## Running the project locally

Open `docs/index.html` in a browser. Run `node --test` to check the rules in [case.js](docs/case.js). With Python and XlsxWriter installed, `python3 analysis/workbook.py` rebuilds the workbook and CSVs. The [harbor illustration](art/illustrate.mjs) uses SVG and respects your reduced motion setting.

[Eric Rusch](https://github.com/errusch) created this example with AI assistance. Harborline Freight is fictional. All records, test results and sign-offs are simulated.
