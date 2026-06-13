from typing import Optional, List, Dict
from sqlmodel import SQLModel, Field, Relationship, JSON, Column
from datetime import datetime
import uuid
from enum import Enum

class ChannelType(str, Enum):
    WHATSAPP = "WHATSAPP"
    SMS = "SMS"
    EMAIL = "EMAIL"
    RCS = "RCS"

class CampaignStatus(str, Enum):
    DRAFT = "DRAFT"
    SENDING = "SENDING"
    COMPLETED = "COMPLETED"

class CommunicationStatus(str, Enum):
    SENT = "SENT"
    DELIVERED = "DELIVERED"
    FAILED = "FAILED"
    OPENED = "OPENED"
    READ = "READ"
    CLICKED = "CLICKED"

class Customer(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str
    email: str = Field(unique=True, index=True)
    phone: str
    extra: Dict = Field(default={}, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=datetime.utcnow)


class CustomerCreate(SQLModel):
    """Pydantic model for creating a customer via API."""
    name: str
    email: str
    phone: str
    extra: Dict = Field(default={})


class Order(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    customer_id: uuid.UUID = Field(foreign_key="customer.id")
    amount: float
    items: Dict = Field(default={}, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=datetime.utcnow)


class OrderCreate(SQLModel):
    """Pydantic model for creating an order via API."""
    customer_id: uuid.UUID
    amount: float
    items: Dict = Field(default={})


class Segment(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str
    filters: Dict = Field(default={}, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Campaign(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str
    segment_id: uuid.UUID = Field(foreign_key="segment.id")
    channel: ChannelType
    message_template: str
    status: CampaignStatus = Field(default=CampaignStatus.DRAFT)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class CommunicationLog(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    campaign_id: uuid.UUID = Field(foreign_key="campaign.id")
    customer_id: uuid.UUID = Field(foreign_key="customer.id")
    status: CommunicationStatus = Field(default=CommunicationStatus.SENT)
    last_event_at: datetime = Field(default_factory=datetime.utcnow)
    extra: Dict = Field(default={}, sa_column=Column(JSON))
