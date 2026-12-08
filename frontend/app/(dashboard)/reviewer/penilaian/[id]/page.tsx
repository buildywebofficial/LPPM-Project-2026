import { Metadata } from "next";
import { ReviewerPenilaianView } from "./reviewer-penilaian-view";

export const metadata: Metadata = {
  title: "Telaah Proposal · LPPM STIKOM PGRI Banyuwangi",
  description:
    "Lembar telaah substantif dan keputusan evaluasi proposal hibah institusi.",
};

// Async server page tanpa Suspense: pola Suspense + use(params) tidak pernah
// resolve pada build Next 16.4.5 ini (streaming berhenti di fallback skeleton).
export default async function ReviewerPenilaianPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReviewerPenilaianView proposalId={id} />;
}
