"use client";

import { useState } from "react";
import { speichereIstDaten } from "@/app/intern/aktionen";
import { euro } from "@/lib/berechnung";

/**
 * Die Nachpflege nach dem Auftrag. Das ist der eigentliche Zweck von /intern.
 *
 * Ohne diese Felder bleibt die Preisliste für immer bei Marktwerten aus
 * fremden Betrieben. Mit ihnen ergibt sich nach 15 bis 20 Aufträgen der echte
 * Preis je Kubikmeter — und der Deckungsbeitrag zeigt sofort, ob ein Auftrag
 * sich überhaupt gelohnt hat.
 */

type LeadFelder = {
  id: string;
  status: string;
  geschaetztUnten: number;
  geschaetztOben: number;
  angebotspreis: number | null;
  auftragErteilt: boolean | null;
  istVolumenM3: number | null;
  istArbeitsstunden: number | null;
  istEntsorgung: number | null;
  erloesWertanrech: number | null;
  endpreis: number | null;
  notizen: string | null;
  besichtigtAm: string | null;
};

const STATUS = ["neu", "kontaktiert", "besichtigt", "angeboten", "gewonnen", "verloren", "erledigt"];

export function IstDaten({ lead }: { lead: LeadFelder }) {
  const [werte, setWerte] = useState({
    status: lead.status,
    besichtigtAm: lead.besichtigtAm ? lead.besichtigtAm.slice(0, 10) : "",
    angebotspreis: lead.angebotspreis?.toString() ?? "",
    auftragErteilt: lead.auftragErteilt,
    istVolumenM3: lead.istVolumenM3?.toString() ?? "",
    istArbeitsstunden: lead.istArbeitsstunden?.toString() ?? "",
    istEntsorgung: lead.istEntsorgung?.toString() ?? "",
    erloesWertanrech: lead.erloesWertanrech?.toString() ?? "",
    endpreis: lead.endpreis?.toString() ?? "",
    notizen: lead.notizen ?? "",
  });
  const [zustand, setZustand] = useState<"offen" | "laeuft" | "ok" | "fehler">("offen");

  const zahlOderNull = (s: string) => (s.trim() === "" ? null : Number(s.replace(",", ".")));

  const endpreis = zahlOderNull(werte.endpreis);
  const entsorgung = zahlOderNull(werte.istEntsorgung) ?? 0;
  const erloes = zahlOderNull(werte.erloesWertanrech) ?? 0;
  const volumen = zahlOderNull(werte.istVolumenM3);

  // Deckungsbeitrag hier bewusst nur gegen die Entsorgung gerechnet: Der
  // Stundensatz ist betriebsabhängig und steht nicht im Code. Die vollständige
  // Rechnung macht der Kalkulationsbogen mit den eigenen Sätzen.
  const deckung = endpreis !== null ? endpreis - entsorgung + erloes : null;
  const echterPreisProM3 = endpreis !== null && volumen ? endpreis / volumen : null;

  async function speichern() {
    setZustand("laeuft");
    const antwort = await speichereIstDaten(lead.id, {
      status: werte.status,
      besichtigtAm: werte.besichtigtAm || null,
      angebotspreis: zahlOderNull(werte.angebotspreis),
      auftragErteilt: werte.auftragErteilt,
      istVolumenM3: zahlOderNull(werte.istVolumenM3),
      istArbeitsstunden: zahlOderNull(werte.istArbeitsstunden),
      istEntsorgung: zahlOderNull(werte.istEntsorgung),
      erloesWertanrech: zahlOderNull(werte.erloesWertanrech),
      endpreis: zahlOderNull(werte.endpreis),
      notizen: werte.notizen || null,
    });
    setZustand(antwort.ok ? "ok" : "fehler");
  }

  return (
    <div className="border-l-0 text-sm lg:border-l lg:border-linie lg:pl-6">
      <h3 className="font-display font-bold text-tief">Ist-Daten nachpflegen</h3>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="block">
          <Beschriftung>Status</Beschriftung>
          <select
            value={werte.status}
            onChange={(e) => setWerte({ ...werte, status: e.target.value })}
            className={feld}
          >
            {STATUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <Eingabe
          label="Besichtigt am"
          typ="date"
          wert={werte.besichtigtAm}
          onChange={(v) => setWerte({ ...werte, besichtigtAm: v })}
        />
        <Eingabe
          label="Angebotspreis (EUR)"
          wert={werte.angebotspreis}
          onChange={(v) => setWerte({ ...werte, angebotspreis: v })}
        />
        <label className="block">
          <Beschriftung>Auftrag erteilt</Beschriftung>
          <select
            value={werte.auftragErteilt === null ? "" : werte.auftragErteilt ? "ja" : "nein"}
            onChange={(e) =>
              setWerte({
                ...werte,
                auftragErteilt: e.target.value === "" ? null : e.target.value === "ja",
              })
            }
            className={feld}
          >
            <option value="">offen</option>
            <option value="ja">ja</option>
            <option value="nein">nein</option>
          </select>
        </label>

        <Eingabe
          label="Ist-Volumen (m³)"
          wert={werte.istVolumenM3}
          onChange={(v) => setWerte({ ...werte, istVolumenM3: v })}
        />
        <Eingabe
          label="Ist-Personenstunden"
          wert={werte.istArbeitsstunden}
          onChange={(v) => setWerte({ ...werte, istArbeitsstunden: v })}
        />
        <Eingabe
          label="Ist-Entsorgung (EUR)"
          wert={werte.istEntsorgung}
          onChange={(v) => setWerte({ ...werte, istEntsorgung: v })}
        />
        <Eingabe
          label="Erlös Wertanrechnung (EUR)"
          wert={werte.erloesWertanrech}
          onChange={(v) => setWerte({ ...werte, erloesWertanrech: v })}
        />
        <Eingabe
          label="Endpreis (EUR)"
          wert={werte.endpreis}
          onChange={(v) => setWerte({ ...werte, endpreis: v })}
        />
      </div>

      <label className="mt-3 block">
        <Beschriftung>Notizen</Beschriftung>
        <textarea
          value={werte.notizen}
          onChange={(e) => setWerte({ ...werte, notizen: e.target.value })}
          rows={2}
          className={feld}
        />
      </label>

      {(deckung !== null || echterPreisProM3 !== null) && (
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-linie pt-3">
          {echterPreisProM3 !== null && (
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-tief/50 uppercase">
                Echter Preis je m³
              </dt>
              <dd className="ziffern font-bold text-petrol">{euro(echterPreisProM3)}</dd>
            </div>
          )}
          {deckung !== null && (
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-tief/50 uppercase">
                Nach Entsorgung
              </dt>
              <dd className="ziffern font-bold text-tief">{euro(deckung)}</dd>
            </div>
          )}
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-tief/50 uppercase">
              Online geschätzt
            </dt>
            <dd className="ziffern text-tief/60">
              {euro(lead.geschaetztUnten)} – {euro(lead.geschaetztOben)}
            </dd>
          </div>
        </dl>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={speichern}
          disabled={zustand === "laeuft"}
          className="bg-petrol px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {zustand === "laeuft" ? "Speichert …" : "Speichern"}
        </button>
        {zustand === "ok" && <span className="text-sm text-tief/60">Gespeichert.</span>}
        {zustand === "fehler" && (
          <span role="alert" className="text-sm font-semibold text-petrol">
            Speichern fehlgeschlagen.
          </span>
        )}
      </div>
    </div>
  );
}

const feld =
  "mt-0.5 w-full border border-linie bg-white px-2 py-1.5 text-sm text-tief focus:border-petrol focus:outline-none";

function Beschriftung({ children }: { children: React.ReactNode }) {
  return (
    <span className="block text-[11px] font-semibold tracking-wide text-tief/50 uppercase">
      {children}
    </span>
  );
}

function Eingabe({
  label,
  wert,
  onChange,
  typ = "text",
}: {
  label: string;
  wert: string;
  onChange: (v: string) => void;
  typ?: string;
}) {
  return (
    <label className="block">
      <Beschriftung>{label}</Beschriftung>
      <input
        type={typ}
        value={wert}
        inputMode={typ === "text" ? "decimal" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`${feld} ziffern`}
      />
    </label>
  );
}
