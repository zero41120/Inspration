import CDP from "chrome-remote-interface";
import ipaddr from "ipaddr.js";
import { lookup } from "node:dns/promises";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";

const root = resolve(import.meta.dir, "..");
const capturesDir = join(root, "captures");
const chromePath = "/usr/bin/google-chrome";
const maxTextCharacters = 100_000;
const navigationTimeoutMs = 30_000;
const settleMs = 6_000;

type CaptureManifest = {
  id: string;
  sourceUrl: string;
  finalUrl: string;
  capturedAt: string;
  title: string;
  description: string;
  textPath: string;
  screenshotStagePath: string;
  screenshotWidth: number;
  screenshotHeight: number;
};

function fail(message: string): never {
  throw new Error(message);
}

function parseUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return fail("Provide an absolute public HTTP(S) URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return fail("Only HTTP and HTTPS URLs are supported.");
  if (url.username || url.password) return fail("URLs containing credentials are not allowed.");
  return url;
}

function publicAddress(address: string): boolean {
  try {
    return ipaddr.parse(address).range() === "unicast";
  } catch {
    return false;
  }
}

async function assertPublicDestination(url: URL): Promise<void> {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) fail(`Blocked local destination: ${host}`);
  const addresses = await bounded(lookup(host, { all: true, verbatim: true }), 3000, "DNS lookup");
  if (!addresses.length || addresses.some(({ address }) => !publicAddress(address))) fail(`Blocked non-public destination: ${host}`);
}

function bounded<T>(operation: Promise<T>, milliseconds: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out.`)), milliseconds);
  });
  return Promise.race([operation, deadline]).finally(() => clearTimeout(timer));
}

function stableId(url: URL): string {
  const normalized = new URL(url);
  normalized.hash = "";
  normalized.hostname = normalized.hostname.toLowerCase();
  normalized.protocol = normalized.protocol.toLowerCase();
  normalized.port = normalized.port === "80" && normalized.protocol === "http:" || normalized.port === "443" && normalized.protocol === "https:" ? "" : normalized.port;
  const slug = `${normalized.hostname}${normalized.pathname}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "reference";
  const digest = new Bun.CryptoHasher("sha256").update(normalized.href).digest("hex").slice(0, 10);
  return `${slug}-${digest}`;
}

async function main(): Promise<void> {
  const input = process.argv[2];
  if (!input || process.argv.length > 4) fail("Usage: bun run capture <public-url> [capture-id]");
  const sourceUrl = parseUrl(input);
  await assertPublicDestination(sourceUrl);

  // Unique capture artifacts prevent concurrent imports from overwriting each other.
  const id = process.argv[3] ?? `${stableId(sourceUrl)}-${crypto.randomUUID().slice(0, 8)}`;
  if (!/^[a-z0-9-]{1,100}$/.test(id)) fail("Invalid capture ID.");
  const profile = await mkdtemp(join(tmpdir(), "inspiration-chrome-"));
  const chrome = spawn(chromePath, [
    "--headless=new", "--no-first-run", "--no-default-browser-check", "--disable-background-networking",
    "--disable-sync", "--disable-extensions", "--disable-features=Translate,BackForwardCache",
    "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--window-size=1440,1000", "about:blank",
  ], { stdio: "ignore" });
  let client: Awaited<ReturnType<typeof CDP>> | undefined;
  const timer = setTimeout(() => chrome.kill("SIGKILL"), 60_000);

  try {
    const endpoint = await waitForEndpoint(profile, chrome);
    client = await CDP({ port: endpoint.port });
    const { Page, Runtime, Network, Fetch, Emulation, Browser } = client;
    await Browser.setDownloadBehavior({ behavior: "deny" });
    await Network.setBypassServiceWorker({ bypass: true });
    await Promise.all([Page.enable(), Runtime.enable(), Network.enable(), Fetch.enable({ patterns: [{ urlPattern: "*", requestStage: "Request" }] })]);
    Fetch.requestPaused(({ requestId, request }) => {
      void (async () => {
        try {
          const target = parseUrl(request.url);
          await assertPublicDestination(target);
          await Fetch.continueRequest({ requestId });
        } catch {
          await Fetch.failRequest({ requestId, errorReason: "BlockedByClient" }).catch(() => undefined);
        }
      })();
    });
    await Emulation.setDeviceMetricsOverride({ width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    const loaded = Page.loadEventFired();
    const navigation = await Page.navigate({ url: sourceUrl.href });
    if (navigation.errorText) fail(`Navigation failed: ${navigation.errorText}`);
    await bounded(loaded, navigationTimeoutMs, "Page load");
    await Runtime.evaluate({ expression: "document.fonts.ready", awaitPromise: true, timeout: navigationTimeoutMs });
    await Bun.sleep(settleMs);
    const evaluation = await Runtime.evaluate({
      expression: `JSON.stringify({ title: document.title.slice(0, 500), description: (document.querySelector('meta[name="description"]')?.content ?? "").slice(0, 1000), text: (document.body?.innerText ?? "").slice(0, ${maxTextCharacters}), finalUrl: location.href })`,
      returnByValue: true,
    });
    if (!evaluation.result.value) fail("Chrome did not return rendered page metadata.");
    const page = JSON.parse(evaluation.result.value) as { title: string; description: string; text: string; finalUrl: string };
    const finalUrl = parseUrl(page.finalUrl);
    await assertPublicDestination(finalUrl);
    const image = await Page.captureScreenshot({ format: "png", captureBeyondViewport: false });
    const screenshotStagePath = join(capturesDir, `${id}.stage.png`);
    const textPath = join(capturesDir, `${id}.txt`);
    await mkdir(capturesDir, { recursive: true });
    await writeFile(screenshotStagePath, Buffer.from(image.data, "base64"));
    await writeFile(textPath, page.text);
    const manifest: CaptureManifest = {
      id, sourceUrl: sourceUrl.href, finalUrl: finalUrl.href, capturedAt: new Date().toISOString(),
      title: page.title, description: page.description, textPath, screenshotStagePath,
      screenshotWidth: 1440, screenshotHeight: 1000,
    };
    await writeFile(join(capturesDir, `${id}.manifest.json`), `${JSON.stringify(manifest, null, 2)}\n`);
    process.stdout.write(`${JSON.stringify({ ok: true, id, name: page.title || finalUrl.hostname, sourceUrl: sourceUrl.href, screenshot: `/screenshots/${id}.png`, manifestPath: `captures/${id}.manifest.json` })}\n`);
  } finally {
    clearTimeout(timer);
    await client?.close().catch(() => undefined);
    chrome.kill("SIGTERM");
    await new Promise<void>((resolveClose) => {
      if (chrome.exitCode !== null) return resolveClose();
      const closeTimer = setTimeout(() => { chrome.kill("SIGKILL"); resolveClose(); }, 3_000);
      chrome.once("exit", () => { clearTimeout(closeTimer); resolveClose(); });
    });
    await rm(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 150 });
  }
}

async function waitForEndpoint(profile: string, chrome: ReturnType<typeof spawn>): Promise<{ port: number }> {
  const file = join(profile, "DevToolsActivePort");
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline && chrome.exitCode === null) {
    try {
      const [port] = (await readFile(file, "utf8")).trim().split("\n");
      if (port) return { port: Number(port) };
    } catch { /* Chrome has not written its endpoint yet. */ }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 100));
  }
  return fail("Chrome did not start its DevTools endpoint.");
}

await main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
