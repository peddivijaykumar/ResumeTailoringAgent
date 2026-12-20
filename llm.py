
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not GEMINI_API_KEY:
    raise ValueError(
        "GEMINI_API_KEY is missing. Add it to your root .env file."
    )

client = genai.Client(api_key=GEMINI_API_KEY)


def tailor_resume(resume_text, job_context):

    prompt = f"""
You are an expert technical resume writer.

Your task is to tailor a candidate's existing resume
to match a specific job description.

IMPORTANT RULES:
1. Never invent qualifications, work experience, or skills.
2. Use only information present in the original resume.
3. Highlight relevant existing technical skills.
4. Use professional and ATS-friendly language.
5. Include relevant keywords from the job description
   only when supported by the candidate's experience.
6. Keep the resume clear, concise, and professional.
7. Do not add fictional projects or achievements.

ORIGINAL RESUME:
{resume_text}

JOB DESCRIPTION:
{job_context}

Generate the tailored resume in a clean format.
Use appropriate headings such as:
- Professional Summary
- Technical Skills
- Projects
- Education
- Experience

Return only the tailored resume content.
"""

    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )

        if not response.text:
            raise Exception("Gemini returned an empty response.")

        return response.text.strip()

    except Exception as e:
        raise Exception(f"Gemini API Error: {str(e)}")
