import OpenAI from "openai";
import { config } from "../config.js";

let client = null;

function getClient() {
  if (!config.openAiApiKey) {
    return null;
  }

  if (!client) {
    client = new OpenAI({
      apiKey: config.openAiApiKey,
    });
  }

  return client;
}

function buildSchema(templateIds, appIds) {
  return {
    type: "object",
    additionalProperties: false,
    properties: {
      siteName: { type: "string" },
      businessType: {
        type: "string",
        enum: ["business", "ecommerce", "services", "portfolio", "other"],
      },
      industry: { type: "string" },
      preferredStyle: { type: "string" },
      targetAudience: { type: "string" },
      brandTone: {
        type: "array",
        items: { type: "string" },
        maxItems: 6,
      },
      goals: {
        type: "array",
        items: { type: "string" },
        maxItems: 6,
      },
      keyPages: {
        type: "array",
        items: { type: "string" },
        maxItems: 10,
      },
      featureTags: {
        type: "array",
        items: {
          type: "string",
          enum: [
            "bookings",
            "blog",
            "cms",
            "events",
            "forms",
            "hotels",
            "inbox",
            "loyalty",
            "pricing-plans",
            "restaurants",
            "stores",
          ],
        },
        maxItems: 8,
      },
      templateId: {
        type: "string",
        enum: templateIds,
      },
      appIds: {
        type: "array",
        items: {
          type: "string",
          enum: appIds,
        },
        maxItems: 10,
      },
      rationale: { type: "string" },
    },
    required: [
      "siteName",
      "businessType",
      "industry",
      "preferredStyle",
      "targetAudience",
      "brandTone",
      "goals",
      "keyPages",
      "featureTags",
      "templateId",
      "appIds",
      "rationale",
    ],
  };
}

export async function generateStructuredPlan({
  prompt,
  draftPlan,
  templateOptions,
  appOptions,
}) {
  const openAi = getClient();

  if (!openAi) {
    return null;
  }

  const response = await openAi.responses.parse({
    model: config.openAiModel,
    input: [
      {
        role: "system",
        content: [
          config.systemPrompt,
          "Choose templateId and appIds only from the provided catalogs.",
          "Prefer the heuristic draft when the prompt is ambiguous.",
          "Do not invent Wix APIs or claim that full site content will be written automatically.",
        ].join("\n\n"),
      },
      {
        role: "user",
        content: JSON.stringify({
          prompt,
          heuristicDraft: draftPlan,
          allowedTemplates: templateOptions.map((template) => ({
            id: template.id,
            label: template.label,
            category: template.category,
            style: template.style,
            keywords: template.keywords,
          })),
          allowedApps: appOptions.map((app) => ({
            id: app.id,
            label: app.label,
            group: app.group,
            keywords: app.keywords,
          })),
        }),
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "wix_site_plan",
        strict: true,
        schema: buildSchema(
          templateOptions.map((template) => template.id),
          appOptions.map((app) => app.id),
        ),
      },
    },
  });

  return response.output_parsed ?? null;
}
