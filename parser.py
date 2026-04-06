import pandas as pd
import json

def parse_data(excel_path, json_path):
    df = pd.read_excel(excel_path)

    with open(json_path, "r") as f:
        json_data = json.load(f)

    jobs = []

    for _, row in df.iterrows():
        match = next((j for j in json_data["jobs"] if j["id"] == row["#"]), {})

        jobs.append({
            "id": row["#"],
            "title": row["Job Title"],
            "company": row["Company"],
            "url": row["URL"],
            "description": match.get("description", ""),
            "requirements": match.get("requirements", [])
        })

    return jobs