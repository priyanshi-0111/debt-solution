import { spawn } from "node:child_process";

const children = [];
function stop() {
  for (const child of children) child.kill();
}
for (const [cwd, file] of [
  ["server", "server.js"],
  ["client", "preview.js"],
]) {
  const child = spawn(process.execPath, ["--env-file-if-exists=.env", file], {
    cwd,
    stdio: "inherit",
  });
  children.push(child);
  child.once("exit", (code) => {
    if (code) process.exitCode = code;
    stop();
  });
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
