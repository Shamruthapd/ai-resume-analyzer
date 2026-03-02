const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const OpenAI = require("openai");

const router = express.Router();

// Groq (OpenAI-compatible)
const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// Multer setup (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
});

router.post("/", upload.single("resume"), async (req, res) => {
  try {
    const resumeFile = req.file;
    const jobRole = req.body.jobRole || "Not specified";
    const jobDescText = req.body.jobDescription || "";

    if (!resumeFile) {
      return res.status(400).json({ error: "Resume file is required" });
    }

    // Extract text from PDF
    const parsedData = await pdfParse(resumeFile.buffer);
    const resumeText = parsedData.text;

    const prompt = `
You are an expert resume analyzer.

Return ONLY valid JSON.
Do NOT include markdown.
Do NOT include explanations.
Do NOT include backticks.

Use this exact format:

{
  "matchPercentage": number,
  "missingSkills": ["skill1", "skill2"],
  "improvements": ["point1", "point2"],
  "overallFeedback": "short paragraph"
}

Job Role: ${jobRole}

Job Description:
${jobDescText}

Resume:
${resumeText}
`;

    const completion = await openai.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You are a professional resume evaluator." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    });

    const aiResponse = completion.choices[0].message.content;

    console.log("RAW AI RESPONSE:\n", aiResponse);

    // Clean markdown if model accidentally adds it
    const cleaned = aiResponse
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let parsed;

    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      console.log("JSON Parse Failed. Sending fallback response.");

      // Fallback safe response instead of crashing
      parsed = {
        matchPercentage: 0,
        missingSkills: [],
        improvements: [],
        overallFeedback:
          "AI response formatting failed. Please try again.",
      };
    }

    res.json({
      success: true,
      analysis: parsed,
    });

  } catch (error) {
    console.error("AI Error:", error);

    res.status(500).json({
      error: "AI processing failed",
    });
  }
});

module.exports = router;