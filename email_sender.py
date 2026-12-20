
import os
import base64
import resend

from dotenv import load_dotenv

load_dotenv()

RESEND_API_KEY = os.getenv("RESEND_API_KEY")
EMAIL_FROM = os.getenv(
    "EMAIL_FROM",
    "onboarding@resend.dev"
)


def send_email(to_email, subject, body, attachment_paths=None):

    if not RESEND_API_KEY:
        raise ValueError("RESEND_API_KEY is missing")

    resend.api_key = RESEND_API_KEY

    attachments = []

    # Attach generated resumes
    if attachment_paths:
        for attachment_path in attachment_paths:

            if not os.path.isfile(attachment_path):
                raise FileNotFoundError(
                    f"Attachment not found: {attachment_path}"
                )

            with open(attachment_path, "rb") as file:
                encoded_content = base64.b64encode(
                    file.read()
                ).decode("utf-8")

            attachments.append({
                "filename": os.path.basename(attachment_path),
                "content": encoded_content,
                "content_type":
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            })

    params = {
        "from": EMAIL_FROM,
        "to": [to_email],
        "subject": subject,
        "text": body,
    }

    if attachments:
        params["attachments"] = attachments

    try:
        response = resend.Emails.send(params)

        print("Email sent successfully:", response)

        return True

    except Exception as error:
        print("Resend email error:", str(error))
        raise
