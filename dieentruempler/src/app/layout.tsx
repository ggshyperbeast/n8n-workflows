import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import Link from "next/link";
import { BETRIEB } from "@config/betrieb";
import { Kopfzeile } from "@/components/Kopfzeile";
import { Fusszeile } from "@/components/Fusszeile";
import "./globals.css";

/*
  Schriften werden zur Bauzeit heruntergeladen und vom eigenen Server
  ausgeliefert. Es geht KEINE Nutzer-IP an Google — das ist der Unterschied
  zwischen next/font/google und einem <link> auf fonts.googleapis.com, und
  genau der Grund, warum hier die erste Variante steht.

  Archivo als Grotesk mit Charakter für Überschriften und Zahlen, Inter als
  ruhige Fließtextschrift. Beide bringen Tabellenziffern mit — die Zahl ist
  auf dieser Seite das Produkt.
*/
const display = Archivo({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--schrift-display",
  display: "swap",
});

const text = Inter({
  subsets: ["latin"],
  variable: "--schrift-text",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BETRIEB.domain),
  title: {
    default: "Entrümpelung Freiburg — Kostenschätzung in zwei Minuten | Die Entrümpler",
    template: "%s | Die Entrümpler",
  },
  description:
    "Entrümpelung und Haushaltsauflösung im Raum Freiburg. Unverbindliche Kostenschätzung online in zwei Minuten, verbindlicher Festpreis nach kostenloser Besichtigung.",
  // Canonical zeigt immer auf die primäre ASCII-Domain, auch wenn der Besucher
  // über die Umlaut-Domain gekommen ist.
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: BETRIEB.name,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#14505e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${display.variable} ${text.variable}`}>
      <body className="antialiased">
        <Link href="#inhalt" className="skip-link">
          Direkt zum Inhalt
        </Link>
        <Kopfzeile />
        <main id="inhalt">{children}</main>
        <Fusszeile />
      </body>
    </html>
  );
}
