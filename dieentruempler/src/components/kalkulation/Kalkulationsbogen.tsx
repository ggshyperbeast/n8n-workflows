"use client";

import { useEffect, useMemo, useState } from "react";
import { KOSTENSAETZE, RAUM_VORLAGE, SCHUETTDICHTE_T_PRO_M3 } from "@config/kalkulation";
import { BESONDERHEITEN, FUELLGRADE, OBJEKTARTEN, PRICING, PRICING_VERSION } from "@config/pricing";
import { euro, zahl } from "@/lib/berechnung";

/*
  ================================================================
  KALKULATIONSBOGEN FÜR DEN BESICHTIGUNGSTERMIN
  ================================================================

  Zweck: Aus dem, was man vor Ort sieht, wird ein belastbarer Festpreis —
  nicht geschätzt, sondern gerechnet.

  Zwei Dinge sind hier anders als beim Online-Rechner:

  1. Hier steht EINE Zahl, keine Spanne. Nach der Besichtigung ist der Preis
     verbindlich; die Spanne war nur nötig, solange niemand das Objekt gesehen
     hatte.

  2. Hier wird von den KOSTEN her gerechnet, nicht vom Marktpreis. Der
     Online-Rechner arbeitet mit Marktwerten aus fremden Betrieben. Dieser
     Bogen rechnet mit den eigenen Stundensätzen, dem eigenen Fahrzeug und den
     echten Entsorgungspreisen — und zeigt am Ende, wie weit die Marktschätzung
     daneben lag. Genau dieser Abgleich ist es, der die Preisliste nach 15 bis
     20 Aufträgen auf eigene Füße stellt.

  Die eigenen Kostensätze sind NICHT im Code hinterlegt, weil sie noch niemand
  kennt. Erfundene Werte sähen aus wie eine Kalkulation und wären geraten. Wer
  sie einmal einträgt, bei dem merkt der Browser sie sich.

  DRUCK: Der Bogen ist für A4 gebaut. „Blanko drucken" gibt dieselbe Struktur
  ohne Werte — zum Mitnehmen. Das ist der Normalfall: Im Keller eines Altbaus
  gibt es keinen Empfang, und eine Hand am Handy ist eine Hand weniger zum
  Messen.
*/

type Raum = {
  name: string;
  flaeche: string;
  fuellgrad: string;
  volumen: string;
  bemerkung: string;
};

const leererRaum = (name = ""): Raum => ({
  name,
  flaeche: "",
  fuellgrad: "",
  volumen: "",
  bemerkung: "",
});

function n(wert: string): number | null {
  if (wert.trim() === "") return null;
  const zahlWert = Number(wert.replace(",", "."));
  return Number.isFinite(zahlWert) ? zahlWert : null;
}

const SPEICHER_SCHLUESSEL = "entruempler.kostensaetze.v1";

const LEER_KOPF = {
  datum: "",
  bearbeiter: "",
  kunde: "",
  telefon: "",
  adresse: "",
  leadId: "",
  objektart: "",
  etage: "",
  aufzug: false,
  zufahrt: false,
  tragwegM: "",
  entfernungKm: "",
};

const LEER_AUFWAND = {
  personen: "",
  stunden: "",
  einsatztage: "",
  fahrten: "",
  dichte: "",
  tonnenSonder: "",
  sonstigesText: "",
  sonstigesBetrag: "",
};

const LEER_PREIS = {
  wertanrechnung: "",
  ustSatz: "",
  onlineUnten: "",
  onlineOben: "",
  festpreis: "",
  termin: "",
};

export function Kalkulationsbogen() {
  /* ---------------------------------------------------- Kopfdaten */
  const [kopf, setKopf] = useState(LEER_KOPF);

  /* ---------------------------------------------------- Räume */
  const [raeume, setRaeume] = useState<Raum[]>(() =>
    RAUM_VORLAGE.map((name) => leererRaum(name)),
  );

  /* ---------------------------------------------------- Sonderposten */
  const [sonder, setSonder] = useState<Record<string, boolean>>({});
  const [sonderNotiz, setSonderNotiz] = useState("");

  /* ---------------------------------------------------- Aufwand */
  const [aufwand, setAufwand] = useState(LEER_AUFWAND);

  /* ---------------------------------------------------- Eigene Sätze */
  const [saetze, setSaetze] = useState<Record<string, string>>(() =>
    Object.fromEntries(KOSTENSAETZE.map((k) => [k.id, k.wert === null ? "" : String(k.wert)])),
  );

  useEffect(() => {
    try {
      const gespeichert = localStorage.getItem(SPEICHER_SCHLUESSEL);
      if (gespeichert) setSaetze((s) => ({ ...s, ...JSON.parse(gespeichert) }));
    } catch {
      /* Kein Speicher verfügbar — dann eben jedes Mal neu eintragen. */
    }
  }, []);

  function setzeSatz(id: string, wert: string) {
    const neu = { ...saetze, [id]: wert };
    setSaetze(neu);
    try {
      localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(neu));
    } catch {
      /* ignorieren */
    }
  }

  /* ---------------------------------------------------- Preisbildung */
  const [preis, setPreis] = useState(LEER_PREIS);

  const [blanko, setBlanko] = useState(false);

  /*
    ------------------------------------------------------------------
    BLANKO: was der Bogen ANZEIGT, nicht was er speichert
    ------------------------------------------------------------------
    Im Blanko-Modus wird ein leerer Datensatz gerendert statt der echte.
    Die Werte im Formular bleiben unangetastet — ein Druck darf nichts
    löschen.

    Ein erster Versuch hatte das über CSS gelöst (`color: transparent` auf
    den Eingabefeldern). Das war in beide Richtungen falsch: Die
    vorgedruckten Raumnamen verschwanden, obwohl sie auf einem Blankobogen
    gerade die Vorlage sind — und Summen, Preistabelle und Auswahlfelder
    standen weiter da, weil sie keine Eingabefelder sind. Aufgefallen ist
    das erst im gedruckten PDF.

    Die Raumnamen bleiben deshalb bewusst stehen: Sie sind das Gerüst, an
    dem man beim Rundgang entlanggeht.
  */
  const zKopf = blanko ? LEER_KOPF : kopf;
  const zRaeume = blanko ? RAUM_VORLAGE.map((name) => leererRaum(name)) : raeume;
  const zAufwand = blanko ? LEER_AUFWAND : aufwand;
  const zPreis = blanko ? LEER_PREIS : preis;
  const zSonder = blanko ? {} : sonder;
  const zSonderNotiz = blanko ? "" : sonderNotiz;
  const zSaetze = blanko
    ? Object.fromEntries(KOSTENSAETZE.map((k) => [k.id, ""]))
    : saetze;

  /** Berechnete Werte bleiben auf dem Blankobogen leer — nicht „0 €". */
  const zeig = (wert: string) => (blanko ? "" : wert);

  /* ---------------------------------------------------- Rechnung */
  const rechnung = useMemo(() => {
    const raeume = zRaeume;
    const aufwand = zAufwand;
    const saetze = zSaetze;
    const kopf = zKopf;
    const preis = zPreis;

    const volumenJeRaum = raeume.map((r) => {
      const manuell = n(r.volumen);
      if (manuell !== null) return manuell;
      const flaeche = n(r.flaeche);
      // Füllgrad-Faktoren kommen aus config/pricing.ts, nicht aus diesem
      // Bauteil. Sonst rechnet der Bogen anders als der Online-Rechner, und
      // der Abgleich in Abschnitt G vergleicht zwei verschiedene Maßstäbe.
      const faktorWert = PRICING.fuellgrad[r.fuellgrad as keyof typeof PRICING.fuellgrad];
      if (flaeche === null || faktorWert === undefined) return 0;
      return flaeche * faktorWert;
    });

    const gesamtVolumen = volumenJeRaum.reduce((a, b) => a + b, 0);
    const gesamtFlaeche = raeume.reduce((a, r) => a + (n(r.flaeche) ?? 0), 0);

    const dichte = n(aufwand.dichte);
    const tonnen = dichte !== null ? gesamtVolumen * dichte : null;

    const personenstunden = (n(aufwand.personen) ?? 0) * (n(aufwand.stunden) ?? 0);

    const satz = (id: string) => n(saetze[id] ?? "");

    /*
      Eine Position ist nur dann eine Lücke, wenn sie tatsächlich anfällt.

      Ist die Menge null — kein Sondermüll, keine getrennt abgerechnete
      Anfahrt —, kostet sie null, egal ob ein Satz hinterlegt ist. Würde
      hier trotzdem „Satz fehlt" stehen, meldete der Bogen im Normalfall
      dauerhaft eine unvollständige Kalkulation. Eine Warnung, die immer
      leuchtet, liest nach der dritten Besichtigung niemand mehr.
    */
    const position = (menge: number, satzId: string) => {
      if (menge === 0) return { wert: 0, luecke: false };
      const s = satz(satzId);
      return s === null ? { wert: null, luecke: true } : { wert: menge * s, luecke: false };
    };

    const fahrten = n(aufwand.fahrten) ?? 1;
    const posten = [
      { label: "Arbeitszeit", ...position(personenstunden, "stundensatzPerson") },
      { label: "Fahrzeug", ...position(n(aufwand.einsatztage) ?? 0, "fahrzeugProTag") },
      { label: "Entsorgung", ...position(tonnen ?? 0, "entsorgungProTonne") },
      { label: "Sondermüll", ...position(n(aufwand.tonnenSonder) ?? 0, "entsorgungProTonneSonder") },
      // Hin und zurück je Fahrt.
      { label: "Anfahrt", ...position((n(kopf.entfernungKm) ?? 0) * 2 * fahrten, "anfahrtProKm") },
      { label: "Sonstiges", wert: n(aufwand.sonstigesBetrag) ?? 0, luecke: false },
    ];

    // Fehlt ein Satz zu einer Position, die anfällt, ist die Summe
    // unvollständig. Dann wird KEIN Gesamtpreis angezeigt — eine Kalkulation
    // mit Lücke sieht sonst aus wie eine vollständige.
    const gebrauchteLuecken = posten.filter((p) => p.luecke);
    const direkt = posten.reduce((a, p) => a + (p.wert ?? 0), 0);

    const gemein = n(saetze.gemeinkostenProzent ?? "");
    const gewinn = n(saetze.gewinnProzent ?? "");

    const selbstkosten = gemein !== null ? direkt * (1 + gemein / 100) : null;
    const nettoRoh =
      selbstkosten !== null && gewinn !== null ? selbstkosten * (1 + gewinn / 100) : null;
    const wertanrechnung = n(preis.wertanrechnung) ?? 0;
    const netto = nettoRoh !== null ? nettoRoh - wertanrechnung : null;
    const ust = n(preis.ustSatz);
    const brutto = netto !== null && ust !== null ? netto * (1 + ust / 100) : null;

    const onlineUnten = n(preis.onlineUnten);
    const onlineOben = n(preis.onlineOben);
    const onlineMitte =
      onlineUnten !== null && onlineOben !== null ? (onlineUnten + onlineOben) / 2 : null;
    const abweichung =
      onlineMitte !== null && netto !== null && onlineMitte !== 0
        ? ((netto - onlineMitte) / onlineMitte) * 100
        : null;

    return {
      volumenJeRaum,
      gesamtVolumen,
      gesamtFlaeche,
      tonnen,
      personenstunden,
      posten,
      direkt,
      selbstkosten,
      netto,
      brutto,
      abweichung,
      onlineMitte,
      vollstaendig: gebrauchteLuecken.length === 0 && selbstkosten !== null && nettoRoh !== null,
      fehlendeSaetze: [
        ...gebrauchteLuecken.map((p) => p.label),
        ...(gemein === null ? ["Gemeinkosten"] : []),
        ...(gewinn === null ? ["Gewinnaufschlag"] : []),
      ],
      preisProM3: netto !== null && gesamtVolumen > 0 ? netto / gesamtVolumen : null,
    };
  }, [zRaeume, zAufwand, zSaetze, zKopf, zPreis]);

  /* ---------------------------------------------------- Ausgabe */
  return (
    <div className={`druckbogen ${blanko ? "blanko" : ""}`}>
      <Werkzeugleiste blanko={blanko} setBlanko={setBlanko} />

      <div className="mx-auto max-w-4xl bg-white p-6 print:p-0">
        <Kopfbereich />

        {/* -------------------------------------------------- A */}
        <Abschnitt buchstabe="A" titel="Objekt und Kontakt">
          <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3">
            {/*
              Bewusst ein Textfeld und kein <input type="date">: Der
              Datumswähler druckt seinen Platzhalter im Format des Browsers
              mit — auf einem deutschen Bogen stand dort „mm/dd/yyyy", und im
              ausgefüllten Druck „08/06/2026". Auf Papier wird das Datum
              ohnehin von Hand eingetragen.
            */}
            <Zeile
              label="Datum"
              wert={zKopf.datum}
              onChange={(v) => setKopf({ ...kopf, datum: v })}
              platzhalter="TT.MM.JJJJ"
            />
            <Zeile label="Aufgenommen von" wert={zKopf.bearbeiter} onChange={(v) => setKopf({ ...kopf, bearbeiter: v })} />
            <Zeile label="Lead-Nr. (aus /intern)" wert={zKopf.leadId} onChange={(v) => setKopf({ ...kopf, leadId: v })} />
            <Zeile label="Kunde" wert={zKopf.kunde} onChange={(v) => setKopf({ ...kopf, kunde: v })} />
            <Zeile label="Telefon" wert={zKopf.telefon} onChange={(v) => setKopf({ ...kopf, telefon: v })} />
            <Zeile label="Entfernung (km, einfach)" wert={zKopf.entfernungKm} onChange={(v) => setKopf({ ...kopf, entfernungKm: v })} typ="number" />
            <div className="col-span-2 sm:col-span-3">
              <Zeile label="Objektadresse" wert={zKopf.adresse} onChange={(v) => setKopf({ ...kopf, adresse: v })} />
            </div>
            <Auswahlzeile
              label="Objektart"
              wert={zKopf.objektart}
              onChange={(v) => setKopf({ ...kopf, objektart: v })}
              optionen={OBJEKTARTEN.map((o) => ({ id: o.id, label: o.label }))}
            />
            <Zeile label="Etage" wert={zKopf.etage} onChange={(v) => setKopf({ ...kopf, etage: v })} />
            <Zeile label="Tragweg zum Fahrzeug (m)" wert={zKopf.tragwegM} onChange={(v) => setKopf({ ...kopf, tragwegM: v })} typ="number" />
          </div>
          <div className="mt-4 flex flex-wrap gap-6">
            <Haken label="Aufzug vorhanden" checked={zKopf.aufzug} onChange={(v) => setKopf({ ...kopf, aufzug: v })} />
            <Haken label="LKW-Zufahrt bis vor die Tür" checked={zKopf.zufahrt} onChange={(v) => setKopf({ ...kopf, zufahrt: v })} />
          </div>
        </Abschnitt>

        {/* -------------------------------------------------- B */}
        <Abschnitt
          buchstabe="B"
          titel="Raumaufnahme"
          hinweis="Raum für Raum durchgehen. Das ist genauer als eine Schätzung für das ganze Objekt — und man vergisst den Dachboden nicht. Volumen wird aus Fläche und Füllgrad gerechnet; wer direkt in Kubikmetern schätzt, überschreibt es einfach."
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-tief text-left">
                  <th className="py-1.5 pr-2 font-semibold">Raum</th>
                  <th className="py-1.5 pr-2 font-semibold">m²</th>
                  <th className="py-1.5 pr-2 font-semibold">Füllgrad</th>
                  <th className="py-1.5 pr-2 font-semibold">m³</th>
                  <th className="py-1.5 font-semibold">Bemerkung</th>
                </tr>
              </thead>
              <tbody>
                {zRaeume.map((r, i) => (
                  <tr key={i} className="border-b border-linie">
                    <td className="py-1 pr-2">
                      <input
                        value={r.name}
                        onChange={(e) => aendereRaum(setRaeume, i, { name: e.target.value })}
                        className={felderKlasse + " min-w-28"}
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <input
                        value={r.flaeche}
                        inputMode="decimal"
                        onChange={(e) => aendereRaum(setRaeume, i, { flaeche: e.target.value })}
                        className={felderKlasse + " ziffern w-16"}
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <select
                        value={r.fuellgrad}
                        onChange={(e) => aendereRaum(setRaeume, i, { fuellgrad: e.target.value })}
                        className={felderKlasse + " w-28"}
                      >
                        <option value="">—</option>
                        {FUELLGRADE.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-1 pr-2">
                      <input
                        value={r.volumen}
                        inputMode="decimal"
                        placeholder={
                          !blanko && rechnung.volumenJeRaum[i] > 0
                            ? zahl(rechnung.volumenJeRaum[i], 1)
                            : ""
                        }
                        onChange={(e) => aendereRaum(setRaeume, i, { volumen: e.target.value })}
                        className={felderKlasse + " ziffern w-16"}
                      />
                    </td>
                    <td className="py-1">
                      <input
                        value={r.bemerkung}
                        onChange={(e) => aendereRaum(setRaeume, i, { bemerkung: e.target.value })}
                        className={felderKlasse + " w-full min-w-32"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-tief font-semibold">
                  <td className="py-2">Summe</td>
                  <td className="ziffern py-2">{zeig(zahl(rechnung.gesamtFlaeche, 0))}</td>
                  <td />
                  <td className="ziffern py-2">{zeig(zahl(rechnung.gesamtVolumen, 1))}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          <button
            type="button"
            onClick={() => setRaeume([...raeume, leererRaum()])}
            className="kein-druck mt-3 text-sm font-semibold text-petrol underline underline-offset-4"
          >
            Zeile hinzufügen
          </button>
        </Abschnitt>

        {/* -------------------------------------------------- C */}
        <Abschnitt buchstabe="C" titel="Sonderposten">
          <div className="grid gap-2 sm:grid-cols-2">
            {BESONDERHEITEN.map((b) => (
              <Haken
                key={b.id}
                label={`${b.label}${b.besichtigungPflicht ? " (immer prüfen)" : ""}`}
                checked={!!zSonder[b.id]}
                onChange={(v) => setSonder({ ...sonder, [b.id]: v })}
              />
            ))}
            {["Bauschutt", "Schimmel sichtbar", "Asbestverdacht", "Tresor oder Schwergut"].map((extra) => (
              <Haken
                key={extra}
                label={extra}
                checked={!!zSonder[extra]}
                onChange={(v) => setSonder({ ...sonder, [extra]: v })}
              />
            ))}
          </div>
          <div className="mt-4">
            <Zeile label="Notizen zu den Sonderposten" wert={zSonderNotiz} onChange={setSonderNotiz} />
          </div>
        </Abschnitt>

        {/* -------------------------------------------------- D */}
        <Abschnitt buchstabe="D" titel="Aufwand" className="seitenumbruch">
          <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4">
            <Zeile label="Personen" wert={zAufwand.personen} onChange={(v) => setAufwand({ ...aufwand, personen: v })} typ="number" />
            <Zeile label="Stunden je Person" wert={zAufwand.stunden} onChange={(v) => setAufwand({ ...aufwand, stunden: v })} typ="number" />
            <Zeile label="Einsatztage" wert={zAufwand.einsatztage} onChange={(v) => setAufwand({ ...aufwand, einsatztage: v })} typ="number" />
            <Zeile label="Fahrten zur Entsorgung" wert={zAufwand.fahrten} onChange={(v) => setAufwand({ ...aufwand, fahrten: v })} typ="number" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4">
            <div>
              <Zeile
                label="Schüttdichte (t je m³)"
                wert={zAufwand.dichte}
                onChange={(v) => setAufwand({ ...aufwand, dichte: v })}
                typ="number"
              />
              <div className="kein-druck mt-1 flex flex-wrap gap-1.5">
                {Object.entries(SCHUETTDICHTE_T_PRO_M3).map(([id, wert]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAufwand({ ...aufwand, dichte: String(wert) })}
                    className="border border-linie px-1.5 py-0.5 text-[11px] text-tief/60 hover:border-petrol"
                  >
                    {id} {wert}
                  </button>
                ))}
              </div>
            </div>
            <Zeile label="davon Sondermüll (t)" wert={zAufwand.tonnenSonder} onChange={(v) => setAufwand({ ...aufwand, tonnenSonder: v })} typ="number" />
            <Zeile label="Sonstiges (Text)" wert={zAufwand.sonstigesText} onChange={(v) => setAufwand({ ...aufwand, sonstigesText: v })} />
            <Zeile label="Sonstiges (EUR)" wert={zAufwand.sonstigesBetrag} onChange={(v) => setAufwand({ ...aufwand, sonstigesBetrag: v })} typ="number" />
          </div>

          <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-2 border-t border-linie pt-3 text-sm">
            <Kennzahl label="Personenstunden" wert={zeig(`${zahl(rechnung.personenstunden, 1)} h`)} />
            <Kennzahl label="Räumgut" wert={zeig(`${zahl(rechnung.gesamtVolumen, 1)} m³`)} />
            <Kennzahl
              label="Geschätzte Tonnage"
              wert={zeig(rechnung.tonnen !== null ? `${zahl(rechnung.tonnen, 2)} t` : "Dichte fehlt")}
            />
          </dl>
        </Abschnitt>

        {/* -------------------------------------------------- E */}
        <Abschnitt
          buchstabe="E"
          titel="Eigene Kostensätze"
          hinweis="Einmal eintragen, der Browser merkt sie sich. Diese Zahlen stehen bewusst nicht im Code — geraten wären sie wertlos."
        >
          <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
            {KOSTENSAETZE.map((k) => (
              <div key={k.id}>
                <Zeile
                  label={`${k.label} (${k.einheit})`}
                  wert={zSaetze[k.id] ?? ""}
                  onChange={(v) => setzeSatz(k.id, v)}
                  typ="number"
                />
                <p className="kein-druck mt-0.5 text-[11px] leading-snug text-tief/45">{k.hinweis}</p>
              </div>
            ))}
          </div>
        </Abschnitt>

        {/* -------------------------------------------------- F */}
        <Abschnitt buchstabe="F" titel="Preis">
          <table className="w-full text-sm">
            <tbody>
              {rechnung.posten.map((p) => (
                <tr key={p.label} className="border-b border-linie">
                  <td className="py-1.5">{p.label}</td>
                  <td className="ziffern py-1.5 text-right">
                    {blanko ? "" : p.wert !== null ? euro(p.wert) : <span className="text-petrol">Satz fehlt</span>}
                  </td>
                </tr>
              ))}
              <tr className="border-b-2 border-tief font-semibold">
                <td className="py-2">Direkte Kosten</td>
                <td className="ziffern py-2 text-right">{zeig(euro(rechnung.direkt))}</td>
              </tr>
              <tr className="border-b border-linie">
                <td className="py-1.5">+ Gemeinkosten</td>
                <td className="ziffern py-1.5 text-right">
                  {zeig(rechnung.selbstkosten !== null ? euro(rechnung.selbstkosten - rechnung.direkt) : "—")}
                </td>
              </tr>
              <tr className="border-b border-linie">
                <td className="py-1.5">= Selbstkosten</td>
                <td className="ziffern py-1.5 text-right">
                  {zeig(rechnung.selbstkosten !== null ? euro(rechnung.selbstkosten) : "—")}
                </td>
              </tr>
              <tr className="border-b border-linie">
                <td className="py-1.5">− Wertanrechnung</td>
                <td className="py-1.5 text-right">
                  <input
                    value={zPreis.wertanrechnung}
                    inputMode="decimal"
                    onChange={(e) => setPreis({ ...preis, wertanrechnung: e.target.value })}
                    className={felderKlasse + " ziffern w-24 text-right"}
                  />
                </td>
              </tr>
              <tr className="border-b-2 border-tief text-base font-bold">
                <td className="py-2.5">Angebotspreis netto</td>
                <td className="ziffern py-2.5 text-right">
                  {zeig(rechnung.netto !== null ? euro(rechnung.netto) : "—")}
                </td>
              </tr>
              <tr className="border-b border-linie">
                <td className="py-1.5">
                  + Umsatzsteuer{" "}
                  <input
                    value={zPreis.ustSatz}
                    inputMode="decimal"
                    placeholder="%"
                    onChange={(e) => setPreis({ ...preis, ustSatz: e.target.value })}
                    className={felderKlasse + " ziffern w-12"}
                  />
                </td>
                <td className="ziffern py-1.5 text-right">
                  {zeig(
                    rechnung.brutto !== null && rechnung.netto !== null
                      ? euro(rechnung.brutto - rechnung.netto)
                      : "—",
                  )}
                </td>
              </tr>
              <tr className="text-base font-bold">
                <td className="py-2.5">Angebotspreis brutto</td>
                <td className="ziffern py-2.5 text-right">
                  {zeig(rechnung.brutto !== null ? euro(rechnung.brutto) : "—")}
                </td>
              </tr>
            </tbody>
          </table>

          <p className="kein-druck mt-2 text-[11px] leading-snug text-tief/45">
            Der Umsatzsteuersatz ist bewusst ein Eingabefeld. Ob die GbR Umsatzsteuer ausweist oder
            unter die Kleinunternehmerregelung nach § 19 UStG fällt, ist eine Frage an den
            Steuerberater — hier wird sie nicht beantwortet.
          </p>

          {!rechnung.vollstaendig && !blanko && (
            <p className="kein-druck mt-4 border-l-4 border-signal bg-signal/10 px-3 py-2 text-sm">
              <strong>Kalkulation unvollständig.</strong> Es fehlen:{" "}
              {rechnung.fehlendeSaetze.join(", ")}. Solange das so ist, ist der Preis unten kein
              Ergebnis, sondern ein Zwischenstand.
            </p>
          )}
        </Abschnitt>

        {/* -------------------------------------------------- G */}
        <Abschnitt
          buchstabe="G"
          titel="Abgleich mit der Online-Schätzung"
          hinweis="Das ist der Punkt, an dem die Preisliste lernt. Nach 15 bis 20 Aufträgen zeigt dieser Abgleich, ob der Marktwert von 95 EUR je m³ für diesen Betrieb zu hoch oder zu niedrig war."
        >
          <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4">
            <Zeile label="Online geschätzt von" wert={zPreis.onlineUnten} onChange={(v) => setPreis({ ...preis, onlineUnten: v })} typ="number" />
            <Zeile label="Online geschätzt bis" wert={zPreis.onlineOben} onChange={(v) => setPreis({ ...preis, onlineOben: v })} typ="number" />
            <Kennzahl
              label="Abweichung"
              wert={zeig(
                rechnung.abweichung !== null
                  ? `${rechnung.abweichung > 0 ? "+" : ""}${zahl(rechnung.abweichung, 1)} %`
                  : "—",
              )}
            />
            <Kennzahl
              label="Echter Preis je m³"
              wert={zeig(rechnung.preisProM3 !== null ? euro(rechnung.preisProM3) : "—")}
            />
          </div>
          <p className="mt-3 text-[11px] text-tief/45">
            Preisstand des Online-Rechners: <code>{PRICING_VERSION}</code>
          </p>
        </Abschnitt>

        {/* -------------------------------------------------- H */}
        <Abschnitt buchstabe="H" titel="Vereinbarung" className="block-zusammen">
          <div className="grid grid-cols-2 gap-x-5 gap-y-3">
            <Zeile label="Vereinbarter Festpreis (EUR)" wert={zPreis.festpreis} onChange={(v) => setPreis({ ...preis, festpreis: v })} typ="number" />
            <Zeile label="Termin der Räumung" wert={zPreis.termin} onChange={(v) => setPreis({ ...preis, termin: v })} />
          </div>

          {/*
            Diese zwei Kästchen sind der teuerste Teil des Bogens.

            Der Vertrag wird beim Kunden zu Hause geschlossen — das ist ein
            außerhalb von Geschäftsräumen geschlossener Vertrag mit 14 Tagen
            Widerrufsrecht. Wird ohne korrekte Belehrung gearbeitet, kann der
            Kunde nach vollständig erbrachter Räumung widerrufen und die
            Zahlung verweigern.

            Damit überhaupt Wertersatz zusteht, muss der Kunde nach § 357a
            Abs. 2 BGB ausdrücklich verlangt haben, dass vor Ablauf der Frist
            begonnen wird, und bestätigen, dass er dadurch bei vollständiger
            Ausführung sein Widerrufsrecht verliert.

            Zwei getrennte Erklärungen. Nicht zusammenfassen, nicht
            vorankreuzen, beide mit Datum und Uhrzeit.
          */}
          <div className="mt-5 border-2 border-tief p-4">
            <p className="font-display text-sm font-bold">
              Widerrufsrecht — beide Felder sind Pflicht
            </p>
            <div className="mt-3 space-y-3 text-sm">
              <label className="flex items-start gap-2.5">
                <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Ich habe die Widerrufsbelehrung gelesen.</span>
              </label>
              <label className="flex items-start gap-2.5">
                <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Ich verlange ausdrücklich, dass vor Ablauf der Widerrufsfrist mit der Räumung
                  begonnen wird. Mir ist bekannt, dass ich mein Widerrufsrecht bei vollständiger
                  Ausführung verliere.
                </span>
              </label>
            </div>
            <p className="mt-3 text-[11px] text-tief/50">
              Datum und Uhrzeit beider Erklärungen anschließend in <code>/intern</code> eintragen
              (Felder <code>widerrufBelehrtAm</code> und <code>vorzeitigerBeginnAm</code>). TODO:
              Der Wortlaut der Belehrung selbst gehört zum Anwalt.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-8">
            <Unterschrift label="Ort, Datum, Unterschrift Kunde" />
            <Unterschrift label="Unterschrift Die Entrümpler GbR" />
          </div>
        </Abschnitt>

        {/* -------------------------------------------------- I */}
        <Abschnitt
          buchstabe="I"
          titel="Nach dem Auftrag ausfüllen"
          hinweis="Ohne diesen Block bleibt die Preisliste für immer geraten. Fünf Zahlen, zehn Minuten, und die nächste Kalkulation steht auf echten Daten."
          className="block-zusammen"
        >
          <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3">
            <LeeresFeld label="Tatsächliches Volumen (m³)" />
            <LeeresFeld label="Tatsächliche Personenstunden" />
            <LeeresFeld label="Tatsächliche Entsorgung (EUR)" />
            <LeeresFeld label="Erlös Wertanrechnung (EUR)" />
            <LeeresFeld label="Endpreis an den Kunden (EUR)" />
            <LeeresFeld label="Deckungsbeitrag (EUR)" />
          </div>
          <div className="mt-5">
            <LeeresFeld label="Was war anders als geschätzt?" hoch />
          </div>
        </Abschnitt>

        <p className="mt-8 border-t border-linie pt-3 text-[10px] text-tief/40">
          Interner Kalkulationsbogen. Enthält keine Zusage an den Kunden. Der verbindliche Preis
          entsteht ausschließlich schriftlich.
        </p>
      </div>
    </div>
  );
}

/* ================================================================ Bausteine */

const felderKlasse =
  "border-0 border-b border-linie bg-transparent px-1 py-1 text-sm text-tief " +
  "focus:border-petrol focus:outline-none";

function aendereRaum(
  setRaeume: React.Dispatch<React.SetStateAction<Raum[]>>,
  index: number,
  aenderung: Partial<Raum>,
) {
  setRaeume((alt) => alt.map((r, i) => (i === index ? { ...r, ...aenderung } : r)));
}

function Werkzeugleiste({
  blanko,
  setBlanko,
}: {
  blanko: boolean;
  setBlanko: (b: boolean) => void;
}) {
  /*
    Ein Schalter und ein Knopf, statt zweier Knöpfe, die im Verborgenen den
    Zustand umschalten. Vorher ließ sich der Blankobogen gar nicht ansehen —
    man druckte ihn blind und sah erst auf dem Papier, was fehlt. Jetzt ist
    die Blanko-Ansicht sichtbar, und gedruckt wird genau das, was auf dem
    Bildschirm steht.
  */
  return (
    <div className="kein-druck sticky top-16 z-30 mb-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-2 border-tief bg-white p-3">
      <button
        type="button"
        onClick={() => window.print()}
        className="bg-signal px-4 py-2.5 font-display text-sm font-bold text-tief"
      >
        Drucken
      </button>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-tief">
        <input
          type="checkbox"
          checked={blanko}
          onChange={(e) => setBlanko(e.target.checked)}
          className="h-4 w-4 accent-[#14505e]"
        />
        Blanko-Ansicht (ohne Werte)
      </label>

      <p className="max-w-md text-xs leading-snug text-tief/55">
        {blanko
          ? "So sieht der Bogen zum Mitnehmen aus: Raumnamen als Gerüst, alles andere leer. Die eingetragenen Werte bleiben erhalten."
          : "Blanko ausdrucken und mitnehmen. Im Keller eines Altbaus gibt es keinen Empfang, und eine Hand am Handy ist eine Hand weniger zum Messen."}
      </p>
    </div>
  );
}

function Kopfbereich() {
  return (
    <div className="mb-6 flex items-end justify-between border-b-2 border-tief pb-3">
      <div>
        <h1 className="font-display text-xl font-bold text-tief">Kalkulationsbogen Besichtigung</h1>
        <p className="text-xs text-tief/55">Die Entrümpler GbR — intern</p>
      </div>
      <p className="text-[10px] text-tief/40">Seite 1</p>
    </div>
  );
}

function Abschnitt({
  buchstabe,
  titel,
  hinweis,
  children,
  className = "",
}: {
  buchstabe: string;
  titel: string;
  hinweis?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`block-zusammen mt-7 ${className}`}>
      <h2 className="flex items-baseline gap-2.5 border-b border-tief pb-1.5 font-display text-base font-bold text-tief">
        <span className="ziffern text-tief/40">{buchstabe}</span>
        {titel}
      </h2>
      {hinweis && (
        <p className="kein-druck mt-2 text-xs leading-relaxed text-tief/50">{hinweis}</p>
      )}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Zeile({
  label,
  wert,
  onChange,
  typ = "text",
  platzhalter,
}: {
  label: string;
  wert: string;
  onChange: (v: string) => void;
  typ?: string;
  platzhalter?: string;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-semibold tracking-wide text-tief/55 uppercase">
        {label}
      </span>
      <input
        type={typ}
        value={wert}
        placeholder={platzhalter}
        inputMode={typ === "number" ? "decimal" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`${felderKlasse} ${typ === "number" ? "ziffern" : ""} w-full`}
      />
    </label>
  );
}

function Auswahlzeile({
  label,
  wert,
  onChange,
  optionen,
}: {
  label: string;
  wert: string;
  onChange: (v: string) => void;
  optionen: { id: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-semibold tracking-wide text-tief/55 uppercase">
        {label}
      </span>
      <select value={wert} onChange={(e) => onChange(e.target.value)} className={`${felderKlasse} w-full`}>
        <option value="">—</option>
        {optionen.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Haken({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-tief">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0 accent-[#14505e]"
      />
      {label}
    </label>
  );
}

function Kennzahl({ label, wert }: { label: string; wert: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold tracking-wide text-tief/55 uppercase">{label}</dt>
      <dd className="ziffern wert text-sm font-bold text-tief">{wert}</dd>
    </div>
  );
}

function LeeresFeld({ label, hoch = false }: { label: string; hoch?: boolean }) {
  return (
    <div>
      <span className="block text-[11px] font-semibold tracking-wide text-tief/55 uppercase">
        {label}
      </span>
      <div className={`mt-1 border-b border-tief ${hoch ? "h-14" : "h-7"}`} />
    </div>
  );
}

function Unterschrift({ label }: { label: string }) {
  return (
    <div>
      <div className="h-14 border-b border-tief" />
      <span className="mt-1 block text-[11px] text-tief/55">{label}</span>
    </div>
  );
}
