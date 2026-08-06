"use client";

import { useEffect, useRef, useState } from "react";
import { BETRIEB, telefonAnzeige } from "@config/betrieb";
import { euro, type Berechnung } from "@/lib/berechnung";

/**
 * Das Ergebnis. Hier gilt jedes Wort.
 *
 * Nach § 650 BGB ist ein Kostenvoranschlag grundsätzlich unverbindlich, eine
 * wesentliche Überschreitung gibt dem Besteller aber ein Kündigungsrecht und
 * muss unverzüglich angezeigt werden. Daraus folgt für diese Seite:
 *
 *   - immer „unverbindliche Kostenschätzung"
 *   - niemals „Angebot", „Festpreis" oder „Kostenvoranschlag"
 *   - immer eine Spanne, nie eine einzelne Zahl
 *   - der Hinweis steht direkt beim Ergebnis, nicht im Kleingedruckten
 *
 * Wer diese Formulierungen ändert, ändert die Rechtslage mit. Nicht ohne
 * anwaltliche Prüfung anfassen.
 */
export function Ergebnis({
  berechnung,
  sendeStatus,
}: {
  berechnung: Berechnung;
  sendeStatus: "offen" | "ok" | "fehler";
}) {
  const telefon = telefonAnzeige();
  const anker = useRef<HTMLDivElement>(null);
  const ueberschrift = useRef<HTMLParagraphElement>(null);

  /*
    Ohne das hier bleibt der Bildschirm beim Absenden stehen, wo er gerade war.
    Auf dem Handy hatte der Nutzer den Rechner nach oben gescrollt — das
    Ergebnis erscheint dann außerhalb des sichtbaren Bereichs, und die Zahl,
    auf die er zwei Minuten hingearbeitet hat, sieht er schlicht nicht.
    Aufgefallen ist das erst im echten Browser, nicht im Code.

    Der Fokus wandert mit, sonst bekommen Screenreader den Wechsel nicht mit.
  */
  useEffect(() => {
    const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    anker.current?.scrollIntoView({
      behavior: reduziert ? "auto" : "smooth",
      block: "start",
    });
    ueberschrift.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={anker} className="scroll-mt-20 border-2 border-tief bg-white">
      <div className="auf-dunkel bg-petrol px-5 py-8 text-white sm:px-8 sm:py-10">
        <p
          ref={ueberschrift}
          tabIndex={-1}
          className="text-sm font-semibold tracking-wide text-white/75 uppercase outline-none"
        >
          Ihre unverbindliche Kostenschätzung
        </p>

        <p className="ziffern mt-3 font-display text-[clamp(2rem,7vw,3.25rem)] leading-none font-bold">
          <Hochzaehler bis={berechnung.unten} />
          <span className="px-2 text-white/55">bis</span>
          <Hochzaehler bis={berechnung.oben} />
        </p>

        <p className="mt-5 max-w-prose text-sm leading-relaxed text-white/85">
          Diese Schätzung beruht auf Ihren Angaben. Den verbindlichen Festpreis nennen wir Ihnen
          nach einer kostenlosen Besichtigung, in der Regel innerhalb von 48 Stunden.
        </p>
      </div>

      <div className="px-5 py-7 sm:px-8">
        {berechnung.besichtigungPflicht && (
          <p className="mb-6 border-l-4 border-signal bg-signal/10 px-4 py-3 text-sm leading-relaxed text-tief">
            Sie haben etwas angegeben, das wir uns ansehen müssen — zum Beispiel einen Öltank oder
            ein Klavier. Solche Positionen lassen sich seriös erst vor Ort bepreisen. Die Spanne
            oben kann sich dadurch noch verschieben.
          </p>
        )}

        {/*
          Genau eine Handlungsaufforderung. Drei konkurrierende Buttons an
          dieser Stelle kosten Abschlüsse — der Nutzer hat gerade eine Zahl
          bekommen und weiß, was er als Nächstes wissen will.
        */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {telefon ? (
            <a
              href={`tel:${BETRIEB.telefonLink}`}
              className="inline-flex items-center justify-center bg-signal px-7 py-4 font-display text-base font-bold text-tief transition-transform active:translate-y-px hover:bg-signal/90"
            >
              Besichtigungstermin vereinbaren
            </a>
          ) : (
            <span className="inline-flex items-center justify-center border-2 border-dashed border-linie px-7 py-4 text-sm text-tief/55">
              Telefonnummer eintragen in config/betrieb.ts
            </span>
          )}
          <p className="text-sm text-tief/60">
            Kostenlos und unverbindlich. Wir melden uns auch von uns aus.
          </p>
        </div>

        <Sendestatus status={sendeStatus} />

        <details className="mt-7 border-t border-linie pt-5">
          <summary className="cursor-pointer text-sm font-semibold text-tief">
            Wie kommt diese Spanne zustande?
          </summary>
          <div className="mt-3 space-y-1.5 text-sm text-tief/70">
            <p>
              Wir rechnen mit rund{" "}
              <span className="ziffern font-semibold">{berechnung.volumenM3.toLocaleString("de-DE")} m³</span>{" "}
              Räumgut, das aus Fläche und Füllgrad geschätzt wird. Dazu kommen Zuschläge für Etage,
              Zufahrt und Besonderheiten.
            </p>
            {berechnung.mindestauftragGreift && (
              <p>
                Für sehr kleine Aufträge gilt ein Mindestbetrag, der Anfahrt und Grundaufwand deckt.
              </p>
            )}
            <p className="text-tief/50">
              Die Spanne ist bewusst breit. Was in geschlossenen Schränken steht und wie schwer das
              Räumgut tatsächlich ist, sieht man erst vor Ort.
            </p>
          </div>
        </details>
      </div>
    </div>
  );
}

function Sendestatus({ status }: { status: "offen" | "ok" | "fehler" }) {
  if (status === "offen") {
    return <p className="mt-5 text-sm text-tief/45">Ihre Anfrage wird übermittelt …</p>;
  }
  if (status === "ok") {
    return (
      <p className="mt-5 text-sm text-tief/60">
        Ihre Anfrage ist bei uns eingegangen. Eine Kopie dieser Schätzung haben wir Ihnen per
        E-Mail geschickt.
      </p>
    );
  }
  return (
    <p role="alert" className="mt-5 border-l-4 border-petrol bg-petrol/5 px-4 py-3 text-sm text-tief">
      Die Übermittlung hat leider nicht geklappt. Ihre Schätzung oben stimmt trotzdem — bitte rufen
      Sie uns kurz an, dann nehmen wir die Anfrage direkt auf.
    </p>
  );
}

/**
 * Die zweite und letzte Bewegung der Seite. Die Zahl ist das Produkt, deshalb
 * bekommt sie den einen Moment Aufmerksamkeit.
 *
 * Bei prefers-reduced-motion steht der Endwert sofort. Screenreader lesen
 * ohnehin nur den Endwert, weil der Zwischenstand aria-hidden ist.
 */
function Hochzaehler({ bis }: { bis: number }) {
  const reduziert =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [wert, setWert] = useState(reduziert ? bis : 0);
  const rahmen = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (reduziert) {
      setWert(bis);
      return;
    }
    const dauer = 900;
    const start = performance.now();

    const tick = (jetzt: number) => {
      const t = Math.min(1, (jetzt - start) / dauer);
      // Ease-out: schnell anlaufen, weich ankommen.
      const eased = 1 - Math.pow(1 - t, 3);
      setWert(Math.round((bis * eased) / 10) * 10);
      if (t < 1) rahmen.current = requestAnimationFrame(tick);
      else setWert(bis);
    };

    rahmen.current = requestAnimationFrame(tick);
    return () => {
      if (rahmen.current) cancelAnimationFrame(rahmen.current);
    };
  }, [bis, reduziert]);

  return (
    <>
      <span aria-hidden>{euro(wert)}</span>
      <span className="sr-only">{euro(bis)}</span>
    </>
  );
}
