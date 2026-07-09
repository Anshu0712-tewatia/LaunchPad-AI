from services.gemini_service import generate_response
from utils.prompt_builder import build_validation_prompt


def validate_startup(startup_idea):

    prompt = build_validation_prompt(startup_idea)

    return generate_response(prompt)