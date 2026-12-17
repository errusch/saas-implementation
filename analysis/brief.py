"""Run from the repository root with Python and ReportLab."""

from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as m
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit

m.registerFont(TTFont("b", "docs/fonts/BarlowSemiCondensed-Bold.ttf"))
c = canvas.Canvas("docs/brief.pdf", pagesize=(612, 792), invariant=1)
c.setTitle("Midnight Cutover | Enterprise SaaS implementation")
c.setAuthor("Eric Rusch")
navy = "#111e22"
ink = "#111e22"
sea = "#1e5b49"
paper = "#FFFFFF"
grey = "#334548"
red = "#903b1d"
mint = "#ffca63"
cream = "#f1f4e9"
fog = "#E8F4ED"


def box(x, y, w, h, col, r=0):
    c.setFillColor(col)
    c.roundRect(x, 792 - y - h, w, h, r, stroke=0, fill=1)


def tx(x, y, s, size=11, face="Helvetica", color=ink):
    c.setFillColor(color)
    c.setFont(face, size)
    c.drawString(x, 792 - y, s)


def para(x, y, s, w=520, size=11, lead=16, col=grey, face="Helvetica"):
    for a in simpleSplit(s, face, size, w):
        tx(x, y, a, size, face, col)
        y += lead
    return y


def heading(number, name):
    box(0, 0, 612, 792, paper)
    box(0, 0, 612, 75, navy)
    tx(40, 45, "Harborline Freight", 17, "b", mint)
    tx(440, 45, "Midnight Cutover", 17, "b", cream)
    tx(
        40,
        117,
        ["Launch recommendation", "Incident log", "Rollout plan"][number - 1],
        16,
        "b",
        sea,
    )
    box(40, 132, 532, 1, "#ABBDB7")
    tx(39, 183, name, 26, "b")
    box(40, 745, 532, 1, "#C5D5D4")
    tx(
        40,
        765,
        "Eric Rusch created this fictional rollout with AI assistance.",
        9,
        "Helvetica",
        grey,
    )
    tx(516, 765, "Page %d of 3" % number, 10, "b", sea)


def link(y, name, target):
    tx(40, y, name, 13, "b", sea)
    c.linkURL(
        "https://errusch.github.io/saas-implementation/" + target,
        (40, 792 - y - 5, 300, 792 - y + 14),
        relative=0,
    )


def item(y, title, text):
    tx(40, y, title, 15, "b")
    return para(40, y + 20, text, 528)


heading(1, "I’d move Duluth first")
para(
    40,
    215,
    "Duluth accounted for every open ticket and passed all 12 tests. Milwaukee needs to fix a late alert and Detroit needs to find 28 missing tickets before either team switches.",
    520,
    12,
    17,
)
box(40, 275, 532, 86, navy)
for x, a, b in [
    (58, "240", "agents across three desks"),
    (236, "34 of 36", "acceptance tests passed"),
    (413, "14,972", "of 15,000 tickets matched"),
]:
    tx(x, 317, a, 24, "b", mint)
    tx(x, 340, b, 10, "Helvetica", cream)
cols = [50, 164, 253, 385, 467]
for x, t in zip(cols, ["Desk", "Trained", "Tickets matched", "Tests", "Decision"]):
    tx(x, 399, t, 9, "b", sea)
for i, row in enumerate(
    [
        ["Duluth", "59 / 60", "3,600 / 3,600", "12 / 12", "Pilot"],
        ["Milwaukee", "77 / 80", "4,800 / 4,800", "11 / 12", "Hold • D17"],
        ["Detroit", "96 / 100", "6,572 / 6,600", "11 / 12", "Hold • D23"],
    ]
):
    y = 429 + 32 * i
    box(40, y - 19, 532, 1, "#CDD9D6")
    for j, (x, t) in enumerate(zip(cols, row)):
        tx(
            x,
            y,
            t,
            11,
            "b" if j in [0, 4] else "Helvetica",
            (red if i else sea) if j == 4 else ink,
        )
item(
    538,
    "What changes at midnight",
    "Duluth’s 60 agents would use the cloud service desk to pick up open tickets. The next shift could see who owns each ticket, what the customer said and when a response is due. Agents could still read closed tickets. Billing, phone service and shipment tracking would stay where they are.",
)
item(
    629,
    "Why a pilot is possible",
    "Each port can switch separately. Duluth cleared the 95% training requirement and has no open P1 or P2 issues. Before the sponsor approves the switch, I’d ask the local manager to sign off and check every ticket that changed since the last import. A shared problem would put all three ports on hold.",
)
link(721, "Choose which teams switch", "")
c.showPage()
heading(2, "The shift change cost Milwaukee eight minutes")
para(
    40,
    218,
    "A critical request came in at 23:50 UTC. When the agent transferred it eight minutes later, the system gave the next shift another 15 minutes to acknowledge it.",
    522,
    12,
    17,
)
box(40, 279, 532, 92, navy)
box(72, 312, 437, 1, mint)
for x, t, label in [
    (66, "23:50", "Case arrives"),
    (186, "23:58", "Queue changes"),
    (319, "00:05", "Alert due"),
    (474, "00:13", "Actual alert"),
]:
    col = "#FFAA88" if x == 474 else mint
    box(x, 307, 11, 11, col, 5)
    tx(x - 8, 338, t, 15, "b", col)
    tx(x - 8, 355, label, 10, "Helvetica", cream)
tx(
    40,
    408,
    "Milwaukee defect D17 (P1) affects test T04 for requirement BR02.",
    10,
    "b",
    red,
)
item(
    434,
    "Who gets the alert at 00:05?",
    "The deadline needs to stay with the ticket even when the supervisor changes. I’d run T04 with a transfer and T03 without one. Before signing off, the duty supervisor should see both logs and confirm the right person got exactly one alert at 00:05 UTC each time.",
)
tx(
    40,
    531,
    "Detroit defect D23 (P2) affects test T05 for requirement BR03.",
    10,
    "b",
    red,
)
item(
    557,
    "Detroit’s missing tickets all had the same code",
    "Detroit stopped using DT2, but 28 tickets still had that code. I’d correct the mapping and reimport only those tickets. T05 should find each of the 6,600 original IDs exactly once. T06 checks the latest notes and attachment checksums on the same 20 tickets.",
)
box(40, 634, 532, 58, fog)
para(
    54,
    658,
    "You can try either fix in the simulator. The workbook keeps the original results so you can see what changed before asking the sponsor to approve a switch.",
    500,
    11,
    15,
    sea,
    "b",
)
link(721, "Replay the transfer in Milwaukee", "#launch/D17")
c.showPage()
heading(3, "When can the project team step back?")
item(
    235,
    "Preparing each desk in weeks 1 to 5",
    "I’d ask each desk to show me how it handles a late shipment. Once we agree on the six requirements, agents and supervisors can test them and practice switching back to email during an outage. Managers need to cover each shift and train at least 95% of their teams.",
)
item(
    324,
    "The switch in week 6",
    "At 23:30 UTC we stop edits and hold incoming mail. At 23:50 we check the latest changes. Only approved desks switch at midnight. After 15 minutes we test new tickets, alerts and access, then review the incident log at the one-hour mark.",
)
box(40, 391, 532, 78, "#F8E7DE")
para(
    54,
    412,
    "The incident lead stops the affected desks for late critical alerts, unauthorized access or missing or duplicate IDs. If the issue is shared, all desks stop. Disconnect those queues and freeze edits. Save the logs, check cloud changes and restore email. Process each message once and notify the sponsor within 30 minutes.",
    500,
    10.8,
    15,
    red,
    "b",
)
item(
    501,
    "Weeks 7 to 10 assume all three teams have switched",
    "Each desk needs two weeks in a row with at least 90% active use, 95% of first replies within 30 minutes and at most 1% duplicates. An agent must update or close a case to count.",
)
for x, t in zip(
    [40, 185, 309, 437], ["Week four", "Active use", "Timely replies", "Duplicates"]
):
    tx(x, 577, t, 9, "b", sea)
for x, t in zip([40, 185, 309, 437], ["All desks", "92.9%", "96.1%", "0.43%"]):
    tx(x, 604, t, 17, "b")
para(
    40,
    638,
    "I’d turn Duluth and Milwaukee over to their local teams. Detroit met all three targets for the first time in week four. The week before, 82 of 100 agents used the system, 1,510 of 1,630 replies were on time and 17 cases were duplicates. I’d work with Detroit’s supervisors and check again in week five.",
    523,
    11.3,
    16,
)
link(722, "Compare four weeks by desk", "#adoption")
c.showPage()
c.save()
