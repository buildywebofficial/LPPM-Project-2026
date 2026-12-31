import { Metadata } from "next";
import { AdminLogView } from "./admin-log-view";

export const metadata: Metadata = {
  title: "Log Aktivitas & Audit Trail",
  description:
    "Catatan riwayat digital transaksi sistem, verifikasi berkas, alokasi reviewer, dan aktivitas SSO.",
};

export default function AdminLogPage() {
  return <AdminLogView />;
}

