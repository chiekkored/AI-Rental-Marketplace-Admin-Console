import { redirect } from "next/navigation";
import { toAdminPublicPath } from "@/lib/admin-routing";

export default function AdminReportsPage() {
  redirect(toAdminPublicPath("/admin/reports/users"));
}
