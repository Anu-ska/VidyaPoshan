"""
Centers/Schools management routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from database import get_db
from models import Center

router = APIRouter()

class CenterCreate(BaseModel):
    name: str
    center_code: str
    location: str = None
    latitude: float = None
    longitude: float = None
    center_type: str
    block: str = None
    district: str = "Andhra Pradesh"
    pin_code: str = None
    capacity: int = None

class CenterUpdate(BaseModel):
    name: str = None
    location: str = None
    latitude: float = None
    longitude: float = None
    status: str = None
    capacity: int = None

class CenterResponse(BaseModel):
    id: str
    name: str
    center_code: str
    center_type: str
    location: str
    latitude: float
    longitude: float
    block: str
    district: str
    capacity: int
    status: str
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[CenterResponse])
async def get_centers(
    district: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """Get all centers with optional filtering"""
    query = db.query(Center)
    
    if district:
        query = query.filter(Center.district == district)
    if status:
        query = query.filter(Center.status == status)
    
    centers = query.all()
    return centers

@router.get("/{center_id}", response_model=CenterResponse)
async def get_center(center_id: str, db: Session = Depends(get_db)):
    """Get specific center by ID"""
    center = db.query(Center).filter(Center.id == center_id).first()
    if not center:
        raise HTTPException(status_code=404, detail="Center not found")
    return center

@router.post("/", response_model=CenterResponse, status_code=status.HTTP_201_CREATED)
async def create_center(center: CenterCreate, db: Session = Depends(get_db)):
    """Create new center"""
    # Check if center_code already exists
    existing = db.query(Center).filter(Center.center_code == center.center_code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Center code already exists")
    
    new_center = Center(**center.dict())
    db.add(new_center)
    db.commit()
    db.refresh(new_center)
    return new_center

@router.put("/{center_id}", response_model=CenterResponse)
async def update_center(
    center_id: str,
    center: CenterUpdate,
    db: Session = Depends(get_db)
):
    """Update center information"""
    db_center = db.query(Center).filter(Center.id == center_id).first()
    if not db_center:
        raise HTTPException(status_code=404, detail="Center not found")
    
    update_data = center.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_center, field, value)
    
    db.commit()
    db.refresh(db_center)
    return db_center

@router.delete("/{center_id}")
async def delete_center(center_id: str, db: Session = Depends(get_db)):
    """Delete center"""
    center = db.query(Center).filter(Center.id == center_id).first()
    if not center:
        raise HTTPException(status_code=404, detail="Center not found")
    
    db.delete(center)
    db.commit()
    return {"message": "Center deleted successfully"}

@router.get("/{center_id}/stats", response_model=dict)
async def get_center_stats(center_id: str, db: Session = Depends(get_db)):
    """Get center statistics"""
    center = db.query(Center).filter(Center.id == center_id).first()
    if not center:
        raise HTTPException(status_code=404, detail="Center not found")
    
    # Placeholder for statistics aggregation
    return {
        "center_id": center_id,
        "total_beneficiaries": center.capacity,
        "recent_distribution": "2024-01-15",
        "stock_status": "adequate"
    }
