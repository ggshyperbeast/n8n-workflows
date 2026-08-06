import type { Metadata } from "next";
import { BETRIEB, TODO } from "@config/betrieb";
import { VSBG_HINWEIS_PFLICHTIG } from "@config/rechtstexte";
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
 *
 * Die Angaben selbst stehen in config/betrieb.ts. Was dort fehlt, wird hier
 * sichtbar markiert statt stillschweigend weggelassen.
 */
export default function Impressum() {
  return (
    <Rechtsseite titel="Impressum">
      <p className="text-sm text-tief/55">Angaben gemäß § 5 DDG</p>

      <Block titel="Anbieter">
        <p>
          {BETRIEB.name} {BETRIEB.rechtsform}
        </p>
        <Zeile wert={BETRIEB.strasse} label="Straße und Hausnummer" />
        <p>
          {BETRIEB.plz === TODO ? <Fehlt label="PLZ" /> : BETRIEB.plz}{" "}
          {BETRIEB.ort === TODO ? <Fehlt label="Ort" /> : BETRIEB.ort}
        </p>
        <p className="mt-2 text-sm text-tief/55">
          Die Gesellschaft bürgerlichen Rechts ist keine juristische Person. Es haften die
          Gesellschafter persönlich.
        </p>
      </Block>

      <Block titel="Vertretungsberechtigte Gesellschafter">
        {BETRIEB.gesellschafter.map((g, i) =>
          g === TODO ? (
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
            Es liegt keine Umsatzsteuer-Identifikationsnummer nach § 27 a UStG vor. Sobald eine
            erteilt wird, gehört sie hierher (<code>config/betrieb.ts</code>). Sie darf nicht
            erfunden werden.
          </p>
        )}
      </Block>

      <Block titel="Verantwortlich für den Inhalt">
        {BETRIEB.gesellschafter[0] === TODO ? (
          <p>
            <Fehlt label="Name des inhaltlich Verantwortlichen" />
          </p>
        ) : (
          <p>
            {BETRIEB.gesellschafter[0]}, Anschrift wie oben
          </p>
        )}
      </Block>

      <Block titel="Verbraucherstreitbeilegung">
        {VSBG_HINWEIS_PFLICHTIG ? (
          <p>
            Wir sind zur Teilnahme an einem Streitbeilegungsverfahren vor einer
            Verbraucherschlichtungsstelle verpflichtet. Zuständig ist die in{" "}
            <code>config/rechtstexte.ts</code> zu hinterlegende Stelle; Anschrift und Website sind
            dort zu ergänzen.
          </p>
        ) : (
          <>
            <p>
              Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
              Verbraucherschlichtungsstelle teilzunehmen.
            </p>
            <p className="mt-2 text-sm text-tief/55">
              Die allgemeine Informationspflicht nach § 36 Absatz 1 Nummer 1 VSBG trifft
              Unternehmer nicht, die am 31. Dezember des vorangegangenen Jahres zehn oder weniger
              Personen beschäftigt haben. Dieser Satz steht hier freiwillig, weil er Klarheit
              schafft. Steigt die Zahl der Beschäftigten über zehn, wird die Angabe verpflichtend —
              dann <code>VSBG_HINWEIS_PFLICHTIG</code> umstellen.
            </p>
          </>
        )}
      </Block>

      <Block titel="Haftung für Links">
        <p>
          Soweit diese Seite auf externe Websites verweist, haben wir auf deren Inhalte keinen
          Einfluss. Für die Inhalte verlinkter Seiten ist stets deren Anbieter verantwortlich. Zum
          Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar. Werden uns
          Rechtsverletzungen bekannt, entfernen wir den Link umgehend.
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
