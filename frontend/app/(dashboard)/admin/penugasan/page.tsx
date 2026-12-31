import { Metadata } from "next";
import { AdminPenugasanView } from "./admin-penugasan-view";

export const metadata: Metadata = {
  title: "Penugasan Reviewer Proposal",
  description:
    "Penetapan dua reviewer independen untuk proposal hibah yang telah lolos verifikasi Kaprodi.",
};

export default function AdminPenugasanPage() {
  return <AdminPenugasanView />;
}
