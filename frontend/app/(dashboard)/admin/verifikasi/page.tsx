import { Metadata } from "next";
import { AdminVerifikasiView } from "./admin-verifikasi-view";

export const metadata: Metadata = {
  title: "Verifikasi Administratif Proposal",
  description:
    "Pemeriksaan kelengkapan berkas usulan dosen, validasi izin Google Drive, serta penerusan berkas ke Kaprodi terkait.",
};

export default function AdminVerifikasiPage() {
  return <AdminVerifikasiView />;
}
