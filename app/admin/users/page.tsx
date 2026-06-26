import { redirect } from "next/navigation";
import { toAdminPublicPath } from "@/lib/admin-routing";

export default function AdminUsersPage() {
  redirect(toAdminPublicPath("/admin/users/all-users"));
}
