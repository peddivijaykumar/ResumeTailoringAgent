import os
import requests
from dotenv import load_dotenv

load_dotenv()

HF_API_KEY = os.getenv("HF_API_KEY")

API_URL = "https://router.huggingface.co/v1/chat/completions"

headers = {
    "Authorization": f"Bearer {HF_API_KEY}",
    "Content-Type": "application/json"
}


def tailor_resume(resume_text, job_context):

    prompt = f"""
You are an expert resume writer.

TASK:
Tailor the resume for the given job in professional format.

STRICT RULES:
- Do NOT add any notes, explanations, headings like "Here is your resume"
- Do NOT include the word "Note"
- Do NOT include any introduction or conclusion
- Output ONLY the final resume content
- Keep it clean and professional
- keep it in one page format


JOB:
{job_context}

RESUME:
{resume_text}

Return only final resume.
"""

    payload = {
        "model": "meta-llama/Meta-Llama-3-8B-Instruct",
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.7,
        "max_tokens": 800
    }

    res = requests.post(API_URL, headers=headers, json=payload)

    if res.status_code != 200:
        raise Exception(res.text)

    return res.json()["choices"][0]["message"]["content"]