"""
Flask API - Hugging Face fake image detection inference.

Endpoint: POST /predict
Input: multipart/form-data with field "image"
Output: { "prediction": "FAKE"|"REAL", "confidence": 0.xx }
"""

import io
import logging
import os
import sys

from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError
from werkzeug.utils import secure_filename

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)

HF_MODEL_ID = os.environ.get("HF_MODEL_ID", "king1oo1/deepfake-model")
ALLOWED_EXTS = {"png", "jpg", "jpeg", "webp", "bmp", "tiff"}
MAX_FILE_MB = 10

app = Flask(__name__)
CORS(
    app,
    origins=[
        origin.strip()
        for origin in os.environ.get(
            "CORS_ORIGINS",
            "http://localhost:5173,http://localhost:3000",
        ).split(",")
        if origin.strip()
    ],
)
app.config["MAX_CONTENT_LENGTH"] = MAX_FILE_MB * 1024 * 1024

classifier = None
model_error = None


def load_model():
    global classifier, model_error
    try:
        from transformers import pipeline

        logger.info("Loading Hugging Face model: %s", HF_MODEL_ID)
        classifier = pipeline("image-classification", model=HF_MODEL_ID)
        model_error = None
        logger.info("Hugging Face model loaded successfully.")
    except Exception as exc:
        classifier = None
        model_error = str(exc)
        logger.exception("Failed to load Hugging Face model.")


load_model()


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTS


def decode_image(file_bytes: bytes) -> Image.Image:
    try:
        image = Image.open(io.BytesIO(file_bytes))
        return image.convert("RGB")
    except UnidentifiedImageError as exc:
        raise ValueError("Could not decode image. Ensure it is a valid image file.") from exc


def normalize_label(label: str) -> str:
    text = label.lower()
    if "fake" in text or "deepfake" in text or "generated" in text or "ai" in text:
        return "FAKE"
    if "real" in text or "authentic" in text or "human" in text:
        return "REAL"
    return "FAKE" if "1" in text else "REAL"


@app.route("/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "model_loaded": classifier is not None,
            "model_provider": "huggingface",
            "model_id": HF_MODEL_ID,
            "model_error": model_error,
        }
    )


@app.route("/predict", methods=["POST"])
def predict():
    if classifier is None:
        return (
            jsonify(
                {
                    "error": "Hugging Face model is not loaded.",
                    "details": model_error,
                    "model_id": HF_MODEL_ID,
                }
            ),
            503,
        )

    if "image" not in request.files:
        return jsonify({"error": "No image field in request. Send file as 'image'."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "No file selected."}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": f"Unsupported file type. Allowed: {', '.join(sorted(ALLOWED_EXTS))}"}), 400

    try:
        image = decode_image(file.read())
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        logger.error("Failed to read uploaded file: %s", exc)
        return jsonify({"error": "Failed to read uploaded file."}), 500

    try:
        results = classifier(image)
    except Exception as exc:
        logger.exception("Inference error.")
        return jsonify({"error": "Model inference failed.", "details": str(exc)}), 500

    best = max(results, key=lambda item: item["score"])
    prediction = normalize_label(best["label"])
    confidence = round(float(best["score"]), 4)

    logger.info(
        "Prediction: %s | Confidence: %.4f | Raw label: %s | File: %s",
        prediction,
        confidence,
        best["label"],
        secure_filename(file.filename),
    )

    return jsonify(
        {
            "prediction": prediction,
            "confidence": confidence,
            "raw_label": best["label"],
            "scores": [
                {"label": item["label"], "score": round(float(item["score"]), 4)}
                for item in results
            ],
            "model_id": HF_MODEL_ID,
        }
    )


@app.errorhandler(413)
def too_large(_error):
    return jsonify({"error": f"File too large. Maximum size is {MAX_FILE_MB} MB."}), 413


@app.errorhandler(500)
def server_error(_error):
    return jsonify({"error": "Internal server error."}), 500


if __name__ == "__main__":
    port = int(os.environ.get("FLASK_PORT", 5001))
    logger.info("Starting Flask API on port %s", port)
    app.run(host="0.0.0.0", port=port, debug=False)
