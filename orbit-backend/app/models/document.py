from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Integer as SAInteger, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    filename = Column(String(500), nullable=False)
    original_name = Column(String(500), nullable=False)
    content_type = Column(String(100), nullable=True)
    file_size = Column(SAInteger, nullable=True)
    storage_path = Column(String(1000), nullable=False)
    summary = Column(Text, nullable=True)
    status = Column(String(50), default="uploaded")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="documents")