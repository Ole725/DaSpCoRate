# /DaSpCoRate/backend/app/api/v1/endpoints/round_styles.py

from typing import List, Union
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.dependencies import get_current_couple, get_current_trainer_or_admin
from app.models.couple import Couple
from app.models.trainer import Trainer
from app.models.admin import Admin
from app.models.round_style import CoupleRoundStyle
from app.crud import session as crud_session
from app.crud import couple as crud_couple
from app.schemas import round_style as schemas_round_style

router = APIRouter()


@router.get("/me", response_model=List[schemas_round_style.RoundStyleInDB])
def read_my_round_styles(
    db: Session = Depends(get_db),
    current_couple: Couple = Depends(get_current_couple),
):
    """Gibt alle gespeicherten Tanzstile (Standard/Latein) pro Runde für das eingeloggte Paar zurück."""
    return (
        db.query(CoupleRoundStyle)
        .filter(CoupleRoundStyle.couple_id == current_couple.id)
        .all()
    )


@router.put("/me", response_model=schemas_round_style.RoundStyleInDB)
def upsert_my_round_style(
    payload: schemas_round_style.RoundStyleUpsert,
    db: Session = Depends(get_db),
    current_couple: Couple = Depends(get_current_couple),
):
    """Speichert oder aktualisiert den Tanzstil (Std/Lat) für eine Runde des eingeloggten Paares."""
    if payload.round < 1:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Round must be >= 1.",
        )

    session = crud_session.get(db, session_id=payload.session_id)
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")

    existing = (
        db.query(CoupleRoundStyle)
        .filter(
            CoupleRoundStyle.session_id == payload.session_id,
            CoupleRoundStyle.couple_id == current_couple.id,
            CoupleRoundStyle.round == payload.round,
        )
        .first()
    )

    if existing:
        existing.dance_style = payload.dance_style
        db.add(existing)
        db.commit()
        db.refresh(existing)
        return existing

    created = CoupleRoundStyle(
        session_id=payload.session_id,
        couple_id=current_couple.id,
        round=payload.round,
        dance_style=payload.dance_style,
    )
    db.add(created)
    db.commit()
    db.refresh(created)
    return created


@router.get("/couple/{couple_id}", response_model=List[schemas_round_style.RoundStyleInDB])
def read_couple_round_styles(
    couple_id: int,
    db: Session = Depends(get_db),
    current_user: Union[Trainer, Admin] = Depends(get_current_trainer_or_admin),
):
    """Gibt die gespeicherten Tanzstile pro Runde für ein bestimmtes Paar zurück (Trainer/Admin)."""
    couple = crud_couple.get(db, couple_id=couple_id)
    if not couple:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Couple not found.")

    return (
        db.query(CoupleRoundStyle)
        .filter(CoupleRoundStyle.couple_id == couple_id)
        .all()
    )
