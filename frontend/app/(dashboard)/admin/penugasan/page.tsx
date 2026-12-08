import { Metadata } from "next";
import { AdminPenugasanView } from "./admin-penugasan-view";

export const metadata: Metadata = {
  title: "Penugasan Reviewer Proposal · Ruang Admin LPPM STIKOM PGRI Banyuwangi",
  description:
    "Penetapan dua reviewer independen untuk proposal hibah yang telah lolos verifikasi Kaprodi.",
};

function AdminPenugasanSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-16 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-28 bg-white border border-[#C9D3DF] rounded-2xl"
          />
        ))}
      </div>
      <div className="h-14 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function AdminPenugasanPage() {
  return (
    <>
      <AdminPenugasanView />
    </>
  );
}
