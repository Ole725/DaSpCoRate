# /DaSpCoRate/backend/app/schemas/rating.py

from pydantic import BaseModel, ConfigDict, field_validator
from typing import List, Literal
from datetime import datetime
from app.schemas.session import SessionInDB

# Definition der erlaubten Bewertungskategorien und Punktzahlen
RATING_CATEGORIES = Literal[
    "Technical Quality", "Movement to Music", "Partnering Skill",
    "Choreography and Presentation", "Posture & Balance", "Start/Ending",
    "Floorcraft", "Stamina", "Appearance"
]
VALID_RATING_POINTS = {0.5, 1.0, 1.5, 2.0, 2.5, 3.0}


def _validate_rating_points(value: float) -> float:
    numeric_value = float(value)
    if numeric_value not in VALID_RATING_POINTS:
        raise ValueError("Points must be one of 0.5, 1.0, 1.5, 2.0, 2.5, 3.0")
    return numeric_value


# Basis-Schema für Rating-Attribute
class RatingBase(BaseModel):
    session_id: int
    couple_id: int
    round: int
    category: RATING_CATEGORIES # Nur erlaubte Kategorien
    points: float               # Punktzahlen in 0.5er-Schritten von 0.5 bis 3.0

    @field_validator("points")
    @classmethod
    def validate_points(cls, value: float) -> float:
        return _validate_rating_points(value)


# Schema für die Erstellung einer neuen Bewertung
class RatingCreate(RatingBase):
    pass


# Schema für die Aktualisierung einer Bewertung
class RatingUpdate(BaseModel):
    points: float

    @field_validator("points")
    @classmethod
    def validate_points(cls, value: float) -> float:
        return _validate_rating_points(value)


# Schema für das Lesen einer Bewertung aus der Datenbank
class RatingInDB(RatingBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True) # Pydantic V2 Anpassung


class CoupleRatingSummary(BaseModel):
    attended_sessions_count: int
    total_points: float


class CoupleRatingSessionGroup(BaseModel):
    session: SessionInDB
    ratings: List[RatingInDB]


class PaginatedCoupleRatingSessions(BaseModel):
    items: List[CoupleRatingSessionGroup]
    total_sessions: int
    total_points: float
    offset: int
    limit: int
    has_more: bool