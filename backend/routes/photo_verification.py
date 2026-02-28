"""
Photo verification and face recognition routes
"""
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from database import get_db
from models import PhotoVerification, MealEntry
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

class PhotoVerificationCreate(BaseModel):
    meal_entry_id: str
    photo_url: str
    verification_status: str = "pending"

class PhotoVerificationResponse(BaseModel):
    id: str
    meal_entry_id: str
    photo_url: str
    verification_status: str
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[PhotoVerificationResponse])
async def get_verifications(
    status: str = None,
    db: Session = Depends(get_db)
):
    """Get photo verifications with optional status filter"""
    query = db.query(PhotoVerification)
    
    if status:
        query = query.filter(PhotoVerification.verification_status == status)
    
    verifications = query.order_by(PhotoVerification.created_at.desc()).all()
    return verifications

@router.post("/", response_model=PhotoVerificationResponse, status_code=status.HTTP_201_CREATED)
async def create_verification(
    verification: PhotoVerificationCreate,
    db: Session = Depends(get_db)
):
    """Create photo verification record"""
    # Check if meal entry exists
    meal_entry = db.query(MealEntry).filter(
        MealEntry.id == verification.meal_entry_id
    ).first()
    
    if not meal_entry:
        raise HTTPException(status_code=404, detail="Meal entry not found")
    
    new_verification = PhotoVerification(**verification.dict())
    db.add(new_verification)
    db.commit()
    db.refresh(new_verification)
    return new_verification

@router.put("/{verification_id}")
async def update_verification(
    verification_id: str,
    verification_status: str,
    verification_notes: str = None,
    db: Session = Depends(get_db)
):
    """Update verification status (after manual review)"""
    verification = db.query(PhotoVerification).filter(
        PhotoVerification.id == verification_id
    ).first()
    
    if not verification:
        raise HTTPException(status_code=404, detail="Verification not found")
    
    verification.verification_status = verification_status
    if verification_notes:
        verification.verification_notes = verification_notes
    
    db.commit()
    db.refresh(verification)
    
    return {"message": "Verification updated", "status": verification_status}

@router.post("/upload")
async def upload_photo(
    meal_entry_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload and process meal distribution photo
    In production, integrate with AWS S3 and face recognition API
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Placeholder for S3 upload and face recognition
    # In production:
    # 1. Upload to S3
    # 2. Call face recognition API (AWS Rekognition, Azure, etc.)
    # 3. Store verification record
    
    logger.info(f"Processing photo for meal entry: {meal_entry_id}")
    
    return {
        "message": "Photo uploaded successfully",
        "meal_entry_id": meal_entry_id,
        "verification_status": "pending",
        "note": "Photo processing will be completed by face recognition service"
    }

@router.get("/pending")
async def get_pending_verifications(db: Session = Depends(get_db)):
    """Get pending photo verifications for manual review"""
    pending = db.query(PhotoVerification).filter(
        PhotoVerification.verification_status == "pending"
    ).all()
    
    return {
        "count": len(pending),
        "verifications": pending
    }
