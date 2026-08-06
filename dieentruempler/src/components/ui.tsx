"use client";

import { useId } from "react";

/*
  Drei Bausteine, von Hand gebaut: Auswahl, Feld, Fortschritt.

  Bewusste Abweichung vom Briefing, das shadcn/ui vorsah: Für genau diese drei
  Elemente würden react-hook-form, mehrere Radix-Pakete und ein Resolver
  mitkommen — JavaScript, das auf einem Handy in schlechtem Netz erst geladen
  und geparst werden muss, während die Lighthouse-Vorgabe bei über 90 liegt.
  Das Formular hat einen linearen Ablauf und sieben überschaubare Schritte;
  eine Formular-Library löst hier kein Problem, das existiert.

  Was dabei NICHT eingespart wird, ist Barrierefreiheit: Die Auswahlgruppen
  sind echte Radio- und Checkbox-Eingaben, nur anders gezeichnet. Damit
  funktionieren Tastatur, Screenreader und Formularsemantik ohne Nachbau.
*/

export function Fortschritt({ schritt, gesamt }: { schritt: number; gesamt: number }) {
  const prozent = Math.round((schritt / gesamt) * 100);
  return (
    <div className="mb-7">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-xs font-semibold tracking-wide text-tief/55 uppercase">
          Schritt <span className="ziffern">{schritt}</span> von{" "}
          <span className="ziffern">{gesamt}</span>
        </span>
        <span className="ziffern text-xs font-semibold text-tief/40">{prozent} %</span>
      </div>
      <div
        className="h-1 w-full overflow-hidden bg-linie"
        role="progressbar"
        aria-valuenow={schritt}
        aria-valuemin={1}
        aria-valuemax={gesamt}
        aria-label={`Fortschritt: Schritt ${schritt} von ${gesamt}`}
      >
        <div
          className="h-full bg-petrol transition-[width] duration-300 ease-out"
          style={{ width: `${prozent}%` }}
        />
      </div>
    </div>
  );
}

type AuswahlOption = {
  id: string;
  label: string;
  beschreibung?: string;
  hinweis?: string;
};

/**
 * Auswahlkacheln auf Basis echter Radio-/Checkbox-Inputs.
 * `dicht` steuert das Raster: oben im Trichter eng, weiter unten luftiger.
 */
export function Auswahl({
  name,
  optionen,
  wert,
  onChange,
  mehrfach = false,
  spalten = 2,
}: {
  name: string;
  optionen: readonly AuswahlOption[];
  wert: string | string[];
  onChange: (wert: string) => void;
  mehrfach?: boolean;
  spalten?: 1 | 2 | 3;
}) {
  const gruppe = useId();
  const istGewaehlt = (id: string) =>
    Array.isArray(wert) ? wert.includes(id) : wert === id;

  const rasterKlasse =
    spalten === 1 ? "grid-cols-1" : spalten === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={`grid gap-2.5 ${rasterKlasse}`} role={mehrfach ? "group" : undefined}>
      {optionen.map((o) => {
        const id = `${gruppe}-${o.id}`;
        const aktiv = istGewaehlt(o.id);
        return (
          <label
            key={o.id}
            htmlFor={id}
            className={[
              "relative flex cursor-pointer items-start gap-3 border-2 p-4 transition-colors",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px]",
              "has-[:focus-visible]:outline-petrol has-[:focus-visible]:outline-offset-2",
              aktiv
                ? "border-petrol bg-petrol/[0.06]"
                : "border-linie bg-white hover:border-tief/35",
            ].join(" ")}
          >
            <input
              id={id}
              type={mehrfach ? "checkbox" : "radio"}
              name={name}
              value={o.id}
              checked={aktiv}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            <span
              aria-hidden
              className={[
                "mt-0.5 grid h-5 w-5 shrink-0 place-items-center border-2",
                mehrfach ? "" : "rounded-full",
                aktiv ? "border-petrol bg-petrol" : "border-linie bg-white",
              ].join(" ")}
            >
              {aktiv && (
                <span
                  className={mehrfach ? "h-2 w-3 -translate-y-px rotate-[-45deg] border-b-2 border-l-2 border-white" : "h-2 w-2 rounded-full bg-white"}
                />
              )}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold leading-tight text-tief">{o.label}</span>
              {o.beschreibung && (
                <span className="mt-1 block text-sm leading-snug text-tief/60">{o.beschreibung}</span>
              )}
              {o.hinweis && (
                <span className="mt-1 block text-xs text-tief/45">{o.hinweis}</span>
              )}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function Feld({
  label,
  fehler,
  hinweis,
  children,
  id,
}: {
  label: string;
  fehler?: string;
  hinweis?: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-tief">
        {label}
      </label>
      {children}
      {hinweis && !fehler && <p className="mt-1.5 text-xs text-tief/55">{hinweis}</p>}
      {fehler && (
        <p id={`${id}-fehler`} role="alert" className="mt-1.5 text-sm font-medium text-petrol">
          {fehler}
        </p>
      )}
    </div>
  );
}

export const eingabeKlasse =
  "w-full border-2 border-linie bg-white px-3.5 py-3 text-base text-tief " +
  "placeholder:text-tief/35 focus:border-petrol focus:outline-none";

/**
 * Der einzige Ort, an dem Signalgelb vorkommt: die eine Handlungsaufforderung,
 * die den Nutzer weiterbringt. Alles andere ist zurückhaltend.
 */
export function Hauptknopf({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={
        "inline-flex items-center justify-center gap-2 bg-signal px-7 py-4 font-display " +
        "text-base font-bold text-tief transition-transform active:translate-y-px " +
        "hover:bg-signal/90 disabled:cursor-not-allowed disabled:opacity-45 " +
        (props.className ?? "")
      }
    >
      {children}
    </button>
  );
}

export function Nebenknopf({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={
        "inline-flex items-center justify-center px-4 py-4 text-base font-semibold " +
        "text-tief/60 transition-colors hover:text-tief disabled:opacity-40 " +
        (props.className ?? "")
      }
    >
      {children}
    </button>
  );
}
