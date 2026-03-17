import { exchangeAppInstanceToken } from "./wix-oauth.js";

export async function verifyInstanceAccess(instanceId) {
  const token = await exchangeAppInstanceToken(instanceId);

  return {
    ok: true,
    expiresAt: new Date(token.expiresAt).toISOString(),
  };
}

export async function callWixApi({ instanceId, path, method = "GET", body }) {
  if (!path.startsWith("/")) {
    throw new Error("Wix API path must start with /");
  }

  const token = await exchangeAppInstanceToken(instanceId);

  const response = await fetch(`https://www.wixapis.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token.accessToken}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const reason =
      payload.message ||
      payload.details?.applicationError?.description ||
      `Wix API request failed with status ${response.status}`;
    throw new Error(reason);
  }

  return payload;
}

