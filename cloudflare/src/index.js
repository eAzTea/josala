import { Room } from "./room.js";
import { Registry } from "./registry.js";

export { Room, Registry };

const CODE_RE = /^[a-zA-Z0-9]{6}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Raum anlegen (Ersatz fuer den create-Zweig, der vorher im Server lief)
    if (url.pathname === "/api/rooms" && request.method === "POST") {
      const code = await env.REGISTRY.getByName("registry").create();
      if (!code) {
        return Response.json({ error: "Alle Räume belegt." }, { status: 503 });
      }
      return Response.json({ code });
    }

    // WebSocket: /ws/<code> oder /ws/<hostKey>
    if (url.pathname.startsWith("/ws/")) {
      const raw = decodeURIComponent(url.pathname.slice(4));
      if (!CODE_RE.test(raw)) {
        return new Response("Ungültiger Code.", { status: 400 });
      }

      let code = raw.toUpperCase();
      if (!/^\d{6}$/.test(code)) {
        const resolved = await env.REGISTRY.getByName("registry").resolveHostKey(code);
        if (!resolved) {
          return new Response("Raum nicht gefunden oder abgelaufen.", { status: 404 });
        }
        code = resolved;
      } else if (!(await env.REGISTRY.getByName("registry").hasRoom(code))) {
        return new Response("Raum nicht gefunden oder abgelaufen.", { status: 404 });
      }

      return env.ROOM.getByName(code).fetch(request);
    }

    // REST-Snapshot eines Raums
    if (url.pathname.startsWith("/api/rooms/")) {
      const code = decodeURIComponent(url.pathname.slice(11)).toUpperCase();
      const state = await env.ROOM.getByName(code)
        .fetch("https://room/state")
        .then((r) => r.json());
      return Response.json({ room: code, state });
    }

    if (url.pathname === "/api/health") {
      return Response.json({ ok: true });
    }

    // Vite-Frontend aus dist/
    if (env.ASSETS) return env.ASSETS.fetch(request);

    return new Response("ASSETS-Binding fehlt (wrangler.jsonc: assets.directory).", {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  },
};
