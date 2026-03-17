import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(serverRoot, "..");

dotenv.config({
  path: path.resolve(repoRoot, ".env"),
});

function readEnv(name, fallback = "") {
  const value = process.env[name];
  if (typeof value === "string" && value.trim() !== "") {
    return value.trim();
  }

  return fallback;
}

export const SUPPORTED_PROTOCOL_VERSION = "2024-11-05";
export const WIX_API_BASE_URL = "https://www.wixapis.com";
export const WIX_CREATE_PROJECT_PATH = "/funnel/projects/v1/create";

export const config = {
  repoRoot,
  serverRoot,
  openAiApiKey: readEnv("OPENAI_API_KEY"),
  openAiModel: readEnv("OPENAI_MODEL", "gpt-5-mini"),
  systemPrompt: readEnv(
    "SYSTEM_PROMPT",
    [
      "You turn plain-language website prompts into structured Wix site creation plans.",
      "Stay precise about what the Wix Create Project API can really do.",
      "A Create Project call provisions a site shell from a template and app set.",
      "It does not author the final page design and copy on its own.",
    ].join(" "),
  ),
  wixBearerToken:
    readEnv("WIX_CREATE_PROJECT_BEARER_TOKEN") ||
    readEnv("WIX_BEARER_TOKEN") ||
    readEnv("WIX_ACCESS_TOKEN"),
  wixApiKey: readEnv("WIX_API_KEY"),
  wixAccountId: readEnv("WIX_ACCOUNT_ID"),
  wixSiteId: readEnv("WIX_SITE_ID"),
  wixProjectType: readEnv("WIX_PROJECT_TYPE", "WIX"),
  protocolVersion: readEnv("MCP_PROTOCOL_VERSION", SUPPORTED_PROTOCOL_VERSION),
  serverName: readEnv("MCP_SERVER_NAME", "wix-mcp"),
  serverVersion: readEnv("MCP_SERVER_VERSION", "0.1.0"),
};

export function getStartupWarnings() {
  const warnings = [];

  if (!config.openAiApiKey) {
    warnings.push(
      "OPENAI_API_KEY is not configured. Prompt planning will fall back to heuristics.",
    );
  }

  if (!config.wixBearerToken) {
    warnings.push(
      "WIX_CREATE_PROJECT_BEARER_TOKEN is not configured. Create Project calls will stay in planning-only mode.",
    );
  }

  if (!config.wixApiKey) {
    warnings.push(
      "WIX_API_KEY is not configured. Generic admin API calls with an API key are unavailable.",
    );
  }

  return warnings;
}
