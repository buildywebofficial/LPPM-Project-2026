import type { Metadata } from "next";
import { KaprodiDashboardView } from "./kaprodi-dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard Ruang Kaprodi",
};

export default function KaprodiDashboardPage() {
  return <KaprodiDashboardView />;
}
