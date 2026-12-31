import { Metadata } from "next";
import { ProfilKaprodiView } from "./profil-kaprodi-view";

export const metadata: Metadata = {
  title: "Profil Saya",
  description:
    "Pengaturan profil foto akun SSO dan biodata resmi Ketua Program Studi STIKOM PGRI Banyuwangi.",
};

export default function ProfilKaprodiPage() {
  return <ProfilKaprodiView />;
}
