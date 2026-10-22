import fs from "node:fs";
import Module from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Stub unavailable native PTY module with CJS/ESM interop compatibility
const unavailablePty = {
  spawn() {
    throw new Error("Native PTYs are unavailable on QNX; use child_process.");
  },
};
unavailablePty.default = unavailablePty;
unavailablePty.__esModule = true;

const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "@lydell/node-pty" || request === "node-pty") {
    return unavailablePty;
  }
  return originalLoad.call(this, request, parent, isMain);
};

const cliPath = path.resolve(process.env.GEMINI_CLI_PATH);

if (!fs.existsSync(cliPath)) {
  console.error(`Error: Gemini CLI bundle not found at: ${cliPath}`);
  process.exit(1);
}

try {
  await import(pathToFileURL(cliPath).href);
} catch (error) {
  console.error(`Failed to load Gemini CLI from ${cliPath}`);
  console.error(error);
  process.exit(1);
}
