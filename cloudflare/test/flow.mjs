/**
 * End-to-End-Test gegen den laufenden Worker.
 *
 *   npm run build            # Vite -> dist/
 *   npx wrangler dev --port 8787
 *   node test/flow.mjs http://localhost:8787
 *
 * Testet: Raum anlegen, Host verbinden, zweiten Spieler beitreten lassen,
 * Spiel waehlen, Ready, Start, eine Aktion, Lobby, neuer Start (Rematch).
 * Nutzt globales WebSocket (Node >= 22), keine Abhaengigkeiten.
 */

const BASE = process.argv[2] || "http://localhost:8787";
const WS_BASE = BASE.replace(/^http/, "ws");

let failures = 0;
const ok = (cond, label) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  if (!cond) failures += 1;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Minimaler socket.io-Client (Engine.IO 4), passend zum socket-shim. */
function connect(code) {
  const ws = new WebSocket(`${WS_BASE}/ws/${code}`);
  const handlers = new Map();
  const inbox = [];

  const client = {
    emit(event, ...args) {
      ws.send("42" + JSON.stringify([event, ...args]));
    },
    waitFor(event, timeout = 6000) {
      const i = inbox.findIndex((m) => m.event === event);
      if (i >= 0) return Promise.resolve(inbox.splice(i, 1)[0].args);
      return new Promise((resolve, reject) => {
        const t = setTimeout(
          () => reject(new Error(`timeout waiting for "${event}"`)),
          timeout,
        );
        const prev = handlers.get(event);
        handlers.set(event, (...args) => {
          clearTimeout(t);
          handlers.set(event, prev);
          resolve(args);
        });
      });
    },
    close() {
      ws.close();
    },
  };

  ws.onmessage = (ev) => {
    const data = ev.data;
    if (data[0] === "0") return ws.send("40");
    if (data === "2") return ws.send("3");
    if (data.startsWith("42")) {
      const [event, ...args] = JSON.parse(data.slice(2));
      const handler = handlers.get(event);
      if (handler) handler(...args);
      else inbox.push({ event, args });
    }
  };

  return new Promise((resolve, reject) => {
    ws.onopen = () => resolve(client);
    ws.onerror = () => reject(new Error("websocket error"));
  });
}

// 1. Raum anlegen
const res = await fetch(`${BASE}/api/rooms`, { method: "POST" });
const { code } = await res.json();
ok(/^\d{6}$/.test(code ?? ""), `Raum angelegt: ${code}`);

// 2. Display verbindet und erstellt den Raum
const display = await connect(code);
await sleep(150);
display.emit("command", { type: "create" });
const [ticket0] = await display.waitFor("ticket");
ok(ticket0?.id === "display", "Display bekommt Ticket (id=display)");
const [state0] = await display.waitFor("state");
ok(typeof state0?.hostKey === "string", `Host-Code vorhanden: ${state0?.hostKey}`);

// 3. Host tritt mit Host-Code bei
const host = await connect(state0.hostKey);
await sleep(150);
host.emit("command", {
  type: "join",
  code: state0.hostKey,
  name: "Host",
  face: 0,
  color: 0,
});
const [ticketH] = await host.waitFor("ticket");
ok(ticketH?.id === "host", "Host bekommt Ticket (id=host)");
const [stateH] = await host.waitFor("state");
ok(stateH.players.length === 1, "Raum hat 1 Spieler");
ok(stateH.hostKey === undefined, "Host-Code ist nach dem Beitritt geloescht");

// 4. Zweiter Spieler tritt mit numerischem Code bei
const guest = await connect(code);
await sleep(150);
guest.emit("command", {
  type: "join",
  code,
  name: "Gast",
  face: 1,
  color: 1,
});
const [ticketG] = await guest.waitFor("ticket");
ok(!!ticketG?.token, "Gast bekommt Resume-Token");
const [stateG] = await host.waitFor("state");
ok(stateG.players.length === 2, "Zweiter Spieler ist im Raum");

// 5. Spiel waehlen
host.emit("command", { type: "select", game: "estimate", round: stateG.round });
const [stateSel] = await host.waitFor("state");
ok(stateSel.game === "estimate", "Spiel ausgewaehlt: estimate");

// 6. Ready
guest.emit("command", { type: "ready", ready: true, round: stateSel.round });
await host.waitFor("state");
host.emit("command", { type: "ready", ready: true, round: stateSel.round });
const [stateReady] = await host.waitFor("state");
ok(
  stateReady.players.every((p) => p.ready),
  "Alle Spieler sind ready",
);

// 7. Start
host.emit("command", { type: "start", round: stateReady.round });
const [statePlay] = await host.waitFor("state");
ok(statePlay.phase === "playing", "Spiel gestartet (phase=playing)");
ok(statePlay.data !== undefined, "Engine-View (data) ist vorhanden");

// 8. Eine Aktion
host.emit("command", {
  type: "act",
  value: { type: "guess", turn: statePlay.data.turn, number: 1, ink: "AAA" },
  round: statePlay.round,
});
const [stateAct] = await host.waitFor("state");
ok(!!stateAct, "Aktion wurde verarbeitet");

// 9. Zurueck in die Lobby + neuer Start (Rematch)
host.emit("command", { type: "lobby", round: stateAct.round });
const [stateLobby] = await host.waitFor("state");
ok(stateLobby.phase === "lobby", "Zurueck in der Lobby");

host.emit("command", { type: "start", round: stateLobby.round });
const [stateAgain] = await host.waitFor("state");
ok(stateAgain.round > statePlay.round, "Neue Runde gestartet (Rematch)");

// 10. Resume-Ticket
const resume = await connect(code);
await sleep(150);
resume.emit("command", { type: "resume", code, token: ticketG.token });
const [ticketR] = await resume.waitFor("ticket");
ok(ticketR?.id === ticketG.id, "Resume liefert dieselbe Spieler-ID");

display.close();
host.close();
guest.close();
resume.close();

console.log(failures === 0 ? "\nALLE TESTS BESTANDEN" : `\n${failures} TEST(S) FEHLGESCHLAGEN`);
process.exit(failures === 0 ? 0 : 1);
