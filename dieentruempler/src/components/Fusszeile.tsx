import Link from "next/link";
import { BETRIEB, TODO, fehlendeAngaben, telefonAnzeige } from "@config/betrieb";

export function Fusszeile() {
  const telefon = telefonAnzeige();
  const fehlt = fehlendeAngaben();

  return (
    <footer className="auf-dunkel border-t border-linie bg-tief text-flaeche">
      <div className="mx-auto max-w-6xl px-5 py-14">
        {/*
          Der Hinweis erscheint nur, solange Pflichtangaben fehlen. Er ist
          absichtlich hässlich und nicht zu übersehen: Diese Seite darf so
          nicht online gehen.
        */}
        {fehlt.length > 0 && (
          <div className="mb-10 border-2 border-signal bg-signal/10 p-4 text-sm">
            <p className="font-display font-bold text-signal">
              Vor dem Livegang ausfüllen — sonst abmahnfähig
            </p>
            <p className="mt-1.5 text-flaeche/80">
              Es fehlen: {fehlt.join(", ")}. Zu pflegen in{" "}
              <code className="bg-flaeche/10 px-1">config/betrieb.ts</code>. Zusätzlich müssen
              Impressum, Datenschutzerklärung und Widerrufsbelehrung anwaltlich geprüft werden.
            </p>
          </div>
        )}

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold">{BETRIEB.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-flaeche/70">
              Entrümpelung und Haushaltsauflösung
              <br />
              im Raum {BETRIEB.einzugsgebiet.zentrum}
            </p>
          </div>

          <div className="text-sm">
            <p className="font-semibold">Kontakt</p>
            <ul className="mt-2 space-y-1.5 text-flaeche/70">
              {telefon && (
                <li>
                  <a href={`tel:${BETRIEB.telefonLink}`} className="ziffern underline underline-offset-4">
                    {telefon}
                  </a>
                </li>
              )}
              {BETRIEB.email !== TODO && (
                <li>
                  <a href={`mailto:${BETRIEB.email}`} className="underline underline-offset-4">
                    {BETRIEB.email}
                  </a>
                </li>
              )}
              {BETRIEB.erreichbarkeit !== TODO && <li>{BETRIEB.erreichbarkeit}</li>}
            </ul>
          </div>

          <div className="text-sm">
            <p className="font-semibold">Rechtliches</p>
            <ul className="mt-2 space-y-1.5 text-flaeche/70">
              <li>
                <Link href="/impressum" className="underline underline-offset-4">
                  Impressum
                </Link>
              </li>
              <li>
                <Link href="/datenschutz" className="underline underline-offset-4">
                  Datenschutz
                </Link>
              </li>
              <li>
                <Link href="/widerruf" className="underline underline-offset-4">
                  Widerrufsbelehrung
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-12 border-t border-flaeche/15 pt-6 text-xs text-flaeche/50">
          Alle online angezeigten Beträge sind unverbindliche Kostenschätzungen. Der verbindliche
          Preis entsteht ausschließlich nach einer kostenlosen Besichtigung und wird schriftlich
          festgehalten.
        </p>
      </div>
    </footer>
  );
}
