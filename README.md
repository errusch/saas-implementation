# Midnight Cutover

Harborline Freight has 15,000 open tickets in three shared inboxes. The plan is to move them to a cloud service desk at midnight. In this fictional rollout, 34 of 36 tests passed.

I’d move Duluth and leave the other two teams on email. Milwaukee’s test exposed a late alert at shift change. Detroit would lose track of 28 open tickets.

[Review the launch decision](https://errusch.github.io/saas-implementation/) · [Read the brief (PDF)](https://errusch.github.io/saas-implementation/brief.pdf) · [Download the workbook (Excel)](https://errusch.github.io/saas-implementation/implementation.xlsx)

## What went wrong in Milwaukee

An agent gets a critical shipment request at 11:50 p.m. and transfers it to the next shift at 11:58. The supervisor has to get an alert if nobody acknowledges the request within 15 minutes. By the time the ticket changes hands, eight minutes have already gone by. The system gives the next shift another 15 minutes, so the alert goes out at 12:13 a.m.

![The eight-minute delay from the original deadline at 00:05 to the alert at 00:13 UTC](art/alert-timeline.svg)

The [two tests for this requirement](https://errusch.github.io/saas-implementation/#requirements/BR02) cover the same ticket with and without a transfer. In both cases the supervisor responsible for the ticket should get one alert at 12:05 a.m.

## Where Detroit’s 28 tickets went

All 28 had the same old terminal code, DT2. Once the migration team maps that code to Detroit, I can [rerun just those 28 records](https://errusch.github.io/saas-implementation/#launch/D23) and check all 6,600 against the original list. If one ticket imports twice and another goes missing, the total still looks right. That’s why the check uses each ticket’s original ID.

Duluth passed all 12 tests and accounted for all 3,600 tickets. Before the sponsor approves the switch, the terminal manager still needs to sign off and the migration team needs to check every ticket that changed after the last import. The [cutover plan](https://errusch.github.io/saas-implementation/#rollout) assumes we can reverse each port separately. If the same problem affects all three, I’d stop the rollout.

## Checking the fixes

In the workbook, open **Defects** and change one gold cell at a time from Open to Verified. The UAT sheet keeps the original test results so you can compare them with the retest. The Launch sheet shows which desks qualify. The [traceability matrix](docs/traceability.csv) links each requirement to its acceptance criteria.

The website starts over when you refresh it. Download your decision first if you want a copy. A fresh download of the workbook starts with both original failures.

## When to hand off support

The [adoption report](https://errusch.github.io/saas-implementation/#adoption) assumes all three teams eventually switched over. Detroit met every target in week four. I’d keep supporting that team for at least one more week because [the weekly numbers](docs/adoption.csv) show it missed all three targets the week before.

## Running the project locally

Open `docs/index.html` in a browser. Run `node --test` to check the rules in [case.js](docs/case.js). With Python and XlsxWriter installed, `python3 analysis/workbook.py` rebuilds the workbook and CSVs. The [harbor illustration](art/illustrate.mjs) uses SVG and respects your reduced motion setting.

[Eric Rusch](https://github.com/errusch) created this example with AI assistance. Harborline Freight is fictional. All records, test results and sign-offs are simulated.
