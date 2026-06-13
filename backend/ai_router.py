import os
import openai
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from database import get_session
from models import Segment, Customer, Campaign

router = APIRouter(tags=["ai"])

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
openai.api_key = OPENAI_API_KEY

# ── Segment AI Router ───────────────────────────────────────────────

segment_router = APIRouter(prefix="/segments", tags=["segments"])

@segment_router.post("/ai-suggest")
async def suggest_segment(prompt: str):
    if not OPENAI_API_KEY:
        # Mock response if no API key
        return {"suggested_filters": {"min_spend": 1000}, "explanation": "Mocked: API Key missing."}
    
    system_prompt = """
    You are a CRM Data Scientist. Convert a marketer's natural language goal into a structured JSON filter.
    Available fields: min_spend, max_spend, min_orders, last_order_days_gt, last_order_days_lt.
    Return ONLY JSON.
    Example: "High spenders" -> {"min_spend": 5000}
    """
    
    try:
        response = await openai.ChatCompletion.acreate(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ]
        )
        return response.choices[0].message.content
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Campaign AI Router ──────────────────────────────────────────────

campaign_ai_router = APIRouter(prefix="/campaigns", tags=["campaigns"])

@campaign_ai_router.post("/{id}/generate-message")
async def generate_message(id: uuid.UUID, session: Session = Depends(get_session)):
    """
    Generate an AI-drafted message template for a campaign based on its segment context.
    Uses the campaign's segment + channel to generate copy.
    """
    campaign = session.get(Campaign, id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    segment = session.get(Segment, campaign.segment_id)
    if not segment:
        raise HTTPException(status_code=404, detail="Segment not found")
    
    suggested = await _generate_message_copy(segment, campaign.channel)
    return {
        "suggested_message": suggested,
        "channel": campaign.channel,
        "segment_context": f"Segment: {segment.name} | Filters: {segment.filters}"
    }


# ── Stateless AI Router ─────────────────────────────────────────────

ai_router = APIRouter(prefix="/ai", tags=["ai"])

@ai_router.post("/generate-message")
async def generate_message_stateless(segment_id: uuid.UUID, channel: str, session: Session = Depends(get_session)):
    """
    Stateless message generation. Takes a segment_id and channel,
    returns AI-generated copy without creating anything.
    """
    segment = session.get(Segment, segment_id)
    if not segment:
        raise HTTPException(status_code=404, detail="Segment not found")
    
    suggested = await _generate_message_copy(segment, channel)
    return {
        "suggested_message": suggested,
        "channel": channel,
        "segment_context": f"Segment: {segment.name} | Filters: {segment.filters}"
    }


async def _generate_message_copy(segment: Segment, channel: str) -> str:
    """Shared helper: generates message copy for a segment + channel."""
    if not OPENAI_API_KEY:
        return f"Hey {{name}}, we have an exclusive offer just for you! As a valued shopper, enjoy special perks on your next purchase. Shop now!"
    
    system_prompt = f"""
    You are a CRM copywriter. Generate a short, personalized marketing message for a {channel} campaign.
    The audience is defined by: {segment.filters}
    Segment name: {segment.name}
    
    The message should:
    - Be concise ({channel}-appropriate length)
    - Use {{name}} as a placeholder for the customer's first name
    - Include a clear call to action
    - Be warm but professional
    
    Return ONLY the message text, no quotes or formatting.
    """
    
    try:
        response = await openai.ChatCompletion.acreate(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Write a {channel} message for segment: {segment.name}"}
            ]
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"AI message generation failed: {e}")
        return f"Hey {{name}}, we have an exclusive offer just for you! Check out our latest collection."
