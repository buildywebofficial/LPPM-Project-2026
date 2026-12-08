import { Metadata } from "next";
import { ReviewerTugasView } from "./reviewer-tugas-view";

export const metadata: Metadata = {
  title: "Tugas Review Proposal · LPPM STIKOM PGRI Banyuwangi",
  description:
    "Daftar usulan proposal hibah internal yang ditugaskan kepada Anda untuk telaah substantif.",
};

function ReviewerTugasSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="h-28 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function ReviewerTugasPage() {
  return (
    <>
      <ReviewerTugasView />
    </>
  );
}
