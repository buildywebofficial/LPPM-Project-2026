import { Metadata } from "next";
import { AdminLogView } from "./admin-log-view";

export const metadata: Metadata = {
  title: "Log Aktivitas & Audit Trail · Ruang Admin LPPM",
  description:
    "Catatan riwayat digital transaksi sistem, verifikasi berkas, alokasi reviewer, dan aktivitas SSO.",
};

function AdminLogSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1240px] mx-auto w-full">
      <div className="h-8 w-64 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-white border border-[#C9D3DF] rounded-xl" />
        ))}
      </div>
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function AdminLogPage() {
  return (
    <>
      <AdminLogView />
    </>
  );
}

