import { Metadata } from "next";
import { RiwayatVerifikasiView } from "./riwayat-verifikasi-view";

export const metadata: Metadata = {
  title: "Riwayat Verifikasi Usulan",
  description:
    "Rekapitulasi keputusan verifikasi kesesuaian keilmuan usulan dosen pada LPPM STIKOM PGRI Banyuwangi.",
};

export default function RiwayatVerifikasiPage() {
  return <RiwayatVerifikasiView />;
}
