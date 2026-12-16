/**
 * socketio.js — serverseitige Gegenstelle zum socket-shim.
 *
 * Spricht dasselbe Wire-Format wie Socket.IO v4 (Engine.IO 4):
 *   0{...}   OPEN      (Server -> Client, direkt nach dem Upgrade)
 *   40{...}  CONNECT   (Client -> Server, Server antwortet mit 40{sid})
 *   42[...]  EVENT     ([event, ...args])
 *   41       DISCONNECT
 *   2 / 3    PING / PONG
 */

export const P_OPEN = "0";
export const P_PING = "2";
export const P_PONG = "3";
export const P_CONNECT = "40";
export const P_DISCONNECT = "41";
export const P_EVENT = "42";
export const P_CONNECT_ERROR = "44";

export function encodeOpen(sid) {
  return (
    P_OPEN +
    JSON.stringify({
      sid,
      upgrades: [],
      pingInterval: 25000,
      pingTimeout: 20000,
      maxPayload: 1000000,
    })
  );
}

export function encodeConnect(sid) {
  return P_CONNECT + JSON.stringify({ sid });
}

export function encodeEvent(event, ...args) {
  return P_EVENT + JSON.stringify([event, ...args]);
}

export function encodeError(message) {
  return P_CONNECT_ERROR + JSON.stringify({ message });
}

export function decodePacket(raw) {
  if (typeof raw !== "string" || raw.length === 0) return { type: "unknown" };

  if (raw === P_PING) return { type: "ping" };
  if (raw === P_DISCONNECT) return { type: "disconnect" };

  if (raw.startsWith(P_CONNECT)) {
    let auth = null;
    if (raw.length > 2) {
      try {
        auth = JSON.parse(raw.slice(2));
      } catch {
        auth = null;
      }
    }
    return { type: "connect", auth };
  }

  if (raw.startsWith(P_EVENT)) {
    try {
      const [event, ...args] = JSON.parse(raw.slice(2));
      return { type: "event", event, args };
    } catch {
      return { type: "unknown" };
    }
  }

  return { type: "unknown" };
}

/**
 * Duenne Huelle um eine WebSocket-Verbindung, die sich wie ein
 * socket.io-Socket verhaelt: socket.emit(...), socket.broadcast(...),
 * socket.id, socket.data, socket.disconnect().
 */
export class Socket {
  constructor(ws, room) {
    this.ws = ws;
    this.room = room;
  }

  /** Pro-Verbindung-Daten (ueberleben Hibernation). */
  get data() {
    return this.ws.deserializeAttachment() || {};
  }

  get id() {
    return this.data.playerId ?? null;
  }

  /** An genau diesen Client. */
  emit(event, ...args) {
    try {
      this.ws.send(encodeEvent(event, ...args));
    } catch {
      /* Socket tot */
    }
    return this;
  }

  /** An alle anderen im Raum. */
  broadcast(event, ...args) {
    this.room.broadcastEventExcept(this.ws, event, ...args);
    return this;
  }

  /** An alle inklusive diesem Client. */
  toAll(event, ...args) {
    this.room.broadcastEvent(event, ...args);
    return this;
  }

  disconnect() {
    try {
      this.ws.close(1000, "server disconnect");
    } catch {
      /* egal */
    }
  }
}
