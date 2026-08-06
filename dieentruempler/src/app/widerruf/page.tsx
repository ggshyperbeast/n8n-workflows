import type { Metadata } from "next";
import { Anwaltspflicht, Rechtsseite } from "@/components/Rechtstext";

export const metadata: Metadata = {
  title: "Widerrufsbelehrung",
  robots: { index: false, follow: true },
};

/**
 * Der teuerste Punkt der ganzen Seite.
 *
 * Räumungsaufträge werden typischerweise beim Kunden zu Hause geschlossen —
 * das sind außerhalb von Geschäftsräumen geschlossene Verträge, bei denen
 * Verbrauchern ein 14-tägiges Widerrufsrecht zusteht. Ohne korrekte Belehrung
 * beginnt die Frist nicht zu laufen. Der Kunde kann dann auch nach vollständig
 * erbrachter Räumung noch widerrufen und die Zahlung verweigern.
 *
 * Damit überhaupt Wertersatz zusteht, muss der Kunde nach § 357a Abs. 2 BGB
 * ausdrücklich verlangt haben, dass vor Ablauf der Widerrufsfrist begonnen
 * wird, UND bestätigt haben, dass er dadurch bei vollständiger Ausführung sein
 * Widerrufsrecht verliert. Zwei getrennte Erklärungen, beide mit Zeitstempel.
 *
 * Genau diese zwei Felder stehen auf dem Kalkulationsbogen unter
 * /intern/kalkulation, weil der Vertrag beim Termin unterschrieben wird.
 */
export default function Widerruf() {
  return (
    <Rechtsseite titel="Widerrufsbelehrung">
      <Anwaltspflicht
        was="Widerrufsbelehrung und des Muster-Widerrufsformulars"
        inhalt={[
          "Belehrung für außerhalb von Geschäftsräumen geschlossene Verträge (der Regelfall: Unterschrift beim Kunden zu Hause)",
          "Belehrung für Fernabsatzverträge (Abschluss telefonisch oder online)",
          "Beginn und Dauer der 14-tägigen Frist",
          "Form und Adressat des Widerrufs, mit vollständigen Kontaktdaten",
          "Muster-Widerrufsformular als Anlage",
          "Folgen des Widerrufs und Rückzahlungsfristen",
          "Wertersatz nach § 357a Abs. 2 BGB bei vorzeitigem Beginn auf ausdrückliches Verlangen",
          "Hinweis auf das Erlöschen des Widerrufsrechts bei vollständiger Ausführung",
        ]}
      />

      <section>
        <h2>Was der Ablauf technisch vorsieht</h2>
        <p>
          Die Auftragsbestätigung enthält zwei getrennte Pflichtfelder. Sie dürfen nicht zu einem
          Häkchen zusammengefasst und nicht vorangekreuzt werden:
        </p>
        <div className="mt-4 space-y-3 border-l-4 border-linie bg-white p-5 text-[15px]">
          <p className="flex gap-3">
            <span aria-hidden className="mt-0.5 h-5 w-5 shrink-0 border-2 border-tief" />
            <span>Ich habe die Widerrufsbelehrung gelesen.</span>
          </p>
          <p className="flex gap-3">
            <span aria-hidden className="mt-0.5 h-5 w-5 shrink-0 border-2 border-tief" />
            <span>
              Ich verlange ausdrücklich, dass vor Ablauf der Widerrufsfrist mit der Räumung
              begonnen wird. Mir ist bekannt, dass ich mein Widerrufsrecht bei vollständiger
              Ausführung verliere.
            </span>
          </p>
        </div>
        <p className="mt-4 text-sm text-tief/60">
          Beide Zustimmungen werden mit Zeitstempel protokolliert. Im Datenmodell sind dafür die
          Felder <code>widerrufBelehrtAm</code> und <code>vorzeitigerBeginnAm</code> vorgesehen.
        </p>
      </section>
    </Rechtsseite>
  );
}
