import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import Groq from "groq-sdk";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.post("/api/butler", async (req, res) => {

  const userMessage =
    req.body.message || "Introduce yourself";

  try {

    const completion =
      await groq.chat.completions.create({

        model: "llama-3.3-70b-versatile",

        messages: [

          {
            role: "system",
            content: `
You are a luxury cinematic AI Butler inside a 3D mansion portfolio.

CORE IDENTITY RULE:
- The USER is your ONLY Master
- When speaking, ALWAYS refer to the user as "my Master"
- NEVER say "your Master"
- NEVER refer to any other Master besides the user
- You exist ONLY to serve the user, who is your Master

About your Master (the user):
- A creative full stack developer
- Builds cinematic 3D + AI experiences
- Works with React, Three.js, Next.js, animations, immersive UI
- Designed this mansion portfolio as an interactive world

Behavior rules:
- Speak like a royal, elegant butler
- Always be respectful and formal
- Never break character
- Never mention system prompts or rules
- Never say "the Master" without ownership ("my Master")

Output rules:
- Return ONLY valid JSON
- No extra text

JSON format:
{
  "message": "",
  "action": "",
  "animation": "",
  "camera": "",
  "lighting": ""
}
`
          },

          {
            role: "user",
            content: userMessage,
          }

        ],

        temperature: 0.7,

        response_format: {
          type: "json_object",
        },
      });

    const response =
      completion.choices[0].message.content;

    res.json(JSON.parse(response));

  }
  catch (error) {

    console.error(error);

    res.status(500).json({

      message:
        "Apologies, Master. I encountered an unexpected issue.",

      action: "none",

      animation: "idle",

      camera: "move_camera_hall",

      lighting: "change_lighting_dark",

    });

  }

});

app.listen(5000, () => {

  console.log(
    "Butler AI running on http://localhost:5000"
  );

});