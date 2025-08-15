import os
import requests
from fastapi import FastAPI, Request, Header, HTTPException, Body
import re
from dotenv import load_dotenv
import json
from pydantic import BaseModel
import frappe

load_dotenv()

ERP_URL = os.getenv("ERP_URL")
ERP_TOKEN = os.getenv("ERP_TOKEN")
WEBHOOK_SECRET = os.getenv("WEBHOOK_SECRET", "supersecret")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
ERP_API_KEY = os.getenv("ERP_API_KEY")
ERP_API_SECRET = os.getenv("ERP_API_SECRET")

app = FastAPI()

# ---- Models ----
class ScoreUpdate(BaseModel):
    score: int

class PriorityUpdate(BaseModel):
    priority: str

class StatusUpdate(BaseModel):
    status: str

# ---- Leads ----
def erpnext_get(doc_type, filters=None):
    headers = {
        "Authorization": f"token {ERP_API_KEY}:{ERP_API_SECRET}"
    }
    params = {"fields": '["name","status","priority","description"]'}
    if filters:
        params["filters"] = filters
    res = requests.get(f"{ERP_URL}/api/resource/{doc_type}", headers=headers, params=params)
    return res.json()


from fastapi.middleware.cors import CORSMiddleware

"""origins = [
    "http://mycrm:8000",  # ERPNext origin
    "http://192.168.100.9:8000",  # Optional, direct IP access
    "http://localhost:8000",      # Optional for local testing
]"""


# Enable CORS so your frontend can call this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins= ["*"],
    allow_credentials=True,  # or your ERPNext domain
    allow_methods=["*"],
    allow_headers=["*"],
)




class ChatRequest(BaseModel):
    message: str

def erp_request(endpoint):
    url = f"{ERP_URL}/api/resource/{endpoint}"
    resp = requests.get(url, headers=HEADERS_ERP)
    resp.raise_for_status()
    return resp.json().get("data", [])




@app.get("/")
async def root():
    return {"message": "Welcome to the AI Lead Scoring API"}

HEADERS_ERP = {
    "Authorization": f"token {ERP_TOKEN}",
    "Content-Type": "application/json",
    "Accept": "application/json"
}

# Updated Gemini API URL
# Updated Gemini configuration


# Load environment variables

# Correct Gemini model URL




MODELS = [
    "gemini-1.5-flash",                # your current one, fallback if needed
    "gemini-1.5-pro",                  # fallback older
    "gemini-2.0-flash",                # fallback older version
]
import frappe

from fastapi import FastAPI
from pydantic import BaseModel
import frappe  # only if you want to access ERPNext via Frappe ORM
import requests
import os

app = FastAPI()

# Request model
class ChatRequest(BaseModel):
    query: str

# Chat endpoint
@app.post("/chat")
async def chat(request: Request):
    """
    Chat route for RAG-based queries.
    The request body should have: { "message": "your question" }
    """
    try:
        data = await request.json()
        user_message = data.get("message", "").strip()

        if not user_message:
            return {"error": "Message is required"}

        # Step 1: Retrieve relevant info from ERPNext
        context = retrieve_erp_data(user_message)  # make sure this function exists

        # Step 2: Build prompt for Gemini
        prompt = f"""
        You are an ERPNext assistant. Only answer using the following context:
        {context}

        Question: {user_message}
        """

        # Step 3: Try all models in order until one works
        for model in MODELS:
            answer = call_gemini_chat_rag(prompt, model)
            if answer:  # if got a valid answer
                print(f"Response received from model: {model}")
                return {"response": answer}

        # If loop finishes without returning
        return {"error": "Failed to get response from any Gemini model"}

    except Exception as e:
        return {"error": str(e)}

import requests
import json

def retrieve_erp_data(query):
    headers = {"Content-Type": "application/json"}

    if "lead" in query.lower():
        url = f"{ERP_URL}/api/resource/Lead"
        params = {
            "fields": json.dumps(["name", "lead_name", "status", "type", "lead_owner", "custom_ai_lead_score"])
        }
        r = requests.get(url, auth=(ERP_API_KEY, ERP_API_SECRET), headers=headers, params=params)
        leads = r.json().get("data", [])
        if not leads:
            return "No leads found in the system."
        return "\n".join([
            f"{l['lead_name']}: Status {l['status']}, Type {l['type']}, Owner {l['lead_owner']}, AI Score {l.get('custom_ai_lead_score','N/A')}" 
            for l in leads
        ])

    elif "complaint" in query.lower() or "issue" in query.lower():
        url = f"{ERP_URL}/api/resource/Issue"
        params = {
            "fields": json.dumps(["name", "subject", "customer", "issue_type", "priority", "status", "custom_last_response_time"])
        }
        r = requests.get(url, auth=(ERP_API_KEY, ERP_API_SECRET), headers=headers, params=params)
        issues = r.json().get("data", [])
        if not issues:
            return "No complaints found in the system."
        return "\n".join([
            f"{i['subject']}: Customer {i['customer']}, Type {i['issue_type']}, Priority {i['priority']}, Status {i['status']}, Last Response {i.get('custom_last_response_time','N/A')}" 
            for i in issues
        ])

    else:
        return "No relevant data found."

def call_gemini_chat_with_model(prompt: str, model_name: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1/models/{model_name}:generateContent?key={GEMINI_API_KEY}"
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "contents": [{
            "parts": [{
                "text": prompt
            }]
        }],
        "safetySettings": [
            {
                "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                "threshold": "BLOCK_NONE"
            }
        ],
        "generationConfig": {
            "temperature": 0.5,
            "maxOutputTokens": 100
        }
    }
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=10)
        response.raise_for_status()
        data = response.json()
        return (
            data.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
        )
    except requests.exceptions.RequestException as e:
        #print(f"[Model {model_name} request error]: {e}")
        return None
    
def call_gemini_chat_rag(prompt: str, model_name: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1/models/{model_name}:generateContent?key={GEMINI_API_KEY}"
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "safetySettings": [
            {
                "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                "threshold": "BLOCK_NONE"
            }
        ],
        "generationConfig": {
            "temperature": 0.3,       # Lower temp for factual accuracy
            "maxOutputTokens": 512    # More room for RAG answers
        }
    }
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=15)
        response.raise_for_status()
        data = response.json()

        # Safely extract text from the Gemini response
        candidates = data.get("candidates", [])
        if candidates:
            content_parts = candidates[0].get("content", {}).get("parts", [])
            if content_parts:
                return content_parts[0].get("text", "").strip()

        return ""  # Return empty string if nothing found
    except requests.exceptions.RequestException as e:
        print(f"[RAG Model Request Error]: {e}")
        return ""


def call_gemini_chat(prompt: str) -> str:
    for model in MODELS:
        result = call_gemini_chat_with_model(prompt, model)
        if result:
            try:
                json.loads(result)  # Just to confirm it is valid JSON
            except Exception as e:
                print(f"Invalid JSON from model {model}: {result}")
                continue  # Try next model
            print(f"Response received from model: {model}")
            return result
        #else:
           #print(f"Model {model} failed or was overloaded, trying next...")
    raise HTTPException(status_code=502, detail="All Gemini models failed or are overloaded")

import re
import json

def clean_gemini_response(raw_response: str) -> dict:
    """Extract and clean JSON from Gemini response, even if extra text/HTML is mixed in."""
    if not raw_response or not raw_response.strip():
        return {"category": "Other", "priority": "Medium"}

    # 1. Remove markdown code fences
    clean_text = re.sub(r'```(?:json)?|```', '', raw_response, flags=re.IGNORECASE)

    # 2. Remove trailing HTML tags or random text after JSON
    clean_text = re.sub(r'</?[^>]+>', '', clean_text)  # Strip HTML tags
    clean_text = re.sub(r"\\n", "", clean_text)  # Remove literal \n if present

    # 3. Find the first valid JSON object
    json_match = re.search(r'\{[\s\S]*?\}', clean_text, re.DOTALL)
    if not json_match:
        return {"category": "Other", "priority": "Medium"}

    json_str = json_match.group(0)

    # 4. Clean up common issues: extra commas before }
    json_str = re.sub(r',\s*}', '}', json_str)

    try:
        return json.loads(json_str)
    except json.JSONDecodeError:
        # Try a second pass if parsing fails
        try:
            json_str = json_str.strip()
            # Remove duplicated JSONs if model returned twice
            if "}}" in json_str:
                json_str = json_str.split("}}")[0] + "}}"
            return json.loads(json_str)
        except:
            return {"category": "Other", "priority": "Medium"}

# Then in your code before json.loads():

def get_lead_score(text: str) -> int:
    """Get lead score from Gemini with better prompt engineering"""
    prompt = f"""
    Analyze this lead information and provide a score from 1-100:
    {text}
    
    Scoring criteria:
    - 1-30: Cold lead (minimal information)
    - 31-70: Warm lead (some potential)
    - 71-100: Hot lead (high potential)
    
    Return ONLY the integer score, no other text.
    """
    
    try:
        reply = call_gemini_chat(prompt)
        match = re.search(r"\b(\d{1,3})\b", reply)
        if match:
            score = int(match.group(1))
            return max(1, min(100, score))  # Ensure score is between 1-100
        return 50  # Default if no number found
    except Exception as e:
        print(f"Scoring Error: {str(e)}")
        return 50  # Fallback score

def update_erp_lead(name: str, score: int):
    url = f"{ERP_URL}/api/resource/Lead/{name}"
    data = {
        "custom_ai_lead_score": score,
        "custom_lead_scored": 1
    }
    
    headers = {
        "Authorization": f"token {ERP_TOKEN}",
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Expect": ""  # Important for 417 errors
    }
    
    try:
        # First verify the lead exists
        get_response = requests.get(url, headers=headers)
        if get_response.status_code == 404:
            print(f"Lead {name} not found in ERPNext")
            raise HTTPException(status_code=404, detail="Lead not found in ERP")
        
        # Then update
        put_response = requests.put(url, headers=headers, json=data)
        put_response.raise_for_status()
        return put_response.json()
        
    except requests.exceptions.RequestException as e:
        print(f"ERP API Error: {str(e)}")
        print(f"Response: {e.response.text if e.response else 'No response'}")
        raise HTTPException(status_code=502, detail="ERP update failed")

@app.post("/webhook/complaint")
async def webhook_complaint(request: Request, x_secret: str = Header(None)):
    if x_secret != WEBHOOK_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized")

    payload = await request.json()
    print("Received complaint payload:", payload)
    issue = payload.get("data") or payload.get("document") or payload
    print("Extracted issue object:", issue)

    description = issue.get("description", "")
    issue_name = issue.get("name")
    if not issue_name:
        raise HTTPException(status_code=400, detail="Issue 'name' field missing in payload")

    prompt = f"""
    Do not include any text, explanations, or extra characters before or after the JSON reply you will give
    remove anything extra in respone other than json
    You are a customer complaint analyzer. Analyze this complaint:

    {description}

    Respond STRICTLY in this RAW JSON format ONLY:
    DO NOT WRAP RESPONSE IN "" JSON "" LIKE THIS OK
    {{
    "category": "Product Quality|Delivery Delay|Billing Issue|Technical Support|Other",
    "priority": "High|Medium|Low"
    }}

    Do not include any text, explanations, or extra characters before or after the JSON..
    """

    try:
      reply = call_gemini_chat(prompt)
      print("Raw Gemini API reply:", repr(reply))
      clean_reply = clean_gemini_response(reply)
      print("Cleaned reply:", repr(clean_reply))
      data = json.loads(clean_reply)
      category = data.get("category", "Other")
      priority = data.get("priority", "Medium")

    except Exception as e:
        print(f"Gemini API failed: {e}")
        category = "Other"
        priority = "Medium"

    # Mapping AI output to ERPNext link field values
    category_map = {
        "Product Quality": "Product Quality",
        "Delivery Delay": "Delivery Delay",
        "Billing Issue": "Billing Issue",
        "Technical Support": "Technical Support",
        "Other": "Other"
    }

    priority_map = {
        "High": "High",
        "Medium": "Medium",
        "Low": "Low"
    }

    category = category_map.get(category, "Other")
    priority = priority_map.get(priority, "Medium")

    url = f"{ERP_URL}/api/resource/Issue/{issue_name}"
    update_data = {
        "issue_type": category,
        "priority": priority,
        "status": "Replied"
    }

    try:
        r = requests.put(url, headers=HEADERS_ERP, json=update_data)
        r.raise_for_status()
    except Exception as e:
        print(f"ERP update failed: {e}")

    return {"issue": issue_name, "issue_type": category, "priority": priority}


@app.post("/webhook/lead")
async def webhook_lead(
    request: Request, 
    x_secret: str = Header(None),
    payload: dict = Body(...)
):
    print("Received webhook payload:", payload)

    """Improved webhook with better error handling"""
    if x_secret != WEBHOOK_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Extract and validate lead data
        lead = payload.get("data", {})
        if not lead:
            raise HTTPException(status_code=400, detail="No lead data provided")
        
        text = " ".join(filter(None, [
            lead.get("lead_name", ""),
            lead.get("company_name", ""),
            lead.get("email_id", ""),
            lead.get("description", "")
        ]))
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="No text available for scoring")
        
        # Get score
        try:
            score = get_lead_score(text)
        except Exception as e:
            print(f"Scoring failed, using default: {str(e)}")
            score = 50  # Default fallback score
        
        # Update ERP
        name = lead.get("name")
        if not name:
            raise HTTPException(status_code=400, detail="Lead name missing")
        
        try:
            update_erp_lead(name, score)
            return {
                "status": "success",
                "lead_id": name,
                "score": score,
                "message": "Lead updated successfully"
            }
        except HTTPException as e:
            return {
                "status": "partial_success",
                "lead_id": name,
                "score": score,
                "message": "Scored but ERP update failed",
                "error": str(e.detail)
            }
            
    except Exception as e:
        print(f"Webhook processing failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Lead processing failed")
    

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/routes")
async def list_routes():
    return {
        "routes": [
            {"path": route.path, "method": route.methods} 
            for route in app.routes
        ]
    }

print("Registered routes:")
for route in app.routes:
    print(route.path)