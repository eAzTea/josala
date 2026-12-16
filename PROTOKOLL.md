# GameCity · Protokoll und lokaler Spieltest

## Start
Node 22.19 oder kompatibel, `npm ci`, `npm run dev` (baut zuerst, kein Hot Reload). `http://127.0.0.1:3000` im Browser öffnen. **Party starten** → Host-QR in neuem Tab anklicken → Namen wählen → zurück auf die Anzeige → neuen Gast-QR anklicken. In beiden Controllern bereit melden, am Host starten. `npm test` startet einen eigenen Server auf einem freien Port.

Für echte Handys im vertrauenswürdigen privaten WLAN in PowerShell `$env:HOST='0.0.0.0'; npm run dev` und am TV die LAN-IP des PCs mit Port 3000 statt localhost öffnen. Nur im privaten Netz freigeben, nicht aus dem Internet. QR und Einladungslink nutzen den Ursprung der Anzeige (`config.ts`); `VITE_PUBLIC_ORIGIN` in `.env` überschreibt ihn, siehe `.env.example`. Die Adresse selbst steht nur im QR-Code und im Link, nicht im UI. HTTP schützt Tickets nicht vor Mitlesen. Für öffentlichen Betrieb erst TLS, Rate-Limits je Herkunft und Betriebsgates aus [GAMECITY.md](GAMECITY.md) umsetzen.

## Erster Durchstich · tatsächlicher Vertrag

Socket.IO, gleicher Ursprung. Typen in `shared.ts`. Alle Clientbefehle heißen `command` mit einem Objekt. Nach Anmeldung bindet der Server den Socket an genau einen Raum und eine Identität. Keine vom Client gesetzten Punkte, Zeitstempel oder Absender-IDs. Beispiele mit fiktiven Daten:

| type | weitere Felder | Voraussetzungen und Wirkung |
|---|---|---|
| create | keine | Ungebunden. Neuer Raum, sechs Ziffern, Display-Ticket, einmaliger Schlüssel nur an die Anzeige. Maximal 200 Räume. |
| join | code:`"K7M4PX"` oder sechsstelliger Raumcode, name:`"Mio"`, face:2, color:3 | Ungebunden, Lobby. Host nutzt den einmaligen sechsstelligen Host-Code aus QR/Anzeige; Gäste nutzen danach den sechsstelligen Raumcode. 1–14 UTF-16-Einheiten nach Trimmen, keine Steuer-/Formatzeichen, ohne Beachtung der Großschreibung eindeutig. Gesicht 0–7, Farbe 0–11 ganzzahlig, bei Konflikt erste freie Farbe. Max. 12 Plätze inkl. Offline. |
| resume | code:string, token:UUID | Ungebunden. Altes Ticket entwerten, alten Socket trennen, neues Ticket und aktuellen Zustand senden. |
| ready | ready:boolean | Spieler in Lobby. Absoluter Wert, wiederholbar. |
| start | round:integer | Host, aktuelle Rundennummer, Lobby oder Spielende (`finished: true` bzw. `phase: 'result'` ohne Probe). Spielabhängige Spielergrenzen, alle online und bereit. Revanche erhöht die Runde im selben Raum mit demselben Spiel und denselben Spielern; keine erneute Reaction-Rush-Probe. |
| tap | round:integer | Spieler, aktuelle Runde, erster Eingang zählt; weitere oder geschlossene Fenster ignorieren. |
| lobby | round:integer | Host, jede Phase. Stoppt Timer und Partie, verwirft Spielstand und öffnet die Lobby für alle. Beim Abbruch steigt die Rundennummer; Spieler, Bereitschaft und Tickets bleiben erhalten. |
| removeOffline | round:integer | Nur Host in der Lobby. Entfernt getrennte Gäste und ihre Tickets. |
| select | game, round:integer | Host in der Lobby; wählt aus 12 Spielen und bestätigt Mindestspielerzahl in der UI. |
| act | round:integer, value | Aktiver Spieler; wird vom Game-Engine-Adapter validiert, rate-limited und privat projiziert. |

Auswahl im MVP: Zahlensprung, Draw & Guess, Random Challenge, Reaction Rush, Balance Master, Motion Duel, Undercover, The Spy, Saboteur, Who Would Rather?, Higher or Lower und Fact or Fake. Spiel-Engines teilen Room, Controller, Ghost-Avatare, Reconnect und Rematch.

Server → Client:

- `ticket {code, token, id}` nur an Empfänger, ID `display`, `host` oder Spieler-UUID. Ticket im sessionStorage des Tabs, Einladungsfragment nach erfolgreichem Beitritt löschen. Ticketverlust während Rotation kann erneuten Beitritt erfordern. Ohne Host-Ticket neuen Raum anlegen.
- `state {code,game,players:[{id,name,face,ink?,color,online,ready}],round,practice,phase,count,hits,data?,finished?,hostKey?}` vollständiger Ersatz, keine Deltas. `hostKey` ist ein einmaliger sechsstelliger Host-Code und verschwindet nach Host-Beitritt. `data` wird pro Empfänger aus dem aktiven Game-Engine-View projiziert; geheime Rollen, Zeichenbegriffe und Host-Steuerdaten werden nicht an falsche Empfänger gesendet. Kein Ticket enthalten. Trennung markiert offline. Keine nachträgliche Wertung beim Wiederverbinden.
- `problem` deutscher Fehlertext nur an Absender, etwa „Name schon vergeben.“; Eingabe korrigieren oder bei abgelaufenem Raum zurücksetzen. Über 20 Befehle je Socket pro Sekundenfenster: Trennung. Transportlimit 32 KiB je Eingang, Zeichnungen bis 12.000 Zeichen. `present` vom sichtbaren Host-Handy (bei Ticket, Rückkehr und alle 30 Sekunden) erneuert die Raumfrist. Nach 120 Sekunden ohne Host-Signal, auch vor dem ersten Host-Beitritt, folgen `roomClosed` und Trennung. Gäste und Spielaktionen verlängern die Frist nicht. Ein Prozessende löscht alle Räume. Socket.IO versucht Netzwerkabbrüche erneut; explizite Servertrennung erfordert Neustart des Flows.

```text
lobby → countdown (3,2,1) → wait (800–2600 ms) → go (max. 3000 ms) → result
          └──────── alle zu früh → result ←──────────────────────┘
Probe: result → nach 2 s automatisch countdown; sonst Host → start oder lobby
```

Server misst mit monotoner Uhr ab GO bis Eingang in ganzen ms. −1 Fehlstart, fehlt = Zeit um, gleiche Zeit = gleicher Platz. Netzlaufzeit zählt mit, kein Wettbewerbsmessgerät. Signale kommen als Snapshots, nicht framegenau synchron. Kein automatischer Replay von Taps. [Socket.IO-Zustellung](https://socket.io/docs/v4/delivery-guarantees/).

## Erweiterungsvertrag · geplant, nicht aktiv

Vor dem zweiten Spiel: `command {type:'select', game:'reaction'|'undercover'|'duel'}` nur Host in Lobby; Wechsel löscht Bereitschaft und setzt Probe zurück. `state` um `game`, monoton steigende `revision`, `phaseEndsAt` (Server-ms oder null), `public` pro Spiel ergänzen. `private {round,revision,controller,personal}` ausschließlich an berechtigten Einzel-Socket, auch nach Resume neu projizieren; bei Rundenwechsel lokal löschen. Keine Geheimnisse im öffentlichen Modell, auch nicht im HTML oder in Logs.

| Eingabe als command | Prüfung | Rückgabe |
|---|---|---|
| `{type:'vote',round,targetId}` | Aktiver Spieler, Wahl offen, Ziel aktiv und nicht selbst, erste gültige Stimme | Öffentlich nur Anzahl; eigene Bestätigung privat, Auswertung am Ende |
| `{type:'axis',round,seq,value}` | Aktives Paar, strikt steigende Ganzzahl seq, endlicher Wert −1…1; max. 15 Hz; veraltete Pakete verwerfen | Server simuliert mit festem Schritt, veröffentlicht Positionen mit Tick, keine Rohsensoren |
| `{type:'sync',sentAt}` | Endliche Zahl, max. 1 Hz | `sync {sentAt,serverAt}` für Anzeige von Fristen, nie zur Punktevergabe |

Für öffentliche Version maschinenlesbar `problem {code,message,retryAfterMs?}` statt Text, u.a. `ROOM_UNAVAILABLE`, `FORBIDDEN`, `STALE_ROUND`, `INVALID_INPUT`, `RATE_LIMITED`. Vertrag versionieren und beide Seiten gemeinsam umstellen.
### Insel-Party

`select` mit `game: 'island'` wählt den Modus in der Lobby. `start` verlangt ein bis vier bereite Menschen. Eingaben verwenden weiterhin `act` mit der aktuellen GameCity-Runde; die Engine prüft die jeweilige Spielphase und den handelnden Spieler. Der Bildschirm erhält nur die Anzeigeprojektion, jedes Handy die zu seiner Rolle gehörende Projektion. Würfel und Platzierungen berechnet der Server, rohe Bewegungssensordaten bleiben lokal. `resume`, `lobby` und Revanche verwenden die normalen Raumkommandos.
