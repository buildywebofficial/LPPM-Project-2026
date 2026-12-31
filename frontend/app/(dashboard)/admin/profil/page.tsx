import { Metadata } from "next";
import { ProfilAdminView } from "./profil-admin-view";

export const metadata: Metadata = {
  title: "Profil Saya",
  description:
    "Pengaturan profil foto akun SSO dan biodata resmi Staf Administrasi LPPM STIKOM PGRI Banyuwangi.",
};

export default function ProfilAdminPage() {
  return <ProfilAdminView />;
}

