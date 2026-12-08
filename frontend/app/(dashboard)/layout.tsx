import { DashboardShell } from "@/components/dashboard/DashboardShell";

// Tanpa Suspense: shell-nya tidak ada yang suspend, dan pembungkus Suspense
// + cacheComponents membuat subtree dashboard tidak di-hydrate client.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
