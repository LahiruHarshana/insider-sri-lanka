/**
 * Viewport smoke check against a running local server.
 * Does not log in and does not submit personal data.
 */
import { spawn } from "node:child_process";

const base = process.argv[2] ?? "http://localhost:3000";
const chrome =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const pages = ["/", "/courses", "/about", "/contact", "/apply", "/admin/login"];
const widths = [375, 393, 768, 1024, 1440, 1920];

class Cdp {
  constructor(url) {
    this.url = url;
    this.socket = null;
    this.nextId = 1;
    this.pending = new Map();
    this.waiters = [];
    this.onMessage = () => {};
  }

  open() {
    this.socket = new WebSocket(this.url);
    return new Promise((resolve, reject) => {
      this.socket.addEventListener("open", () => resolve());
      this.socket.addEventListener("error", () => reject(new Error("DevTools socket failed.")));
      this.socket.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data));
        if (message.id && this.pending.has(message.id)) {
          const waiter = this.pending.get(message.id);
          this.pending.delete(message.id);
          if (message.error) waiter.reject(new Error(message.error.message));
          else waiter.resolve(message.result);
        }
        if (message.method) {
          this.onMessage(message);
          this.waiters = this.waiters.filter((waiter) => {
            if (waiter.method !== message.method) return true;
            waiter.resolve();
            return false;
          });
        }
      });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  waitForEvent(method, timeoutMs) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${method}`)), timeoutMs);
      this.waiters.push({
        method,
        resolve: () => {
          clearTimeout(timer);
          resolve();
        },
      });
    });
  }
}

const proc = spawn(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=9223",
    `--user-data-dir=/tmp/insider-browser-smoke-${process.pid}`,
  ],
  { stdio: "ignore" }
);

try {
  const version = await waitForJson("http://127.0.0.1:9223/json/version");
  const browser = new Cdp(version.webSocketDebuggerUrl);
  await browser.open();
  const created = await browser.send("Target.createTarget", { url: "about:blank" });
  const targets = await fetch("http://127.0.0.1:9223/json/list").then((res) => res.json());
  const page = targets.find((item) => item.id === created.targetId);
  if (!page) throw new Error("Created tab was not listed.");
  const session = new Cdp(page.webSocketDebuggerUrl);
  await session.open();
  await session.send("Runtime.enable");
  await session.send("Page.enable");

  const failures = [];
  for (const width of widths) {
    await session.send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
    for (const path of pages) {
      const logs = [];
      session.onMessage = (message) => {
        if (message.method === "Runtime.exceptionThrown") {
          logs.push(message.params?.exceptionDetails?.text || "exception");
        }
        if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") {
          const text = (message.params.args || [])
            .map((arg) => arg.value || arg.description || "")
            .join(" ");
          logs.push(text || "console.error");
        }
      };
      await session.send("Page.navigate", { url: `${base}${path}` });
      await session.waitForEvent("Page.loadEventFired", 20000);
      await new Promise((resolve) => setTimeout(resolve, 500));
      const result = await session.send("Runtime.evaluate", {
        expression: `({
          title: document.title,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          text: (document.body && document.body.innerText || "").slice(0, 180)
        })`,
        returnByValue: true,
      });
      const value = result.result.value;
      const problem = value.overflow || logs.length > 0;
      if (problem) failures.push(`${width} ${path}`);
      console.log(
        `${problem ? "FAIL" : "PASS"}  ${String(width).padEnd(4)} ${path.padEnd(14)} overflow=${value.overflow} logs=${logs.join(" | ") || "none"}`
      );
    }
  }
  await session.send("Emulation.clearDeviceMetricsOverride");
  console.log(failures.length === 0 ? "SMOKE PASS" : `SMOKE FAIL ${failures.length}`);
  process.exitCode = failures.length === 0 ? 0 : 1;
} catch (err) {
  console.error(err instanceof Error ? err.message : "Browser smoke failed.");
  process.exitCode = 1;
} finally {
  proc.kill("SIGTERM");
}

async function waitForJson(url) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {
      // Chrome is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error("Chrome DevTools endpoint did not start.");
}
