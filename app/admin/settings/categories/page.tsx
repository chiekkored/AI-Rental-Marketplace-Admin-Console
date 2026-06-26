import { redirect } from "next/navigation";
import { toAdminPublicPath } from "@/lib/admin-routing";

export default function AdminCategoriesPage() {
  redirect(toAdminPublicPath("/admin/settings/configurations/categories"));
}
