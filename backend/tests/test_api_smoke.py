import os
import sys
from datetime import date, datetime, timedelta, timezone

import jwt
import pytest
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")
os.environ.setdefault("SECRET_KEY", "unit-test-secret-key-at-least-32-bytes-long")
os.environ.setdefault("ACCESS_TOKEN_EXPIRE_MINUTES", "180")

from app.core import security
from app.core.config import settings
from app.core.database import Base
from app.crud import rating as crud_rating
from app.crud import trainer as crud_trainer
from app.crud import couple as crud_couple
from app.models import admin, couple, rating, round_style, session, session_enrollment, trainer
from app.schemas.couple import CoupleCreate
from app.schemas.rating import RatingCreate
from app.schemas.trainer import TrainerCreate


@pytest.fixture()
def db_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(bind=engine)
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()
        engine.dispose()


def test_bcrypt_roundtrip_and_invalid_password():
    pw = "StrongPass!2026"
    hashed = security.get_password_hash(pw)
    assert hashed.startswith("$2b$")
    assert security.verify_password(pw, hashed) is True
    assert security.verify_password("wrong", hashed) is False
    assert security.verify_password("x" * 100, hashed) is False


def test_jwt_access_token_lasts_at_least_two_hours():
    before = datetime.now(timezone.utc)
    token = security.create_access_token({"sub": "trainer@example.com", "role": "trainer"})
    payload = security.decode_access_token(token)
    assert payload is not None
    assert payload["sub"] == "trainer@example.com"
    assert payload["role"] == "trainer"
    exp = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
    assert exp - before >= timedelta(minutes=179)
    assert settings.ACCESS_TOKEN_EXPIRE_MINUTES >= 120


def test_jwt_invalid_and_expired_return_none():
    assert security.decode_access_token("not.a.jwt") is None
    expired = security.create_access_token(
        {"sub": "x@example.com", "role": "admin"},
        expires_delta=timedelta(seconds=-5),
    )
    assert security.decode_access_token(expired) is None


def test_couple_session_pagination_never_splits_sessions(db_session):
    tr = crud_trainer.create(
        db_session,
        TrainerCreate(first_name="T", last_name="One", email="t@example.com", password="pw1"),
    )
    cp = crud_couple.create(
        db_session,
        CoupleCreate(
            mr_first_name="A",
            mrs_first_name="B",
            start_group="HGR",
            start_class="A",
            dance_style="Std",
            email="c@example.com",
            password="pw1",
        ),
    )

    # Erstelle 12 Sessions mit je 2 Runden x 2 Kriterien (= 4 Ratings pro Session, 48 gesamt)
    for day in range(1, 13):
        s = session.Session(
            trainer_id=tr.id,
            session_date=date(2026, 1, day),
            title=f"Training {day}",
        )
        db_session.add(s)
        db_session.commit()
        db_session.refresh(s)
        for rnd in (1, 2):
            for cat in ("Technical Quality", "Movement to Music"):
                crud_rating.create(
                    db_session,
                    RatingCreate(
                        session_id=s.id,
                        couple_id=cp.id,
                        round=rnd,
                        category=cat,
                        points=2.0,
                    ),
                )

    summary = crud_rating.get_couple_summary(db_session, couple_id=cp.id)
    assert summary["attended_sessions_count"] == 12
    assert summary["total_points"] == pytest.approx(96.0)

    page1 = crud_rating.get_couple_sessions(db_session, couple_id=cp.id, offset=0, limit=10)
    assert len(page1["items"]) == 10
    assert page1["total_sessions"] == 12
    assert page1["has_more"] is True
    assert page1["items"][0]["session"].title == "Training 12"
    assert all(len(item["ratings"]) == 4 for item in page1["items"])

    page2 = crud_rating.get_couple_sessions(db_session, couple_id=cp.id, offset=10, limit=10)
    assert len(page2["items"]) == 2
    assert page2["has_more"] is False
    assert page2["items"][0]["session"].title == "Training 2"
    assert page2["items"][1]["session"].title == "Training 1"
    assert all(len(item["ratings"]) == 4 for item in page2["items"])

    all_pages = crud_rating.get_couple_sessions(db_session, couple_id=cp.id, offset=0, limit=None)
    assert len(all_pages["items"]) == 12
    assert all_pages["has_more"] is False


def test_session_enrollment_unique_constraints(db_session):
    tr = crud_trainer.create(
        db_session,
        TrainerCreate(first_name="T", last_name="Two", email="t2@example.com", password="pw1"),
    )
    cp1 = crud_couple.create(
        db_session,
        CoupleCreate(
            mr_first_name="A", mrs_first_name="B", start_group="HGR", start_class="A",
            dance_style="Std", email="c1@example.com", password="pw1",
        ),
    )
    cp2 = crud_couple.create(
        db_session,
        CoupleCreate(
            mr_first_name="C", mrs_first_name="D", start_group="HGR", start_class="A",
            dance_style="Std", email="c2@example.com", password="pw1",
        ),
    )
    s = session.Session(trainer_id=tr.id, session_date=date(2026, 2, 1), title="Unique Test")
    db_session.add(s)
    db_session.commit()
    db_session.refresh(s)

    db_session.add(session_enrollment.SessionEnrollment(session_id=s.id, couple_id=cp1.id, start_number=10))
    db_session.commit()

    # Doppeltes Paar in derselben Session -> IntegrityError
    db_session.add(session_enrollment.SessionEnrollment(session_id=s.id, couple_id=cp1.id, start_number=11))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    # Doppelte Startnummer in derselben Session -> IntegrityError
    db_session.add(session_enrollment.SessionEnrollment(session_id=s.id, couple_id=cp2.id, start_number=10))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()
