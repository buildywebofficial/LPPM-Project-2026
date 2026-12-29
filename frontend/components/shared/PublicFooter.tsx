import Link from "next/link";
import Image from "next/image";

export function PublicFooter() {
  return (
    <footer className="bg-[#043975] text-white pt-16 pb-8 mt-auto">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1.5fr] gap-12 lg:gap-16 mb-12">
          {/* Kolom 1: Brand & Profil Singkat */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 shrink-0">
                <Image
                  src="/stikom.png"
                  alt="Logo STIKOM PGRI Banyuwangi"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">
                  LPPM STIKOM PGRI Banyuwangi
                </h3>
                <span className="text-xs text-[#EAF3FA] font-medium">
                  Sistem Informasi Pengelolaan Riset & Pengabdian Masyarakat
                </span>
              </div>
            </div>
            <p className="text-[13px] text-[#C9D3DF] leading-relaxed max-w-[480px]">
              Lembaga Penelitian dan Pengabdian kepada Masyarakat (LPPM) STIKOM
              PGRI Banyuwangi berkomitmen untuk mengembangkan penelitian
              berkualitas dan memberikan kontribusi nyata bagi kemajuan ilmu
              pengetahuan dan teknologi.
            </p>
          </div>

          {/* Kolom 2: Navigasi Cepat */}
          <div className="flex flex-col gap-4">
            <h4 className="text-[13px] font-bold text-white uppercase tracking-wider">
              Navigasi Cepat
            </h4>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              <li>
                <Link
                  href="/"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/profil"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Profil LPPM
                </Link>
              </li>
              <li>
                <Link
                  href="/penelitian"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Program Penelitian
                </Link>
              </li>
              <li>
                <Link
                  href="/pengabdian"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Pengabdian Masyarakat
                </Link>
              </li>
              <li>
                <Link
                  href="/kkn"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Kuliah Kerja Nyata (KKN)
                </Link>
              </li>
              <li>
                <Link
                  href="/analisis"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Statistik & Analisis Kegiatan
                </Link>
              </li>
              <li>
                <Link
                  href="/berita"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Berita & Pengumuman
                </Link>
              </li>
              <li>
                <Link
                  href="/publikasi"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Publikasi
                </Link>
              </li>
              <li>
                <Link
                  href="/dokumen"
                  className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
                >
                  Dokumen
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Kontak Resmi */}
          <div className="flex flex-col gap-4">
            <h4 className="text-[13px] font-bold text-white uppercase tracking-wider">
              Kontak Resmi
            </h4>
            <div className="text-[13px] text-[#EAF3FA] leading-relaxed flex flex-col gap-2">
              <p>
                <strong>Kampus STIKOM PGRI Banyuwangi</strong>
                <br />
                Jl. Jendral Ahmad Yani No. 80, Penganjuran, Kec. Banyuwangi,
                Kabupaten Banyuwangi, Jawa Timur 68416
              </p>
              <p className="pt-2">
                Email: <strong>lppm@stikompgri-bwi.ac.id</strong>
                <br />
                Telepon: (0333) 417902
                <br />
                Jam Layanan: Senin s/d Jumat, 08:00 - 16:00 WIB
              </p>
            </div>
          </div>
        </div>

        {/* Baris Bawah: Copyright */}
        <div className="border-t border-white/15 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#C9D3DF]">
          <span>
            © 2026 LPPM STIKOM PGRI Banyuwangi. Seluruh hak cipta dilindungi.
          </span>
          <span className="text-[11px] text-[#8E9BAE]">
            Sistem Informasi LPPM STIKOM PGRI Banyuwangi
          </span>
        </div>
      </div>
    </footer>
  );
}

