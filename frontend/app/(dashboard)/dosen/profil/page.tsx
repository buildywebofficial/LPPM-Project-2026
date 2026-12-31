import type { Metadata } from "next";
import { ProfilDosenView } from "./profil-dosen-view";

export const metadata: Metadata = {
  title: "Profil Saya",
};

export default function ProfilDosenPage() {
  return <ProfilDosenView />;
}

