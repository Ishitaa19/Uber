

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const MODEL =
  process.env.EXPO_PUBLIC_GEMINI_MODEL || "gemini-2.5-flash";


export const isGeminiConfigured = () =>
  Boolean(API_KEY) && API_KEY !== "PASTE_YOUR_GEMINI_API_KEY_HERE";

const ENDPOINT = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;


export const askGemini = async (
  message,
  history = [],
  systemPrompt = ""
) => {
  if (!isGeminiConfigured()) {
    throw new Error(
      "Gemini API key missing. Add EXPO_PUBLIC_GEMINI_API_KEY to your .env file."
    );
  }

  const contents = [
    ...history.map((turn) => ({
      role: turn.role === "model" ? "model" : "user",
      parts: [{ text: turn.text }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const body = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 800,
    },
  };

  if (systemPrompt) {
    body.systemInstruction = {
      parts: [{ text: systemPrompt }],
    };
  }

  let response;
  try {
    response = await fetch(ENDPOINT(MODEL), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (networkError) {
    throw new Error(
      "Couldn't reach Gemini. Check your internet connection."
    );
  }

  const data = await response.json();

  if (!response.ok) {
    const detail =
      data?.error?.message || `Request failed (${response.status}).`;
    throw new Error(detail);
  }

  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text)
      .filter(Boolean)
      .join("\n") || "";

  if (!text) {
    throw new Error("Gemini returned an empty response. Try again.");
  }

  return text.trim();
};
