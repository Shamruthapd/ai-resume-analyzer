require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// API route first
app.use("/api/analyze", require("./routes/analyze"));

// Serve React build
const buildPath = path.join(__dirname, "../client/build");
app.use(express.static(buildPath));

// Fallback for React routing (NO wildcard pattern)
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api")) {
    res.sendFile(path.join(buildPath, "index.html"));
  } else {
    next();
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});