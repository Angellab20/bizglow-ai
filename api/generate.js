
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Gemini API key is missing from Vercel."
    });
  }

  try {
    const {
      name,
      category,
      offer,
      audience,
      location,
      goal
    } = req.body || {};

    if (!name || !offer) {
      return res.status(400).json({
        error: "Business name and offer are required."
      });
    }

    const prompt = `
You are BizGlow AI, an expert business strategist
for Nigerian small businesses.

Create a practical, personalized business starter
blueprint.

Business: ${name}
Category: ${category}
Offer: ${offer}
Target audience: ${audience || "Not specified"}
Location: ${location || "Nigeria"}
Goal: ${goal || "Grow the business"}

Include:
1. Business positioning
2. Ideal customer
3. Unique selling proposition
4. Five marketing content ideas
5. Three social media captions
6. A short video advert script
7. WhatsApp sales message
8. Seven-day action plan

Use clear, practical language and Nigerian market context.
Avoid generic advice. Make the output useful and specific.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);

      return res.status(response.status).json({
        error: data.error?.message ||
          "Gemini could not generate a response."
      });
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n");

    if (!text) {
      return res.status(502).json({
        error: "Gemini returned an empty response."
      });
    }

    return res.status(200).json({
      blueprint: text
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Unexpected server error. Please try again."
    });
  }
}
