from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import requests


# Allow React frontend origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your React dev URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginRequest(BaseModel):
    email: str
    password: str

class LeadRequest(BaseModel):
    contact_name: str
    email: str
    status: str = "Open"

ERP_URL = "http://localhost:8000"

def get_sid(sid: str = Header(None)):
    if not sid:
        raise HTTPException(status_code=401, detail="Missing ERPNext session ID")
    return sid

@app.post("/api/login")
async def login(data: LoginRequest):
    async with httpx.AsyncClient() as client:
        payload = {
            "usr": data.email,
            "pwd": data.password,
        }
        headers = {"Content-Type": "application/x-www-form-urlencoded"}
        response = await client.post(
            "http://localhost:8000/api/method/login",
            data=payload,
            headers=headers,
        )

        if response.status_code == 200 and "Logged In" in response.text:
            cookies = response.cookies
            session_cookie = cookies.get("sid")

            user_resp = await client.get(
                f"http://localhost:8000/api/resource/User/{data.email}",
                cookies=cookies,
            )
            user_data = user_resp.json().get("data", {})

            return {
                "session_token": session_cookie,
                "user": {
                    "id": user_data.get("name"),
                    "email": data.email,
                    "role": user_data.get("user_type", "Customer"),
                    "name": user_data.get("full_name"),
                }
            }
        else:
            raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/api/create-lead")
async def create_lead(data: LeadRequest, sid: str):
    async with httpx.AsyncClient() as client:
        payload = {
            "contact_name": data.contact_name,
            "email": data.email,
            "status": data.status
        }
       
        res = await client.post(
            "http://localhost:8000/api/resource/CRM Lead",  # Your custom DocType name
            cookies={"sid": sid},
            json=payload
        )

        if res.status_code != 200:
            raise HTTPException(status_code=res.status_code, detail=res.text)

        return res.json()

@app.post("/create-custom-complaint")
def create_custom_complaint(data: dict, sid: str = Depends(get_sid)):
    payload = {
        "subject": data["subject"],
        "description": data["description"],
        "priority": data.get("priority", "Medium")
    }
    res = requests.post(
        f"{ERP_URL}/api/resource/CRM Complaint",
        cookies={"sid": sid},
        json=payload
    )
    return res.json()


@app.get("/custom-leads")
def get_custom_leads(sid: str = Depends(get_sid)):
    res = requests.get(
        f"{ERP_URL}/api/resource/CRM Lead?fields=[\"name\",\"contact_name\",\"status\"]",
        cookies={"sid": sid}
    )
    return res.json()

@app.get("/custom-complaints")
def get_custom_complaints(sid: str = Depends(get_sid)):
    res = requests.get(
        f"{ERP_URL}/api/resource/CRM Complaint?fields=[\"name\",\"subject\",\"priority\"]",
        cookies={"sid": sid}
    )
    return res.json()
