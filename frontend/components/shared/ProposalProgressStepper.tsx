import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_PROPOSAL_DETAIL,
  type StepperStep,
} from "@/lib/data/dosen-detail-proposal-data";

export interface ProposalProgressStepperProps {
  steps?: StepperStep[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export function ProposalProgressStepper({
  steps = DEFAULT_PROPOSAL_DETAIL.stepperSteps,
  title = "Progres Usulan Proposal",
  subtitle = "Tahap saat ini: perbaikan naskah berdasarkan catatan evaluasi reviewer.",
  className,
}: ProposalProgressStepperProps) {
  const total = steps.length;
  // Hitung berapa tahap yang sudah selesai untuk menentukan panjang garis hijau
  const completedCount = steps.filter((s) => s.state === "completed").length;
  // Maksimal rentang interval yang dilewati garis adalah total - 1
  const intervals = Math.min(completedCount, total - 1);
  const progressPercent = total > 1 ? (intervals / total) * 100 : 0;
  const edgeOffsetPercent = total > 0 ? 100 / (total * 2) : 0; // 10% untuk 5 step, 8.333% untuk 6 step
  const lgGridCols = total === 5 ? "lg:grid-cols-5" : total === 4 ? "lg:grid-cols-4" : "lg:grid-cols-6";

  return (
    <section
      aria-label={title}
      className={cn(
        "bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs font-montserrat",
        className
      )}
    >
      {/* Header Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[#E4E9F0]">
        <div>
          <h2 className="text-[15px] font-bold text-[#043975] leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[12px] text-[#52647A] mt-1 leading-snug">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Track Wrapper */}
      <div className="relative">
        {/* Connecting Track Line (Desktop only >= lg: 6 columns) */}
        {total > 1 && (
          <div className="hidden lg:block absolute top-[15px] left-0 right-0 h-[2px] pointer-events-none z-[1]">
            {/* Garis Dasar Abu-Abu Menghubungkan Center Step Pertama hingga Terakhir */}
            <div
              className="absolute top-0 h-[2px] bg-[#E4E9F0]"
              style={{
                left: `${edgeOffsetPercent}%`,
                right: `${edgeOffsetPercent}%`,
              }}
            />
            {/* Garis Hijau Progres Selesai */}
            {intervals > 0 && (
              <div
                className="absolute top-0 h-[2px] bg-[#176443] transition-all duration-300"
                style={{
                  left: `${edgeOffsetPercent}%`,
                  width: `${progressPercent}%`,
                }}
              />
            )}
          </div>
        )}

        {/* Grid Langkah-Langkah */}
        <div
          className={cn(
            "grid grid-cols-2 sm:grid-cols-3 gap-y-6 gap-x-3 relative z-[2]",
            lgGridCols
          )}
        >
          {steps.map((step, idx) => {
            const isCompleted = step.state === "completed";
            const isCurrent = step.state === "current";

            return (
              <div
                key={idx}
                className="flex flex-col items-center text-center px-1"
              >
                {/* Marker Lingkaran Bulat */}
                <div
                  className={cn(
                    "w-[30px] h-[30px] rounded-full flex items-center justify-center text-[12px] font-bold mb-2.5 transition-all bg-white",
                    isCompleted &&
                      "bg-[#EAF5EF] border-2 border-[#176443] text-[#176443]",
                    isCurrent &&
                      "bg-[#043975] border-2 border-[#043975] text-white ring-4 ring-[#043975]/15",
                    step.state === "pending" &&
                      "bg-[#F4F6F9] border-2 border-[#C9D3DF] text-[#8E9BAE]"
                  )}
                  title={`${step.order}: ${step.name} (${step.state})`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    idx + 1
                  )}
                </div>

                {/* Konten Teks Step */}
                <div className="flex flex-col gap-0.5 items-center">
                  <span
                    className={cn(
                      "text-[11px] font-semibold leading-tight",
                      isCompleted && "text-[#176443]",
                      isCurrent && "text-[#043975] font-bold",
                      step.state === "pending" && "text-[#52647A]"
                    )}
                  >
                    {step.order}
                  </span>
                  <strong
                    className={cn(
                      "text-[12px] font-bold leading-tight mt-0.5",
                      isCurrent ? "text-[#043975]" : "text-[#172B43]"
                    )}
                  >
                    {step.name}
                  </strong>
                  <span
                    className={cn(
                      "text-[11px] mt-0.5 leading-snug",
                      step.highlight
                        ? "text-[#854D0E] font-bold"
                        : "text-[#52647A]"
                    )}
                  >
                    {step.meta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

