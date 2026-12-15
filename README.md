[![Midnight Cutover • Enterprise SaaS implementation • Run the launch review](art/midnight.svg)](https://errusch.github.io/saas-implementation/)

# Which desks should go live at midnight?

A shipment request arrives at 23:50. Eight minutes later, another team takes over. The alert is due at 00:05. Milwaukee gets it at 00:13.

Harborline Freight is moving three Great Lakes support desks from shared inboxes to a cloud service desk. **34 of 36 tests pass.** One failure affects urgent shipments. The other leaves 28 open tickets behind.

[Run the launch review](https://errusch.github.io/saas-implementation/) · [Read the three-page brief](https://errusch.github.io/saas-implementation/brief.pdf) · [Download the Excel workbook](https://errusch.github.io/saas-implementation/implementation.xlsx)

## My recommendation

Pilot Duluth with its 60 agents. It has a complete match on 3,600 open tickets and all 12 tests pass. Keep Milwaukee and Detroit on email. This assumes each routing switch can be reversed independently. A shared failure stops the rollout at every desk.

| Decision | Evidence |
| --- | --- |
| Can the next shift trust the timer? | [Follow BR02 through the transfer test](https://errusch.github.io/saas-implementation/#requirements/BR02) and compare it with the no-transfer control. |
| Where did the 28 cases go? | [Inspect Detroit’s import](https://errusch.github.io/saas-implementation/#launch/D23), simulate a targeted replay and check the new totals. |
| Who can stop the switch? | [Read the cutover runbook](https://errusch.github.io/saas-implementation/#rollout) for decision owners, fallback steps and escalation timing. |
| Is local support ready to take over? | [Compare four weeks of adoption](https://errusch.github.io/saas-implementation/#adoption). All three desks hit their targets in week four. Only two have done it twice in a row. |

## Try the decision in Excel

Open **Defects** and change the two gold cells from **Open** to **Verified**, one at a time. Check **UAT** and **Launch** after each change. The original observations stay in the workbook. The final delta check and sponsor approval are separate decisions.

The website starts fresh on reload. Its decision download reflects the current selection. The workbook and [traceability matrix](docs/traceability.csv) start from the original case. The [weekly data](docs/adoption.csv) describes a separate scenario after both fixes.

## About the case

Portfolio exercise by [Eric Rusch](https://github.com/errusch), created with AI assistance. Harborline Freight, its test executions, sign-offs and performance figures are fictional. The application uses synthetic data and runs entirely in the browser.

Open `docs/index.html` locally. Run `node --test` to verify the decision rules in [case.js](docs/case.js). With Python and XlsxWriter installed, `python3 analysis/workbook.py` regenerates the workbook and CSVs. The original [harbor illustration](art/illustrate.mjs) is drawn with SVG and supports reduced motion.
