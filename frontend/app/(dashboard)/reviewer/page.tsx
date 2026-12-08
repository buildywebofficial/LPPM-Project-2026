import { Metadata } from "next";
import { ReviewerDashboardView } from "./reviewer-dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard Ruang Reviewer · LPPM STIKOM PGRI Banyuwangi",
  description:
    "Dashboard penugasan telaah dan evaluasi substantif proposal hibah penelitian dan pengabdian masyarakat LPPM STIKOM PGRI Banyuwangi.",
};

export default function ReviewerDashboardPage() {
  return <ReviewerDashboardView />;
}
