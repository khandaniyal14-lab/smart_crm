import frappe
import requests

@frappe.whitelist()
def send_chat_message(message: str):
    settings = frappe.get_single("AI Integration Settings")
    fastapi_url = settings.fastapi_url

    response = requests.post(
        f"{fastapi_url}/chat",
        json={"user_input": message}
    )
    return response.json()
