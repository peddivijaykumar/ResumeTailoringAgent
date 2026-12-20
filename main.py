
import os
import re
import pdfplumber

from parser import parse_data
from llm import tailor_resume
from writer import save_resume


BASE_DIR = os.path.dirname(os.path.abspath(__file__))

EXCEL_PATH = os.path.join(
    BASE_DIR, "uploads", "option2_job_links.xlsx"
)

JSON_PATH = os.path.join(
    BASE_DIR, "uploads", "option2_jobs.json"
)

OUTPUT_FOLDER = os.path.join(BASE_DIR, "outputs")


def extract_resume_text(pdf_path):

    extracted_text = []

    with pdfplumber.open(pdf_path) as pdf:

        for page in pdf.pages:
            text = page.extract_text()

            if text:
                extracted_text.append(text)

    resume_text = "\n".join(extracted_text).strip()

    if not resume_text:
        raise ValueError(
            "Could not extract text from the PDF. "
            "Please upload a text-based PDF."
        )

    return resume_text


def create_job_context(job):

    requirements = "\n".join(
        f"- {item}" for item in job["requirements"]
    )

    nice_to_have = "\n".join(
        f"- {item}" for item in job["nice_to_have"]
    )

    return f"""
JOB TITLE: {job['title']}

COMPANY: {job['company']}

JOB DESCRIPTION:
{job['description']}

REQUIRED SKILLS:
{requirements}

NICE TO HAVE:
{nice_to_have}

JOB APPLICATION LINK:
{job['url']}
"""


def process_resume(pdf_path, request_id):

    os.makedirs(OUTPUT_FOLDER, exist_ok=True)

    output_dir = os.path.join(OUTPUT_FOLDER, request_id)
    os.makedirs(output_dir, exist_ok=True)

    # Step 1: Extract text from uploaded PDF
    resume_text = extract_resume_text(pdf_path)

    # Step 2: Read job details from Excel and JSON
    jobs = parse_data(EXCEL_PATH, JSON_PATH)

    if not jobs:
        raise ValueError("No job postings found.")

    generated_files = []
    errors = []

    # Step 3: Generate a tailored resume for every job
    for job in jobs:

        try:

            job_context = create_job_context(job)

            # Step 4: Generate tailored resume using Hugging Face
            tailored_content = tailor_resume(
                resume_text,
                job_context
            )

            if not tailored_content.strip():
                raise ValueError("LLM returned empty resume content.")

            # Step 5: Create a safe filename
            title = re.sub(
                r"[^a-zA-Z0-9_-]",
                "_",
                str(job["title"])
            )

            filename = f"job_{job['id']}_{title}.docx"

            output_path = os.path.join(
                output_dir,
                filename
            )

            # Step 6: Save generated DOCX
            save_resume(tailored_content, output_path)

            generated_files.append(filename)

        except Exception as error:

            errors.append({
                "job": str(job["title"]),
                "error": str(error)
            })

    return {
        "files": generated_files,
        "errors": errors
    }
