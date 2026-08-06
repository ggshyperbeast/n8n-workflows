/**
 * ZENTRALE PREISKONFIGURATION — die einzige Stelle, an der Preisannahmen stehen.
 *
 * ACHTUNG: Startwerte aus Marktrecherche, NICHT aus eigener Kalkulation.
 * Nach den ersten 15 echten Aufträgen komplett ersetzen.
 *
 * Herkunft der Startwerte: öffentlich zugängliche Marktübersichten von
 * Wettbewerbern und Branchenportalen, Stand Mitte 2026. Das sind
 * Orientierungswerte einer Branche, keine Kalkulation dieses Betriebs.
 * Freiburg ist weder Großstadt im Sinne von München oder Hamburg noch
 * ländlich — der Startkorridor ist bewusst konservativ und ohne Rabatt gesetzt.
 *
 * Wer hier etwas ändert, MUSS PRICING_VERSION hochzählen. Ohne das lässt sich
 * später nicht mehr rekonstruieren, mit welchen Faktoren eine alte Schätzung
 * entstanden ist.
 */

export const PRICING_VERSION = "2026-08-markt-1";

export const PRICING = {
  preisProM3: 95, // EUR, Marktmitte, konservativ
  mindestauftrag: 350, // EUR, deckt Anfahrt + Mindestaufwand
  fuellgrad: {
    wenig: 0.2, // teilgeräumt, wenige Möbel
    normal: 0.3, // normal möbliert
    voll: 0.45, // stark möbliert, volle Schränke
    extrem: 0.7, // Messie-Situation
  },
  zuschlaege: {
    proEtageOhneAufzug: 0.08, // je Etage, prozentual auf Grundpreis
    schlechteZufahrt: 0.1,
    sondermuell: 250, // EUR pauschal, wird immer besichtigt
    kuecheDemontage: 280, // EUR
    einlagerung: 0, // offen, noch nicht kalkuliert
  },
  spanne: { unten: 0.85, oben: 1.3 },

  /**
   * Rundung der Kundenspanne auf volle Euro-Schritte. 50 signalisiert
   * Schätzung. Eine Zahl wie „1.847" behauptet eine Genauigkeit,
   * die es an dieser Stelle nicht gibt.
   */
  rundungAufEuro: 50,
} as const;

/**
 * Objektarten. Der Faktor bildet ab, dass ein Keller pro Kubikmeter mehr
 * Handarbeit kostet als eine ebenerdige Halle: enge Treppen, schlechtes Licht,
 * kein direkter Zugang zum Fahrzeug.
 *
 * ANNAHME, nicht belegt: Diese Faktoren stammen aus keiner Erhebung. Sie sind
 * eine erste Setzung und gehören zu den Werten, die nach den ersten echten
 * Aufträgen als Erstes überprüft werden.
 */
export const OBJEKTARTEN = [
  { id: "wohnung", label: "Wohnung", faktor: 1.0, flaecheTypisch: 70 },
  { id: "haus", label: "Haus", faktor: 1.05, flaecheTypisch: 140 },
  { id: "keller", label: "Keller oder Dachboden", faktor: 1.15, flaecheTypisch: 30 },
  { id: "garage", label: "Garage", faktor: 0.95, flaecheTypisch: 18 },
  { id: "gewerbe", label: "Gewerbe", faktor: 1.0, flaecheTypisch: 200 },
  { id: "grundstueck", label: "Grundstück", faktor: 0.9, flaecheTypisch: 300 },
] as const;

export type ObjektartId = (typeof OBJEKTARTEN)[number]["id"];

export const FUELLGRADE = [
  {
    id: "wenig",
    label: "Fast leer",
    beschreibung: "Teilgeräumt, einzelne Möbel stehen noch.",
  },
  {
    id: "normal",
    label: "Normal möbliert",
    beschreibung: "Bewohnt wie üblich. Schränke, Betten, Sofa, Küche.",
  },
  {
    id: "voll",
    label: "Sehr voll",
    beschreibung: "Volle Schränke, Kartons, Keller und Dachboden mit dabei.",
  },
  {
    id: "extrem",
    label: "Komplett vollgestellt",
    beschreibung: "Böden nicht frei begehbar, Räume bis unter die Decke.",
  },
] as const;

export type FuellgradId = (typeof FUELLGRADE)[number]["id"];

/**
 * Besonderheiten aus Schritt 5. `aufschlagEuro` ist ein Pauschalbetrag,
 * `besichtigungPflicht` markiert die Fälle, die ohne Vor-Ort-Termin nicht
 * seriös bepreisbar sind.
 */
export const BESONDERHEITEN = [
  {
    id: "einbaukueche",
    label: "Einbauküche",
    hinweis: "Muss demontiert werden",
    aufschlagEuro: PRICING.zuschlaege.kuecheDemontage,
    besichtigungPflicht: false,
  },
  {
    id: "klavier",
    label: "Klavier oder Flügel",
    hinweis: "Sondertransport",
    aufschlagEuro: 0,
    besichtigungPflicht: true,
  },
  {
    id: "oeltank",
    label: "Öltank oder Ölheizung",
    hinweis: "Sondermüll, Fachentsorgung",
    aufschlagEuro: PRICING.zuschlaege.sondermuell,
    besichtigungPflicht: true,
  },
  {
    id: "elektro",
    label: "Viele Elektrogeräte",
    hinweis: "Getrennte Entsorgung",
    aufschlagEuro: 0,
    besichtigungPflicht: false,
  },
  {
    id: "garten",
    label: "Gartenabfälle oder Schuppen",
    hinweis: "Grünschnitt getrennt",
    aufschlagEuro: 0,
    besichtigungPflicht: false,
  },
] as const;

export type BesonderheitId = (typeof BESONDERHEITEN)[number]["id"];

/**
 * Vorbelegung für die Zimmer-Abkürzung in Schritt 2.
 *
 * WICHTIG: Diese Werte sind ANNAHMEN, keine belegte Statistik. Sie werden dem
 * Nutzer als Quadratmeterzahl angezeigt und sind von ihm korrigierbar — die
 * Umrechnung passiert also sichtbar, nicht versteckt. Damit trägt eine
 * Ungenauigkeit hier nicht bis in den Preis durch, ohne dass es jemand merkt.
 *
 * Als Anker dient der einzige belegte Wert: Die durchschnittliche Wohnfläche je
 * Wohnung in Deutschland lag zum Jahresende 2024 bei 94,0 m²
 * (Statistisches Bundesamt, Pressemitteilung Nr. 336 vom 18.09.2025).
 * Eine belastbare bundesweite Durchschnittszahl für „Räume je Wohnung" ließ
 * sich nicht verifizieren, deshalb ist die Staffelung unten gesetzt und
 * nicht abgeleitet.
 */
export const ZIMMER_VORBELEGUNG: Record<number, number> = {
  1: 35,
  2: 55,
  3: 75,
  4: 95,
  5: 120,
  6: 145,
};

export type PricingConfig = typeof PRICING;
