import OpenAI from "openai";
import { config } from "../config.js";

const client = new OpenAI({
  apiKey: config.openAiApiKey,
});

function toInput(messages) {
  return messages.map((message) => ({
    role: message.role,
    content: [
      {
        type: "input_text",
        text: message.content,
      },
    ],
  }));
}

export async function createChatResponse({ messages, wixContext }) {
  const response = await client.responses.create({
    model: config.openAiModel,
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text: [
              config.systemPrompt,
              "You are assisting with a Wix-connected product workflow.",
              "Be strict about execution claims.",
              "If Wix connectivity is unavailable, give a precise implementation plan instead of pretending changes were applied.",
              "No public one-shot Wix website generation API is configured in this server.",
              `Current Wix context: ${JSON.stringify(wixContext)}`,
            ].join("\n\n"),
          },
        ],
      },
      ...toInput(messages),
    ],
  });

  return {
    id: response.id,
    outputText: response.output_text ?? "No response text returned.",
  };
}

