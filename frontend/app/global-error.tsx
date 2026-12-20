"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen flex items-center justify-center bg-[#F4F6F9] text-[#172B43] font-sans px-4">
        <div className="max-w-md w-full bg-white border border-[#C9D3DF] rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#043975]">
            Gangguan Kritis Aplikasi LPPM
          </h1>
          <p className="text-sm text-[#52647A]">
            Terjadi kesalahan pada root aplikasi. Silakan muat ulang halaman.
          </p>
          {error?.digest && (
            <p className="text-xs font-mono text-[#52647A]">
              Digest: {error.digest}
            </p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            className="bg-[#043975] text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      </body>
    </html>
  );
}
