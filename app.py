
import os
import uuid

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

from email_sender import send_email
from main import process_resume


# --------------------------------------------------
# Application directories
# --------------------------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
OUTPUT_FOLDER = os.path.join(BASE_DIR, "outputs")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)


# --------------------------------------------------
# Flask application
# --------------------------------------------------

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024


# --------------------------------------------------
# CORS configuration
# --------------------------------------------------

FRONTEND_URL = os.getenv("FRONTEND_URL", "").rstrip("/")

allowed_origins = [
    "http://localhost:5173",
    "https://resumeai-frontend-nine.vercel.app"
]

if FRONTEND_URL and FRONTEND_URL not in allowed_origins:
    allowed_origins.append(FRONTEND_URL)

CORS(
    app,
    resources={
        r"/*": {
            "origins": allowed_origins
        }
    },
    methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"]
)


# --------------------------------------------------
# Home route
# --------------------------------------------------

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "Resume Tailoring API is running"
    })


# --------------------------------------------------
# Resume upload and processing
# --------------------------------------------------

@app.route("/upload", methods=["POST"])
def upload():

    if "file" not in request.files:
        return jsonify({
            "error": "No file uploaded"
        }), 400

    file = request.files["file"]

    if not file.filename:
        return jsonify({
            "error": "Please select a file"
        }), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({
            "error": "Only PDF files are allowed"
        }), 400

    filename = secure_filename(file.filename)

    if not filename:
        return jsonify({
            "error": "Invalid filename"
        }), 400

    request_id = uuid.uuid4().hex

    filepath = os.path.join(
        UPLOAD_FOLDER,
        f"{request_id}_{filename}"
    )

    try:

        # Save uploaded PDF
        file.save(filepath)

        # Process resume and generate tailored resumes
        result = process_resume(
            filepath,
            request_id
        )

        if not result["files"]:
            return jsonify({
                "message": "Resume generation failed",
                "files": [],
                "errors": result["errors"]
            }), 500

        # Get recipient email from React frontend
        recipient_email = request.form.get(
            "email", ""
        ).strip()

        email_status = "not_sent"
        email_error = None

        # Send generated resumes through email
        if recipient_email:

            try:

                attachment_paths = [
                    os.path.join(
                        OUTPUT_FOLDER,
                        request_id,
                        generated_filename
                    )
                    for generated_filename in result["files"]
                ]

                send_email(
                    to_email=recipient_email,
                    subject="Your Tailored Resumes",
                    body=(
                        "Hello,\n\n"
                        "Your tailored resumes have been generated "
                        "successfully. Please find the attached "
                        "resume documents.\n\n"
                        "Best regards"
                    ),
                    attachment_paths=attachment_paths
                )

                email_status = "sent"

            except Exception as error:

                app.logger.exception(
                    "Email sending failed"
                )

                email_status = "failed"
                email_error = str(error)

        return jsonify({
            "message": "Resume tailoring completed",
            "request_id": request_id,
            "files": result["files"],
            "errors": result["errors"],
            "email_status": email_status,
            "email_error": email_error
        }), 200

    except Exception:

        app.logger.exception(
            "Resume processing failed"
        )

        return jsonify({
            "error": "Resume processing failed. Check backend logs."
        }), 500

    finally:

        # Remove uploaded PDF after processing
        if os.path.exists(filepath):
            os.remove(filepath)


# --------------------------------------------------
# Download generated resumes
# --------------------------------------------------

@app.route(
    "/download/<request_id>/<filename>",
    methods=["GET"]
)
def download(request_id, filename):

    if not request_id.isalnum():
        return jsonify({
            "error": "Invalid request ID"
        }), 400

    if secure_filename(filename) != filename:
        return jsonify({
            "error": "Invalid filename"
        }), 400

    folder = os.path.join(
        OUTPUT_FOLDER,
        request_id
    )

    return send_from_directory(
        folder,
        filename,
        as_attachment=True
    )


# --------------------------------------------------
# File size error handler
# --------------------------------------------------

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "error": "File is too large. Maximum size is 10 MB."
    }), 413


# --------------------------------------------------
# Run application locally
# --------------------------------------------------

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
