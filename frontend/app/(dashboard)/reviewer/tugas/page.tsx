import { Metadata } from "next";
import { ReviewerTugasView } from "./reviewer-tugas-view";

export const metadata: Metadata = {
  title: "Tugas Review Proposal",
  description:
    "Daftar usulan proposal hibah internal yang ditugaskan kepada Anda untuk telaah substantif.",
};

export default function ReviewerTugasPage() {
  return <ReviewerTugasView />;
}
