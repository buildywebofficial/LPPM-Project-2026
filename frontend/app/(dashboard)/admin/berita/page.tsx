import { Metadata } from "next";
import { AdminBeritaView } from "./admin-berita-view";

export const metadata: Metadata = {
  title: "Kelola Konten Portal Publik",
  description:
    "CMS publikasi pengumuman seleksi hibah, berita kegiatan riset, dan kurasi publikasi ilmiah beranda LPPM STIKOM PGRI Banyuwangi.",
};

export default function AdminBeritaPage() {
  return <AdminBeritaView />;
}

