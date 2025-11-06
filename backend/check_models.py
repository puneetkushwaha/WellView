import google.generativeai as genai
import os

# Set your API key
genai.configure(api_key="AIzaSyCMXJcycfeCBZvk-O9sIaTrAOAGUjSp6LY")

print("Available Gemini models:")
for model in genai.list_models():
    if 'generateContent' in model.supported_generation_methods:
        print(f"✅ {model.name}")