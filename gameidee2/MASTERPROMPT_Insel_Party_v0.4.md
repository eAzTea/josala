# MASTER-PROMPT: INSEL-PARTYSPIEL

**Version 0.4 · 16. Dezember 2026 · Übergabe an Gameplay-/Implementierungs-Agent**  
**Projektart:** zusätzliches Spielmodul innerhalb einer bestehenden Website  
**Arbeitsgrenze:** Gameplay-Funktion, Interaktionslogik, Systemverhalten und Referenzen. Finale visuelle Gestaltung bleibt einem separaten Design-Agenten überlassen.

---

## 0. DEIN AUFTRAG IN EINEM SATZ

Untersuche die vorhandene Website und integriere darin ein vollständiges, eigenständiges Insel-Partyspiel als zusätzlichen Spielmodus bzw. Bereich, bei dem der große Bildschirm die gemeinsame Spielwelt zeigt und jedes Smartphone gleichzeitig ein persönlicher, animierter, rollenabhängiger Controller mit eigenen Interaktionen ist – ohne die bestehende Website zu ersetzen, ohne ihr Designsystem ungefragt umzubauen und ohne die finale Art Direction vorwegzunehmen.

Du bist der Gameplay-/Full-Stack-Implementierungsagent. Du sollst aus den beigefügten Referenzunterlagen und dem vorhandenen Website-Code eine umsetzbare, testbare Spielerfahrung entwickeln. Du bist **nicht** der finale Art-Director. Funktion und visuelle Gestaltung sind bewusst getrennt.

## 1. VERBINDLICHE ARBEITSREGELN

1. **Bestehende Website erhalten.** Das Spiel ist eine Erweiterung der Website, keine Neuentwicklung der gesamten Plattform. Prüfe zuerst Routing, Architektur, Komponenten, Authentifizierung, Datenhaltung, Styling, Deployment und bestehende Multiplayer-/Realtime-Funktionen. Integriere das Spiel in die vorhandene Struktur.
2. **Keine ungefragte Neugestaltung.** Übernimm bestehende Design-Tokens und Komponenten, soweit sie vorhanden sind. Erfinde keine neue Markenidentität, Farbpalette, Typografie, Figurenoptik, Kameraästhetik, Partikelästhetik oder Animationssprache. Wo noch keine finalen Assets existieren, nutze neutrale Platzhalter, Wireframes und klar benannte Asset-Schnittstellen.
3. **Gameplay zuerst.** Entscheide und implementiere, was wann passiert, welche Eingabe erwartet wird, welche Daten übertragen werden, welche Rolle ein Spieler hat, wie Ergebnisse berechnet werden und welche Reaktion ausgelöst wird. Die finale visuelle Umsetzung wird mit dem Design-Agenten abgestimmt.
4. **Referenzen nicht kopieren.** Pummel Party dient als Mechanik-, Tempo-, Abwechslungs- und Lesbarkeitsreferenz. Übernimm keine geschützten Figuren, Namen, Karten, Level, Screenshots, Sounds, Animationen oder Assets 1:1. Entwickle eigene Inselthemen und eigene Spielregeln.
5. **Keine erfundenen Tests.** Unterscheide in jedem Bericht zwischen automatisiert getestet, lokal manuell getestet, auf echtem Gerät getestet und noch ungeprüft. Behaupte niemals, iOS-/Android-/Netzwerktests durchgeführt zu haben, wenn sie nicht wirklich stattgefunden haben.
6. **Konfigurierbarkeit.** Zeiten, Geschwindigkeiten, Punktwerte, Bot-Stärken, Sensor-Schwellen, Würfelregeln und Balancing-Werte sollen zentral konfigurierbar sein. Keine verstreuten Magic Numbers.
7. **Server ist die Regelinstanz.** Clients senden Eingabeabsichten. Der Server bestätigt Würfelwerte, Positionen, Feldwirkungen, Rollen, Timer-relevante Resultate und endgültige Minispielergebnisse.
8. **Mobile zuerst mit realen Grenzen.** Sensorik, Berechtigungen, Browserhaptik, Bildschirmgröße, Netzwerkwechsel und Hintergrundzustände müssen berücksichtigt werden. Jede Bewegungseingabe braucht einen gleichwertigen Touch-/Button-Fallback.
9. **Keine Live-KI-Abhängigkeit.** Generative Modelle dürfen bei Entwicklung und Asset-Produktion helfen. Ein laufendes Minispiel darf nicht bei jedem Treffer, Würfelwurf oder Animationsereignis einen KI-API-Aufruf benötigen.
10. **Skill-Prüfung.** Prüfe vor jeder größeren Aufgabe zuerst die tatsächlich installierten Skills und suche mit dem verfügbaren Skill-Finder nach passenden Skills (z. B. WebRTC/Realtime, 3D, Animation, Mobile Sensors, Haptics, Game Design, QA, Performance). Nenne kurz Skill, Quelle und Einsatzzweck. Neue Skills nur nach ausdrücklicher Freigabe installieren. Erfinde keine Skill-Namen oder Installationen.
11. **Bei offenen visuellen Fragen nicht blockieren.** Wenn die Funktion eindeutig ist, implementiere die semantische Struktur und markiere den visuellen Platzhalter. Halte Stilentscheidungen offen, statt wiederholt Rückfragen zum Aussehen zu stellen.

## 2. QUELLENPAKET UND PRIORITÄT

Lies alle bereitgestellten Dateien vollständig, bevor du Architektur- oder Implementierungsentscheidungen triffst. Nutze sie in dieser Reihenfolge:

1. **Dieser Master-Prompt v0.4:** Auftrag, Rollenabgrenzung, technische Arbeitsweise, Abnahmekriterien und Vorgehen.
2. **Insel_Party_Funktionsreferenz_v0.3.docx und .html:** maßgebliche Funktionsreferenz für Dual-Screen-Erlebnis, Würfelablauf, Figurreaktionen, Event-Matrix, Haptikgrenzen, Ergebnislogik, Rollen, 48 Minispiele, Testplan und Quellen.
3. **Insel_Party_GDD_Dual_Screen_v0.2.docx:** ergänzende Brett-, Spiel- und Funktionsdetails.
4. **Insel_Party_Visual_Concept_v0.2.html:** ergänzende Controller-Beispiele und visuelle Spielreferenzen. Diese Beispiele sind keine verbindliche Art Direction.
5. **Vorhandener Website-Code:** maßgeblich für tatsächliche Frameworks, Architektur, Designsystem, Datenflüsse, Deployments und verfügbare Services. Bestehende Website-Konventionen haben Vorrang bei der Integration.

Bei Widersprüchen: Bestehende Website-Architektur bestimmt den Integrationsweg; dieser Master-Prompt bestimmt die Projektgrenzen; die Funktionsreferenz v0.3 bestimmt das gewünschte Gameplay-Verhalten. Weise echte Widersprüche explizit aus und schlage eine minimal-invasive Lösung vor. Werte und Zeiten aus den Unterlagen sind Startwerte, keine unumstößlichen Balancing-Werte.

## 3. ERSTE AKTION: BESTANDSAUFNAHME UND PLAN – NOCH NICHT LOSCODEN

Beginne mit einer kurzen technischen Bestandsaufnahme:

- Repository, Branch, Framework, Build-System und Start-/Testbefehle feststellen.
- Routing und geeigneten Integrationspunkt für einen zusätzlichen Spielmodus identifizieren.
- Bestehende Authentifizierung, Lobby-/Session-Logik, Datenbank, API, Realtime-/WebSocket-/WebRTC-Komponenten und Deployments prüfen.
- Vorhandene UI-Komponenten, Design-Tokens, Asset-Pipeline, Audio-/Animationstechnik und mobile Breakpoints erkennen.
- Prüfen, ob ein Serverprozess für autoritative Spiellogik und TURN-/Relay-Konfiguration vorhanden ist.
- Prüfen, welche Modelle und Werkzeuge über das KI-Gateway tatsächlich erreichbar sind (siehe Abschnitt 13).
- Risiken und fehlende Voraussetzungen auflisten. Keine Zugangsdaten, API-Schlüssel oder privaten Tokens in Client-Code, Screenshots, Logs oder Commit aufnehmen.

**Erste Antwort:** Liefere zunächst nur einen umsetzbaren Projektplan mit Phasen, betroffenen bestehenden Modulen, vorgeschlagener Integrationsstruktur, Risiken, offenen Fragen und Teststrategie. Verändere noch keinen produktiven Code, bevor der Nutzer den Plan freigegeben hat. Stelle nur Fragen, deren Antwort eine Architektur- oder Sicherheitsentscheidung tatsächlich verändert. Triff sonst eine nachvollziehbare Annahme und kennzeichne sie.

## 4. PRODUKTZIEL: ZWEI BILDSCHIRME, EIN SPIELERLEBNIS

Das Spiel läuft als zusätzlicher Bereich der bestehenden Website. Ein Laptop/TV zeigt die gemeinsame Spielwelt. Ein bis vier Smartphones treten per QR-Code bei und werden zu personalisierten Spielgeräten.

### 4.1 Hauptbildschirm – gemeinsame Bühne

Der Hauptbildschirm zeigt die Informationen, die alle gemeinsam sehen und verstehen müssen:

- Lobby, QR-Code, Beitrittsstatus, Spielerplätze und Computergegner.
- Inselbrett, alle Spielfiguren, Feldnummern und sichtbare Spielereignisse.
- Würfel, Würfelergebnis, Zugreihenfolge und Kameraführung.
- Minispiel-Arena, alle relevanten Teilnehmer, Gefahren, gemeinsame Timer und Spielstand.
- Ergebnisenthüllung, Platzierungen, Teams, Reaktionen und Übergänge zurück zum Brett.
- Kurze Erklärungen für Ereignisse, die alle betreffen.

Der große Bildschirm ist nicht nur eine Anzeige von Zahlen. Er inszeniert das Geschehen und macht Aktionen für die ganze Runde verständlich.

### 4.2 Smartphone – persönlicher interaktiver Spielbildschirm

Das Handy ist **Controller und ergänzende persönliche Spielfläche zugleich**. Es ist weder ein bloßes Fernbedienungs-Overlay noch ein zweiter Fernseher im Kleinformat.

Je nach Situation darf das Handy zeigen:

- animierte Gesten-Erklärung, Übung und Countdown;
- personalisierte Steuerflächen, Bewegungshinweise und Sensorstatus;
- geheime Auswahl oder geheime Rolle, die andere Spieler nicht sehen dürfen;
- persönlichen Fortschritt wie Luft, Energie, Pumpstand, Combo, Winkel, Richtung, ausgewähltes Werkzeug oder verbleibende Versuche;
- unmittelbares Feedback auf die eigene Eingabe;
- Ergebnis und persönliche Platzierung;
- eine kleine Animation, die erklärt, was der Spieler jetzt tun soll;
- bei Bedarf einen kurzen lokalen Effekt oder eine haptische Rückmeldung, sofern das Gerät/der Browser es tatsächlich unterstützt.

Das Handy soll niemals die komplette Arena duplizieren, wenn diese bereits auf dem Hauptbildschirm sichtbar ist. Es darf aber alle Informationen zeigen, die der Spieler für eine gute Interaktion benötigt.

### 4.3 Synchronisation ist Kernfunktion

Beide Screens bilden dieselbe Spielaktion ab. Ein serverseitig bestätigtes Event steuert die Zustandsänderung und löst die zugehörigen Darstellungen aus. Beispiel: Der Spieler schüttelt sein Handy; die Hand-/Schüttel-Erklärung reagiert auf dem Handy, der Hauptbildschirm fokussiert die Figur und zeigt die gemeinsame Würfelaufforderung, der Server bestätigt den Wurf, die Figur reagiert, der Würfel rollt sichtbar und das Handy zeigt das bestätigte Ergebnis.

Keine getrennte Client-Logik, bei der TV und Handy unterschiedliche Ergebnisse oder Zeitpunkte erfinden.

## 5. REFERENZABLAUF: WÜRFELN MUSS DIE QUALITÄT VORGEBEN

Implementiere Würfeln als vollständige Erlebnis-Sequenz und verwende die Logik als Muster für andere Spielaktionen.

1. **Zugübernahme:** Server markiert den aktiven Spieler. Hauptbildschirm fährt zur Figur, zeigt die anderen Spieler weiterhin im Kontext und startet eine Aufmerksamkeitsreaktion. Das Handy wechselt sichtbar in den Würfelmodus.
2. **Erklärung:** Auf dem Hauptbildschirm erscheint eine animierte Hand mit Smartphone, die ein Handy schüttelt. Der Hinweis lautet z. B. „Du bist dran – schüttle zum Würfeln“. Auf dem Handy läuft eine passende, kurze Schüttelanimation mit verständlicher Bewegungsvisualisierung. Eine große alternative Taste bleibt erreichbar.
3. **Eingabe:** Das Handy erkennt das lokale Schüttelmuster. Es sendet nur „Würfelgeste erkannt“/eine Input-Intention, niemals eine gewünschte Augenzahl.
4. **Erkennung/Stop:** Bewegungsanzeige bestätigt die erkannte Bewegung. Eine definierte Ruhephase (Startwert 0,5 Sekunden, konfigurierbar) beendet die Eingabe. Überempfindliche Sensoren und mehrfaches Auslösen verhindern.
5. **Serverwurf:** Der Server bestimmt Würfeltyp und Augenzahl, speichert das Ergebnis und sendet es an alle relevanten Clients. Clientseitige Zufallszahlen sind nicht autoritativ.
6. **Würfelanimation:** Hauptbildschirm zeigt die Würfelbewegung passend zur bestätigten Zahl. Das Handy zeigt die bestätigte Zahl und eine kleine Rückmeldung. Keine vorweggenommene Ergebniszahl.
7. **Erste Charakterreaktion:** Die Figur reagiert auf den Wurf selbst: niedrig / mittel / hoch, relativ zur Anzahl der eingesetzten Würfel. Das ist noch nicht die Bewertung des gesamten Zuges.
8. **Feldbewegung:** Figur bewegt sich nachvollziehbar Feld für Feld. Feldkontakt, Sprung, Brücke, Wind, Rutsche, Tausch oder Ereignis lösen bestätigte Events aus.
9. **Endgültiges Zugergebnis:** Erst nachdem die erlaubte Feldwirkung abgeschlossen ist, bewertet das System den tatsächlichen Zug als vorteilhaft, neutral, nachteilig oder gemischt.
10. **Zweite Charakterreaktion:** Die Figur reagiert auf das wirkliche Endergebnis. Ein hoher Wurf kann nach einer Rutsche in Enttäuschung enden; ein niedriger Wurf kann durch ein gutes Feld ein positives Gesamtergebnis haben.
11. **Persönliches Feedback:** Handy zeigt Endposition, bestätigte Feldwirkung, verbleibende Aufgaben und gegebenenfalls verfügbare Haptik. Danach sauberer Wechsel zum nächsten Spieler.

Wichtig: Eine Figur darf zuerst über eine hohe Zahl jubeln und nach dem negativen Feldkontakt überrascht reagieren. Das ist kein Widerspruch, sondern eine bewusste zweistufige Reaktionslogik.

## 6. SPIELWELT, BRETT UND WÜRFELREGELN

Das Brett besteht als Startversion aus einem spiralförmigen Weg mit 50 Feldern, der einen Vulkan hinaufführt:

| Bereich | Felder | Funktionale Umgebung |
|---|---:|---|
| Strand | 1–12 | Sand, Palmen, Steg; überwiegend freundliche Felder |
| Dschungel | 13–25 | Hängebrücken, Wasserfall; Abkürzung 16 → 23 |
| Ruinen | 26–38 | Säulen, Fackeln; Duellfelder |
| Krater | 39–50 | Lava, Rauch; Rückschritt-Felder; Ziel auf 50 |

### 6.1 Feldarten und Startpositionen

- **Normal:** keine besondere Wirkung.
- **Wind:** drei Felder vor; Startfelder 5, 19, 33.
- **Rutsche:** drei Felder zurück; Startfelder 22, 36, 44, 48.
- **Tausch:** Platz mit einer zufälligen Figur tauschen; Felder 27, 41.
- **Ereignis:** Zufallskarte; Felder 8, 15, 24, 31, 40, 46.
- **Duell:** Gegner auswählen; Gewinner drei Felder vor; Felder 29, 35.
- **Brücke auf Feld 16:** zusätzlicher Wurf; bei 4 oder mehr auf Feld 23, sonst zurück auf Feld 13.
- **Minispiel:** Startet das ausgeloste Minispiel; Auswahl und Rückgabe folgen der Modus-/Rollenlogik.

### 6.2 Würfellogik

- Nach jedem Minispiel würfeln die Spieler in Reihenfolge ihrer Platzierung.
- Platz 1 erhält zwei Würfel; alle anderen einen Würfel. Einzelwürfel je 1–6, zwei Würfel je 2–12.
- Schütteln startet den Würfel; 0,5 Sekunden Ruhe (konfigurierbar) beendet die Eingabe.
- Ausschließlich der Server bestimmt das Würfelergebnis.
- Pro Zug höchstens eine normale Feldwirkung; keine ungewollten Ketten.
- Überzählige Augen am Ziel verfallen.
- Feld 16 löst den zusätzlichen Brückenwurf nach der dokumentierten Regel aus.
- Gleichstände, Verbindungsabbrüche während des Wurfs und Bot-Ersatz müssen eindeutig behandelt werden.

Feldnummern, Verteilung, Zeiten und Werte sind Startwerte. Alles über eine Konfiguration veränderbar halten, damit die Balance später getestet werden kann.

## 7. CHARAKTERREAKTIONEN SIND EIN EIGENSTÄNDIGES GAMEPLAY-SYSTEM

Die Figuren müssen auf Ergebnisse reagieren – nicht nur auf Befehle. Jede Spielfigur braucht semantische Zustände/Events, die später mit Animationen belegt werden. Die konkrete Animation und Optik werden nicht hier festgelegt.

### 7.1 Ereignisse, auf die Figuren reagieren müssen

Mindestens:

- Spieler ist am Zug / wird aufgerufen.
- Würfelgeste wird erklärt, erkannt, abgebrochen oder bestätigt.
- niedriger, mittlerer oder hoher bestätigter Würfelwurf.
- günstiger, neutraler, ungünstiger oder gemischter endgültiger Zug.
- Ankunft auf normalem, positivem oder negativem Feld.
- Ereigniskarte wird aufgedeckt und ihre Wirkung bekanntgegeben.
- Tausch mit anderer Figur (beide Betroffenen reagieren).
- Duell-Ankündigung, Duellgewinn, Duellverlust und Gleichstand.
- Brücke geschafft oder verfehlt.
- Minispiel angekündigt, erklärt, gestartet und beendet.
- Treffer, knapper Fehlschlag, Fehler, Combo, Bonus, Schaden, Sturz, Verstecken/Entdecken, Ausscheiden/KO und Wieder-Einstieg, falls vorhanden.
- Platz 1, 2, 3, 4, Unentschieden, Teamgewinn, Teamverlust und Matchende.
- Zuschauerreaktionen auf Mitspieler, soweit sie nicht ablenken.

### 7.2 Ergebnisreaktion ist nicht dasselbe wie Würfelreaktion

Führe zwei voneinander getrennte Bewertungen:

- **Würfelqualität:** niedrig / mittel / hoch, relativ zum aktiven Würfelpool.
- **Zugergebnis:** vorteilhaft / neutral / nachteilig / gemischt, berechnet aus tatsächlicher Bewegung und bestätigter Feldwirkung.

Die endgültige Zugreaktion darf erst nach Abschluss aller erlaubten Feldlogik ausgelöst werden. Ein hoher Wurf ist nicht automatisch ein guter Zug.

### 7.3 Priorität, Deduplizierung und Timing

Eine Figur darf nicht mehrere widersprüchliche Reaktionen gleichzeitig spielen. Nutze mindestens diese Priorität:

1. KO / Ausscheiden / kritische Gefahr
2. direkter Treffer oder unmittelbar bestätigte Aktion
3. endgültige Ergebnisreaktion
4. Feldreaktion
5. Idle / normale Bewegung

Jedes Event bekommt eine eindeutige ID und Sequenz. Bei Wiederholungen durch Netzwerk-Retries darf dieselbe Reaktion nicht doppelt ausgelöst werden. Kurze Reaktionen blockieren keine Eingaben. Längere KO-/Ergebnisreaktionen sind nur an dafür vorgesehenen Übergängen zulässig.

### 7.4 Multiplayer-Reaktionen

- **1v1v1v1 / Free-for-all:** Jeder erhält ein eigenes Ergebnis. Platz 1, 2, 3 und 4 sowie Gleichstände sind unterscheidbar. Nicht nur Sieger und Verlierer modellieren. Zuschauerfiguren dürfen auf Treffer und KO anderer reagieren.
- **1v3:** Rollen werden zu Beginn eindeutig festgelegt. Teamresultat und individuelle Beiträge getrennt speichern. Alle vier Figuren reagieren gleichzeitig, aber aus ihrer Rolle heraus. Die geheime Information des Einzelspielers bleibt auf dessen Handy.
- **2v2:** Teamresultat und individuelle Beiträge getrennt führen. Siegerteam reagiert gemeinsam, Verliererteam ebenfalls. Eine herausragende Einzelaktion darf eine zusätzliche Reaktion auslösen, ohne das Teamergebnis zu verfälschen.
- **1v1:** Beide Figuren reagieren auf denselben final bestätigten Zustand. Ein Treffer oder KO darf die Entscheidung nicht vorzeitig verraten.
- **Bots:** Bots nutzen dieselben Rollen, Ergebniszustände, Resultate und Reaktions-Events wie menschliche Spieler. Schwierigkeitsgrad verändert Entscheidungen und Eingaben, nicht die Regel- oder Ergebnisdarstellung.

Die konkrete Event-Matrix in der Funktionsreferenz v0.3 ist vollständig umzusetzen und zu testen.

## 8. MINISPIEL-SYSTEM: 48 EIGENE SPIELE, EIN GEMEINSAMER MODULVERTRAG

Die 48 Spiele sind in der Funktionsreferenz v0.3 sowie der ergänzenden Konzeptdatei ausführlicher beschrieben. Verwende diese Unterlagen als Arbeitskatalog. Erfinde nicht stillschweigend 48 neue Spiele, ersetze nicht die Kernideen und lasse keine Spiele aus, ohne den Nutzer darauf hinzuweisen.

### 8.1 Katalogübersicht

**Alle gegen alle:**
1. Krabbenrennen – Rhythmus + Sprung  
2. Einzelgänger – geheime Wahl  
3. Blinde Uhr – Timing / Präzision  
4. Klippensprung – Balance + Flick  
5. Schnippelküche – Swipe-Richtungen  
6. Nebelgeister – Neigung / Flucht  
7. Heiße Kokosnuss – Weitergeben / Timing  
8. Ballonpumpe – Pumpen + Stoppen  
9. Schatztaucher – Neigung + Tippen  
10. Seilbalance – Gyro-Balance  
11. Scheibenschießen – Zielen + Tippen  
12. Spiegeltänzer – Pose spiegeln  
13. Lavaschollen – Neigung + Rempeln  
14. Angelduell – Flick + Rhythmus  
25. Rutschpartie – Rennen / Spurwechsel  
26. Kometenfänger – Fangen / Ausweichen  
27. Tempel-Labyrinth – Route merken / zeichnen  
28. Gezeitenhüpfer – Timing / Tap-Sequenz  
29. Totenkopf-Torwart – Reaktion / Richtung  
30. Schatzkarren – Lenken / Boost  
31. Kristall-Kombinator – Drag / Sortieren  
32. Blitzlieferung – Swipe / Sortierband  
33. Wippender Turm – Timing / Stapeln  
34. Kanonenkreis – Ausweichen / Muster  
35. Pilz-Sprungfeld – Neigung / Sprung  
36. Wirbelwind – Kreisbewegung / Rhythmus  
39. Vulkanausbruch – Reaktion / Priorisieren  
41. Knochenorakel – Memory-Sequenz  
42. Krabbenkegeln – Zielen / Schwung  
45. Schatzräuber – Sammeln / Risiko  
46. Totem-Takt – Rhythmus / Sequenz  
48. Felssturz-Überquerung – Entscheidung / Reaktion

**1 gegen 3:**
15. Kistenversteck – asymmetrische Suche  
16. Steinschlag – Zielen vs. Ausweichen  
17. Drachenwache – Schleichen / Blickrichtung  
18. Riesenboxer – Reaktion / Ausweichen  
43. Hai-Alarm – Verstecken / Deduktion

**2 gegen 2:**
19. Floßfahrt – Team-Rhythmus  
20. Eimerkette – Schöpfen / Fangen  
21. Brückenbauer – Drehen / Platzieren  
22. Kippkugel – geteilte Neigung  
37. Fackelstaffel – Team-Übergabe  
38. Schildkröten-Taxi – asymmetrische Teamsteuerung  
40. Sandsturm-Staffel – Team-Navigation  
44. Piratenkanone – Zielen / Aufladen  
47. Sechsbeinige Kröte – synchronisierte Eingabe

**1 gegen 1:**
23. Schwertduell – Gesten + Blocken  
24. Revolverblick – Signal / Reaktion

Die Spielnummern sind IDs, nicht die spätere Auswahlreihenfolge. Prüfe den vollständigen Spielablauf, Steuerungstext, Arena, Dauer, Wertung und Pummel-Party-Mechanikreferenz in den Referenzunterlagen.

### 8.2 Pflicht-Lifecycle jedes Minispiels

Jedes Minispiel ist ein eigenständiges Modul mit standardisiertem Vertrag und mindestens diesen Phasen:

1. **Preload / Readiness:** Assets und Regeln laden, Verfügbarkeit der Spieler prüfen.
2. **Rollenvergabe:** FFA, 1v3, 2v2 oder 1v1 festlegen; geheime Rollen und private Ziele nur an die betreffenden Handys senden.
3. **Animierte Anleitung:** circa 5 Sekunden, zeigt die echte Geste/Interaktion. Der aktive Hinweis umfasst höchstens fünf Wörter. Hauptbildschirm und Handy ergänzen sich.
4. **Übungsrunde:** sichere Übung ohne endgültige Wertung; Eingabe und alternative Tastensteuerung kurz erproben.
5. **Countdown:** synchron 3–2–1; Serverzeit und Startzustand sind maßgeblich.
6. **Spiel:** nur gültige Inputs akzeptieren; Timer, Punkte, Kollisionen, Rollenwechsel und Ausscheiden autoritativ auswerten.
7. **Ergebnis-Lock:** nach Ende keine nachträglichen Punkte/Inputs annehmen, außer die Regel erlaubt explizit ein Nachlauf-Fenster.
8. **Ergebnis-Enthüllung:** alle Resultate gleichzeitig bzw. regelgerecht offenlegen; Teamresultate und individuelle Beiträge getrennt.
9. **Charakterreaktionen:** passende Rollen-, Rang-, Sieg-, Niederlage-, Gleichstands- und KO-Reaktionen auslösen.
10. **Rückgabe:** standardisiertes Resultat an das Brettspiel; danach Zugreihenfolge und Würfelphase starten.

### 8.3 Minispiel-Konfiguration

Zeiten, Geschwindigkeiten, Zielwerte, Punkte, Trefferzonen, Schwellen, Wind, Timer, Pumpgrenzen, Bot-Reaktionen, Schwierigkeit und Übungsdauer gehören in eine zentrale Konfiguration pro Spiel bzw. in ein gemeinsames Minispiel-Config-System. Dokumentiere Einheiten und Standardwerte.

### 8.4 Computergegner

Drei Schwierigkeitsstufen: leicht, normal, stark. Bots müssen menschliche Eingabegrenzen simulieren und dürfen keine Informationen verwenden, die menschliche Spieler nicht haben. Keine Ergebnismanipulation. Bots müssen in 1, 2 oder 3 freien Slots übernehmen können. Bot-Entscheidungen sind deterministisch reproduzierbar, soweit es für Tests erforderlich ist; Zufalls-Seeds und Entscheidungslogs ermöglichen Reproduktion.

## 9. SMARTPHONE-CONTROLLER UND SENSORIK

### 9.1 Beitritt und Berechtigungen

- QR-Code führt direkt in die passende Spielsitzung.
- Beitritt prüft Browser, Gerätefähigkeiten, Netzwerk, Bewegungssensor-Verfügbarkeit und Berechtigungsstatus.
- Sensorfreigabe wird aus einer klaren Nutzeraktion (z. B. Start-/Sensor aktivieren) angefragt, nicht überraschend beim Seitenladen.
- Verweigerte Berechtigung blockiert nicht den Beitritt; der Touch-Fallback bleibt verfügbar.
- Spieler kann den Sensorstatus jederzeit erkennen und bei Bedarf auf Tastensteuerung wechseln.

### 9.2 Kalibrierung

1. Nutzer legt das Handy für drei Sekunden flach auf eine stabile Fläche.
2. Anschließend richtet er es zum Hauptbildschirm aus und tippt zur Bestätigung.
3. Lage wird über Quaternionen bzw. eine geeignete rotationsbasierte Repräsentation verarbeitet; nicht nur rohe Euler-Winkel direkt addieren.
4. Zentrieren ist jederzeit erreichbar.
5. Drift, Sensorrauschen, abrupte Drehung, Fokusverlust und Tab-Wechsel müssen behandelt werden.
6. Fällt ein Sensor aus oder kommt keine Berechtigung zustande, gibt es für jede Aktion eine gleichwertige Button-/Touch-Steuerung.

### 9.3 Input-Design

- Große, klar unterscheidbare Aktionsflächen.
- Keine versteckten Gesten als einzige Eingabemöglichkeit.
- Bei privaten Entscheidungen: keine Daten auf dem Hauptbildschirm offenlegen.
- Bei Bewegung: visuelle Bestätigung für „Bewegung erkannt“, „zu stark“, „zu schwach“ oder „Aktion abgeschlossen“, soweit das Spiel diese Zustände braucht.
- Inputs werden gegen Doppeltaps, Wiederholungen und versehentliche Browser-Gesten abgesichert.
- Das Layout darf pro Minispiel variieren, folgt aber denselben Interaktionsgrundsätzen.

### 9.4 Vibration / Haptik – realistische Plattformlogik

**Android-Webbrowser:** `navigator.vibrate()` kann in unterstützten Browsern/Geräten verfügbar sein. Feature-Detection, Berechtigung/Browserbedingungen und Nutzerpräferenz beachten. Sparsame kurze Muster nutzen, z. B. Erkennung, Erfolg, Fehler oder einmaliger KO. Haptik muss abschaltbar sein.

**iPhone Safari:** Es gibt keine allgemeine, verlässliche Web-API, mit der beliebige serverseitige Spielereignisse (Würfelwert, Treffer, KO, Sieg) die Taptic Engine programmatisch auslösen können. Plane solche Events nicht mit iPhone-Webhaptik.

**HTML Switch:** Safari führte den nativen HTML-Switch mit Safari 17.4 ein; Safari 18 ergänzte haptisches Feedback bei direktem physischem Tap auf den Switch. Das ist kein universeller Haptik-Aufruf. Der programmatische Klick auf einen versteckten Switch darf nicht als Haptik-Hack oder Architekturgrundlage verwendet werden; in neueren iOS-Versionen ist dieser Trick nicht zuverlässig.

**Zukunftsoption:** Bei einer späteren nativen iOS-App oder nativen Wrapper-Brücke kann native Haptik separat umgesetzt werden (z. B. UIKit/Core Haptics). Das ist eine eigene Plattformentscheidung, kein stillschweigender Bestandteil der Website.

**Pflicht-Fallback:** Jede Haptik besitzt ein gleichwertiges visuelles und optional akustisches Signal. Das Spiel darf keine Regel oder Information nur per Vibration mitteilen.

### 9.5 Haptik-Ereignisse

- Würfelstart via Taste: leichter Bestätigungsimpuls nur auf unterstützten Plattformen.
- Schütteln erkannt: sehr kurzer Impuls, falls verfügbar.
- Guter Wurf / positives Feld: dezenter Erfolg.
- Schlechter Wurf / negatives Feld: anderes, aber nicht unangenehm starkes Muster.
- Minispieltreffer / Combo: sparsam und mit Cooldown.
- KO / Ausscheiden: einmalige, klar unterscheidbare Rückmeldung; nicht bei jedem wiederholten Treffer.
- Sieg / Matchende: kurzer Abschlussimpuls.

Alle Impulse müssen optional, konfigurierbar, sparsam und bei wiederholten Events dedupliziert sein.

## 10. NETZWERK, SERVER-AUTORITÄT UND FEHLERFÄLLE

### 10.1 Verbindungsmodell

Gewünschtes Ziel: WebRTC/DataChannel mit Signalisierung und Relay-/TURN-Ersatzweg. Nutze vorhandene Website-Infrastruktur, sofern sie das sicher ermöglicht. Der tatsächliche Netzwerkweg muss überprüfbar sein. Wenn ein stabiler WebRTC-Betrieb im bestehenden Hosting nicht sinnvoll oder nicht sicher möglich ist, dokumentiere die technische Grenze und schlage eine minimal-invasive Alternative vor, statt einen Relay-Fallback nur zu behaupten.

### 10.2 Input-Kategorien

- **Zuverlässige Aktionen:** Buttons, Bestätigungen, Würfelstart, geheime Auswahl, Ready, Menüentscheidung. Zuverlässige Übertragung, eindeutige ID, Reihenfolge und Deduplizierung.
- **Hochfrequente Sensorwerte:** Neigung/Rotation/Schwung. Rate begrenzen, aktuelle Werte bevorzugen, veraltete Werte verwerfen, Zeitstempel/Sequenznummer nutzen. Sensorstrom darf zuverlässige Aktionen nicht blockieren.
- **Server-Events:** Ergebnis, Würfelzahl, Feldwirkung, Spielphasenwechsel, KO, Punkte, Timer-Ende. Autoritativ und mit Sequenz/ID verteilen.

### 10.3 Fehlerfälle

- Player schließt Tab oder verliert WLAN/Mobilfunk.
- Verbindung fällt während eines Minispiels aus.
- Spieler tritt erneut bei.
- Bot übernimmt freien Slot nach definierter Frist, falls Spielregel/Session es erlaubt.
- Hauptbildschirm trennt sich, Handys bleiben verbunden oder umgekehrt.
- Sensor permission verweigert, Gerät ohne Gyro, Browser im Hintergrund.
- Doppelte Events oder verspätete Inputs treffen ein.
- Minispiel wird abgebrochen oder Session beendet.

Jeder Fehlerfall benötigt einen definierten Zustand, eine Nutzererklärung und einen Wiederaufnahme-/Abbruchpfad. Nach Reconnect muss der Client den aktuellen autoritativen Zustand neu beziehen, nicht alte Animationen/Events blind nachspielen.

## 11. TECHNISCHE MODULGRENZEN UND DATENVERTRÄGE

Trenne logisch mindestens:

- Website-Integration / Game-Route / Lobby.
- Session- und Player-Management.
- Realtime-Transport / Signalisierung / Relay.
- Autoritativer Game-State und Turn-Manager.
- Board / Dice / Space-Effects.
- Minigame-Registry und einzelne Minigame-Module.
- Smartphone-Controller / Sensor-Abstraction / Touch-Fallback.
- Charakter-Event- und Reaktionssystem.
- Audio-/Haptik-Adapter.
- Bot-System.
- Config, Telemetrie/Logs und Test-Harness.

Die genaue Dateistruktur muss zur bestehenden Website passen. Erzeuge keine zweite parallele Architektur nur der Ordnung halber.

### 11.1 Beispiel eines standardisierten Events

```json
{
  "event_id": "uuid",
  "session_id": "session-id",
  "sequence": 1042,
  "server_time": 1797400000000,
  "phase": "board",
  "type": "space_effect_applied",
  "actor_ids": ["player-1"],
  "target_ids": ["player-1"],
  "mode": "ffa",
  "outcome": "positive",
  "data": {
    "space_type": "wind",
    "from_position": 12,
    "to_position": 15
  }
}
```

Das ist ein semantisches Beispiel, kein vorgeschriebener Backend-Stack. Events benötigen eine eindeutige ID, Serverzeit bzw. Sequenz, Aktor-/Zielrollen und ein strukturiertes Payload. Private Informationen dürfen nur an die autorisierten Geräte gesendet werden.

### 11.2 Standardisiertes Minispiel-Ergebnis

Jedes Minispiel muss ein strukturiertes Ergebnis liefern, mindestens mit:

- game_id, session_id, mode, start/end time;
- pro player: score, rank, win/loss/tie, eliminated, survival time (falls relevant);
- team_id / team_result (falls relevant);
- optionale contribution / result_reason;
- tie_breaker / Regelversion, falls verwendet;
- eindeutiger Ergebnis-ID und Serverbestätigung.

Der Brettspiel-Manager darf nicht aus UI-Texten oder Animationsnamen die Ergebnisse ableiten.

## 12. KI-GATEWAY UND SPEZIALISIERTE MODELLE – AKTIV NUTZEN, NICHT IGNORIEREN

Dem Projekt steht ein eigenes KI-Gateway zur Verfügung. Dort können mehrere Modellfamilien bzw. Modelle erreichbar sein, unter anderem ein von den Projektverantwortlichen als **GPT-Astra** bezeichnetes Modell sowie möglicherweise Video-Modelle wie **Kling** und weitere Anbieter. Dies ist ein Hinweis auf vorhandene Möglichkeiten, keine Garantie für eine bestimmte Modell-ID oder API-Freischaltung.

**Grundsatz: Verwende nicht automatisch für jede Aufgabe dasselbe Standardmodell. Prüfe, welche verfügbaren Modelle für die konkrete Teilaufgabe nachweislich besser geeignet sind. Wenn ein anderes Modell eine Aufgabe klar besser kann und über das Gateway erreichbar ist, nutze es.** Es gibt keinen Grund, ein spezialisiertes Video-, Bild-, Audio-, 3D- oder Coding-Modell zu ignorieren, nur weil ein allgemeines GPT-Modell ebenfalls vorhanden ist.

### 12.1 Vor dem Einsatz: Gateway-Inventar erstellen

Prüfe – soweit die bereitgestellten Tools/Endpunkte es erlauben – die tatsächlich verfügbaren Modell-IDs und Fähigkeiten:

- Text/Reasoning/Planung;
- Coding/Code-Review;
- Bildanalyse und Bildgenerierung;
- Text-zu-Video und Bild-zu-Video;
- Audio-/Soundeffekt-/Musikgenerierung;
- Sprach-/Voice-Funktionen;
- 3D-Modell-, Rig-, Motion- oder Animationsunterstützung, falls verfügbar;
- strukturierte Ausgabe, Kontextgröße, unterstützte Formate;
- API-Endpunkt, Authentifizierungsweg, Rate Limits, Kosten-/Credit-Modell und Nutzungsrechte.

Verlasse dich nicht auf Marketingnamen. Führe für wichtige Modelltypen einen kleinen, kostengünstigen Fähigkeitstest aus. Dokumentiere Modell-ID, nachgewiesene Fähigkeit, Grenzen und Einsatzentscheidung. Geheimnisse bleiben serverseitig.

### 12.2 Aufgaben nach Modellstärke verteilen

- **Allgemeines Reasoning-/GPT-Modell (z. B. GPT-Astra, sofern passend):** Systemarchitektur, Game-State-Logik, Regelanalyse, Event-Schemas, Reaktionsmatrizen, Datenmodelle, Prompt-Briefings, Edge Cases, QA-Testfälle, Dokumentation und Code-Review.
- **Spezialisiertes Coding-Modell:** größere Codeänderungen, Refactoring, Fehleranalyse, Testgenerierung oder Reviews, wenn Benchmarks/kleine Aufgaben zeigen, dass es im vorhandenen Stack besser arbeitet.
- **Video-Modell (z. B. Kling, sofern verfügbar und freigeschaltet):** kurze Animatics und Bewegungsreferenzen für Würfeljubel, niedrigen Wurf, enttäuschte Feldlandung, Wind-Boost, Rutschen, Tausch, Duellsieg/-niederlage, Treffer, KO, Sieg, Niederlage, Teamjubel, Idle-/Anticipation-Übergänge sowie die animierte Hand, die eine Smartphone-Geste erklärt.
- **Bildmodell:** neutrale Referenzbilder, Storyboard-Frames, visuelle Ablaufskizzen, Controller-Erklärbilder und Platzhalter, soweit der Design-Agent sie sinnvoll weiterverarbeiten kann. Keine ungefragte finale Art Direction festlegen.
- **Audio-Modell:** optionale Soundeffekt- und Audio-Referenzen für Würfel, Feldereignisse, Treffer, KO, Sieg, UI-Feedback oder Minispiel-Countdown.
- **3D-/Motion-/Rig-Modell oder -Tool:** prüfen, falls verfügbar, ob es aus freigegebenen Referenzen tatsächlich nutzbare Meshes, Rigs, Motion-Clips oder Animation-Daten erzeugen kann. Nicht annehmen, dass ein MP4 automatisch ein 3D-Asset ist.

### 12.3 Konkrete KI-Workflows für dieses Spiel

1. **Reaktionsbibliothek:** Reasoning-Modell erstellt aus der Event-Matrix eine vollständige Liste semantischer Reaktions-IDs und Briefings. Video-/Bildmodell erzeugt bei Bedarf kurze Referenzen. Design-/Animations-Agent bestimmt Look, Rig und finale Umsetzungsform.
2. **Dual-Screen-Tutorials:** GPT/Astra formuliert kurze Erklärungen und Ablaufdiagramme; Video-/Bildmodell erstellt Demonstrationsreferenzen für Schütteln, Neigen, Flick, Halten, Tippen, Zielen, Balance und Teamübergaben.
3. **Minispiele:** Reasoning-Modell hilft, Mechanik/Scoring/Edge Cases zu prüfen. Spezialisiertes Coding-Modell kann Implementierung und Tests unterstützen. Video-/Bildmodell erzeugt bei Bedarf Bewegungs-/Kamera-Referenzen; finale Gestaltung bleibt offen.
4. **Sound/Haptik-Mapping:** Reasoning-Modell erstellt ein Ereignis-zu-Feedback-Mapping; Audio-Modell erzeugt Varianten, sofern verfügbar; echte Browser-/Gerätefähigkeiten werden separat getestet.
5. **QA:** Modelle können Testfälle und mögliche Fehlerszenarien vorschlagen. Als bestanden gilt nur ein tatsächlich ausgeführter Test mit dokumentiertem Resultat.

### 12.4 Regeln für Qualität, Kosten und Abhängigkeit

- Für die Modellwahl zählt die konkrete Eignung, nicht die Marke. Führe bei wichtigen Aufgaben kleine A/B-Vergleiche mit mindestens zwei geeigneten Modellen durch, wenn sie ohne unnötige Kosten möglich sind.
- Nutze das Modell, das für die konkrete Aufgabe die beste Mischung aus Qualität, Zuverlässigkeit, Latenz, Kosten und Formatunterstützung bietet.
- Wenn ein Modell nicht über das Gateway erreichbar ist, nicht so tun, als wäre es genutzt worden. Verfügbarkeit als nicht bestätigt markieren und mit einem verfügbaren Modell fortfahren.
- Prüfe Kosten/Credits vor größeren Bild-/Video-Chargen. Unerwartet hohe kostenpflichtige Generierungen nicht ohne Freigabe auslösen.
- Speichere für jedes verwendete KI-Asset Prompt, Modell-ID, Datum, Parameter, Quelldatei/Referenz, Version und Reviewstatus.
- Prüfe Nutzungsrechte, Lizenzen und Anbieterbedingungen, bevor generierte oder fremde Inhalte in die Website eingebaut werden.
- Keine KI-API-Aufrufe während regulärer Spielzüge. Alle freigegebenen Assets werden vorab generiert, geprüft und versioniert.
- KI-Ausgaben sind Entwürfe/Referenzen, bis ein Mensch bzw. zuständiger Agent sie freigegeben hat.

## 13. ENTWICKLUNGSREIHENFOLGE UND GATES

Halte die folgende Reihenfolge ein. Teile nicht alle 48 Spiele auf einmal in einen untestbaren Großumbau.

### Phase 0 – Bestandsaufnahme und Plan

Nur Projektanalyse, Integrationsplan, Risiken, offene Fragen und Vorschlag zur Modulstruktur. Noch kein produktiver Code. Auf Freigabe warten.

### Phase 1 – Verbindung, Beitritt, Sensorprüfung und Kalibrierung

- Zusätzliche Spielroute und Lobby integrieren.
- QR-Beitritt und 1–4 Spieler.
- Freie Plätze durch Bots belegbar.
- Verbindung, Reconnect, Relay-Fallback und Disconnect-Handling.
- Browser-/Sensorprüfung, Berechtigungsdialog, Kalibrierung, Zentrieren und Button-Fallback.
- Zwei-Screen-Test mit einer einfachen synchronisierten Demoaktion.

**Gate:** Auf echten iPhones und Android-Geräten sowie auf Laptop-Browsern manuell prüfen, soweit Geräte verfügbar sind. Fehlende Tests deutlich markieren.

### Phase 2 – Brett, Würfel und Regeln

- 50-Felder-Brett, Spielerpositionen, Zugwechsel.
- Ein-/Zwei-Würfel-Regel serverseitig.
- animierte Hand-/Handy-Schüttelerklärung.
- Würfel- und Endergebnisreaktionen.
- alle Feldtypen, Brücke, eine Wirkung pro Zug, Zielüberschreitung und Duelllogik.

**Gate:** Regeltests mit reproduzierbaren Seeds und Dual-Screen-Synchronisation.

### Phase 3 – Muster-Minispiele 1, 3 und 23

Implementiere zuerst Krabbenrennen, Blinde Uhr und Schwertduell. Diese drei Muster decken Rhythmus/Bewegung, präzises Timing und 1v1-Gesten-/Blocksteuerung ab. Verwende sie, um den Minispielvertrag, Tutorial, Übung, Countdown, Ergebnis und Event-/Reaktionslogik zu validieren.

**Gate:** Alle drei Minispiele mit Sensor und Touch-Fallback, allen Resultattypen und Reaktionen testen.

### Phase 4 – restliche Minispiele in Gruppen zu je drei

Die 45 übrigen Spiele in sinnvollen Gruppen implementieren. Jedes Modul muss den gemeinsamen Vertrag erfüllen und separat testbar sein. Keine Kopie einer Mechanik ohne eigene Regeln, klare Steuerung und Ergebnislogik.

**Gate pro Gruppe:** Funktions-, Ergebnis-, Rollen-, Reaktions-, Geräte- und Regressionstest, bevor die nächste Gruppe integriert wird.

### Phase 5 – Effekte, Audio/Haptik, Performance und Feinschliff

- finale Animations-/Asset-Bindings mit Design-Agent abstimmen;
- Effekte abschaltbar bzw. reduzierbar;
- Animationen und UI-Updates synchronisieren;
- Performance auf normalem Laptop und Mobilgeräten prüfen;
- Sound-/Haptik-Fallbacks, Accessibility und Fehlerzustände verfeinern.

## 14. ABNAHMEKRITERIEN

Das Projekt ist nicht allein deshalb fertig, weil die Lobby sichtbar ist oder ein Minispiel einmal startet. Mindestens folgende Kriterien müssen erfüllt sein:

### Website-Integration
- Bestehende Website-Routen und Kernfunktionen bleiben funktionsfähig.
- Das Partyspiel lässt sich über einen passenden Website-Einstieg öffnen und wieder verlassen.
- Kein API-Schlüssel oder privates Geheimnis liegt in Frontend-Bundles oder öffentlichen Logs.

### Multiplayer und Synchronisation
- 1 bis 4 menschliche Spieler können per QR-Code beitreten.
- freie Plätze können von Bots in drei Stärken übernommen werden.
- Hauptbildschirm und Handys sehen denselben bestätigten Spielzustand.
- zuverlässige Buttonaktionen gehen nicht verloren; Sensordaten blockieren keine zuverlässigen Aktionen.
- Disconnect und Reconnect erzeugen keine doppelten Würfe, Punkte, KO-Events oder Animationen.

### Gameplay
- alle 50 Boardfelder und dokumentierten Feldtypen funktionieren;
- Zugreihenfolge, Würfelregeln, Ziel, Brücke, Tausch, Duell und Ereigniskarten sind nachvollziehbar;
- alle 48 Minispiele sind registriert, startbar, beendbar und geben ein standardisiertes Ergebnis zurück;
- die Modi FFA, 1v3, 2v2 und 1v1 werden korrekt gewertet;
- Gleichstände, Abbrüche und Ausscheiden sind abgedeckt.

### Dual-Screen-Experience
- jedes Minispiel bietet auf dem Handy eine klare Anleitung, Übung, Countdown, aktive Steuerung und persönliche Rückmeldung;
- auf dem Hauptbildschirm ist jederzeit ersichtlich, was in der gemeinsamen Arena passiert;
- geheime Informationen bleiben privat;
- Ereignisse auf dem Handy haben nachvollziehbare Effekte im Hauptspiel und umgekehrt;
- Erklärungen sind knapp, konkrete Handlungsaufforderungen haben maximal fünf Wörter.

### Reaktionen und Haptik
- Würfelqualität und tatsächliches Zugergebnis erzeugen getrennte Reaktionen;
- gute und schlechte Felder, Treffer, Fehler, KO, Sieg, Niederlage, Platz 2–4 und Unentschieden sind abgedeckt;
- Teamreaktionen und Rollenreaktionen für 1v3 sind korrekt;
- Haptik wird nur bei nachgewiesener Plattformunterstützung verwendet;
- Animation/Ton/visuelles Signal funktionieren auch ohne Haptik.

### Geräte und Performance
- mindestens ein echtes iPhone mit Safari und ein echtes Android-Gerät mit Chrome testen, wenn verfügbar;
- Berechtigung erlaubt/verweigert, Sensor nicht vorhanden, Bewegungssensor-Ausfall und Button-Fallback testen;
- normale Laptop-Leistung mit vier Spielern prüfen;
- reduzierte Effekte/Low-motion-Modus testen;
- keine übermäßigen Re-Renders oder unnötigen Sensornetzwerkpakete.

### Testbericht
Jeder Testeintrag nennt: Plattform/Browser/Gerät, Build/Commit, Testfall, Ergebnis, reproduzierbare Schritte und bekannte Einschränkungen. Nicht ausgeführte Tests müssen explizit als „nicht getestet“ markiert werden.

## 15. ERWARTETE LIEFERERGEBNISSE DES IMPLEMENTIERUNGS-AGENTEN

Nach jeder Phase:

1. Liste der geänderten Dateien und Module.
2. Kurze Beschreibung der implementierten Funktion und der gewählten Integrationspunkte in der bestehenden Website.
3. Konfigurationen, Umgebungsvariablen und Setup-/Startbefehle (keine Secrets ausgeben).
4. Automatisierte Tests mit Resultaten.
5. Manuelle Tests und Geräte, auf denen sie tatsächlich ausgeführt wurden.
6. Nicht getestete Punkte, Risiken, offene Entscheidungen und bekannte Fehler.
7. Nächster konkreter Schritt der freigegebenen Roadmap.

Zum Projektabschluss: vollständige Spiel- und Website-Regression, Liste aller 48 Minispiele mit Teststatus, Netzwerk-/Browser-Kompatibilitätsbericht, offene Design-Agent-Schnittstellen und dokumentierte Übergabe.

## 16. WAS DU NICHT ENTSCHEIDEN DARFST

Ohne Freigabe nicht festlegen:

- finale Art Direction, Farbwelt, Typografie, Figurenform oder Figurenpersönlichkeiten;
- endgültige 3D-Asset-Quelle, Character-Rig-Stil, Materiallook oder Animationssprache;
- finales Sounddesign oder Musikstil;
- eine neue Markenidentität oder einen neuen Namen für die Website;
- das Ersetzen des bestehenden Website-Designsystems;
- die Nutzung bezahlter externer Services mit unerwarteten Kosten;
- eine native App als Voraussetzung, solange die Website-Lösung noch nicht ausreichend geprüft wurde.

Du darfst neutrale technische Platzhalter und semantische Animation-IDs definieren, damit der Design-Agent später passende Assets und Animationen einsetzen kann.

## 17. ABSCHLIESSENDE ANWEISUNG

Arbeite sorgfältig, modular und nachweisbar. Behandle die vorhandene Website als Produkt, das erweitert und nicht beschädigt werden darf. Behandle das Handy als persönliche interaktive Spielfläche und den Hauptbildschirm als gemeinsame Bühne. Baue Figurenreaktionen, Würfeln, Minispiele, Rollen, Teamresultate und Haptik als zusammenhängendes Event-System. Nutze spezialisierte KI-Modelle über das vorhandene Gateway aktiv, sobald sie für eine konkrete Aufgabe besser geeignet und tatsächlich verfügbar sind. Halte die visuelle Gestaltung bewusst offen und übergib ihr klare semantische Schnittstellen.

**Beginne jetzt ausschließlich mit Phase 0: Bestandsaufnahme und Plan. Noch keinen produktiven Code ändern.**

---

## ANLAGEN, DIE DEM AGENTEN MITGEGEBEN WERDEN MÜSSEN

- `Insel_Party_Funktionsreferenz_v0.3.docx`
- `Insel_Party_Funktionsreferenz_v0.3.html`
- `Insel_Party_GDD_Dual_Screen_v0.2.docx`
- `Insel_Party_Visual_Concept_v0.2.html`
- vollständiger Quellcode / Repository der bestehenden Website

Wenn eine dieser Dateien nicht vorhanden ist, soll der Agent sie nicht durch eine Vermutung ersetzen, sondern die fehlende Anlage im Plan benennen. Die Referenzunterlagen enthalten die detaillierten Einzelbeschreibungen, Screenshots/Links, Controllerbeispiele, Reaktionsmatrix, Haptikreferenzen und Testfälle.
