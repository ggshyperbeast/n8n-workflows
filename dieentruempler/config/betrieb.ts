/**
 * BETRIEBSDATEN — zentrale Stelle für alles, was auf der Seite über den
 * Betrieb steht.
 *
 * Alles, was hier mit TODO markiert ist, kennt der Entwickler nicht. Diese
 * Werte sind KEINE Vorschläge und dürfen nicht geraten werden — sie landen
 * im Impressum, und ein falsches Impressum ist abmahnfähig.
 *
 * Vor dem Livegang: jedes TODO ersetzen. `istVollstaendig()` unten prüft das
 * und blendet auf der Seite einen unübersehbaren Hinweis ein, solange etwas fehlt.
 */

export const TODO = "TODO_AUSFUELLEN" as const;

export const BETRIEB = {
  name: "Die Entrümpler",
  rechtsform: "GbR",

  /** Beide Gesellschafter mit vollem Vor- und Nachnamen. Pflicht nach § 5 DDG. */
  gesellschafter: [TODO, TODO] as string[],

  /** Ladungsfähige Anschrift. Kein Postfach — das genügt der Pflicht nicht. */
  strasse: TODO,
  plz: TODO,
  ort: TODO,

  telefon: TODO,
  /** Für den tel:-Link — nur Ziffern und führendes Plus. */
  telefonLink: TODO,
  email: TODO,

  /** Sofern vorhanden. Wenn es keine gibt, auf null setzen, nicht erfinden. */
  ustIdNr: null as string | null,

  /**
   * Primärdomain. Nach Briefing Abschnitt 1 ist die ASCII-Variante die primäre,
   * die Umlaut-Domain wird per 301 hierher weitergeleitet.
   *
   * OFFEN: Welche Domain tatsächlich registriert ist und auf wen, ist laut
   * Briefing Abschnitt 10 vom Auftraggeber zu klären. Der Wert hier ist die
   * Empfehlung, keine Bestätigung.
   */
  domain: "https://dieentruempler.de",

  /** Einzugsgebiet. OFFEN: Radius um Freiburg ist vom Auftraggeber zu klären. */
  einzugsgebiet: {
    zentrum: "Freiburg im Breisgau",
    radiusKm: null as number | null,
    /** Orte, die sicher bedient werden. Leer lassen ist besser als erfinden. */
    orte: [] as string[],
  },

  /**
   * Erreichbarkeit. OFFEN nach Briefing 10.5: Wer nimmt Anrufe an, in welcher
   * Zeit? Eine Seite, die Anfragen erzeugt, auf die niemand innerhalb einer
   * Stunde reagiert, verbrennt Leads.
   */
  erreichbarkeit: TODO,

  /**
   * Fachlicher Hintergrund. Das ist belegbar und ein echtes Unterscheidungs-
   * merkmal gegenüber Wettbewerbern — anders als Siegel oder Bewertungen,
   * die es hier nicht zu erfinden gibt.
   */
  zimmermannsausbildung: true,

  /** OFFEN nach Briefing 10.6. Erst auf die Seite, wenn tatsächlich vorhanden. */
  betriebshaftpflicht: null as boolean | null,

  /** OFFEN nach Briefing 10.4. */
  wertanrechnung: null as boolean | null,
} as const;

/** Empfängeradressen für die interne Benachrichtigung — beide Gesellschafter. */
export const BENACHRICHTIGUNG_AN = (process.env.BENACHRICHTIGUNG_AN ?? "")
  .split(",")
  .map((a) => a.trim())
  .filter(Boolean);

export function fehlendeAngaben(): string[] {
  const fehlt: string[] = [];
  const pruefe = (label: string, wert: unknown) => {
    if (wert === TODO || wert === null || wert === undefined) fehlt.push(label);
  };

  pruefe("Straße", BETRIEB.strasse);
  pruefe("PLZ", BETRIEB.plz);
  pruefe("Ort", BETRIEB.ort);
  pruefe("Telefon", BETRIEB.telefon);
  pruefe("E-Mail", BETRIEB.email);
  pruefe("Erreichbarkeit", BETRIEB.erreichbarkeit);
  if (BETRIEB.gesellschafter.some((g) => g === TODO)) fehlt.push("Namen der Gesellschafter");
  if (BENACHRICHTIGUNG_AN.length === 0) fehlt.push("BENACHRICHTIGUNG_AN (Umgebungsvariable)");

  return fehlt;
}

export function istVollstaendig(): boolean {
  return fehlendeAngaben().length === 0;
}

/** Anzeige-Telefonnummer, solange keine echte hinterlegt ist. */
export function telefonAnzeige(): string | null {
  return BETRIEB.telefon === TODO ? null : BETRIEB.telefon;
}
