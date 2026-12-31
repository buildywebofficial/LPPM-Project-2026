"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function RedirectHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const kode = searchParams.get("kode");
    // Tanpa kode -> kembali ke antrean tugas (bukan contoh hardcode).
    router.replace(kode ? `/reviewer/penilaian/${encodeURIComponent(kode)}` : "/reviewer/tugas");
  }, [router, searchParams]);

  return null;
}

export default function PenilaianIndexPage() {
  return (
    <Suspense fallback={null}>
      <RedirectHandler />
    </Suspense>
  );
}
