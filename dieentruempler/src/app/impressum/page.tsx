import type { Metadata } from "next";
import { BETRIEB, TODO } from "@config/betrieb";
import { Rechtsseite } from "@/components/Rechtstext";

export const metadata: Metadata = {
  title: "Impressum",
  robots: { index: false, follow: true },
};

/**
 * Rechtsgrundlage ist seit dem 14. Mai 2024 § 5 DDG (Digitale-Dienste-Gesetz).
 * Das TMG wurde abgelöst; „Angaben gemäß § 5 TMG" ist damit falsch zitiert.
 * Inhaltlich sind die Pflichtangaben nahezu unverändert geblieben.
 *
 * Für eine GbR gehören hinein: die Rechtsform, BEIDE Gesellschafter mit
 * vollständigem Vor- und Nachnamen als Vertretungsberechtigte, die
 * ladungsfähige Anschrift (kein Postfach), Telefon und E-Mail sowie die
 * USt-IdNr., sofern vorhanden.
 */
export default function Impressum() {
  const fehlt = (w: string) => w === TODO;

  return (
    <Rechtsseite titel="Impressum">
      <p className="text-sm text-tief/55">Angaben gemäß § 5 DDG</p>

      <Block titel="Anbieter">
        <p>
          {BETRIEB.name} {BETRIEB.rechtsform}
        </p>
        <Zeile wert={BETRIEB.strasse} label="Straße und Hausnummer" />
        <p>
          {fehlt(BETRIEB.plz) ? <Fehlt label="PLZ" /> : BETRIEB.plz}{" "}
          {fehlt(BETRIEB.ort) ? <Fehlt label="Ort" /> : BETRIEB.ort}
        </p>
        <p className="mt-2 text-sm text-tief/55">
          Eine ladungsfähige Anschrift ist Pflicht. Ein Postfach genügt nicht.
        </p>
      </Block>

      <Block titel="Vertretungsberechtigte Gesellschafter">
        {BETRIEB.gesellschafter.map((g, i) =>
          fehlt(g) ? (
            <p key={i}>
              <Fehlt label={`Vor- und Nachname Gesellschafter ${i + 1}`} />
            </p>
          ) : (
            <p key={i}>{g}</p>
          ),
        )}
      </Block>

      <Block titel="Kontakt">
        <Zeile wert={BETRIEB.telefon} label="Telefonnummer" praefix="Telefon: " />
        <Zeile wert={BETRIEB.email} label="E-Mail-Adresse" praefix="E-Mail: " />
      </Block>

      <Block titel="Umsatzsteuer-Identifikationsnummer">
        {BETRIEB.ustIdNr ? (
          <p>{BETRIEB.ustIdNr}</p>
        ) : (
          <p className="text-tief/60">
            Sofern vorhanden, hier eintragen (<code>config/betrieb.ts</code>). Existiert keine,
            entfällt die Angabe — sie darf nicht erfunden werden.
          </p>
        )}
      </Block>

      <Block titel="Verbraucherstreitbeilegung">
        <p className="text-tief/60">
          TODO: anwaltlich prüfen. Anzugeben ist, ob eine Bereitschaft oder Verpflichtung zur
          Teilnahme an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
          besteht.
        </p>
      </Block>
    </Rechtsseite>
  );
}

function Block({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section>
      <h2>{titel}</h2>
      <div className="mt-2 space-y-0.5">{children}</div>
    </section>
  );
}

function Zeile({ wert, label, praefix = "" }: { wert: string; label: string; praefix?: string }) {
  if (wert === TODO) {
    return (
      <p>
        {praefix}
        <Fehlt label={label} />
      </p>
    );
  }
  return (
    <p>
      {praefix}
      {wert}
    </p>
  );
}

function Fehlt({ label }: { label: string }) {
  return (
    <mark className="bg-signal/40 px-1.5 py-0.5 text-sm font-semibold text-tief">
      FEHLT: {label}
    </mark>
  );
}
