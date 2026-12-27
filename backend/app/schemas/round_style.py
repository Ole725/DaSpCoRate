# /DaSpCoRate/backend/app/schemas/round_style.py

from typing import Literal
from datetime import datetime
from pydantic import BaseModel, ConfigDict

ROUND_DANCE_STYLE = Literal["Std", "Lat"]


class RoundStyleUpsert(BaseModel):
    session_id: int
    round: int
    dance_style: ROUND_DANCE_STYLE


class RoundStyleInDB(BaseModel):
    id: int
    session_id: int
    couple_id: int
    round: int
    dance_style: ROUND_DANCE_STYLE
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
