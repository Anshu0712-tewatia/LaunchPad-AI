import time

from google import genai

from config import GEMINI_API_KEY, MODEL_NAME

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None


def generate_response(prompt):
    """
    Send prompt to Gemini and return text response.
    Retries automatically if the API is temporarily unavailable.
    """
    if client is None:
        return (
            "Gemini API key is not configured.\n\n"
            "Please add your Gemini API key and try again."
        )

    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=prompt
            )

            return response.text

        except Exception as e:
            print(f"Attempt {attempt + 1} failed: {e}")

            if attempt < 2:
                print("Retrying in 3 seconds...")
                time.sleep(3)
            else:
                return (
                    "Gemini AI is currently experiencing high demand.\n\n"
                    "Please wait a few moments and try again."
                )
