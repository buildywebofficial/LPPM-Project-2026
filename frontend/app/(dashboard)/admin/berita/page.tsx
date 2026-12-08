import { Metadata } from "next";
import { AdminBeritaView } from "./admin-berita-view";

export const metadata: Metadata = {
  title: "Kelola Konten Portal Publik · Ruang Admin LPPM",
  description:
    "CMS publikasi pengumuman seleksi hibah, berita kegiatan riset, dan kurasi publikasi ilmiah beranda LPPM STIKOM PGRI Banyuwangi.",
};

function AdminBeritaSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1240px] mx-auto w-full">
      <div className="h-8 w-64 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="flex gap-4 border-b border-[#C9D3DF] pb-3">
        <div className="h-8 w-36 bg-[#E4E9F0] rounded" />
        <div className="h-8 w-44 bg-[#E4E9F0] rounded" />
        <div className="h-8 w-36 bg-[#E4E9F0] rounded" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-white border border-[#C9D3DF] rounded-xl" />
        ))}
      </div>
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function AdminBeritaPage() {
  return (
    <>
      <AdminBeritaView />
    </>
  );
}

