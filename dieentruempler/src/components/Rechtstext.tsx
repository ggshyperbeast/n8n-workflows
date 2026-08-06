/**
 * Rahmen für die Rechtsseiten.
 *
 * `Anwaltspflicht` markiert Texte, die NICHT vom Entwickler formuliert werden
 * dürfen. Das ist keine Vorsicht, sondern Haftung: Eine fehlerhafte
 * Widerrufsbelehrung führt dazu, dass die Widerrufsfrist nicht zu laufen
 * beginnt — der Kunde kann dann auch nach vollständig erbrachter Räumung noch
 * widerrufen und die Zahlung verweigern.
 *
 * Die Markierung ist absichtlich laut. Sie soll auffallen, bevor die Seite
 * online geht, nicht danach.
 */
export function Rechtsseite({
  titel,
  children,
}: {
  titel: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-2xl px-5 py-20">
      <h1 className="font-display text-3xl text-tief sm:text-4xl">{titel}</h1>
      <div className="mt-10 space-y-5 leading-relaxed text-tief/80 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:text-tief [&_p]:text-[15px]">
        {children}
      </div>
    </article>
  );
}

export function Anwaltspflicht({
  was,
  inhalt,
}: {
  was: string;
  inhalt: string[];
}) {
  return (
    <div className="border-2 border-signal bg-signal/[0.07] p-5">
      <p className="font-display text-sm font-bold tracking-wide text-tief uppercase">
        TODO: anwaltlich prüfen — hier fehlt der verbindliche Text
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-tief/75">
        Der Wortlaut der {was} gehört zu einem Anwalt für IT- und Vertragsrecht. Diese Seite ist
        vollständig aufgebaut und verlinkt, der Text selbst ist bewusst nicht vom Entwickler
        geschrieben. Solange dieser Kasten hier steht, darf die Seite nicht live gehen.
      </p>
      <p className="mt-4 text-sm font-semibold text-tief">Was der Text abdecken muss:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-tief/70">
        {inhalt.map((punkt) => (
          <li key={punkt}>{punkt}</li>
        ))}
      </ul>
    </div>
  );
}
