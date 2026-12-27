# /DaSpCoRate/backend/app/models/round_style.py

from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.sql import func
from app.core.database import Base


class CoupleRoundStyle(Base):
    __tablename__ = "couple_round_styles"
    __table_args__ = (
        UniqueConstraint("session_id", "couple_id", "round", name="uq_couple_round_style"),
    )

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    couple_id = Column(Integer, ForeignKey("couples.id", ondelete="CASCADE"), nullable=False, index=True)
    round = Column(Integer, nullable=False)
    dance_style = Column(String(10), nullable=False, default="Std")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
