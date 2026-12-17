"""Check the literal cells of launch.dmn against the case for every selection and retest."""

import json
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def check_table():
    table = ET.parse(ROOT / "docs/launch.dmn").find(".//{*}decisionTable")
    assert table.get("hitPolicy") == "UNIQUE"
    rules = []
    for rule in table.findall("{*}rule"):
        counts, blocked = [e.text for e in rule.findall("{*}inputEntry/{*}text")]
        result = json.loads(rule.findtext("{*}outputEntry/{*}text"))
        rules.append((set(map(int, counts.split(","))), blocked, result))

    # Use the application's own decision as the comparison, independently
    # deriving the blocked input from the two documented incident owners.
    cases = subprocess.check_output(
        [
            "node",
            "-e",
            """
        const {assess, ports} = require('./docs/case.js');
        for (let mask = 0; mask < 8; mask++) {
          const ids = ports.filter((_, i) => mask & (1 << i)).map(p => p.id);
          for (const fixes of [[], ['D17'], ['D23'], ['D17','D23']]) {
            console.log(JSON.stringify([ids, fixes, assess(ids, fixes).decision]));
          }
        }""",
        ],
        cwd=ROOT,
        text=True,
    ).splitlines()
    assert len(cases) == 32
    for case in cases:
        desks, fixed, expected = json.loads(case)
        blocked = ("MKE" in desks and "D17" not in fixed) or (
            "DET" in desks and "D23" not in fixed
        )
        results = [
            result
            for counts, condition, result in rules
            if len(desks) in counts and condition in ("-", json.dumps(blocked))
        ]
        assert results == [expected], (case, results)


if __name__ == "__main__":
    check_table()
    print("32 launch scenarios each match exactly one expected rule.")
