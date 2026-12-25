# Lumi zählt

Zählspiel für Kinder ab etwa 3 Jahren: Das Papier-Einhorn Lumi lebt in einer pastellfarbenen Origami-Welt.
Läuft als Web-App im Browser, gedacht für iPad und iPhone im Querformat. Kein Konto, keine Werbung, kein Build-Schritt.

## Spiele

| Spiel | Übt |
|---|---|
| Würfel-Blitz | Würfelbilder auf einen Blick erkennen |
| Fingerzahlen | Finger erkennen, Ziffer antippen, Ziffer malen |
| Hör mal! | Gesprochene Zahl auf dem Würfel finden (1 bis 6), Malen danach wahlweise |
| Fütter Lumi | Eine Menge genau abzählen |
| Hüpfpfad | Würfelzahl sagen und Hüpfer abzählen auf einem Spielfeld mit 30 Wolken, allein oder zu zweit |
| Zahlen malen | Ziffern mit dem Finger nachfahren |

Geplant: Zahlen-Verstecken, Paare finden, Zahlenzug, Kaufladen. Später Buchstaben.

## Starten

Die App braucht einen Webserver, ein Doppelklick auf `index.html` reicht nicht:

    python3 -m http.server 8000

## Aufbau

- `js/main.js`: Ablauf, Start, Auswahl, Sticker, Spielzeit
- `js/games.js`: die sechs Spiele
- `js/world.js`: 3D-Bühne, Kamera, Würfel, Futter
- `js/paper.js`: Faltformen, Lumi, Landschaft
- `js/art.js`: Tiere, Sticker und Symbole als SVG
- `js/sound.js`: Stimme, eigene Aufnahmen, Geräusche, Musik
- `js/parent.js`: Elternbereich
- `js/store.js`: Spielstand und Lernstand
- `vorschau/`: die drei Look-Entwürfe, umgesetzt wurde A

Namen, Spielstand, Sprachaufnahmen und gelernte Klangmerkmale (`js/ear.js`) bleiben auf dem Gerät und werden nirgendwohin gesendet.

## Regeln für neue Spiele

- Kein Zeitdruck und kein "Falsch!". Nach einem Fehler wird gemeinsam gezählt, dann darf das Kind noch einmal.
- Alles wird gesprochen. Neue Sätze gehören in `PHRASES` in `js/sound.js`, dann lassen sie sich auch selbst aufnehmen.
- Ein liegender Würfel zeigt nur auf der Ergebnisseite Augen.
- Die Schwierigkeit stellen die Eltern ein, sie ändert sich nicht von selbst.
