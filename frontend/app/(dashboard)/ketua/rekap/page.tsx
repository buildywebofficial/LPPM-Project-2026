import { Metadata } from "next";
import { KetuaRekapView } from "./ketua-rekap-view";

export const metadata: Metadata = {
  title: "Rekapitulasi Usulan · Ruang Ketua LPPM",
  description:
    "Rekapitulasi capaian usulan penelitian, abdimas, dan matriks komparasi program studi STIKOM PGRI Banyuwangi.",
};

function KetuaRekapSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1240px] mx-auto w-full">
      <div className="h-8 w-64 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-white border border-[#C9D3DF] rounded-xl" />
        ))}
      </div>
      <div className="h-20 bg-white border border-[#C9D3DF] rounded-xl" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function KetuaRekapPage() {
  return (
    <>
      <KetuaRekapView />
    </>
  );
}

