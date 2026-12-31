import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "LPPM STIKOM PGRI Banyuwangi",
    template: "%s · LPPM STIKOM PGRI Banyuwangi",
  },
  description:
    "Sistem Informasi Lembaga Penelitian dan Pengabdian kepada Masyarakat (LPPM) STIKOM PGRI Banyuwangi: Portal Pengajuan Proposal, Verifikasi Berjenjang, Blind Review, dan Publikasi Ilmiah.",
  keywords: [
    "LPPM",
    "STIKOM PGRI Banyuwangi",
    "Penelitian",
    "Pengabdian Masyarakat",
    "KKN",
    "Publikasi Ilmiah",
    "Sistem Informasi LPPM",
  ],
  authors: [{ name: "Tim Pengembang LPPM STIKOM PGRI Banyuwangi" }],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "LPPM STIKOM PGRI Banyuwangi",
    title: "Sistem Informasi LPPM STIKOM PGRI Banyuwangi",
    description:
      "Portal terpadu pengelolaan Penelitian, Pengabdian Masyarakat, KKN, dan Publikasi Ilmiah STIKOM PGRI Banyuwangi.",
  },
  twitter: {
    card: "summary_large_image",
    title: "LPPM STIKOM PGRI Banyuwangi",
    description:
      "Sistem Informasi Lembaga Penelitian dan Pengabdian kepada Masyarakat STIKOM PGRI Banyuwangi.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
        {children}
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}
