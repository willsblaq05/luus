"""Seeds projects from seed_data.json (exported from the frontend data layer).

Idempotent: existing slugs are left untouched, new slugs are inserted.
Run from backend after applying migrations: python seed.py
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from sqlmodel import Session, select  # noqa: E402

from app.db import engine  # noqa: E402
from app.models import Project  # noqa: E402

DATA = Path(__file__).resolve().parent / "seed_data.json"


def main() -> None:
    payload = json.loads(DATA.read_text(encoding="utf-8"))
    projects = payload["projects"]

    inserted = 0
    with Session(engine) as session:
        for i, p in enumerate(projects):
            existing = session.exec(
                select(Project).where(Project.slug == p["slug"])
            ).first()
            if existing:
                continue
            session.add(
                Project(
                    slug=p["slug"],
                    title=p["title"],
                    category=p["category"],
                    location=p["location"],
                    overview=p["overview"],
                    details=p["details"],
                    images=p["images"],
                    featured=p["featured"],
                    sort_order=i,
                )
            )
            inserted += 1
        session.commit()

    print(f"seed: {inserted} new / {len(projects) - inserted} existing projects")


if __name__ == "__main__":
    main()
