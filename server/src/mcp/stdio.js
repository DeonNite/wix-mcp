import { TOOL_DEFINITIONS, handleToolCall } from "./tools.js";

const JSON_RPC_VERSION = "2.0";

function encodeMessage(payload) {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  return Buffer.concat([
    Buffer.from(`Content-Length: ${body.length}\r\n\r\n`, "utf8"),
    body,
  ]);
}

function createJsonRpcError(id, code, message, data = undefined) {
  return {
    jsonrpc: JSON_RPC_VERSION,
    id: id ?? null,
    error: {
      code,
      message,
      ...(data === undefined ? {} : { data }),
    },
  };
}

function createJsonRpcResult(id, result) {
  return {
    jsonrpc: JSON_RPC_VERSION,
    id,
    result,
  };
}

async function handleRequest(message, context) {
  const { id, method, params } = message;

  if (method === "initialize") {
    return createJsonRpcResult(id, {
      protocolVersion: context.protocolVersion,
      capabilities: {
        tools: {},
      },
      serverInfo: context.serverInfo,
    });
  }

  if (method === "ping") {
    return createJsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return createJsonRpcResult(id, {
      tools: TOOL_DEFINITIONS,
    });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments ?? {};
    return createJsonRpcResult(id, await handleToolCall(name, args));
  }

  if (method === "resources/list") {
    return createJsonRpcResult(id, {
      resources: [],
    });
  }

  if (method === "prompts/list") {
    return createJsonRpcResult(id, {
      prompts: [],
    });
  }

  return createJsonRpcError(id, -32601, `Method not found: ${method}`);
}

export function createStdioTransport({ protocolVersion, serverInfo }) {
  let buffer = Buffer.alloc(0);

  async function onMessage(message) {
    if (typeof message?.method !== "string") {
      return;
    }

    if (message.id === undefined) {
      return;
    }

    const response = await handleRequest(message, {
      protocolVersion,
      serverInfo,
    });

    process.stdout.write(encodeMessage(response));
  }

  function processBuffer() {
    while (true) {
      const headerEndIndex = buffer.indexOf("\r\n\r\n");
      if (headerEndIndex === -1) {
        return;
      }

      const rawHeaders = buffer.subarray(0, headerEndIndex).toString("utf8");
      const contentLengthMatch = rawHeaders.match(/Content-Length:\s*(\d+)/i);

      if (!contentLengthMatch) {
        process.stdout.write(encodeMessage(createJsonRpcError(null, -32700, "Missing Content-Length header.")));
        buffer = Buffer.alloc(0);
        return;
      }

      const contentLength = Number.parseInt(contentLengthMatch[1], 10);
      const messageEndIndex = headerEndIndex + 4 + contentLength;

      if (buffer.length < messageEndIndex) {
        return;
      }

      const rawBody = buffer.subarray(headerEndIndex + 4, messageEndIndex).toString("utf8");
      buffer = buffer.subarray(messageEndIndex);

      try {
        const message = JSON.parse(rawBody);
        void onMessage(message).catch((error) => {
          process.stdout.write(
            encodeMessage(createJsonRpcError(message?.id ?? null, -32603, error.message)),
          );
        });
      } catch (error) {
        process.stdout.write(
          encodeMessage(createJsonRpcError(null, -32700, error.message || "Invalid JSON payload.")),
        );
      }
    }
  }

  return {
    async start() {
      process.stdin.on("data", (chunk) => {
        buffer = Buffer.concat([buffer, chunk]);
        processBuffer();
      });

      process.stdin.resume();
    },
  };
}
