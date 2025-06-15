
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function getAiRecommendation(prompt: string, apiKey: string) {
    // Log request to OpenRouter
    console.log("Calling OpenRouter API with prompt length:", prompt.length);

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'mistralai/mistral-7b-instruct',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 800, // ← Cambiado de 450 a 800
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("OpenRouter API Error:", {
        status: response.status,
        body: errorBody
      });
      throw new Error(`La solicitud a OpenRouter falló con status ${response.status}: ${errorBody}`);
    }

    const aiResponse = await response.json();
    console.log("OpenRouter API response:", {
      status: response.status,
      structure: aiResponse,
    });

    if (!aiResponse.choices || !aiResponse.choices[0] || !aiResponse.choices[0].message) {
      console.error("Invalid AI response structure", aiResponse);
      throw new Error("La respuesta de la IA tiene una estructura inválida");
    }

    const content = aiResponse.choices[0].message.content;
    console.log("Raw AI response content:", content);

    if (!content || typeof content !== 'string') {
      console.error("AI response content is empty or invalid:", content);
      throw new Error("La respuesta de la IA está vacía o es inválida");
    }

    return content;
}

