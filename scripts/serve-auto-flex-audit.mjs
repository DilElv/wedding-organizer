import { spawn } from "node:child_process";
import { createRequire } from "node:module";

// Separate build output so a production build and browser QA cannot corrupt one another.
const port = Number(process.env.AUDIT_PORT || 3000);
const require = createRequire(import.meta.url);
const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", "-H", "127.0.0.1", "-p", String(port)], { stdio: "inherit", env: { ...process.env, NEXT_BUILD_DIR: ".next-auto-flex-audit" } });
child.on("exit", code => process.exit(code ?? 1));
