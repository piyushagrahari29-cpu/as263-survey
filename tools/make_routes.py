# Builds app/routes.js from the route-guide workbook. Re-run whenever the workbook changes.
import openpyxl, json, sys, urllib.parse, datetime
src, out = sys.argv[1], sys.argv[2]
FIX = {"चाैखण्डी": "चौखण्डी", "चाैक गंगादास": "चौक गंगादास"}   # same spelling as the Q2a locality list
wb = openpyxl.load_workbook(src)
ws = wb["Enumerator Routes"]
hdr = [c.value for c in ws[4]]
col = {h: i for i, h in enumerate(hdr)}
def q(cell):  # keep only the Maps search text; the app rebuilds the link (keeps the file small)
    t = cell.hyperlink.target if cell.hyperlink else ""
    return urllib.parse.parse_qs(urllib.parse.urlparse(t).query).get("query", [""])[0]
stops = []
for row in ws.iter_rows(min_row=5):
    v = [c.value for c in row]
    if not v[0]: continue
    d = datetime.date(2026, 12, int(str(v[col["Date"]]).split()[0]))
    ward = FIX.get(v[col["Ward"]], v[col["Ward"]])
    stops.append({"date": d.isoformat(), "day": v[col["Day"]], "e": v[col["Enumerator"]], "o": v[col["Order"]],
        "ward": ward, "stop": v[col["Stop ID"]], "n": v[col["Interviews at stop"]], "booth": str(v[col["Booth (भाग)"]]),
        "lm": v[col["Landmark: polling station"]], "lmQ": q(row[col["Landmark map"]]),
        "loc": v[col["Locality (अनुभाग)"]], "locQ": q(row[col["Locality map"]]),
        "house": str(v[col["Start house no."]]), "reserve": v[col["Reserve point"]]})
js = ("// AUTO-GENERATED from the route-guide workbook by tools/make_routes.py — do not edit by hand.\n"
      "// Which login ID works as which enumerator (E1–E6). Change here if the team changes.\n"
      "window.ENUM_MAP = {E1:\"SRV-01\", E2:\"SRV-02\", E3:\"SRV-03\", E4:\"SRV-04\", E5:\"SRV-05\", E6:\"SRV-06\"};\n"
      "window.ROUTES = " + json.dumps(stops, ensure_ascii=False, separators=(",", ":")) + ";\n")
open(out, "w", encoding="utf-8").write(js)
print(len(stops), "stop visits,", sum(s["n"] for s in stops), "interviews,", len(js)//1024, "KB")
