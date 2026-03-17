import { WIX_API_BASE_URL, WIX_CREATE_PROJECT_PATH, config } from "../config.js";
import { AuthError, WixApiError } from "./errors.js";
import { getAdminApiKeyHeaders, getBearerAuthHeaders } from "./wix-auth.js";
import {
  expectNonEmptyString,
  normalizeMethod,
  optionalBoolean,
  optionalPlainObject,
  optionalString,
  optionalStringArray,
  uniqueStrings,
} from "./validation.js";

function resolveHeaders({ authMode = "auto", scope = "auto", accountId = "", siteId = "" } = {}) {
  const requestedMode = optionalString(authMode, "auto").toLowerCase();

  if (requestedMode === "admin-api-key") {
    return {
      authMode: "admin-api-key",
      headers: getAdminApiKeyHeaders({ accountId, siteId, scope }),
    };
  }

  if (requestedMode === "bearer-token") {
    return {
      authMode: "bearer-token",
      headers: getBearerAuthHeaders(),
    };
  }

  if (config.wixApiKey) {
    return {
      authMode: "admin-api-key",
      headers: getAdminApiKeyHeaders({ accountId, siteId, scope }),
    };
  }

  if (config.wixBearerToken) {
    return {
      authMode: "bearer-token",
      headers: getBearerAuthHeaders(),
    };
  }

  throw new AuthError(
    "No Wix credentials are configured. Set WIX_API_KEY for admin APIs or WIX_CREATE_PROJECT_BEARER_TOKEN for bearer-token APIs.",
  );
}

export async function callWixApi({
  path,
  method = "GET",
  body = null,
  authMode = "auto",
  scope = "auto",
  accountId = "",
  siteId = "",
}) {
  const normalizedPath = expectNonEmptyString(path, "path");
  const normalizedMethod = normalizeMethod(method);

  if (!normalizedPath.startsWith("/")) {
    throw new WixApiError("Wix API path must start with /", { status: 400 });
  }

  const { authMode: resolvedAuthMode, headers: authHeaders } = resolveHeaders({
    authMode,
    scope,
    accountId,
    siteId,
  });

  const response = await fetch(`${WIX_API_BASE_URL}${normalizedPath}`, {
    method: normalizedMethod,
    headers: {
      ...authHeaders,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new WixApiError(
      payload.message ||
        payload.details?.applicationError?.description ||
        payload.error_description ||
        `Wix API request failed with status ${response.status}`,
      {
        status: response.status,
        payload,
      },
    );
  }

  return {
    ok: true,
    authMode: resolvedAuthMode,
    data: payload,
  };
}

export function buildCreateProjectPayload({ templateId, appIds = [], projectType = config.wixProjectType }) {
  const normalizedTemplateId = expectNonEmptyString(templateId, "templateId");
  const normalizedAppIds = uniqueStrings(optionalStringArray(appIds));

  return {
    projectType: optionalString(projectType, config.wixProjectType) || "WIX",
    templateId: normalizedTemplateId,
    ...(normalizedAppIds.length > 0 ? { appIds: normalizedAppIds } : {}),
  };
}

export async function createProject({ templateId, appIds = [], projectType = config.wixProjectType }) {
  return callWixApi({
    path: WIX_CREATE_PROJECT_PATH,
    method: "POST",
    authMode: "bearer-token",
    body: buildCreateProjectPayload({
      templateId,
      appIds,
      projectType,
    }),
  });
}

export function validateDirectApiCallInput(input) {
  const method = normalizeMethod(input.method);
  const body = optionalPlainObject(input.body);

  return {
    path: expectNonEmptyString(input.path, "path"),
    method,
    authMode: optionalString(input.authMode, "auto"),
    scope: optionalString(input.scope, "auto"),
    accountId: optionalString(input.accountId),
    siteId: optionalString(input.siteId),
    confirmWrite: optionalBoolean(input.confirmWrite, false),
    body,
  };
}
