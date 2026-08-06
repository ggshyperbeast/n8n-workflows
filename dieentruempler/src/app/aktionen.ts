"use server";

import { headers } from "next/headers";
import { anfrageSchema, FOTO_LIMITS, type Anfrage } from "@/lib/schema";
import { berechneSpanne } from "@/lib/berechnung";
import { getDb } from "@/lib/db";
import { sendeBenachrichtigung, sendeSchaetzungAnKunden } from "@/lib/mail";

export type AntwortAnfrage = { ok: true; leadId: string | null } | { ok: false; fehler: string };

/**
 * Nimmt die Anfrage entgegen.
 *
 * Was aus dem Browser kommt, wird hier vollständig neu validiert. Die
 * Prüfung im Client ist Bedienkomfort, diese hier ist die eigentliche
 * Kontrolle — ein FormData-Post lässt sich von Hand bauen.
 *
 * Reihenfolge ist Absicht: erst Benachrichtigung an den Betrieb, dann alles
 * andere. Wenn Datenbank oder Kundenmail ausfallen, ist der Lead trotzdem
 * bei jemandem angekommen.
 */
export async function sendeAnfrage(daten: FormData): Promise<AntwortAnfrage> {
  const roh = {
    objektart: String(daten.get("objektart") ?? ""),
    flaecheM2: Number(daten.get("flaecheM2") ?? 0),
    zimmerzahl: daten.get("zimmerzahl") ? Number(daten.get("zimmerzahl")) : null,
    fuellgrad: String(daten.get("fuellgrad") ?? ""),
    etage: Number(daten.get("etage") ?? 0),
    aufzug: daten.get("aufzug") === "true",
    zufahrtLkw: daten.get("zufahrtLkw") === "true",
    besonderheiten: String(daten.get("besonderheiten") ?? "")
      .split(",")
      .filter(Boolean),
    name: String(daten.get("name") ?? ""),
    telefon: String(daten.get("telefon") ?? ""),
    email: String(daten.get("email") ?? ""),
    plz: String(daten.get("plz") ?? ""),
    adresse: String(daten.get("adresse") ?? ""),
    wunschzeitraum: String(daten.get("wunschzeitraum") ?? ""),
    datenschutzGelesen: daten.get("datenschutzGelesen") === "true",
    newsletterOptIn: daten.get("newsletterOptIn") === "true",
  };

  const geprueft = anfrageSchema.safeParse(roh);
  if (!geprueft.success) {
    console.warn("[anfrage] Validierung fehlgeschlagen:", geprueft.error.issues);
    return { ok: false, fehler: "Die Angaben sind unvollständig." };
  }

  const anfrage: Anfrage = geprueft.data;
  const berechnung = berechneSpanne({
    objektart: anfrage.objektart,
    flaecheM2: anfrage.flaecheM2,
    fuellgrad: anfrage.fuellgrad,
    etage: anfrage.etage,
    aufzug: anfrage.aufzug,
    zufahrtLkw: anfrage.zufahrtLkw,
    besonderheiten: anfrage.besonderheiten,
  });

  const fotos = daten
    .getAll("fotos")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, FOTO_LIMITS.maxAnzahl)
    .filter(
      (f) => f.size <= FOTO_LIMITS.maxBytes && FOTO_LIMITS.erlaubteTypen.includes(f.type as never),
    );

  const fotoUrls = await legeFotosAb(fotos);

  // Erst der Lead an die Gesellschafter — das ist der Teil, der Geld bedeutet.
  await sendeBenachrichtigung(anfrage, berechnung, fotoUrls, null);

  let leadId: string | null = null;
  const db = getDb();
  if (db) {
    try {
      const ip = await besucherIp();
      const lead = await db.lead.create({
        data: {
          objektart: anfrage.objektart,
          flaecheM2: anfrage.flaecheM2,
          zimmerzahl: anfrage.zimmerzahl ?? null,
          fuellgrad: anfrage.fuellgrad,
          etage: anfrage.etage,
          aufzug: anfrage.aufzug,
          zufahrtLkw: anfrage.zufahrtLkw,
          besonderheiten: anfrage.besonderheiten,
          wunschzeitraum: anfrage.wunschzeitraum || null,
          name: anfrage.name,
          telefon: anfrage.telefon,
          email: anfrage.email,
          plz: anfrage.plz,
          adresse: anfrage.adresse || null,
          geschaetztUnten: berechnung.unten,
          geschaetztOben: berechnung.oben,
          pricingVersion: berechnung.pricingVersion,
          fotoUrls,
          newsletterOptIn: anfrage.newsletterOptIn,
          // IP nur speichern, wenn tatsächlich eingewilligt wurde — sie dient
          // ausschließlich dem Nachweis dieser Einwilligung. Ohne Einwilligung
          // gibt es keinen Zweck und damit keine Rechtsgrundlage.
          optInIp: anfrage.newsletterOptIn ? ip : null,
        },
      });
      leadId = lead.id;
    } catch (e) {
      console.error("[anfrage] Speichern fehlgeschlagen — Lead existiert nur als Mail:", e);
    }
  }

  await sendeSchaetzungAnKunden(anfrage, berechnung);

  return { ok: true, leadId };
}

async function besucherIp(): Promise<string | null> {
  try {
    const h = await headers();
    const weiterleitung = h.get("x-forwarded-for");
    return weiterleitung ? weiterleitung.split(",")[0].trim() : null;
  } catch {
    return null;
  }
}

/**
 * Fotoablage im Objektspeicher. Bilder gehören nicht in die Datenbank.
 *
 * Ohne konfigurierten Speicher werden die Fotos verworfen statt die Anfrage
 * scheitern zu lassen — die Anfrage selbst ist wertvoller als die Bilder.
 * Der Betrieb erfährt in der Benachrichtigungsmail, dass keine Bilder da sind.
 */
async function legeFotosAb(fotos: File[]): Promise<string[]> {
  if (fotos.length === 0) return [];

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.warn(
      `[fotos] BLOB_READ_WRITE_TOKEN fehlt — ${fotos.length} Foto(s) werden verworfen. ` +
        "Vercel Blob einrichten, sonst fehlt später das Material für die Kalibrierung.",
    );
    return [];
  }

  try {
    // Dynamischer Import: Das Paket wird nur gebraucht, wenn tatsächlich
    // Fotos abgelegt werden, und darf sonst nicht im Bundle landen.
    const { put } = await import("@vercel/blob");
    const urls: string[] = [];
    for (const foto of fotos) {
      const endung = foto.name.split(".").pop() ?? "jpg";
      const { url } = await put(`anfragen/${crypto.randomUUID()}.${endung}`, foto, {
        access: "public",
        addRandomSuffix: false,
      });
      urls.push(url);
    }
    return urls;
  } catch (e) {
    console.error("[fotos] Upload fehlgeschlagen:", e);
    return [];
  }
}
