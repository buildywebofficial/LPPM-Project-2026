import * as React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#E4E9F0]", className)}
      {...props}
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-sm flex flex-col gap-3">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-3 w-40" />
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <tr className="border-b border-[#E4E9F0]">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="py-4 px-5">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

