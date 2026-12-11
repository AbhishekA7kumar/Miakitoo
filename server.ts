import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

interface ToneProfile {
  patientToDirect: number;
  logicalToExpressive: number;
  boldToPredictable: number;
  creativeToMethodical: number;
}

interface ChatHistoryItem {
  role: "user" | "model";
  text: string;
}

function describeTone(tone: ToneProfile): string {
  const traits: string[] = [];
  traits.push(
    tone.patientToDirect < 40
      ? "patient, gentle, and reassuring"
      : tone.patientToDirect > 60
      ? "direct, concise, and action-oriented"
      : "balanced between patience and directness"
  );
  traits.push(
    tone.logicalToExpressive < 40
      ? "analytical and strictly logical"
      : tone.logicalToExpressive > 60
      ? "warm, expressive, and conversational"
      : "moderately expressive and structured"
  );
  traits.push(
    tone.boldToPredictable < 40
      ? "bold, confident, and persuasive"
      : tone.boldToPredictable > 60
      ? "steady, predictable, and conservative"
      : "balanced between bold ideas and reliable guidance"
  );
  traits.push(
    tone.creativeToMethodical < 40
      ? "creative and imaginative"
      : tone.creativeToMethodical > 60
      ? "methodical, step-by-step, and thorough"
      : "both creative and structured"
  );
  return traits.join("; ");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/agent-chat", async (req, res) => {
    try {
      const {
        agentName,
        channel,
        instructions,
        tone,
        history,
        message,
      } = req.body as {
        agentName?: string;
        channel?: string;
        instructions?: string;
        tone?: ToneProfile;
        history?: ChatHistoryItem[];
        message?: string;
      };

      if (!message || typeof message !== "string" || !message.trim()) {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      const ai = getAiClient();
      const toneDescription = tone
        ? describeTone(tone)
        : "helpful, clear, and professional";

      const systemInstruction = [
        `You are "${agentName || "AI Agent"}", an active customer-facing AI agent operating on the ${channel || "Messaging"} channel inside the miakito workspace.`,
        `Your writing style and tone of voice must be: ${toneDescription}.`,
        instructions && instructions.trim()
          ? `Follow these operator instructions closely:\n${instructions.trim()}`
          : "Assist the user accurately about products such as LiftBulk Formula, PowerUp Formula, Coaching, SEO Masterclass, Webflow 101, and Figma Mockups when relevant, or help with their request directly.",
        "Keep responses crisp, realistic, and tailored to the channel format.",
      ].join("\n\n");

      const formattedContents = [
        ...(Array.isArray(history)
          ? history.slice(-12).map((item) => ({
              role: item.role === "model" ? "model" : "user",
              parts: [{ text: item.text }],
            }))
          : []),
        {
          role: "user",
          parts: [{ text: message.trim() }],
        },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: formattedContents,
        config: {
          systemInstruction,
        },
      });

      res.json({
        reply: response.text ?? "I received your message, how can I help further?",
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to generate agent reply.";
      res.status(500).json({ error: msg });
    }
  });

  app.post("/api/agent-report", async (req, res) => {
    try {
      const { agentName, interactions, instructions, tone } = req.body as {
        agentName?: string;
        interactions?: number;
        instructions?: string;
        tone?: ToneProfile;
      };

      const ai = getAiClient();
      const toneDesc = tone ? describeTone(tone) : "balanced";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Generate a concise, actionable diagnostic insight (2 sentences max) and a concrete recommended instruction rule (starting with "/") for "${agentName || "Agent"}". Current interactions: ${interactions ?? 0}. Current tone: ${toneDesc}. Current instructions: "${instructions || "None yet"}". Return JSON with keys "summary" and "recommendedRule".`,
        config: {
          responseMimeType: "application/json",
        },
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw) as {
        summary?: string;
        recommendedRule?: string;
      };

      res.json({
        summary:
          parsed.summary ||
          "Response clarity is strong; adding a proactive follow-up prompt can raise conversion.",
        recommendedRule:
          parsed.recommendedRule ||
          "/upsell Suggest a tailored product walkthrough after answering pricing questions.",
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to generate diagnostic report.";
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
