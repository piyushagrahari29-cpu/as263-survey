# Adds a pilot day (8 Dec) to app/routes.js: all W01 stops for E1–E3, with "P-" stop IDs
# so pilot interviews never count against the real 9 Dec stops.
import json, re, sys
p = "app/routes.js"; s = open(p, encoding="utf-8").read()
m = re.search(r"window\.ROUTES = (\[.*\]);", s, re.S); R = json.loads(m.group(1))
R = [x for x in R if x["date"] != "2026-12-08"]
w01 = {}
for x in R:
    if x["stop"].startswith("W01-") and x["stop"] not in w01: w01[x["stop"]] = x
pilot = []
for e in ["E1", "E2", "E3"]:
    for i, sid in enumerate(sorted(w01), 1):
        pilot.append({**w01[sid], "date": "2026-12-08", "day": "Pilot", "e": e, "o": i, "stop": "P-" + sid})
s = s.replace(m.group(1), json.dumps(pilot + R, ensure_ascii=False, separators=(",", ":")))
open(p, "w", encoding="utf-8").write(s)
print(len(pilot), "pilot stop visits added;", sum(x["n"] for x in w01.values()), "interviews in W01")
