from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
import os
import json

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

TICKETS = [
    {"id": 1, "customer": "Rahul Sharma", "issue": "I was charged twice for my subscription this month", "date": "2024-01-15"},
    {"id": 2, "customer": "Priya Patel", "issue": "The app crashes every time I try to upload a file", "date": "2024-01-16"},
    {"id": 3, "customer": "Amit Singh", "issue": "I cant figure out how to add a team member to my account", "date": "2024-01-16"},
    {"id": 4, "customer": "Sneha Gupta", "issue": "It would be great if you added a dark mode feature", "date": "2024-01-17"},
    {"id": 5, "customer": "Vikram Mehta", "issue": "My password reset email never arrived", "date": "2024-01-17"},
    {"id": 6, "customer": "Anita Desai", "issue": "The dashboard is loading very slowly today", "date": "2024-01-18"},
    {"id": 7, "customer": "Rohan Joshi", "issue": "I love the new update! Everything works perfectly now", "date": "2024-01-18"},
    {"id": 8, "customer": "Kavya Nair", "issue": "Cannot export my data to CSV format", "date": "2024-01-19"},
    {"id": 9, "customer": "Arjun Kumar", "issue": "Billing invoice shows wrong company name", "date": "2024-01-19"},
    {"id": 10, "customer": "Divya Reddy", "issue": "Please add integration with Slack", "date": "2024-01-20"},
    {"id": 11, "customer": "Suresh Iyer", "issue": "Getting 500 error when trying to save settings", "date": "2024-01-20"},
    {"id": 12, "customer": "Meera Pillai", "issue": "The mobile app is not syncing with desktop", "date": "2024-01-21"},
    {"id": 13, "customer": "Karan Malhotra", "issue": "I need to cancel my subscription and get a refund", "date": "2024-01-21"},
    {"id": 14, "customer": "Pooja Agarwal", "issue": "Two factor authentication is not working", "date": "2024-01-22"},
    {"id": 15, "customer": "Nikhil Verma", "issue": "Would love a bulk import feature for contacts", "date": "2024-01-22"},
    {"id": 16, "customer": "Shreya Bansal", "issue": "My account was locked after too many login attempts", "date": "2024-01-23"},
    {"id": 17, "customer": "Rajesh Tiwari", "issue": "The reporting feature is amazing, saved me hours!", "date": "2024-01-23"},
    {"id": 18, "customer": "Nisha Kapoor", "issue": "API documentation is outdated and confusing", "date": "2024-01-24"},
    {"id": 19, "customer": "Arun Pandey", "issue": "Notifications are not being delivered on time", "date": "2024-01-24"},
    {"id": 20, "customer": "Sonia Mishra", "issue": "Please add support for multiple languages", "date": "2024-01-25"},
]

class AnalysisResponse(BaseModel):
    tickets: list
    summary: dict

@app.get("/analyze", response_model=AnalysisResponse)
async def analyze_tickets():
    tickets_text = "\n".join([
        f"Ticket {t['id']}: {t['issue']}" for t in TICKETS
    ])

    prompt = f"""
Analyze these 20 customer support tickets and for each one return:
1. category: one of [Billing, Technical, Onboarding, Feature Request, Bug Report]
2. sentiment: one of [Positive, Neutral, Negative]
3. priority: one of [High, Medium, Low]

Tickets:
{tickets_text}

Return ONLY a valid JSON array with exactly 20 objects in this format:
[
  {{"id": 1, "category": "Billing", "sentiment": "Negative", "priority": "High"}},
  ...
]
No explanation, just the JSON array.
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
    )

    raw = response.choices[0].message.content.strip()
    
    # Clean up response if needed
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    
    analysis = json.loads(raw)

    # Merge analysis with ticket data
    analyzed_tickets = []
    for ticket, result in zip(TICKETS, analysis):
        analyzed_tickets.append({
            **ticket,
            "category": result["category"],
            "sentiment": result["sentiment"],
            "priority": result["priority"]
        })

    # Build summary
    categories = {}
    sentiments = {"Positive": 0, "Neutral": 0, "Negative": 0}
    priorities = {"High": 0, "Medium": 0, "Low": 0}

    for t in analyzed_tickets:
        categories[t["category"]] = categories.get(t["category"], 0) + 1
        sentiments[t["sentiment"]] += 1
        priorities[t["priority"]] += 1

    top_category = max(categories, key=categories.get)

    summary = {
        "total": len(analyzed_tickets),
        "top_category": top_category,
        "negative_pct": round((sentiments["Negative"] / len(analyzed_tickets)) * 100),
        "high_priority": priorities["High"],
        "categories": categories,
        "sentiments": sentiments,
        "priorities": priorities
    }

    return AnalysisResponse(tickets=analyzed_tickets, summary=summary)

@app.get("/")
def root():
    return {"status": "Customer Intelligence API running"}