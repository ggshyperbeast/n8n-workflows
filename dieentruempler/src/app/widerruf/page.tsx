import type { Metadata } from "next";
import { BETRIEB, TODO } from "@config/betrieb";
import { MUSTER_WIDERRUFSBELEHRUNG, anbieterZeile } from "@config/rechtstexte";
import { Rechtsseite } from "@/components/Rechtstext";

export const metadata: Metadata = {
  title: "Widerrufsbelehrung",
  robots: { index: false, follow: true },
};

/**
 * Der teuerste Punkt der ganzen Seite.
 *
 * Räumungsaufträge werden typischerweise beim Kunden zu Hause geschlossen —
 * außerhalb von Geschäftsräumen geschlossene Verträge, bei denen Verbrauchern
 * ein 14-tägiges Widerrufsrecht zusteht. Ohne korrekte Belehrung beginnt die
 * Frist nicht zu laufen; der Kunde kann dann auch nach vollständig erbrachter
 * Räumung widerrufen und die Zahlung verweigern.
 *
 * Zwei Dinge müssen zusammenkommen, damit überhaupt Wertersatz zusteht
 * (§ 357a Absatz 2 BGB):
 *
 *   1. Der Kunde muss ausdrücklich verlangt haben, dass vor Ablauf der
 *      Widerrufsfrist mit der Räumung begonnen wird.
 *   2. Bei außerhalb von Geschäftsräumen geschlossenen Verträgen muss er
 *      dieses Verlangen AUF EINEM DAUERHAFTEN DATENTRÄGER übermittelt haben.
 *
 * Punkt 2 ist der Grund, warum die beiden Erklärungen auf dem gedruckten
 * Kalkulationsbogen stehen und nicht bloß als Häkchen auf einem Bildschirm:
 * Ein unterschriebenes Blatt Papier ist ein dauerhafter Datenträger, ein
 * angeklicktes Kästchen im Browser des Kunden ist keines.
 */
export default function Widerruf() {
  return (
    <Rechtsseite titel="Widerrufsbelehrung">
      {MUSTER_WIDERRUFSBELEHRUNG ? (
        <div className="whitespace-pre-line">{MUSTER_WIDERRUFSBELEHRUNG}</div>
      ) : (
        <MusterFehlt />
      )}

      <section>
        <h2>Muster-Widerrufsformular</h2>
        <p className="text-sm text-tief/55">
          Wenn Sie den Vertrag widerrufen wollen, können Sie dieses Formular ausfüllen und
          zurücksenden. Vorgeschrieben ist das nicht — eine formlose eindeutige Erklärung genügt.
        </p>
        <div className="mt-4 border-2 border-linie bg-white p-5 text-[15px] leading-relaxed">
          <p>An:</p>
          <p className="mt-1">
            {anbieterZeile()}
            {BETRIEB.email !== TODO && (
              <>
                <br />
                {BETRIEB.email}
              </>
            )}
          </p>
          <p className="mt-4">
            Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über die
            Erbringung der folgenden Dienstleistung:
          </p>
          <Linie />
          <p className="mt-4">Bestellt am (*) / erhalten am (*):</p>
          <Linie />
          <p className="mt-4">Name des/der Verbraucher(s):</p>
          <Linie />
          <p className="mt-4">Anschrift des/der Verbraucher(s):</p>
          <Linie />
          <Linie />
          <p className="mt-4">
            Unterschrift des/der Verbraucher(s) — nur bei Mitteilung auf Papier:
          </p>
          <Linie />
          <p className="mt-4">Datum:</p>
          <Linie />
          <p className="mt-4 text-sm text-tief/55">(*) Unzutreffendes streichen.</p>
        </div>
      </section>

      <section>
        <h2>Vorzeitiger Beginn der Arbeiten</h2>
        <p>
          Wenn wir auf Ihren Wunsch schon vor Ablauf der 14 Tage mit der Räumung beginnen sollen,
          brauchen wir dafür zwei getrennte Erklärungen von Ihnen. Sie stehen auf dem Formular, das
          wir beim Besichtigungstermin dabeihaben, und werden dort unterschrieben:
        </p>
        <div className="mt-4 space-y-3 border-l-4 border-linie bg-white p-5 text-[15px]">
          <p className="flex gap-3">
            <span aria-hidden className="mt-0.5 h-5 w-5 shrink-0 border-2 border-tief" />
            <span>Ich habe die Widerrufsbelehrung gelesen.</span>
          </p>
          <p className="flex gap-3">
            <span aria-hidden className="mt-0.5 h-5 w-5 shrink-0 border-2 border-tief" />
            <span>
              Ich verlange ausdrücklich, dass vor Ablauf der Widerrufsfrist mit der Räumung begonnen
              wird. Mir ist bekannt, dass ich mein Widerrufsrecht bei vollständiger Ausführung
              verliere.
            </span>
          </p>
        </div>
        <p className="mt-4">
          Widerrufen Sie danach, während die Arbeiten laufen, zahlen Sie anteilig für das, was bis
          dahin geleistet wurde. Ist die Räumung vollständig ausgeführt, erlischt das Widerrufsrecht.
        </p>
        <p className="mt-3 text-sm text-tief/55">
          Warum auf Papier und nicht als Häkchen auf der Website: Bei Verträgen, die außerhalb
          unserer Geschäftsräume geschlossen werden — also bei Ihnen zu Hause —, verlangt § 357a
          Absatz 2 BGB, dass dieses Verlangen auf einem dauerhaften Datenträger übermittelt wird.
          Eine Unterschrift auf Papier erfüllt das, ein Klick im Browser nicht.
        </p>
      </section>
    </Rechtsseite>
  );
}

function Linie() {
  return <div className="mt-1 h-6 border-b border-tief/40" />;
}

/**
 * Steht hier, solange der amtliche Mustertext nicht eingesetzt ist.
 *
 * Bewusst kein selbst formulierter Ersatztext: Für die Widerrufsbelehrung gibt
 * es ein amtliches Muster (Anlage 1 zu Artikel 246a § 1 Absatz 2 Satz 2
 * EGBGB). Wer es unverändert und korrekt ausgefüllt verwendet, genießt die
 * Gesetzlichkeitsfiktion — die Belehrung gilt dann als ordnungsgemäß. Wer
 * umformuliert, verliert diesen Schutz auch dann, wenn der eigene Text
 * inhaltlich stimmt. Ein nacherzählter Mustertext wäre also das Schlechteste
 * von beidem: Er sähe amtlich aus, wäre es aber nicht.
 */
function MusterFehlt() {
  return (
    <div className="border-2 border-signal bg-signal/[0.07] p-5">
      <p className="font-display text-sm font-bold tracking-wide text-tief uppercase">
        Amtlicher Mustertext fehlt noch
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-tief/80">
        Alles auf dieser Seite ist fertig — bis auf den eigentlichen Belehrungstext. Der wird nicht
        selbst geschrieben, sondern wörtlich aus dem Gesetz übernommen: Nur das unveränderte
        amtliche Muster verschafft die Gesetzlichkeitsfiktion. Eine eigene Formulierung, und sei sie
        inhaltlich richtig, verliert diesen Schutz.
      </p>
      <div className="mt-4 text-sm text-tief/75">
        <p className="font-semibold text-tief">So wird er eingesetzt:</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>
            Anlage 1 zu Artikel 246a § 1 Absatz 2 Satz 2 EGBGB öffnen (gesetze-im-internet.de)
          </li>
          <li>Abschnitte „Widerrufsrecht" und „Folgen des Widerrufs" kopieren</li>
          <li>
            Gestaltungshinweise abarbeiten: Dienstleistung statt Warenkauf, Fristbeginn ab
            Vertragsschluss, keine Rücksendekosten, Wertersatzhinweis aufnehmen
          </li>
          <li>
            In <code>config/rechtstexte.ts</code> bei{" "}
            <code>MUSTER_WIDERRUFSBELEHRUNG</code> einsetzen — die Kontaktdaten zieht die Seite
            automatisch aus <code>config/betrieb.ts</code>
          </li>
        </ol>
      </div>
    </div>
  );
}
