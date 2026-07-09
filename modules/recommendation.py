from services.gemini_service import generate_response
from utils.prompt_builder import build_recommendation_prompt


def recommendation(startup_idea):

    prompt = build_recommendation_prompt(startup_idea)

    return generate_response(prompt)