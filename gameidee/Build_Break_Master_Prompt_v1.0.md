# BUILD & BREAK – Master-Funktionsreferenz v1.0
**Arbeitsname, nicht final.** Diese Unterlage ist als direkte Übergabe an einen Gameplay-/Coding-Agenten gedacht. Sie definiert die Funktion eines neuen Spiels innerhalb der bestehenden Website. Optische Identität und finale Art Direction bleiben ausdrücklich offen.

## 0. Auftrag an den übernehmenden Agenten
Du sollst ein neues, eigenständiges Partyspiel-Modul in die bereits bestehende Website integrieren. Es ist kein Ersatz für die Website und keine neue, separat gestartete Plattform. Beginne mit einer technischen Bestandsaufnahme des vorhandenen Repositories, der bestehenden Lobby, Spielersitzungen, QR-Beitrittslogik, Netzwerkarchitektur, Hosting- und Asset-Pipeline. Baue keine zweite Lobby-/Account-/Session-Infrastruktur, wenn die Website bereits geeignete Systeme bereitstellt.

Das Spiel ist funktional vom Build-and-Race-Prinzip von Ultimate Chicken Horse inspiriert: Spieler verändern gemeinsam einen Hindernisparcours und versuchen anschließend, ihn selbst zu bewältigen, während sie Gegnern Hindernisse in den Weg legen. Übernimm nur die abstrakte Mechanikfamilie. Kopiere keine Figuren, Namen, Grafiken, Levels, Sounds, UI-Screens oder geschützte Inhalte. Entwickle ein eigenes Spielmodul und eigene Regelwerte.

**Wichtigste Produktvorgabe:** Der große Bildschirm ist die gemeinsame Spielwelt. Jedes Smartphone ist der persönliche Controller und zugleich ein situationsabhängiger Zusatzbildschirm: Inventar und Baueditor in der Bauphase, Steuerung und persönlicher Status während des Rennens, private Auswertung nach der Runde. Die beiden Screens müssen synchron eine zusammenhängende Spielerfahrung bilden.

### Grenzen der Verantwortung
- Definiere und implementiere Spiellogik, Rundenfluss, Physik, Regeln, Eingaben, Netzwerkzustände, Feedback-Ereignisse und Tests.
- Lasse visuellen Stil, Figurenform, Farbwelt, Typografie, Animation-Art-Direction, Partikelstil und endgültige UI-Gestaltung offen. Verwende dafür klare Platzhalter und semantische Zustände.
- Die Spielansicht ist funktional eine seitliche Plattform-Strecke mit 2D-Kollisions-/Bewegungsebene. Ob sie final 2D, 2.5D oder 3D gerendert wird, entscheidet der zuständige Design-/Frontend-Agent, solange Lesbarkeit und Physikprojektion erhalten bleiben.
- Verwende keine externe KI zur Laufzeit für Spiellogik. KI-Modelle sind Entwicklungswerkzeuge für Recherche, Code, Konzeptgrafiken, Animationstests, Audio und Qualitätssicherung.

## 1. Produktdefinition
**Arbeitstitel:** Build & Break. **Genre:** Multiplayer-Build-and-Race-Partyspiel. **Spielerzahl:** 1–4 menschliche Spieler; freie Plätze werden mit Bots aufgefüllt. **Matchdauer:** Zielwert 15–20 Minuten. **Standardmatch:** maximal 8 Runden oder bis ein Spieler 12 Punkte erreicht. **Plattform:** bestehende Website im Browser; Hauptansicht auf Laptop/TV, ein Smartphone pro Spieler.

### Kernfantasie
Alle bauen gemeinsam eine Strecke, die Runde für Runde verrückter und gefährlicher wird. Jeder will die Strecke für andere schwieriger machen, muss aber selbst noch ans Ziel kommen. Das Spiel erzeugt kurze, klare Geschichten: „Meine Falle hat zwei erwischt“, „Ich habe meine eigene Rampe gebraucht“, „Du bist nur wegen meiner Brücke ins Ziel gekommen“.

### Kernschleife
Lobby → Streckenüberblick → private Kartenwahl → rotierende Bau-/Platzierungszüge → Strecken-Flyby → synchroner Countdown → gleichzeitiges Rennen → Auswertung/Charakterreaktionen → nächste Runde → Match-Ende/Rematch.

## 2. Referenzprinzip und Eigenständigkeit
Ultimate Chicken Horse beschreibt offiziell einen Party-Plattformer, in dem Spieler den Level während des Spiels aufbauen, Fallen platzieren und anschließend versuchen, das Ziel zu erreichen; die offizielle Store-Seite nennt Online-/lokales Spiel bis vier Personen sowie anpassbare Regeln. Der Entwickler-Support dokumentiert konfigurierbare Punkte, Platzierungszeit, Laufzeit, Respawns, Teile pro Runde und unterschiedliche Punktarten. Diese Funktionen dienen als Referenz für die Mechanikbreite, nicht als Blaupause für identische Regeln.

Für das neue Modul gelten eigene Werte und Erweiterungen: Smartphone-Baueditor, private Item-Hand, serverseitige Platzierungsvalidierung, optionale Bewegungssteuerung, persönliche Controller-Statusanzeige, eigene Wertungsmischung und definierte Reconnect-/Bot-Übergänge.

## 3. Einbindung in die bestehende Website
- Das Spiel erscheint als zusätzlicher Modus/Eintrag in der bestehenden Website.
- Bestehende Nutzer-, Lobby-, QR-Code-, Raumcode- und Verbindungslogik prüfen und wiederverwenden.
- Bestehende Website-Routen und andere Spiele dürfen nicht beschädigt oder ersetzt werden.
- Modulspezifische Assets, Konfiguration und Spielzustände isolieren; keine globalen Styles oder Eventhandler unkontrolliert verändern.
- Der Hauptbildschirm hostet die Darstellung. Smartphones verbinden sich als individuelle Controller über die bestehende Session.
- Bei fehlender QR-Funktion darf eine bereits bestehende Beitrittsmethode wiederverwendet werden; keine zweite konkurrierende Methode erfinden.

### Technische Bestandsaufnahme vor Coding
1. Repositorystruktur, Framework, Buildsystem und Routing erfassen. 2. Bestehende Spiele und deren Modulgrenzen analysieren. 3. Lobby-/Session-/Player-ID-/QR-System finden. 4. Realtime-Kanal, WebSocket/WebRTC/Relay und Serverautorität prüfen. 5. Asset-/Audio-/Konfigurationspipeline prüfen. 6. Tests, Deployment und Performance-Budget dokumentieren. 7. Integrationsplan mit Dateien, Abhängigkeiten, Risiken und Etappen vorlegen. Erst danach implementieren.

## 4. Plattform- und Bildschirmaufteilung
### Hauptbildschirm
- Zeigt für alle Teilnehmer denselben öffentlichen Spielzustand: Lobby, Strecke, Bauvorgänge, Flyby, Rennen, Figuren, Treffer, Timer, Ziel und Rangliste.
- Während Bauzügen ist klar erkennbar, welcher Spieler gerade platziert, welches Objekt ausgewählt ist und ob die Position gültig ist.
- Während des Rennens werden alle Figuren so lange wie möglich gemeinsam sichtbar gehalten. Bei großen Distanzen: dynamischer Zoom oder begrenzte Kameraaufteilung; keine Figur darf unbemerkt aus dem Spiel verschwinden.
- Persönliche geheime Kartenwahl bleibt bis zur Platzierung nur auf dem jeweiligen Handy sichtbar.

### Smartphone
- Lobby: Beitrittsstatus, Ready, Spieleridentität, Sensor-/Verbindungsstatus.
- Draft: drei große Item-Karten mit Name, Funktionssymbol, kurzer Wirkungsbeschreibung und Seltenheit/Typ, wenn relevant.
- Bauzug: touchfreundlicher Mini-Levelplan, ausgewähltes Objekt als Ghost, Ziehen/Tippen zum Positionieren, Drehen, Spiegeln falls erlaubt, Abbrechen und Bestätigen.
- Rennen: große Links-/Rechts-Steuerung oder virtueller Stick, großer Sprungknopf, optionale Aktionsfläche; Status wie Schild, Sternmarke, Knockout und Timer.
- Ergebnis: persönliche Punkte, Zielzeit, Fallenzähler und kurze Erklärung jeder Wertung.
- Das Handy ist kein bloßer Button-Sender. Es ist ein kleiner, auf die aktuelle Phase angepasster Begleitbildschirm; es darf aber nie das Hauptspielgeschehen duplizieren oder den Spieler mit Informationen überladen.

## 5. Match- und Rundenablauf
### 0. Beitritt und Lobby
Die bestehende Website bleibt Host. Ein Spieler startet das neue Spielmodul, weitere Spieler treten über denselben Sitzungs-/QR-Flow bei. 1–4 menschliche Spieler; freie Plätze können mit Bots gefüllt werden.
- Jeder Controller wird einem stabilen playerId zugeordnet.
- Lobby zeigt verbundene Spieler, Ready-Status, Latenz-/Sensorstatus und Bot-Slots.
- Spielstart nur, wenn mindestens ein Mensch und mindestens ein Gegner vorhanden sind.
- Bei Verbindungsabbruch kurze Reconnect-Frist; danach übernimmt Bot den Slot, der menschliche Spieler darf zurückkehren.
### 1. Streckenüberblick
Der Hauptbildschirm zeigt die Start-Ziel-Strecke in einer lesbaren Seitenansicht. Die Kamera fährt einmal über die Basiskonstruktion. Auf den Handys erscheinen persönliche Steuerungs- und Statushinweise.
- Alle Spieler sehen dieselbe Strecke und dieselben permanenten Bauteile.
- Einfacher Streckenplan auf dem Handy dient der Orientierung, nicht als zweites Vollspiel.
- Startzone, Zielzone und sichere Grundroute sind sichtbar markiert.
### 2. Kartenwahl / Draft
Jeder Spieler erhält privat drei Baukarten. Er wählt eine Karte. Die Auswahl wird auf dem Handy bestätigt und auf dem Hauptbildschirm erst beim Platzieren öffentlich.
- Kartenverteilung stammt aus einem serverseitigen, konfigurierbaren Deck.
- Kein Spieler erhält ausschließlich unbrauchbare Karten: jede Hand enthält mindestens ein Grund-/Utility-Element.
- Doppelte identische Fallen werden pro Runde begrenzt.
- Pick-Timer: Standard 6 Sekunden; bei Ablauf automatische Wahl nach einem nachvollziehbaren Prioritätsalgorithmus.
### 3. Platzierung
Die Spieler platzieren nacheinander. Die Reihenfolge rotiert von Runde zu Runde, damit niemand dauerhaft den Vorteil des letzten Zuges hat.
- Standard-Platzierungszeit 8 Sekunden je Spieler.
- Telefon: Karte, Mini-Level, Drag/Tip zur Platzierung, Drehen, Spiegeln (falls erlaubt), Abbrechen und Bestätigen.
- Hauptbildschirm: zeigt den Spieler-Cursor, das Ghost-Objekt, den Einrastpunkt und Validierungsstatus.
- Ungültige Positionen werden nicht serverseitig angenommen; klare Fehlerursache wird zurückgemeldet.
- Wenn Timer abläuft, platziert das System an einem sicheren Standardanker oder verwirft die Karte nach Modusregel.
### 4. Strecken-Flyby
Nach allen Platzierungen zeigt die Hauptkamera die gesamte Strecke und spielt die Bewegungsbahnen dynamischer Teile vor.
- Dauer 4–6 Sekunden.
- Jede neu platzierte Falle bekommt eine kurze, eindeutige Sichtbarkeitsmarkierung.
- Auf den Handys: 'Strecke ansehen' plus persönliche Karte des eigenen platzierten Objekts.
### 5. Rennstart
Alle Figuren stehen am selben Start. Ein synchroner Countdown startet die Simulation.
- Countdown 3–2–1 mit identischem Server-Zeitstempel für alle.
- Handy zeigt die eigenen Steuerelemente und optional einen sehr kleinen Fortschritts-/Statusbereich.
- Erste Eingaben vor GO werden gepuffert oder verworfen, aber nicht vorzeitig ausgeführt.
### 6. Rennen
Alle Spieler laufen gleichzeitig durch denselben Kurs. Ziel ist das Erreichen des Ziels, während man Fallen ausweicht und eigene platzierte Elemente taktisch ausnutzt.
- Rennzeit Standard 55 Sekunden; bei Moduswahl konfigurierbar.
- Server ist autoritativ für Kollisionen, Treffer, Tod, Sammelobjekte, Zielkontakt und Punkte.
- Hauptbildschirm hält alle Spieler so lange wie möglich im Bild; bei großer Distanz dynamischer Zoom oder segmentierte Kamera.
- Nach Knockout bleibt die Figur im Zuschauerzustand; das Handy zeigt Ergebnis und verlässliche Statusrückmeldung.
### 7. Ergebnis
Die Runde wird erst abgeschlossen, wenn alle Spieler fertig/ausgeschieden sind oder der Timer abläuft.
- Hauptbildschirm zeigt Rangfolge, Zielzeiten, Knockouts, Fallen-Auslöser und Punkte.
- Handy zeigt die persönliche Auswertung: eigener Lauf, platzierte Elemente, ausgelöste Fallen, verpasste Chancen.
- Figuren reagieren unterschiedlich auf Sieg, Niederlage, knappen Fehler, eigene Falle und gegnerischen Knockout.
### 8. Nächste Runde / Spielende
Die Strecke bleibt grundsätzlich erhalten und wächst weiter. Nach 8 Runden oder Erreichen des Zielpunktestands endet das Match.
- Rundenlimit Standard 8; Punkteziel Standard 12.
- Bei zwei Runden ohne Zielankunft wird ein neutraler Rettungsanker/zusätzlicher Plattform-Pick aktiviert.
- Am Matchende: Gesamtrangliste, Statistiken, Rematch und Zurück zur Website-Lobby.

## 6. Baueditor und Platzierungsregeln
### Touch-first Bedienung
- Spieler wählt eine Karte und platziert sie per Drag oder Tap auf einem vereinfachten Streckenplan. Auf kleinen Displays muss die Touch-Zielgröße ausreichend groß sein; Präzision darf nicht von winzigen Griffpunkten abhängen.
- Mini-Levelplan darf zoomen und verschieben, bleibt aber eine vereinfachte 2D-Projektion der Hauptstrecke. Die aktuelle Bauzone wird hervorgehoben.
- Drehung in erlaubten Schritten über einen gut erreichbaren Button; optionales Spiegeln nur bei Objekten, die es unterstützen.
- Ghost-Preview zeigt Snap-Punkt, Kollision, Wirkungskorridor und Gültigkeit. Bestätigen ist erst nach Servervalidierung endgültig.
- Spieler kann vor Bestätigung jederzeit abbrechen. Nach Bestätigung bleibt die Platzierung bis zur nächsten Regelphase bestehen; keine stille lokale Abweichung.

### Platzierungsvalidierung
1. Position innerhalb der erlaubten Baugrenzen. 2. Keine Überlappung mit Start-/Zieltriggern oder geschützten Spawnbereichen. 3. Kollisions-/Ankerregeln des Objekts erfüllt. 4. Gefahrenbereich und Bewegungsbahn liegen innerhalb des Spielraums. 5. Sichtbare Warnung und tatsächlicher Trefferbereich stimmen überein. 6. Die Grundstrecke bleibt grundsätzlich lösbar. 7. Kein Objekt kann einen Spieler dauerhaft in einem nicht auflösbaren Zustand festsetzen. 8. Server akzeptiert Platzierung nur einmal pro placementId.

### Fairness-Regeln
- Eine sichere Baseline-Route bleibt als Lösungsweg erhalten, auch wenn sie durch neue Hindernisse riskanter wird.
- Keine tödliche Falle direkt in der Spawnzone. Zielzone bleibt frei von untelegraphierten One-Shot-Hazards.
- Dynamische Fallen zeigen Bewegungsbahn und Auslösebereich im Strecken-Flyby.
- Pro Runde gibt es eine Obergrenze für direkt tödliche Items und wiederholte identische Fallen in einem engen Abschnitt.
- Nach zwei Runden ohne Zielankunft wird ein neutrales Rettungselement in die Kartenauswahl aufgenommen.

## 7. Bauobjekt-Bibliothek (24 Startobjekte)
### Grundplattformen
#### 01 · Kurzplanke
**Wirkung:** Eine kurze, statische Plattform zum Überbrücken kleiner Lücken.
**Platzierung:** Raster-Snap; 1–2 Rasterzellen breit; nur innerhalb freigegebener Bauzonen.
**Fairness / Validierung:** Kann eine sichere Route ergänzen oder einen Sprung vereinfachen. Keine Kollisionsüberlappung mit Start-/Zieltriggern.
**Gegenplay:** Längerer Umweg oder Sprung über die Planke.
#### 02 · Langplanke
**Wirkung:** Eine längere statische Plattform, die mehrere Lücken überspannt.
**Platzierung:** Raster-Snap; feste Länge; darf nur an erlaubten Ankerpunkten platziert werden.
**Fairness / Validierung:** Nicht als vollständige Decke über Start oder Ziel platzierbar. Der Validierer prüft, dass sie keine harte Sperre erzeugt.
**Gegenplay:** Unterqueren oder einen alternativen Höhenweg nehmen.
#### 03 · Schrägrampe
**Wirkung:** Eine Rampe verändert Höhe und Sprungwinkel und eröffnet alternative Linien.
**Platzierung:** Drehung in 90-Grad-Schritten; Spiegeln optional; Kollision wird vor Bestätigung angezeigt.
**Fairness / Validierung:** Grenzt an begehbare Flächen; keine extremen Winkel, die die Physik umgehen.
**Gegenplay:** Mit Anlauf hochlaufen oder die Rampe als Sprungschanze verwenden.
#### 04 · Einwegplattform
**Wirkung:** Von unten durchlässig, von oben landbar; erlaubt vertikale Wege.
**Platzierung:** Einrastbar auf Höhenankern; Vorschau zeigt Durchlassrichtung.
**Fairness / Validierung:** Einweg-Richtung muss in der Platzierungsvorschau deutlich markiert sein.
**Gegenplay:** Von unten durchspringen oder von oben aufsetzen.
#### 05 · Förderband
**Wirkung:** Eine Plattform verschiebt Läufer kontinuierlich nach links oder rechts.
**Platzierung:** Richtung vor Platzierung umschaltbar; Stärke aus Balancing-Konfiguration.
**Fairness / Validierung:** Keine Beschleunigung über den zulässigen Physikbereich; darf Spieler nicht direkt in einen untelegraphierten Kill schieben.
**Gegenplay:** Gegen die Laufrichtung steuern oder rechtzeitig abspringen.
#### 06 · Fahrstuhlplattform
**Wirkung:** Eine bewegliche Plattform pendelt zwischen zwei Positionen.
**Platzierung:** Nur an markierten Schienenankern; Höhe und Tempo aus Preset.
**Fairness / Validierung:** Bewegungsweg darf keine Start-/Zielzone schneiden; Bewegungsbahn wird vor dem Rennen angezeigt.
**Gegenplay:** Bewegung beobachten und im passenden Moment aufspringen.
### Sprung & Bewegung
#### 07 · Sprungfeder
**Wirkung:** Ein klarer Impuls katapultiert Figuren nach oben oder schräg.
**Platzierung:** Drehbar in 90-Grad-Schritten; Zielrichtung im Ghost-Preview.
**Fairness / Validierung:** Der Impuls ist berechenbar und darf keine unsichtbare Soforttötung erzeugen.
**Gegenplay:** Feder meiden oder absichtlich für einen Shortcut nutzen.
#### 08 · Hüpfkissen
**Wirkung:** Ein weicher Bounce-Punkt mit wiederholbarem Sprungimpuls.
**Platzierung:** Kleine Auflagefläche; Snap auf Plattformen.
**Fairness / Validierung:** Effektstärke begrenzt; kein unendlicher Bounce-Loop.
**Gegenplay:** Timing nutzen; nach dem ersten Kontakt direkt weitersteuern.
#### 09 · Pendelseil
**Wirkung:** Ein Seil schwingt zwischen zwei festen Punkten und kann zum Übersetzen dienen.
**Platzierung:** Zwei Befestigungsanker erforderlich; Vorschau zeigt Schwingradius.
**Fairness / Validierung:** Schwingkreis darf nicht außerhalb der Levelgrenzen geraten.
**Gegenplay:** Im richtigen Moment greifen/abspringen; alternativ darunter vorbeilaufen.
#### 10 · Kletternetz
**Wirkung:** Ein vertikaler Kletterabschnitt, der eine alternative Route eröffnet.
**Platzierung:** Nur vertikal; an Wand- oder Plattformanker.
**Fairness / Validierung:** Klettertempo konfigurierbar; keine unendliche sichere Warteposition nahe der Ziellinie.
**Gegenplay:** Klettern oder eine schnellere, gefährlichere Sprungroute nehmen.
#### 11 · Wandgriff
**Wirkung:** Ein kurzer Abschnitt, an dem Figuren für begrenzte Zeit haften oder entlangklettern.
**Platzierung:** Nur an senkrechten Flächen; maximal definierte Länge.
**Fairness / Validierung:** Griffdauer und Cooldown verhindern, dass Spieler unbegrenzt stehen bleiben.
**Gegenplay:** Wandroute nutzen oder mit Sprung überspringen.
#### 12 · Temposchleuse
**Wirkung:** Ein durchquerbares Tor gibt kurz einen Geschwindigkeitsschub.
**Platzierung:** Ausrichtung und Aktivierungsrichtung sichtbar; begrenzte Breite.
**Fairness / Validierung:** Boost darf Sprung-/Kollisionschecks nicht überspringen; keine Kettenbeschleunigung über Grenzwert.
**Gegenplay:** Für den schnelleren Weg nutzen, aber Landung vorbereiten.
### Gefahren & Fallen
#### 13 · Stachelstreifen
**Wirkung:** Ein statischer Bodenhazard mit klarer Gefahrenfläche.
**Platzierung:** Auf Bodenankern; Länge begrenzt; nicht direkt an Spawn platzierbar.
**Fairness / Validierung:** Trefferfläche deckt sich exakt mit sichtbarem Modell; mindestens ein alternativer Weg bleibt.
**Gegenplay:** Überspringen oder über eine neue Plattform umgehen.
#### 14 · Drehklinge
**Wirkung:** Eine rotierende Gefahrenfläche mit rhythmisch lesbarem Bewegungsbogen.
**Platzierung:** Winkel/Anker vorgegeben; Drehgeschwindigkeit aus Preset.
**Fairness / Validierung:** Drehbahn und Trefferbereich werden im Vorschaufenster gezeigt; keine spontane Richtungsumkehr.
**Gegenplay:** Rotationsrhythmus lesen und durch die Lücke laufen.
#### 15 · Fallhammer
**Wirkung:** Ein Hammer fällt nach Auslösung auf eine markierte Zone.
**Platzierung:** Nur an Deckenankern; Auslösezone sichtbar.
**Fairness / Validierung:** Vor Einschlag verpflichtender Warnimpuls; Mindest-Warnzeit aus Konfiguration.
**Gegenplay:** Auslösezone verlassen, bevor der Hammer landet.
#### 16 · Flammenstoß
**Wirkung:** Ein periodischer Feuerstoß blockiert kurz einen Korridor.
**Platzierung:** Wand- oder Bodenanker; Takt und Dauer konfigurierbar.
**Fairness / Validierung:** Aufwärm-/Warnphase muss sichtbar und hörbar sein; kein permanenter Feuerstrahl im Standardmodus.
**Gegenplay:** Feuerzyklus abwarten oder im sicheren Fenster passieren.
#### 17 · Pfeilwerfer
**Wirkung:** Ein Werfer schickt in festen Abständen ein Projektil über eine Linie.
**Platzierung:** Schussrichtung über Drehknopf; Schussbahn als Preview.
**Fairness / Validierung:** Projektilgeschwindigkeit und Trefferfläche fair; Schusskadenz begrenzt.
**Gegenplay:** Deckung nutzen oder zwischen zwei Schüssen springen.
#### 18 · Presswand
**Wirkung:** Zwei Flächen schließen kurz einen Durchgang und öffnen wieder.
**Platzierung:** Nur in freigegebenen Wandspalten; Schließrhythmus sichtbar.
**Fairness / Validierung:** Warnleuchten/Audio-Vorlauf; niemals permanent verschlossen.
**Gegenplay:** Zeitfenster abpassen oder auf den oberen Weg wechseln.
### Status, Rätsel & Sammeln
#### 19 · Klebefeld
**Wirkung:** Verlangsamt die Figur beim Betreten für eine kurze Zeit.
**Platzierung:** Flache Bodenfläche; Größe begrenzt.
**Fairness / Validierung:** Verlangsamung ist zeitlich begrenzt; keine Kombination, die Bewegung vollständig sperrt.
**Gegenplay:** Umgehen oder mit genug Vorlauf hindurchlaufen.
#### 20 · Winddüse
**Wirkung:** Ein sichtbarer Luftstoß schiebt Figuren in eine Richtung.
**Platzierung:** Richtung und Kraft einstellbar; Luftkorridor als Preview.
**Fairness / Validierung:** Darf Spieler nicht durch feste Geometrie drücken; Kraft gedeckelt.
**Gegenplay:** Gegensteuern oder Windstoß als Sprunghilfe nutzen.
#### 21 · Sternmarke
**Wirkung:** Ein optionales Sammelobjekt für Zusatzpunkte.
**Platzierung:** Nur an freigegebenen Sammelankern; maximal eine wertende Marke pro Person/Runde.
**Fairness / Validierung:** Wert und Status werden serverseitig verbucht; kein exklusiver Spawn-Vorteil.
**Gegenplay:** Risiko gegen Zusatzpunkt abwägen.
#### 22 · Schutzblase
**Wirkung:** Ein einmaliger Schutz gegen einen Treffer oder eine Falle.
**Platzierung:** Als aufnehmbares Objekt oder seltene Platzierkarte.
**Fairness / Validierung:** Nur ein Schutzstatus gleichzeitig; schützt nicht vor Ziel-/Rundenregeln.
**Gegenplay:** Aufheben, dann für den gefährlichsten Abschnitt aufsparen.
#### 23 · Druckschalter
**Wirkung:** Ein Bodenschalter öffnet oder schließt ein verbundenes Tor.
**Platzierung:** Schalter und Tor werden als gekoppeltes Paar platziert.
**Fairness / Validierung:** Torzustand und Kopplung sind vor dem Rennen sichtbar; Schalter darf nicht ohne erreichbaren Zugang platziert werden.
**Gegenplay:** Schalter kurz aktivieren und das Zeitfenster nutzen.
#### 24 · Bruchplattform
**Wirkung:** Eine Plattform bricht nach dem ersten Kontakt zeitverzögert weg.
**Platzierung:** Nur auf Plattformankern; Bruchverzögerung im Preview.
**Fairness / Validierung:** Warnriss und Sound vor dem Verschwinden; keine unsichtbare Tarnung im Standardmodus.
**Gegenplay:** Nur kurz auftreten und sofort weiterspringen.

## 8. Rennen und Handy-Steuerung
### Standard-Steuerung
- Standardlayout: Links/Rechts auf der linken Seite oder virtueller Stick; Sprung als große, dauerhaft erreichbare Taste rechts; kontextuelle Aktion als zweite Taste, wenn ein Modus sie benötigt.
- Alle Spielaktionen sind mit Touchbuttons möglich. Neigen/Schütteln ist optionaler Zusatz, niemals Pflicht.
- Eingaben haben klare gedrückt/losgelassen-Zustände; Halten von links/rechts wiederholt Bewegung, Sprung kann als Tap oder Hold konfiguriert werden.
- Ein kurzer Übungsabschnitt vor dem ersten Match erklärt Laufen, Springen und die optionale Sensorsteuerung.

### Optionale Sensorsteuerung
- Bei unterstützten Geräten kann Neigung den virtuellen Stick ersetzen oder eine optionale Balance-/Feinsteuerung ergänzen.
- Sensorberechtigung erst nach explizitem Start-/Erlaubnis-Klick anfordern.
- Kalibrierung: Gerät kurz ruhig/flach halten; Nullpunkt ermitteln; in einer kleinen Übung die Reaktion prüfen.
- Quaternionen/relative Orientierung verwenden, wenn das vorhandene Sensorframework sie bereitstellt; andernfalls robuste normalisierte Achsenwerte mit Filterung.
- Jederzeit verfügbarer Zentrieren-Button; Driftgrenze und Timeout; bei Sensorverlust sofort auf Buttons zurückfallen.

### Mobile Layout-Zustände
- Portrait ist Standard, sofern das bestehende Controller-System es unterstützt; bei breitem Controllerlayout darf eine klare Querformat-Empfehlung erscheinen.
- Keine kleinen virtuellen PC-Tastaturtasten. Ziele mindestens Daumenmaß, Abstand gegen Fehlberührung.
- Steuerungsfeedback: gedrückte Taste, Sprung-Cooldown, Schutzstatus, Schaden, Zielnähe und Knockout müssen visuell direkt erkennbar sein.

## 9. Punktesystem (eigene Startwerte)
| Ereignis | Punkte | Regel |
|---|---:|---|
| Ziel erreicht | +2 | Wird beim lebenden Kontakt mit dem Ziel vergeben. |
| Erste Zielankunft | +1 | Nur eine Person pro Runde; bei gleichem Server-Tick teilen sich die betroffenen Spieler den Bonus nicht, sondern erhalten die normale Zielwertung (Tie-break über Zeitstempel). |
| Sternmarke eingesammelt | +1 | Maximal eine wertende Marke pro Spieler und Runde. |
| Fallen-Auslösung | +1 je Knockout | Nur wenn ein von dir platzierter Hazard die Eliminierung verursacht; maximal +2 pro Runde. |
| Allein angekommen | +1 | Wenn genau ein Spieler lebend das Ziel erreicht. Nicht zusätzlich, wenn kein Spieler ankommt. |
| Comeback | +1 | Wenn der Spieler in den beiden vorherigen Runden keinen Zielpunkt bekam und in dieser Runde das Ziel erreicht. |
| Letzter Überlebender | +1 | Nur wenn kein Spieler das Ziel erreicht und exakt eine Figur bis zum Timerende lebt. |

Punkte werden ausschließlich serverseitig vergeben. Jeder Punktdatensatz enthält matchId, roundId, playerId, cause, sourceItemId (falls vorhanden) und eindeutige eventId. Doppelte Events dürfen nicht doppelt punkten. Werte sind konfigurierbar.

### Gleichstand und Rundenende
- Zielreihenfolge wird über serverseitige Zielzeitstempel bestimmt.
- Gleichstand im Match-Ende führt zu einer kurzen Sudden-Death-Runde mit vorkonfigurierter Basisstrecke und neutralen Items.
- Wenn niemand das Ziel erreicht, werden nur gültige Fallen-/Survivor-Sonderpunkte gewertet; die Runde endet trotzdem eindeutig.
- Wenn alle Spieler in zwei aufeinanderfolgenden Runden scheitern, wird ein neutrales Rettungselement angeboten.

## 10. Figurenreaktionen und Feedback-System
Reaktionen sind funktionale Gameplay-Rückmeldungen. Der zuständige Design-Agent bestimmt später Stil, Timingfeinschliff, Gesichts-/Körperausdruck, VFX und Soundästhetik. Es müssen mindestens folgende semantische Zustände existieren:
- **Guter Kartenfund:** Figur zeigt kurze Freude/Interesse; Handy bestätigt Karte mit kurzer Animation und optionalem haptischem Impuls.
- **Platzierung gültig:** Objekt rastet sichtbar ein; Figur zeigt eine passende Bau-/Stolzreaktion; der Hauptbildschirm bestätigt den finalen Serverzustand.
- **Platzierung ungültig:** Ghost wird zurückgewiesen, kurz rot markiert oder ähnlich; Handy zeigt einen konkreten Grund und bietet erneute Platzierung.
- **Gute eigene Falle:** Bei erfolgreicher Auslösung reagiert der platzierende Charakter mit triumphierendem, aber kurzem Signal; Scorefeed nennt die Ursache.
- **Gegner fällt in eigene Falle:** Opfer zeigt Überraschung/Schreck, Platzierer reagiert schelmisch; die Wertung wird erst nach serverseitiger Bestätigung animiert.
- **Eigener Knockout:** Die Figur hat eine klare Todes-/Ausscheidungsreaktion ohne lange Unterbrechung; das Handy zeigt 'Ausgeschieden' und wechselt in den Beobachtungs-/Ergebniszustand.
- **Ziel erreicht:** Jubel, Pose oder individuelle Erfolgsreaktion; Handy zeigt Laufzeit, Platzierung und Punkte.
- **Knapp verpasst:** Kurze Frust-/Ungläubigkeitsreaktion, aber keine beschämende oder zu lange Animation; Handy nennt den verpassten Moment sachlich.
- **Comeback / Rückstand aufgeholt:** Besondere positive Reaktion; Scoreboard hebt Comeback deutlich hervor.
- **Matchgewinn / Niederlage:** Sieger- und Verliererreaktionen sowie Gruppenbild; Rematch bleibt sofort erreichbar.

Wichtig: Eine Figur darf nicht nur auf „Sieg/Niederlage“ reagieren. Sie reagiert kontextabhängig auf Kartenfund, erfolgreiche/ungültige Platzierung, eigene Falle, gegnerischen Knockout, Zielankunft, knappen Fehler, Comeback, Schaden und Matchausgang. Der Server meldet das bestätigte Ereignis; erst dann spielt der Client die passende Reaktion ab.

## 11. Haptik, Audio und plattformabhängiges Feedback
- Haptik ist ein Bonus, keine Gameplay-Voraussetzung. Jede Rückmeldung hat mindestens eine visuelle Alternative und möglichst eine optionale Audioalternative.
- Android-Web: Vibration API nur nach Feature-/Permission-Prüfung und nur bei unterstützten Browsern. Kurze Muster für bestätigte Ereignisse, nicht Dauer-Vibration.
- iOS-Web: keine allgemeine, frei auslösbare Taptic-Engine-API voraussetzen. Native Switch-Interaktionen sind keine verlässliche API für beliebige Spielereignisse. Bei echter Haptik auf iOS wäre eine native Hülle/Integration gesondert zu prüfen.
- Sinnvolle Ereignisse: gültige Bauplatzierung, Startcountdown, Treffer, Schutzblase verbraucht, eigener Knockout, Zielkontakt, Matchgewinn. Haptikfrequenz begrenzen, damit sie nicht nervt.
- Einstellung: Haptik aus / reduziert / normal; Audio- und Motion-Feedback unabhängig steuerbar.

## 12. Charakter-, Item- und Bot-Zustände
### Charakterzustände
Idle, Ready, SelectingItem, PlacingItem, PlacementConfirmed, PlacementRejected, Countdown, Running, Jumping, Landing, Hit, Protected, Stunned, Eliminated, GoalReached, Celebrating, Disappointed, Comeback, Spectating. Zustand ist von der finalen Animation getrennt; Art-Agent kann mehrere visuelle Clips je Zustand liefern.

### Bot-Stärken
- **Einfach:** wählt offensichtliche, eher sichere Objekte; setzt sie an leicht verständlichen Stellen; macht im Rennen gelegentlich Timingfehler, aber keine absichtlichen Selbstblockaden.
- **Mittel:** platziert situationsbezogene Hindernisse und nutzt die Grundroute; reagiert auf sichtbare Gefahren, macht moderate Sprung-/Timingfehler.
- **Schwer:** analysiert die aktuelle Streckenführung und die letzten Runden, wählt nachvollziehbare Gegenstrategien und navigiert effizient. Keine Kenntnis privater Karten oder serverinterner Zufallswerte.
- Bots dürfen keine besseren Physikwerte, Reaktionszeiten oder geheimen Informationen erhalten als Menschen. Schwierigkeit entsteht aus Entscheidungsgüte, nicht aus unfairen Vorteilen.

## 13. Netzwerk, Autorität und Zustandsmodell
Serverauthoritative Logik ist Pflicht für Kartenwahl, Platzierung, Physik/Kollisionen, Hazard-Auslösung, Eliminierung, Sammelobjekte, Zielkontakt, Score und Rundenwechsel. Der Client darf für flüssiges Bild lokale Vorhersage und Interpolation nutzen, muss aber bei Serverkorrektur sauber zurückgeführt werden.

| Event | Übertragung / Zuverlässigkeit | Minimale Daten |
|---|---|---|
| Spielstart / Ready | zuverlässig / idempotent | Sitzung, playerId, readiness, configVersion |
| Kartenpick | zuverlässig / idempotent | roundId, playerId, cardId, sequence |
| Platzierung bestätigen | zuverlässig / idempotent | roundId, playerId, itemId, x/y, rotation, flip, placementId |
| Rennsteuerung | häufig / neuester Wert gewinnt | inputSequence, timestamp, moveX, jump, action, optional tilt |
| Rennereignis | serverseitig authoritative | hazardTrigger, collision, death, collectible, goal, score |
| Haptik-/Feedbackevent | zuverlässig, aber optional clientseitig | eventId, type, intensity, duration; Client prüft Plattformfähigkeit |
| Reconnect | zuverlässig / state snapshot | playerId, lastAckSequence, currentGameState, inputMode |

- Alle Action-Events erhalten eindeutige IDs/Sequenzen. Wiederholte Netzwerkpakete dürfen keine Doppelplatzierung, Doppelwertung oder doppelten Sprung auslösen.
- Bewegungsinputs sind häufig und „latest value wins“; Bau-/Ready-/Scoreaktionen sind zuverlässig und idempotent.
- Bei Verbindungsverlust: 5–10 Sekunden Reconnect-Fenster (konfigurierbar), danach Bot übernimmt; bei Rückkehr bekommt der Spieler einen vollständigen State-Snapshot und kann zurückkehren, wenn der Slot noch verfügbar ist.
- Latenzindikator ist informativ, nicht beschämend. Der Host-/Serverzustand ist maßgeblich.

## 14. Konfigurationsdatei – Startwerte
Alle Balancewerte gehören in eine versionierte Konfiguration, nicht in verstreute Konstanten:
```json
{
  "players": {"minHuman": 1, "maxPlayers": 4, "fillWithBots": true},
  "match": {"roundLimit": 8, "pointsToWin": 12, "targetMinutes": 18},
  "build": {"draftCards": 3, "pickSeconds": 6, "placementSeconds": 8, "itemsPerPlayerPerRound": 1},
  "race": {"runSeconds": 55, "countdownSeconds": 3, "respawns": 0},
  "fairness": {"maxLethalHazardsPerRound": 4, "rescueAfterNoFinishRounds": 2},
  "scoring": {"goal": 2, "first": 1, "collectible": 1, "trapKnockout": 1, "trapCap": 2, "soloFinish": 1, "comeback": 1},
  "network": {"inputHz": 30, "simulationHz": 30, "reconnectGraceSeconds": 8}
}
```

## 15. Modi / Presets
- **Party (Standard):** vollständiges Draft-Bauen-Rennen mit Wertung und Fallen.
- **Parkour:** keine tödlichen Fallen, mehr Bewegungs-/Plattformobjekte; Wertung über Zielzeit und Sammelmarken.
- **Chaos:** kürzere Timer und höherer Anteil dynamischer Objekte; weiterhin Fairness-Validierung.
- **Kreativ:** Bauzeit verlängert, mehr Teile; Ergebnis kann als Trainingsstrecke gespeichert werden, sofern die bestehende Website Speicherung erlaubt.
- **Quick Match:** 5 Runden, reduziertes Itemdeck und kurze Platzierungszeiten.

## 16. Tutorial und Verständlichkeit
- Erstes Tutorial als interaktive Übungsrunde: 1 Karte auswählen, 1 Objekt platzieren, Laufen, Springen, Falle erkennen und Ziel erreichen.
- Jede Anweisung maximal ein Handlungsschritt. Auf Handy kurze Wörter, Animation oder Symbol; Details bleiben auf dem Hauptbildschirm/Infobereich.
- Spieler muss nicht vor Matchbeginn alle 24 Objekte kennen. Jedes Objekt zeigt beim Auswählen: Wirkung, Platzierungsregel, sichtbaren Gefahrenbereich und Gegenplay.
- Während der Runde keine langen Erklärtexte. Fehler werden mit einem konkreten Grund wie „Zu nah am Start“, „Kein Anker“ oder „Außerhalb der Strecke“ erklärt.

## 17. KI-Gateway und Modellauswahl im Entwicklungsprozess
Prüfe zu Beginn, welche Modelle, Tools und Fähigkeiten im bestehenden KI-Gateway tatsächlich verfügbar sind. Gehe nicht davon aus, dass ein einzelnes Modell in allen Disziplinen am besten ist. Wähle pro Arbeitspaket das am besten geeignete Modell und dokumentiere Auswahl, erwarteten Nutzen, Grenzen, Kosten und benötigte Eingaben.

- **Gameplay-Architektur, Regelanalyse, Testplanung:** starkes Reasoning-Modell (z. B. GPT-Astra, sofern verfügbar und im Gateway passend konfiguriert).
- **Code-Erstellung und Refactoring:** Coding-optimiertes Modell, sofern verfügbar; bestehende Codebase und Tests als Kontext mitgeben.
- **Konzeptgrafiken und Storyboards:** Bildmodell für eigenständige Referenzgrafiken, nicht zur Kopie von UCH-Material.
- **Bewegungsreferenzen / Animatics:** Videomodell wie Kling, falls im Gateway verfügbar; kurze Bewegungssequenzen mit klaren Start-/Endzuständen erzeugen.
- **3D-Blockouts / Assets:** spezialisiertes 3D-/Mesh-Modell oder lokale DCC-Pipeline, falls verfügbar.
- **Sound / Voice:** Audio-Modell oder Sound-Tool, falls verfügbar; alle Outputs auf Rechte, Qualität und Dateiformate prüfen.
- **QA:** Reasoning-Modell für Testfälle, Vision-Modell für Screen-/Layoutprüfung und Coding-Modell für automatisierte Tests.

Vor jedem Einsatz: Modellliste/Capabilities aus Gateway prüfen, nicht Modellnamen raten. API-Schlüssel serverseitig halten. KI-Outputs versionieren und menschlich freigeben. Keine KI-Abhängigkeit in die Live-Spielschleife einbauen; generierte Assets werden vorab produziert und als normale Spielressourcen ausgeliefert.

## 18. Testplan und Abnahmekriterien
1. Das Spiel erscheint als zusätzlicher Modus in der bestehenden Website und verändert keine bestehenden Spielmodi oder zentralen Navigationspfade.
2. Ein Spieler kann eine Lobby erstellen; bis zu vier Smartphones können eindeutig beitreten; freie Plätze lassen sich mit Bots auffüllen.
3. Alle Clients sehen denselben Spielzustand und dieselbe Runde; private Kartenpicks bleiben bis zur Platzierung privat.
4. Alle vier Spieler können auf ihren Handys unabhängig Karten auswählen und Objekte mit Touch auf dem Bauplan platzieren.
5. Ungültige Platzierungen werden verständlich abgelehnt; gültige werden serverseitig gespeichert und auf allen Screens synchronisiert.
6. Der Rennstart erfolgt zeitlich synchron; alle vier Figuren können gleichzeitig gesteuert werden.
7. Jede Aktion kann per Touchbuttons ausgeführt werden; Sensorsteuerung ist optional und nie Voraussetzung.
8. Kollisionen, Fallen-Kills, Zielkontakte und Punkte werden ausschließlich serverseitig entschieden.
9. Charakterreaktionen unterscheiden mindestens: Kartenerfolg, Baufehler, Zielankunft, erster Platz, Knockout, Falle ausgelöst, Comeback, Matchgewinn und Niederlage.
10. Haptik wird nur ausgelöst, wenn die Plattform sie nachweislich unterstützt; jede Rückmeldung hat visuelle und akustische Alternative.
11. Bei Verbindungsabbruch gibt es einen kontrollierten Reconnect oder Bot-Übergang; keine doppelten Aktionen bei Wiederholung.
12. Eine Runde endet auch bei kompletter Eliminierung oder Zeitablauf deterministisch und vergibt Punkte nach derselben Regelversion.
13. Die Spielkonfiguration kann Zeiten, Punkteziel, Rundenlimit, Itemgewichtung, Botstärke und Respawn-Regel ändern, ohne Logikcode anzupassen.
14. Mindestens ein vollständiger Test auf echten iPhones und Android-Handys wird dokumentiert; Browser-/Sensor-/Haptikresultate sind getrennt aufgeführt.

### Automatisierte Tests
- Runden-State-Machine: jeder Übergang genau einmal; Timer und Disconnects erzeugen keinen Deadlock.
- Placement-Validator: Grenzfälle, Overlap, falscher Anker, Start-/Zielbereich, ungültige Drehung, mehrere gleichzeitige Requests.
- Score: gleiche Eventfolge ergibt denselben Score; doppelte Events werden ignoriert.
- Bot: kann eine Runde vollständig bedienen und hat keine Sonderrechte.
- Netzwerk: Paketverlust, Duplikate, Latenz, Wiederverbindung, Bot-Übergabe und State-Snapshot.
- Performance: Hauptansicht flüssig auf normalem Laptop; Controller reagiert innerhalb des Zielbudgets; keine unkontrollierte Physik-Last durch viele Items.

### Auf echten Geräten zu testen
- iPhone Safari: Touchziele, Sensorerlaubnis, Landscape/Portrait, Hintergrundwechsel, Safari-Sleep und Haptik-Fallback.
- Android Chrome: Vibration API-Verfügbarkeit, Sensorzugriff, Touchsteuerung, Performance und Permission-Flow.
- Mindestens ein älteres/mittelklassiges Android-Gerät und ein aktuelles iPhone.
- Unterschiedliche Bildschirmgrößen, Displayzoom und Browserleisten.
- WLAN mit schlechter Latenz, Mobilfunkwechsel und kurzzeitiger Verbindungsabbruch.

## 19. Referenzgrafiken und Quellen
Die folgenden Bilder sind ausschließlich visuelle Analyse-/Referenzmaterialien. Nicht in das veröffentlichte Spiel übernehmen und nicht als eigene Assets behandeln. Für den neuen Titel müssen eigene Grafiken, Levelgeometrien, Figuren und UI erstellt werden.

- **Steam Store – Ultimate Chicken Horse:** Offizielle Beschreibung des Build-and-Race-Kerns, bis zu vier Spieler, Levelbau und Plattform-Rennen. [Quelle / Bild öffnen](https://store.steampowered.com/app/386940/UltimateChickenHorse/)
- **Clever Endeavour Support – Custom Rules:** Offizielle Erläuterung der konfigurierbaren Rundendauer, Platzierungs-/Laufzeiten, Respawns, Party Box und Punktkategorien. [Quelle / Bild öffnen](https://cleverendeavourgames.freshdesk.com/support/solutions/articles/32000028991-custom-rules-and-presets)
- **Steam Screenshot – Level Building:** Visuelle Referenz: Spieler platzieren Gegenstände auf einem gemeinsamen Bauplan. [Quelle / Bild öffnen](https://cdn.akamai.steamstatic.com/steam/apps/386940/ss_808712896e499b291b913abf5cf30c736f0d6ea0.1920x1080.jpg?t=1715624179)
- **Steam Community – Inventory / Level Editor:** Visuelle Referenz: Item-Inventar, Bauobjekte und Streckenlayout. [Quelle / Bild öffnen](https://steamuserimages-a.akamaihd.net/ugc/496903224407995114/B792BD8C978681D39F1E202EFDD470D17BB02BC5/?fit=inside%7C1024%3A%2A&interpolation=lanczos-none&output-format=jpeg&output-quality=95)
- **Steam Community – Multiplayer Course:** Visuelle Referenz: gemeinsam erstellter Hindernisparcours mit mehreren Spielfiguren. [Quelle / Bild öffnen](https://images.steamusercontent.com/ugc/10319363128884694866/6DE34C2EF1B8C2A929945B8E14ABB6876CA31C28/?ima=fit&imcolor=%23000000&impolicy=Letterbox&imw=1024&letterbox=false)
- **Heise – Gameplay Screenshot:** Visuelle Referenz: Plattform-Sprung, bewegliche Gefahren, Sprungfeder und Gegner in einer Szene. [Quelle / Bild öffnen](https://www.heise.de/download/media/ultimate-chicken-horse-97373/ultimate-chicken-horse-1_1-1-23.jpg)

Quellen zur Mechanik:
- [Ultimate Chicken Horse – Steam Store](https://store.steampowered.com/app/386940/UltimateChickenHorse/)
- [Clever Endeavour Support – Custom Rules and Presets](https://cleverendeavourgames.freshdesk.com/support/solutions/articles/32000028991-custom-rules-and-presets)

## 20. Arbeitsauftrag / Implementierungsreihenfolge
1. **Nur analysieren:** bestehende Website und Integrationsmöglichkeiten prüfen; keine Änderungen vornehmen. Ergebnis: Systemkarte und offene Risiken.
2. **Integrationsplan:** Modulgrenzen, Datenmodelle, Lobby/Controller-Verknüpfung, Serverautorität und Teststrategie darlegen.
3. **Freigabe einholen:** erst nach Freigabe mit Änderungen beginnen.
4. **Technischer Prototyp:** zwei Clients + Hauptbildschirm, Lobby, Bauphase, ein Plattformobjekt, Rennen und Zielereignis.
5. **Kernsystem:** Item-Draft, Placement-Validator, Physik, Fallen, Score und Reconnect.
6. **Item-Pool:** alle 24 Startobjekte in kleinen Gruppen hinzufügen und einzeln testen.
7. **Figuren-Feedback:** semantische Zustände und Eventhooks integrieren; Design-Agent liefert endgültige Animationen.
8. **Bots und Modi:** drei Schwierigkeitsstufen, Quick Match, Parkour und Chaos.
9. **QA und Geräteprüfung:** automatisierte Tests und echte iPhone-/Android-Tests dokumentieren.
10. **Übergabe:** geänderte Dateien, Architekturentscheidungen, bekannte Einschränkungen, Tests und nicht getestete Punkte offen ausweisen.

## 21. Definition of Done
Das Modul gilt erst als fertig, wenn es als zusätzlicher Spielmodus in der bestehenden Website läuft, 1–4 Menschen samt Bot-Füllung unterstützt, Bau- und Rennphase synchron über Hauptbildschirm und individuelle Handys abbildet, alle 24 Objekte validiert, Wertung und Charakterfeedback korrekt auslöst, bei Netzwerkproblemen kontrolliert weiterläuft und auf echten iPhones/Androids mit dokumentierten Einschränkungen geprüft wurde. Optische Endgestaltung bleibt beim zuständigen Design-Agenten.

---
**Dokumentstatus:** Funktions- und Master-Prompt-Referenz v1.0. Zahlen und Balancingwerte sind Startwerte, keine bereits spielgetesteten Werte. Die Referenzscreenshots stammen von externen Quellen und sind nicht Bestandteil der produktiven Asset-Pipeline.