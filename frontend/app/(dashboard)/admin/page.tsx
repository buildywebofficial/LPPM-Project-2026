import { Metadata } from "next";
import { AdminDashboardView } from "./admin-dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard Ruang Admin LPPM · LPPM STIKOM PGRI Banyuwangi",
  description:
    "Dashboard operasional administrasi hibah penelitian dan pengabdian masyarakat LPPM STIKOM PGRI Banyuwangi.",
};

function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-24 bg-[#FFF5D6] border border-[#F5D075] rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-28 bg-white border border-[#C9D3DF] rounded-2xl"
          />
        ))}
      </div>
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <>
      <AdminDashboardView />
    </>
  );
}
