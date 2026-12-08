
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.UNCENSOREDLLM_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Missing API Key on server"
    });
  }

  try {
    const {
      model,
      messages,
      temperature = 0.9,
      max_tokens = 2048
    } = req.body || {};

    if (!model || !Array.isArray(messages)) {
      return res.status(400).json({
        error: "Missing model or messages"
      });
    }

    const response = await fetch(
      "https://api.uncensoredllm.ai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens
        })
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
}
