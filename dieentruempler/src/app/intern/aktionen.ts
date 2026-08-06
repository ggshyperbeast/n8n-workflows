"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { istAngemeldet } from "@/lib/intern-auth";

/**
 * Server Actions sind öffentlich erreichbare Endpunkte. Dass die Schaltfläche
 * nur hinter dem Login sichtbar ist, schützt gar nichts — die Anmeldung muss
 * hier erneut geprüft werden.
 */
const istDatenSchema = z.object({
  status: z.string().max(40),
  besichtigtAm: z.string().nullable(),
  angebotspreis: z.number().nullable(),
  auftragErteilt: z.boolean().nullable(),
  istVolumenM3: z.number().nullable(),
  istArbeitsstunden: z.number().nullable(),
  istEntsorgung: z.number().nullable(),
  erloesWertanrech: z.number().nullable(),
  endpreis: z.number().nullable(),
  notizen: z.string().max(4000).nullable(),
});

export async function speichereIstDaten(
  leadId: string,
  daten: z.infer<typeof istDatenSchema>,
): Promise<{ ok: boolean }> {
  if (!(await istAngemeldet())) return { ok: false };

  const geprueft = istDatenSchema.safeParse(daten);
  if (!geprueft.success) return { ok: false };

  const db = getDb();
  if (!db) return { ok: false };

  const w = geprueft.data;

  try {
    await db.lead.update({
      where: { id: leadId },
      data: {
        status: w.status,
        besichtigtAm: w.besichtigtAm ? new Date(w.besichtigtAm) : null,
        angebotspreis: w.angebotspreis === null ? null : Math.round(w.angebotspreis),
        auftragErteilt: w.auftragErteilt,
        istVolumenM3: w.istVolumenM3,
        istArbeitsstunden: w.istArbeitsstunden,
        istEntsorgung: w.istEntsorgung === null ? null : Math.round(w.istEntsorgung),
        erloesWertanrech: w.erloesWertanrech === null ? null : Math.round(w.erloesWertanrech),
        endpreis: w.endpreis === null ? null : Math.round(w.endpreis),
        notizen: w.notizen,
      },
    });
    revalidatePath("/intern");
    return { ok: true };
  } catch (e) {
    console.error("[intern] Speichern der Ist-Daten fehlgeschlagen:", e);
    return { ok: false };
  }
}
