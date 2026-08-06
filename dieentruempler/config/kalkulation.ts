/**
 * INTERNE KOSTENSÄTZE für den Besichtigungs-Kalkulationsbogen.
 *
 * Diese Datei enthält bewusst KEINE Zahlen.
 *
 * Der Betrieb kennt seine eigenen Kosten pro Kubikmeter zum jetzigen Zeitpunkt
 * nicht (siehe Briefing, Abschnitt 10, offene Punkte 3). Erfundene Kostensätze
 * wären hier schädlicher als leere Felder: Sie sehen aus wie eine Kalkulation,
 * sind aber geraten, und ein daraus abgeleiteter Angebotspreis wäre es auch.
 *
 * Deshalb sind alle Werte `null`. Die Kalkulationsseite zeigt dann ein leeres
 * Eingabefeld statt einer Zahl. Sobald ein Wert einmal im Browser eingetragen
 * wurde, merkt sich die Seite ihn lokal (localStorage) — es muss also nur ein
 * einziges Mal ausgefüllt werden, ohne dass hier jemand deployen muss.
 *
 * Wer die drei Grundwerte kennt, trägt sie hier ein. Ab dann sind sie auf jedem
 * Gerät vorbelegt.
 */

export type Kostensatz = {
  id: string;
  label: string;
  einheit: string;
  /** null = unbekannt, muss vor Ort oder einmalig im Browser eingetragen werden */
  wert: number | null;
  hinweis: string;
};

export const KOSTENSAETZE: Kostensatz[] = [
  {
    id: "stundensatzPerson",
    label: "Stundensatz je Arbeitskraft",
    einheit: "EUR/h",
    wert: null,
    hinweis:
      "Eigene Arbeitszeit mit einrechnen, nicht nur Aushilfen. Branchenüblich kursieren 45 bis 65 EUR — das ist der Marktpreis, nicht deine Kosten.",
  },
  {
    id: "fahrzeugProTag",
    label: "Fahrzeug je Einsatztag",
    einheit: "EUR/Tag",
    wert: null,
    hinweis: "Leasing oder Abschreibung, Versicherung, Steuer, Sprit, Wartung — auf Einsatztage umgelegt.",
  },
  {
    id: "entsorgungProTonne",
    label: "Entsorgung Sperrmüll je Tonne",
    einheit: "EUR/t",
    wert: null,
    hinweis: "Preis des örtlichen Wertstoffhofs. Getrennte Fraktionen kosten unterschiedlich — hier den Mischpreis.",
  },
  {
    id: "entsorgungProTonneSonder",
    label: "Entsorgung Sondermüll je Tonne",
    einheit: "EUR/t",
    wert: null,
    hinweis: "Farben, Öle, Asbestverdacht, Elektroschrott. Nur eintragen, wenn belegt.",
  },
  {
    id: "anfahrtProKm",
    label: "Anfahrt je Kilometer",
    einheit: "EUR/km",
    wert: null,
    hinweis: "Nur ansetzen, wenn nicht schon im Fahrzeug-Tagessatz enthalten. Sonst leer lassen.",
  },
  {
    id: "gemeinkostenProzent",
    label: "Gemeinkostenzuschlag",
    einheit: "%",
    wert: null,
    hinweis: "Versicherung, Buchhaltung, Werbung, Ausfallzeiten. Auf die direkten Kosten aufgeschlagen.",
  },
  {
    id: "gewinnProzent",
    label: "Gewinnaufschlag",
    einheit: "%",
    wert: null,
    hinweis: "Der Teil, der übrig bleiben soll. Ohne ihn arbeitest du zum Selbstkostenpreis.",
  },
];

/**
 * Umrechnung Volumen auf Gewicht. Nötig, weil der Wertstoffhof nach Tonnen
 * abrechnet, geschätzt wird aber in Kubikmetern.
 *
 * ANNAHME, nicht belegt. Die tatsächliche Schüttdichte hängt vom Räumgut ab und
 * schwankt stark. Diese Werte sind ein Startpunkt und gehören zu dem, was nach
 * den ersten Aufträgen aus den echten Wiegescheinen ersetzt wird — dafür ist
 * das Feld „tatsächliche Entsorgungskosten" in der Lead-Tabelle da.
 */
export const SCHUETTDICHTE_T_PRO_M3 = {
  wenig: 0.08,
  normal: 0.12,
  voll: 0.15,
  extrem: 0.2,
} as const;

/**
 * Räume, die auf dem Papierbogen vorgedruckt sind. Beim Rundgang wird Raum für
 * Raum geschätzt — das ist erfahrungsgemäß genauer als eine Gesamtschätzung
 * für das ganze Objekt und lässt sich am Ende gegen die Online-Schätzung halten.
 */
export const RAUM_VORLAGE = [
  "Flur",
  "Wohnzimmer",
  "Schlafzimmer",
  "Kinderzimmer",
  "Küche",
  "Bad",
  "Abstellraum",
  "Keller",
  "Dachboden",
  "Garage",
  "Balkon oder Garten",
  "",
] as const;
