const express = require("express");
const cors = require("cors");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// ✅ Test route
app.get("/", (req, res) => {
  res.send("🚀 QuickFinder API is running");
});

// ✅ AI route (MAIN)
app.post("/ai", (req, res) => {
  const { message } = req.body;

  console.log("User said:", message);

  let response = {
    category: "",
    city: "",
    keyword: ""
  };

  const msg = message.toLowerCase();

  // simple AI logic
  if (msg.includes("tech")) response.category = "tech";
  if (msg.includes("music")) response.category = "music";
  if (msg.includes("coding")) response.category = "coding";

  if (msg.includes("delhi")) response.city = "delhi";
  if (msg.includes("mumbai")) response.city = "mumbai";

  if (msg.includes("hackathon")) response.keyword = "hackathon";

  res.json({
    reply: JSON.stringify(response)
  });
});

// server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on", PORT));