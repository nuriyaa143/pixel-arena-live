import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { values } = parseArgs({
  options: {
    host: { type: "string" },
    hostname: { type: "string", short: "H" },
    port: { type: "string", short: "p", default: "3000" },
    strictPort: { type: "boolean" },
  },
});
const server = spawn(process.execPath, [
  require.resolve("next/dist/bin/next"), "dev", "--hostname",
  values.host ?? values.hostname ?? "127.0.0.1", "--port", values.port,
], { stdio: "inherit" });

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
server.on("exit", (code, signal) => {
  if (signal) process.exit(0);
  process.exit(code ?? 1);
});
