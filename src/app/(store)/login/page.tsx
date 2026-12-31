import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import AuthClient from "./auth-client";

export const metadata: Metadata = { title: "Sign In" };

export default async function LoginPage() {
  const customer = await getCustomer();
  if (customer) redirect("/account");
  return (
    <div className="max-w-[460px] mx-auto px-5 pt-20 pb-28">
      <AuthClient />
    </div>
  );
}
