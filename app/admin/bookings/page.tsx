import { redirect } from "next/navigation";
import { toAdminPublicPath } from "@/lib/admin-routing";

export default function AdminBookingsPage() {
  redirect(toAdminPublicPath("/admin/bookings/all"));
}
