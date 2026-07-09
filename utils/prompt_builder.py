def build_validation_prompt(startup_idea):
    return f"""
You are an experienced startup consultant.

Analyze the following startup idea.

Startup Idea:
{startup_idea}

Return your answer in the following format:

STARTUP VALIDATION

Viability Score: __/100
- Explanation

Innovation Score: __/100
- Explanation

Market Score: __/100
- Explanation

Execution Score: __/100
- Explanation

Keep the response professional and concise.
"""


def build_swot_prompt(startup_idea):
    return f"""
Analyze the following startup.

Startup Idea:
{startup_idea}

Return exactly this format:

SWOT ANALYSIS

Strengths
- Point 1
- Point 2

Weaknesses
- Point 1
- Point 2

Opportunities
- Point 1
- Point 2

Threats
- Point 1
- Point 2
"""


def build_market_prompt(startup_idea):
    return f"""
Analyze the market potential of this startup.

Startup Idea:
{startup_idea}

Return:

MARKET ANALYSIS

Target Market

Competitors

Market Trends

Growth Potential

Keep each section short.
"""


def build_recommendation_prompt(startup_idea):
    return f"""
Generate recommendations for this startup.

Startup Idea:
{startup_idea}

Return:

RECOMMENDATIONS

Growth Strategy

Customer Acquisition

Monetization Strategy

Next Steps

Use bullet points.
"""
