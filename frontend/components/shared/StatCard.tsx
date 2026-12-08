import * as React from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  className?: string;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  className,
  valueClassName,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-sm flex flex-col gap-2 transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px]">
          {label}
        </span>
        {icon && <div className="text-[#0384D6]">{icon}</div>}
      </div>
      <div
        className={cn(
          "text-[30px] font-extrabold text-[#043975] leading-none tracking-tight",
          valueClassName
        )}
      >
        {value}
      </div>
      {subtext && (
        <span className="text-[12px] text-[#52647A] leading-tight font-medium">
          {subtext}
        </span>
      )}
    </div>
  );
}

