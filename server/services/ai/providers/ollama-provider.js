const ollamaProvider = async ({ messages, format }) => {
  try {
    const response = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "qwen2.5:1.5b",
        messages,
        stream: false,
        ...(format ? { format } : {}),
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API Error: ${response.status}`);
    }

    const data = await response.json();

    return data.message.content;
  } catch (error) {
    console.error("Ollama Provider Error:", error);
    throw error;
  }
};

module.exports = ollamaProvider;
