import os

from dotenv import load_dotenv
from pyngrok import ngrok, conf

from app import app

load_dotenv()

PORT = 5000
NGROK_AUTHTOKEN = os.getenv("NGROK_AUTHTOKEN", "YOUR_NGROK_AUTHTOKEN")

# Tell pyngrok to use the already installed ngrok
conf.get_default().ngrok_path = (
    r"C:\Program Files\WindowsApps\ngrok.ngrok_3.39.9.0_x64__1g87z0zv29zzc\ngrok.exe"
)


def start_public_server():
    if NGROK_AUTHTOKEN == "YOUR_NGROK_AUTHTOKEN":
        raise RuntimeError(
            "Ngrok authtoken is missing. Add NGROK_AUTHTOKEN to your .env file "
            "or replace YOUR_NGROK_AUTHTOKEN in run_public.py."
        )

    ngrok.set_auth_token(NGROK_AUTHTOKEN)
    public_url = ngrok.connect(PORT, "http")

    print("\n======================================================")
    print("YOUR PUBLIC WEBSITE URL IS LIVE!")
    print(f"URL: {public_url}")
    print("======================================================\n")

    app.run(host="0.0.0.0", port=PORT, debug=False)


if __name__ == "__main__":
    start_public_server()
