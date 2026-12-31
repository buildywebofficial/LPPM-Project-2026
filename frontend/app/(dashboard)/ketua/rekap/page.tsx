import { Metadata } from "next";
import { KetuaRekapView } from "./ketua-rekap-view";

export const metadata: Metadata = {
  title: "Rekapitulasi Usulan",
  description:
    "Rekapitulasi capaian usulan penelitian, abdimas, dan matriks komparasi program studi STIKOM PGRI Banyuwangi.",
};

export default function KetuaRekapPage() {
  return <KetuaRekapView />;
}

