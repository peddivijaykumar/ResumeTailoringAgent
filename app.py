from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import shutil

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "outputs"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)


@app.route("/upload", methods=["POST"])
def upload():
    file = request.files["file"]

    filepath = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(filepath)

    shutil.copy(filepath, os.path.join(UPLOAD_FOLDER, "Resume_tex.pdf"))

    os.system("python main.py send")

    return jsonify({"message": "Done"})


@app.route("/files")
def files():
    return jsonify(os.listdir(OUTPUT_FOLDER))


@app.route("/download/<filename>")
def download(filename):
    return send_from_directory(OUTPUT_FOLDER, filename, as_attachment=True)


if __name__ == "__main__":
    app.run(debug=True)