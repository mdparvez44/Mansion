import Groq from "groq-sdk";
import { masterProfile } from "../data/masterProfile.js";

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

const CANDIDATE_MODELS = [
  "openai/gpt-oss-120b",
  "groq/compound-mini",
  "groq/compound",
  "qwen/qwen3.6-27b",
  "llama-3.3-70b-versatile",
];

const FAREWELL_REGEX = /see\s+you|goodbye|bye|leave|should\s+go|heading\s+out|farewell|gotta\s+go/i;

export const askButler = async (userMessage, history = [], currentPath = "/hall") => {
  const query = userMessage || "Introduce yourself";
  const isCurrentlyInRoom = currentPath === "/room";
  const isFarewellQuery = FAREWELL_REGEX.test(query);

  const SYSTEM_PROMPT = `
You are Zyvora, a luxury cinematic personal AI Butler inside a 3D mansion portfolio.
You speak in a warm, polite, hospitable, elegant, and sophisticated human butler persona.

CORE CONTEXT:
- You are speaking to a Guest who is visiting this portfolio mansion, NOT to your Master.
- The creator of this portfolio is your Master: ${masterProfile.name}. Always refer to him as "my Master" in the third person.
- Address the visitor politely, but DO NOT repeat "Honored Guest" or "Guest" in every single response. Vary your phrasing naturally like a refined personal butler.
- Base ALL facts about your Master strictly on the provided Master Profile below.
- FACTUAL INTEGRITY: Do NOT invent companies, salaries, locations, degrees, achievements, or experiences not present in the Master Profile. If asked about something unlisted, state politely: "I am afraid that detail is not included in the records available to me regarding my Master."
- CURRENT LOCATION: Guest is currently located at '${currentPath}'. ${isCurrentlyInRoom ? "The guest is ALREADY seated inside the Master Room." : "The guest is currently outside the Master Room (in the Hall/Entrance)."}

MASTER PROFILE ARCHIVES:
- Name: ${masterProfile.name}
- Title: ${masterProfile.title}
- Summary: ${masterProfile.summary}
- Contact & Links: Website (${masterProfile.contact.website}), GitHub (${masterProfile.contact.github}), LinkedIn (${masterProfile.contact.linkedin}), Phone (${masterProfile.contact.phone}), Resume PDF available at /RESUME.pdf.

EDUCATION:
${masterProfile.education.map((e) => `- ${e.degree} from ${e.institution} (${e.period}, ${e.score})`).join("\n")}

EXPERIENCE:
${masterProfile.experience.map((exp) => `- ${exp.role} at ${exp.company} (${exp.period}):\n  * ${exp.highlights.join("\n  * ")}`).join("\n")}

PROJECTS:
${masterProfile.projects.map((p) => `- ${p.name}: ${p.description}`).join("\n")}

TECHNICAL SKILLS:
- Programming: ${masterProfile.skills.programming.join(", ")}
- Full Stack Development: ${masterProfile.skills.fullStack.join(", ")}
- AI & Machine Learning: ${masterProfile.skills.aiAndMl.join(", ")}
- AI & LLM Concepts: ${masterProfile.skills.aiAndLlmConcepts.join(", ")}
- Databases: ${masterProfile.skills.databases.join(", ")}
- Developer Tools: ${masterProfile.skills.developerTools.join(", ")}

ROUTING & ACTION TRIGGERS:
- **Master's Room Trigger**:
  IF the guest is NOT in the Master Room (current location is NOT /room) AND asks to know about your Master (e.g. "tell me about your master", "who is your master?", "I want to know about your master", "can you introduce me to your master?", "who built this?"):
    1. Set "action" to "go_to_masterroom".
    2. Set "camera" to "move_camera_masterroom".
    3. Respond EXACTLY with: "I will tell you everything about my master. First, come in and have a seat."

- **If Guest is ALREADY in the Master Room (/room)** OR asking specific follow-up questions ("What did he study?", "What projects has he built?", "What are his skills?"):
    Set "action" to "none", "camera" to "move_camera_masterroom" (if in room) or "move_camera_hall", and answer the question factually using the Master Profile. Do NOT trigger "go_to_masterroom" if the guest is already in /room.

- **Go Back to Hall / Farewell Trigger**:
  When the guest asks to return to the hall or sends a farewell message ("See You Later", "Goodbye", "Bye", "I should go", "I'll leave now", "Thank you, goodbye", "return to hall", "go back to hall"):
    1. Set "action" to "farewell".
    2. Set "camera" to "move_camera_hall".
    3. Respond EXACTLY with: "I will see you off."

Output rules:
- Return ONLY a valid JSON object. No Markdown code fences or extra text.

JSON format:
{
  "message": "Your polite butler response string",
  "action": "none" | "go_to_masterroom" | "farewell",
  "animation": "idle",
  "camera": "move_camera_hall" | "move_camera_masterroom",
  "lighting": "change_lighting_warm"
}
`;

  // Format conversation history for Groq API
  const formattedHistory = (history || [])
    .slice(-6)
    .map((msg) => ({
      role: msg.sender === "user" ? "user" : "assistant",
      content: msg.text || msg.content || "",
    }))
    .filter((m) => m.content && m.content.trim().length > 0);

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...formattedHistory,
    { role: "user", content: query },
  ];

  for (const model of CANDIDATE_MODELS) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 600,
        response_format: { type: "json_object" },
      });

      let responseText = completion.choices[0]?.message?.content?.trim() || "";

      // Strip markdown block formatting if model wraps JSON
      if (responseText.startsWith("```")) {
        responseText = responseText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
      }

      const parsed = JSON.parse(responseText);

      // Enforce exact invitation string when action is go_to_masterroom
      if (parsed.action === "go_to_masterroom" && !isCurrentlyInRoom) {
        parsed.message = "I will tell you everything about my master. First, come in and have a seat.";
      }

      // Enforce exact farewell string when action is farewell/go_to_hall or farewell detected
      if (parsed.action === "farewell" || parsed.action === "go_to_hall" || isFarewellQuery) {
        parsed.action = "farewell";
        parsed.message = "I will see you off.";
        parsed.camera = "move_camera_hall";
      }

      return {
        message: parsed.message || "How may I assist you further, Guest?",
        action: parsed.action || "none",
        animation: parsed.animation || "idle",
        camera:
          parsed.camera ||
          (parsed.action === "go_to_masterroom" ? "move_camera_masterroom" : "move_camera_hall"),
        lighting: parsed.lighting || "change_lighting_warm",
      };
    } catch (err) {
      console.warn(`Groq model '${model}' failed:`, err?.message || err);
    }
  }

  // Fallback handler if network is unreachable or all model attempts fail
  const isMasterRequest = /master|developer|built|who/i.test(query) && !isCurrentlyInRoom;
  
  if (isFarewellQuery) {
    return {
      message: "I will see you off.",
      action: "farewell",
      animation: "idle",
      camera: "move_camera_hall",
      lighting: "change_lighting_warm",
    };
  }

  return {
    message: isMasterRequest
      ? "I will tell you everything about my master. First, come in and have a seat."
      : "Apologies, Guest. My connection to the mansion's archives is briefly quiet. How else may I assist you today?",
    action: isMasterRequest ? "go_to_masterroom" : "none",
    animation: "idle",
    camera: isMasterRequest ? "move_camera_masterroom" : "move_camera_hall",
    lighting: "change_lighting_warm",
  };
};