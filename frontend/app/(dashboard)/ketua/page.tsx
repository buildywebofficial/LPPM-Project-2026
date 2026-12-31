import { Metadata } from "next";
import { KetuaDashboardView } from "./ketua-dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard Eksekutif",
  description:
    "Executive summary pemantauan kinerja penelitian, abdimas, dan serapan anggaran LPPM STIKOM PGRI Banyuwangi.",
};

export default function KetuaDashboardPage() {
  return <KetuaDashboardView />;
}
