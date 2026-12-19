"""Jandiala (AC 14, SC) Round 3: sample allocation and daily route plan.

Reads tools/jandiala_areas.json (90 panchayat groups from the sample-plan workbook, with map points where
OpenStreetMap had the village) and writes app/jandiala/routes.js and tools/jandiala_route_plan.csv.

Sample: 3,300 = 1,100 per region (Jandiala south, Mehta east, Tarsikka north), split across areas in
proportion to post-SIR electorate, whole male/female pairs, at least 10 per area (largest remainder).
Team: 9 surveyors on day 1, 15 from day 2, about 30 interviews each a day. Day 1 starts in Jandiala Guru town.
Order: Jandiala region first (town outwards), then Tarsikka, then Mehta, by a nearest-neighbour tour.

Run:  python3 tools/jandiala_routes.py      (do not re-run once fieldwork has started)
"""
import json, math, os, re, csv

HERE = os.path.dirname(os.path.abspath(__file__))
PER_REGION = 1100
PER_DAY = 30
TEAM = lambda d: 9 if d == 1 else 15
REGIONS = ["Jandiala", "Tarsikka", "Mehta"]
TOWN = "Jandiala Guru"

A = json.load(open(os.path.join(HERE, "jandiala_areas.json"), encoding="utf-8"))


def largest_remainder(weights, total, minimum=0):
    s = sum(weights)
    raw = [w / s * total for w in weights]
    out = [max(minimum, int(r)) for r in raw]
    order = sorted(range(len(raw)), key=lambda i: -(raw[i] - int(raw[i])))
    k = 0
    while sum(out) < total:
        out[order[k % len(order)]] += 1; k += 1
    while sum(out) > total:
        j = max(range(len(out)), key=lambda i: out[i]); out[j] -= 1
    return out


# ---- 1. Targets per area ----
for reg in REGIONS:
    R = [a for a in A if a["region"] == reg]
    for a, p in zip(R, largest_remainder([a["elec"] for a in R], PER_REGION // 2, minimum=5)):
        a["n"], a["m"], a["f"] = 2 * p, p, p
        sh = [a["aap"], a["inc"], a["sad"], a["oth"]]
        a["pv"] = largest_remainder([x / sum(sh) for x in sh], a["n"])  # past vote 2022: AAP, INC, SAD, Others

# ---- 2. Approximate map points: OSM where found, else between booth-order neighbours of the same region ----
for reg in REGIONS:
    R = sorted([a for a in A if a["region"] == reg], key=lambda a: a["b0"])
    known = [a for a in R if a["ll"]]
    cen = [sum(a["ll"][0] for a in known) / len(known), sum(a["ll"][1] for a in known) / len(known)]
    for i, a in enumerate(R):
        if a["ll"]:
            continue
        prev = next((R[j]["ll"] for j in range(i - 1, -1, -1) if R[j]["ll_src"] == "osm"), None)
        nxt = next((R[j]["ll"] for j in range(i + 1, len(R)) if R[j]["ll_src"] == "osm"), None)
        pts = [p for p in (prev, nxt) if p] or [cen]
        a["ll"] = [round(sum(p[0] for p in pts) / len(pts), 5), round(sum(p[1] for p in pts) / len(pts), 5)]
        a["ll_src"] = "approx"


def km(p, q):
    r = math.pi / 180
    x, y = (q[0] - p[0]) * r, (q[1] - p[1]) * r
    h = math.sin(x / 2) ** 2 + math.cos(p[0] * r) * math.cos(q[0] * r) * math.sin(y / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def tour(points, start):
    """Nearest-neighbour path from `start`, improved with 2-opt (open path)."""
    left, path, cur = points[:], [], start
    while left:
        nx = min(left, key=lambda a: km(cur, a["ll"]))
        path.append(nx); left.remove(nx); cur = nx["ll"]
    better = True
    while better:
        better = False
        for i in range(len(path) - 1):
            for j in range(i + 2, len(path)):
                a0 = start if i == 0 else path[i - 1]["ll"]
                d0 = km(a0, path[i]["ll"]) + (km(path[j]["ll"], path[j + 1]["ll"]) if j + 1 < len(path) else 0)
                d1 = km(a0, path[j]["ll"]) + (km(path[i]["ll"], path[j + 1]["ll"]) if j + 1 < len(path) else 0)
                if d1 < d0 - 1e-6:
                    path[i:j + 1] = reversed(path[i:j + 1]); better = True
    return path


# ---- 3. Visiting order ----
town = next(a for a in A if a["area"] == TOWN)
seq, here = [town], town["ll"]
for reg in REGIONS:
    rest = [a for a in A if a["region"] == reg and a is not town]
    t = tour(rest, here)
    seq += t
    here = t[-1]["ll"]

# ---- 4. Cut the sequence into surveyor-days of about 30 ----
# A surveyor's day is filled with whole villages where possible (26-34 allowed); a big village is shared.
queue = [[a, a["n"]] for a in seq]
plan, day = [], 1
while queue:
    for w in range(1, TEAM(day) + 1):
        if not queue:
            break
        room, o = PER_DAY, 0
        while queue and room > 0:
            a, left = queue[0]
            if left <= room + 4:            # take the whole remainder of this village
                take = left
            elif room >= 8:                  # share a big village: whole M/F pairs
                take = room - room % 2
            else:
                break                        # too little room left: start the next village tomorrow / next person
            o += 1
            plan.append({"d": day, "w": w, "o": o, "a": a, "n": take})
            room -= take
            queue[0][1] -= take
            if queue[0][1] <= 0:
                queue.pop(0)
    day += 1

# ---- 5. Output ----
idx = {id(a): i for i, a in enumerate(A)}
rows = []
for p in plan:
    a = p["a"]
    n = p["n"]
    rows.append({
        "stop": f"D{p['d']}-S{p['w']:02d}-{p['o']}", "d": p["d"], "w": p["w"], "o": p["o"],
        "area": a["area"], "group": a["group"], "pa": a.get("pa") or "", "region": a["region"], "booths": a["booths"],
        "n": n, "m": n // 2, "f": n - n // 2, "areaN": a["n"], "ll": a["ll"], "llok": a["ll_src"] == "osm", "lead": a["lead"],
    })
AREAS = [{"region": a["region"], "area": a["area"], "group": a["group"], "pa": a.get("pa") or "", "booths": a["booths"], "elec": a["elec"],
          "n": a["n"], "m": a["m"], "f": a["f"], "pv": a["pv"], "lead": a["lead"],
          "v22": [a["aap"], a["inc"], a["sad"], a["oth"]], "ll": a["ll"]} for a in A]
out = os.path.join(HERE, "..", "app", "jandiala", "routes.js")
with open(out, "w", encoding="utf-8") as f:
    f.write("// AUTO-GENERATED by tools/jandiala_routes.py. Do not edit by hand.\n")
    f.write(f"// {sum(r['n'] for r in rows)} interviews, {len(set(r['d'] for r in rows))} field days. d = day, w = surveyor number, o = order in the day.\n")
    f.write("window.ROUTES=" + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n")
    f.write("window.AREAS=" + json.dumps(AREAS, ensure_ascii=False, separators=(",", ":")) + ";\n")
with open(os.path.join(HERE, "jandiala_route_plan.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["Day", "Surveyor", "Order", "Stop", "Region", "Area", "Panchayat group", "Booths", "Interviews", "Male", "Female", "Area target"])
    for r in rows:
        w.writerow([r["d"], f"J{r['w']:02d}", r["o"], r["stop"], r["region"], r["area"], r["group"], r["booths"], r["n"], r["m"], r["f"], r["areaN"]])

days = sorted(set(r["d"] for r in rows))
for d in days:
    R = [r for r in rows if r["d"] == d]
    print(f"Day {d}: {sum(r['n'] for r in R)} interviews, {len(set(r['w'] for r in R))} surveyors, "
          f"{len(set(r['area'] for r in R))} villages, regions {sorted(set(r['region'] for r in R))}")
print("total", sum(r["n"] for r in rows))
