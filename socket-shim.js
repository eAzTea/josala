/**
 * socket-shim.js — socket.io-kompatibler Client auf Basis nativer WebSockets.
 *
 * Spricht das Socket.IO-v4-Protokoll (Engine.IO 4, transport=websocket),
 * d. h. `io()`, `socket.emit()`, `socket.on()` funktionieren wie gewohnt.
 * Kein Build-Schritt, keine Abhaengigkeiten — einfach importieren.
 *
 *   import { io } from "/socket-shim.js";
 *   const socket = io("", { query: { playerId, name } });
 *   socket.on("connect", () => socket.emit("join", { name }));
 *   socket.on("state", (state) => render(state));
 */

const P_OPEN = "0";
const P_PING = "2";
const P_PONG = "3";
const P_CONNECT = "40";
const P_DISCONNECT = "41";
const P_EVENT = "42";
const P_CONNECT_ERROR = "44";

export function io(url, opts = {}) {
  return new Socket(url, opts);
}

export class Socket {
  constructor(url, opts = {}) {
    this.url = url;
    this.opts = {
      path: "/socket.io",
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      ...opts,
    };

    this.connected = false;
    this.disconnected = true;
    this.id = null;

    this._handlers = new Map();
    this._buffer = [];
    this._attempts = 0;
    this._manualClose = false;
    this._ws = null;

    // The game creates a room through REST first. Do not reconnect against
    // the root page while no /ws/<room> URL exists yet.
    if (this.opts.autoConnect !== false && this.url) this.connect();
  }

  // ---------------------------------------------------------------- Events

  on(event, fn) {
    if (!this._handlers.has(event)) this._handlers.set(event, new Set());
    this._handlers.get(event).add(fn);
    return this;
  }

  once(event, fn) {
    const wrap = (...args) => {
      this.off(event, wrap);
      fn(...args);
    };
    return this.on(event, wrap);
  }

  off(event, fn) {
    if (!event) {
      this._handlers.clear();
      return this;
    }
    const set = this._handlers.get(event);
    if (set) {
      if (fn) set.delete(fn);
      else set.clear();
    }
    return this;
  }

  removeAllListeners(event) {
    return this.off(event);
  }

  _emitLocal(event, ...args) {
    const set = this._handlers.get(event);
    if (!set) return;
    for (const fn of [...set]) {
      try {
        fn(...args);
      } catch (err) {
        console.error(`[socket] handler for "${event}" threw`, err);
      }
    }
  }

  // ------------------------------------------------------------ Verbindung

  _buildUrl() {
    let base = this.url || "";
    if (!base) {
      base = (location.protocol === "https:" ? "wss://" : "ws://") + location.host;
    } else if (base.startsWith("/")) {
      base = (location.protocol === "https:" ? "wss://" : "ws://") + location.host + base;
    }
    base = base.replace(/^http/, "ws");

    const parsed = new URL(base);
    if (parsed.pathname === "/" || parsed.pathname === "") {
      parsed.pathname = this.opts.path.replace(/\/$/, "") + "/";
    }
    parsed.searchParams.set("EIO", "4");
    parsed.searchParams.set("transport", "websocket");
    for (const [k, v] of Object.entries(this.opts.query || {})) {
      if (v !== undefined && v !== null) parsed.searchParams.set(k, String(v));
    }
    return parsed.toString();
  }

  connect() {
    this._manualClose = false;
    const url = this._buildUrl();

    let ws;
    try {
      ws = new WebSocket(url);
    } catch (err) {
      this._scheduleReconnect();
      return this;
    }
    this._ws = ws;

    ws.onopen = () => {
      // Engine.IO: der Server schickt zuerst ein OPEN-Paket ("0{...}"),
      // erst danach senden wir das Socket.IO-CONNECT-Paket ("40").
    };

    ws.onmessage = (ev) => {
      const data = typeof ev.data === "string" ? ev.data : "";
      if (!data) return;

      if (data[0] === P_OPEN) {
        const auth = this.opts.auth ? JSON.stringify(this.opts.auth) : "";
        this._send(P_CONNECT + auth);
        return;
      }
      if (data === P_PING) {
        this._send(P_PONG);
        return;
      }
      if (data.startsWith(P_CONNECT)) {
        let payload = {};
        if (data.length > 2) {
          try {
            payload = JSON.parse(data.slice(2));
          } catch {
            payload = {};
          }
        }
        this.id = payload.sid ?? null;
        this.connected = true;
        this.disconnected = false;
        this._attempts = 0;
        this._flush();
        this._emitLocal("connect");
        return;
      }
      if (data.startsWith(P_CONNECT_ERROR)) {
        let err = { message: "connect_error" };
        try {
          err = JSON.parse(data.slice(2));
        } catch {
          /* Text-Fehler */
        }
        this._emitLocal("connect_error", err);
        return;
      }
      if (data.startsWith(P_DISCONNECT)) {
        this._emitLocal("disconnect", "io server disconnect");
        try {
          ws.close();
        } catch {
          /* egal */
        }
        return;
      }
      if (data.startsWith(P_EVENT)) {
        let args;
        try {
          args = JSON.parse(data.slice(2));
        } catch {
          return;
        }
        const [event, ...rest] = args;
        this._emitLocal(event, ...rest);
      }
    };

    ws.onclose = (ev) => {
      const wasConnected = this.connected;
      this.connected = false;
      this.disconnected = true;
      this._ws = null;
      if (wasConnected) this._emitLocal("disconnect", ev.reason || "transport close");
      if (!this._manualClose && this.opts.reconnection) this._scheduleReconnect();
    };

    ws.onerror = () => {
      this._emitLocal("connect_error", { message: "websocket error" });
    };

    return this;
  }

  _scheduleReconnect() {
    if (this._attempts >= this.opts.reconnectionAttempts) {
      this._emitLocal("reconnect_failed");
      return;
    }
    const delay = Math.min(
      this.opts.reconnectionDelay * 2 ** this._attempts,
      this.opts.reconnectionDelayMax,
    );
    this._attempts += 1;
    this._emitLocal("reconnect_attempt", this._attempts);
    setTimeout(() => {
      if (!this._manualClose) this.connect();
    }, delay);
  }

  _send(packet) {
    if (this._ws && this._ws.readyState === WebSocket.OPEN) {
      this._ws.send(packet);
      return true;
    }
    return false;
  }

  _flush() {
    const pending = this._buffer;
    this._buffer = [];
    for (const packet of pending) this._send(packet);
  }

  // -------------------------------------------------------------- Senden

  emit(event, ...args) {
    const packet = P_EVENT + JSON.stringify([event, ...args]);
    if (!this._send(packet)) this._buffer.push(packet);
    return this;
  }

  send(...args) {
    return this.emit(...args);
  }

  disconnect() {
    this._manualClose = true;
    this._send(P_DISCONNECT);
    if (this._ws) {
      try {
        this._ws.close();
      } catch {
        /* egal */
      }
    }
    this.connected = false;
    this.disconnected = true;
    this._ws = null;
    this._emitLocal("disconnect", "io client disconnect");
    return this;
  }

  close() {
    return this.disconnect();
  }

  open() {
    return this.connect();
  }
}

export default io;
