
import pandas as pd
import json
import os


def normalize_id(value):
    try:
        return str(int(float(value)))
    except (ValueError, TypeError):
        return str(value).strip()


def parse_data(excel_path, json_path):

    if not os.path.exists(excel_path):
        raise FileNotFoundError(f"Excel file not found: {excel_path}")

    if not os.path.exists(json_path):
        raise FileNotFoundError(f"JSON file not found: {json_path}")

    df = pd.read_excel(excel_path)

    with open(json_path, "r", encoding="utf-8") as f:
        json_data = json.load(f)

    json_jobs = json_data.get("jobs", [])

    job_lookup = {
        normalize_id(job["id"]): job
        for job in json_jobs
    }

    jobs = []

    for _, row in df.iterrows():

        job_id = normalize_id(row["#"])
        matching_job = job_lookup.get(job_id, {})

        jobs.append({
            "id": job_id,
            "title": row["Job Title"],
            "company": row["Company"],
            "url": row["URL"],
            "description": matching_job.get("description", ""),
            "requirements": matching_job.get("requirements", []),
            "nice_to_have": matching_job.get("nice_to_have", [])
        })

    return jobs
