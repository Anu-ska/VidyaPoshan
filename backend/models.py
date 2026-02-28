"""
SQLAlchemy models for AP Food Distribution System
"""
from sqlalchemy import Column, String, Integer, Float, DateTime, Date, Boolean, ForeignKey, JSONB, Enum, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from database import Base
import enum as py_enum

class UserRole(str, py_enum.Enum):
    ADMIN = "admin"
    SUPERVISOR = "supervisor"
    CENTER_STAFF = "center_staff"
    AUDITOR = "auditor"

class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(20))
    role = Column(String(50), nullable=False, default=UserRole.CENTER_STAFF)
    center_id = Column(UUID(as_uuid=True))
    is_active = Column(Boolean, default=True)
    last_login = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    meal_entries = relationship("MealEntry", back_populates="created_by_user")
    attendance_records = relationship("Attendance", back_populates="recorded_by_user")
    stock_transactions = relationship("StockTransaction", back_populates="created_by_user")

class Center(Base):
    __tablename__ = "centers"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    center_code = Column(String(50), unique=True, nullable=False)
    location = Column(String(255))
    latitude = Column(Float)
    longitude = Column(Float)
    center_type = Column(String(50), nullable=False)
    block = Column(String(100))
    district = Column(String(100), default="Andhra Pradesh")
    pin_code = Column(String(10))
    capacity = Column(Integer)
    status = Column(String(50), default="active")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    meal_entries = relationship("MealEntry", back_populates="center")
    attendance = relationship("Attendance", back_populates="center")
    stock = relationship("Stock", back_populates="center")

class MealType(Base):
    __tablename__ = "meal_types"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    description = Column(String(500))
    calories = Column(Integer)
    protein_grams = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)

class MealEntry(Base):
    __tablename__ = "meal_entries"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    center_id = Column(UUID(as_uuid=True), ForeignKey("centers.id"), nullable=False, index=True)
    meal_date = Column(Date, nullable=False)
    meal_type_id = Column(UUID(as_uuid=True), ForeignKey("meal_types.id"))
    quantity_prepared = Column(Integer)
    quantity_distributed = Column(Integer)
    beneficiaries_count = Column(Integer)
    remarks = Column(String(500))
    photo_url = Column(String(500))
    status = Column(String(50), default="pending")
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    center = relationship("Center", back_populates="meal_entries")
    created_by_user = relationship("User", back_populates="meal_entries")
    photo_verifications = relationship("PhotoVerification", back_populates="meal_entry")

class Attendance(Base):
    __tablename__ = "attendance"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    center_id = Column(UUID(as_uuid=True), ForeignKey("centers.id"), nullable=False, index=True)
    date = Column(Date, nullable=False)
    beneficiaries_present = Column(Integer)
    beneficiaries_absent = Column(Integer)
    beneficiaries_total = Column(Integer)
    notes = Column(String(500))
    recorded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    center = relationship("Center", back_populates="attendance")
    recorded_by_user = relationship("User", back_populates="attendance_records")

class Stock(Base):
    __tablename__ = "stock"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    center_id = Column(UUID(as_uuid=True), ForeignKey("centers.id"), nullable=False, index=True)
    item_name = Column(String(255), nullable=False)
    item_code = Column(String(50))
    category = Column(String(100))
    quantity_on_hand = Column(Integer, default=0)
    quantity_reserved = Column(Integer, default=0)
    unit_of_measure = Column(String(20))
    reorder_level = Column(Integer)
    supplier = Column(String(255))
    last_received_date = Column(Date)
    expiry_date = Column(Date)
    cost_per_unit = Column(Float)
    status = Column(String(50), default="active")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    center = relationship("Center", back_populates="stock")
    transactions = relationship("StockTransaction", back_populates="stock")

class StockTransaction(Base):
    __tablename__ = "stock_transactions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    stock_id = Column(UUID(as_uuid=True), ForeignKey("stock.id"), nullable=False, index=True)
    transaction_type = Column(String(50), nullable=False)
    quantity = Column(Integer, nullable=False)
    transaction_date = Column(Date, nullable=False)
    notes = Column(String(500))
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    stock = relationship("Stock", back_populates="transactions")
    created_by_user = relationship("User", back_populates="stock_transactions")

class PhotoVerification(Base):
    __tablename__ = "photo_verifications"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    meal_entry_id = Column(UUID(as_uuid=True), ForeignKey("meal_entries.id"), nullable=False, index=True)
    photo_url = Column(String(500), nullable=False)
    verified_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    verification_status = Column(String(50), default="pending")
    verification_notes = Column(String(500))
    verified_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    meal_entry = relationship("MealEntry", back_populates="photo_verifications")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    action = Column(String(255), nullable=False)
    entity_type = Column(String(100))
    entity_id = Column(UUID(as_uuid=True))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    center_id = Column(UUID(as_uuid=True), ForeignKey("centers.id"))
    changes = Column(JSONB)
    ip_address = Column(String(45))
    timestamp = Column(DateTime, default=datetime.utcnow)
