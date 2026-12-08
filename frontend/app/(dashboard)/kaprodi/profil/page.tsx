import { Metadata } from "next";
import { ProfilKaprodiView } from "./profil-kaprodi-view";

export const metadata: Metadata = {
  title: "Pengaturan Profil Kaprodi · Ruang Kaprodi LPPM",
  description:
    "Pengaturan profil foto akun SSO dan biodata resmi Ketua Program Studi STIKOM PGRI Banyuwangi.",
};

export default function ProfilKaprodiPage() {
  return <ProfilKaprodiView />;
}
