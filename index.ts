import index from "./src/index.html";

function isPortInUse(error: unknown) {
  if (!(error instanceof Error)) return false;
  if (!("code" in error)) return false;
  return error.code === "EADDRINUSE";
}

const firstPort = Number(Bun.env.PORT ?? 3000);
const isProduction = Bun.env.NODE_ENV === "production";
let port = firstPort;

while (true) {
  try {
    Bun.serve({
      port,
      hostname: "127.0.0.1",
      routes: {
        "/": index,
        "/screenshots/:filename": async (request) => {
          const filename = request.params.filename;
          if (!/^[a-z0-9-]+\.png$/.test(filename)) return new Response("Not found", { status: 404 });
          const file = Bun.file(new URL(`./public/screenshots/${filename}`, import.meta.url));
          if (!(await file.exists())) return new Response("Not found", { status: 404 });
          return new Response(file);
        },
      },
      // Match SyncSpaceOnlinePortal: Bun's HMR drops CSS-module bindings.
      development: !isProduction ? { hmr: false, console: true } : undefined,
    });
    break;
  } catch (error) {
    if (!isPortInUse(error)) throw error;
    port += 1;
  }
}

console.log(`Inspiration app running at http://localhost:${port}`);
