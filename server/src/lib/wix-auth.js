import { config } from "../config.js";
import { AuthError } from "./errors.js";
import { optionalString } from "./validation.js";

export function getAuthStatus() {
  return {
    createProject: {
      configured: Boolean(config.wixBearerToken),
      authMode: config.wixBearerToken ? "bearer-token" : "missing",
      note: "Wix Create Project requires a Wix app or Wix user bearer token.",
    },
    adminApi: {
      configured: Boolean(config.wixApiKey),
      authMode: config.wixApiKey ? "admin-api-key" : "missing",
      defaultAccountIdConfigured: Boolean(config.wixAccountId),
      defaultSiteIdConfigured: Boolean(config.wixSiteId),
      note: "Admin API key calls require the raw API key in Authorization plus wix-account-id or wix-site-id headers when the target API expects them.",
    },
    planner: {
      configured: Boolean(config.openAiApiKey),
      model: config.openAiApiKey ? config.openAiModel : null,
    },
  };
}

export function getBearerAuthHeaders() {
  if (!config.wixBearerToken) {
    throw new AuthError(
      "WIX_CREATE_PROJECT_BEARER_TOKEN is required for Create Project and bearer-token Wix API calls.",
    );
  }

  return {
    Authorization: `Bearer ${config.wixBearerToken}`,
  };
}

export function getAdminApiKeyHeaders({ accountId = "", siteId = "", scope = "auto" } = {}) {
  if (!config.wixApiKey) {
    throw new AuthError("WIX_API_KEY is required for admin-api-key Wix API calls.");
  }

  const resolvedScope = optionalString(scope, "auto").toLowerCase();
  const resolvedAccountId = optionalString(accountId) || config.wixAccountId;
  const resolvedSiteId = optionalString(siteId) || config.wixSiteId;

  const headers = {
    Authorization: config.wixApiKey,
  };

  if (resolvedScope === "account" || (resolvedScope === "auto" && resolvedAccountId)) {
    if (!resolvedAccountId) {
      throw new AuthError("wix-account-id is required for account-scoped admin API calls.");
    }

    headers["wix-account-id"] = resolvedAccountId;
  } else if (resolvedScope === "site" || (resolvedScope === "auto" && resolvedSiteId)) {
    if (!resolvedSiteId) {
      throw new AuthError("wix-site-id is required for site-scoped admin API calls.");
    }

    headers["wix-site-id"] = resolvedSiteId;
  }

  return headers;
}
