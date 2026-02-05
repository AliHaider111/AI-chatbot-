import json
import os
from datetime import datetime
from pathlib import Path
from typing import Dict, Optional

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from langchain.memory import ConversationBufferMemory
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_openai import ChatOpenAI

LOG_PATH = Path(__file__).parent / "logs" / "chat_log.jsonl"
LOG_PATH.parent.mkdir(parents=True, exist_ok=True)

REQUIRED_FIELDS = ["name", "email", "date", "time", "reason"]
SESSION_STORE: Dict[str, Dict] = {}


class UserInfo(BaseModel):
    id: str
    email: str
    name: Optional[str] = None


class ChatRequest(BaseModel):
    session_id: str = Field(..., alias="session_id")
    user: UserInfo
    message: str


class ChatResponse(BaseModel):
    reply: str
    status: str


app = FastAPI(title="AI Appointment Chatbot")


def log_event(event: Dict):
    with LOG_PATH.open("a", encoding="utf-8") as log_file:
        log_file.write(json.dumps(event) + "\n")


def get_session(session_id: str) -> Dict:
    if session_id not in SESSION_STORE:
        SESSION_STORE[session_id] = {
            "memory": ConversationBufferMemory(return_messages=True),
            "booking": {field: None for field in REQUIRED_FIELDS},
            "status": "collecting",
            "appointment": None
        }
    return SESSION_STORE[session_id]


def extract_fields(message: str) -> Dict[str, str]:
    lower = message.lower()
    extracted = {}

    if "@" in message:
        extracted["email"] = message.split()[-1].strip(",.")

    if "name is" in lower:
        start = lower.find("name is") + len("name is")
        extracted["name"] = message[start:].strip(" .")

    if " on " in lower:
        start = lower.find(" on ") + len(" on ")
        extracted["date"] = message[start:].strip(" .")

    if " at " in lower:
        start = lower.find(" at ") + len(" at ")
        extracted["time"] = message[start:].strip(" .")

    if " for " in lower:
        start = lower.find(" for ") + len(" for ")
        extracted["reason"] = message[start:].strip(" .")

    return extracted


def next_missing_field(booking: Dict) -> Optional[str]:
    for field in REQUIRED_FIELDS:
        if not booking.get(field):
            return field
    return None


def availability_ok(_booking: Dict) -> bool:
    return True


def create_or_update_appointment(session: Dict):
    session["appointment"] = {
        "id": f"appt_{int(datetime.utcnow().timestamp())}",
        "date": session["booking"]["date"],
        "time": session["booking"]["time"],
        "reason": session["booking"]["reason"],
        "status": "confirmed"
    }


def build_prompt(booking: Dict, missing_field: Optional[str]) -> str:
    base = (
        "You are an appointment scheduling assistant. "
        "Collect missing details clearly and concisely. "
        "Once all details are collected, confirm the appointment."
    )
    if missing_field:
        return f"{base} Ask for the user's {missing_field}."
    return (
        f"{base} Confirm the booking with details: "
        f"name={booking['name']}, email={booking['email']}, "
        f"date={booking['date']}, time={booking['time']}, reason={booking['reason']}."
    )


def generate_reply(session: Dict, message: str) -> str:
    memory = session["memory"]
    booking = session["booking"]

    extracted = extract_fields(message)
    booking.update({k: v for k, v in extracted.items() if v})

    missing_field = next_missing_field(booking)
    prompt = build_prompt(booking, missing_field)

    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.2)
        response = llm.invoke(
            [SystemMessage(content=prompt), *memory.load_memory_variables({})["history"], HumanMessage(content=message)]
        )
        reply = response.content
    else:
        if missing_field:
            reply = f"Thanks. Could you share your {missing_field}?"
        else:
            reply = (
                f"Great! I have you booked for {booking['date']} at {booking['time']} "
                f"for {booking['reason']}. A confirmation will be sent to {booking['email']}."
            )

    memory.save_context({"input": message}, {"output": reply})
    return reply


@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-service"}


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    session = get_session(request.session_id)
    reply = generate_reply(session, request.message)

    if next_missing_field(session["booking"]) is None and availability_ok(session["booking"]):
        session["status"] = "booked"
        create_or_update_appointment(session)

    event = {
        "ts": datetime.utcnow().isoformat(),
        "session_id": request.session_id,
        "user_id": request.user.id,
        "message": request.message,
        "reply": reply,
        "status": session["status"],
        "booking": session["booking"],
        "appointment": session["appointment"]
    }
    log_event(event)

    return {"reply": reply, "status": session["status"]}
