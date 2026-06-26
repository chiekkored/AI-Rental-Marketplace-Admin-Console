import { redirect } from "next/navigation";
import { toAdminPublicPath } from "@/lib/admin-routing";

export default function AdminListingsPage() {
  redirect(toAdminPublicPath("/admin/listings/all"));
}
