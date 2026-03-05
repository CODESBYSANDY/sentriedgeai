from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import openai
import os

router = APIRouter()

openai.api_key = os.getenv("OPENAI_API_KEY")


class ChatRequest(BaseModel):
    alert_type: Optional[str] = None
    message: str


@router.post("/chat")
def chat_ai(data: ChatRequest):

    prompt = f"""
You are an expert cybersecurity SOC analyst AI.

Current incident:
{data.alert_type}

User question:
{data.message}

Provide:

1. Threat Explanation
2. Attack Pattern
3. Why It Happened
4. Impact
5. Step-by-step Mitigation
"""

    response = openai.ChatCompletion.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "user", "content": prompt}
        ],
    )

    return {
        "reply": response.choices[0].message.content
    }