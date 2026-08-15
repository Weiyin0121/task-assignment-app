import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function identifySkills(
  title: string
): Promise<string[]> {
  const prompt = `
You are a task management assistant.

Based ONLY on the task title below, identify which skills are required.

Available skills:
- Frontend
- Backend

Return ONLY a JSON array containing one or both of these exact values.

Examples:
"Build responsive homepage"
["Frontend"]

"Create database API"
["Backend"]

"Build profile page with image upload"
["Frontend", "Backend"]

Task title:
"${title}"
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    return [];
  }

  try {
    const skills = JSON.parse(text);

    if (!Array.isArray(skills)) {
      return [];
    }

    return skills.filter(
      (skill): skill is string =>
        skill === "Frontend" ||
        skill === "Backend"
    );
  } catch (error) {
    console.error(
      "Failed to parse Gemini response:",
      text
    );

    return [];
  }
}