# Midnight Cutover

Harborline Freight passed 34 of 36 tests before a planned move from email to a cloud service desk. The question in this fictional rollout is which teams can bring their open tickets over at midnight.

I’d move Duluth first. Of the 15,000 tickets in the three inboxes, Detroit couldn’t account for 28. Milwaukee’s supervisor got a critical alert eight minutes late. Both teams can stay on email while we retest the fixes.

[Open the shift log](https://errusch.github.io/saas-implementation/) · [Read the brief (PDF)](https://errusch.github.io/saas-implementation/brief.pdf) · [Download the workbook (Excel)](https://errusch.github.io/saas-implementation/implementation.xlsx)

## What went wrong in Milwaukee

An agent gets a critical shipment request at 23:50 UTC and transfers it to the next shift at 23:58. The supervisor has to get an alert if nobody acknowledges the request within 15 minutes. By the time the ticket changes hands, eight minutes have already gone by. The system gives the next shift another 15 minutes, so the alert goes out at 00:13.

![The eight-minute delay from the original deadline at 00:05 to the alert at 00:13 UTC](art/alert-timeline.svg)

The [two tests for this requirement](https://errusch.github.io/saas-implementation/#requirements/BR02) cover the same ticket with and without a transfer. In both cases the supervisor responsible for the ticket should get one alert at 00:05. [Replay the transfer](https://errusch.github.io/saas-implementation/#launch/D17) at each timestamp, then retest the fix. At 00:13 there should be no second alert.

## Where Detroit’s 28 tickets went

All 28 had the same old terminal code, DT2. Once the migration team maps that code to Detroit, I can [rerun just those 28 records](https://errusch.github.io/saas-implementation/#launch/D23) and check all 6,600 against the original list. If one ticket imports twice and another goes missing, the total still looks right. That’s why the check uses each ticket’s original ID.

Duluth passed all 12 tests and accounted for all 3,600 tickets. Before the sponsor approves the switch, the terminal manager still needs to sign off and the migration team needs to check every ticket that changed after the last import. The [cutover plan](https://errusch.github.io/saas-implementation/#rollout) assumes we can reverse each port separately. If the same problem affects all three, I’d stop the rollout.

## Checking the fixes

In the workbook, open **Defects** and change one gold cell at a time from Open to Verified. The UAT sheet keeps the original test results so you can compare them with the retest. The Launch sheet shows which desks qualify. The [traceability matrix](docs/traceability.csv) links each requirement to its acceptance criteria.

The optional [DMN decision table](docs/launch.dmn) describes the launch rules in a machine-readable format. `selectedCount` is the number of desks in the rollout. `blocked` is true when any selected desk fails its readiness checks. The website evaluates the same rules locally.

The website starts over when you refresh it. Download your decision first if you want a copy. A fresh download of the workbook starts with both original failures.

## When to hand off support

The [adoption report](https://errusch.github.io/saas-implementation/#adoption) assumes all three teams eventually switched over. Detroit met every target in week four. I’d keep supporting that team for at least one more week because [the weekly numbers](docs/adoption.csv) show it missed all three targets the week before.

## Running the project locally

Open `docs/index.html` in a browser. Run `node --test` to check the rules in [case.js](docs/case.js). Run `python3 tests/launch_table.py` to compare all 32 desk and retest combinations with the decision table. With Python and XlsxWriter installed, `python3 analysis/workbook.py` rebuilds the workbook and CSVs. Run `python3 analysis/brief.py` with ReportLab installed to rebuild the project brief. The [harbor illustration](docs/harbor.svg) remains available as a standalone [SVG study](art/illustrate.mjs). The headings use [Barlow Semi Condensed](docs/fonts/OFL.txt).

[Eric Rusch](https://github.com/errusch) created this example with AI assistance. Harborline Freight is fictional. All records, test results and sign-offs are simulated.
