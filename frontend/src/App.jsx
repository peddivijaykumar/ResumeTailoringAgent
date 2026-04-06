import { useState } from "react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState("");

  const upload = async () => {
    if (!file) {
      setStatus("⚠️ Please select a file");
      return;
    }

    const form = new FormData();
    form.append("file", file);

    try {
      setStatus("⏳ Processing...");
      await axios.post("http://localhost:5000/upload", form);
      setStatus("✅ Completed!");
      setStatus("✅ email sent!");
      loadFiles();
    } catch (err) {
      setStatus("❌ Error occurred");
      console.error(err);
    }
  };

  const loadFiles = async () => {
    const res = await axios.get("http://localhost:5000/files");
    setFiles(res.data);
  };

  return (
    <div className="container">
      <h1 className="title">🚀 AI Resume Tailoring</h1>

      {/* Upload Card */}
      <div className="card">
        <input
          className="file-input"
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button className="upload-btn" onClick={upload}>
          Upload Resume
        </button>

        <p className="status">{status}</p>
      </div>

      {/* Files Card */}
      <div className="card">
        <h2 className="subtitle">📄 Generated Resumes</h2>

        {files.length === 0 ? (
          <p className="empty">No files yet</p>
        ) : (
          <ul className="file-list">
            {files.map((f) => (
              <li className="file-item" key={f}>
                <span className="file-name">{f}</span>

                <a
                  className="download-btn"
                  href={`http://localhost:5000/download/${f}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  ⬇ Download
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}