from typing import List, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlmodel import Session, select, func
import requests
import uuid
import os
from database import engine, get_session
from models import Campaign, Segment, CommunicationLog, Customer, CampaignStatus, CommunicationStatus
from segment_engine import execute_segment_query

router = APIRouter(prefix="/campaigns", tags=["campaigns"])

STUB_SERVICE_URL = os.getenv("STUB_SERVICE_URL", "http://localhost:8001")
CRM_CALLBACK_URL = os.getenv("CRM_CALLBACK_URL", "http://localhost:8000/campaigns/webhook/receipt")

@router.post("/", response_model=Campaign)
def create_campaign(campaign: Campaign, session: Session = Depends(get_session)):
    session.add(campaign)
    session.commit()
    session.refresh(campaign)
    return campaign

@router.get("/", response_model=List[Campaign])
def list_campaigns(session: Session = Depends(get_session)):
    return session.exec(select(Campaign)).all()

@router.get("/{id}/stats")
def get_campaign_stats(id: uuid.UUID, session: Session = Depends(get_session)):
    # Aggregate counts for each status
    stats = session.exec(
        select(CommunicationLog.status, func.count(CommunicationLog.id))
        .where(CommunicationLog.campaign_id == id)
        .group_by(CommunicationLog.status)
    ).all()
    
    return {status.value: count for status, count in stats}


def orchestrate_send(campaign_id: uuid.UUID):
    """
    Executes campaign send in the background.
    Creates its own session to avoid issues with closed sessions in background tasks.
    """
    with Session(engine) as session:
        campaign = session.get(Campaign, campaign_id)
        if not campaign:
            return
        segment = session.get(Segment, campaign.segment_id)
        customers = execute_segment_query(session, segment.filters)
        
        for customer in customers:
            log = CommunicationLog(
                campaign_id=campaign.id,
                customer_id=customer.id,
                status=CommunicationStatus.SENT
            )
            session.add(log)
            session.commit()
            session.refresh(log)
            
            try:
                requests.post(f"{STUB_SERVICE_URL}/send", json={
                    "to": customer.phone if campaign.channel in ["WHATSAPP", "SMS"] else customer.email,
                    "message": campaign.message_template,
                    "channel": campaign.channel,
                    "callback_url": CRM_CALLBACK_URL,
                    "message_id": str(log.id)
                }, timeout=10)
            except Exception as e:
                print(f"Failed to send to stub: {e}")
                log.status = CommunicationStatus.FAILED
                session.add(log)
                session.commit()
        
        campaign.status = CampaignStatus.COMPLETED
        session.add(campaign)
        session.commit()


def orchestrate_send_sync(campaign_id: uuid.UUID):
    """Synchronous version for testing / as fallback."""
    orchestrate_send(campaign_id)


@router.post("/{id}/send")
def send_campaign(id: uuid.UUID, background_tasks: BackgroundTasks, session: Session = Depends(get_session)):
    campaign = session.get(Campaign, id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    campaign.status = CampaignStatus.SENDING
    session.add(campaign)
    session.commit()
    
    # Don't pass the session — orchestrate_send creates its own
    background_tasks.add_task(orchestrate_send, campaign.id)
    return {"message": "Campaign sending initiated"}


@router.post("/webhook/receipt")
def handle_receipt(data: Dict, session: Session = Depends(get_session)):
    message_id = data.get("message_id")
    status = data.get("status")
    
    statement = select(CommunicationLog).where(CommunicationLog.id == uuid.UUID(message_id))
    log = session.exec(statement).first()
    
    if log:
        log.status = status
        session.add(log)
        session.commit()
        return {"status": "updated", "message_id": message_id}
    
    return {"status": "not_found", "message_id": message_id}
