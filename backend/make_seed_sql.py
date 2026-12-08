"""Converts seed_data.json → seed.sql (for running in Neon's SQL Editor).

Run:  python backend/make_seed_sql.py
"""

import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
data = json.loads((BASE / "seed_data.json").read_text(encoding="utf-8"))


def q(v) -> str:
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "TRUE" if v else "FALSE"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, list):
        return "'" + json.dumps(v).replace("'", "''") + "'::json"
    return "'" + str(v).replace("'", "''") + "'"


lines = [
    "-- Seed 9 Luus Interiors projects (safe to re-run: ON CONFLICT DO NOTHING)",
    "BEGIN;",
]
for i, p in enumerate(data["projects"]):
    cols = [
        "slug", "title", "category", "location", "overview",
        "short_description", "description",
        "details", "images", "featured", "published",
        "sort_order", "display_order", "created_at", "updated_at",
    ]
    vals = [
        q(p["slug"]), q(p["title"]), q(p["category"]), q(p["location"]),
        q(p["overview"]), q(p["overview"]), q(p["overview"]),
        q(p["details"]), q(p["images"]), q(p["featured"]), "TRUE",
        str(i), str(i), "now()", "now()",
    ]
    lines.append(
        "INSERT INTO project (" + ",".join(cols) + ") VALUES ("
        + ",".join(vals) + ") ON CONFLICT (slug) DO NOTHING;"
    )
lines.append("COMMIT;")
lines.append("SELECT slug, title, category FROM project ORDER BY sort_order;")

out = BASE / "seed.sql"
out.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"wrote {out}, {len(data['projects'])} projects")
