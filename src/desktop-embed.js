const { spawn } = require("child_process");
const path = require("path");

const scriptPath = path.join(__dirname, "desktop-embed.ps1");

function runDesktopEmbed(action, hwndBuffer, bounds = null) {
  if (process.platform !== "win32") {
    return Promise.resolve({ ok: false, message: "Desktop embedding is only available on Windows." });
  }

  const hwnd = nativeHandleToNumber(hwndBuffer);
  if (!hwnd) {
    return Promise.resolve({ ok: false, message: "Could not read the Electron window handle." });
  }

  return new Promise((resolve) => {
    const args = [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      scriptPath,
      "-Action",
      action,
      "-Hwnd",
      String(hwnd)
    ];

    if (bounds) {
      args.push(
        "-X",
        String(bounds.x),
        "-Y",
        String(bounds.y),
        "-Width",
        String(bounds.width),
        "-Height",
        String(bounds.height)
      );
    }

    const child = spawn(
      "powershell.exe",
      args,
      {
        windowsHide: true
      }
    );

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      resolve({ ok: false, message: error.message });
    });

    const timeout = setTimeout(() => {
      child.kill();
      resolve({ ok: false, message: "Desktop helper timed out." });
    }, 5000);

    child.on("close", (code) => {
      clearTimeout(timeout);
      if (code === 0) {
        resolve({ ok: true, message: stdout.trim() });
      } else {
        resolve({ ok: false, message: stderr.trim() || stdout.trim() || `PowerShell exited with ${code}.` });
      }
    });
  });
}

function nativeHandleToNumber(buffer) {
  if (!Buffer.isBuffer(buffer)) return 0;
  if (buffer.length >= 8) return Number(buffer.readBigUInt64LE(0));
  if (buffer.length >= 4) return buffer.readUInt32LE(0);
  return 0;
}

module.exports = {
  attachToDesktop: (hwndBuffer, bounds) => runDesktopEmbed("Attach", hwndBuffer, bounds),
  detachFromDesktop: (hwndBuffer) => runDesktopEmbed("Detach", hwndBuffer)
};
