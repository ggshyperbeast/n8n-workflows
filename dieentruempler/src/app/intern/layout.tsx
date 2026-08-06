import type { Metadata } from "next";
import Link from "next/link";
import { istAngemeldet, meldeAb, meldeAn, passwortGesetzt } from "@/lib/intern-auth";
import { eingabeKlasse } from "@/components/ui";

/*
  ZWINGEND. Ohne diese Zeile prerendert Next den gesamten /intern-Baum als
  statisches HTML.

  Der Grund ist subtil: Ist INTERN_PASSWORT zur Bauzeit nicht gesetzt, kehrt
  das Layout zurück, bevor `cookies()` je aufgerufen wird. Ohne Cookie-Zugriff
  sieht Next keinen dynamischen Anteil und backt die Seite fest ein — der
  Zugangsschutz läuft dann nie wieder, weil zur Laufzeit gar kein Code mehr
  ausgeführt wird. Beim Bauen entsteht so entweder eine dauerhaft gesperrte
  Seite oder, mit gesetztem Passwort, eine dauerhaft ausgelieferte.

  Aufgefallen ist das erst im laufenden Server: Die Umgebungsvariable war
  gesetzt, und trotzdem kam die Sperrseite zurück.
*/
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Intern",
  // Der interne Bereich gehört nicht in den Index. Das ist kein
  // Zugangsschutz — der steckt im Passwort —, sondern verhindert nur,
  // dass die Anmeldeseite in Suchergebnissen auftaucht.
  robots: { index: false, follow: false, nocache: true },
};

export default async function InternLayout({ children }: { children: React.ReactNode }) {
  if (!passwortGesetzt()) {
    return (
      <Hinweis titel="Interner Bereich ist gesperrt">
        <p>
          Die Umgebungsvariable <code>INTERN_PASSWORT</code> ist nicht gesetzt. Solange das so ist,
          bleibt der Bereich geschlossen — hier liegen Kundendaten, und ein vergessener
          Konfigurationswert darf sie nicht freilegen.
        </p>
      </Hinweis>
    );
  }

  if (!(await istAngemeldet())) return <Anmeldung />;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <nav className="kein-druck mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-linie pb-4">
        <Link href="/intern" className="font-display font-bold text-tief">
          Anfragen
        </Link>
        <Link href="/intern/kalkulation" className="font-display font-bold text-tief">
          Kalkulationsbogen
        </Link>
        <form
          action={async () => {
            "use server";
            await meldeAb();
          }}
          className="ml-auto"
        >
          <button className="text-sm text-tief/55 underline underline-offset-4">Abmelden</button>
        </form>
      </nav>
      {children}
    </div>
  );
}

function Hinweis({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-5 py-24">
      <h1 className="font-display text-2xl text-tief">{titel}</h1>
      <div className="mt-4 text-[15px] leading-relaxed text-tief/70">{children}</div>
    </div>
  );
}

async function Anmeldung() {
  async function anmelden(daten: FormData) {
    "use server";
    await meldeAn(String(daten.get("passwort") ?? ""));
  }

  return (
    <div className="mx-auto max-w-sm px-5 py-24">
      <h1 className="font-display text-2xl text-tief">Interner Bereich</h1>
      <form action={anmelden} className="mt-6 space-y-3">
        <label htmlFor="passwort" className="block text-sm font-semibold text-tief">
          Passwort
        </label>
        <input
          id="passwort"
          name="passwort"
          type="password"
          autoComplete="current-password"
          className={eingabeKlasse}
          required
        />
        <button className="w-full bg-signal px-6 py-3.5 font-display font-bold text-tief">
          Anmelden
        </button>
      </form>
    </div>
  );
}
