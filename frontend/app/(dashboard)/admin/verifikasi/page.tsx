import { Metadata } from "next";
import { AdminVerifikasiView } from "./admin-verifikasi-view";

export const metadata: Metadata = {
  title: "Verifikasi Administratif Proposal · Ruang Admin LPPM STIKOM PGRI Banyuwangi",
  description:
    "Pemeriksaan kelengkapan berkas usulan dosen, validasi izin Google Drive, serta penerusan berkas ke Kaprodi terkait.",
};

function AdminVerifikasiSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-16 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-14 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function AdminVerifikasiPage() {
  return (
    <>
      <AdminVerifikasiView />
    </>
  );
}
