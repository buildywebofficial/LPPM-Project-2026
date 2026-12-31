import { Metadata } from "next";
import { ReviewerRiwayatView } from "./reviewer-riwayat-view";

export const metadata: Metadata = {
  title: "Riwayat Penilaian Proposal",
  description:
    "Arsip rekam jejak usulan proposal yang telah selesai dievaluasi substantif oleh reviewer.",
};

export default function ReviewerRiwayatPage() {
  return <ReviewerRiwayatView />;
}
