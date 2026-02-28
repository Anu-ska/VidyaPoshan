"""
Meal entries and distribution routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from datetime import date
from database import get_db
from models import MealEntry, MealType

router = APIRouter()

class MealEntryCreate(BaseModel):
    center_id: str
    meal_date: date
    meal_type_id: str = None
    quantity_prepared: int = None
    quantity_distributed: int = None
    beneficiaries_count: int = None
    remarks: str = None
    photo_url: str = None

class MealEntryUpdate(BaseModel):
    quantity_distributed: int = None
    beneficiaries_count: int = None
    remarks: str = None
    status: str = None

class MealEntryResponse(BaseModel):
    id: str
    center_id: str
    meal_date: date
    meal_type_id: str
    quantity_prepared: int
    quantity_distributed: int
    beneficiaries_count: int
    status: str
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[MealEntryResponse])
async def get_meal_entries(
    center_id: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """Get meal entries with optional filtering"""
    query = db.query(MealEntry)
    
    if center_id:
        query = query.filter(MealEntry.center_id == center_id)
    if status:
        query = query.filter(MealEntry.status == status)
    
    entries = query.order_by(MealEntry.meal_date.desc()).all()
    return entries

@router.post("/", response_model=MealEntryResponse, status_code=status.HTTP_201_CREATED)
async def create_meal_entry(entry: MealEntryCreate, db: Session = Depends(get_db)):
    """Create meal distribution record"""
    new_entry = MealEntry(**entry.dict())
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

@router.put("/{entry_id}", response_model=MealEntryResponse)
async def update_meal_entry(
    entry_id: str,
    entry: MealEntryUpdate,
    db: Session = Depends(get_db)
):
    """Update meal entry"""
    db_entry = db.query(MealEntry).filter(MealEntry.id == entry_id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Meal entry not found")
    
    update_data = entry.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_entry, field, value)
    
    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.get("/types/", response_model=List[dict])
async def get_meal_types(db: Session = Depends(get_db)):
    """Get all meal types"""
    types = db.query(MealType).all()
    return [{"id": str(t.id), "name": t.name, "calories": t.calories} for t in types]
