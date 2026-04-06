import pdfplumber
from docx import Document
import os
import pandas as pd
import re
import json
import sys

from llm import tailor_resume
from email_sender import send_email, EMAIL_USER

OUTPUT_DIR = "outputs"
os.makedirs(OUTPUT_DIR, exist_ok=True)

SEND_EMAIL = False
if len(sys.argv) > 1 and sys.argv[1] == "send":
    SEND_EMAIL = True


# =========================
# LOAD FILES
# =========================
resume_path = "./uploads/Resume_tex.pdf"
excel_path = "./uploads/option2_job_links.xlsx"
json_path = "./uploads/option2_jobs.json"

df = pd.read_excel(excel_path)

with open(json_path, "r") as f:
    jobs_data = json.load(f)["jobs"]


# =========================
# RESUME
# =========================
def extract_resume_text(path):
    text = ""
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            if page.extract_text():
                text += page.extract_text() + "\n"
    return text


base_resume = extract_resume_text(resume_path)
print("\n===== RESUME LOADED =====\n")


# =========================
# UTILS
# =========================
def clean_filename(name):
    return re.sub(r'[^a-zA-Z0-9_]', '_', name)


def extract_email(text):
    emails = re.findall(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+", text)
    if not emails:
        return None
    email = emails[0].strip()
    email = re.sub(r'[\u200b\u200c\u200d\ufeff]', '', email)
    email = email.rstrip(".,;:")
    return email


def get_job_details(job_id):
    for job in jobs_data:
        if job["id"] == job_id:
            return job
    return None


to_email = extract_email(base_resume) or EMAIL_USER


# =========================
# PROCESS
# =========================
for i, row in df.iterrows():
    try:
        job_id = int(row["#"])
        job_title = row["Job Title"]
        company = row["Company"]
        url = row["URL"]

        print("\n🚀 Processing:", job_title)

        job_json = get_job_details(job_id)
        if not job_json:
            continue

        job_context = f"""
Job Title: {job_json['title']}
Company: {job_json['company']}

Description:
{job_json['description']}

Requirements:
{', '.join(job_json['requirements'])}
"""

        tailored_resume = tailor_resume(base_resume, job_context)

        doc = Document()
        doc.add_heading(job_title, 0)
        doc.add_paragraph(tailored_resume)

        safe_job = clean_filename(job_title)
        output_file = os.path.join(OUTPUT_DIR, f"{safe_job}.docx")

        doc.save(output_file)
        print("📄 Saved:", output_file)

        email_body = f"""
Job Title: {job_title}
Company: {company}
URL: {url}
"""

        if SEND_EMAIL:
            send_email(
                to_email=to_email,
                subject=f"Resume - {job_title}",
                body=email_body,
                attachment_path=output_file
            )
            print("✅ Email sent")
        else:
            print("📄 Email skipped")

    except Exception as e:
        print("❌ Error:", e)