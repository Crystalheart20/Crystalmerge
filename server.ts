import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Initialize Gemini client lazily
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

const asyncHandler = (fn: Function) => (req: express.Request, res: express.Response, next: express.NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Generate Executive Summary
app.post("/api/gemini/summarize", asyncHandler(async (req: express.Request, res: express.Response) => {
  const { files } = req.body;

  if (!files || !Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ error: "Missing or invalid file content for summarization" });
  }

  const ai = getGeminiClient();

  const formattedDocs = files
    .map((f, i) => `--- DOCUMENT ${i + 1}: ${f.name} (${f.type}) ---\n${f.text || "[No readable text content]"}`)
    .join("\n\n");

  const prompt = `You are a professional documentation synthesis assistant.
Your task is to analyze the following uploaded documents, aggregate their details, and write a cohesive, comprehensive Executive Summary.
This executive summary will serve as the introductory section of the merged/collated master PDF document.

Make the summary structured, formal, and informative. Use beautiful markdown with headers, bullet points, and key take-away sections.
Avoid using external assumptions; rely strictly on the provided document segments.

Here are the uploaded document segments:
${formattedDocs}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
    config: {
      systemInstruction: "You are a Document Collation Specialist. Create comprehensive, professional executive summaries from combined files.",
    }
  });

  res.json({ summary: response.text });
}));

// Suggest optimal document order
app.post("/api/gemini/suggest-order", asyncHandler(async (req: express.Request, res: express.Response) => {
  const { files } = req.body;
  if (!files || !Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ error: "Missing file list" });
  }

  const ai = getGeminiClient();

  const fileMetadata = files.map((f, i) => ({
    index: i,
    name: f.name,
    type: f.type,
    excerpt: (f.text || "").slice(0, 500)
  }));

  const prompt = `You are an expert document organization system.
Analyze the following documents and suggest the most logical sequence to merge/collate them.

Return a JSON array of the suggested order. Each item must look exactly like:
{
  "originalIndex": number,
  "name": "string",
  "sectionTitle": "string",
  "reason": "string"
}

Provide ONLY the valid parsed JSON array. Do not wrap in markdown or explain outside of the JSON block.

Documents list:
${JSON.stringify(fileMetadata, null, 2)}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      systemInstruction: "You suggest document collation order. Return strictly a raw JSON array matching the requested schema."
    }
  });

  const parsedResponse = JSON.parse(response.text?.trim() || "[]");
  res.json({ suggestions: parsedResponse });
}));

// Conversational document assistant
app.post("/api/gemini/chat", asyncHandler(async (req: express.Request, res: express.Response) => {
  const { messages, files } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Missing chat messages" });
  }

  const ai = getGeminiClient();

  const documentContext = files && Array.isArray(files) && files.length > 0
    ? files.map((f, idx) => `[DOCUMENT ${idx + 1}: ${f.name}]\n${f.text || ""}`).join("\n\n")
    : "No documents uploaded yet.";

  const systemInstruction = `You are CrystalMerge's intelligent document assistant.
The user has uploaded a set of documents to merge into a single PDF.
You have access to the extracted text content of these files. Help the user understand, filter, query, and refine their documents.
Answer questions accurately based on this knowledge. If an answer cannot be found in the text, clearly state that.

Document Knowledge Base:
${documentContext}`;

  const targetMessages = messages.map(m => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }]
  }));

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: targetMessages,
    config: { systemInstruction }
  });

  res.json({ reply: response.text });
}));

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Server error:", err);
  res.status(500).json({ error: err.message || "An unexpected error occurred" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CrystalMerge running at http://localhost:${PORT}`);
  });
}

startServer();
