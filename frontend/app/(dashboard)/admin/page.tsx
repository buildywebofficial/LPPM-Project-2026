import { Metadata } from "next";
import { AdminDashboardView } from "./admin-dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard Ruang Admin LPPM",
  description:
    "Dashboard operasional administrasi hibah penelitian dan pengabdian masyarakat LPPM STIKOM PGRI Banyuwangi.",
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
