import { DurableObject } from "cloudflare:workers";
import { randomInt, randomUUID } from "node:crypto";

// --- unveraendert aus deinem Projekt uebernehmen (nach src/ kopieren) ---
import { colors, faces } from "../../shared.ts";
import { reaction } from "../../reaction.ts";
import { validInk } from "../../ink.ts";
import { MIN_PLAYERS, maxPlayers } from "../../party.ts";
import { estimate } from "../../estimate.ts";
import { motion } from "../../motion.ts";
import { social } from "../../social.ts";
import { arcade } from "../../arcade.ts";
import { build } from "../../build.ts";
import { island } from "./island.js";
import { sport } from "../../sport.ts";
import { basketball } from "../../basketball.ts";
import { bowling } from "../../bowling.ts";
import { lanes } from "../../lanes.ts";
import { baseball } from "../../baseball.ts";
import { sword } from "../../sword.ts";
// ----------------------------------------------------------------------

import { encodeEvent } from "./socketio.js";

const engines = {
  sword, baseball, basketball, bowling,
  pins: lanes, putt: lanes,
  pingpong: sport, badminton: sport, tennis: sport, volley: sport,
  estimate,
  balance: motion, duel: motion,
  spy: social, rather: social, saboteur: social, undercover: social,
  higher: arcade, fake: arcade, random: arcade, draw: arcade,
  build, island,
};

const HOST_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const EXPIRY_MS = 120_000;
const KEEPALIVE_MS = 30_000;

const send = (ws, event, ...args) => {
  try {
    ws.send(encodeEvent(event, ...args));
  } catch {
    /* Socket tot */
  }
};

/**
 * Ein Durable Object = ein Raum. Port von server.ts.
 *
 * Der DO-Name ist der Raumcode. Der Client verbindet sich auf /ws/<code>
 * (oder /ws/<hostKey>, den der Worker auf den Code aufloest) und schickt
 * danach unveraendert `command`-Events.
 */
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;

    this.state = undefined;
    this.engine = undefined;
    this.rush = undefined;
    this.used = new Set();
    this.starts = new Map();
    this.members = new Map(); // token -> { id, ws }

    this.ctx.blockConcurrencyWhile(async () => {
      const saved = await ctx.storage.get("room");
      this.lastSeen = (await ctx.storage.get("lastSeen")) ?? 0;
      if (saved) {
        this.state = saved.state;
        this.used = new Set(saved.used ?? []);
        this.starts = new Map(saved.starts ?? []);
        this.members = new Map(
          (saved.members ?? []).map(([token, m]) => [token, { id: m.id, ws: undefined }]),
        );
      }

      // Sockets nach Hibernation wieder mit den Membern verknuepfen
      for (const ws of ctx.getWebSockets()) {
        const a = ws.deserializeAttachment();
        const m = a?.token ? this.members.get(a.token) : undefined;
        if (m) m.ws = ws;
      }

      // Eine Runde, die die Eviction nicht ueberlebt hat, sauber abbrechen
      if (this.state?.phase === "playing") {
        this.state.phase = "lobby";
        this.state.count = 0;
        delete this.state.feint;
        this.engine = undefined;
        this.rush = undefined;
        await this.persist();
      }
    });
  }

  get code() {
    return this.ctx.id.name ?? "";
  }

  // ------------------------------------------------------------- Persistenz

  async persist() {
    await this.ctx.storage.put("room", {
      state: this.state,
      used: [...this.used],
      starts: [...this.starts],
      members: [...this.members].map(([token, m]) => [token, { id: m.id }]),
    });
  }

  // --------------------------------------------------------------- Publish

  publish() {
    for (const m of this.members.values()) {
      if (!m.ws) continue;
      const payload = this.engine
        ? { ...this.state, finished: this.engine.done(), data: this.engine.view(m.id) }
        : this.state;
      send(m.ws, "state", payload);
    }
  }

  // ------------------------------------------------------------------ Game

  ensureRush() {
    if (!this.rush && this.state) {
      this.rush = reaction(this.state, () => this.publish());
    }
    return this.rush;
  }

  get game() {
    return {
      start: () => this.gameStart(),
      stop: () => this.gameStop(),
      done: () =>
        this.engine?.done() || (this.state?.phase === "result" && !this.state?.practice),
      tap: (id) => this.ensureRush()?.tap(id),
      act: (id, value) => {
        if (this.engine && !this.engine.done()) this.engine.input(id, value);
      },
    };
  }

  async gameStart() {
    this.gameStop();
    const previous = this.starts.get(this.state.game) ?? 0;
    this.starts.set(this.state.game, previous + 1);

    if (this.state.game === "reaction") {
      this.ensureRush().start(previous === 0);
      await this.persist();
      return;
    }

    this.state.round++;
    this.state.phase = "playing";
    this.engine = engines[this.state.game]({
      game: this.state.game,
      players: this.state.players,
      used: this.used,
      publish: () => this.publish(),
      previous,
    });
    await this.persist();
    this.publish();
  }

  gameStop() {
    this.rush?.stop();
    this.engine?.stop();
    this.engine = undefined;
    if (this.state) {
      this.state.practice = false;
      this.state.hits = {};
    }
  }

  // -------------------------------------------------------------- Host/Alarm

  async newHostKey() {
    const registry = this.env.REGISTRY.getByName("registry");
    for (let i = 0; i < 50; i++) {
      const key = Array.from({ length: 6 }, (_, n) =>
        HOST_ALPHABET[randomInt(n ? HOST_ALPHABET.length : 24)],
      ).join("");
      if (await registry.claimHostKey(key, this.code)) return key;
    }
    throw new Error("Kein freier Host-Code");
  }

  async refreshPresence() {
    this.lastSeen = Date.now();
    await this.ctx.storage.put("lastSeen", this.lastSeen);
    await this.env.REGISTRY.getByName("registry").touch(this.code);
    await this.ctx.storage.setAlarm(this.lastSeen + KEEPALIVE_MS);
  }

  async alarm() {
    const connected = [...this.members.values()].some((member) => member.ws);
    const online = this.state?.players.some((p) => p.online);

    // Ein offenes Raumfenster haelt die Lobby auch waehrend der Wartezeit offen.
    // In einer laufenden Runde bleibt der Worker fuer verbundene Spieler ebenfalls wach.
    if (connected || (this.state?.phase === "playing" && online)) {
      await this.refreshPresence();
      return;
    }

    const last = this.lastSeen || (await this.ctx.storage.get("lastSeen")) || 0;
    if (Date.now() - last < EXPIRY_MS) {
      await this.ctx.storage.setAlarm(last + EXPIRY_MS);
      return;
    }

    await this.close();
  }

  async close() {
    this.gameStop();
    for (const m of this.members.values()) {
      if (!m.ws) continue;
      send(m.ws, "roomClosed");
      try {
        m.ws.close(1000, "room closed");
      } catch {
        /* egal */
      }
    }
    this.members.clear();
    if (this.state) {
      await this.env.REGISTRY.getByName("registry").release(this.state.code, this.state.hostKey);
    }
    await this.ctx.storage.deleteAll();
    this.state = undefined;
  }

  // -------------------------------------------------------------- Commands

  async handleCommand(ws, cmd) {
    const fail = (text) => send(ws, "problem", text);
    const a = ws.deserializeAttachment() ?? {};

    // Rate-Limit: 20 Commands pro Sekunde
    const now = Date.now();
    if (now - (a.since ?? now) >= 1000) {
      a.since = now;
      a.attempts = 0;
    }
    a.attempts = (a.attempts ?? 0) + 1;
    if (a.attempts > 20) {
      ws.serializeAttachment(a);
      ws.close(1008, "rate limit");
      return;
    }
    ws.serializeAttachment(a);

    if (!cmd || typeof cmd.type !== "string") return fail("Ungültige Aktion.");

    let member = a.token ? this.members.get(a.token) : undefined;

    // ------------------------------------------------ noch kein Member: create/join/resume
    if (!member) {
      let id;

      if (cmd.type === "create") {
        if (this.state) return fail("Raum existiert bereits.");
        this.state = {
          code: this.code,
          players: [],
          game: "reaction",
          round: 0,
          phase: "lobby",
          count: 0,
          hits: {},
          practice: false,
          hostKey: await this.newHostKey(),
        };
        await this.refreshPresence();
        id = "display";
      } else if (cmd.type === "join" || cmd.type === "resume") {
        if (!this.state) return fail("Raum nicht gefunden oder abgelaufen.");
        const s = this.state;

        if (cmd.type === "resume") {
          const old = this.members.get(cmd.token);
          if (!old) return fail("Sitzung abgelaufen.");
          try {
            old.ws?.close(1000, "resumed");
          } catch {
            /* egal */
          }
          this.members.delete(cmd.token);
          id = old.id;
          const player = s.players.find((p) => p.id === id);
          if (player) player.online = true;
        } else {
          if (s.phase !== "lobby" || s.players.length >= 12) {
            return fail("Raum voll oder Spiel läuft.");
          }
          if (s.hostKey && cmd.code !== s.hostKey) {
            return fail("Bitte aktuellen Host-Code eingeben.");
          }
          if (cmd.ink !== undefined && cmd.ink !== "" && !validInk(cmd.ink)) {
            return fail("Zeichnung ungültig.");
          }
          const name = typeof cmd.name === "string" ? cmd.name.trim() : "";
          if (
            !name ||
            name.length > 14 ||
            /[\p{Cc}\p{Cf}]/u.test(name) ||
            !Number.isInteger(cmd.face) ||
            !faces[cmd.face] ||
            !Number.isInteger(cmd.color) ||
            !colors[cmd.color]
          ) {
            return fail("Name oder Avatar ungültig.");
          }
          if (s.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
            return fail("Name schon vergeben.");
          }
          const free = (i) => !s.players.some((p) => p.color === i);
          id = s.hostKey ? "host" : randomUUID();
          const hostKey = s.hostKey;
          delete s.hostKey;
          if (hostKey) {
            await this.env.REGISTRY.getByName("registry").releaseHostKey(hostKey);
          }
          s.players.push({
            id,
            name,
            face: cmd.face,
            ink: cmd.ink,
            color: free(cmd.color) ? cmd.color : colors.findIndex((_, i) => free(i)),
            online: true,
            ready: false,
          });
        }
      } else {
        return fail("Bitte neu verbinden.");
      }

      const token = randomUUID();
      member = { id, ws };
      this.members.set(token, member);
      a.token = token;
      ws.serializeAttachment(a);

      send(ws, "ticket", { id, token, code: this.state.code });
      if (cmd.type === "join" && id === "host") await this.refreshPresence();
      await this.persist();
      return this.publish();
    }

    // ------------------------------------------------------- ab hier: Member
    if (cmd.type === "present") {
      if (member.id === "host") await this.refreshPresence();
      return;
    }

    const s = this.state;
    const player = s.players.find((p) => p.id === member.id);
    if (!player) return fail("Nur Anzeige.");

    if (cmd.type === "ready" && s.phase === "lobby" && typeof cmd.ready === "boolean") {
      player.ready = cmd.ready;
      await this.persist();
      return this.publish();
    }

    if (!("round" in cmd) || cmd.round !== s.round) {
      return fail("Aktion nicht mehr gültig.");
    }

    if (cmd.type === "tap" && s.game === "reaction") {
      this.ensureRush()?.tap(player.id);
      return;
    }
    if (cmd.type === "act") {
      this.game.act(player.id, cmd.value);
      return;
    }

    if (player.id !== "host") return fail("Nur der Host darf starten.");

    if (
      cmd.type === "select" &&
      s.phase === "lobby" &&
      typeof cmd.game === "string" &&
      Object.hasOwn(MIN_PLAYERS, cmd.game)
    ) {
      s.game = cmd.game;
      await this.persist();
      return this.publish();
    }

    if (cmd.type === "lobby") {
      if (s.phase !== "lobby") s.round++;
      this.gameStop();
      s.phase = "lobby";
      s.count = 0;
      delete s.feint;
      await this.persist();
      return this.publish();
    }

    if (cmd.type === "removeOffline" && s.phase === "lobby") {
      s.players = s.players.filter((p) => p.online);
      for (const [key, m] of this.members) {
        if (!m.ws && m.id !== "display") this.members.delete(key);
      }
      await this.persist();
      return this.publish();
    }

    if (s.phase !== "lobby" && !this.game.done()) return fail("Runde läuft.");

    const min = MIN_PLAYERS[s.game];
    if (cmd.type === "start" && s.players.length > maxPlayers(s.game)) {
      return fail(`Höchstens ${maxPlayers(s.game)} Spieler für dieses Spiel.`);
    }
    if (
      cmd.type !== "start" ||
      s.players.length < min ||
      s.players.some((p) => !p.ready || !p.online)
    ) {
      return fail(`Mindestens ${min} Spieler, alle bereit.`);
    }

    await this.gameStart();
  }

  // ---------------------------------------------------------- Verbindungen

  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname.endsWith("/state")) {
      return Response.json(this.state ?? null);
    }

    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({
      token: null,
      since: Date.now(),
      attempts: 0,
    });
    server.send(
      "0" +
        JSON.stringify({
          sid: crypto.randomUUID(),
          upgrades: [],
          pingInterval: 25000,
          pingTimeout: 20000,
          maxPayload: 32768,
        }),
    );

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length === 0) return;

    if (raw === "2") {
      ws.send("3");
      return;
    }
    if (raw.startsWith("40")) {
      ws.send("40" + JSON.stringify({ sid: ws.deserializeAttachment()?.token ?? "" }));
      return;
    }
    if (!raw.startsWith("42")) return;

    let event, args;
    try {
      [event, ...args] = JSON.parse(raw.slice(2));
    } catch {
      return;
    }
    if (event !== "command") return;

    try {
      await this.handleCommand(ws, args[0]);
    } catch (err) {
      console.error("[room] command failed", err);
      send(ws, "problem", "Interner Fehler.");
    }
  }

  async webSocketClose(ws, code, reason) {
    const a = ws.deserializeAttachment();
    const member = a?.token ? this.members.get(a.token) : undefined;
    if (member) {
      member.ws = undefined;
      const p = this.state?.players.find((x) => x.id === member.id);
      if (p) p.online = false;
      await this.persist();
      this.publish();
    }
    try {
      ws.close(code, reason);
    } catch {
      /* schon zu */
    }
  }

  async webSocketError(ws) {
    return this.webSocketClose(ws, 1006, "error");
  }
}
