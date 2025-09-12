import os
import base64
from flask import Flask, request, jsonify, render_template
from dotenv import load_dotenv
from google.cloud import aiplatform

# --- Load Environment Variables ---
load_dotenv()

# --- Flask App Initialization ---
app = Flask(__name__)

# --- Vertex AI Configuration ---
# This application now uses the Vertex AI platform for image generation, which is
# the correct Google Cloud service for this task.
#
# REQUIRED SETUP:
# 1. Authenticate with Google Cloud CLI:
#    gcloud auth application-default login
#
# 2. Update your .env file with your Google Cloud Project ID and Location:
#    GOOGLE_PROJECT_ID='your-gcp-project-id'
#    GOOGLE_LOCATION='us-central1'
#
# Note: The GOOGLE_API_KEY is no longer used by this implementation.
PROJECT_ID = os.getenv("GOOGLE_PROJECT_ID")
LOCATION = os.getenv("GOOGLE_LOCATION")

def generate_image_from_prompt(prompt_text: str):
    """
    Generates an image from a text prompt using Google's Vertex AI.
    """
    if not PROJECT_ID or not LOCATION:
        raise ValueError("Google Cloud Project ID and Location must be set.")

    try:
        aiplatform.init(project=PROJECT_ID, location=LOCATION)

        # The model name for image generation in Vertex AI.
        model_name = "imagegeneration@005"

        endpoint = aiplatform.Model(model_name).get_endpoint()

        # The predict method sends a request to the endpoint.
        response = endpoint.predict(instances=[{"prompt": prompt_text}], parameters={"sampleCount": 1})

        # The response contains the prediction result.
        # The image data is returned as a base64 encoded string.
        image_bytes_b64 = response.predictions[0]['bytesBase64Encoded']

        # Decode the base64 string to bytes.
        image_bytes = base64.b64decode(image_bytes_b64)

        return image_bytes

    except Exception as e:
        print(f"An error occurred during Vertex AI API call: {e}")
        return None

# --- Flask Routes ---
@app.route('/')
def index():
    """Renders the main page."""
    return render_template('index.html')

@app.route('/generate-image', methods=['POST'])
def handle_generate_image():
    """Handles the image generation request."""
    if not PROJECT_ID or not LOCATION:
        return jsonify({'error': 'Server is missing Google Cloud configuration (Project ID or Location).'}), 500

    data = request.get_json()

    # Construct the detailed prompt from user inputs
    prompt = (
        f"Create a photorealistic product photograph of a {data['color']} "
        f"{data['year']} {data['make']} {data['model']}. "
        f"The service performed is '{data['service_type']}'. "
        f"The car is in a '{data['background']}' setting. "
        f"The image should showcase '{data['effects']}'. "
    )
    if data.get('marketing_text'):
        prompt += (
            f"Include the marketing text '{data['marketing_text']}' "
            f"rendered clearly on a clean, minimalist background."
        )

    print(f"--- Sending prompt to Vertex AI ---")
    print(prompt)
    print("-----------------------------------")

    image_data = generate_image_from_prompt(prompt)

    if image_data:
        # Encode the raw image bytes in base64 to send via JSON.
        encoded_image = base64.b64encode(image_data).decode('utf-8')
        return jsonify({'image_data': encoded_image})
    else:
        error_message = (
            "Image generation failed. Please check the server logs for details. "
            "Ensure you have authenticated with 'gcloud auth application-default login' "
            "and that the Vertex AI API is enabled for your project."
        )
        return jsonify({'error': error_message}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5001)
