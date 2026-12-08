import * as React from "react";
import { cn } from "@/lib/utils";

export type StatusVariant = "success" | "warning" | "danger" | "info" | "neutral";

interface StatusBadgeProps {
  children: React.ReactNode;
  variant?: StatusVariant;
  pill?: boolean;
  className?: string;
}

export function StatusBadge({
  children,
  variant = "info",
  pill = false,
  className,
}: StatusBadgeProps) {
  if (pill) {
    const pillStyles: Record<StatusVariant, string> = {
      success: "bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA]",
      warning: "bg-[#FFF5D6] text-[#704B00] border border-[#F5D075]",
      danger: "bg-[#FDEDEA] text-[#B42318] border border-[#F7B5A9]",
      info: "bg-[#DBE9F5] text-[#043975] border border-[#A4C8EB]",
      neutral: "bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]",
    };

    return (
      <span
        className={cn(
          "inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold tracking-wide",
          pillStyles[variant],
          className
        )}
      >
        {children}
      </span>
    );
  }

  // Default clean typography (No heavy AI-slop boxes) strictly mirroring mockups
  const textStyles: Record<StatusVariant, string> = {
    success: "text-[#166534]",
    warning: "text-[#854D0E]",
    danger: "text-[#B42318]",
    info: "text-[#043975]",
    neutral: "text-[#52647A]",
  };

  return (
    <span
      className={cn(
        "text-[12px] font-bold tracking-[0.4px] inline-block",
        textStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

