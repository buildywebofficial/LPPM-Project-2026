"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
  CalendarRange,
  CalendarDays,
  CalendarClock,
} from "lucide-react";
import { cn } from "@/lib/utils";

function usePopoverPosition(
  open: boolean,
  triggerRef: React.RefObject<HTMLElement | null>,
  popoverWidth: number,
  estimatedHeight: number
) {
  const [style, setStyle] = React.useState<React.CSSProperties>({
    position: "fixed",
    top: -9999,
    left: -9999,
    zIndex: 9999,
  });

  const update = React.useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(popoverWidth, vw - 24);
    const spaceBelow = vh - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > spaceBelow;
    const top = openUp
      ? Math.max(12, rect.top - estimatedHeight - 8)
      : Math.min(vh - estimatedHeight - 12, rect.bottom + 8);
    const left = Math.max(12, Math.min(rect.left, vw - width - 12));
    setStyle({
      position: "fixed",
      top,
      left,
      width,
      zIndex: 9999,
    });
  }, [triggerRef, popoverWidth, estimatedHeight]);

  React.useEffect(() => {
    if (!open) return;
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, update]);

  return style;
}

const BULAN_PENDEK = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const BULAN_PANJANG = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const HARI_MIN = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function toIso(y: number, m: number, d: number): string {
  return `${y}-${pad2(m + 1)}-${pad2(d)}`;
}

function parseIso(iso?: string): { y: number; m: number; d: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return { y, m: m - 1, d };
}

function formatDisplay(iso?: string): string {
  const p = parseIso(iso);
  if (!p) return "";
  return `${pad2(p.d)} ${BULAN_PENDEK[p.m]} ${p.y}`;
}

function daysInMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

// Senin = 0 .. Minggu = 6
function firstDayOffset(y: number, m: number): number {
  const jsDay = new Date(y, m, 1).getDay(); // 0=Min..6=Sab
  return (jsDay + 6) % 7;
}

function getTodayIso(): string {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}

// =========================================================================
// 1. MODERN SINGLE DATE PICKER (Quick Month + Quick Year Switcher)
// =========================================================================

export interface ModernDatePickerProps {
  id?: string;
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  error?: boolean;
  className?: string;
  showQuickWeek?: boolean;
}

export function ModernDatePicker({
  id,
  value,
  onChange,
  placeholder = "Pilih tanggal...",
  minDate,
  maxDate,
  error,
  className,
  showQuickWeek = false,
}: ModernDatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<"day" | "month" | "year">("day");
  const parsed = parseIso(value);
  const [viewYear, setViewYear] = React.useState(() => parsed?.y ?? 2026);
  const [viewMonth, setViewMonth] = React.useState(() => parsed?.m ?? 8);
  const [yearPageStart, setYearPageStart] = React.useState(() =>
    Math.floor((parsed?.y ?? 2026) / 12) * 12
  );
  const containerRef = React.useRef<HTMLDivElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const popoverStyle = usePopoverPosition(open, containerRef, 308, 350);

  React.useEffect(() => {
    const p = parseIso(value);
    if (p) {
      setViewYear(p.y);
      setViewMonth(p.m);
      setYearPageStart(Math.floor(p.y / 12) * 12);
    }
  }, [value]);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = containerRef.current?.contains(target);
      const inPopover = popoverRef.current?.contains(target);
      if (!inTrigger && !inPopover) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const todayIso = React.useMemo(() => (open ? getTodayIso() : ""), [open]);

  const isDisabled = (iso: string) => {
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    return false;
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const totalDays = daysInMonth(viewYear, viewMonth);
  const offset = firstDayOffset(viewYear, viewMonth);
  const cells: Array<number | null> = [
    ...Array(offset).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  const selectQuickOffset = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const iso = toIso(d.getFullYear(), d.getMonth(), d.getDate());
    if (!isDisabled(iso)) {
      onChange(iso);
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        onClick={() => {
          setView("day");
          setOpen((v) => !v);
        }}
        className={cn(
          "w-full flex items-center justify-between gap-2 text-left text-xs sm:text-[13px] px-3 py-2 rounded-xl border bg-white transition-all cursor-pointer",
          error
            ? "border-red-500 ring-1 ring-red-200"
            : open
              ? "border-[#0384D6] ring-2 ring-[#0384D6]/20"
              : "border-[#C9D3DF] hover:border-[#0384D6]"
        )}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          <Calendar className="w-4 h-4 text-[#0384D6] shrink-0" />
          <span className={cn("truncate", value ? "text-[#172B43] font-semibold" : "text-[#94A3B8]")}>
            {value ? formatDisplay(value) : placeholder}
          </span>
        </span>
        {value && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Hapus tanggal"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                onChange("");
              }
            }}
            className="p-0.5 rounded-full text-[#94A3B8] hover:text-[#B42318] hover:bg-red-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {open && typeof document !== "undefined" && createPortal(
        <div
          ref={popoverRef}
          style={popoverStyle}
          className="bg-white border border-[#C9D3DF] rounded-2xl shadow-2xl p-3.5 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header Navigasi: Quick Month & Quick Year */}
          <div className="flex items-center justify-between gap-1 mb-3">
            <button
              type="button"
              aria-label="Sebelumnya"
              onClick={() => {
                if (view === "day") prevMonth();
                else if (view === "month") setViewYear((y) => y - 1);
                else setYearPageStart((s) => s - 12);
              }}
              className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              {view === "day" && (
                <button
                  type="button"
                  onClick={() => setView("month")}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold text-[#043975] hover:bg-[#EAF3FA] transition-colors cursor-pointer"
                  title="Klik untuk pilih bulan langsung"
                >
                  {BULAN_PANJANG[viewMonth]}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setYearPageStart(Math.floor(viewYear / 12) * 12);
                  setView(view === "year" ? "day" : "year");
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold text-[#0384D6] bg-[#EAF3FA]/70 hover:bg-[#EAF3FA] transition-colors cursor-pointer"
                title="Klik untuk pilih tahun langsung"
              >
                {view === "year" ? `${yearPageStart} – ${yearPageStart + 11}` : viewYear}
              </button>
            </div>

            <button
              type="button"
              aria-label="Berikutnya"
              onClick={() => {
                if (view === "day") nextMonth();
                else if (view === "month") setViewYear((y) => y + 1);
                else setYearPageStart((s) => s + 12);
              }}
              className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* VIEW 1: GRID TANGGAL */}
          {view === "day" && (
            <>
              <div className="grid grid-cols-7 gap-1 mb-1">
                {HARI_MIN.map((h) => (
                  <div
                    key={h}
                    className="text-center text-[10px] font-bold uppercase text-[#64748B] py-1"
                  >
                    {h}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {cells.map((day, idx) => {
                  if (!day) return <div key={`empty-${idx}`} />;
                  const iso = toIso(viewYear, viewMonth, day);
                  const selected = value === iso;
                  const isToday = todayIso === iso;
                  const disabled = isDisabled(iso);
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        onChange(iso);
                        setOpen(false);
                      }}
                      className={cn(
                        "h-8 w-full rounded-lg text-xs font-semibold transition-all flex items-center justify-center",
                        disabled
                          ? "text-[#CBD5E1] cursor-not-allowed"
                          : selected
                            ? "bg-[#043975] text-white shadow-xs cursor-pointer"
                            : isToday
                              ? "bg-[#EAF3FA] text-[#0384D6] font-bold border border-[#0384D6]/40 cursor-pointer"
                              : "text-[#172B43] hover:bg-[#EAF3FA] hover:text-[#043975] cursor-pointer"
                      )}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* VIEW 2: QUICK MONTH GRID */}
          {view === "month" && (
            <div className="grid grid-cols-3 gap-2 py-1">
              {BULAN_PENDEK.map((nama, idx) => {
                const active = idx === viewMonth;
                return (
                  <button
                    key={nama}
                    type="button"
                    onClick={() => {
                      setViewMonth(idx);
                      setView("day");
                    }}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                      active
                        ? "bg-[#043975] text-white shadow-xs"
                        : "bg-[#F8FAFC] text-[#172B43] hover:bg-[#EAF3FA] hover:text-[#043975] border border-[#E4E9F0]"
                    )}
                  >
                    {nama}
                  </button>
                );
              })}
            </div>
          )}

          {/* VIEW 3: QUICK YEAR GRID (12 Tahun) */}
          {view === "year" && (
            <div className="grid grid-cols-3 gap-2 py-1">
              {Array.from({ length: 12 }, (_, i) => yearPageStart + i).map((yr) => {
                const active = yr === viewYear;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setViewYear(yr);
                      setView("month");
                    }}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                      active
                        ? "bg-[#043975] text-white shadow-xs"
                        : "bg-[#F8FAFC] text-[#172B43] hover:bg-[#EAF3FA] hover:text-[#043975] border border-[#E4E9F0]"
                    )}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          )}

          {/* Footer Shortcuts */}
          <div className="mt-3 pt-2.5 border-t border-[#E4E9F0] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectQuickOffset(0)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#0384D6] bg-[#EAF3FA] hover:bg-[#D6E9F8] transition-colors cursor-pointer"
              >
                Hari Ini
              </button>
              {showQuickWeek && (
                <button
                  type="button"
                  onClick={() => selectQuickOffset(7)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#043975] bg-[#F4F6F9] hover:bg-[#E4E9F0] transition-colors cursor-pointer"
                >
                  +7 Hari
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#52647A] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// =========================================================================
// 2. MODERN DATE RANGE PICKER (Rentang Tanggal · Rentang Bulan · Rentang Tahun)
// =========================================================================

export interface ModernDateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (range: { start: string; end: string }) => void;
  error?: boolean;
  className?: string;
}

type RangeTab = "tanggal" | "bulan" | "tahun";

export function ModernDateRangePicker({
  startDate,
  endDate,
  onChange,
  error,
  className,
}: ModernDateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<RangeTab>("tanggal");
  const [subView, setSubView] = React.useState<"day" | "month" | "year">("day");

  const startParsed = parseIso(startDate);
  const [viewYear, setViewYear] = React.useState(() => startParsed?.y ?? 2026);
  const [viewMonth, setViewMonth] = React.useState(() => startParsed?.m ?? 8);
  const [yearPageStart, setYearPageStart] = React.useState(() =>
    Math.floor((startParsed?.y ?? 2026) / 12) * 12
  );

  // Draft selection inside popover
  const [draftStart, setDraftStart] = React.useState(startDate);
  const [draftEnd, setDraftEnd] = React.useState(endDate);
  const [hoverIso, setHoverIso] = React.useState<string>("");

  // Month range selection (YYYY-MM)
  const [mStart, setMStart] = React.useState<string>("");
  // Year range selection (YYYY)
  const [yStart, setYStart] = React.useState<number | null>(null);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const popoverStyle = usePopoverPosition(open, containerRef, 370, 420);

  React.useEffect(() => {
    setDraftStart(startDate);
    setDraftEnd(endDate);
    const p = parseIso(startDate);
    if (p) {
      setViewYear(p.y);
      setViewMonth(p.m);
      setYearPageStart(Math.floor(p.y / 12) * 12);
    }
  }, [startDate, endDate]);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = containerRef.current?.contains(target);
      const inPopover = popoverRef.current?.contains(target);
      if (!inTrigger && !inPopover) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const applyRange = (s: string, e: string, closeAfter = true) => {
    const [a, b] = s && e && s > e ? [e, s] : [s, e];
    setDraftStart(a);
    setDraftEnd(b);
    onChange({ start: a, end: b });
    if (closeAfter && a && b) setOpen(false);
  };

  // Click handler untuk mode Rentang Tanggal
  const handleDayClick = (iso: string) => {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(iso);
      setDraftEnd("");
      onChange({ start: iso, end: "" });
    } else {
      applyRange(draftStart, iso, true);
    }
  };

  // Click handler untuk mode Rentang Bulan
  const handleMonthRangeClick = (y: number, m: number) => {
    const key = `${y}-${pad2(m + 1)}`;
    if (!mStart) {
      setMStart(key);
      const sIso = toIso(y, m, 1);
      const eIso = toIso(y, m, daysInMonth(y, m));
      setDraftStart(sIso);
      setDraftEnd("");
      onChange({ start: sIso, end: eIso });
    } else {
      const [first, second] = mStart <= key ? [mStart, key] : [key, mStart];
      const [fy, fm] = first.split("-").map(Number);
      const [sy, sm] = second.split("-").map(Number);
      setMStart("");
      applyRange(toIso(fy, fm - 1, 1), toIso(sy, sm - 1, daysInMonth(sy, sm - 1)), true);
    }
  };

  // Click handler untuk mode Rentang Tahun
  const handleYearRangeClick = (yr: number) => {
    if (yStart === null) {
      setYStart(yr);
      setDraftStart(toIso(yr, 0, 1));
      setDraftEnd("");
      onChange({ start: toIso(yr, 0, 1), end: toIso(yr, 11, 31) });
    } else {
      const [a, b] = yStart <= yr ? [yStart, yr] : [yr, yStart];
      setYStart(null);
      applyRange(toIso(a, 0, 1), toIso(b, 11, 31), true);
    }
  };

  // Preset cepat (mulai dari startDate atau bulan sekarang)
  const applyPresetMonths = (months: number) => {
    const base = parseIso(startDate);
    const y = base?.y ?? viewYear;
    const m = base?.m ?? viewMonth;
    const start = toIso(y, m, 1);
    const endD = new Date(y, m + months, 0);
    const end = toIso(endD.getFullYear(), endD.getMonth(), endD.getDate());
    setMStart("");
    setYStart(null);
    applyRange(start, end, true);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const totalDays = daysInMonth(viewYear, viewMonth);
  const offset = firstDayOffset(viewYear, viewMonth);
  const cells: Array<number | null> = [
    ...Array(offset).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  const rangeStart = draftStart && (draftEnd || hoverIso)
    ? (draftStart <= (draftEnd || hoverIso) ? draftStart : (draftEnd || hoverIso))
    : draftStart;
  const rangeEnd = draftStart && (draftEnd || hoverIso)
    ? (draftStart <= (draftEnd || hoverIso) ? (draftEnd || hoverIso) : draftStart)
    : draftEnd;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Trigger Modern Range Display */}
      <button
        type="button"
        onClick={() => {
          setSubView("day");
          setOpen((v) => !v);
        }}
        className={cn(
          "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border bg-white text-left transition-all cursor-pointer",
          error
            ? "border-red-500 ring-1 ring-red-200"
            : open
              ? "border-[#0384D6] ring-2 ring-[#0384D6]/20"
              : "border-[#C9D3DF] hover:border-[#0384D6]"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
          <CalendarRange className="w-4 h-4 text-[#0384D6] shrink-0" />
          <div className="flex items-center gap-2 text-xs sm:text-[13px] min-w-0">
            <span className={cn(startDate ? "font-bold text-[#172B43]" : "text-[#94A3B8]")}>
              {startDate ? formatDisplay(startDate) : "Tanggal Mulai"}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            <span className={cn(endDate ? "font-bold text-[#172B43]" : "text-[#94A3B8]")}>
              {endDate ? formatDisplay(endDate) : "Tanggal Selesai"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden sm:inline-flex text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md bg-[#EAF3FA] text-[#043975]">
            Pilih Rentang
          </span>
          {(startDate || endDate) && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Reset rentang tanggal"
              onClick={(e) => {
                e.stopPropagation();
                setMStart("");
                setYStart(null);
                applyRange("", "", false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  setMStart("");
                  setYStart(null);
                  applyRange("", "", false);
                }
              }}
              className="p-0.5 rounded-full text-[#94A3B8] hover:text-[#B42318] hover:bg-red-50 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      </button>

      {/* Popover Modern Date Kit (Portal di document.body, z-index 9999) */}
      {open && typeof document !== "undefined" && createPortal(
        <div
          ref={popoverRef}
          style={popoverStyle}
          className="bg-white border border-[#C9D3DF] rounded-2xl shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* 3 Mode Tabs: Rentang Tanggal | Rentang Bulan | Rentang Tahun */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F1F5F9] mb-3.5">
            {(
              [
                { id: "tanggal", label: "Tanggal", icon: CalendarDays },
                { id: "bulan", label: "Rentang Bulan", icon: CalendarRange },
                { id: "tahun", label: "Rentang Tahun", icon: CalendarClock },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setSubView("day");
                    setMStart("");
                    setYStart(null);
                  }}
                  className={cn(
                    "flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                    active
                      ? "bg-white text-[#043975] shadow-xs"
                      : "text-[#52647A] hover:text-[#043975]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* ========================================================== */}
          {/* MODE 1: RENTANG TANGGAL (dengan Quick Month & Quick Year) */}
          {/* ========================================================== */}
          {tab === "tanggal" && (
            <>
              <div className="flex items-center justify-between gap-1 mb-3">
                <button
                  type="button"
                  onClick={() => {
                    if (subView === "day") prevMonth();
                    else if (subView === "month") setViewYear((y) => y - 1);
                    else setYearPageStart((s) => s - 12);
                  }}
                  className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5">
                  {subView === "day" && (
                    <button
                      type="button"
                      onClick={() => setSubView("month")}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold text-[#043975] bg-[#F8FAFC] hover:bg-[#EAF3FA] border border-[#E4E9F0] cursor-pointer"
                      title="Ubah bulan dengan cepat"
                    >
                      {BULAN_PANJANG[viewMonth]} ▾
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setYearPageStart(Math.floor(viewYear / 12) * 12);
                      setSubView(subView === "year" ? "day" : "year");
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold text-[#0384D6] bg-[#EAF3FA] hover:bg-[#D6E9F8] cursor-pointer"
                    title="Ubah tahun dengan cepat"
                  >
                    {subView === "year"
                      ? `${yearPageStart} – ${yearPageStart + 11}`
                      : `${viewYear} ▾`}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (subView === "day") nextMonth();
                    else if (subView === "month") setViewYear((y) => y + 1);
                    else setYearPageStart((s) => s + 12);
                  }}
                  className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {subView === "day" && (
                <>
                  <div className="text-[11px] text-[#52647A] mb-2 text-center">
                    {!draftStart || (draftStart && draftEnd)
                      ? "Klik tanggal mulai pelaksanaan"
                      : "Sekarang klik tanggal selesai pelaksanaan"}
                  </div>
                  <div className="grid grid-cols-7 gap-1 mb-1">
                    {HARI_MIN.map((h) => (
                      <div
                        key={h}
                        className="text-center text-[10px] font-bold uppercase text-[#64748B] py-1"
                      >
                        {h}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-y-1">
                    {cells.map((day, idx) => {
                      if (!day) return <div key={`e-${idx}`} />;
                      const iso = toIso(viewYear, viewMonth, day);
                      const isStart = iso === draftStart;
                      const isEnd = iso === draftEnd;
                      const inRange =
                        !!rangeStart && !!rangeEnd && iso > rangeStart && iso < rangeEnd;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onMouseEnter={() => {
                            if (draftStart && !draftEnd) setHoverIso(iso);
                          }}
                          onMouseLeave={() => setHoverIso("")}
                          onClick={() => handleDayClick(iso)}
                          className={cn(
                            "h-8 w-full text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center",
                            isStart || isEnd
                              ? "bg-[#043975] text-white rounded-lg shadow-xs"
                              : inRange
                                ? "bg-[#EAF3FA] text-[#043975] rounded-none"
                                : "text-[#172B43] hover:bg-[#EAF3FA] rounded-lg"
                          )}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {subView === "month" && (
                <div className="grid grid-cols-3 gap-2 py-1">
                  {BULAN_PENDEK.map((nama, idx) => (
                    <button
                      key={nama}
                      type="button"
                      onClick={() => {
                        setViewMonth(idx);
                        setSubView("day");
                      }}
                      className={cn(
                        "py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                        idx === viewMonth
                          ? "bg-[#043975] text-white"
                          : "bg-[#F8FAFC] text-[#172B43] hover:bg-[#EAF3FA] border border-[#E4E9F0]"
                      )}
                    >
                      {nama}
                    </button>
                  ))}
                </div>
              )}

              {subView === "year" && (
                <div className="grid grid-cols-3 gap-2 py-1">
                  {Array.from({ length: 12 }, (_, i) => yearPageStart + i).map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setViewYear(yr);
                        setSubView("month");
                      }}
                      className={cn(
                        "py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                        yr === viewYear
                          ? "bg-[#043975] text-white"
                          : "bg-[#F8FAFC] text-[#172B43] hover:bg-[#EAF3FA] border border-[#E4E9F0]"
                      )}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ========================================================== */}
          {/* MODE 2: RENTANG BULAN (2 Klik: Bulan Mulai -> Bulan Selesai) */}
          {/* ========================================================== */}
          {tab === "bulan" && (
            <>
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={() => setViewYear((y) => y - 1)}
                  className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-[#043975] bg-[#EAF3FA] px-3 py-1 rounded-lg">
                  Tahun {viewYear}
                </span>
                <button
                  type="button"
                  onClick={() => setViewYear((y) => y + 1)}
                  className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="text-[11px] text-[#52647A] mb-2.5 text-center">
                {!mStart
                  ? "Klik bulan mulai (bisa ganti tahun untuk lintas tahun)"
                  : `Mulai: ${mStart} · Sekarang klik bulan selesai`}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BULAN_PENDEK.map((nama, idx) => {
                  const key = `${viewYear}-${pad2(idx + 1)}`;
                  const curStart = draftStart ? draftStart.slice(0, 7) : "";
                  const curEnd = draftEnd ? draftEnd.slice(0, 7) : "";
                  const isEdge = key === mStart || key === curStart || key === curEnd;
                  const inMid = !mStart && curStart && curEnd && key > curStart && key < curEnd;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleMonthRangeClick(viewYear, idx)}
                      className={cn(
                        "py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border",
                        isEdge
                          ? "bg-[#043975] text-white border-[#043975]"
                          : inMid
                            ? "bg-[#EAF3FA] text-[#043975] border-[#B6D4EE]"
                            : "bg-[#F8FAFC] text-[#172B43] hover:bg-[#EAF3FA] border-[#E4E9F0]"
                      )}
                    >
                      {nama} {viewYear}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ========================================================== */}
          {/* MODE 3: RENTANG TAHUN (2 Klik: Tahun Mulai -> Tahun Selesai) */}
          {/* ========================================================== */}
          {tab === "tahun" && (
            <>
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={() => setYearPageStart((s) => s - 12)}
                  className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-[#043975] bg-[#EAF3FA] px-3 py-1 rounded-lg">
                  {yearPageStart} – {yearPageStart + 11}
                </span>
                <button
                  type="button"
                  onClick={() => setYearPageStart((s) => s + 12)}
                  className="p-1.5 rounded-lg hover:bg-[#EAF3FA] text-[#043975] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="text-[11px] text-[#52647A] mb-2.5 text-center">
                {yStart === null
                  ? "Klik tahun mulai pelaksanaan"
                  : `Mulai: ${yStart} · Sekarang klik tahun selesai (atau klik tahun yang sama)`}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 12 }, (_, i) => yearPageStart + i).map((yr) => {
                  const curYStart = draftStart ? Number(draftStart.slice(0, 4)) : null;
                  const curYEnd = draftEnd ? Number(draftEnd.slice(0, 4)) : null;
                  const isEdge = yr === yStart || yr === curYStart || yr === curYEnd;
                  const inMid =
                    yStart === null &&
                    curYStart !== null &&
                    curYEnd !== null &&
                    yr > curYStart &&
                    yr < curYEnd;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => handleYearRangeClick(yr)}
                      className={cn(
                        "py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border",
                        isEdge
                          ? "bg-[#043975] text-white border-[#043975]"
                          : inMid
                            ? "bg-[#EAF3FA] text-[#043975] border-[#B6D4EE]"
                            : "bg-[#F8FAFC] text-[#172B43] hover:bg-[#EAF3FA] border-[#E4E9F0]"
                      )}
                    >
                      {yr}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Shortcut Preset Durasi Cepat */}
          <div className="mt-3.5 pt-3 border-t border-[#E4E9F0] flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyPresetMonths(3)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#043975] bg-[#EAF3FA] hover:bg-[#D6E9F8] cursor-pointer"
              >
                3 Bulan
              </button>
              <button
                type="button"
                onClick={() => applyPresetMonths(6)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#043975] bg-[#EAF3FA] hover:bg-[#D6E9F8] cursor-pointer"
              >
                6 Bulan
              </button>
              <button
                type="button"
                onClick={() => applyPresetMonths(12)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#043975] bg-[#EAF3FA] hover:bg-[#D6E9F8] cursor-pointer"
              >
                1 Tahun
              </button>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#52647A] hover:bg-[#F4F6F9] cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
