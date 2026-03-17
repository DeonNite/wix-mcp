import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config({
  path: path.resolve(process.cwd(), "../../.env"),
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");

function readEnv(name, fallback = "") {
  const value = process.env[name];
  if (typeof value === "string" && value.trim() !== "") {
    return value.trim();
  }

  return fallback;
}

export const config = {
  repoRoot,
  port: Number.parseInt(readEnv("SERVER_PORT", "8787"), 10),
  clientOrigin: readEnv("CLIENT_ORIGIN", "http://localhost:5173"),
  openAiApiKey: readEnv("OPENAI_API_KEY"),
  openAiModel: readEnv("OPENAI_MODEL", "gpt-5-mini"),
  systemPrompt: readEnv(
    "SYSTEM_PROMPT",
    "You are a Wix app copilot. Distinguish clearly between planning and real site changes.",
  ),
  wixClientId: readEnv("WIX_CLIENT_ID"),
  wixClientSecret: readEnv("WIX_CLIENT_SECRET"),
  wixPublicAppUrl: readEnv("WIX_PUBLIC_APP_URL", "http://localhost:5173"),
  wixInstanceStoreFile: path.resolve(
    repoRoot,
    readEnv("WIX_INSTANCE_STORE_FILE", ".data/wix-instances.json"),
  ),
};

export function assertRequiredConfig() {
  const missing = [];

  if (!config.openAiApiKey) {
    missing.push("OPENAI_API_KEY");
  }

  if (!config.wixClientId) {
    missing.push("WIX_CLIENT_ID");
  }

  if (!config.wixClientSecret) {
    missing.push("WIX_CLIENT_SECRET");
  }

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}

