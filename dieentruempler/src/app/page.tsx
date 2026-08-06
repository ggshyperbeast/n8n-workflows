import { BETRIEB, TODO, telefonAnzeige } from "@config/betrieb";
import { Rechner } from "@/components/Rechner";
import { Fotoplatz } from "@/components/Fotoplatz";

/*
  DIE SEITENSTRUKTUR IST DAS GESTALTERISCHE ARGUMENT.

  Oben: dicht. Der Rechner ist ein enges Raster, daneben stehen kurze,
  eng gesetzte Zeilen. Nach unten wird es Abschnitt für Abschnitt leerer —
  mehr Abstand, weniger Elemente, größere Flächen — bis der Kontaktbereich
  fast nur noch aus Leerraum und einer Telefonnummer besteht.

  Das ist die Bewegung, die der Betrieb verkauft: aus vollgestellt wird leer.
  Sie kostet kein JavaScript und keine Scroll-Bibliothek, funktioniert auf
  einem alten Handy und ist auch dann noch da, wenn Animationen abgeschaltet
  sind. Deshalb ist sie das eine Risiko, das diese Seite eingeht.
*/

export default function Startseite() {
  const telefon = telefonAnzeige();

  return (
    <>
      {/* ---------- DICHT: Rechner auf dem ersten Bildschirm ---------- */}
      <section className="border-b border-linie" style={{ paddingBlock: "var(--raum-1)" }}>
        {/*
          Auf dem Handy steht der Rechner direkt unter der Überschrift, die
          Vertrauenspunkte kommen darunter. Sonst schiebt die Liste den
          Einstieg unter die Falz — und der Rechner soll auf dem ersten
          Bildschirm beginnen, nicht danach.

          `contents` löst den Wrapper auf dem Handy auf, sodass die drei Blöcke
          direkte Flex-Kinder werden und `order` greift. Ab lg ist es wieder
          ein normales zweispaltiges Raster.
        */}
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-14">
          <div className="contents lg:block lg:pt-6">
            <div className="order-1">
              <h1 className="font-display text-[clamp(2rem,5.2vw,3.4rem)] leading-[1.04] font-bold text-tief">
                Was kostet es, das hier
                <br />
                leer zu machen?
              </h1>

              <p className="mt-5 max-w-md text-lg leading-relaxed text-tief/70">
                Sieben kurze Fragen, zwei Minuten, und Sie haben eine Kostenspanne. Ohne Anruf, ohne
                Wartezeit, ohne dass jemand zurückruft, den Sie nicht bestellt haben.
              </p>
            </div>

            {/* Dicht gesetzt: kurze Zeilen, enger Zeilenabstand, viele Einheiten. */}
            <ul className="order-3 grid max-w-md grid-cols-1 gap-x-6 gap-y-2.5 text-[15px] sm:grid-cols-2 lg:mt-8">
              {[
                "Kostenlose Besichtigung",
                "Festpreis erst danach, schriftlich",
                "Entsorgungsnachweis auf Wunsch",
                "Besenrein übergeben",
                "Raum Freiburg",
                "Zimmermann im Betrieb",
              ].map((punkt) => (
                <li key={punkt} className="flex items-start gap-2 text-tief/80">
                  <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-petrol" />
                  {punkt}
                </li>
              ))}
            </ul>
          </div>

          <div id="rechner" className="order-2 lg:sticky lg:top-20">
            <Rechner />
          </div>
        </div>
      </section>

      {/* ---------- Leistungen ---------- */}
      <section
        className="border-b border-linie"
        style={{ paddingBlock: "var(--raum-2)" }}
        aria-labelledby="leistungen"
      >
        <div className="mx-auto max-w-6xl px-5">
          <h2 id="leistungen" className="font-display text-3xl text-tief sm:text-4xl">
            Was wir machen
          </h2>
          <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                titel: "Haushaltsauflösung",
                text: "Komplette Wohnung oder ganzes Haus, besenrein übergeben. Auf Wunsch mit Übergabe an den Vermieter.",
              },
              {
                titel: "Entrümpelung",
                text: "Keller, Dachboden, Garage, Speicher. Auch dann, wenn seit dreißig Jahren niemand mehr aufgeräumt hat.",
              },
              {
                titel: "Messie-Wohnungen",
                text: "Diskret, ohne Kommentar, ohne dass die Nachbarschaft mitbekommt, was wir tragen.",
              },
              {
                titel: "Rückbau und Demontage",
                text: "Einbauküchen, Böden, Trennwände, Einbauten. Hier zahlt sich die Zimmermannsausbildung aus: Wir sehen, was tragend ist und was raus kann.",
              },
              {
                titel: "Gewerbe und Nachlass",
                text: "Büros, Lager, Werkstätten. Nach Absprache auch am Wochenende.",
              },
              {
                titel: "Ordnungsgemäße Entsorgung",
                text: "Getrennt nach Fraktionen, über zugelassene Betriebe. Den Entsorgungsnachweis bekommen Sie auf Wunsch schriftlich.",
              },
            ].map((l) => (
              <div key={l.titel}>
                <h3 className="font-display text-lg font-bold text-tief">{l.titel}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-tief/65">{l.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Ablauf, drei Schritte ---------- */}
      <section
        className="border-b border-linie"
        style={{ paddingBlock: "var(--raum-3)" }}
        aria-labelledby="ablauf"
      >
        <div className="mx-auto max-w-6xl px-5">
          <h2 id="ablauf" className="font-display text-3xl text-tief sm:text-4xl">
            Wie es abläuft
          </h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {[
              {
                titel: "Schätzung online",
                text: "Sieben Fragen beantworten. Sie sehen sofort eine Kostenspanne und bekommen sie zusätzlich per E-Mail.",
              },
              {
                titel: "Besichtigung",
                text: "Wir kommen vorbei, sehen uns alles an und nennen Ihnen einen verbindlichen Festpreis — schriftlich, in der Regel innerhalb von 48 Stunden.",
              },
              {
                titel: "Räumung",
                text: "Zum vereinbarten Termin. Am Ende ist der Raum leer und besenrein. Der Preis bleibt der, der im Angebot steht.",
              },
            ].map((s, i) => (
              <li key={s.titel}>
                <span className="ziffern font-display text-5xl leading-none font-bold text-linie">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-tief">{s.titel}</h3>
                <p className="mt-2 leading-relaxed text-tief/65">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Wer wir sind: mehr Luft, weniger Elemente ---------- */}
      <section
        className="border-b border-linie"
        style={{ paddingBlock: "var(--raum-4)" }}
        aria-labelledby="wer"
      >
        <div className="mx-auto grid max-w-5xl gap-12 px-5 md:grid-cols-2 md:items-center md:gap-16">
          <Fotoplatz
            beschreibung="Echtes Foto: die beiden Gesellschafter vor dem Fahrzeug"
            hinweis="Kein Stockfoto. In dieser Branche zerstört ein gekauftes Lächeln das Vertrauen sofort — lieber ein Handyfoto vom eigenen Transporter als ein perfektes Bild von fremden Leuten."
            verhaeltnis="4 / 3"
          />
          <div>
            <h2 id="wer" className="font-display text-3xl text-tief sm:text-4xl">
              Zwei Leute, ein Fahrzeug, kein Callcenter
            </h2>
            <p className="mt-6 leading-relaxed text-tief/70">
              Sie sprechen mit denselben Personen, die später in Ihrer Wohnung stehen. Keine
              Vermittlung, keine wechselnden Subunternehmer.
            </p>
            <p className="mt-4 leading-relaxed text-tief/70">
              Einer von uns ist gelernter Zimmermann. Das merken Sie beim Rückbau: Wenn eine Wand
              raus soll oder eine Decke abgehängt ist, schätzen wir vor Ort ein, was das für die
              Bausubstanz bedeutet — statt es auszuprobieren.
            </p>
            {BETRIEB.einzugsgebiet.radiusKm !== null && (
              <p className="mt-4 leading-relaxed text-tief/70">
                Wir arbeiten im Umkreis von {BETRIEB.einzugsgebiet.radiusKm} km um{" "}
                {BETRIEB.einzugsgebiet.zentrum}.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ---------- LEER: Kontakt. Fast nur noch Fläche. ---------- */}
      <section style={{ paddingBlock: "var(--raum-5)" }} aria-labelledby="kontakt">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <h2 id="kontakt" className="font-display text-[clamp(1.9rem,4.5vw,3rem)] text-tief">
            Lieber direkt sprechen?
          </h2>

          {telefon ? (
            <a
              href={`tel:${BETRIEB.telefonLink}`}
              className="ziffern mt-10 inline-block font-display text-[clamp(1.75rem,5.5vw,3rem)] leading-none font-bold text-petrol underline decoration-linie decoration-4 underline-offset-8 transition-colors hover:decoration-signal"
            >
              {telefon}
            </a>
          ) : (
            <p className="mt-10 border-2 border-dashed border-linie px-6 py-8 text-sm text-tief/50">
              Telefonnummer in <code>config/betrieb.ts</code> eintragen.
            </p>
          )}

          {BETRIEB.erreichbarkeit !== TODO && (
            <p className="mt-8 text-tief/55">{BETRIEB.erreichbarkeit}</p>
          )}
        </div>
      </section>
    </>
  );
}
