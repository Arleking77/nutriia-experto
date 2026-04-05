export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const API_KEY = process.env.GEMINI_API_KEY;
  if (!API_KEY) {
    return res.status(500).json({ error: "API key not configured" });
  }

  try {
    const { messages, system } = req.body;

    // Convertir mensajes al formato Gemini
    const contents = [];
    for (const msg of messages) {
      const role = msg.role === "assistant" ? "model" : "user";
      if (Array.isArray(msg.content)) {
        const parts = msg.content.map((part) => {
          if (part.type === "text") return { text: part.text };
          if (part.type === "image") {
            return { inlineData: { mimeType: part.source.media_type, data: part.source.data } };
          }
          return { text: JSON.stringify(part) };
        });
        contents.push({ role, parts });
      } else {
        contents.push({ role, parts: [{ text: msg.content }] });
      }
    }

    const body = {
      contents,
      generationConfig: { maxOutputTokens: req.body.max_tokens || 4000, temperature: 1.0 },
    };

    if (system) {
      body.systemInstruction = { parts: [{ text: system }] };
    }

    const model = "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    // Convertir respuesta Gemini -> formato compatible con frontend
    if (data.candidates && data.candidates[0]) {
      const text = data.candidates[0].content.parts.map((p) => p.text || "").join("");
      return res.status(200).json({ content: [{ type: "text", text }] });
    }

    if (data.error) {
      return res.status(400).json({ content: [{ type: "text", text: "Error: " + data.error.message }] });
    }

    return res.status(200).json({ content: [{ type: "text", text: "No pude generar una respuesta. Intenta de nuevo." }] });
  } catch (error) {
    return res.status(500).json({ content: [{ type: "text", text: "Error de conexión. Intenta de nuevo." }] });
  }
}
