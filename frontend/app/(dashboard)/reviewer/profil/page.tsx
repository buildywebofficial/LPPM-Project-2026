import { Metadata } from "next";
import { ProfilReviewerView } from "./profil-reviewer-view";

export const metadata: Metadata = {
  title: "Profil Saya",
  description:
    "Pengaturan profil foto akun SSO dan biodata resmi Reviewer Ahli STIKOM PGRI Banyuwangi.",
};

export default function ProfilReviewerPage() {
  return <ProfilReviewerView />;
}
