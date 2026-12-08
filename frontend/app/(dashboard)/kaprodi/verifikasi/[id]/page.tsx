import { Metadata } from "next";
import { VerifikasiProposalView } from "./verifikasi-proposal-view";
import { KAPRODI_VERIFIKASI_DATA } from "@/lib/data/kaprodi-verifikasi-data";

export const metadata: Metadata = {
  title: "Lembar Keputusan Verifikasi Usulan · Ruang Kaprodi LPPM",
  description:
    "Telaah kesesuaian roadmap riset dan keilmuan usulan proposal oleh Kaprodi LPPM STIKOM PGRI Banyuwangi.",
};

// Async server page tanpa Suspense (alasan sama dengan halaman penilaian).
export default async function VerifikasiProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = KAPRODI_VERIFIKASI_DATA[id]; // fallback mock dihapus; view menampilkan netral
  return <VerifikasiProposalView initialData={data} proposalId={id} />;
}
