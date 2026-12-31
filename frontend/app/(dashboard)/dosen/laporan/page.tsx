import type { Metadata } from "next";
import { LaporanKegiatanView } from "./laporan-kegiatan-view";

export const metadata: Metadata = {
  title: "Laporan Kegiatan",
};

export default function LaporanKegiatanPage() {
  return <LaporanKegiatanView />;
}

