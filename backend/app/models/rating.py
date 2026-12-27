# /DaSpCoRate/backend/app/models/rating.py

from sqlalchemy import Column, Integer, Numeric, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Rating(Base):
    __tablename__ = "ratings" # Name der Datenbanktabelle

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id", ondelete="CASCADE"), nullable=False) # FOREIGN KEY
    couple_id = Column(Integer, ForeignKey("couples.id", ondelete="CASCADE"), nullable=False) # FOREIGN KEY
    round = Column(Integer, nullable=False)
    category = Column(String(255), nullable=False)
    points = Column(Numeric(3, 1, asdecimal=False), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Beziehungen zu den verknüpften Session- und Couple-Objekten
    session = relationship("Session", back_populates="ratings")
    couple = relationship("Couple", back_populates="ratings")