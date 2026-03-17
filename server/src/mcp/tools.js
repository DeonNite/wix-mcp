import { InputError, normalizeError } from "../lib/errors.js";
import { listApps, listTemplates } from "../lib/wix-catalog.js";
import { callWixApi, validateDirectApiCallInput } from "../lib/wix-api.js";
import { getAuthStatus } from "../lib/wix-auth.js";
import {
  createProjectFromPlan,
  createSiteFromPrompt,
  planSiteFromPrompt,
} from "../lib/wix-site-service.js";
import { normalizeLimit, optionalBoolean } from "../lib/validation.js";

const EMPTY_SCHEMA = {
  type: "object",
  properties: {},
  additionalProperties: false,
};

function stringifyPayload(payload) {
  return JSON.stringify(payload, null, 2);
}

function createToolResult(payload, { isError = false } = {}) {
  return {
    ...(typeof payload === "object" && payload !== null ? { structuredContent: payload } : {}),
    content: [
      {
        type: "text",
        text: typeof payload === "string" ? payload : stringifyPayload(payload),
      },
    ],
    ...(isError ? { isError: true } : {}),
  };
}

function createToolError(error) {
  const normalized = normalizeError(error);
  return createToolResult(
    {
      error: normalized.message,
      ...(normalized.details ? { details: normalized.details } : {}),
      ...(normalized.status ? { status: normalized.status } : {}),
      ...(normalized.payload ? { payload: normalized.payload } : {}),
    },
    { isError: true },
  );
}

export const TOOL_DEFINITIONS = [
  {
    name: "wix_auth_status",
    description:
      "Inspect which Wix auth modes are configured and whether this server can plan sites, call admin APIs, and create projects.",
    inputSchema: EMPTY_SCHEMA,
  },
  {
    name: "wix_list_templates",
    description:
      "List curated official Wix site templates that can be used with the Create Project API.",
    inputSchema: {
      type: "object",
      properties: {
        businessType: { type: "string" },
        preferredStyle: { type: "string" },
        prompt: { type: "string" },
        limit: { type: "number" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "wix_list_apps",
    description:
      "List first-party Wix apps that can be preinstalled into a newly created project.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string" },
        needs: {
          type: "array",
          items: { type: "string" },
        },
        limit: { type: "number" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "wix_plan_site",
    description:
      "Turn a natural-language prompt into a structured Wix site creation plan with a recommended template, apps, pages, and Create Project payload.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string" },
        siteName: { type: "string" },
        preferredStyle: { type: "string" },
        templateId: { type: "string" },
        appIds: {
          type: "array",
          items: { type: "string" },
        },
      },
      required: ["prompt"],
      additionalProperties: false,
    },
  },
  {
    name: "wix_call_api",
    description:
      "Call a Wix REST API directly with either an admin API key or a bearer token. Mutating requests require confirmWrite=true.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
        method: {
          type: "string",
          enum: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        },
        authMode: {
          type: "string",
          enum: ["auto", "admin-api-key", "bearer-token"],
        },
        scope: {
          type: "string",
          enum: ["auto", "account", "site"],
        },
        accountId: { type: "string" },
        siteId: { type: "string" },
        body: {
          type: "object",
          additionalProperties: true,
        },
        confirmWrite: { type: "boolean" },
      },
      required: ["path"],
      additionalProperties: false,
    },
  },
  {
    name: "wix_create_project",
    description:
      "Create a Wix project from an official template ID and optional app IDs. This stays in dry-run mode unless confirmCreate=true and dryRun=false.",
    inputSchema: {
      type: "object",
      properties: {
        templateId: { type: "string" },
        appIds: {
          type: "array",
          items: { type: "string" },
        },
        projectType: { type: "string" },
        dryRun: { type: "boolean" },
        confirmCreate: { type: "boolean" },
      },
      required: ["templateId"],
      additionalProperties: false,
    },
  },
  {
    name: "wix_create_site_from_prompt",
    description:
      "Plan a site from a prompt and optionally create the Wix project. This stays in dry-run mode unless confirmCreate=true and dryRun=false.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string" },
        siteName: { type: "string" },
        preferredStyle: { type: "string" },
        templateId: { type: "string" },
        appIds: {
          type: "array",
          items: { type: "string" },
        },
        dryRun: { type: "boolean" },
        confirmCreate: { type: "boolean" },
      },
      required: ["prompt"],
      additionalProperties: false,
    },
  },
];

async function handleDirectApiCall(args) {
  const input = validateDirectApiCallInput(args);

  if (input.method !== "GET" && !optionalBoolean(input.confirmWrite, false)) {
    throw new InputError("Mutating Wix API calls require confirmWrite=true.");
  }

  return callWixApi({
    path: input.path,
    method: input.method,
    authMode: input.authMode,
    scope: input.scope,
    accountId: input.accountId,
    siteId: input.siteId,
    body: input.body,
  });
}

export async function handleToolCall(name, args = {}) {
  try {
    if (name === "wix_auth_status") {
      return createToolResult(getAuthStatus());
    }

    if (name === "wix_list_templates") {
      return createToolResult({
        templates: listTemplates({
          businessType: args.businessType,
          preferredStyle: args.preferredStyle,
          prompt: args.prompt,
          limit: normalizeLimit(args.limit, 8, 20),
        }),
      });
    }

    if (name === "wix_list_apps") {
      return createToolResult({
        apps: listApps({
          prompt: args.prompt,
          needs: args.needs,
          limit: normalizeLimit(args.limit, 10, 20),
        }),
      });
    }

    if (name === "wix_plan_site") {
      return createToolResult(await planSiteFromPrompt(args));
    }

    if (name === "wix_call_api") {
      return createToolResult(await handleDirectApiCall(args));
    }

    if (name === "wix_create_project") {
      return createToolResult(await createProjectFromPlan(args));
    }

    if (name === "wix_create_site_from_prompt") {
      return createToolResult(await createSiteFromPrompt(args));
    }

    throw new InputError(`Unknown tool: ${name}`);
  } catch (error) {
    return createToolError(error);
  }
}
