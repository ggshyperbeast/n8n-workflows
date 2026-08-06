"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { BESONDERHEITEN, FUELLGRADE, OBJEKTARTEN, ZIMMER_VORBELEGUNG } from "@config/pricing";
import {
  ANZAHL_SCHRITTE,
  FOTO_LIMITS,
  SCHRITT_SCHEMAS,
  SCHRITT_TITEL,
} from "@/lib/schema";
import { berechneSpanne, type Berechnung } from "@/lib/berechnung";
import { sendeAnfrage } from "@/app/aktionen";
import { Ergebnis } from "@/components/Ergebnis";
import {
  Auswahl,
  Feld,
  Fortschritt,
  Hauptknopf,
  Nebenknopf,
  eingabeKlasse,
} from "@/components/ui";

type Zustand = {
  objektart: string;
  flaecheM2: number | null;
  zimmerzahl: number | null;
  fuellgrad: string;
  etage: number;
  aufzug: boolean;
  zufahrtLkw: boolean;
  besonderheiten: string[];
  name: string;
  telefon: string;
  email: string;
  plz: string;
  adresse: string;
  wunschzeitraum: string;
  datenschutzGelesen: boolean;
  newsletterOptIn: boolean;
};

const START: Zustand = {
  objektart: "",
  flaecheM2: null,
  zimmerzahl: null,
  fuellgrad: "",
  etage: 0,
  aufzug: false,
  zufahrtLkw: true,
  besonderheiten: [],
  name: "",
  telefon: "",
  email: "",
  plz: "",
  adresse: "",
  wunschzeitraum: "",
  datenschutzGelesen: false,
  // Niemals auf true vorbelegen. Werbung braucht eine aktive Entscheidung.
  newsletterOptIn: false,
};

export function Rechner() {
  const [schritt, setSchritt] = useState(0);
  const [zustand, setZustand] = useState<Zustand>(START);
  const [fotos, setFotos] = useState<File[]>([]);
  const [fehler, setFehler] = useState<Record<string, string>>({});
  const [ergebnis, setErgebnis] = useState<Berechnung | null>(null);
  const [sendeStatus, setSendeStatus] = useState<"offen" | "ok" | "fehler">("offen");
  const [, startTransition] = useTransition();
  const ueberschrift = useRef<HTMLHeadingElement>(null);

  const setze = <K extends keyof Zustand>(key: K, wert: Zustand[K]) => {
    setZustand((z) => ({ ...z, [key]: wert }));
    setFehler((f) => {
      if (!f[key as string]) return f;
      const kopie = { ...f };
      delete kopie[key as string];
      return kopie;
    });
  };

  function pruefeSchritt(): boolean {
    const schema = SCHRITT_SCHEMAS[schritt];
    const ergebnis = schema.safeParse(zustand);
    if (ergebnis.success) {
      setFehler({});
      return true;
    }
    const neu: Record<string, string> = {};
    for (const problem of ergebnis.error.issues) {
      const feld = String(problem.path[0] ?? "");
      if (feld && !neu[feld]) neu[feld] = problem.message;
    }
    setFehler(neu);
    return false;
  }

  function weiter() {
    if (!pruefeSchritt()) return;
    if (schritt < ANZAHL_SCHRITTE - 1) {
      setSchritt((s) => s + 1);
      // Fokus wandert auf die neue Überschrift, sonst bleibt er beim
      // Weiter-Knopf hängen und Screenreader bekommen den Wechsel nicht mit.
      requestAnimationFrame(() => ueberschrift.current?.focus());
    } else {
      absenden();
    }
  }

  function zurueck() {
    setFehler({});
    setSchritt((s) => Math.max(0, s - 1));
    requestAnimationFrame(() => ueberschrift.current?.focus());
  }

  function absenden() {
    // Die Schätzung wird lokal berechnet und sofort angezeigt. Client und
    // Server benutzen dieselbe reine Funktion, das Ergebnis ist also identisch.
    // Der Nutzer wartet damit nicht auf das Netz — genau das war die Vorgabe.
    const berechnet = berechneSpanne({
      objektart: zustand.objektart,
      flaecheM2: zustand.flaecheM2 ?? 0,
      fuellgrad: zustand.fuellgrad,
      etage: zustand.etage,
      aufzug: zustand.aufzug,
      zufahrtLkw: zustand.zufahrtLkw,
      besonderheiten: zustand.besonderheiten,
    });
    setErgebnis(berechnet);

    const daten = new FormData();
    for (const [schluessel, wert] of Object.entries(zustand)) {
      if (wert === null) continue;
      daten.set(schluessel, Array.isArray(wert) ? wert.join(",") : String(wert));
    }
    for (const foto of fotos) daten.append("fotos", foto);

    startTransition(async () => {
      const antwort = await sendeAnfrage(daten);
      setSendeStatus(antwort.ok ? "ok" : "fehler");
    });
  }

  if (ergebnis) {
    return <Ergebnis berechnung={ergebnis} sendeStatus={sendeStatus} />;
  }

  return (
    <div className="border-2 border-tief bg-white p-5 sm:p-7">
      <Fortschritt schritt={schritt + 1} gesamt={ANZAHL_SCHRITTE} />

      <h2
        ref={ueberschrift}
        tabIndex={-1}
        className="mb-1 font-display text-2xl leading-tight text-tief outline-none sm:text-[28px]"
      >
        {SCHRITT_TITEL[schritt]}
      </h2>

      <div key={schritt} className="schritt-ein mt-5">
        {schritt === 0 && (
          <Auswahl
            name="objektart"
            optionen={OBJEKTARTEN.map((o) => ({ id: o.id, label: o.label }))}
            wert={zustand.objektart}
            onChange={(id) => {
              setze("objektart", id);
              const art = OBJEKTARTEN.find((o) => o.id === id);
              if (art && zustand.flaecheM2 === null) setze("flaecheM2", art.flaecheTypisch);
            }}
            spalten={2}
          />
        )}

        {schritt === 1 && <SchrittGroesse zustand={zustand} setze={setze} fehler={fehler} />}

        {schritt === 2 && (
          <SchrittFuellgrad wert={zustand.fuellgrad} onChange={(id) => setze("fuellgrad", id)} />
        )}

        {schritt === 3 && <SchrittZugang zustand={zustand} setze={setze} fehler={fehler} />}

        {schritt === 4 && (
          <>
            <p className="mb-4 text-sm text-tief/60">
              Mehrfachauswahl. Wenn nichts zutrifft, einfach weiter.
            </p>
            <Auswahl
              name="besonderheiten"
              mehrfach
              optionen={BESONDERHEITEN.map((b) => ({
                id: b.id,
                label: b.label,
                hinweis: b.hinweis,
              }))}
              wert={zustand.besonderheiten}
              onChange={(id) =>
                setze(
                  "besonderheiten",
                  zustand.besonderheiten.includes(id)
                    ? zustand.besonderheiten.filter((b) => b !== id)
                    : [...zustand.besonderheiten, id],
                )
              }
              spalten={2}
            />
          </>
        )}

        {schritt === 5 && <SchrittFotos fotos={fotos} setFotos={setFotos} />}

        {schritt === 6 && <SchrittKontakt zustand={zustand} setze={setze} fehler={fehler} />}
      </div>

      <div className="mt-7 flex items-center justify-between gap-3 border-t border-linie pt-5">
        <Nebenknopf onClick={zurueck} disabled={schritt === 0} type="button">
          Zurück
        </Nebenknopf>
        <Hauptknopf onClick={weiter} type="button">
          {schritt === ANZAHL_SCHRITTE - 1 ? "Kostenschätzung anzeigen" : "Weiter"}
        </Hauptknopf>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Schritt 2 */

function SchrittGroesse({
  zustand,
  setze,
  fehler,
}: {
  zustand: Zustand;
  setze: <K extends keyof Zustand>(k: K, w: Zustand[K]) => void;
  fehler: Record<string, string>;
}) {
  return (
    <div className="space-y-5">
      <Feld
        id="flaeche"
        label="Fläche in Quadratmetern"
        fehler={fehler.flaecheM2}
        hinweis="Grobe Schätzung genügt. Beim Termin messen wir nach."
      >
        <div className="flex items-center gap-3">
          <input
            id="flaeche"
            type="number"
            inputMode="numeric"
            min={5}
            max={2000}
            value={zustand.flaecheM2 ?? ""}
            onChange={(e) =>
              setze("flaecheM2", e.target.value === "" ? null : Number(e.target.value))
            }
            className={`ziffern ${eingabeKlasse} max-w-40`}
            aria-describedby={fehler.flaecheM2 ? "flaeche-fehler" : undefined}
          />
          <span className="text-lg font-semibold text-tief/60">m²</span>
        </div>
      </Feld>

      <div>
        <p className="mb-2 text-sm font-semibold text-tief">
          Fläche unbekannt? Zimmerzahl wählen.
        </p>
        <p className="mb-3 text-xs text-tief/55">
          Das trägt oben einen üblichen Wert ein, den Sie überschreiben können. Die Umrechnung
          passiert sichtbar, damit Sie sie korrigieren können.
        </p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(ZIMMER_VORBELEGUNG).map(([zimmer, flaeche]) => {
            const anzahl = Number(zimmer);
            const aktiv = zustand.zimmerzahl === anzahl;
            return (
              <button
                key={zimmer}
                type="button"
                onClick={() => {
                  setze("zimmerzahl", anzahl);
                  setze("flaecheM2", flaeche);
                }}
                className={[
                  "ziffern border-2 px-4 py-2.5 text-sm font-semibold transition-colors",
                  aktiv ? "border-petrol bg-petrol text-white" : "border-linie bg-white text-tief hover:border-tief/35",
                ].join(" ")}
              >
                {zimmer} {anzahl === 1 ? "Zimmer" : "Zimmer"}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Schritt 3 */

/**
 * Der wichtigste Schritt — hier entscheidet sich die Genauigkeit der Schätzung.
 *
 * Das Briefing verlangt Bildbeispiele statt Text. Echte Fotos aus abgewickelten
 * Aufträgen gibt es noch nicht, und Stockfotos sind in dieser Branche
 * ausdrücklich ausgeschlossen. Bis eigene Aufnahmen vorliegen, stehen hier
 * schematische Zeichnungen: Sie behaupten nichts, was es nicht gibt, und der
 * Füllgrad ist auf einen Blick ablesbar.
 *
 * TODO nach den ersten Aufträgen: durch vier echte Vorher-Fotos ersetzen.
 */
function SchrittFuellgrad({
  wert,
  onChange,
}: {
  wert: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {FUELLGRADE.map((f, i) => {
        const aktiv = wert === f.id;
        return (
          <label
            key={f.id}
            className={[
              "flex cursor-pointer flex-col gap-3 border-2 p-4 transition-colors",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px]",
              "has-[:focus-visible]:outline-petrol has-[:focus-visible]:outline-offset-2",
              aktiv ? "border-petrol bg-petrol/[0.06]" : "border-linie bg-white hover:border-tief/35",
            ].join(" ")}
          >
            <input
              type="radio"
              name="fuellgrad"
              value={f.id}
              checked={aktiv}
              onChange={() => onChange(f.id)}
              className="sr-only"
            />
            <FuellgradBild stufe={i} aktiv={aktiv} />
            <span>
              <span className="block font-semibold text-tief">{f.label}</span>
              <span className="mt-1 block text-sm leading-snug text-tief/60">{f.beschreibung}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

function FuellgradBild({ stufe, aktiv }: { stufe: number; aktiv: boolean }) {
  // Anzahl der Kisten wächst mit der Stufe: 2, 5, 9, 14.
  const anzahl = [2, 5, 9, 14][stufe];
  const kisten = Array.from({ length: anzahl });
  return (
    <span
      aria-hidden
      className={[
        "flex h-20 w-full items-end justify-start gap-[3px] overflow-hidden border-b-2 p-1.5",
        aktiv ? "border-petrol bg-white" : "border-linie bg-flaeche",
      ].join(" ")}
    >
      {kisten.map((_, i) => (
        <span
          key={i}
          className={aktiv ? "bg-petrol" : "bg-tief/25"}
          style={{
            width: `${Math.max(4, 26 - anzahl)}px`,
            height: `${28 + ((i * 37) % 45)}%`,
          }}
        />
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------- Schritt 4 */

function SchrittZugang({
  zustand,
  setze,
  fehler,
}: {
  zustand: Zustand;
  setze: <K extends keyof Zustand>(k: K, w: Zustand[K]) => void;
  fehler: Record<string, string>;
}) {
  const etagen = [
    { wert: -1, label: "Keller" },
    { wert: 0, label: "Erdgeschoss" },
    { wert: 1, label: "1. OG" },
    { wert: 2, label: "2. OG" },
    { wert: 3, label: "3. OG" },
    { wert: 4, label: "4. OG+" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2.5 text-sm font-semibold text-tief">In welcher Etage?</p>
        <div className="flex flex-wrap gap-2">
          {etagen.map((e) => (
            <button
              key={e.wert}
              type="button"
              onClick={() => setze("etage", e.wert)}
              aria-pressed={zustand.etage === e.wert}
              className={[
                "border-2 px-4 py-2.5 text-sm font-semibold transition-colors",
                zustand.etage === e.wert
                  ? "border-petrol bg-petrol text-white"
                  : "border-linie bg-white text-tief hover:border-tief/35",
              ].join(" ")}
            >
              {e.label}
            </button>
          ))}
        </div>
        {fehler.etage && (
          <p role="alert" className="mt-1.5 text-sm font-medium text-petrol">
            {fehler.etage}
          </p>
        )}
      </div>

      <JaNein
        frage="Gibt es einen Aufzug?"
        wert={zustand.aufzug}
        onChange={(w) => setze("aufzug", w)}
      />
      <JaNein
        frage="Kommt ein LKW bis vor die Tür?"
        hinweis="Enge Altstadtgassen, Poller oder ein langer Tragweg zählen als Nein."
        wert={zustand.zufahrtLkw}
        onChange={(w) => setze("zufahrtLkw", w)}
      />
    </div>
  );
}

function JaNein({
  frage,
  hinweis,
  wert,
  onChange,
}: {
  frage: string;
  hinweis?: string;
  wert: boolean;
  onChange: (w: boolean) => void;
}) {
  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-tief">{frage}</p>
      {hinweis && <p className="mb-2.5 text-xs text-tief/55">{hinweis}</p>}
      <div className="flex gap-2">
        {[
          { w: true, l: "Ja" },
          { w: false, l: "Nein" },
        ].map((o) => (
          <button
            key={o.l}
            type="button"
            onClick={() => onChange(o.w)}
            aria-pressed={wert === o.w}
            className={[
              "min-w-24 border-2 px-5 py-2.5 text-sm font-semibold transition-colors",
              wert === o.w
                ? "border-petrol bg-petrol text-white"
                : "border-linie bg-white text-tief hover:border-tief/35",
            ].join(" ")}
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Schritt 6 */

function SchrittFotos({
  fotos,
  setFotos,
}: {
  fotos: File[];
  setFotos: (f: File[]) => void;
}) {
  const [hinweis, setHinweis] = useState<string | null>(null);

  function nimmDateien(liste: FileList | null) {
    if (!liste) return;
    const gewaehlt = Array.from(liste);
    const gefiltert = gewaehlt.filter(
      (d) => d.size <= FOTO_LIMITS.maxBytes && FOTO_LIMITS.erlaubteTypen.includes(d.type as never),
    );
    const verworfen = gewaehlt.length - gefiltert.length;
    setHinweis(
      verworfen > 0
        ? `${verworfen} Datei(en) übersprungen — nur Bilder bis 8 MB.`
        : null,
    );
    setFotos([...fotos, ...gefiltert].slice(0, FOTO_LIMITS.maxAnzahl));
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-tief/70">
        Fotos machen die Schätzung genauer und ersparen beim Termin Rückfragen. Dieser Schritt ist
        freiwillig — Sie können ihn überspringen.
      </p>

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-linie bg-flaeche px-6 py-10 text-center transition-colors hover:border-petrol">
        <input
          type="file"
          accept={FOTO_LIMITS.erlaubteTypen.join(",")}
          multiple
          className="sr-only"
          onChange={(e) => nimmDateien(e.target.files)}
        />
        <span className="font-semibold text-petrol">Fotos auswählen</span>
        <span className="text-xs text-tief/55">
          Bis zu {FOTO_LIMITS.maxAnzahl} Bilder, je maximal 8 MB
        </span>
      </label>

      {hinweis && <p className="text-sm font-medium text-petrol">{hinweis}</p>}

      {fotos.length > 0 && (
        <ul className="space-y-1.5">
          {fotos.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center justify-between gap-3 border border-linie bg-white px-3 py-2 text-sm"
            >
              <span className="truncate text-tief/75">{f.name}</span>
              <button
                type="button"
                onClick={() => setFotos(fotos.filter((_, j) => j !== i))}
                className="shrink-0 font-semibold text-petrol underline underline-offset-2"
              >
                Entfernen
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="border-l-2 border-linie pl-3 text-xs leading-relaxed text-tief/55">
        Was ein Foto nicht zeigt: den Keller, den Dachboden, ob ein Aufzug vorhanden ist und was
        in geschlossenen Schränken steht. Die Fotos ersetzen deshalb keine Besichtigung.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- Schritt 7 */

function SchrittKontakt({
  zustand,
  setze,
  fehler,
}: {
  zustand: Zustand;
  setze: <K extends keyof Zustand>(k: K, w: Zustand[K]) => void;
  fehler: Record<string, string>;
}) {
  return (
    <div className="space-y-4">
      <Feld id="name" label="Name" fehler={fehler.name}>
        <input
          id="name"
          value={zustand.name}
          onChange={(e) => setze("name", e.target.value)}
          autoComplete="name"
          className={eingabeKlasse}
        />
      </Feld>

      <div className="grid gap-4 sm:grid-cols-2">
        <Feld id="telefon" label="Telefon" fehler={fehler.telefon}>
          <input
            id="telefon"
            type="tel"
            value={zustand.telefon}
            onChange={(e) => setze("telefon", e.target.value)}
            autoComplete="tel"
            className={`ziffern ${eingabeKlasse}`}
          />
        </Feld>
        <Feld id="email" label="E-Mail" fehler={fehler.email}>
          <input
            id="email"
            type="email"
            value={zustand.email}
            onChange={(e) => setze("email", e.target.value)}
            autoComplete="email"
            className={eingabeKlasse}
          />
        </Feld>
      </div>

      <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
        <Feld id="plz" label="PLZ des Objekts" fehler={fehler.plz}>
          <input
            id="plz"
            inputMode="numeric"
            value={zustand.plz}
            onChange={(e) => setze("plz", e.target.value)}
            autoComplete="postal-code"
            className={`ziffern ${eingabeKlasse}`}
          />
        </Feld>
        <Feld id="adresse" label="Straße und Ort (freiwillig)" fehler={fehler.adresse}>
          <input
            id="adresse"
            value={zustand.adresse}
            onChange={(e) => setze("adresse", e.target.value)}
            autoComplete="street-address"
            className={eingabeKlasse}
          />
        </Feld>
      </div>

      <Feld
        id="zeitraum"
        label="Wunschzeitraum (freiwillig)"
        fehler={fehler.wunschzeitraum}
        hinweis={"Zum Beispiel: „bis Ende September“ oder „so bald wie möglich“."}
      >
        <input
          id="zeitraum"
          value={zustand.wunschzeitraum}
          onChange={(e) => setze("wunschzeitraum", e.target.value)}
          className={eingabeKlasse}
        />
      </Feld>

      <div className="space-y-3 border-t border-linie pt-4">
        <Kaestchen
          id="datenschutz"
          checked={zustand.datenschutzGelesen}
          onChange={(w) => setze("datenschutzGelesen", w)}
          fehler={fehler.datenschutzGelesen}
        >
          Ich habe die{" "}
          <Link href="/datenschutz" target="_blank" className="underline underline-offset-2">
            Datenschutzerklärung
          </Link>{" "}
          zur Kenntnis genommen. Meine Angaben werden zur Bearbeitung dieser Anfrage verarbeitet.
        </Kaestchen>

        {/*
          Getrennt von der Schätzung, und niemals vorangekreuzt. Die Schätzung
          per Mail ist die angeforderte Leistung; Werbung ist etwas anderes und
          braucht eine eigene, aktive Einwilligung samt Double-Opt-in.
        */}
        <Kaestchen
          id="newsletter"
          checked={zustand.newsletterOptIn}
          onChange={(w) => setze("newsletterOptIn", w)}
        >
          Zusätzlich möchte ich gelegentlich Angebote und Tipps per E-Mail erhalten. Diese
          Einwilligung ist freiwillig und jederzeit widerrufbar. Sie wird über eine
          Bestätigungsmail überprüft.
        </Kaestchen>
      </div>
    </div>
  );
}

function Kaestchen({
  id,
  checked,
  onChange,
  fehler,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (w: boolean) => void;
  fehler?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#14505e]"
        />
        <span className="text-sm leading-snug text-tief/75">{children}</span>
      </label>
      {fehler && (
        <p role="alert" className="mt-1.5 pl-8 text-sm font-medium text-petrol">
          {fehler}
        </p>
      )}
    </div>
  );
}
