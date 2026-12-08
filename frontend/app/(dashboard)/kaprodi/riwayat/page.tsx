import { Metadata } from "next";
import { RiwayatVerifikasiView } from "./riwayat-verifikasi-view";

export const metadata: Metadata = {
  title: "Riwayat Verifikasi Usulan · Ruang Kaprodi LPPM",
  description:
    "Rekapitulasi keputusan verifikasi kesesuaian keilmuan usulan dosen Teknik Informatika pada LPPM STIKOM PGRI Banyuwangi.",
};

export default function RiwayatVerifikasiPage() {
  return <RiwayatVerifikasiView />;
}
