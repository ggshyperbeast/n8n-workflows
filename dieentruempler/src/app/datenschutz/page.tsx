import type { Metadata } from "next";
import { Anwaltspflicht, Rechtsseite } from "@/components/Rechtstext";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  robots: { index: false, follow: true },
};

export default function Datenschutz() {
  return (
    <Rechtsseite titel="Datenschutzerklärung">
      <Anwaltspflicht
        was="Datenschutzerklärung"
        inhalt={[
          "Verantwortlicher nach Art. 4 Nr. 7 DSGVO: die GbR mit beiden Gesellschaftern",
          "Kontaktformular und Kostenrechner: welche Angaben, zu welchem Zweck, auf welcher Rechtsgrundlage (Art. 6 Abs. 1 lit. b DSGVO — vorvertragliche Maßnahme auf Anfrage der betroffenen Person)",
          "Fotoupload: Zweck (Vorbereitung der Besichtigung), Speicherdauer, Löschung nach Auftragsende",
          "Speicherdauer der Leads, getrennt nach zustande gekommenem und nicht zustande gekommenem Auftrag",
          "Hosting-Anbieter mit Sitz und Auftragsverarbeitungsvertrag",
          "Datenbankanbieter (Postgres) mit Sitz und Auftragsverarbeitungsvertrag",
          "Mailversand-Dienstleister mit Sitz und Auftragsverarbeitungsvertrag",
          "Objektspeicher für die Fotos",
          "Analytics: eingesetztes Werkzeug, Cookiefreiheit, Rechtsgrundlage",
          "Newsletter: getrennte Einwilligung, Double-Opt-in, Protokollierung von Zeitstempel und IP, Widerrufsmöglichkeit",
          "Falls Fotos durch ein KI-Modell ausgewertet werden: das muss ausdrücklich drinstehen, inklusive Empfänger, Zweck und Drittlandbezug",
          "Betroffenenrechte nach Art. 15 bis 21 DSGVO und Beschwerderecht bei der Aufsichtsbehörde",
        ]}
      />

      <section>
        <h2>Was diese Seite technisch tut</h2>
        <p>
          Diese Übersicht ist als Zuarbeit für die anwaltliche Prüfung gedacht und ersetzt die
          Datenschutzerklärung nicht.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-tief/70">
          <li>
            <strong>Keine Cookies.</strong> Die Seite setzt keine Cookies und verwendet keinen
            Speicher im Browser, der eine Einwilligung nach § 25 TDDDG auslösen würde. Deshalb gibt
            es hier kein Cookie-Banner — kein Banner ist besser als ein gutes Banner.
          </li>
          <li>
            <strong>Keine externen Schriften.</strong> Alle Schriften werden vom eigenen Server
            ausgeliefert. Es geht keine Besucher-IP an Google oder ein anderes CDN.
          </li>
          <li>
            <strong>Kein Google Analytics.</strong> Vorgesehen ist ein cookiefreies Werkzeug ohne
            Drittlandübermittlung.
          </li>
          <li>
            <strong>Formulardaten</strong> werden zur Bearbeitung der Anfrage gespeichert und per
            E-Mail an den Betrieb übermittelt.
          </li>
          <li>
            <strong>IP-Adresse</strong> wird ausschließlich dann gespeichert, wenn in den
            Newsletter eingewilligt wurde — sie dient allein dem Nachweis dieser Einwilligung.
          </li>
        </ul>
      </section>
    </Rechtsseite>
  );
}
