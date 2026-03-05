import os
from openai import OpenAI
from dotenv import load_dotenv

# load .env file
load_dotenv()

OPENAI_KEY = os.getenv("OPENAI_API_KEY")

if not OPENAI_KEY:
    raise ValueError("OPENAI_API_KEY not found. Add it to .env file")

client = OpenAI(api_key=OPENAI_KEY)


def generate_solution(alert_type: str):

    prompt = f"""
You are an expert SOC cybersecurity analyst.

Alert detected: {alert_type}

Provide response in this format:

AI SOC ANALYSIS
---------------

Threat Explanation:
Explain what the threat means.

Attack Pattern:
Explain how attackers perform this attack.

Recommended Actions:
Provide step-by-step mitigation steps.
"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a cybersecurity SOC expert."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3
    )

    return {
        "ai_response": response.choices[0].message.content
    }