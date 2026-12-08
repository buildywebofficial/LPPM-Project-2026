"use client";

import * as React from "react";
import { Share2, ExternalLink, Printer, Check } from "lucide-react";

interface ArticleActionsProps {
  linkScholar?: string;
}

export function ArticleActions({ linkScholar }: ArticleActionsProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopyUrl = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {/* Salin Tautan */}
        <button
          type="button"
          onClick={handleCopyUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#EAF3FA] hover:border-[#043975] transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Salin Tautan</span>
        </button>

        {/* Tombol Kontekstual: Jurnal/Scholar */}
        {linkScholar && (
          <a
            href={linkScholar}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#EAF3FA] hover:border-[#043975] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Lihat Jurnal / Scholar</span>
          </a>
        )}

        {/* Tombol Kontekstual: Cetak / Unduh PDF */}
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-[#043975] bg-white text-[#043975] hover:bg-[#EAF3FA] transition-colors cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {/* Toast Notification */}
      {copied && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 bg-[#043975] text-white text-xs font-semibold px-4 py-3 rounded-lg shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <Check className="w-4 h-4 text-[#FFBF1B]" />
          <span>Tautan berita berhasil disalin ke papan klip!</span>
        </div>
      )}
    </>
  );
}

