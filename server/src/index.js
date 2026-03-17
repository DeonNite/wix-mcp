import cors from "cors";
import express from "express";
import { assertRequiredConfig, config } from "./config.js";
import { createChatResponse } from "./lib/openai-chat.js";
import { listInstances, upsertInstance } from "./lib/wix-instance-store.js";
import { verifyInstanceAccess } from "./lib/wix-api.js";

assertRequiredConfig();

const app = express();

app.use(
  cors({
    origin: config.clientOrigin,
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (_req, res) => {
  const instances = await listInstances();

  res.json({
    ok: true,
    model: config.openAiModel,
    wixApiKeyIgnored: true,
    storedInstances: instances.length,
  });
});

app.get("/api/wix/instances", async (_req, res) => {
  const instances = await listInstances();
  res.json({ instances });
});

app.post("/api/wix/instances", async (req, res) => {
  const instanceId = String(req.body.instanceId ?? "").trim();
  const label = String(req.body.label ?? "").trim();
  const siteId = String(req.body.siteId ?? "").trim();

  if (!instanceId) {
    return res.status(400).json({ error: "instanceId is required" });
  }

  const instance = await upsertInstance({
    instanceId,
    label: label || "Manual attachment",
    siteId,
    source: "manual",
  });

  return res.status(201).json({ instance });
});

app.post("/api/wix/instances/:instanceId/verify", async (req, res) => {
  const instanceId = String(req.params.instanceId ?? "").trim();

  try {
    const verification = await verifyInstanceAccess(instanceId);
    const instance = await upsertInstance({
      instanceId,
      source: "verification",
      connected: true,
      lastVerifiedAt: new Date().toISOString(),
      lastError: null,
    });

    return res.json({
      ok: true,
      verification,
      instance,
    });
  } catch (error) {
    const instance = await upsertInstance({
      instanceId,
      source: "verification",
      connected: false,
      lastVerifiedAt: new Date().toISOString(),
      lastError: error.message,
    });

    return res.status(400).json({
      ok: false,
      error: error.message,
      instance,
    });
  }
});

app.post("/api/wix/webhooks/app-instance-installed", async (req, res) => {
  const instanceId = String(
    req.body.instanceId ??
      req.body.instance_id ??
      req.body.data?.instanceId ??
      req.body.data?.instance_id ??
      "",
  ).trim();
  const siteId = String(req.body.siteId ?? req.body.data?.siteId ?? "").trim();
  const label = String(req.body.siteName ?? req.body.data?.siteName ?? "").trim();

  if (!instanceId) {
    return res.status(400).json({
      error: "No instanceId was found in the webhook payload.",
    });
  }

  const instance = await upsertInstance({
    instanceId,
    siteId,
    label: label || "Wix install webhook",
    source: "app-instance-installed",
  });

  return res.status(202).json({
    ok: true,
    instance,
  });
});

app.post("/api/chat", async (req, res) => {
  const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
  const instanceId = String(req.body.instanceId ?? "").trim();

  if (messages.length === 0) {
    return res.status(400).json({ error: "messages are required" });
  }

  const safeMessages = messages
    .filter((message) => typeof message?.content === "string")
    .map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: message.content.trim(),
    }))
    .filter((message) => message.content.length > 0);

  if (safeMessages.length === 0) {
    return res.status(400).json({ error: "messages must contain text" });
  }

  let wixContext = {
    connected: false,
    instanceId: instanceId || null,
    capability: "planning-only",
    notes: [
      "This scaffold verifies Wix app-instance OAuth.",
      "Concrete site write operations must be implemented explicitly on the backend.",
    ],
  };

  if (instanceId) {
    try {
      const verification = await verifyInstanceAccess(instanceId);
      wixContext = {
        ...wixContext,
        connected: true,
        capability: "verified-app-oauth",
        verification,
      };
    } catch (error) {
      wixContext = {
        ...wixContext,
        error: error.message,
      };
    }
  }

  try {
    const completion = await createChatResponse({
      messages: safeMessages,
      wixContext,
    });

    return res.json({
      reply: completion.outputText,
      wixContext,
      responseId: completion.id,
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
});

app.use((error, _req, res, _next) => {
  res.status(500).json({
    error: error.message || "Internal server error",
  });
});

app.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
