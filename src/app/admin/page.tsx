import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";

export default async function AdminIndexPage() {
  const admin = await getAdmin();
  redirect(admin ? "/admin/dashboard" : "/admin/login");
}
