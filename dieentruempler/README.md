# Die Entrümpler — Website und Kalkulationstool

Lead-Strecke für eine Entrümpelungs-GbR im Raum Freiburg. Ein Besucher soll in
zwei Minuten zu einer Kostenspanne kommen; der Betrieb bekommt daraus die
Daten, aus denen später eine echte Preisliste entsteht.

---

## Vor dem Livegang — Pflicht, nicht Kür

Die Seite ist **nicht startklar**. Diese Punkte sind bewusst offen gelassen,
weil sie niemand raten darf:

1. **`config/betrieb.ts` ausfüllen.** Alles mit `TODO_AUSFUELLEN` landet im
   Impressum. Ein unvollständiges Impressum ist abmahnfähig. Solange etwas
   fehlt, blendet die Fußzeile einen unübersehbaren Warnkasten ein.
2. **Rechtstexte anwaltlich erstellen lassen.** Datenschutzerklärung,
   Widerrufsbelehrung und Auftragsbedingungen. Die Seiten stehen, die Struktur
   steht, der Wortlaut fehlt und ist als `TODO: anwaltlich prüfen` markiert.
   Eine fehlerhafte Widerrufsbelehrung ist der teuerste Fehler, den diese
   Branche machen kann — ohne sie beginnt die Frist nicht zu laufen, und der
   Kunde kann nach vollständig erbrachter Räumung noch widerrufen.
3. **Umgebungsvariablen setzen** (siehe `.env.example`). Ohne
   `RESEND_API_KEY` und `BENACHRICHTIGUNG_AN` erreicht keine Anfrage jemanden.
4. **Echte Fotos einsetzen.** Überall, wo `<Fotoplatz>` steht. Keine
   Stockbilder — in dieser Branche zerstört ein gekauftes Lächeln das Vertrauen
   sofort.

Offene Fragen an den Auftraggeber stehen unten unter „Was noch geklärt werden
muss".

---

## Start

```bash
npm install          # erzeugt per postinstall auch den Prisma-Client
cp .env.example .env.local
npm run dev
```

Ohne Datenbank und ohne Mailversand läuft die Seite trotzdem — sie schreibt
dann Warnungen ins Log. Das ist ein Notlauf für die Entwicklung, kein Zustand
für den Betrieb.

Datenbank anlegen, sobald `DATABASE_URL` steht:

```bash
npx prisma migrate dev --name init
```

## Verwendete Versionen

Zum Zeitpunkt der Erstellung aus der npm-Registry geprüft, nicht aus dem
Gedächtnis übernommen:

| Paket      | Version |
| ---------- | ------- |
| Next.js    | 16.3.0  |
| React      | 19.2.8  |
| Tailwind   | 4.x     |
| Prisma     | 7.9.1   |
| Zod        | 4.x     |
| Node lokal | 22.x    |

Prisma 7 hat die Verbindung umgestellt: Die URL steht nicht mehr in
`schema.prisma`, sondern in `prisma.config.ts` (Migrationen) und läuft zur
Laufzeit über einen Driver-Adapter (`src/lib/db.ts`).

---

## Wo was steht

```
config/pricing.ts      Alle Preisannahmen. Die EINZIGE Stelle dafür.
config/kalkulation.ts  Interne Kostensätze — bewusst leer, siehe unten.
config/betrieb.ts      Betriebsdaten, Impressumsangaben, offene Punkte.
src/lib/schema.ts      Zod-Schema, geteilt zwischen Client und Server.
src/lib/berechnung.ts  Reine Preisfunktion. Client und Server rechnen gleich.
src/app/aktionen.ts    Server Action: validieren, speichern, mailen.
src/components/        Rechner, Ergebnis, UI-Bausteine.
src/app/intern/        Passwortgeschützt: Anfragen + Kalkulationsbogen.
```

---

## Die Preislogik

Der Betrieb hat **keine eigene Kalkulation**. Deshalb gibt der Rechner keine
Zahl aus, sondern eine Spanne — und die Startwerte stammen aus Marktübersichten
fremder Betriebe, nicht aus dieser GbR. Das steht so auch im Code.

```
volumen    = flaeche * fuellgrad_faktor
grundpreis = volumen * preis_pro_m3 * objektart_faktor
zuschlaege = etage + zufahrt + sondermuell + demontage
spanne     = (grundpreis + zuschlaege) * 0.85 bis 1.30
```

Zwei Dinge sind wichtig:

- **`PRICING_VERSION` bei jeder Änderung hochzählen.** Jeder Lead speichert,
  welcher Preisstand galt. Ohne das lässt sich eine alte Schätzung später nicht
  mehr nachvollziehen.
- **Die Spanne wird auf 50 Euro gerundet.** Eine Zahl wie „1.847" behauptet
  eine Genauigkeit, die es hier nicht gibt.

Abweichung vom ursprünglichen Briefing: Ein Faktor je Objektart geht zusätzlich
ein. Ohne ihn wird die Objektart in Schritt 1 abgefragt, ohne irgendetwas zu
beeinflussen — ein Keller kostet pro Kubikmeter aber mehr Handarbeit als eine
ebenerdige Halle. Die Faktoren stehen in `config/pricing.ts` und sind dort
ausdrücklich als ungeprüfte Annahme markiert.

---

## Kalkulationsbogen für den Besichtigungstermin

`/intern/kalkulation` — der Teil, mit dem vor Ort gerechnet wird.

Zwei Unterschiede zum Online-Rechner:

1. **Hier steht eine Zahl, keine Spanne.** Nach der Besichtigung ist der Preis
   verbindlich.
2. **Hier wird von den Kosten her gerechnet**, nicht vom Marktpreis: eigene
   Stundensätze, eigenes Fahrzeug, echte Entsorgungspreise. Am Ende zeigt der
   Bogen, wie weit die Online-Schätzung danebenlag — genau dieser Abgleich
   stellt die Preisliste nach 15 bis 20 Aufträgen auf eigene Füße.

Aufbau: Objektdaten, Raumaufnahme Zeile für Zeile, Sonderposten, Aufwand,
eigene Kostensätze, Preisbildung, Abgleich mit der Online-Schätzung,
Unterschriftenteil und ein Block für die Ist-Daten nach dem Auftrag.

**Drucken:** Zwei Knöpfe oben.

- *Ausgefüllt drucken* — kommt in die Akte.
- *Blanko drucken* — dieselbe Struktur ohne Werte, zum Mitnehmen. Das ist der
  Normalfall: Im Keller eines Altbaus gibt es keinen Empfang, und eine Hand am
  Handy ist eine Hand weniger zum Messen.

Beides ist auf A4 ausgelegt, ohne Navigation und ohne Farbflächen.

**Die eigenen Kostensätze stehen nicht im Code.** `config/kalkulation.ts`
enthält absichtlich keine Zahlen: Was eine Tonne Sperrmüll am örtlichen
Wertstoffhof kostet, was das Fahrzeug pro Tag kostet und welcher Stundensatz
für die eigene Arbeitszeit angesetzt wird, weiß dieser Betrieb noch nicht.
Erfundene Werte sähen aus wie eine Kalkulation und wären geraten. Wer sie
einmal im Browser einträgt, bei dem merkt der Browser sie sich (localStorage);
wer sie dauerhaft hinterlegen will, trägt sie in die Konfigurationsdatei ein.

Fehlt ein Satz, zeigt der Bogen **keinen Gesamtpreis**, sondern benennt, was
fehlt. Eine Kalkulation mit Lücke sieht sonst aus wie eine vollständige.

---

## Rechtliches im Code

| Thema | Umsetzung |
| --- | --- |
| Impressum | § 5 DDG (nicht § 5 TMG — das wurde am 14.05.2024 abgelöst). Beide Gesellschafter, ladungsfähige Anschrift. |
| Ergebnistext | Immer „unverbindliche Kostenschätzung", immer eine Spanne, nie „Angebot", „Festpreis" oder „Kostenvoranschlag". Hinweis steht direkt beim Ergebnis. |
| Cookie-Banner | Nicht vorhanden, weil nichts Einwilligungspflichtiges eingesetzt wird. Kein Banner ist besser als ein gutes Banner. |
| Schriften | Werden zur Bauzeit geladen und selbst ausgeliefert. Keine Besucher-IP geht an Google. |
| Newsletter | Getrennte, nicht vorangekreuzte Checkbox. Double-Opt-in ist **noch nicht gebaut** — bis dahin darf an diese Adressen keine Werbung raus. |
| Widerruf | Zwei getrennte Pflichtfelder nach § 357a Abs. 2 BGB auf dem Kalkulationsbogen, weil der Vertrag beim Kunden zu Hause unterschrieben wird. |
| IP-Speicherung | Nur bei erteilter Newsletter-Einwilligung, ausschließlich als Nachweis dafür. |

---

## Gestaltung

Ein Prinzip, konsequent: **dicht nach leer.** Oben ist die Seite ein enges
Raster, nach unten wird sie Abschnitt für Abschnitt luftiger, bis der
Kontaktbereich fast nur noch aus Fläche und einer Telefonnummer besteht. Das
ist die Bewegung, die der Betrieb verkauft — aus vollgestellt wird leer.

Das kostet kein JavaScript und keine Scroll-Bibliothek; es sind Abstandswerte
(`--raum-1` bis `--raum-5` in `globals.css`). Deshalb funktioniert es auch auf
einem alten Handy und bei abgeschalteten Animationen.

Bewegung gibt es an genau zwei Stellen: dem Übergang zwischen den
Formularschritten und der Zahl, die am Ende hochzählt. `prefers-reduced-motion`
wird respektiert.

Fünf Farbwerte: ein Petrol als Träger, ein warmes Signalgelb **ausschließlich**
für die eine Handlungsaufforderung, drei Grautöne. Sobald das Gelb ein zweites
Mal auf einem Bildschirm auftaucht, zeigt es nichts mehr an.

Bewusste Abweichung vom Briefing: kein shadcn/ui. Für Form, Dialog und Progress
kämen react-hook-form und mehrere Radix-Pakete mit — JavaScript, das auf einem
Handy in schlechtem Netz erst geladen werden muss, während die Vorgabe bei
Lighthouse über 90 liegt. Die drei Bausteine sind von Hand gebaut, auf Basis
echter Radio- und Checkbox-Eingaben, damit Tastatur und Screenreader ohne
Nachbau funktionieren.

---

## Was noch geklärt werden muss

Nicht vom Entwickler zu entscheiden:

1. **Domain** — welche ist registriert und auf wen? Empfehlung im Code:
   `dieentruempler.de` als primäre ASCII-Domain, die Umlaut-Variante
   (`xn--dieentrmpler-jlb.com`) per 301 darauf. Umlaute im Domainteil einer
   E-Mail-Adresse werden über die Breite der Mailserver nicht zuverlässig
   unterstützt — dieses Risiko braucht niemand.
2. **Einzugsgebiet** — Radius um Freiburg in Kilometern?
3. **Eigene Kostenstruktur** — Tonne Sperrmüll, Fahrzeug pro Tag, eigener
   Stundensatz. Ohne diese drei Zahlen ist jede Preisangabe geraten.
4. **Wertanrechnung** — werden verkäufliche Gegenstände gegen den Räumungspreis
   verrechnet?
5. **Erreichbarkeit** — wer nimmt Anrufe an und in welcher Zeit? Eine Seite,
   die Anfragen erzeugt, auf die niemand innerhalb einer Stunde reagiert,
   verbrennt Leads.
6. **Betriebshaftpflicht** — vorhanden? Gehört auf die Seite.
7. **Markenrecherche** „Die Entrümpler" im DPMA-Register. Der Begriff ist
   beschreibend und damit vermutlich schwach schutzfähig, es kann aber
   eingetragene Wort-Bild-Marken geben. Anwaltsfrage.

---

## Noch nicht gebaut (Phase 2 und 3)

- Double-Opt-in für den Newsletter
- Fotoanalyse durch ein Modell (nur Einstufung `wenig|normal|voll|extrem` plus
  erkannte Sonderfälle, keine Zahl, Ergebnis geht an den Betrieb statt an den
  Kunden)
- Lokales SEO: `LocalBusiness`-Auszeichnung, Ortsseiten
- Terminbuchung, Angebots-PDF
