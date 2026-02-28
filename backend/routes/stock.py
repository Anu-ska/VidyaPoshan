"""
Stock/Inventory management routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from database import get_db
from models import Stock, StockTransaction
from datetime import date

router = APIRouter()

class StockCreate(BaseModel):
    center_id: str
    item_name: str
    quantity_on_hand: int
    reorder_level: int = None
    unit_of_measure: str = "kg"
    expiry_date: date = None

class StockUpdate(BaseModel):
    quantity_on_hand: int = None
    expiry_date: date = None
    status: str = None

class StockResponse(BaseModel):
    id: str
    center_id: str
    item_name: str
    quantity_on_hand: int
    reorder_level: int
    status: str
    expiry_date: date = None
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[StockResponse])
async def get_stock(
    center_id: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """Get stock with optional filtering"""
    query = db.query(Stock)
    
    if center_id:
        query = query.filter(Stock.center_id == center_id)
    if status:
        query = query.filter(Stock.status == status)
    
    items = query.all()
    return items

@router.post("/", response_model=StockResponse, status_code=status.HTTP_201_CREATED)
async def create_stock(stock: StockCreate, db: Session = Depends(get_db)):
    """Create stock item"""
    new_stock = Stock(**stock.dict())
    db.add(new_stock)
    db.commit()
    db.refresh(new_stock)
    return new_stock

@router.put("/{stock_id}", response_model=StockResponse)
async def update_stock(
    stock_id: str,
    stock: StockUpdate,
    db: Session = Depends(get_db)
):
    """Update stock item"""
    db_stock = db.query(Stock).filter(Stock.id == stock_id).first()
    if not db_stock:
        raise HTTPException(status_code=404, detail="Stock item not found")
    
    update_data = stock.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_stock, field, value)
    
    db.commit()
    db.refresh(db_stock)
    return db_stock

@router.post("/{stock_id}/transaction")
async def record_transaction(
    stock_id: str,
    transaction_type: str,
    quantity: int,
    notes: str = None,
    db: Session = Depends(get_db)
):
    """Record stock transaction"""
    stock = db.query(Stock).filter(Stock.id == stock_id).first()
    if not stock:
        raise HTTPException(status_code=404, detail="Stock item not found")
    
    transaction = StockTransaction(
        stock_id=stock_id,
        transaction_type=transaction_type,
        quantity=quantity,
        notes=notes,
        transaction_date=date.today()
    )
    
    # Update stock quantity
    if transaction_type == "receipt":
        stock.quantity_on_hand += quantity
    elif transaction_type == "usage":
        stock.quantity_on_hand = max(0, stock.quantity_on_hand - quantity)
    
    db.add(transaction)
    db.commit()
    
    return {"message": "Transaction recorded", "quantity_on_hand": stock.quantity_on_hand}
