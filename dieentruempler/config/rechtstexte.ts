/**
 * RECHTSTEXTE — zentrale Pflege.
 *
 * Impressum und Datenschutzerklärung sind hier vollständig ausformuliert.
 * Sie beschreiben, was diese Seite tatsächlich tut, und stützen sich auf
 * überprüfbare Rechtsgrundlagen.
 *
 * Die Widerrufsbelehrung ist ein Sonderfall, und zwar aus einem sachlichen
 * Grund: Für sie gibt es ein AMTLICHES MUSTER (Anlage 1 zu Artikel 246a § 1
 * Absatz 2 Satz 2 EGBGB). Wer dieses Muster unverändert und korrekt
 * ausgefüllt verwendet, genießt die sogenannte Gesetzlichkeitsfiktion — die
 * Belehrung gilt dann als ordnungsgemäß. Wer den Text umformuliert, verliert
 * diesen Schutz, auch wenn der eigene Text inhaltlich richtig wäre.
 *
 * Ein aus dem Gedächtnis nacherzählter Mustertext wäre deshalb schlechter als
 * gar keiner: Er sähe amtlich aus, wäre es aber nicht. Deshalb steht der
 * Wortlaut unten als klar begrenzter Einsetzpunkt.
 */

import { BETRIEB, TODO } from "./betrieb";

/**
 * Der amtliche Mustertext, wörtlich aus Anlage 1 EGBGB.
 *
 * SO EINSETZEN:
 *   1. https://www.gesetze-im-internet.de/bgbeg/anlage_1.html öffnen
 *   2. Abschnitte „Widerrufsrecht" und „Folgen des Widerrufs" kopieren
 *   3. Die Gestaltungshinweise abarbeiten — für diesen Betrieb sind das:
 *      - Vertragstyp: Dienstleistung (Räumung), nicht Warenkauf
 *      - Fristbeginn: Tag des Vertragsabschlusses
 *      - keine Rücksendekosten, weil keine Ware geliefert wird
 *      - Wertersatzhinweis bei vorzeitigem Beginn aufnehmen
 *   4. Namen, Anschrift, Telefon und E-Mail einsetzen — die stehen in
 *      config/betrieb.ts und werden unten automatisch eingefügt
 *
 * Solange hier `null` steht, zeigt die Seite einen unübersehbaren Hinweis
 * statt eines Textes, der amtlich aussieht, aber keiner ist.
 */
export const MUSTER_WIDERRUFSBELEHRUNG: string | null = null;

/**
 * Verbraucherstreitbeilegung nach § 36 VSBG.
 *
 * Geprüft: Die allgemeine Informationspflicht nach § 36 Absatz 1 Nummer 1
 * VSBG gilt NICHT für Unternehmer, die am 31. Dezember des vorangegangenen
 * Jahres zehn oder weniger Personen beschäftigt haben. Gezählt werden Köpfe,
 * nicht Vollzeitstellen.
 *
 * Eine GbR aus zwei Gesellschaftern liegt darunter. Der Hinweis ist damit
 * nicht verpflichtend — eine freiwillige Erklärung schadet aber nicht und
 * wirkt seriös. Unabhängig von der Beschäftigtenzahl bleibt die Pflicht nach
 * § 36 Absatz 1 Nummer 2 bestehen, sobald man sich zur Teilnahme verpflichtet
 * hat oder gesetzlich verpflichtet ist.
 *
 * Auf `true` setzen, sobald die Zahl der Beschäftigten über zehn steigt oder
 * eine Teilnahmeverpflichtung eingegangen wurde.
 */
export const VSBG_HINWEIS_PFLICHTIG = false;

/** Wird auf mehreren Seiten gebraucht: Anbieter in einer Zeile. */
export function anbieterZeile(): string {
  const teile = [
    `${BETRIEB.name} ${BETRIEB.rechtsform}`,
    BETRIEB.strasse !== TODO ? BETRIEB.strasse : null,
    BETRIEB.plz !== TODO && BETRIEB.ort !== TODO ? `${BETRIEB.plz} ${BETRIEB.ort}` : null,
  ].filter(Boolean);
  return teile.join(", ");
}

/**
 * Die Dienstleister, die personenbezogene Daten zu sehen bekommen.
 *
 * Diese Liste muss stimmen — sie ist der Kern der Datenschutzerklärung. Wer
 * einen Dienst austauscht, ändert sie hier und nirgends sonst.
 *
 * `sitz` und `avv` sind bewusst als offen markiert, wo der Vertrag noch nicht
 * geschlossen ist. Ein Auftragsverarbeitungsvertrag nach Art. 28 DSGVO ist
 * Pflicht, bevor der Dienst produktiv Daten verarbeitet.
 */
export const DIENSTLEISTER = [
  {
    zweck: "Hosting und Auslieferung der Website",
    dienst: "Vercel",
    sitz: "USA, mit EU-Rechenzentren",
    daten: "Server-Logdaten, IP-Adresse, angeforderte Seite, Zeitpunkt",
    avvGeschlossen: false,
  },
  {
    zweck: "Speicherung der Anfragen",
    dienst: "Postgres-Datenbank (Neon oder Supabase)",
    sitz: "EU",
    daten: "Alle Angaben aus dem Formular",
    avvGeschlossen: false,
  },
  {
    zweck: "Versand der Kostenschätzung und der internen Benachrichtigung",
    dienst: "Resend",
    sitz: "USA",
    daten: "Name, E-Mail-Adresse, Inhalt der Anfrage",
    avvGeschlossen: false,
  },
  {
    zweck: "Speicherung hochgeladener Fotos",
    dienst: "Vercel Blob",
    sitz: "USA, mit EU-Rechenzentren",
    daten: "Die freiwillig hochgeladenen Bilder",
    avvGeschlossen: false,
  },
] as const;

/** Aufbewahrungsfristen. Werden in der Datenschutzerklärung genannt. */
export const SPEICHERDAUER = {
  anfrageOhneAuftrag: "6 Monate nach der letzten Kommunikation",
  anfrageMitAuftrag:
    "bis zum Ablauf der gesetzlichen Aufbewahrungsfristen, in der Regel 10 Jahre nach Ablauf des Kalenderjahres (§ 147 AO, § 257 HGB)",
  fotos: "spätestens 3 Monate nach Abschluss oder Absage des Auftrags",
  serverLogs: "7 Tage",
} as const;
