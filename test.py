import requests

OPENROUTER_API_KEY = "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"

response = requests.get(
    "https://openrouter.ai/api/v1/models",
    headers={"Authorization": f"Bearer {OPENROUTER_API_KEY}"}
)

print(response.json())
