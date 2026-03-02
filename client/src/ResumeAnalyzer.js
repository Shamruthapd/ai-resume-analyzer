import React, { useState } from "react";
import axios from "axios";

function ResumeAnalyzer() {
  const [resume, setResume] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resume) {
      alert("Please upload resume PDF");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jobRole", jobRole);
    formData.append("jobDescription", jobDesc);

    try {
      setLoading(true);
      setResult(null);

      const response = await axios.post(
        "http://localhost:5000/api/analyze",
        formData
      );

      setResult(response.data.analysis);
      setLoading(false);

    } catch (error) {
      setLoading(false);
      alert("Error analyzing resume");
    }
  };

  return (
    <div className="container">
      <h1 className="title">AI Resume Analyzer</h1>

      <form onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Upload Resume (PDF) *</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setResume(e.target.files[0])}
          />
        </div>

        <div className="form-group">
          <label>Target Job Role (Optional)</label>
          <input
            type="text"
            placeholder="Frontend Developer"
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Job Description (Optional)</label>
          <textarea
            rows="4"
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
          />
        </div>

        <button type="submit">
          {loading ? "Analyzing..." : "Analyze Resume"}
        </button>
      </form>

      {loading && <div className="loading">Processing with AI...</div>}

      {result && (
        <div>

          {/* Match Percentage */}
          <div className="card">
            <div className="section-title">Match Percentage</div>
            <strong>{result.matchPercentage || 0}%</strong>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${result.matchPercentage || 0}%` }}
              ></div>
            </div>
          </div>

          {/* Missing Skills */}
          <div className="card">
            <div className="section-title">Missing Skills</div>
            <ul>
              {result.missingSkills && result.missingSkills.length > 0 ? (
                result.missingSkills.map((skill, index) => (
                  <li key={index}>• {skill}</li>
                ))
              ) : (
                <li>No missing skills identified</li>
              )}
            </ul>
          </div>

          {/* Improvements */}
          <div className="card">
            <div className="section-title">Suggested Improvements</div>
            <ul>
              {result.improvements && result.improvements.length > 0 ? (
                result.improvements.map((item, index) => (
                  <li key={index}>• {item}</li>
                ))
              ) : (
                <li>No improvements suggested</li>
              )}
            </ul>
          </div>

          {/* Overall Feedback */}
          <div className="card">
            <div className="section-title">Overall Feedback</div>
            <p>{result.overallFeedback || "No feedback available."}</p>
          </div>

        </div>
      )}
    </div>
  );
}

export default ResumeAnalyzer;