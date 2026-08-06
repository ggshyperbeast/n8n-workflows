import type { Metadata } from "next";
import { BETRIEB, TODO } from "@config/betrieb";
import { DIENSTLEISTER, SPEICHERDAUER, anbieterZeile } from "@config/rechtstexte";
import { Rechtsseite } from "@/components/Rechtstext";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  robots: { index: false, follow: true },
};

/**
 * Diese Erklärung beschreibt, was die Seite tatsächlich tut — nicht, was ein
 * Generator für eine beliebige Website ausspuckt. Jeder Abschnitt hier hat
 * eine Entsprechung im Code:
 *
 *   Kontaktformular   -> src/app/aktionen.ts
 *   Fotoupload        -> legeFotosAb() ebenda
 *   Mailversand       -> src/lib/mail.ts
 *   Speicherung       -> prisma/schema.prisma
 *   Newsletter-IP     -> optInIp, nur bei erteilter Einwilligung
 *
 * Wer den Code ändert, ändert diese Seite mit. Eine Datenschutzerklärung, die
 * etwas anderes behauptet als die Software tut, ist schlimmer als keine.
 */
export default function Datenschutz() {
  return (
    <Rechtsseite titel="Datenschutzerklärung">
      <p className="text-sm text-tief/55">
        Informationen nach Artikel 13 und 14 DSGVO. Stand: August 2026.
      </p>

      <section>
        <h2>1. Verantwortlicher</h2>
        <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
        <p className="mt-2">
          {anbieterZeile()}
          {BETRIEB.telefon !== TODO && (
            <>
              <br />
              Telefon: {BETRIEB.telefon}
            </>
          )}
          {BETRIEB.email !== TODO && (
            <>
              <br />
              E-Mail: {BETRIEB.email}
            </>
          )}
        </p>
        <p className="mt-2 text-sm text-tief/55">
          Ein Datenschutzbeauftragter ist nicht bestellt. Die Voraussetzungen des § 38 BDSG liegen
          bei der Größe des Betriebs nicht vor.
        </p>
      </section>

      <section>
        <h2>2. Was diese Seite bewusst nicht tut</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-[15px]">
          <li>
            <strong>Keine Cookies.</strong> Die Seite setzt keine Cookies und legt nichts im
            Browser ab, was eine Einwilligung nach § 25 TDDDG auslösen würde. Deshalb gibt es hier
            auch kein Cookie-Banner. Einzige Ausnahme ist der interne Bereich unter{" "}
            <code>/intern</code>, der ein technisch notwendiges Anmelde-Cookie setzt — dorthin
            haben nur wir selbst Zugang.
          </li>
          <li>
            <strong>Keine externen Schriften.</strong> Alle Schriftarten liegen auf unserem eigenen
            Server. Beim Aufruf der Seite wird keine Verbindung zu Google Fonts oder einem anderen
            Anbieter hergestellt, es wird also auch keine IP-Adresse dorthin übertragen.
          </li>
          <li>
            <strong>Kein Google Analytics, keine Werbe-Pixel, keine Social-Media-Plugins.</strong>
          </li>
          <li>
            <strong>Keine automatisierte Entscheidungsfindung</strong> im Sinne von Artikel 22
            DSGVO. Die angezeigte Kostenschätzung ist eine Rechenhilfe, keine Entscheidung über Ihre
            Person.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Aufruf der Website</h2>
        <p>
          Beim Aufruf werden automatisch technische Daten übertragen, die für die Auslieferung
          nötig sind: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, übertragene Datenmenge,
          Browsertyp und Betriebssystem.
        </p>
        <p className="mt-2">
          <strong>Rechtsgrundlage:</strong> Artikel 6 Absatz 1 Buchstabe f DSGVO. Unser berechtigtes
          Interesse liegt im technisch fehlerfreien Betrieb und in der Abwehr von Angriffen.
          <br />
          <strong>Speicherdauer:</strong> {SPEICHERDAUER.serverLogs}.
        </p>
      </section>

      <section>
        <h2>4. Kostenrechner und Kontaktformular</h2>
        <p>
          Wenn Sie den Kostenrechner ausfüllen, verarbeiten wir Ihre Angaben zum Objekt (Art,
          Fläche, Füllgrad, Etage, Zugang, Besonderheiten) sowie Ihre Kontaktdaten (Name, Telefon,
          E-Mail, Postleitzahl und auf Wunsch die Adresse) und den gewünschten Zeitraum.
        </p>
        <p className="mt-2">
          Wir nutzen diese Daten, um Ihnen die angeforderte Kostenschätzung zu schicken, die
          Besichtigung vorzubereiten und Ihre Anfrage zu beantworten.
        </p>
        <p className="mt-2">
          <strong>Rechtsgrundlage:</strong> Artikel 6 Absatz 1 Buchstabe b DSGVO. Die Verarbeitung
          erfolgt auf Ihre Anfrage hin zur Durchführung vorvertraglicher Maßnahmen.
          <br />
          <strong>Speicherdauer:</strong> Kommt kein Auftrag zustande,{" "}
          {SPEICHERDAUER.anfrageOhneAuftrag}. Kommt ein Auftrag zustande,{" "}
          {SPEICHERDAUER.anfrageMitAuftrag}.
        </p>
        <p className="mt-2 text-sm text-tief/55">
          Die Angabe der Daten ist freiwillig, ohne Kontaktdaten können wir Ihnen die Schätzung
          allerdings nicht zusenden.
        </p>
      </section>

      <section>
        <h2>5. Fotos</h2>
        <p>
          Der Fotoupload ist freiwillig und überspringbar. Hochgeladene Bilder dienen ausschließlich
          dazu, die Besichtigung vorzubereiten und die Schätzung genauer zu machen.
        </p>
        <p className="mt-2">
          <strong>Rechtsgrundlage:</strong> Artikel 6 Absatz 1 Buchstabe b DSGVO.
          <br />
          <strong>Speicherdauer:</strong> {SPEICHERDAUER.fotos}.
        </p>
        <p className="mt-2 text-sm text-tief/55">
          Bitte laden Sie keine Fotos hoch, auf denen Personen erkennbar sind. Eine automatisierte
          Auswertung der Bilder durch ein KI-System findet derzeit nicht statt. Sollte sich das
          ändern, wird diese Erklärung vorher angepasst und der Empfänger hier benannt.
        </p>
      </section>

      <section>
        <h2>6. E-Mail an Sie</h2>
        <p>
          Sie erhalten Ihre Kostenschätzung zusätzlich per E-Mail. Das ist die von Ihnen
          angeforderte Leistung und keine Werbung; eine gesonderte Einwilligung ist dafür nicht
          erforderlich.
        </p>
      </section>

      <section>
        <h2>7. Newsletter</h2>
        <p>
          Das Kästchen für gelegentliche Angebote und Tipps per E-Mail ist getrennt, freiwillig und
          nicht vorangekreuzt. Nur wenn Sie es aktiv setzen, speichern wir zusätzlich den Zeitpunkt
          Ihrer Einwilligung und Ihre IP-Adresse — allein zum Nachweis, dass die Einwilligung
          erteilt wurde.
        </p>
        <p className="mt-2">
          <strong>Rechtsgrundlage:</strong> Artikel 6 Absatz 1 Buchstabe a DSGVO. Sie können die
          Einwilligung jederzeit für die Zukunft widerrufen, formlos an die oben genannten
          Kontaktdaten. Die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung bleibt unberührt.
        </p>
      </section>

      <section>
        <h2>8. Empfänger Ihrer Daten</h2>
        <p>
          Wir setzen die folgenden Dienstleister ein. Sie verarbeiten Daten ausschließlich nach
          unserer Weisung auf Grundlage eines Auftragsverarbeitungsvertrags nach Artikel 28 DSGVO.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-tief text-left">
                <th className="py-2 pr-3 font-semibold">Zweck</th>
                <th className="py-2 pr-3 font-semibold">Dienst</th>
                <th className="py-2 pr-3 font-semibold">Sitz</th>
                <th className="py-2 font-semibold">Daten</th>
              </tr>
            </thead>
            <tbody>
              {DIENSTLEISTER.map((d) => (
                <tr key={d.dienst} className="border-b border-linie align-top">
                  <td className="py-2 pr-3">{d.zweck}</td>
                  <td className="py-2 pr-3">
                    {d.dienst}
                    {!d.avvGeschlossen && (
                      <mark className="ml-1 bg-signal/40 px-1 text-xs font-semibold">
                        AVV offen
                      </mark>
                    )}
                  </td>
                  <td className="py-2 pr-3">{d.sitz}</td>
                  <td className="py-2">{d.daten}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-tief/55">
          Bei Dienstleistern mit Sitz in den USA stützt sich die Übermittlung auf einen
          Angemessenheitsbeschluss der Europäischen Kommission oder auf Standardvertragsklauseln
          nach Artikel 46 Absatz 2 Buchstabe c DSGVO. Solange oben „AVV offen" steht, ist der
          Vertrag noch nicht geschlossen und der Dienst darf keine echten Kundendaten verarbeiten.
        </p>
        <p className="mt-2">
          Darüber hinaus geben wir Ihre Daten nur weiter, wenn wir gesetzlich dazu verpflichtet sind
          — etwa gegenüber dem Steuerberater oder dem Finanzamt.
        </p>
      </section>

      <section>
        <h2>9. Ihre Rechte</h2>
        <p>Sie haben uns gegenüber das Recht auf</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">
          <li>Auskunft über die zu Ihnen gespeicherten Daten (Artikel 15 DSGVO)</li>
          <li>Berichtigung unrichtiger Daten (Artikel 16 DSGVO)</li>
          <li>Löschung (Artikel 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Artikel 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Artikel 20 DSGVO)</li>
          <li>Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Artikel 21 DSGVO)</li>
        </ul>
        <p className="mt-3">
          Eine formlose Nachricht an die oben genannten Kontaktdaten genügt. Außerdem können Sie
          sich bei einer Datenschutz-Aufsichtsbehörde beschweren (Artikel 77 DSGVO). Für Baden-
          Württemberg ist das der Landesbeauftragte für den Datenschutz und die Informationsfreiheit
          Baden-Württemberg, Lautenschlagerstraße 20, 70173 Stuttgart.
        </p>
      </section>

      <section>
        <h2>10. Änderungen</h2>
        <p>
          Wir passen diese Erklärung an, wenn sich die Verarbeitung ändert — etwa wenn ein
          Dienstleister wechselt oder Fotos künftig automatisiert ausgewertet werden. Maßgeblich ist
          die jeweils hier veröffentlichte Fassung.
        </p>
      </section>
    </Rechtsseite>
  );
}
