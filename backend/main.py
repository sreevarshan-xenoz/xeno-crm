import uuid
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from typing import List, Dict, Optional
from database import engine, init_db, get_session
from models import Customer, Order, Segment, Campaign, CommunicationLog, CustomerCreate, OrderCreate
from ai_router import segment_router, campaign_ai_router, ai_router as stateless_ai_router
from campaign_router import router as campaign_router
from segment_engine import execute_segment_query

app = FastAPI(title="Xeno CRM API")

# CORS — allow frontend dev server to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(segment_router)
app.include_router(campaign_ai_router)
app.include_router(stateless_ai_router)
app.include_router(campaign_router)

@app.on_event("startup")
def on_startup():
    init_db()

# ── Data Ingestion ──────────────────────────────────────────────────

@app.post("/customers", response_model=Customer, status_code=201)
def create_customer(customer: CustomerCreate, session: Session = Depends(get_session)):
    db_customer = Customer(
        name=customer.name,
        email=customer.email,
        phone=customer.phone,
        extra=customer.extra,
    )
    session.add(db_customer)
    session.commit()
    session.refresh(db_customer)
    return db_customer


@app.post("/customers/bulk", response_model=List[Customer], status_code=201)
def create_customers_bulk(customers: List[CustomerCreate], session: Session = Depends(get_session)):
    db_customers = []
    for c in customers:
        db_customers.append(
            Customer(name=c.name, email=c.email, phone=c.phone, extra=c.extra)
        )
    for c in db_customers:
        session.add(c)
    session.commit()
    for c in db_customers:
        session.refresh(c)
    return db_customers


@app.post("/orders", response_model=Order, status_code=201)
def create_order(order: OrderCreate, session: Session = Depends(get_session)):
    customer = session.get(Customer, order.customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    db_order = Order(
        customer_id=order.customer_id,
        amount=order.amount,
        items=order.items,
    )
    session.add(db_order)
    session.commit()
    session.refresh(db_order)
    return db_order


@app.post("/orders/bulk", response_model=List[Order], status_code=201)
def create_orders_bulk(orders: List[OrderCreate], session: Session = Depends(get_session)):
    db_orders = []
    for o in orders:
        customer = session.get(Customer, o.customer_id)
        if not customer:
            raise HTTPException(status_code=404, detail=f"Customer {o.customer_id} not found")
        db_order = Order(
            customer_id=o.customer_id,
            amount=o.amount,
            items=o.items,
        )
        session.add(db_order)
        db_orders.append(db_order)
    session.commit()
    for o in db_orders:
        session.refresh(o)
    return db_orders


# ── Customers ───────────────────────────────────────────────────────

@app.get("/customers", response_model=List[Customer])
def get_customers(session: Session = Depends(get_session)):
    return session.exec(select(Customer)).all()

@app.get("/customers/{id}", response_model=Customer)
def get_customer(id: str, session: Session = Depends(get_session)):
    customer = session.get(Customer, uuid.UUID(id))
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


@app.get("/customers/{id}/orders", response_model=List[Order])
def get_customer_orders(id: str, session: Session = Depends(get_session)):
    customer = session.get(Customer, uuid.UUID(id))
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    orders = session.exec(
        select(Order)
        .where(Order.customer_id == uuid.UUID(id))
        .order_by(Order.created_at.desc())
    ).all()
    return orders


# ── Segments ────────────────────────────────────────────────────────

@app.post("/segments/execute", response_model=List[Customer])
def get_segment_customers(filters: Dict, session: Session = Depends(get_session)):
    try:
        return execute_segment_query(session, filters)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/segments", response_model=Segment, status_code=201)
def create_segment(segment: Segment, session: Session = Depends(get_session)):
    session.add(segment)
    session.commit()
    session.refresh(segment)
    return segment

@app.get("/segments", response_model=List[Segment])
def get_segments(session: Session = Depends(get_session)):
    return session.exec(select(Segment)).all()

@app.get("/segments/{id}", response_model=Segment)
def get_segment(id: str, session: Session = Depends(get_session)):
    segment = session.get(Segment, uuid.UUID(id))
    if not segment:
        raise HTTPException(status_code=404, detail="Segment not found")
    return segment
