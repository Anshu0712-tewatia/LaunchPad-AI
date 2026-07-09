from flask import Flask, jsonify, render_template, request

from modules.market_analysis import market_analysis
from modules.recommendation import recommendation
from modules.startup_validation import validate_startup
from modules.swot_analysis import swot_analysis

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        data = request.get_json(silent=True) or {}

        startup_name = data.get("startup_name", "").strip()
        industry = data.get("industry", "").strip()
        target_audience = data.get("target_audience", "").strip()
        business_model = data.get("business_model", "").strip()
        startup_idea = data.get("startup_idea", "").strip()

        if not startup_idea:
            return jsonify({
                "error": "Please enter your startup idea before analysis."
            }), 400

        startup_context = "\n".join(
            line for line in [
                f"Startup Name: {startup_name}" if startup_name else "",
                f"Industry: {industry}" if industry else "",
                f"Target Audience: {target_audience}" if target_audience else "",
                f"Business Model: {business_model}" if business_model else "",
                f"Startup Idea: {startup_idea}",
            ]
            if line
        )

        validation = validate_startup(startup_context)
        swot = swot_analysis(startup_context)
        market = market_analysis(startup_context)
        recommendation_result = recommendation(startup_context)

        return jsonify({
            "validation": validation,
            "swot": swot,
            "market": market,
            "recommendation": recommendation_result
        })

    except Exception as e:
        print("Error:", e)

        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
