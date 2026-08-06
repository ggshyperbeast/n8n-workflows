import type { Metadata } from "next";
import { Kalkulationsbogen } from "@/components/kalkulation/Kalkulationsbogen";

export const metadata: Metadata = {
  title: "Kalkulationsbogen",
  robots: { index: false, follow: false },
};

export default function KalkulationsSeite() {
  return <Kalkulationsbogen />;
}
