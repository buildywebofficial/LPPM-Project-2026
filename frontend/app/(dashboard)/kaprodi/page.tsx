import { KaprodiDashboardView } from "./kaprodi-dashboard-view";

function KaprodiDashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1360px] mx-auto w-full">
      <div className="h-20 bg-[#FFF5D6] border border-[#F5D075] rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-28 bg-white border border-[#C9D3DF] rounded-2xl"
          />
        ))}
      </div>
      <div className="h-28 bg-[#043975] rounded-2xl" />
      <div className="h-44 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function KaprodiDashboardPage() {
  return (
    <>
      <KaprodiDashboardView />
    </>
  );
}
