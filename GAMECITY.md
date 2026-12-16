# GameCity – technische Produkt- und Umsetzungsplanung

> **Status:** Der erste Schnitt ist umgesetzt. Abschnitt 6 beschreibt die aktuelle Bibliothek und die Geister; die früheren Planungsabschnitte dokumentieren den ursprünglichen Entwurf.
>
> Das verbindliche Nachrichten- und Payload-Protokoll wird separat in [`PROTOKOLL.md`](./PROTOKOLL.md) gepflegt. Dieses Dokument beschreibt Architektur, Verhalten, Qualitätsgates und Entscheidungen; es ersetzt nicht die Protokollspezifikation.

## 1. Zielbild und Leitentscheidungen

GameCity ist eine browserbasierte Partyspiel-Bühne: Ein großer Bildschirm zeigt die gemeinsame Miniaturstadt und das Spielgeschehen, Smartphones sind persönliche Controller. Es gibt keine Installation und im MVP keine Konten. Der erste Qualitätsnachweis ist ein kompletter, wiederholbarer Spielabend mit Display, Host-Handy und mehreren Spieler-Handys – vom QR-Beitritt bis zur Revanche.

### Festgelegte MVP-Entscheidungen

- **Erster Slice:** Reaction Rush als echtes, serverautoritäres Spiel; Lobby, Join, Übungsrunde, Wertungsrunde, Ergebnis und Rematch sind vollständig.
- **Technik:** ein npm-Paket im Repository-Root: Vite, React, TypeScript, Express, Socket.IO und QR-Code-Rendering.
- **Dateien des ersten Slices:** `index.html`, `main.tsx`, `City.tsx`, `style.css`, `city.css`, `server.ts`, `shared.ts`, `reaction.ts`, `test.ts` sowie die vorhandene Paketkonfiguration.
- **Serverzustand:** ausschließlich im Speicher. Ein Neustart beendet Räume bewusst und nachvollziehbar.
- **Wiederaufnahme:** zufällige, opake Resume-Tokens liegen nur in `sessionStorage`; Token werden bei erfolgreicher Übernahme rotiert bzw. entwertet.
- **Raumzugang:** Einmaliger sechsstelliger Host-Code aus Buchstaben/Ziffern neben dem Host-QR. Danach genügt der sechsstellige Raumcode bis zum Spielstart.
- **Host:** Das Host-Handy ist zugleich ein normaler Spieler-Controller und besitzt zusätzliche Steuerflächen.
- **Spiel beenden:** Auf dem Host-Handy führt „Spiel beenden“ ohne Rückfrage zur Spieleliste. Display und Gäste kehren in dieselbe Lobby zurück. Raumcode, Plätze und Bereitschaft bleiben erhalten; getrennte Gäste kann der Host dort separat entfernen.
- **Spielablauf:** Nach dem Lobbystart folgt automatisch genau eine Übungsrunde. Erst danach beginnt die echte Wertungsrunde.
- **Reaction Rush:** Der Server sendet nach zufälliger Verzögerung das autoritative `GO`; gewertet wird die Ankunft der gültigen Eingabe am Server. Frühklicks, Doppelklicks und Eingaben außerhalb der Phase werden serverseitig verworfen.
- **Rematch:** Der Host startet eine neue Runde im selben Raum mit denselben Spielern, ohne neuen QR- oder Raumwechsel.
- **Später:** Ein Workspace/Monorepo, Redis, Datenbank und mehrere Backend-Instanzen werden nur eingeführt, wenn konkrete Skalierungs- oder Produktanforderungen sie rechtfertigen.

### Nicht Bestandteil des ersten Slices

Keine Accounts, dauerhafte Match-History, Shop, Redis, Datenbank, 3D-Engine, große Spielebibliothek oder verpflichtende Bewegungssensorik. Undercover und Motion Duel bleiben geplante Folge-Slices, werden aber so geschnitten, dass sie dieselbe Room-, Controller- und Game-SDK-Basis nutzen können.

## 2. Anforderungen (A–J)

### A – Anforderungen und Nutzungskontext

**Funktional:** Raum erstellen, QR/Code anzeigen, per QR oder Code beitreten, Nickname/Farbe/Avatar wählen, Lobbyzustand sehen, bereit werden, Spiel starten, Übungs- und Wertungsrunde synchron spielen, Ergebnis und Rang sehen, Host-Rematch auslösen, bei kurzem Verbindungsabbruch wieder eintreten.

**Nicht-funktional:** klare Bedienung ohne Erklärung, TV-lesbare Typografie, einhändige Touchbedienung, niedrige Eingabelatenz, deterministische serverseitige Wertung, sichere Trennung privater Zustände, reduzierte Bewegung bei `prefers-reduced-motion`, verständliche Fehler statt stiller Zustandsverluste.

**Randbedingungen:** Browser ohne App-Installation; sichere Verbindung für Produktion; unterschiedliche Mobilbrowser, Hoch-/Querformat und schwache WLANs; Räume sind flüchtig und an den laufenden Prozess gebunden.

**Annahmen:** Ein Display-Browser und ein Host-Browser können unabhängig geöffnet werden. Der Host kann bei Erstellung einen Raumcode auf dem Display zeigen. Ein Spieler ist in einem Raum höchstens einmal aktiv; ein wiederaufgenommener Client übernimmt die alte Spielersitzung.

### B – Architektur

```text
Display-Route ─┐
Host-Handy ────┼─ React/Vite-Client ── Socket.IO ── Express/Node-Server
Spieler-Handys ─┘       │                         │
                  shared.ts                  Room im Speicher
                         │                         │
                    reaction.ts ◄──────── autoritative Regeln
```

Der Client rendert öffentliche Snapshots und private, adressierte Controllerdaten. Der Server kontrolliert Raumphase, Rollen, Startzeitpunkt, Eingabegültigkeit, Rangfolge und Rematch. `shared.ts` enthält nur gemeinsam benötigte Typen und Zustandsnamen. Die verbindlichen Eventnamen, Payloads und Fehlercodes stehen in [`PROTOKOLL.md`](./PROTOKOLL.md).

**Client-Schichten:**

1. Einstieg/Ansichtserkennung für Display, Host und Controller.
2. Socket-Verbindungslebenszyklus mit Session-Wiederaufnahme und sichtbarem Status.
3. Room-/Lobby-State aus Server-Snapshots.
4. Reaction-Rush-Ansicht mit lokaler Sofortreaktion, aber ohne lokale Ergebnisautorität.
5. Gemeinsame Stadt-/Motion-Hülle: Animation erklärt Zustand, ersetzt ihn nicht.

**Server-Schichten:**

- HTTP-Auslieferung und Healthcheck via Express.
- Socket-Authentisierung über Raumkontext und opake Session.
- In-Memory Room-Manager mit TTL und Bereinigung.
- Game-Runner für Phase, Übung, Wertung, Ergebnis und Rematch.
- Reaction-Rush-Regeln als isoliertes, testbares Modul.

### C – Repository und spätere Evolution

Der aktuelle Repository-Root ist absichtlich die einzige Package-Grenze. Die Struktur ist klein genug, dass Start, Build und Test ohne Workspace-Orchestrierung reproduzierbar bleiben. Eine spätere Migration zu `apps/web`, `apps/server` und `packages/shared` ist erst gerechtfertigt, wenn mindestens zwei unabhängig deploybare Apps, mehrere Spiele mit eigener Client-/Serverlogik oder getrennte Releasezyklen entstehen. Bei Migration müssen Eventtypen und Game-SDK ohne semantische Änderung verschoben werden.

Die Root-Skripte sollen mindestens Entwicklung, Build, Produktion und fokussierte Tests abbilden. Keine zusätzliche UI-, State- oder Animationsbibliothek im ersten Slice, solange React/CSS/Socket.IO die Anforderungen erfüllen.

### D – Datenmodelle

Alle Modelle sind flüchtig:

- **Room:** interne ID, sechsstelliger Code, Host-Spieler-ID, Phase, ausgewähltes Spiel, Spieler, laufender Spielzustand, Ablaufzeit.
- **Player:** interne zufällige ID, Session-Token-Referenz, Anzeigename, Avatar, Farbe, verbunden/bereit, Host-Rechte, Score.
- **Session:** zufälliger opaker Token, Spielerbezug, Erstell-/Ablaufzeit, aktueller Socket; Token liegt clientseitig nur in `sessionStorage`.
- **ReactionRound:** Übung oder Wertung, serverseitige Start-/GO-Zeit, akzeptierte Eingabe pro Spieler, Frühklickstatus, Abschlussstatus.
- **Result:** Spieler-ID, gültiger/ungültiger Status, Server-Ankunftszeit bzw. Reaktionsdauer, Rang und Punkte.

Keine geheimen Token, privaten Daten oder vollständigen Eingabehistorien gehören in öffentliche Snapshots. Der QR-Fragment-Hinweis ist ein einmaliger Beitrittshelfer, kein dauerhafter Authentisierungsnachweis.

### E – Kommunikation

Die vollständige Spezifikation liegt in [`PROTOKOLL.md`](./PROTOKOLL.md). Für die Architektur gelten diese Regeln:

- Clientaktionen enthalten Raumbezug, Sessionbezug, eine monoton nutzbare Sequenz/Idempotenz und nur die für die Aktion nötigen Daten.
- Der Server validiert Raum, Session, Phase, Absender, Wertebereich, Rate und Einmaligkeit vor jeder Mutation.
- Öffentliche Snapshots gehen an Display und alle berechtigten Clients; private Informationen werden ausschließlich adressiert übertragen.
- Socket.IO-Reihenfolge wird nicht mit dauerhafter Zustellung verwechselt. Nach Reconnect wird ein vollständiger Snapshot erneut gesendet; veraltete Eingaben werden nicht nachträglich gewertet.
- UI zeigt Verbindungs-, Wiederaufnahme- und Fehlerstatus. Ein Timeout beendet eine unklare Aktion sichtbar statt still zu navigieren.

### F – Sicherheitsanalyse

**Code-Raten:** Der sechsstellige Code ist auffindbar; Join wird deshalb zusätzlich begrenzt, Fehlerantworten bleiben knapp und Räume erhalten Ablaufzeiten. Für vertrauenswürdige Produktion sind Reverse-Proxy- und Socket-Rate-Limits vorzusehen.

**Session-Hijacking:** Resume-Tokens sind kryptografisch zufällig, opak, kurzlebig und nur in `sessionStorage`; sie werden nicht in Logs oder URLs persistiert. Erfolgreiche Übernahme entwertet das alte Token. Fragmentdaten werden nach Join verworfen.

**Manipulierte Eingaben:** Kein Client darf Zeit, Rang, Punktzahl, Phase oder Spieler-ID bestimmen. Frühklick-, Doppelklick- und Wiederholungsregeln werden ausschließlich serverseitig entschieden.

**Raumisolierung:** Jede Nachricht wird gegen den aktuellen Room- und Player-Kontext geprüft. Private Snapshots dürfen nicht über Broadcasts oder Debug-Logs leaken.

**DoS/Überlast:** Join- und Input-Raten begrenzen, Payload-Größen begrenzen, maximale Spielerzahl 12, inaktive Räume löschen, keine ungeprüften Client-Payloads weiterreichen. Eine spätere öffentliche Bereitstellung braucht zusätzlich Proxy-Limits und Monitoring.

### G – Roadmap ohne Zeitprognosen

#### Gate 0 – Foundation

- Root-App startet, baut und testet.
- Display, Host und Controller sind als klar erkennbare Zustände erreichbar.
- Stadtbild, Design-Tokens, Statusbanner und Reduced-Motion-Verhalten sind vorhanden.

**Gate:** Frischer Browser zeigt keine leere oder blockierte Ansicht; grundlegende Accessibility-Checks bestehen.

#### Gate 1 – Raum und Lobby

- Raum erstellen, sechsstelligen Host-Code und Host-QR anzeigen, danach sechsstelligen Raumcode und Gäste-QR.
- QR-Fragment einmalig verwenden; Codebeitritt bis zum Start erlauben.
- Zwei bis zwölf Clients, Host-Handy inklusive, sehen denselben Lobby-Snapshot.
- Name/Farbe/Avatar, Ready-Status, Leave, Disconnect und Resume funktionieren.

**Gate:** Keine doppelte aktive Session; ungültiger/geschlossener Raum erzeugt erklärbaren Fehler; Reconnect erzeugt keinen zweiten Spieler.

#### Gate 2 – Reaction Rush vertikal

- Automatische Übungsrunde nach Lobbystart.
- Zufällig verzögertes serverautoritäres `GO`.
- Große Controllerfläche, Frühklick- und Mehrfacheingaberegeln.
- Rangfolge anhand Serverankunft; Ergebnis-Reveal; Host-Rematch ohne Room-Wechsel.

**Gate:** Simultane Eingaben, verspätete Eingaben, Disconnect und mehrere Rematches liefern konsistente Ergebnisse.

#### Gate 3 – Folge-Spiele

- **Undercover:** private Begriffe/Rollen, Diskussion, einmaliges Voting, öffentliches Ergebnis ohne Leaks.
- **Motion Duel:** alle Spieler gleichzeitig am selben Ziel, mit Kalibrierung und Touch-Alternative.

**Gate:** Beide Spiele verwenden unverändert Room-, Session-, Snapshot- und Controller-Grundlagen.

#### Gate 4 – Release-Härtung

Browsermatrix, Mobil-UX, Reconnect-/Lasttests, strukturierte datensparsame Logs, Docker/VPS-Deployment, HTTPS, Healthcheck und Betriebsdokumentation.

### H – Teststrategie und Gates

**Unit:** Room-Übergänge, Code- und Token-Regeln, TTL, Input-Validierung, Rate-Limits, Reaction-Phasen, zufällige GO-Verzögerung innerhalb der erlaubten Grenzen, Ranking bei Gleichzeitigkeit, Rematch-Reset.

**Socket-Integration:** Mehrere Clients erstellen/joinen, QR-Einmaligkeit, Host-Rechte, Ready/Start, Übung → Wertung → Ergebnis, Reconnect, alte Sequenzen, Raumisolation.

**Browser/E2E:** Display plus zwei, sechs und zwölf Controller-Sessions; Host spielt mit; QR-/Code-Join; Hoch-/Querformat; Ergebnis und Rematch; Fehlerbanner; `prefers-reduced-motion`.

**Sicherheits- und Robustheitstests:** Token nicht in URL/Logs, private Daten nur beim Ziel, manipulierte Phase/Zeit/Rang wirkungslos, übergroße Payloads und Input-Sturm werden begrenzt.

**Motion-Folge-Gate:** iOS Safari mit erlaubter/abgelehnter Permission, Android Chrome, Sensor fehlt, Hintergrundwechsel, schwache Verbindung; Touch bleibt stets spielbar.

**Performance-Gate:** Display bleibt bei zwölf Spielern lesbar und responsiv; keine unbegrenzte Snapshot- oder Partikelflut; Animationen blockieren Eingaben nicht. Eine Runde muss bei reduzierter Bewegung und niedrigem Gerätetempo spielbar bleiben.

### I – Deployment und Betrieb

Entwicklung läuft mit Vite und dem TypeScript-Server im Root. Für Produktion wird ein einzelner Node-Prozess in einem kleinen Docker-Image hinter einem Reverse Proxy betrieben. Der Proxy terminiert HTTPS und unterstützt WebSocket-Upgrade. Domain, `PORT`, öffentliche Basis-URL (`VITE_PUBLIC_ORIGIN`) und Laufzeitmodus kommen aus Environment-Variablen; Secrets werden nicht ins Repository geschrieben.

Vor dem Release: reproduzierbarer Build, Healthcheck, strukturierte Logs ohne Namen/Token/Private-State-Payloads, begrenzte Room-TTLs und kontrollierter Shutdown. Ein Neustart darf Räume beenden, muss dies aber für Clients verständlich anzeigen. Backups sind im In-Memory-MVP nicht sinnvoll; sie werden erst mit persistenter Match-History erforderlich. Mehrere Instanzen oder Redis werden erst nach nachgewiesenem Bedarf eingeführt, weil sie Room-Affinität, Broadcasts und Session-Semantik verändern.

### J – Risiken und Gegenmaßnahmen

| Risiko | Auswirkung | Gegenmaßnahme / Entscheidungsgate |
|---|---|---|
| Mobilbrowser schlafen ein oder verlieren WLAN | Spieler fehlt mitten in der Runde | sichtbarer Reconnect, kurze Resume-TTL, Snapshot nach Wiederaufnahme; keine nachträgliche Wertung alter Inputs |
| Uhren der Geräte gehen auseinander | unfairer Start oder Ranking | `GO` und Rang ausschließlich serverseitig; Clientanimation ist nur Darstellung |
| Code wird geraten | unerlaubte Joins/Last | Rate-Limit, Ablauf, knappe Fehler, zusätzliche Sessionprüfung |
| Privater Zustand wird gebroadcastet | Spielbruch, Vertrauensverlust | getrennte öffentliche/private Snapshots und Leak-Tests |
| Sensoren verhalten sich uneinheitlich | Motion-Spiel unspielbar | Permission- und Kalibrierungsflow, Normalisierung, Touch-Fallback |
| Zu frühe Plattformabstraktion | langsame Produktvalidierung | nur Root-Package und Reaction Rush; SDK-Grenzen erst an realen Anforderungen schärfen |
| Animation verursacht Ablenkung oder Framedrops | schlechte Spielbarkeit | CSS/DOM zuerst, feste Partikelobergrenze, `prefers-reduced-motion`, Eingabe nie blockieren |
| Prozessneustart löscht Raum | unerwarteter Abbruch | klarer UI-Fehler, In-Memory explizit dokumentieren; Persistenz erst bei echtem Bedarf |
| Öffentliche Inspiration wird zur Abhängigkeit | Lizenz-/Zugangsrisiko | keine Premium-Assets oder MotionSites-Code übernehmen; nur eigene Umsetzung und eigene Prompts |

## 3. User Stories und Akzeptanz

- **Als Host** möchte ich einen Raum in einem Schritt erzeugen, damit Gäste sofort einen Code und QR sehen.
- **Als Gast** möchte ich QR oder sechsstelligen Code nutzen, ohne Konto und App, damit der Beitritt weniger als eine Erklärung braucht.
- **Als Spieler** möchte ich meinen Namen, Avatar und eine eindeutige Farbe sehen, damit ich mich auf dem Display wiedererkenne.
- **Als Spieler** möchte ich sofort sehen, ob ich verbunden und bereit bin, damit ich nicht raten muss.
- **Als Spieler** möchte ich bei einem kurzen Funkloch dieselbe Rolle wieder aufnehmen, damit ich nicht als neuer Spieler erscheine.
- **Als Host-Spieler** möchte ich auf dem Handy spielen und gleichzeitig Start/Rematch steuern, damit kein zweites Bediengerät nötig ist.
- **Als Spieler** möchte ich eine automatisch erklärende Übungsrunde erleben, bevor Punkte zählen, damit der erste echte Versuch fair ist.
- **Als Zuschauer** möchte ich anhand von Stadt, Countdown und Ergebnis-Reveal jederzeit wissen, was passiert, ohne kleine Texte lesen zu müssen.
- **Als Spieler** möchte ich bei reduzierter Bewegung und ohne Sensoren trotzdem spielen können.

Eine Story gilt erst als fertig, wenn ihr Happy Path, Fehlerpfad, Reconnect-Verhalten und zugehöriges Test-Gate dokumentiert sind.

## 4. Originale Animation und visuelle Regie

### 4.1 Visuelles System

Die Stadt ist keine Dekoration, sondern ein Zustandsindikator: Bahnhof/Lobby, beleuchtete Spielfläche, „GO“-Signal, Ranglistenplatz und Feier haben eigene Bewegungsmotive. Eine vollflächige, geschichtete 2D-Vektorstadt nutzt Himmel mit dunklem Violett zu Pfirsich am Horizont, pastellige Art-déco-Fassaden, leuchtende Fenster, Sterne, Wolken und ein erhöhtes, animiertes Pendlerzugmotiv. Vordergrund und Overlay erhalten Kontrast; Display bleibt aus Distanz lesbar.

Regeln: lokale UI-Übergänge ca. 160–280 ms, große Szenen 400–700 ms, Ergebnis-Reveal höchstens 1,2 s; Bewegung erklärt Zustand und blockiert nie Eingaben. `prefers-reduced-motion` ersetzt Parallax, Kamerafahrt, Partikel und Zugbewegung durch Fade, Farbwechsel und klare Statuslabels. Audio ist optional und niemals die einzige Rückmeldung.

### 4.2 Storyboard: Ankommen und Lobby

1. **Frame 0:** Stadt im Abendlicht; Bahnhofsschild pulsiert langsam, QR und Code stehen ruhig und groß.
2. **Join:** Ein neuer Avatar fährt aus Richtung Bahnhof in die Lobby; bestehende Avatare nicken einmal, statt die ganze Szene neu zu laden.
3. **Ready:** Unter dem Avatar rastet ein Lichtsegment ein. Der Displaystatus wechselt gleichzeitig zu „bereit“; auf dem Handy wird der eigene Button unmittelbar bestätigt.
4. **Start:** Die Stadtbeleuchtung dimmt in drei klaren Stufen, Spielerfarben bleiben sichtbar.

**Prompt für eigene visuelle Exploration:**

> „Originale 2D-Miniaturstadt für ein lokales Browser-Partyspiel, twilight violet sky fading to vivid peach horizon, pastel art-deco buildings, warm window lights, elevated commuter train, readable silhouettes at TV distance, playful premium console mood, layered flat vector shapes, no logos, no copied characters, no photorealism, leave calm central safe area for UI, animate only state-relevant lights and train.“

### 4.3 Storyboard: Countdown und GO

1. **Prepare:** Ein Lichtband läuft vom Bahnhof zum Spielviertel und verbindet Display mit Controller.
2. **3–2–1:** Große Zahl in der Stadtmitte; jede Zahl aktiviert eine andere Fassadenlichtgruppe. Kein ruckelndes Scale-in.
3. **Uncertainty:** Nach Countdown ist eine kurze, zufällige stille Lücke sichtbar als „Bereit“ – nicht als verräterischer Timer.
4. **GO:** Ein zentraler Neonimpuls breitet sich radial aus; Stadtfenster und Controllerbutton wechseln gleichzeitig in den aktiven Zustand. Der Serverzeitpunkt bleibt maßgeblich.
5. **Early click:** Kein lauter Erfolgseffekt; die eigene Fläche wird ruhig rot markiert und erklärt „zu früh“, während andere weiter spielen.

**Prompt:**

> „Original game-show start transition in the same miniature twilight city: three crisp light beats, then an unpredictable calm pause, then one vivid neon GO burst reflected in windows and on an elevated train, high contrast, no countdown after the final beat, clear center safe area, motion must remain readable and non-blocking, reduced-motion fallback is color and opacity only.“

### 4.4 Storyboard: Ergebnis und Rematch

1. **Reveal:** Rangplätze erscheinen nacheinander von hinten nach vorne; jeder Avatar erhält eine kurze farbige Spur aus seinem Stadtviertel.
2. **Winner:** Der erste Platz bekommt einen 700-ms-Lichtkranz und eine dezente Konfettiwolke; alle anderen bleiben sichtbar.
3. **Explain:** Zeit, Frühklick oder Nicht-Teilnahme werden als kurze, verständliche Statuszeile angezeigt.
4. **Rematch:** Auf dem Host-Handy steht eine eindeutige Aktion. Nach Bestätigung fährt die Szene nicht zurück zum Start, sondern die Stadtbeleuchtung setzt die nächste Runde im selben Raum zurück.

**Prompt:**

> „Original celebratory result reveal for a browser party game: miniature twilight city, avatars and player colors remain identifiable, ranking cards arrive in a gentle stagger, winner light crown is brief and elegant, no visual overload, clear rematch state, spectator-readable at 16:9, accessible contrast, reduced-motion version uses ordered fades and no particles.“

MotionSites unter [`https://motionsites.ai/mcp`](https://motionsites.ai/mcp) dient ausschließlich als öffentliche Inspirationsquelle für Prompt- und Motion-Ideen. Premium-Inhalte, geschützte Assets, nicht verifizierter Code und eine Laufzeitabhängigkeit werden nicht verwendet.

## 5. Technischer Schnitt des ersten Spiels

### Lobby bis Ergebnis

1. Host öffnet die Anwendung und erstellt einen Raum.
2. Server erzeugt Code, interne IDs, opaken Resume-Token und einen einmaligen QR-Fragment-Hinweis.
3. Display zeigt Code/QR; Host-Handy verbindet sich und bleibt spielbarer Controller.
4. Gäste joinen, wählen Identität und setzen Ready.
5. Host startet; Server friert Beitritt für die Runde ein.
6. Server startet automatisch die Übungsrunde, sendet das zufällig verzögerte GO und beendet sie ohne Wertung.
7. Kurzer erklärender Übergang; die Wertungsrunde erhält einen neuen serverseitigen Startzustand.
8. Gültige Eingaben werden einmalig angenommen, nach Serverankunft gerankt und an berechtigte Clients als Ergebnis gesendet.
9. Host kann im selben Raum rematchen; Scores und Round-State werden nach der definierten Regel zurückgesetzt, Identitäten bleiben erhalten.

### Erweiterungspunkte für das Game-SDK

Der Reaction-Schnitt beweist bereits die notwendigen Lebenszyklusphasen: `create`, `prepare`, `practice`, `playing`, `result`, `rematch`, `cleanup`. Spätere Module müssen öffentliche Darstellung, private Spielerdaten, Controller-Schema, Input-Validierung und Ergebnisberechnung trennen. Das SDK darf keine Clientzeit oder Clientpunktzahl als Autorität akzeptieren.

### Folge-Spiel: Zahlensprung (`estimate`)

Ab zwei Spielern schätzen alle auf dem eigenen Handy eine Zahl. Das Display zeigt Frage, Einheit, verbleibende Zeit und Anzahl der abgegebenen Tipps, aber noch keine Schätzwerte. Der Server löst automatisch auf, sobald alle geantwortet haben oder **45 Sekunden** abgelaufen sind. Treffen letzte Antwort und Zeitablauf zusammen, darf nur ein Übergang zur Auflösung Punkte vergeben. Nur der Host darf danach die nächste Frage starten.

Die nächsten Tipps erhalten jeweils **+2**, auch bei Gleichstand. Die Wertung berücksichtigt außerdem einen Abzug von **−1**, einen Bonusbereich von **±20 %** und ein strenges Feld von **±10 %**. Auslöser des Abzugs und Verrechnung mit dem Bonus müssen vor der Abnahme eindeutig feststehen. Nach jeder Auflösung prüft der Server das Spielende: Ziel **11**, spätestens nach **12 Fragen**. Danach keine weitere Frage freigeben.

**Storyboard:** Während der Eingabe leuchtet pro abgegebenem Tipp ein geschlossenes Bahnhofsschließfach auf. Bei der Auflösung erscheint zuerst die Lösung auf einer Zahlengeraden, dann die beiden beschrifteten Toleranzbereiche und zuletzt alle Tipps mit Namen und Punktänderung. Bei gleicher Entfernung leuchten beide Marker gleich stark. Bei reduzierter Bewegung steht sofort die vollständige Tabelle bereit.

**Abnahme:** Lösung 100, Tipps 90 und 110: beide gleich nah, jeweils +2 für die Nähe. Zusätzlich 80/120, Werte knapp außerhalb beider Grenzen, fehlende Antwort, gleichzeitigen Timeout, Wiederaufnahme in der Auflösung, unberechtigtes Weiterklicken und Spielende vor bzw. nach Frage 12 prüfen.

**Windows-Build:** Die Clientansicht ausdrücklich als `./Estimate.tsx` importieren. Ein endungsloses `./Estimate` kann unter Windows stattdessen die Spiellogik `./estimate.ts` auflösen. Für den TypeScript-Check ohne Ausgabe `allowImportingTsExtensions` oder bei entsprechender Compiler-Unterstützung `rewriteRelativeImportExtensions` vorsehen. Den Client-Build auf Windows und Linux prüfen.

## 6. Game-Library und Avatar-System

Die Auswahl nutzt lokale Spielmotive (`public/covers`), das Titelbild den animierten Geisterexpress (`public/express.webp`). Die Schalter im Einstellungen-Pop-up (Zahnrad oben rechts) speichern reduzierte Bewegung und Vibration lokal. Haptik hängt von Browser und Hardware ab; sie signalisiert u. a. bestätigte Eingaben, Fehlstarts und Zielzoneneintritt. Rollen bleiben davon unabhängig. Der Bildschirm vibriert nie.

Gestaltungsreferenzen: [Pummel Party](https://store.steampowered.com/app/880940/Pummel_Party/) für direkte Spielauswahl und Konsequenzen auf dem Brett, [Mario Party Jamboree](https://www.nintendo.com/en-gb/Games/Nintendo-Switch-games/Super-Mario-Party-Jamboree-2591147.html) für sichtbar belohnte Runden, [Wii Party](https://www.nintendo.com/en-gb/Games/Wii/Wii-Party-283938.html) für Controller als Spielobjekte. Eine durchgängige Stadttour mit spielübergreifender Wertung ist eine mögliche Erweiterung, kein vorhandener Modus.

Die aktuelle erste Bibliothek verdrahtet zwölf unabhängige Module über denselben Room-/Controller-Vertrag: Zahlensprung mit 527 offline gespeicherten, quellengestützten Schätzfragen ohne Wiederholung pro Raum, Draw & Guess mit Fingerzeichnung, Random Challenge, Reaction Rush, Balance Master, Motion Duel, Undercover, The Spy, Saboteur, Who Would Rather?, Higher or Lower (fünf echte Vergleiche mit einem zunächst verdeckten Wert) und Fact or Fake. Das öffentliche Spielfeld bleibt frei von privaten Rollen, Begriffen und Antworten.

Spieler wählen einen farbigen Geist und können sein Gesicht selbst mit Finger oder Maus zeichnen. Zeichnungen werden kompakt validiert, auf 12.000 Zeichen begrenzt und bei `prefers-reduced-motion` statisch gezeigt. Die Darstellung nutzt Blink-, Schwebe-, Reveal- und Score-Animationen; reduzierte Bewegung bleibt vollständig bedienbar.

Die 12 Spiele nutzen einen einheitlichen Host-Start, `select`, `act`, Spielminimum, serverseitige Auswertung, automatische Auflösung bei Timeout und einen gemeinsamen Revanche-/Lobby-Weg. Am Spielende startet der Host mit „Nochmal spielen · Revanche“ direkt dieselbe Besetzung oder öffnet mit „Anderes Spiel“ die Spieleliste. Gäste warten im selben Raum. Die Fragen werden offline ausgeliefert; `import-questions.mjs` kann den Snapshot aus offenen World-Bank-/NASA-Daten regenerieren und validiert Quellen, Grenzen und Duplikate.

## 7. Definition of Done

Der erste Slice ist erst abgeschlossen, wenn:

- nur die geplanten Root-Dateien geändert wurden;
- Build und fokussierte Tests reproduzierbar bestehen;
- Display, Host-Handy und mindestens zwei weitere Controller einen vollständigen Durchlauf schaffen;
- Übung automatisch vor der Wertung erfolgt;
- GO-Verzögerung, Rang und Eingabevalidierung serverseitig sind;
- QR-Fragment einmalig, Session-Wiederaufnahme und Tokenrotation geprüft sind;
- Host-Rematch ohne Raumwechsel funktioniert;
- private Daten nicht im öffentlichen Snapshot auftauchen;
- Reduced-Motion, Touch-Fallback und sichtbare Fehlerzustände geprüft sind;
- Produktion mit HTTPS/WebSocket-Upgrade und datensparsamen Logs dokumentiert werden kann.

Keine Implementierung wird vor Abschluss dieses Plan-/Protokollpaares als „fertige Plattform“ bezeichnet. Der nächste zulässige Schritt ist die Umsetzung des Root-Slices, nicht die gleichzeitige Ausweitung auf Undercover, Motion Duel oder Workspace-Infrastruktur.

Bei Saboteur kennt nur der Saboteur die Falle. Die Crew erhält zwei unterschiedliche Beobachtungen, die erst zusammen auf die riskante Option zeigen. Bei der Auflösung erfahren alle den Grund. Fact or Fake erklärt nach der Abstimmung den Denkfehler hinter der Behauptung.

Random Challenge vergibt Punkte für erratene geheime Begriffe statt per Jury. Draw & Guess akzeptiert ausgewählte Synonyme. Zahlensprung wechselt die Einheit, solange eine andere verfügbar ist. Bei Who Would Rather? folgt zu zweit nach zwei Stimmen eine verdeckte Tipp-Runde. Undercover und The Spy eröffnen das Gespräch mit einer konkreten Hinweisaufgabe. Reaction Rush zeigt vor dem gewerteten Start eine HALT-Finte. In Balance Master wandert die Zielzone; in Motion Duel können alle gleichzeitig punkten. Build & Break bietet in jeder Hand mindestens ein Hilfsmittel und eine Falle.

## Insel-Party (`island`)

Auf dem großen Bildschirm „Party starten“, den Host-QR mit dem Handy öffnen und in der Spielauswahl **Insel-Party** wählen. Ein bis vier Menschen spielen mit; freie Plätze werden mit Bots besetzt. Das gemeinsame Ziel ist der Vulkan auf Feld 50. Der Bildschirm zeigt das Brett, das Handy die persönlichen Eingaben. Im Menü „Steuerung“ lässt sich die Bewegungserkennung per Nutzeraktion kalibrieren. Ohne Sensorfreigabe bleibt Touch verfügbar. Für Sensoren auf einem echten Handy die Website über HTTPS öffnen; eine lokale HTTP-LAN-Adresse reicht dafür nicht zuverlässig.

Der Modus verwendet die bestehende Socket.IO-Verbindung, Raumcodes und Resume-Tokens. Es gibt keinen separaten WebRTC-/TURN-Dienst und keine Live-KI im Spiel. Der sichtbare Host-Controller meldet sich alle 30 Sekunden und bei Rückkehr. Zwei Minuten nach dem letzten Signal schließt nur sein Raum; vor Host-Beitritt gilt dieselbe Frist ab Erstellung. Eine aktive Partie hat kein Zeitlimit. Serverneustarts beenden wie bisher die Räume.

## Sportduelle: Tennis und Strandvolleyball

Zwei Spieler, ein gemeinsamer Bildschirm, erster auf f?nf Punkte. Im Court-Duell kommt der Schlag nach dem Aufsprung; beim Strandvolleyball folgen Annahme und Schmetterschlag auf demselben Handy. Der gelbe Ball markiert das Trefferfenster. Pro Ballkontakt z?hlt nur der erste Versuch. L?ngere Ballwechsel werden schneller.

Im Raum die Sportart w?hlen und beide Controller verbinden. Bewegung auf jedem Handy ?ber HTTPS freigeben, das Ger?t mit Display nach oben auf eine ruhige Tischfl?che legen, dann aufnehmen, kurz innehalten und einen bequemen Probeschwung machen. Nach beiden Bereitschaftsmeldungen beginnt die Partie. Die Ruhephase korrigiert den Gyro-Nullpunkt; der Probeschwung bestimmt die pers?nliche Ausl?seschwelle. Sensordaten bleiben auf dem Handy. Erkannt wird der Zeitpunkt des Schwungs, nicht die absolute Position des Schl?gers im Raum. Neu kalibrieren oder auf Touch wechseln ist jederzeit w?hrend des Spiels m?glich.

Nach der Kalibrierung fliegen beide Spielergeister in die Arena. W?hrend des dreisek?ndigen Countdowns sind Schl?ge gesperrt. R?ckschlag, Annahme und Schmetterschlag haben eigene Posen; zu fr?he Versuche sind sichtbar, bringen aber keinen Treffer. Die Einstellung f?r reduzierte Bewegung l?sst die Ansagen und Spielsignale stehen.

### Bowling (1–12 Personen)

Alle spielen gleichzeitig zehn Frames. Ziele seitlich auf dem Touchpad oder aktiviere die Neigung über HTTPS. Halte das Handy zur Kalibrierung ruhig und fest, neige es danach leicht zur Seite. Wische auf dem Pad nach oben und lass los. Das Wischtempo bestimmt die Rollgeschwindigkeit auf der 3D-Bahn. Die goldenen Zonen bringen bei vollem Dreieck einen Strike. Der gemeinsame Bildschirm zeigt den letzten Wurf. Sensorwerte bleiben auf dem Handy.

Jeder Pin zählt einen Punkt. Ein Strike (X) zählt die nächsten zwei Würfe zusätzlich, ein Spare (/) den nächsten. Der Zwischenstand enthält bereits gespielte Boni. Im zehnten Frame gibt es dafür zwei bzw. einen Zusatzwurf. Höchste Summe gewinnt, maximal 300 Punkte.

### Kegelgasse und Glühgrün (2–12 Personen)

Alle spielen gleichzeitig auf dem Handy. Nach drei Bahnen gewinnt die höchste Gesamtpunktzahl; Gleichstände teilen den Sieg. Der Host startet die nächste Bahn und kann eine Bahn vorzeitig schließen.

- **Kegelgasse:** Pro Bahn haben alle dieselbe Kegelaufstellung und zwei Würfe. Ein Wisch räumt die gewählte Spur und, falls vorhanden, je einen Kegel auf den beiden Nachbarspuren ab. Jeder gefällte Kegel zählt einen Punkt.
- **Glühgrün:** Ein Putt pro Bahn. Wische von unten nach oben: Die Zuglänge bestimmt die Puttkraft. Genau getroffen gibt es zehn Punkte; je zwei Einheiten Abweichung (aufgerundet) kosten einen Punkt, bis auf null.

### Baseball: Flutlicht-Duell
Zwei Handys sind Wurf- und Schlagcontroller. Bewegung über HTTPS freigeben, das Handy flach ablegen, dann mit einem lockeren Probeschwung kalibrieren. Das Gerät festhalten, nicht loslassen. Vor dem Wurf seitlich neigen oder beim Wurf drehen: ab 20 Grad entsteht eine Links- oder Rechtskurve. Das gemessene Schwungtempo unterscheidet langsamen Ball, Standardball und Fastball. Die Schlagperson schwingt beim Eintreffen am Zielring; ein Treffer zählt einen Run. Nach jedem Wurf wechseln die Rollen, nach sechs Würfen endet das Duell. Touch ersetzt beide Gesten ohne Sensorfreigabe. Bei reduzierter Bewegung ersetzt „Jetzt schlagen!“ die Ballanimation.

### Korbnacht (Basketball, 2–12 Personen)

Alle werfen auf ihrem Handy fünfmal. Tippe, wenn der Zeiger in der markierten Korbzone steht: Ein Zweier trifft bei 34–66, ein Dreier bei 42–58. Ein Fehlwurf zählt null. Der TV zeigt den Zwischenstand. Sind alle fertig oder beendet der Host die Partie vorzeitig, gewinnt die höchste Punktzahl; Gleichstände teilen den Sieg.

### Tischtennis
Zwei Handys steuern je einen Schläger per Touch oder kalibriertem Bewegungssensor. Auf dem Hauptbildschirm den Aufsprung abwarten und einmal zurückschlagen. Ein verpasster Ball bringt dem Gegenüber einen Punkt. Der Aufschlag erfolgt automatisch und wechselt alle zwei Punkte, ab 6:6 nach jedem Punkt. Wer mindestens sieben Punkte und zwei Punkte Vorsprung hat, gewinnt.

### Runenklingen (2 Personen)
Beide wählen auf ihrem Handy geheim Sonne, Mond oder Stern. Sonne gewinnt gegen Mond, Mond gegen Stern und Stern gegen Sonne. Gleiche Runen bringen keinen Punkt. Nach fünf Runden gewinnt der höhere Punktestand; ein Gleichstand bleibt bestehen. Das Display zeigt die Auflösung im Runenring. Touch funktioniert immer. Optional auf dem Handy „Kippen aktivieren und kalibrieren“ wählen, das Gerät kurz ruhig halten, dann leicht nach links (Sonne), vor/zurück (Mond) oder rechts (Stern) kippen und kurz halten. Vor der nächsten Wahl zur Mitte zurückkehren. Bei reduzierter Bewegung bleiben Ergebnis und Punktestand ohne Animation sichtbar.

## Federflug-Badminton

Zwei Handys steuern je einen Schläger per Touch oder kalibriertem Schwung. Sobald die Halle den Schlag anzeigt, spielt ein früher Treffer einen schnellen Smash, ein später Treffer einen hohen Clear. Pro Anflug zählt nur der erste Versuch. Ein verpasster Rückschlag gibt dem Gegenüber einen Punkt; bei fünf Punkten endet das Duell.
Die Federflug-Halle hat ein eigenes Hallenfeld mit Dachträgern und Netz. Countdown, Schlaganzeige und Siegerehrung bleiben auch bei reduzierter Bewegung lesbar.

**Bewegungswurf in Korbnacht:** Optional auf einem HTTPS-Handy „Bewegungswurf aktivieren“, flach kalibrieren und einen kurzen Probeimpuls machen. Im Zielfenster das Handgelenk kurz kippen, das Handy dabei festhalten und nie loslassen. Der Wurfknopf bleibt ohne Freigabe oder bei fehlendem Gyroskop verfügbar. Auf dem TV fliegt der zuletzt geworfene Ball durch den 3D-Platz. Auf dem Handy zeigt das Wischpad Richtung und Kraft an: Von unten eine halbe Pad-Höhe gerade nach oben wischen und loslassen. Für einen Treffer müssen Richtung und Kraft im Zielfenster liegen. Bei reduzierter Bewegung bleiben Wurfbahn und Ergebnis statisch sichtbar.

### Sportarenen und Handy-Steuerung

Die zwölf eigenständigen Sport- und Bewegungsspiele zeigen ihre Spielfelder in WebGL. Die Sportcover sind lokale Aufnahmen der Spielszenen. Außenplätze verwenden den Abendhimmel der GameCity-Skyline; Innenräume haben einen eigenen Hintergrund. Tischtennis spielt in einer Vereinshalle, Badminton im Federflug-Depot, Tennis beim Clubhaus und Volleyball am bewachten Strand. Basketball liegt im Park, Baseball im kleinen Flutlichtstadion und Bowling in einer Halle mit drei Bahnen. Glühgrün liegt in einem Küstengarten, die Kegelgasse in einer Holzhalle. Windbucht, Kristallarena und Runenobservatorium bilden die Orte der übrigen Bewegungsspiele. Die Wisp-Spieler in den Netzarenen tragen ihre Lobbyfarben.

Tischtennis, Basketball und Bowling verwenden Meter als Szeneneinheit. Der Tisch ist 2,74 m lang, der Basketballkorb hat 45 cm Innendurchmesser und der vordere Pin steht 18,29 m hinter der Foullinie. Beim Bowling folgt die Kamera der Kugel bis zum Pinfall. Bei reduzierter Bewegung wechselt sie direkt zur Ergebnisansicht.

Bei Tischtennis, Tennis, Badminton und Volleyball startet weder der Countdown noch der Punktestand einen Aufschlag. Der aufschlagende Spieler wischt auf dem Controller oder bewegt das kalibrierte Handy; erst dann fliegt der Ball zur Gegenseite. Eine seitliche Wischbewegung bestimmt das Ziel. Nach dem Punkt wartet das Spiel wieder auf einen manuellen Aufschlag. Mit Tastatur ist das aktive Feld ebenfalls bedienbar. Kegelgasse und Glühgrün unterstützen Aufwärtswischen und eine alternative Eingabe ohne Geste.
