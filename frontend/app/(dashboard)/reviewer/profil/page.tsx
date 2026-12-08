import { Metadata } from "next";
import { ProfilReviewerView } from "./profil-reviewer-view";

export const metadata: Metadata = {
  title: "Profil Saya · Ruang Reviewer LPPM",
  description:
    "Pengaturan profil foto akun SSO dan biodata resmi Reviewer Ahli STIKOM PGRI Banyuwangi.",
};

function ProfilReviewerSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1000px] mx-auto w-full">
      <div className="h-8 w-64 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="h-44 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-80 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function ProfilReviewerPage() {
  return (
    <>
      <ProfilReviewerView />
    </>
  );
}
