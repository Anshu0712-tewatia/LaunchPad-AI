from services.gemini_service import generate_response
from utils.prompt_builder import build_market_prompt


def market_analysis(startup_idea):

    prompt = build_market_prompt(startup_idea)

    return generate_response(prompt)