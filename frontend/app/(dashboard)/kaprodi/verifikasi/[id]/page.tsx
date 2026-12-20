import { Metadata } from "next";
import { VerifikasiProposalView } from "./verifikasi-proposal-view";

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
  return <VerifikasiProposalView proposalId={id} />;
}
