from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import time
import requests
import random

app = FastAPI(title="Xeno Channel Stub")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Simulated lifecycle progression ─────────────────────────────────
# Each status has a probability weight, and a next possible status.
# The stub simulates a realistic delivery funnel.

LIFECYCLE_STAGES = [
    ("DELIVERED", 0.85),   # 85% of sent messages get delivered
    ("OPENED", 0.60),      # 60% of delivered get opened
    ("READ", 0.45),        # 45% of opened get read
    ("CLICKED", 0.20),     # 20% of read get clicked
]


def simulate_callback(callback_url: str, message_id: str):
    """
    Simulates the full lifecycle of a message by progressing through stages.
    Each stage has a probability of occurring, creating a realistic funnel.
    """
    # Initial short delay before first callback (delivery attempt)
    time.sleep(random.uniform(1, 3))
    
    current_status = None
    
    for status, probability in LIFECYCLE_STAGES:
        # Roll the dice — does this stage happen?
        if random.random() > probability:
            continue
        
        current_status = status
        
        # Simulate delay between stages (shorter for later stages)
        if status == "DELIVERED":
            time.sleep(random.uniform(0.5, 2))
        elif status == "OPENED":
            time.sleep(random.uniform(2, 5))
        elif status == "READ":
            time.sleep(random.uniform(3, 8))
        elif status == "CLICKED":
            time.sleep(random.uniform(1, 4))
        
        try:
            requests.post(callback_url, json={
                "message_id": message_id,
                "status": status,
                "timestamp": time.time()
            }, timeout=10)
            print(f"  [Stub] Callback: {message_id[:8]} -> {status}")
        except Exception as e:
            print(f"  [Stub] Callback failed for {status}: {e}")
            # Don't stop the lifecycle — try next stage anyway
            continue
    
    # If nothing progressed (all rolls failed), mark as FAILED
    if current_status is None:
        time.sleep(random.uniform(2, 4))
        try:
            requests.post(callback_url, json={
                "message_id": message_id,
                "status": "FAILED",
                "timestamp": time.time()
            }, timeout=10)
            print(f"  [Stub] Callback: {message_id[:8]} -> FAILED")
        except Exception as e:
            print(f"  [Stub] Final callback failed: {e}")


@app.get("/")
def read_root():
    return {"message": "Xeno Channel Stub is active", "status": "running"}


@app.post("/send")
def send_message(data: dict, background_tasks: BackgroundTasks):
    """
    Receives a send request and simulates delivery asynchronously.
    The callback URL is called multiple times as the message progresses
    through its lifecycle.
    """
    background_tasks.add_task(
        simulate_callback,
        data.get("callback_url"),
        data.get("message_id"),
    )
    print(f"[Stub] Accepted: {data.get('message_id', 'unknown')[:8]} -> {data.get('channel', '?')}")
    return {"status": "accepted", "message_id": data.get("message_id")}
