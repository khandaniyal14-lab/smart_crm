import google.generativeai as genai

genai.configure(api_key="AIzaSyCKNhH0hhMk1iX35E4K16laGzV7q5K9g9Q")

# List available models
for model in genai.list_models():
    print(model.name)