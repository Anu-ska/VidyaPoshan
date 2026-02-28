"""
Attendance tracking routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from datetime import date
from database import get_db
from models import Attendance

router = APIRouter()

class AttendanceCreate(BaseModel):
    center_id: str
    date: date
    beneficiaries_present: int
    beneficiaries_absent: int = 0
    beneficiaries_total: int = None
    notes: str = None

class AttendanceResponse(BaseModel):
    id: str
    center_id: str
    date: date
    beneficiaries_present: int
    beneficiaries_absent: int
    beneficiaries_total: int
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[AttendanceResponse])
async def get_attendance(
    center_id: str = None,
    from_date: date = None,
    to_date: date = None,
    db: Session = Depends(get_db)
):
    """Get attendance records with optional filtering"""
    query = db.query(Attendance)
    
    if center_id:
        query = query.filter(Attendance.center_id == center_id)
    if from_date:
        query = query.filter(Attendance.date >= from_date)
    if to_date:
        query = query.filter(Attendance.date <= to_date)
    
    records = query.order_by(Attendance.date.desc()).all()
    return records

@router.post("/", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
async def record_attendance(attendance: AttendanceCreate, db: Session = Depends(get_db)):
    """Record daily attendance"""
    # Check for duplicate
    existing = db.query(Attendance).filter(
        Attendance.center_id == attendance.center_id,
        Attendance.date == attendance.date
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Attendance already recorded for this date"
        )
    
    if attendance.beneficiaries_total is None:
        attendance.beneficiaries_total = (
            attendance.beneficiaries_present + attendance.beneficiaries_absent
        )
    
    new_attendance = Attendance(**attendance.dict())
    db.add(new_attendance)
    db.commit()
    db.refresh(new_attendance)
    return new_attendance

@router.get("/stats/{center_id}")
async def get_attendance_stats(
    center_id: str,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """Get attendance statistics for a center"""
    from datetime import datetime, timedelta
    
    start_date = date.today() - timedelta(days=days)
    records = db.query(Attendance).filter(
        Attendance.center_id == center_id,
        Attendance.date >= start_date
    ).all()
    
    if not records:
        return {"attendance_rate": 0, "total_records": 0}
    
    total_present = sum(r.beneficiaries_present for r in records)
    total_expected = sum(r.beneficiaries_total for r in records)
    
    attendance_rate = (total_present / total_expected * 100) if total_expected > 0 else 0
    
    return {
        "center_id": center_id,
        "attendance_rate": round(attendance_rate, 2),
        "total_records": len(records),
        "total_present": total_present,
        "total_expected": total_expected
    }
