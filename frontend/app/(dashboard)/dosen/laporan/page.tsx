import { LaporanKegiatanView } from "./laporan-kegiatan-view";

function LaporanKegiatanSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1360px] mx-auto w-full">
      <div className="h-8 w-96 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-72 bg-[#E4E9F0] rounded" />
      <div className="h-24 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function LaporanKegiatanPage() {
  return (
    <>
      <LaporanKegiatanView />
    </>
  );
}

