import Link from "next/link";
import { getDb } from "@/lib/db";
import { euro } from "@/lib/berechnung";
import { IstDaten } from "@/components/kalkulation/IstDaten";

export const dynamic = "force-dynamic";

/**
 * Die Anfragenliste. Bewusst eine Tabelle und kein Dashboard.
 *
 * Der Zweck ist nicht Auswertung, sondern Nachpflege: Nach jedem Auftrag
 * werden die Ist-Zahlen eingetragen. Aus Schätzung und Ist-Wert zusammen
 * ergibt sich der echte Preis je Kubikmeter — und damit die Preisliste, die
 * es heute noch nicht gibt.
 */
export default async function InternStart() {
  const db = getDb();

  if (!db) {
    return (
      <Kasten titel="Keine Datenbank verbunden">
        <p>
          <code>DATABASE_URL</code> ist nicht gesetzt. Anfragen kommen dann ausschließlich per
          E-Mail an und werden nirgends gespeichert.
        </p>
        <p className="mt-3">
          Das ist als Notlauf gedacht, nicht als Dauerzustand: Ohne gespeicherte Anfragen entstehen
          keine Kalibrierungsdaten, und die Preise bleiben geraten.
        </p>
      </Kasten>
    );
  }

  let leads;
  try {
    leads = await db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  } catch (e) {
    return (
      <Kasten titel="Datenbank nicht erreichbar">
        <p className="font-mono text-xs break-all">{String(e)}</p>
        <p className="mt-3">
          Falls die Tabelle noch nicht existiert: <code>npx prisma migrate deploy</code>.
        </p>
      </Kasten>
    );
  }

  const offen = leads.filter((l) => l.status === "neu").length;
  const mitIst = leads.filter((l) => l.endpreis !== null).length;

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-tief">Anfragen</h1>
          <p className="mt-1 text-sm text-tief/60">
            <span className="ziffern font-semibold">{leads.length}</span> gesamt,{" "}
            <span className="ziffern font-semibold">{offen}</span> unbearbeitet,{" "}
            <span className="ziffern font-semibold">{mitIst}</span> mit Ist-Daten.
          </p>
        </div>
        <Link
          href="/intern/kalkulation"
          className="bg-signal px-4 py-2.5 font-display text-sm font-bold text-tief"
        >
          Kalkulationsbogen öffnen
        </Link>
      </div>

      {/*
        Der Fortschrittsbalken misst das Einzige, was in Phase 1 zählt:
        Wie nah ist der Betrieb an einer eigenen Kalkulation?
      */}
      <div className="mb-8 border-2 border-tief bg-white p-4">
        <p className="text-sm font-semibold text-tief">
          Kalibrierung: <span className="ziffern">{mitIst}</span> von 15 Aufträgen erfasst
        </p>
        <div className="mt-2 h-2 w-full bg-linie">
          <div
            className="h-full bg-petrol"
            style={{ width: `${Math.min(100, (mitIst / 15) * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-tief/55">
          Ab etwa 15 abgeschlossenen Aufträgen mit gepflegten Ist-Daten lässt sich der echte Preis
          je Kubikmeter zurückrechnen. Dann werden die Marktwerte in{" "}
          <code>config/pricing.ts</code> ersetzt und <code>PRICING_VERSION</code> hochgezählt.
        </p>
      </div>

      {leads.length === 0 ? (
        <Kasten titel="Noch keine Anfragen">
          <p>Sobald das Formular zum ersten Mal abgeschickt wurde, steht die Anfrage hier.</p>
        </Kasten>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <details key={lead.id} className="border border-linie bg-white">
              <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                <span className="ziffern text-xs text-tief/45">
                  {new Date(lead.createdAt).toLocaleDateString("de-DE")}
                </span>
                <span className="font-semibold text-tief">{lead.name}</span>
                <span className="ziffern text-sm text-tief/60">{lead.plz}</span>
                <span className="ziffern text-sm font-semibold text-petrol">
                  {euro(lead.geschaetztUnten)} – {euro(lead.geschaetztOben)}
                </span>
                <span
                  className={`ml-auto px-2 py-0.5 text-xs font-semibold ${
                    lead.status === "neu" ? "bg-signal text-tief" : "bg-linie text-tief/70"
                  }`}
                >
                  {lead.status}
                </span>
              </summary>

              <div className="grid gap-6 border-t border-linie px-4 py-5 lg:grid-cols-2">
                <div className="text-sm">
                  <h3 className="font-display font-bold text-tief">Anfrage</h3>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-tief/70">
                    <Dt>Telefon</Dt>
                    <dd className="ziffern">
                      <a href={`tel:${lead.telefon}`} className="underline underline-offset-2">
                        {lead.telefon}
                      </a>
                    </dd>
                    <Dt>E-Mail</Dt>
                    <dd className="break-all">
                      <a href={`mailto:${lead.email}`} className="underline underline-offset-2">
                        {lead.email}
                      </a>
                    </dd>
                    <Dt>Adresse</Dt>
                    <dd>{lead.adresse ?? "—"}</dd>
                    <Dt>Objekt</Dt>
                    <dd>
                      {lead.objektart}, {lead.flaecheM2 ?? "?"} m², {lead.fuellgrad}
                    </dd>
                    <Dt>Zugang</Dt>
                    <dd>
                      Etage {lead.etage}, Aufzug {lead.aufzug ? "ja" : "nein"}, LKW{" "}
                      {lead.zufahrtLkw ? "ja" : "nein"}
                    </dd>
                    <Dt>Besonderes</Dt>
                    <dd>{lead.besonderheiten.join(", ") || "—"}</dd>
                    <Dt>Zeitraum</Dt>
                    <dd>{lead.wunschzeitraum ?? "—"}</dd>
                    <Dt>Preisstand</Dt>
                    <dd className="font-mono text-xs">{lead.pricingVersion}</dd>
                    <Dt>Newsletter</Dt>
                    <dd>
                      {lead.newsletterOptIn
                        ? lead.optInBestaetigtAm
                          ? "bestätigt"
                          : "angefragt, Double-Opt-in fehlt noch"
                        : "nein"}
                    </dd>
                  </dl>

                  {lead.fotoUrls.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-xs font-semibold tracking-wide text-tief/55 uppercase">
                        Fotos
                      </h4>
                      <ul className="mt-1 flex flex-wrap gap-2">
                        {lead.fotoUrls.map((url, i) => (
                          <li key={url}>
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm text-petrol underline underline-offset-2"
                            >
                              Foto {i + 1}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <IstDaten lead={JSON.parse(JSON.stringify(lead))} />
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

function Dt({ children }: { children: React.ReactNode }) {
  return <dt className="font-semibold text-tief/50">{children}</dt>;
}

function Kasten({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div className="border-2 border-tief bg-white p-6">
      <h2 className="font-display text-lg font-bold text-tief">{titel}</h2>
      <div className="mt-2 text-sm leading-relaxed text-tief/70">{children}</div>
    </div>
  );
}
