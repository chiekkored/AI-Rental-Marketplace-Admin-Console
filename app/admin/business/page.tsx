import { redirect } from "next/navigation";
import { toAdminPublicPath } from "@/lib/admin-routing";

export default function AdminBusinessPage() {
  redirect(toAdminPublicPath("/admin/business/submissions"));
}
