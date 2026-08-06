import Link from "next/link";
import { BETRIEB, telefonAnzeige } from "@config/betrieb";

/**
 * Die Telefonnummer steht dauerhaft im Kopf und ist auf dem Handy ein
 * klickbarer Anruf-Link. Ein Teil der Zielgruppe füllt kein Formular aus,
 * sondern will jemanden sprechen — dieser Weg darf nie weiter weg sein als
 * ein Fingertipp.
 *
 * Solange keine echte Nummer hinterlegt ist, wird hier bewusst nichts
 * angezeigt. Eine Platzhalter-Telefonnummer wäre schlimmer als gar keine.
 */
export function Kopfzeile() {
  const telefon = telefonAnzeige();

  return (
    <header className="sticky top-0 z-40 border-b border-linie bg-flaeche/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${BETRIEB.name} — zur Startseite`}>
          <Wortmarke />
        </Link>

        {telefon ? (
          <a
            href={`tel:${BETRIEB.telefonLink}`}
            className="ziffern rounded-sm px-3 py-2 text-[15px] font-semibold text-petrol underline decoration-linie decoration-2 underline-offset-4 transition-colors hover:decoration-petrol sm:text-base"
          >
            <span className="sr-only">Anrufen: </span>
            {telefon}
          </a>
        ) : (
          <span className="text-sm text-tief/50">Telefonnummer folgt</span>
        )}
      </div>
    </header>
  );
}

/**
 * Wortmarke statt Bilddatei: Der Betrieb hat noch kein Logo, und ein
 * erfundenes Logo wäre eine Behauptung über eine Marke, die es nicht gibt.
 * Das Quadrat links leert sich von unten nach oben — dasselbe Prinzip wie
 * die Seitenstruktur, in klein.
 */
function Wortmarke() {
  return (
    <>
      <span aria-hidden className="grid h-7 w-7 shrink-0 grid-cols-2 grid-rows-2 gap-[2px]">
        <span className="bg-linie" />
        <span className="bg-linie" />
        <span className="bg-petrol" />
        <span className="bg-petrol" />
      </span>
      <span className="font-display text-[17px] font-bold tracking-tight text-tief sm:text-lg">
        Die Entrümpler
      </span>
    </>
  );
}
