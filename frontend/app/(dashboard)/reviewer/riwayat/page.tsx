import { Metadata } from "next";
import { ReviewerRiwayatView } from "./reviewer-riwayat-view";

export const metadata: Metadata = {
  title: "Riwayat Penilaian Proposal · LPPM STIKOM PGRI Banyuwangi",
  description:
    "Arsip rekam jejak usulan proposal yang telah selesai dievaluasi substantif oleh reviewer.",
};

function RiwayatSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-72 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="h-28 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-96 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function ReviewerRiwayatPage() {
  return (
    <>
      <ReviewerRiwayatView />
    </>
  );
}
