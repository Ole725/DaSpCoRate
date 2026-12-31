# /DaSpCoRate/backend/app/main.py

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import Integer, inspect, text
from app.core.database import engine
from app.models import trainer, couple, session, rating, session_enrollment, admin, round_style

logger = logging.getLogger(__name__)

trainer.Base.metadata.create_all(bind=engine)
couple.Base.metadata.create_all(bind=engine)
session.Base.metadata.create_all(bind=engine)
rating.Base.metadata.create_all(bind=engine)
session_enrollment.Base.metadata.create_all(bind=engine)
admin.Base.metadata.create_all(bind=engine)
round_style.Base.metadata.create_all(bind=engine)


def _ensure_decimal_rating_points() -> None:
    """
    Stellt verlustfrei sicher, dass ratings.points halbe Punkte (DECIMAL(3,1)) speichern kann.
    Bestehende INT-Werte (1, 2, 3) bleiben dabei vollständig als 1.0, 2.0, 3.0 erhalten.
    """
    try:
        inspector = inspect(engine)
        if "ratings" not in inspector.get_table_names():
            return
        columns = {col["name"]: col for col in inspector.get_columns("ratings")}
        points_col = columns.get("points")
        if points_col and isinstance(points_col["type"], Integer):
            if engine.dialect.name == "mysql":
                with engine.begin() as conn:
                    conn.execute(
                        text("ALTER TABLE ratings MODIFY COLUMN points DECIMAL(3,1) NOT NULL")
                    )
                logger.info("Migrated ratings.points column from INT to DECIMAL(3,1).")
    except Exception as exc:
        logger.warning("Could not verify/migrate ratings.points column: %s", exc)


def _migrate_masters_to_senioren() -> None:
    """
    Benennt bestehende Startgruppen 'Mas I'..'Mas V' verlustfrei in 'Sen I'..'Sen V' um.
    Berührt keine Bewertungen, IDs oder andere Tabellen.
    """
    try:
        inspector = inspect(engine)
        if "couples" not in inspector.get_table_names():
            return
        mapping = {
            "Mas I": "Sen I",
            "Mas II": "Sen II",
            "Mas III": "Sen III",
            "Mas IV": "Sen IV",
            "Mas V": "Sen V",
        }
        with engine.begin() as conn:
            for old_val, new_val in mapping.items():
                conn.execute(
                    text("UPDATE couples SET start_group = :new_val WHERE start_group = :old_val"),
                    {"new_val": new_val, "old_val": old_val},
                )
    except Exception as exc:
        logger.warning("Could not migrate Mas -> Sen start groups: %s", exc)


def _ensure_enrollment_unique_indexes() -> None:
    """
    Ergänzt UNIQUE-Constraints auf session_enrollment verlustfrei, falls keine Duplikate existieren.
    """
    try:
        inspector = inspect(engine)
        if "session_enrollment" not in inspector.get_table_names():
            return
        existing_uniques = {
            tuple(uc["column_names"])
            for uc in inspector.get_unique_constraints("session_enrollment")
        }
        # Auch über Unique-Indizes prüfen
        for idx in inspector.get_indexes("session_enrollment"):
            if idx.get("unique"):
                existing_uniques.add(tuple(idx["column_names"]))

        constraints = [
            ("uq_session_couple", ("session_id", "couple_id")),
            ("uq_session_start_number", ("session_id", "start_number")),
        ]
        with engine.begin() as conn:
            for name, cols in constraints:
                if cols in existing_uniques:
                    continue
                col_list = ", ".join(cols)
                dups = conn.execute(
                    text(
                        f"SELECT COUNT(*) FROM ("
                        f"SELECT {col_list} FROM session_enrollment "
                        f"GROUP BY {col_list} HAVING COUNT(*) > 1"
                        f") dup"
                    )
                ).scalar()
                if dups and dups > 0:
                    logger.warning(
                        "Überspringe UNIQUE %s (%s): %s Duplikat(e) gefunden.",
                        name, col_list, dups,
                    )
                    continue
                conn.execute(
                    text(f"ALTER TABLE session_enrollment ADD CONSTRAINT {name} UNIQUE ({col_list})")
                )
                logger.info("UNIQUE constraint %s (%s) hinzugefügt.", name, col_list)
    except Exception as exc:
        logger.warning("Could not verify/add enrollment unique constraints: %s", exc)


_ensure_decimal_rating_points()
_migrate_masters_to_senioren()
_ensure_enrollment_unique_indexes()

from app.api.v1.api import api_router
from app.core.config import settings


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json" if settings.ENABLE_DOCS else None,
    docs_url="/docs" if settings.ENABLE_DOCS else None,
    redoc_url="/redoc" if settings.ENABLE_DOCS else None,
)

if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def read_root():
    return {"message": "Willkommen zur DaSpCoRate API"}