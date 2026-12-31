import { Metadata } from "next";
import { ProfilKetuaView } from "./profil-ketua-view";

export const metadata: Metadata = {
  title: "Profil Saya",
  description:
    "Pengaturan profil foto akun SSO dan biodata resmi Pimpinan LPPM STIKOM PGRI Banyuwangi.",
};

export default function ProfilKetuaPage() {
  return <ProfilKetuaView />;
}

