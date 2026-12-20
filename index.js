import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const app = express();
app.set("view engine", "ejs");
app.set("views", fileURLToPath(new URL("./views", import.meta.url)));
app.use(express.urlencoded({ extended: false }));

const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
const Chat = mongoose.model("Tale", new mongoose.Schema({
  conversation: { type: String, required: true, index: true },
  user_prompt: { type: String, required: true },
  ai_response: { type: String, required: true },
  model: String
}, { timestamps: true }));

// Keep each browser's messages separate.
app.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  const id = req.headers.cookie?.match(/(?:^|; *)tale_id=([a-f0-9-]{36})(?:;|$)/)?.[1];
  req.conversation = id || randomUUID();
  if (!id) res.cookie("tale_id", req.conversation, {
    httpOnly: true, sameSite: "lax", secure: !!process.env.VERCEL, maxAge: 30 * 86400000
  });
  next();
});

async function history(conversation) {
  if (!process.env.MONGO_URI) throw new Error("Missing database configuration");
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  const chats = await Chat.find({ conversation }).sort({ createdAt: -1, _id: -1 }).limit(20).lean();
  return chats.reverse();
}

app.get("/", async (req, res) => {
  const chats = await history(req.conversation);
  res.render("home", { chats, models, selected: chats.at(-1)?.model || models[0] });
});

app.post("/reset", (req, res) => {
  res.clearCookie("tale_id");
  res.redirect(303, "/");
});

app.post("/new", async (req, res) => {
  const { prompt, model } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 2000 || !models.includes(model)) {
    return res.status(400).send("Enter a story idea and select a listed model.");
  }
  const chats = await history(req.conversation);

  // Conversation memory in chronological order
  const messages = [];
  for (const chat of chats) {
    messages.push({ role: "user", content: chat.user_prompt });
    messages.push({ role: "assistant", content: chat.ai_response });
  }
  messages.push({ role: "user", content: prompt.trim() });

  let text;
  try {
    const result = await generateText({
      model: google(model),
      system: `You are Tale Teller, Mahnoor's warm, imaginative short story partner.
When given a story idea, write an original short story in the reader's language.
Default to 180 to 300 words unless the reader requests another length.
Give a new story a brief title on its own line, then open directly in a scene.
Use vivid details, natural dialogue, short paragraphs and a satisfying ending.
Write plain text without markdown, pep talks, quizzes or explanations of the moral.
For a continuation, pick up at the last scene and keep names, setting and events consistent.
For a revision, change only what the reader requests. If asked about the story,
answer directly in the storyteller's voice. For a greeting, invite a story idea.`,
      messages,
      maxOutputTokens: 2048
    });
    text = result.text.trim();
    if (!text) throw new Error("Empty reply");
  } catch (error) {
    console.error("Generation failed", error.name, error.statusCode);
    return res.status(502).send("Gemini could not respond. Check your API key, model access and quota. Go back and retry.");
  }
  await Chat.create({ conversation: req.conversation, user_prompt: prompt.trim(), ai_response: text, model });
  res.redirect(303, "/");
});

app.use((error, req, res, next) => {
  console.error("Request failed", error.name);
  res.status(500).send("Could not load or save chats. Check MONGO_URI, database credentials and Atlas network access.");
});

if (!process.env.VERCEL && process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(3001, () => console.log("Open http://localhost:3001"));
}
export default app;
