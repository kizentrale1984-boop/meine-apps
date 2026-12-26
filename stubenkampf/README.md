# Stubenkampf

2D-Kampfspiel in Pixel-Art im Stil der Spielhallen der frühen 90er. Vier eigene Figuren kämpfen in einer weihnachtlichen Stube.

**Spielen:** https://kizentrale1984-boop.github.io/meine-apps/stubenkampf/

## Bedienung

**Handy:** quer halten. Links der Steuerkreis, rechts die Knöpfe, Pause mit einem Tipp auf die Uhr. Zu zweit geht es am Handy nur mit Gamepad.

**PC:**

| | Spieler 1 | Spieler 2 |
|---|---|---|
| Laufen | A / D | Pfeil links / rechts |
| Springen, Ducken | W, S | Pfeil hoch, runter |
| Leichter Schlag, schwerer Schlag, Tritt | F, G, H | 1, 2, 3 |
| Spezial 1, Spezial 2 | R, T | 4, 5 |
| Block | Leertaste | 0 oder rechte Umschalttaste |

P oder Esc: Pause. V: Vollbild. Grün umrandete Knöpfe heißen: Der Angriff reicht bis zum Gegner.

- **Werfen:** ganz nah heran, Laufrichtung plus schwerer Schlag. Geht durch den Block.
- **Nachsetzen:** leicht, schwer, Spezial schnell hintereinander, wenn der Schlag trifft.
- **Unten durch:** Fußfeger und Brunos Beben nur geduckt blocken. Sprungangriffe nur im Stehen blocken.
- **Gamepad:** Stick bewegen, X leicht, Y schwer, A Tritt, B Spezial 1, RB Spezial 2, LB/LT/RT Block.

## Figuren

| Figur | Stil | Spezial 1 | Spezial 2 |
|---|---|---|---|
| Raik | Straßenboxer | Glutball | Kometenstoß |
| Mina | Taekwondo | Blitzsichel | Donnerdreher |
| Bruno | Schmied und Ringer | Erdbeben | Rammbock |
| Bao | Mönch der Jadehand | Jadekugel | Kranichflug |

## Stand

Version 1.0 (26.12.2026): 1 Spieler mit vier Kämpfen in drei Stärken, 2 Spieler am PC oder mit Gamepads. Läuft nach dem ersten Öffnen auch ohne Internet.

## Technik

- `index.html` enthält das ganze Spiel samt Bildern und Klängen. Keine fremden Bibliotheken.
- `sw.js` ist der Offline-Modus, `manifest.webmanifest` und die Symbole braucht die Installation.
- Einstellungen bleiben nur auf dem Gerät. Keine Werbung, kein Tracking.

## Herkunft

- Treffer, Stürze und Kampfschreie: freie Aufnahmen (CC0, ein Teil unter ZLIB) von OpenGameArt und Kenney: wet towel sounds von Iwan Gabovitch (qubodup), 37 hits/punches von Independent.nu, Male Grunt/Yelling sounds von HaelDB, Voice Packs von wolfwoot und cicifyre, Impact Sounds von Kenney
- Ansager: mit espeak-ng erzeugt. Musik, Effektklänge und alle Bilder: für dieses Spiel gemacht
- Schriften: Press Start 2P, Silkscreen, Archivo Black (SIL Open Font License 1.1)
