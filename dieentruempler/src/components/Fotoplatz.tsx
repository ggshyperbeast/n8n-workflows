/**
 * Platzhalter für ein echtes Foto.
 *
 * Das Briefing schließt Stockfotos ausdrücklich aus, und es gibt noch keine
 * eigenen Aufnahmen. Statt hier irgendein gekauftes Bild einzusetzen oder die
 * Stelle stillschweigend leer zu lassen, steht ein sichtbar markierter Platz —
 * mit der Bildbeschreibung, die dorthin gehört.
 *
 * So sieht der Betrieb auf einen Blick, welche Fotos noch fehlen, und niemand
 * schaltet die Seite versehentlich mit einem leeren Kasten live.
 *
 * Sobald ein Foto vorliegt: Diese Komponente an der Stelle durch
 * next/image ersetzen (mit sinnvollem alt-Text und width/height, sonst
 * verschiebt sich beim Laden das Layout).
 */
export function Fotoplatz({
  beschreibung,
  hinweis,
  verhaeltnis = "4 / 3",
}: {
  beschreibung: string;
  hinweis?: string;
  verhaeltnis?: string;
}) {
  return (
    <figure
      className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-linie bg-white p-8 text-center"
      style={{ aspectRatio: verhaeltnis }}
    >
      <span
        aria-hidden
        className="grid h-10 w-10 grid-cols-2 grid-rows-2 gap-[3px] opacity-40"
      >
        <span className="bg-linie" />
        <span className="bg-linie" />
        <span className="bg-petrol" />
        <span className="bg-linie" />
      </span>
      <figcaption className="max-w-xs">
        <span className="block text-sm font-semibold text-tief/70">{beschreibung}</span>
        {hinweis && <span className="mt-2 block text-xs leading-relaxed text-tief/45">{hinweis}</span>}
      </figcaption>
    </figure>
  );
}
