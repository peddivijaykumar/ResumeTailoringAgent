
import os
import smtplib
import ssl

from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv(override=True)

EMAIL_USER = os.getenv("EMAIL_USER")

EMAIL_PASS = "".join(
    os.getenv("EMAIL_PASS", "").split()
)


def send_email(to_email, subject, body, attachment_paths=None):

    if not EMAIL_USER or not EMAIL_PASS:
        raise ValueError(
            "EMAIL_USER or EMAIL_PASS is missing from .env"
        )

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = EMAIL_USER
    msg["To"] = to_email
    msg.set_content(body)

    # Attach all generated resumes
    if attachment_paths:
        for attachment_path in attachment_paths:

            if not os.path.isfile(attachment_path):
                raise FileNotFoundError(
                    f"Attachment not found: {attachment_path}"
                )

            with open(attachment_path, "rb") as file:
                msg.add_attachment(
                    file.read(),
                    maintype="application",
                    subtype="vnd.openxmlformats-officedocument.wordprocessingml.document",
                    filename=os.path.basename(attachment_path)
                )

    # Send using Gmail SMTP with TLS
    with smtplib.SMTP(
        "smtp.gmail.com",
        587,
        timeout=30
    ) as smtp:

        smtp.ehlo()

        smtp.starttls(
            context=ssl.create_default_context()
        )

        smtp.ehlo()

        smtp.login(EMAIL_USER, EMAIL_PASS)

        smtp.send_message(msg)

    return True
