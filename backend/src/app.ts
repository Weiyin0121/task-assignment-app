import dotenv from "dotenv";

dotenv.config();

import express from "express";
import cors from "cors";
import developerRoutes from "./routes/developerRoutes";
import taskRoutes from "./routes/taskRoutes";
import skillRoutes from "./routes/skillRoutes";
import { identifySkills } from "./services/llmService";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    message: "Backend is running!",
  });
});

app.get("/api/test-llm", async (req, res) => {
  try {
    const skills = await identifySkills(
      "Build a responsive homepage"
    );

    res.json({
      skills,
    });
  } catch (error) {
    console.error("LLM ERROR:", error);

    res.status(500).json({
      message: "LLM test failed",
      error:
        error instanceof Error
          ? error.message
          : String(error),
    });
  }
});

app.use("/api/developers", developerRoutes);

app.use("/api/tasks", taskRoutes);

app.use("/api/skills", skillRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});