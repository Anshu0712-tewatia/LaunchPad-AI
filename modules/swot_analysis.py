from services.gemini_service import generate_response
from utils.prompt_builder import build_swot_prompt


def swot_analysis(startup_idea):

    prompt = build_swot_prompt(startup_idea)

    return generate_response(prompt)