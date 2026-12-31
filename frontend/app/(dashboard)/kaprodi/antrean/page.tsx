import type { Metadata } from "next";
import { AntreanVerifikasiView } from "./antrean-verifikasi-view";

export const metadata: Metadata = {
  title: "Antrean Verifikasi Keilmuan",
};

export default function AntreanVerifikasiPage() {
  return <AntreanVerifikasiView />;
}

