import { Metadata } from "next";
import { ProfilAdminView } from "./profil-admin-view";

export const metadata: Metadata = {
  title: "Profil Saya · Ruang Admin LPPM",
  description:
    "Pengaturan profil foto akun SSO dan biodata resmi Staf Administrasi LPPM STIKOM PGRI Banyuwangi.",
};

function ProfilAdminSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1240px] mx-auto w-full">
      <div className="h-8 w-64 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="h-44 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-white border border-[#C9D3DF] rounded-xl" />
        ))}
      </div>
      <div className="h-80 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function ProfilAdminPage() {
  return (
    <>
      <ProfilAdminView />
    </>
  );
}

