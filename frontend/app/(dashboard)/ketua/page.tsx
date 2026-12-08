import { Metadata } from "next";
import { KetuaDashboardView } from "./ketua-dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard Eksekutif · Ruang Ketua LPPM",
  description:
    "Executive summary pemantauan kinerja penelitian, abdimas, dan serapan anggaran LPPM STIKOM PGRI Banyuwangi.",
};

function KetuaDashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1240px] mx-auto w-full">
      <div className="h-16 bg-[#EAF5EF] border border-[#9AD4BA] rounded-xl" />
      <div className="h-32 bg-[#043975] rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-24 bg-white border border-[#C9D3DF] rounded-xl" />
        ))}
      </div>
      <div className="h-28 bg-[#032B59] rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
        <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
      </div>
      <div className="h-80 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function KetuaDashboardPage() {
  return (
    <>
      <KetuaDashboardView />
    </>
  );
}
