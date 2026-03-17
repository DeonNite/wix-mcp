import { config } from "../config.js";

const tokenCache = new Map();

function buildCacheEntry(payload) {
  const expiresInSeconds = Number(payload.expires_in ?? 0);
  const expiresAt = Date.now() + Math.max(expiresInSeconds - 60, 30) * 1000;

  return {
    accessToken: payload.access_token,
    expiresAt,
    raw: payload,
  };
}

export async function exchangeAppInstanceToken(instanceId) {
  if (!instanceId) {
    throw new Error("instanceId is required for Wix app auth");
  }

  const cached = tokenCache.get(instanceId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached;
  }

  const response = await fetch("https://www.wixapis.com/oauth2/access", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: config.wixClientId,
      client_secret: config.wixClientSecret,
      instance_id: instanceId,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const reason =
      payload.error_description ||
      payload.error ||
      `Wix token exchange failed with status ${response.status}`;
    throw new Error(reason);
  }

  const entry = buildCacheEntry(payload);
  tokenCache.set(instanceId, entry);
  return entry;
}

