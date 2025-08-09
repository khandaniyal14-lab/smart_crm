from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx

app = FastAPI()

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

@app.post("/api/login")
async def login(data: LoginRequest):
    async with httpx.AsyncClient() as client:
        # ERPNext expects form-encoded data, not JSON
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
            # Extract session cookie (example)
            cookies = response.cookies
            session_cookie = cookies.get("sid")  # ERPNext session id cookie name

            # Optionally get user info after login
            user_resp = await client.get(
                "http://localhost:8000/api/resource/User/" + data.email,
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
