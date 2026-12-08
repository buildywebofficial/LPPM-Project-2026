import * as React from "react";
import { cn } from "@/lib/utils";

interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  emptyMessage?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  emptyMessage = "Belum ada data tersedia.",
  className,
}: DataTableProps<T>) {
  return (
    <div
      className={cn(
        "w-full overflow-x-auto bg-white border border-[#C9D3DF] rounded-2xl shadow-xs",
        className
      )}
    >
      <table className="w-full border-collapse text-left text-sm font-montserrat">
        <thead>
          <tr className="bg-[#EAF3FA] border-b-2 border-[#C9D3DF]">
            {columns.map((col, idx) => (
              <th
                key={idx}
                className={cn(
                  "py-3.5 px-5 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] whitespace-nowrap",
                  col.headerClassName
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E9F0]">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="py-12 px-5 text-center text-[#52647A] text-[13px]"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, rowIdx) => (
              <tr
                key={rowIdx}
                className="hover:bg-[#F8FAFD] transition-colors group"
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    className={cn(
                      "py-4 px-5 text-[#172B43] text-[13px] align-middle",
                      col.className
                    )}
                  >
                    {col.cell
                      ? col.cell(item, rowIdx)
                      : col.accessorKey
                      ? String(item[col.accessorKey] ?? "")
                      : null}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

