import { redirect } from "next/navigation";
import { toAdminPublicPath } from "@/lib/admin-routing";

export default function AdminConfigurationsPage() {
  redirect(toAdminPublicPath("/admin/settings/configurations/maintenance"));
}
