import { config, getStartupWarnings } from "./config.js";
import { createStdioTransport } from "./mcp/stdio.js";

function logStartupWarnings() {
  for (const warning of getStartupWarnings()) {
    console.error(`[warn] ${warning}`);
  }
}

async function main() {
  logStartupWarnings();

  const transport = createStdioTransport({
    protocolVersion: config.protocolVersion,
    serverInfo: {
      name: config.serverName,
      version: config.serverVersion,
    },
  });

  await transport.start();
}

main().catch((error) => {
  console.error("[fatal]", error);
  process.exitCode = 1;
});
